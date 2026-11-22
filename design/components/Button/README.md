Basınca gölgesine çöken, sert gölgeli düğme: bir eylemi tek kelimeyle söyler.

Yerel bir `<button class="bb-btn">` kullan; etiket fiildir ("Kaydet", "Vazgeç"). İkincil eylem için `bb-btn--ghost` ekle. Vurgu rengi kapsayıcıdaki `data-accent` değerinden gelir.

- Bir ekranda tek birincil (vurgulu) düğme olsun; diğerleri `bb-btn--ghost` olsun.
- Devre dışı düğme `disabled` alır; gölge sabit kalır, hareket etmez.
- Üzerine gelince 1px kalkar, basınca 4px çöker. Hareket karakteri `data-motion` ile değişir.
- Test için kararlı bir `data-testid` ver; sınıf adına ya da etikete bağlanma.
- Yapma: düğmeye emoji koyma, etiketi "Tamam" veya "Evet" yapma.
