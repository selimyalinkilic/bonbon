Anında etki eden açma-kapama anahtarı: aynı sert gölge ve çökme diliyle çalışır, yaylanan bir tutamaçla yerine oturur.

`<button class="bb-switch" role="switch" aria-checked="true">` içine `<span class="bb-switch__thumb"></span>` koy ve etiketi `aria-labelledby` ile bağla. Durumu değiştirirken `aria-checked` ile birlikte `data-state` (`on` / `off`) değerini de güncelle; test kodu bu özniteliği okur.

- Etki hemen olacaksa Switch kullan; "Kaydet" gerektiren bir form alanı için Checkbox kullan.
- Etiket, açık durumu anlatır: "Bildirimler" (değil "Bildirimleri aç/kapat").
- Basılı tutunca tutamaç genişler, bırakınca yerine oturur.
- Yapma: açık/kapalı durumunu yalnızca renkle anlatma; tutamacın konumu da durumu gösterir.
