/**
 * hyperdht dials a receiver through two routes at once. Its own handshake is
 * synchronous, so nothing can happen in between. Behind dht-relay each step is
 * a round trip to the browser, and the routes overlap. This drives the real
 * hyperdht with a handshake that behaves like dht-relay's proxy and covers the
 * two faults fixed in patches/hyperdht@6.33.0.patch.
 */
import { createRequire } from "node:module";
import { afterEach, describe, expect, it } from "vitest";

interface Handshake {
  send(payload: unknown): unknown;
  recv(noise: Buffer): unknown;
  final(): unknown;
}
interface PeerStream {
  once(event: "open" | "close", listener: () => void): void;
  once(event: "error", listener: (error: Error) => void): void;
  on(event: "error", listener: () => void): void;
  destroy(): void;
}
interface RouterReply {
  noise: Buffer;
}
interface DhtNode {
  _router: { peerHandshake(target: Buffer, message: { noise: Buffer | null }, to: unknown): Promise<RouterReply> };
  createServer(listener: (socket: PeerStream) => void): { listen(): Promise<void>; address(): { publicKey: Buffer } };
  connect(key: Buffer, options: { createHandshake(keyPair: unknown, remotePublicKey: Buffer): Handshake }): PeerStream;
}

const require = createRequire(import.meta.url);
const createTestnet = require("hyperdht/testnet.js") as (size: number) => Promise<{ createNode(): DhtNode; destroy(): Promise<void> }>;
const NoiseWrap = require("hyperdht/lib/noise-wrap") as new (keyPair: unknown, remotePublicKey: Buffer) => Handshake;

const BROWSER_MS = 40;
const later = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * dht-relay's HandshakeProxy with a browser on the other end: one pending
 * reply slot, and one answer per handshake however often it is asked.
 */
const browserHandshake = (keyPair: unknown, remotePublicKey: Buffer, seen: { overlapping: number }): Handshake => {
  const noise = new NoiseWrap(keyPair, remotePublicKey);
  let slot: ((payload: unknown) => void) | null = null;
  let answered = false;
  return {
    send: async (payload) => {
      await later(BROWSER_MS);
      return noise.send(payload);
    },
    recv: (reply) => {
      if (slot) seen.overlapping += 1;
      return new Promise((resolve) => {
        slot = resolve;
        if (answered) return;
        answered = true;
        void later(BROWSER_MS).then(() => {
          const payload = noise.recv(reply);
          const waiting = slot;
          slot = null;
          waiting?.(payload);
        });
      });
    },
    final: () => noise.final(),
  };
};

describe("hyperdht connecting through a browser's handshake", () => {
  let cleanup: Array<() => Promise<void> | void> = [];

  afterEach(async () => {
    for (const run of cleanup.reverse()) await run();
    cleanup = [];
  });

  it("opens when two routes answer at the same moment, and never sends an empty handshake", async () => {
    const testnet = await createTestnet(10);
    cleanup.push(() => testnet.destroy());
    const server = testnet.createNode().createServer((socket) => socket.on("error", () => undefined));
    await server.listen();

    const client = testnet.createNode();
    const sent: Array<Buffer | null> = [];
    const answered: Array<() => void> = [];
    const peerHandshake = client._router.peerHandshake.bind(client._router);
    client._router.peerHandshake = async (target, message, to) => {
      sent.push(message.noise);
      const reply = await peerHandshake(target, message, to);
      // Hold the first answer until the second is in, so they always overlap.
      await Promise.race([
        new Promise<void>((resolve) => {
          answered.push(resolve);
          if (answered.length === 2) for (const release of answered) release();
        }),
        later(1_500),
      ]);
      return reply;
    };

    const seen = { overlapping: 0 };
    const stream = client.connect(server.address().publicKey, {
      createHandshake: (keyPair, remotePublicKey) => browserHandshake(keyPair, remotePublicKey, seen),
    });
    cleanup.push(() => stream.destroy());
    const outcome = await Promise.race([
      new Promise<string>((resolve) => {
        stream.once("open", () => resolve("open"));
        stream.once("error", (error) => resolve(`error: ${error.message}`));
      }),
      later(5_000).then(() => "stalled"),
    ]);

    expect(sent.length).toBeGreaterThanOrEqual(2);
    expect(sent.every((noise) => noise !== null)).toBe(true);
    expect(seen.overlapping).toBe(0);
    expect(outcome).toBe("open");
  }, 20_000);
});
