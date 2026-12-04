# kademeNET — Proje Kuralları, Sınırlar ve Çalışma Rehberi

> Bu dosya yeni bir sohbet açıldığında ajanın tüm proje kararlarını, maliyet sınırlarını, soru üretim kriterlerini ve tasarım ilkelerini eksiksiz hatırlaması için hazırlanmıştır.

---

## 1. Marka ve Ürün Kimliği
- **Proje / Marka Adı:** Yalnızca **`kademeNET`** *(eski `MSÜ Plus`, `KPSS Plus`, `Kademe`, `MsuKocPlus` ifadeleri arayüzde kullanılmamalıdır).*
- **Hedef Kitle & İki İzole Kulvar:**
  - **MSÜ:** Sayısal/EA/SÖZ/GN puan motoru, `120` soruluk denemeler (`40 TR, 40 MAT, 20 SOS, 20 FEN`), 2. Aşama FYT (400m koşu, mekik, şınav) & Sözlü Mülakat modülü.
  - **KPSS Ortaöğretim (P94):** `120` soruluk GY-GK denemeler (`30 TR, 30 MAT, 60 SOS`), P94 puan motoru, Bakanlık → Kadro taban puan rehberi (`fyt` sekmesi KPSS kulvarında tamamen gizlidir).
- **Bilgi & Yasal Sayfalar:** Footer'daki 8 linkin tamamı `InfoPageView.tsx` üzerinden ayrı, uzun ve detaylı sayfalara açılır (`destek@kademe.app`).

---

## 2. Kesin Maliyet Sınırı (0 TL / Free Tier)
- **ASLA ücretli plana geçilmez ve faturalandırma (billing) açılmaz.**
- **Gemini API:** Yalnızca `.env` içindeki Free Tier `GEMINI_API_KEY` kullanılır.
  - Model fallback sırası: `gemini-flash-latest` → `gemini-flash-lite-latest` → `gemma-4-26b-a4b-it` → `gemini-3.8-flash`.
  - Ardışık 5 kez `HTTP 429` hatası alındığında günlük ücretsiz kota dolmuş kabul edilip script güvenli şekilde durur.
- **Supabase:** Free Tier (`fmdyqykitkjjzxhqyltb.supabase.co`).
- **GitHub Actions:** Özel (Private) repo (`https://github.com/arda-bilg/kademe`), aylık `2.000` ücretsiz dakika sınırı içinde.
- **Çakışma Kuralı:** Yerel üretim (`seed-newgen-questions.mjs`) ve GitHub Actions **ASLA aynı anda çalıştırılmaz** (aynı boş teste denk gelip fazla soru birikmemesi için).

---

## 3. Git ve Güvenlik Kuralları
- Kullanıcının **açık onayı olmadan ASLA `git commit` veya `git push` yapılmaz.**
- `.env` dosyası **ASLA** repoya eklenmez (`.gitignore` içinde korunur).
- Windows PowerShell ortamında her zaman **`npm.cmd`** kullanılır ve komutlar `&&` yerine `;` ile ayrılır.

---

## 4. Soru Üretimi ve Kalite Kriterleri (`scripts/seed-newgen-questions.mjs`)
- **Konu Yapısı (`src/data/practiceBank.ts`):**
  - Toplam **56 konu** (`24 KPSS` + `32 MSÜ` — her derste `8` konu).
  - Her konuda **40 test** (`TESTS_PER_TOPIC = 40`), her testte **10 soru** (`22.400` konu testi sorusu).
  - Denemeler: **150 deneme** × **120 soru** × 2 kulvar (`DENEME_COUNT = 150` = `36.000` soru).
- **Seviye Standardı (Son 5 Yıl ÖSYM):**
  - **MSÜ (2021–2025, TYT ayarı):** Günlük hayat senaryolu yeni nesil problemler, `I-II-III` öncüllü analiz, yoğun paragraflar, yakın çeldiriciler, deney/düzenek tabanlı Fen.
  - **KPSS Ortaöğretim (2020–2024, P94):** Hikayeleştirilmiş çok adımlı problemler, sayısal/sözel mantık, neden-sonuç/öncüllü Tarih, Türkiye Coğrafyası, 1982 Anayasası olay soruları, Çağdaş Tarih ve Güncel Bilgiler.
- **Kesin Yasaklar & Otomatik Filtreler:**
  - *"Hangi sayının..."*, *"A musluğu..."* gibi tek adımlı ilkel okul alıştırmaları ve **AYT konuları** (karmaşık sayılar `i`, türev, integral, logaritma, parabol vb.) **KESİNLİKLE YASAKTIR**.
  - `Matematik` ve `Fen` üretiminde `thinkingConfig: { thinkingBudget: 4096 }` kullanılır.
  - Çözüm (`explanation`) içinde *"tekrar kuralım"*, *"düzeltme:"*, *"olsaydı"*, *"alalım"*, *"verelim"*, *"olmuyor"*, *"tutmadı"* gibi çelişki/düzeltme ifadeleri yasaktır.
  - Yabancı alfabe karakterleri (Arapça/Farsça/Çince/Kiril) reddedilir; şıklardaki çift `A) / B)` önekleri otomatik temizlenir.
  - **Geometri (`mat-geometri`):** Her soruda mutlaka `<svg viewBox="0 0 320 210" ...>` vektör şekil çizimi (`figure_svg`) bulunmalıdır (`PracticeView.tsx` bunu soru metninin üstünde çizer).
- **Soru Bankası Tamamlandıktan Sonraki Hedef:**
  - Tüm sorular üretildikten sonra **hiçbir kısayol atlamadan**, GitHub Actions gece kotasını kullanarak her soruyu yapay zekâya tek tek çözdürüp denetleyen (cevap anahtarı, çeldiriciler, tekrar/eksik, SVG uyumu) tam kapsamlı doğrulama hattı kurulacaktır.

---

## 5. Klasör Eşitleme
- Ana geliştirme çalışma dizini: `C:\Users\COZUM\.gemini\antigravity\scratch\MsuKocPlus`
- Kullanıcının masaüstü klasörü: `C:\Users\COZUM\OneDrive - ISUBU\Masaüstü\kademeNet` (önemli değişikliklerden sonra buraya da kopyalanır).
