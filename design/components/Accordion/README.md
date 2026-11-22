Başlığa basınca içeriği yaylanarak açan, yalnızca CSS ile çalışan accordion.

Yerel `<details class="bb-acc">` ve `<summary>` kullan; içerik bir `<p>` ya da başka bir blok olur. Yükseklik animasyonu `::details-content` ve `interpolate-size` ile yapılır; bu özellikleri desteklemeyen tarayıcıda içerik animasyonsuz açılır ve kullanılabilir kalır. Durum yerel `open` özniteliğinden okunur.

- Başlık soru ya da kısa bir isimdir; eylem çağrısı değil.
- Aynı grupta birden çok accordion üst üste dizilir; aralarında `space-3` boşluk bırakılır.
- Gösterge "+" işareti açılınca 135° dönerek "×" olur.
- Hareket karakteri `data-motion` ile değişir; "Sakin" karakterde aşım yapmaz.
