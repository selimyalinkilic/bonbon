Tek seçim için 2–4 seçenekli segment seçici: koyu bir gösterge seçenekten seçeneğe yaylanarak kayar.

`<div class="bb-seg" role="radiogroup" style="--bb-n:3">` içine sırayla `<input type="radio">` ve `<label>` çiftleri koy (önce input, sonra label; her çift benzersiz `id` ve `for` ile bağlı, aynı `name`). `--bb-n` seçenek sayısıdır. JavaScript gerekmez; gösterge CSS `:has()` ile konumlanır.

- Seçenek sayısı 2–4 olsun; daha fazlası için açılır liste kullan.
- Çoklu seçim için Checkbox kullan.
- Etiketler kısa ve mono yazılır ("Mekanik", "Yumuşak", "Sakin").
- Gösterge hareketi `data-motion` karakterini izler.
