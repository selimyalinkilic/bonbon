---
"bonbon-ui": patch
---

readMotion no longer adds its probe to the light DOM, which made the toast region re-measure in an endless loop once a second toast arrived with motion enabled.
