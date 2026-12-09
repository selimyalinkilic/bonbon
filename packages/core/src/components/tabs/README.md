# bb-tabs

Sekmeler (`bb-tabs`, `bb-tab` ve `bb-tab-panel`): pastel gösterge sekmeler arasında kayar ve boyutlanır.

- Sekme ile panel `value` ile eşleşir; `bb-tab`'a `slot="tab"` yaz (sunucu çıktısı için).
- Oklar, Home ve End ile gezilir; `activation="manual"` iken Enter ya da Space seçer.
- `orientation="vertical"` dikey sekmeler içindir.
- Seçim değişince `bb-change` olayı gelir (`detail.value`).

Ayrıntılar için `bb-tabs.mdx` sayfasına bak.
