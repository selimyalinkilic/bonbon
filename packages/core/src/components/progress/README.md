# bb-progress

Bir işlemin ilerlemesini gösteren çubuk ya da halka. `value` ve `max` ile belirli, `indeterminate` ile belirsiz çalışır.

- `variant`: `bar` (varsayılan) ya da `ring`; `show-value` yüzdeyi yazar.
- `role="progressbar"`, `aria-valuenow/min/max` ve `aria-valuetext` istemcide eklenir; belirsizken `aria-valuenow` yoktur.
- `%100`'de `complete` durumu: nane dolgu, küçük pop; `celebrate` ile konfeti (isteğe bağlı).
- Azaltılmış harekette şeritler kaymaz, pop oynamaz.

Ayrıntılar için `bb-progress.mdx` sayfasına bak.
