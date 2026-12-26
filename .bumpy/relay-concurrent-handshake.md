---
"@peardrop/relay": patch
---

Browser sends no longer stall while the relay connects. When two routes to a receiver answered at nearly the same moment, the relay lost one browser reply and waited until the send failed.
