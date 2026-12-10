---
'@bonbon-ui/react': patch
---

The React wrappers no longer put a prop back on every re-render. A prop was assigned to the element after every commit, so `<Tabs value="profile">` jumped back to the first tab whenever the parent re-rendered (for example after toggling a switch in a panel). A prop is now assigned when its value changes.
