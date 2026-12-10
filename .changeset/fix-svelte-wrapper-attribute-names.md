---
'@bonbon-ui/svelte': patch
---

Multi-word props (`showValue`, `nonModal`, `nonDismissible`, `maxItems`) are passed to the element under their attribute name (`show-value`, `non-modal`, ...). Before, a server-rendered page wrote `showValue="true"`, which the element does not read, and hydration never assigned the property, so for example a `Progress` with `showValue` stayed without its value in SvelteKit. A `false` for such a prop no longer writes `show-value="false"`, which a boolean attribute reads as true.
