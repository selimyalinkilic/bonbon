# bb-accordion

Başlığa basınca içeriği yaylanarak açan bölümler: `bb-accordion` grubu ve `bb-accordion-item` öğesi.

- `exclusive` ile aynı anda yalnızca bir öğe açık kalır (yerel `<details name>` adı grup tarafından verilir).
- Öğede `open`, `disabled`, `heading-level` (2-6, varsayılan 3) vardır; başlık yuvası `summary`'dir.
- `bb-toggle` olayı `{ open }` taşır.
- Firefox'ta `::details-content` animasyonu yoksa içerik animasyonsuz açılır.

Ayrıntılar için `bb-accordion.mdx` sayfasına bak.
