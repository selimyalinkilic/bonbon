---
'bonbon-ui': minor
'@bonbon-ui/testing': minor
---

`bb-progress` and `bb-loading-dots` now set `data-offscreen` (not `data-paused`) while they are out of the viewport, like `bb-icon` already did. `data-paused` stays for the toast timer pause on hover and focus. The loading-dots test helper `isPaused()` is now `isOffscreen()`.
