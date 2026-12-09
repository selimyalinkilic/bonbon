# bb-theme-toggle

Temayı açık, koyu ve (isteğe bağlı) sistem arasında değiştiren düğme. Seçim `localStorage` ve çereze yazılır.

- `target` (varsayılan `:root`) üzerindeki `data-theme` değerini ayarlar; `system` özniteliği kaldırır.
- Yeniden yüklemede yanıp sönmemesi için `bonbon-ui/theme-init` betiğini `<head>` içine koy.
- `cycle="three"` sistem moduna da uğrar; `storage-key=""` kalıcılığı kapatır.
- `transition`: `none`, `fade`, `reveal` (düğmeden açılan daire).

Ayrıntılar için `bb-theme-toggle.mdx` sayfasına bak.
