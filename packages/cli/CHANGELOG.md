# Changelog





























## 1.7.3
<sub>2026-12-26</sub>

- *(patch)* Version bump from group with `@peardrop/relay` v1.7.3

## 1.7.2
<sub>2026-09-19</sub>

- [`08e2741`](https://github.com/smashah/peardrop/commit/08e2741c23e863c620e6af25166a4c7ab809e135)  *(patch)*
  Sessions prune themselves, so `~/.peardrop/tunnels` stops growing without bound ([#106](https://github.com/smashah/peardrop/issues/106)). A receiver killed uncleanly — SIGKILL, machine sleep, a closed terminal — never got to write a terminal status, leaving its file at "waiting" forever with nothing to sweep it; `receive`, `local`, `status`, and `wait` now run core's new `pruneStaleSessions` first, which deletes expired "waiting" sessions whose receiver is no longer running and finished sessions older than a week, and never touches a session whose pid is alive. The sweep is silent in `--json` mode (one stderr line under `--verbose`) and a failure never blocks a drop. A receiver that ends without delivering records `cancelled` or the new `failed` status instead of leaving the file at "waiting", and `doctor --prune` now delegates to the same function.
- [#122](https://github.com/smashah/peardrop/pull/122) [`3d2dc8d`](https://github.com/smashah/peardrop/commit/3d2dc8d1661b4fc8c4268502a504010f838231cc)  *(patch)*
  A received value's plaintext file is now kept (and reported as a failed `file` result) whenever any `--store` sink failed, instead of being shredded as the only copy of a just-pasted secret. `receive --detach` gives the background receiver enough time for its sink preflights before declaring a readiness timeout (30 s per sink on top of the Worker budget).
- [#122](https://github.com/smashah/peardrop/pull/122) [`5310730`](https://github.com/smashah/peardrop/commit/53107302583e62cfb83d63b65ca378c40ca57124)  *(patch)*
  Relay sends now fail instead of automatically downgrading to custodial mode. The CLI shows its non-custodial mode before sending and explains that fallback was disabled on failure. The core sender defaults to no fallback while retaining explicitly requested custodial support for compatibility.

## 1.7.1
<sub>2026-09-13</sub>

- [`5bebd4f`](https://github.com/smashah/peardrop/commit/5bebd4fe1a7eac64c596ee4529276aa302adf6f1)  *(patch)*
  Every command prints one stderr line when a newer `@peardrop/cli` is published (registry checked at most daily, in the background, from a cache under `~/.peardrop/latest.json`; `PEARDROP_NO_UPDATE_CHECK=1` disables it), so a stale global never silently carries an old agent skill ([#115](https://github.com/smashah/peardrop/issues/115)). Storage-sink preflights run in parallel on `receive`, `local`, and `hook test`. `doctor --prune` deletes session files for expired tunnels and week-old finished sessions whose receiver is gone. The live-DHT core test retries once with a longer budget ([#100](https://github.com/smashah/peardrop/issues/100)) and the release verifier waits up to two minutes for npm metadata ([#105](https://github.com/smashah/peardrop/issues/105)).

## 1.7.0
<sub>2026-09-13</sub>

- [`07980b4`](https://github.com/smashah/peardrop/commit/07980b43e1cdc96babaeb2c7349c6cd19093c726)  *(minor)*
  Add `peardrop agent`, which prints the bundled agent skill and its references as one document (`--install` copies them into `~/.claude/skills` and `~/.agents/skills`, `--install --project` into the current project). The shipped skill is now a single fast path: create the inbox, write the spec, start `receive --json`, share the `share_ready` URL. Browser render gates, disposable-session proofs, and the pre-handoff receipt move to maintainer documents under `docs/` and no longer ship in the package. Root `--help` points agents at `peardrop agent`.
- [`49df537`](https://github.com/smashah/peardrop/commit/49df53718bf2daa957d486d16810e02593e8a189)  *(minor)*
  `receive` and `local` accept the drop page inline: `--title`, `--description`, `--request`, `--success`, `--failure`, repeatable `--field name:type[:label]`, and per-field `--field-link`, `--field-description`, `--field-scope`, `--field-resource-name`, `--field-entry-url`, `--field-placeholder`, `--field-format`, `--field-min-length`, `--field-max-length`, `--field-count`, `--field-message`, `--field-optional`, `--field-shown-once`, `--field-unmasked`. A routine one-token drop no longer needs a TOML file. `--print-spec` prints the equivalent TOML (for any spec source) and exits, so an inline drop can be promoted to a reusable `--spec`. Core exports `stringifyDropSpecToml`.
- [`43f6386`](https://github.com/smashah/peardrop/commit/43f6386dc654327fe04a2db18950d80c72325599)  *(minor)*
  `receive --detach` is implemented ([#88](https://github.com/smashah/peardrop/issues/88), [#112](https://github.com/smashah/peardrop/issues/112)): the CLI registers the tunnel, prints `session` and `share_ready`/`share_pending`, and leaves the receiver running as a background process whose event stream is appended to a 0600 log under `~/.peardrop/logs`. New `peardrop wait <slug>` follows a detached receiver to its terminal event; `status` reports the receiver pid, liveness, and last event; `cancel` stops the background process before tearing the tunnel down. Sessions record `pid` and `logPath`. The on_receive hook now runs with the CLI's working directory so relative paths resolve where the operator ran it ([#85](https://github.com/smashah/peardrop/issues/85)).
- [`9cd9bc9`](https://github.com/smashah/peardrop/commit/9cd9bc94fe2bb838f7d0ecb62d655dae88e5f7c8)  *(minor)*
  Built-in storage sinks: `receive --store` and `local --store` deliver each received value straight into macOS Keychain, Passbolt, 1Password, or a 0600 env file (or `file` to keep the plaintext), remove the plaintext delivery file, emit one value-free `stored` result per sink per field, and append metadata rows to `~/.peardrop/ledger.jsonl`. Sinks are preflighted (including a probe write for Keychain and Passbolt) before a URL is shared or a local server starts. New `peardrop hook test` rehearses sinks and, with `--run-hook`, the on_receive hook against fabricated delivery files, cleaning up after itself. `BridgeServer` accepts `afterReceive`; core exports the sink API.
- [`1da83b3`](https://github.com/smashah/peardrop/commit/1da83b3b3d49e628ba150bd51a336c99f3a927cc)  *(minor)*
  Deterministic verification instead of browser ceremony: `peardrop spec check` validates a TOML or inline spec and prints the fields, labels, links, and delivered filenames it will render; `peardrop doctor` reports installations on PATH, Node, Worker reachability, wallet, running receivers, installed-skill freshness, and optional `--store` sink preflights. `--version` is quiet unless a second installation is on PATH. `receive`/`local` print one stderr line when an installed skill copy is older than the running CLI, and `peardrop agent --update` refreshes every recorded install. A "Drop problem" GitHub issue template asks for the JSON stream and `doctor` output.

## 1.6.1
<sub>2026-09-13</sub>

- [#103](https://github.com/smashah/peardrop/pull/103) [`ff6e6a5`](https://github.com/smashah/peardrop/commit/ff6e6a581ed311d0a7239b1ff17823e5591b2f5a)  *(patch)*
  Wait for the receiver's DONE frame to flush to its peer before completing ordinary DHT teardown. Successful direct and relay transfers no longer risk a connection reset after files were saved but before the sender receives its acknowledgement. A failed acknowledgement ends the receiver with a failed teardown even when the payload was saved and consumed; acknowledgement waits are bounded to 30 seconds. Forced peer cleanup remains reserved for cancellation and TTL expiry. CLI TTL examples now use durations accepted by the standard hosted service.

## 1.6.0
<sub>2026-09-13</sub>

- [#91](https://github.com/smashah/peardrop/pull/91) [`6cc37ea`](https://github.com/smashah/peardrop/commit/6cc37eae5f332dda5cf42e55d2d04311b0472b1a)  *(minor)*
  `receive` now waits for the Worker to confirm a new tunnel before reporting it shareable, so an agent no longer hands out a URL that can still 404 moments after creation. The receiver emits a new `share_ready` event once the tunnel is confirmed live (or `share_pending` with a reason if the Worker hasn't confirmed within a bounded wait — the receiver keeps running either way). The `session`, `share_ready`, and `share_pending` events carry a safe `cancelWith` reference instead of the receiver's owner token, which no longer appears anywhere in `--json` output. Other events do not include `cancelWith`. `--detach` is hidden in `--help` since background supervision isn't implemented; use a foreground receiver in its own pane instead.
- [#98](https://github.com/smashah/peardrop/pull/98) [`98ccd0b`](https://github.com/smashah/peardrop/commit/98ccd0b588c9a2ad1d43cd73956b3354ebb756dd)  *(patch)*
  Document a hosted one-token spec with protected-directory shell setup and a `share_ready` handoff, linked to the canonical skill. `--version` now reports the invoked executable and alternative PATH installations on stderr, making stale global copies visible without changing JSON receiver output or executing another CLI. Repository checks and spec fixtures now resolve files portably on the declared Node 20 minimum.

  Hosted OAuth instructions now use the rendered redirect URI, resource name, and scopes without duplicating those values in descriptions.
- [#99](https://github.com/smashah/peardrop/pull/99) [`501d09a`](https://github.com/smashah/peardrop/commit/501d09ae2654b8f1cdebcad6179fbce98fdbc653)  *(patch)*
  Hosted receivers now stop at their advertised TTL, including while waiting for readiness or a sender and during direct or relay transfers. JSON output emits one terminal `teardown` event with `status: "expired"`, `reason: "ttl-expired"`, and `expiresAt`, without owner authority. Expiry saves the local session as expired and exits with status 0; successful delivery and cancellation retain their existing outcomes. Invalid, zero, negative, or overflowing TTL values are rejected before registration; durations require a positive whole number followed by `s`, `m`, `h`, or `d`.

  The shared relay sender accepts free-tier tickets with `billingScheme: "disabled"` as well as paid `"upto"` tickets, and continues rejecting unknown schemes.

## 1.5.14
<sub>2026-08-14</sub>

- [#82](https://github.com/smashah/peardrop/pull/82) [`6c3aa29`](https://github.com/smashah/peardrop/commit/6c3aa29719590d5585342f132383fb7437725578)  *(patch)*
  Fall back when the preferred browser relay handshake stops exchanging protocol frames, instead of waiting for the full 30-second connection timeout, after completely tearing down the failed preferred attempt.

## 1.5.13
<sub>2026-08-13</sub>

- [#79](https://github.com/smashah/peardrop/pull/79) [`bd2a6ca`](https://github.com/smashah/peardrop/commit/bd2a6cab4f11e7b8c8ee98f0cd43260ad623e4fc)  *(patch)*
  Fall back promptly when the preferred browser relay connection fails before receiver acceptance during hashing, HELLO, MANIFEST, or ACCEPT. Interrupted hashing now cancels and releases its stream reader, and every failed attempt fully tears down before fallback starts.

## 1.5.12
<sub>2026-08-13</sub>

- [#77](https://github.com/smashah/peardrop/pull/77) [`caceff8`](https://github.com/smashah/peardrop/commit/caceff84095c24fd6297e0afea37e1be2aa1a3f5)  *(patch)*
  Restore browser relay Noise handshakes by shipping the Ed25519 scalar-multiplication compatibility required by the bundled non-custodial DHT client.

## 1.5.11
<sub>2026-08-13</sub>

- *(patch)* Version bump from group with `@peardrop/relay` v1.5.11

## 1.5.10
<sub>2026-08-13</sub>

- *(patch)* Version bump from group with `@peardrop/relay` v1.5.10

## 1.5.9
<sub>2026-08-13</sub>

- *(patch)* Version bump from group with `@peardrop/relay` v1.5.9

## 1.5.8
<sub>2026-08-13</sub>

- *(patch)* Version bump from group with `@peardrop/relay` v1.5.8

## 1.5.7
<sub>2026-08-13</sub>

- [#67](https://github.com/smashah/peardrop/pull/67) [`223e777`](https://github.com/smashah/peardrop/commit/223e77758d028ba8db94f5234b4e76888c75601e)  *(patch)*
  Fail relay transfers immediately when an opened relay WebSocket closes instead of waiting for the phase timeout, and accept `test nc --verbose` for detailed production diagnostics.

## 1.5.6
<sub>2026-08-13</sub>

- [#65](https://github.com/smashah/peardrop/pull/65) [`4ebec15`](https://github.com/smashah/peardrop/commit/4ebec1570ca20fba9f73bcf150eaca22aad7d955)  *(patch)*
  Bundled the guarded relay handshake runtime into published browser and CLI artifacts so duplicate Noise frames after handshake completion cannot re-enter the completed state machine.

## 1.5.5
<sub>2026-08-13</sub>

- *(patch)* Version bump from group with `@peardrop/core` v1.5.5, `@peardrop/relay` v1.5.5

## 1.5.4
<sub>2026-08-13</sub>

- *(patch)* Version bump from group with `@peardrop/relay` v1.5.4

## 1.5.3
<sub>2026-08-13</sub>

- [#59](https://github.com/smashah/peardrop/pull/59) [`e647ed4`](https://github.com/smashah/peardrop/commit/e647ed44c2bea594e37719bc26c38dca584a0c51)  *(patch)*
  `test nc` now invokes the exact shared web-sender boundary (`sendRelay` from `@peardrop/core/relay`) that the hosted browser drop page, forced `send --relay`, and the relay e2e harness all use — it no longer spawns a CLI subprocess approximation of the protocol. After any failure, timeout, SIGINT, or SIGTERM, the diagnostic awaits bounded sender teardown and then watches the receiver for a documented 2-second terminal-consistency window; if the receiver delivers bytes the sender can no longer see — the invisible-live-attempt-after-failure condition behind the reported `dusky-nectar-yz7` Brand Store incident — the diagnostic turns red at `late-delivery` instead of reporting success from eventual byte delivery. Events are labeled `receiver`, `web-sender`, `relay`, or `harness` with monotonic phase timings. The on-receive hook now exports `resolveBunFromEnv` and documents that hooks always execute through the shell (`shell: true`) so Bun is resolved from `$PATH` (`PEARDROP_BUN` > `BUN` > bare `bun`) and never hardcoded to a machine-specific absolute path.

## 1.5.2
<sub>2026-08-12</sub>

- [#57](https://github.com/smashah/peardrop/pull/57) [`ffa3518`](https://github.com/smashah/peardrop/commit/ffa3518e245922cabab6426f9f55ea83a1c12232)  *(patch)*
  PearDrop now accepts `peardrop <slug> <text>` as the default send form, labels relay as fallback permission instead of the selected transport, reports the actual connection plus direct-transfer phase timings, emits structured connection and delivery events, and exits the one-time receiver after its acknowledged delivery. Forced `send --relay` transfers now share the hosted sender's non-custodial-first Relay state machine, and `test nc` performs a disposable non-custodial production diagnostic with exact byte, hash, lifecycle, cleanup, and tunnel-consumption checks.

## 1.5.1
<sub>2026-08-12</sub>

- [#53](https://github.com/smashah/peardrop/pull/53) [`705379f`](https://github.com/smashah/peardrop/commit/705379f2a236482c4db1076effee0b9246a9dbb1)  *(patch)*
  `peardrop local --spec` now emits its browser program through a raw template and executes that program in regression coverage, proving three fields and their links render. Previously template-literal escaping corrupted the inline script, leaving a 200 page with no fields and no usable submit action.

## 1.5.0
<sub>2026-08-10</sub>

- *(minor)* Version bump from group with `@peardrop/core` v1.5.0

## 1.4.2
<sub>2026-08-10</sub>

- [#38](https://github.com/smashah/peardrop/pull/38) [`66b4e7a`](https://github.com/smashah/peardrop/commit/66b4e7acd1daade13a711792aa6d5a74e1ba8720)  *(patch)*
  `peardrop receive --relay` now tears its own tunnel down when interrupted with Ctrl-C or `kill <pid>` (SIGINT/SIGTERM), the same Worker cancellation `peardrop cancel` already performs. Previously, ending a session any way other than running `peardrop cancel` afterward left the drop page answering HTTP 200 — looking fully live — with no receiver actually listening, until the tunnel's TTL expired on its own.

## 1.4.1
<sub>2026-08-09</sub>

- *(patch)* Version bump from group with `@peardrop/core` v1.4.1

## 1.4.0
<sub>2026-08-08</sub>

- [#30](https://github.com/smashah/peardrop/pull/30) [`2090925`](https://github.com/smashah/peardrop/commit/209092525fa84c1508d61f4b66bbc63f130633eb)  *(minor)* - Per-field link + description on FieldSpec, partial-submission outstanding fields (peardrop.fyi#47)

## 1.3.0
<sub>2026-08-07</sub>

- [#27](https://github.com/smashah/peardrop/pull/27) [`c195ed2`](https://github.com/smashah/peardrop/commit/c195ed2d76f4ad639598f47a74ae62be7b2582e2)  *(minor)*
  Drop links are now readable words — `http://127.0.0.1:61236/jolly-flame-tds` instead of a raw token or a base32 blob.

  `generateSlug()` returns two words and a three-character Crockford base32 code (`silent-moss-7f2`) from one shared corpus in `@peardrop/core`, replacing the 26-character base32 string. Local drops (`peardrop local`, `peardrop send --browser`) serve the drop page on `/<slug>` instead of `/#<token>`, so the single-use upload token no longer travels in the URL where a shell history, a screenshot, or a pasted link would carry it ([#16](https://github.com/smashah/peardrop/issues/16)).

  The slug is a display and routing identifier, never an authorisation: uploads still have to present the 128-bit single-use token, and remote tunnels still turn on the unchanged HMAC owner-token scheme. The page now receives that token in its body, so the bridge drops its wildcard CORS header, marks the page `Cache-Control: no-store`, and — when bound to loopback — refuses requests arriving under a hostname it doesn't recognise, which closes the DNS-rebinding path to a local drop.

  `peardrop local --json` gains a `slug` field alongside `url`. `generateUniqueSlug(isTaken)` is exported for stores that must keep slugs unique: at 2^29 slugs, allocation needs a check-and-retry loop rather than a single draw.
- [#28](https://github.com/smashah/peardrop/pull/28) [`fed1da9`](https://github.com/smashah/peardrop/commit/fed1da9590b077558240edc844e29392afb42f12)  *(minor)*
  `receive` takes `--spec`/`--spec-inline`, so a remote drop page can be as self-explanatory as a local one.

  Until now only `local` could read a TOML drop-page spec, which meant every remote drop was a generic "paste something" box with no title, no description and no field labels — the mode most people actually use from a phone ([#26](https://github.com/smashah/peardrop/issues/26)). `receive --spec <file>` and `receive --spec-inline '<toml>'` now parse and validate the spec before the Worker is ever asked for a tunnel, exactly the way `local` validates before it starts a server, and send the parsed spec with the tunnel registration so peardrop.fyi can render the page it describes. A spec's `[hooks] on_receive` is honoured too, with `--on-receive` still overriding it.

  `@peardrop/core` gains `decodeDropSpec`, which validates an already-parsed spec object — the JSON form the Worker receives — against the same schema, defaults and duplicate/regex rules `parseDropSpecToml` applies to TOML text, so both ends judge a spec identically.

## 1.2.1
<sub>2026-08-07</sub>

- [#23](https://github.com/smashah/peardrop/pull/23) [`64178a2`](https://github.com/smashah/peardrop/commit/64178a23a3bbe4d397f88236230dc1a355bff0c9)  *(patch)*
  The bridge drop pages drop the green-on-dark identity for a monochrome one.

  Both inline pages `peardrop local` serves — the Mode 3 local render and the remote-mode spec render — were dark navy with emerald accents. They now share one `DROP_PAGE_STYLES` block restating the webapp's tokens: near-black on white, square corners, hairline rules, no gradient, glow, or shadow, plus a true-neutral `prefers-color-scheme: dark` inversion. Sharing the block is what keeps the two pages consistent, since a Node-rendered page can't import the webapp's stylesheet.

  Both pages also carried Tailwind class names with no Tailwind runtime behind them, so markup like `bg-emerald-500` and the `status.className = 'text-red-400'` assignments styled nothing; status messages now use `is-error` / `is-done` classes that actually exist. The file input was marked `class="hidden"` with no matching rule, which left a stray native file input visible under the drop zone — it now uses the HTML `hidden` attribute.
- [#25](https://github.com/smashah/peardrop/pull/25) [`fbfd2c3`](https://github.com/smashah/peardrop/commit/fbfd2c3fa6a12d6390a9b21340f9eb1beadafb91)  *(patch)*
  Relay is named honestly as the default path, and `receive --json` can no longer leave a consumer with nothing to parse.

  `--allow-relay` read as something you opt into even though it defaulted to `true`. It is replaced by `--relay`/`--no-relay`, so the documented surface matches the shipped behaviour: relay is on unless you pass `--no-relay`. `--allow-relay` and `--no-allow-relay` still parse as a hidden alias, so scripts written against 1.2.0 keep working ([#22](https://github.com/smashah/peardrop/issues/22)).

  `receive --json` now emits one compact, flushed JSON line per event on stdout — the session with its drop URL, or `{"mode":"remote","event":"error","error":"…"}` with a non-zero exit when the session cannot start. Previously a failing session printed oclif's human-shaped prose to stderr and nothing parseable to stdout, and the session line itself was pretty-printed and unflushed, so a piped agent could lose it entirely.

## 1.2.0
<sub>2026-08-07</sub>

- [#20](https://github.com/smashah/peardrop/pull/20) [`bd24274`](https://github.com/smashah/peardrop/commit/bd24274a33f511fe6c034a324943461d5616b220)  *(minor)*
  Relay transfers are now free up to 5MB, and `peardrop receive` no longer needs a wallet to start.

  `calculateRelayFee`'s free threshold moved from `0` bytes to 5MB, with the existing schedule shifted above it (`5MB–50MB = $0.01`, `50MB–500MB = $0.02`, then the unchanged variable rate) and every boundary exposed as a named constant.

  `--allow-relay` (still on by default) is a policy flag again: it no longer signs a payment authorization at session creation, so a receiver with no wallet starts normally instead of hard-failing before any transfer exists. The wallet is loaded lazily — only once the Worker reports relayed bytes trending over the free tier — and a missing wallet is reported there with an actionable message ([#17](https://github.com/smashah/peardrop/issues/17)).
- [#18](https://github.com/smashah/peardrop/pull/18) [`9a64f6c`](https://github.com/smashah/peardrop/commit/9a64f6c1934cbbbb649514aeb87e854c94a98e17)  *(minor)*
  Drops can now run a command once the payload is confirmed written: `[hooks] on_receive` in a TOML spec, or `--on-receive <command>` on `peardrop local` and `peardrop receive` (the flag overrides the spec). The hook is told about the drop through `PEARDROP_TARGET_PATH`, `PEARDROP_FILE_PATHS`, and `PEARDROP_FILE_COUNT` — never on argv, and the raw secret value is never passed at all, so nothing sensitive reaches a process listing. A non-zero hook exit is logged to stderr and reported on `local --json`'s closing line, but never un-writes the delivered secret ([#8](https://github.com/smashah/peardrop/issues/8)).

  Delivered filenames now have control characters stripped alongside the existing basename reduction, so a sender-chosen name cannot forge entries in the newline-separated `PEARDROP_FILE_PATHS`.

## 1.1.0
<sub>2026-08-07</sub>

- [#3](https://github.com/smashah/peardrop/pull/3) [`239fd97`](https://github.com/smashah/peardrop/commit/239fd97d2ee2ba307191b8e87c044dc3818332d4)  *(minor)*
  `peardrop local` gained `--spec`/`--spec-inline` TOML drop-page specs: multiple named fields (secret/text/file/token), per-field validation, and copy overrides, with client- and server-side validation and a resubmittable single-use link on failure (peardrop.fyi#15).

  Also fixed `peardrop local` buffering its Drop URL / `--json` output behind un-awaited writes, so piped or backgrounded runs (how agents drive it) could see zero bytes for a long time. `--json` now emits compact single-line JSON, and SIGINT/SIGTERM exit cleanly with a session summary ([#2](https://github.com/smashah/peardrop/issues/2)).
- [`0c1ff99`](https://github.com/smashah/peardrop/commit/0c1ff99f91bf6aceb2a8fd36714c778ecd70c918)  *(patch)*
  Moved the PearDrop CLI, transfer runtime, and self-hostable relay into their public source repository. Removed the private MCP command from the CLI and added public-boundary, package, relay, and container release checks.

## 1.0.1
<sub>2026-08-06</sub>

- [#10](https://github.com/smashah/peardrop.fyi/pull/10) [`c2c356b`](https://github.com/smashah/peardrop.fyi/commit/c2c356b882f13fefb844eb6aa7bd5bc1f6ff737f)  *(patch)*
  Hardened PearDrop's secure transfer and release foundation, including explicit relay authorization controls and Effect-managed transfer lifecycles.
