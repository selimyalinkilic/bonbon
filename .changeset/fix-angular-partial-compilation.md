---
'@bonbon-ui/angular': patch
---

The published build is now compiled with the Angular compiler (partial Ivy declarations). It was plain `tsc` output with `__decorate` calls, which an AOT application (the default of `ng build`) rejects with NG2012 ("Component imports must be standalone components...").
