Bonbon, yumuşak pastel renkleri sert çerçeveli, basınca çöken yüzeylerle birleştiren bir arayüz dilidir: pastel şeker renkleri, kalın koyu çerçeveler, sağ alta düşen sert gölgeler ve yerine oturan yaylanma hareketi.

Bonbon çalışma adıdır. Bu sistem, aynı adlı açık kaynak UI kütüphanesinin tasarım kaynağıdır. Hareket saf CSS ile çalışır, çekirdek bileşenler framework'e bağlı değildir.

## İçerik

- Türkçe yaz. Cümle düzeni kullan: yalnızca ilk harf büyük ("Bildirimleri aç", "Hesabı sil").
- Düğme etiketi fiildir ve tek eylemi söyler: "Kaydet", "Vazgeç", "Sil". "Tamam" ve "Evet" yazma.
- Emoji kullanma. Durumu renk ve kelimeyle birlikte ver; yalnızca renkle anlatma.
- Hata mesajı ne olduğunu ve ne yapılacağını söyler: "Dosya 5 MB'ı aşıyor. Daha küçük bir dosya seç."
- Küçük başlıklar (`eyebrow`) mono yazı tipiyle ve büyük harfle yazılır; başka her yerde büyük harf kullanma.

## Görsel temel

- **Pastel dolgu, koyu çerçeve.** Vurgu yüzeyleri düz pastel renklerle (`lilac`, `mint`, `peach`, `sky`, `butter`, `pink`) doldurulur; gradient kullanılmaz. Pastelin yumuşaklığını sert çerçeve ve gölge dengeler, bu birleşim Bonbon'un imzasıdır.
- Sayfa zemini `bg` (soluk lila), yüzeyler (kart, panel, accordion) `surface`. Metin `ink`; yardımcı metin `ink-2`.
- Her pastel dolgunun üzerindeki metin ve işaret `on-pastel` renginde yazılır, koyu temada da aynı kalır.
- Vurgu varsayılan olarak `lilac`. `data-accent="mint|peach|sky|butter|pink"` bir kapsayıcıya verilince altındaki tüm bileşenlerin vurgusu değişir.
- Renklerin anlamı: `mint` olumlu, `sky` bilgi, `butter` uyarı, `pink` hata. Durumu rengin yanında kelimeyle de söyle.
- Her etkileşimli yüzey 2px `line` çerçeve taşır ve sağ alta düşen sert gölge (`shadow-rest`) kullanır. Bulanık gölge kullanma.
- Köşeler yumuşaktır: onay kutusu `radius-sm`, düğme, accordion ve segment `radius-md`, kart `radius-lg`, switch `radius-pill`. Köşe yarıçapı bir tema parametresidir.
- Yazı: başlıklar `Gabarito` (`display`, `title`), gövde `Figtree` (`body`, `label`), küçük başlık ve kod `JetBrains Mono` (`eyebrow`, `code`).
- Boşluk `space-1`–`space-7` basamaklarındandır. Kart içi `space-5`, bölümler arası `space-6`.
- Odak halkası: 3px `ink`, 3px dışarıda. Hiçbir bileşende kapatılmaz.
- İki tema vardır, `light` ve `dark`. Renkleri her zaman token adıyla kullan; sabit hex yazma.

## Hareket

Hareket bir tema parametresidir. `data-motion` bir kapsayıcıya verilince karakteri değişir:

| Karakter | Öznitelik | Süre | Eğri |
| --- | --- | --- | --- |
| Mekanik (varsayılan) | yok | `dur-base` | `ease-mechanical`: hızlı çıkış, hafif aşım, oturma |
| Yumuşak | `data-motion="soft"` | `dur-soft` | `ease-soft`: yavaş başlar, geç oturur |
| Sakin | `data-motion="calm"` | `dur-calm` | `ease-calm`: aşım yok |

- Yaylanma eğrileri CSS `linear()` ile tanımlıdır; JavaScript animasyon kütüphanesi gerekmez.
- Üzerine gelince yüzey 1px yukarı-sola kalkar (`shadow-hover`). Basınca yüzey gölgesinin yerine 4px çöker (`shadow-pressed`) ve geri yaylanır.
- `prefers-reduced-motion` açıkken tüm süreler tek yerden sıfıra iner.

## Test sözleşmesi

Bileşenler, test yazanlar için CSS sınıfına ya da metne bağlı kalmayan bir yüzey sunar. Bu sistemin bileşenleri düz CSS olduğundan sözleşme şöyledir:

- Yerel kontroller (Checkbox, Segmented, Accordion) durumlarını kendi yerel öznitelikleriyle bildirir: `checked` ve `<details open>`. Test kodu bunları doğrudan okur (`toBeChecked()`, `open`).
- Switch'in yerel bir karşılığı olmadığından durumunu `aria-checked` ve `data-state` (`on` / `off`) ile bildirir.
- Her örnekte kararlı bir `data-testid` verilir; sınıf adlarına bağlanma.

```
await expect(page.getByTestId('notifications')).toHaveAttribute('data-state', 'on')
```

Web Components çekirdeği geldiğinde bu sözleşme tüm bileşenlerde tek biçime (`data-state`) iner.

## Bileşenler

`Button`, `Switch`, `Checkbox`, `Segmented`, `Accordion`. Hepsi `components/bundle.css` içindeki `bb-` sınıflarıdır. `Accordion` ve `Segmented` JavaScript gerektirmez; `Switch` yalnızca `aria-checked` ve `data-state` değerini değiştirmek için küçük bir betik ister.

Henüz yok: Dialog, Tabs, Tooltip, Input, Select ve Toast.

## İkonlar

İkon seti yoktur. Onay işareti CSS ile çizilir, accordion göstergesi bir "+" karakteridir. Yeni ikon gerekirse tek renkli, 2–3px çizgi kalınlıklı, yuvarlak uçlu olmalı; emoji kullanılmaz.
