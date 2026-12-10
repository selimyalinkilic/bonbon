---
'bonbon-ui': patch
---

`bb-tooltip` now opens on focus only for keyboard-style focus (`:focus-visible`). Before, closing a `bb-dialog` opened with the mouse handed focus back to its trigger and popped the trigger's tooltip up behind the page.
