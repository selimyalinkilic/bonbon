---
'@bonbon-ui/email': patch
---

Email buttons no longer sit in a filled `<td>`: its square pastel fill showed as a halo behind the rounded corners (light and dark). Outlook still draws the button with VML. A contract test now rejects a filled cell directly around a rounded component (`bb-btn`, `bb-badge`, `bb-card`).
