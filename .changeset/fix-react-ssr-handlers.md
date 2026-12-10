---
'@bonbon-ui/react': patch
---

Server rendering with `@lit-labs/ssr-react` (Next.js) no longer writes event handler props such as `onClick` into the HTML as `onclick="function(){...}"` attributes. They leaked client source into the page and are inline handlers a strict CSP blocks. React still attaches them as listeners on the client.
