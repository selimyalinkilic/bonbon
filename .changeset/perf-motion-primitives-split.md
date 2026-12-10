---
'bonbon-ui': patch
---

Smaller bundles: each motion primitive lives in its own module, so a component only pulls the CSS fragments it uses. `bonbon-ui/button` with Lit goes from 11.3 to 10.8 KB gzip, `bb-accordion` from 6.6 to 6.0 KB, and tabs, segmented, card and theme-toggle shrink by about 0.7 KB. The public `bonbon-ui/motion` exports are unchanged.
