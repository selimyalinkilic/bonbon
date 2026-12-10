---
'bonbon-ui': patch
---

`bb-dialog` no longer jumps while it closes. The centring (`place-items: center`) was only under `dialog[open]`, but the exit keeps the dialog displayed, so once `[open]` went the panel stretched to the whole grid cell and sat in the top-left corner (a 137 px confirm dialog became 893 px tall) before fading out.
