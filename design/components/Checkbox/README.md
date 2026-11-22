Birden fazla seçime izin veren onay kutusu: işaretlenince vurgu rengiyle dolar, işareti CSS ile çizilir.

Yerel `<input type="checkbox" class="bb-check">` kullan ve bir `<label class="bb-field">` içine koy; etiket metnini sen verirsin. Durum yerel `checked` özniteliğinden okunur, test kodu `toBeChecked()` kullanır.

- Tek seçim gerekiyorsa Segmented kullan.
- Liste satırlarında etiketsiz kullanırsan `aria-label` ver.
- Basınca kutu 2px çöker; işaret yayılarak belirir.
