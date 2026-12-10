---
'@bonbon-ui/solid': patch
---

The JSX types now match Solid 2. They declared `on:click`-style listeners, which the Solid 2 compiler rejects ("the `on:` namespace was removed"), and added the `bb-*` tags to a global `JSX` that Solid 2 does not read, so the tags were unknown. Single-word events are typed as camelCase handlers (`onChange`, `onInput`, `onClick`); an event with a dash, such as `bb-close`, is heard with a `ref` callback. The tags are added to `@solidjs/web/jsx-runtime`, so `@solidjs/web` is now a peer dependency.
