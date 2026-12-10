---
'bonbon-ui': patch
---

`bb-select`, `bb-tooltip` and `bb-tabs` now set `data-animating` while their open/close or indicator and panel motion runs, like dialog, toast and accordion, so `waitForMotionIdle` works on them too. A shared `trackMotion()` on the base class does it.
