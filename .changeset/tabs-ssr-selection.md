---
'bonbon-ui': patch
---

`bb-tabs` server output now shows the selection: tabs sit in the tab strip (`slot="tab"` and `role` are written into the markup), and the tab and panel of `value` (or the first ones) look selected before any script loads, with no layout shift on upgrade.
