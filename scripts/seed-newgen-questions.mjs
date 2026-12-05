/**
 * Supabase Soru Bankası Yükleme & Gemini API Yeni Nesil Soru Üretici Scripti
 *
 * Kullanım (yalnızca elinizdeki yeni nesil başlangıç sorularını yüklemek için):
 *   node scripts/seed-newgen-questions.mjs
 *
 * Gemini API ile ek benzersiz yeni nesil sorular üretip Supabase'e eklemek için:
 *   $env:GEMINI_API_KEY="AIza..."
 *   $env:SUPABASE_SERVICE_ROLE_KEY="eyJ..."
 *   node scripts/seed-newgen-questions.mjs --generate --track=kpss-ortaogretim --category=Türkçe --topic=tr-paragraf --test=1 --count=10
 */

import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

loadEnv();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('VITE_SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY (.env) gerekli.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Örnek yeni nesil ÖSYM formatı başlangıç soruları (kopyasız)
export const STARTER_NEWGEN_QUESTIONS = [
  {
    track: 'kpss-ortaogretim',
    category: 'Türkçe',
    topic_id: 'tr-paragraf',
    test_number: 1,
    subject: 'Türkçe',
    topic: 'Paragraf & Ana Düşünce',
    difficulty: 'Orta',
    stem: 'Teknolojik araçların hızla çoğaldığı günümüzde bilgiye ulaşmak saniyeler alsa da, ulaşılan bilginin doğruluğunu süzgeçten geçirmek eskisinden daha büyük bir çaba gerektiriyor. Çünkü hız, çoğu zaman derinlemesine sorgulamanın yerini alıyor ve okuru yüzeysel kabullere itiyor. Bu parçadan hareketle aşağıdakilerden hangisine ulaşılabilir?',
    options: [
      'Bilgiye erişim hızının artması, eleştirel değerlendirme ihtiyacını artırmıştır.',
      'Teknolojik gelişmeler bilimsel araştırmaları tamamen durdurmuştur.',
      'Yüzeysel okumalar okurun kelime dağarcığını her zaman geliştirir.',
      'Eski dönemlerde bilgi kirliliği günümüzden daha yaygındı.',
      'Doğru bilgiye yalnızca basılı kaynaklardan ulaşılabilir.',
    ],
    correct_index: 0,
    explanation: 'Parçada bilgiye hızlı ulaşılmasına rağmen doğruluğunu süzgeçten geçirmenin daha fazla çaba gerektirdiği vurgulanmaktadır.',
  },
  {
    track: 'kpss-ortaogretim',
    category: 'Sosyal',
    topic_id: 'sos-inkilap',
    test_number: 1,
    subject: 'Sosyal',
    topic: 'Kurtuluş Savaşı & Atatürk İnkılapları',
    difficulty: 'Orta',
    stem: 'I. Misak-ı Millî kararlarının kabul edilmesi\nII. Teşkilat-ı Esasiye Kanunu’nun yürürlüğe girmesi\nIII. Saltanatın kaldırılması\nYukarıdaki gelişmelerden hangileri millî egemenlik ilkesinin güçlendirilmesine doğrudan katkı sağlamıştır?',
    options: ['Yalnız I', 'Yalnız II', 'I ve II', 'II ve III', 'I, II ve III'],
    correct_index: 3,
    explanation: '1921 Anayasası (Teşkilat-ı Esasiye) "Egemenlik kayıtsız şartsız milletindir" ilkesini getirmiş, saltanatın kaldırılması da millî egemenliği pekiştirmiştir.',
  },
  {
    track: 'msu',
    category: 'Türkçe',
    topic_id: 'tr-paragraf',
    test_number: 1,
    subject: 'Türkçe',
    topic: 'Paragraf & Ana Düşünce',
    difficulty: 'MSÜ Provası',
    stem: 'Bir strateji ustası için haritaya bakmak, yalnızca dağları ve nehirleri görmek değildir; aynı zamanda rakibin hangi geçidi kullanacağını, hangi noktada ikmal sıkıntısı yaşayacağını önceden sezmek demektir. Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?',
    options: [
      'Coğrafi haritalar yalnızca askerî amaçlarla çizilmelidir.',
      'Gerçek öngörü, görünen verileri olayların olası sonuçlarıyla birlikte okumaktır.',
      'Doğal engeller her zaman savunma yapan tarafın lehinedir.',
      'İkmal hatları kısa olan ordular kesin zafer kazanır.',
      'Harita okuma becerisi doğuştan gelen bir yetenektir.',
    ],
    correct_index: 1,
    explanation: 'Parçada haritadaki fiziksel verilerin ötesinde olası gelişmeleri sezmenin (öngörünün) önemi vurgulanmıştır.',
  },
  {
    track: 'msu',
    category: 'Matematik',
    topic_id: 'mat-oran',
    test_number: 1,
    subject: 'Matematik',
    topic: 'Oran-Orantı & Yüzde',
    difficulty: 'MSÜ Provası',
    stem: 'Bir askerî lise kütüphanesindeki kitapların %40’ı tarih, kalan kitapların %50’si edebiyat, geriye kalan 180 kitap ise fen bilimleri türündedir. Buna göre kütüphanede tarih kitaplarının sayısı fen bilimleri kitaplarının sayısından kaç fazladır?',
    options: ['40', '60', '80', '100', '120'],
    correct_index: 1,
    explanation: 'Toplam 100x olsun: Tarih 40x, kalan 60x’in %50’si Edebiyat 30x, Fen 30x = 180 → x = 6. Tarih 240, Fen 180 → Fark 60.',
  },
  {
    track: 'kpss-ortaogretim',
    category: 'Türkçe',
    topic_id: 'tr-paragraf',
    test_number: 1,
    subject: 'Türkçe',
    topic: 'Paragraf & Ana Düşünce',
    difficulty: 'Orta',
    stem: 'Bir kurumda verimlilik yalnızca çalışanların bireysel hızına değil, aynı zamanda birimlerin birbirine aktardığı bilginin netliğine bağlıdır. En hızlı çalışan ekip bile yanlış veya eksik yönlendirildiğinde harcadığı emek boşa gider. Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?',
    options: [
      'Kurumsal başarı için hız tek başına yeterlidir.',
      'İletişim netliği olmadan bireysel çaba istenen sonucu vermez.',
      'Birimler arası rekabet her zaman verimliliği artırır.',
      'Çalışma saatlerinin uzatılması hataları tamamen ortadan kaldırır.',
      'Bilgi paylaşımı yalnızca yöneticiler arasında yapılmalıdır.',
    ],
    correct_index: 1,
    explanation: 'Metinde bireysel hızın ancak doğru ve net bilgi aktarımıyla anlamlı sonuç üreteceği vurgulanmaktadır.',
  },
  {
    track: 'kpss-ortaogretim',
    category: 'Türkçe',
    topic_id: 'tr-paragraf',
    test_number: 1,
    subject: 'Türkçe',
    topic: 'Paragraf & Çıkarım',
    difficulty: 'Orta',
    stem: 'Tarihî roman yazarı, geçmişi olduğu gibi kopyalayan bir arşivci değildir; ancak belgelerin sunduğu gerçekliği tamamen görmezden gelen bir hayalperest de olamaz. O, tarihsel gerçekliğin boşluklarını sanatın inceliğiyle doldurur. Bu parçadan yazarla ilgili aşağıdakilerden hangisine ulaşılamaz?',
    options: [
      'Tarihsel belgelerden tamamen bağımsız hareket edemeyeceğine',
      'Geçmişi birebir aktaran bir tarihçi gibi davranmadığına',
      'Gerçeklikle kurguyu dengeli biçimde birleştirdiğine',
      'Tarihî olaylardaki belirsiz alanları estetik bir dille işlediğine',
      'Yalnızca hayal gücüne dayanarak eser vermesinin daha doğru olduğuna',
    ],
    correct_index: 4,
    explanation: 'Yazarın belgelerin sunduğu gerçekliği tamamen görmezden gelemeyeceği açıkça belirtilmiştir.',
  },
  {
    track: 'kpss-ortaogretim',
    category: 'Matematik',
    topic_id: 'mat-oran',
    test_number: 1,
    subject: 'Matematik',
    topic: 'Yüzde & Kâr-Zarar',
    difficulty: 'Orta',
    stem: 'Bir kırtasiyeci maliyeti 200 TL olan bir soru bankası setini %30 kârla etiketlemiştir. Satışlar yavaşlayınca etiket fiyatı üzerinden %20 indirim yapan kırtasiyeci, bu satıştan kaç TL kâr elde eder?',
    options: ['4 TL', '8 TL', '12 TL', '16 TL', '20 TL'],
    correct_index: 1,
    explanation: 'Etiket = 200 × 1.30 = 260 TL. %20 indirimli satış = 260 × 0.80 = 208 TL. Kâr = 208 - 200 = 8 TL.',
  },
  {
    track: 'kpss-ortaogretim',
    category: 'Matematik',
    topic_id: 'mat-hareket',
    test_number: 1,
    subject: 'Matematik',
    topic: 'Hareket Problemleri',
    difficulty: 'Orta',
    stem: 'Aralarında 360 km mesafe bulunan A ve B kentlerinden aynı anda birbirlerine doğru hareket eden iki aracın hızları saatte 55 km ve 65 km’dir. İki araç karşılaştıktan 1 saat sonra aralarındaki mesafe kaç km olur?',
    options: ['90', '100', '110', '120', '140'],
    correct_index: 3,
    explanation: 'Karşılaşma sonrası zıt yönde uzaklaşmaya devam ederler; 1 saatte (55 + 65) = 120 km uzaklaşırlar.',
  },
  {
    track: 'kpss-ortaogretim',
    category: 'Sosyal',
    topic_id: 'sos-vatandaslik',
    test_number: 1,
    subject: 'Sosyal',
    topic: '1982 Anayasası',
    difficulty: 'Orta',
    stem: 'I. Kanun yapmak, değiştirmek ve kaldırmak\nII. Bütçe ve kesin hesap kanun tekliflerini görüşüp kabul etmek\nIII. Genel ve özel af ilanına karar vermek\n1982 Anayasası’na göre yukarıdakilerden hangileri TBMM’nin görev ve yetkileri arasındadır?',
    options: ['Yalnız I', 'I ve II', 'II ve III', 'I ve III', 'I, II ve III'],
    correct_index: 4,
    explanation: '1982 Anayasası md. 87’ye göre sayılan üç yetkinin tamamı TBMM’ye aittir.',
  },
  {
    track: 'kpss-ortaogretim',
    category: 'Sosyal',
    topic_id: 'sos-cog-fiziki',
    test_number: 1,
    subject: 'Sosyal',
    topic: 'Türkiye Fiziki Coğrafyası',
    difficulty: 'Orta',
    stem: 'Karadeniz kıyılarında dağların kıyıya paralel ve hemen geriden yükselmesi;\nI. Kıta sahanlığının dar olmasına\nII. Kıyı ile iç kesimler arasında ulaşımın geçitlerle sağlanmasına\nIII. Denizel etkinin iç kesimlere kolayca sokulmasına\ndurumlarından hangilerine neden olmuştur?',
    options: ['Yalnız I', 'I ve II', 'II ve III', 'I ve III', 'I, II ve III'],
    correct_index: 1,
    explanation: 'Dağların kıyıya paralel uzanması kıta sahanlığını daraltır ve ulaşımı geçitlere zorunlu kılar; ancak denizel etkinin iç kesimlere girmesini engeller.',
  },
  {
    track: 'msu',
    category: 'Sosyal',
    topic_id: 'sos-inkilap',
    test_number: 1,
    subject: 'Sosyal',
    topic: 'Kurtuluş Savaşı',
    difficulty: 'MSÜ Provası',
    stem: 'Sakarya Meydan Muharebesi’nin kazanılması sonrasında;\nI. Fransa ile Ankara Antlaşması’nın imzalanması\nII. Kafkas cumhuriyetleriyle Kars Antlaşması’nın yapılması\nIII. İtilaf Devletlerinin TBMM’ye ateşkes ve barış önerisinde bulunması\ngelişmelerinden hangileri yaşanmıştır?',
    options: ['Yalnız I', 'I ve II', 'II ve III', 'I ve III', 'I, II ve III'],
    correct_index: 4,
    explanation: 'Sakarya Zaferi sonrası Kars ve Ankara Antlaşmaları imzalanmış, İtilaf Devletleri barış önerisinde bulunmuştur.',
  },
  {
    track: 'msu',
    category: 'Fen',
    topic_id: 'fen-fiz-hareket',
    test_number: 1,
    subject: 'Fen',
    topic: 'Fizik - Dinamik & Enerji',
    difficulty: 'MSÜ Provası',
    stem: 'Sürtünmesiz yatay düzlemde durmakta olan 4 kg kütleli cisme yatay 20 N’luk sabit kuvvet 3 saniye boyunca uygulanıyor. 3. saniyenin sonunda cismin kinetik enerjisi kaç Joule olur?',
    options: ['225 J', '300 J', '450 J', '600 J', '900 J'],
    correct_index: 2,
    explanation: 'a = F/m = 20/4 = 5 m/s². 3 s sonunda v = a·t = 15 m/s. Ek = 1/2 · 4 · 15² = 450 J.',
  },
  {
    track: 'msu',
    category: 'Fen',
    topic_id: 'fen-kim-asit',
    test_number: 1,
    subject: 'Fen',
    topic: 'Kimya - Çözeltiler',
    difficulty: 'Orta',
    stem: 'Kütlece %20’lik 150 g tuzlu su çözeltisine aynı sıcaklıkta 50 g daha saf tuz eklenip tamamen çözülüyor. Oluşan yeni çözeltinin kütlece tuz yüzdesi kaç olur?',
    options: ['%30', '%35', '%40', '%45', '%50'],
    correct_index: 2,
    explanation: 'Başlangıçta 150×0.20 = 30 g tuz var. 50 g tuz eklenince toplam tuz 80 g, toplam çözelti 200 g → 80/200 = %40.',
  },
  {
    track: 'msu',
    category: 'Fen',
    topic_id: 'fen-biyo-hucre',
    test_number: 1,
    subject: 'Fen',
    topic: 'Biyoloji - Hücre & Kalıtım',
    difficulty: 'Orta',
    stem: 'Toplam 1200 nükleotitten oluşan bir DNA molekülünde 200 adet Adenin (A) bazı bulunmaktadır. Bu DNA molekülündeki Guanin (G) bazı sayısı kaçtır?',
    options: ['200', '300', '400', '500', '600'],
    correct_index: 2,
    explanation: 'A = T = 200 → A + T = 400. Kalan 800 nükleotit G + C’dir; G = C = 400.',
  },
];

function postJsonHttps(urlStr, payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const req = https.request(
      urlStr,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
        timeout: 45000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => {
          chunks.push(chunk);
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode || 0,
            text: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('Request timeout')));
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function buildOsymPrompt({ track, category, topicId, testNum, count }) {
  const isKpss = track === 'kpss-ortaogretim';
  const examName = isKpss
    ? 'KPSS Ortaöğretim (2022–2024 ÖSYM P94)'
    : 'MSÜ (2021–2025 ÖSYM TYT ayarında)';

  let categoryGuide = '';
  if (category === 'Matematik') {
    categoryGuide = isKpss
      ? `KPSS ORTAÖĞRETİM (2022–2024) MATEMATİK KURALLARI:
- Müfredat: Yalnızca KPSS Ortaöğretim (Temel Kavramlar, Bölme-Bölünebilme, Rasyonel/Üslü/Köklü Sayılar, Basit Eşitsizlik, Mutlak Değer, Oran-Orantı, Problemler, Kümeler, Sayısal Mantık/Tablo-Grafik).
- KESİNLİKLE YASAK: Karmaşık sayılar (i), türev, integral, logaritma, trigonometri, 2. dereceden karmaşık kökler.
- TARZ: "Hangi sayının 3 katının 5 fazlası..." veya klasik "A musluğu 12 saatte..." gibi okul alıştırması YAZMA.
- Bunun yerine ÖSYM KPSS 2022–2024 tarzında: günlük hayat senaryolu (kuyruk/sıra, kargo/bilet tarifesi, indirim kampanyası, ürün paylaşımı, sayısal mantık kuralı veya tablo/grafik verisi içeren), en az 2–3 adımlı akıl yürütme ve denklem kurma gerektiren özgün sorular yaz.
- Her soru metni en az 2–4 cümlelik net bir kurguya sahip olsun; sayılar temiz ve sınav gerçekçiliğinde olsun.`
      : `MSÜ (2021–2025) YENİ NESİL MATEMATİK KURALLARI (TYT AYARI):
- Müfredat: Yalnızca MSÜ / TYT Temel Matematik (Sayılar, I-II-III Öncüllü Kavramlar, Bölünebilme, Üslü-Köklü, Mutlak Değer, Yeni Nesil Günlük Hayat Problemleri, Sayısal Mantık).
- KESİNLİKLE YASAK: Karmaşık sayılar (i), parabol, logaritma, türev, integral, AYT konuları ve "Hangi sayının...", "A musluğu havuzu..." gibi ilkel klişe sorular!
- TARZ: Son 5 yıl MSÜ/TYT tarzında beceri temelli, okuduğunu anlama + matematiksel modelleme gerektiren sorular yaz: örneğin dijital saat/ekran süresi, kademeli kargo/otopark/elektrik tarifesi, parkur/kamp malzeme dağılımı, farklı indirim seçeneklerinin karşılaştırılması, veya I-II-III öncüllü sayı/mantık çıkarımı.
- Her soru en az 3 cümlelik gerçekçi bir senaryo veya I-II-III öncüllü analiz içersin; şıklar birbirine yakın güçlü çeldiricilerden oluşsun.`;
  } else if (category === 'Türkçe') {
    categoryGuide = `ÖSYM ${examName} TÜRKÇE KURALLARI:
- Paragraf/Anlam sorularında en az 4–6 cümlelik yoğun, düşündürücü, akademik veya deneme tadında bir metin yaz; seçenekler birbirine yakın güçlü çeldiriciler içersin ("ulaşılamaz", "asıl anlatılmak istenen", "hangisine değinilmemiştir", "cümlelerin hangisi düşüncenin akışını bozar").
- Dil bilgisi sorularında ezber tanım sorma; 4–5 cümlelik bir parça veya numaralanmış cümleler verip cümle içinde karma dil bilgisi / yazım / noktalama / ses olayı buldur.
- Sözel mantık sorularında 4–6 kişilik/nesnelik sıralama veya eşleştirme kurgusu ve 3–4 kesin kural ver.`;
  } else if (category === 'Sosyal') {
    categoryGuide = isKpss
      ? `ÖSYM KPSS ORTAÖĞRETİM (2020–2024) GENEL KÜLTÜR KURALLARI:
- TARİH: Salt tarih ezberi sorma; İslamiyet öncesi/Türk-İslam kültür-medeniyeti, Osmanlı teşkilat/ıslahatları, Kongreler-Cepheler ve Atatürk İlkeleri ile İnkılaplar arasındaki ilişkiyi neden-sonuç veya I-II-III öncüllü mantıkla sor.
- COĞRAFYA: Tamamı Türkiye Coğrafyası olsun; yer şekilleri-iklim-bitki örtüsü etkileşimi, nüfus/göç/yerleşme dokuları, tarım-maden-ulaşım ağları üzerinden mantık yürütme kurgula.
- VATANDAŞLIK: 1982 Anayasası (Yasama-Yürütme-Yargı, TBMM görevleri, yüksek mahkemeler), temel hukuk yaptırımları ve idare hukuku konularını olay bazlı veya I-II-III öncüllü sor.
- Çeldiriciler birbirine yakın ve ÖSYM diliyle resmî olsun.`
      : `ÖSYM MSÜ (2021–2025) SOSYAL BİLİMLER KURALLARI (TYT AYARI):
- TARİH: Dönemin koşullarını veya bir tarihî metni verip "Bu duruma bakılarak hangisine ulaşılabilir?" veya I-II-III öncüllü çıkarım yaptır.
- COĞRAFYA: Türkiye/Dünya iklim-yer şekli-nüfus piramidi-doğal afet ilişkilerini senaryo veya veri yorumu üzerinden sor.
- FELSEFE: Kısa ve yoğun bir felsefi paragraf/filozof görüşü verip ana düşünce veya akım çıkarımı sor.
- Çeldiriciler kavramsal olarak güçlü olsun.`;
  } else {
    categoryGuide = `ÖSYM MSÜ (2021–2025) FEN BİLİMLERİ KURALLARI (TYT AYARI):
- FİZİK: Günlük hayatla ilişkili optik, basınç-kaldırma kuvveti, elektrik devresi/lamba parlaklığı, hareket-enerji sorularında "sisteme şu işlem yapılırsa ne değişir?" tarzı yorum + I-II-III öncüllü analiz yaz.
- KİMYA: Periyodik özellikler, kimyasal türler arası etkileşimler, karışımlar/derişim ve asit-baz konularını istisnai durumlar ve I-II-III öncüllü yargılarla sor.
- BİYOLOJİ: Hücre zarından madde geçişi, organeller, sınıflandırma, kalıtım (soy ağacı/çaprazlama) ve ekoloji konularında deney düzeneği veya "hangisinin doğruluğu kesin değildir?" tarzı seçici sorular yaz.
- Tüm sayısal hesaplar tutarlı, müfredat TYT/MSÜ sınırları içinde olsun.`;
  }

  return `Sen ÖSYM'nin son 5 yılda (${examName}) soru hazırlayan kıdemli komisyon uzmanısın.
"${category}" dersi, "${topicId}" konusu için Test ${testNum} kapsamında ${count} adet TAMAMEN ÖZGÜN, GERÇEK SINAV SEVİYESİNDE, YENİ NESİL, 5 şıklı (A-E) çoktan seçmeli soru üret.
KONU KISITI: Üreteceğin tüm sorular YALNIZCA "${topicId}" konusuna ait olmalıdır.${
    topicId === 'mat-geometri'
      ? ` (SADECE Geometri: üçgen, dikdörtgen/kare, çokgen, çember, katı cisim, katlama/kesme/alan soruları yaz; sayı/tarife/küme/yaş problemi YAZMA.
${
  testNum <= 3
    ? `GEOMETRİ TEMEL SEVİYE (Test ${testNum} — Başlangıç):
- Bu test ilk 3 temel testten biridir: temel açı, dik üçgen (Pisagor/özel üçgen), temel alan/çevre, çember veya prizma kavramlarını pekiştiren net, anlaşılır ve öğretici 1–2 adımlı sorular yaz.`
    : `GEOMETRİ ZORLUK VE ÖSYM KALİTESİ KURALI (Test ${testNum} — İleri/Sınav Seviyesi):
- KESİNLİKLE YASAK (BASİT DERS KİTABI SORULARI YAZMA): "9-12-15 dik üçgeninin hipotenüsü kaçtır?", "yarıçapı 5 olan silindirin taban alanı kaçtır?", "kenarları 4, 6, 10 olan prizmanın yüzey alanı nedir?", "koordinatları verilen üçgenin taban×yükseklik/2 alanı nedir?" gibi TEK ADIMLI temel formül/ezber soruları KESİNLİKLE YAZMA!
- BUNUN YERİNE: En az 2–3 geometrik özelliği zincirleyen gerçek ÖSYM (MSÜ / KPSS) seviyesinde sorular yaz: örneğin katlama + açıortay/ikizkenar + Pisagor; kare/dikdörtgen içinde kelebek/temel benzerlik + alan parçalama; çemberde teğet + merkez-diklik + özel dik üçgen; prizma/piramit içinde yüzeyden en kısa yol veya kesit alanı + Pisagor; birim kareli/günlük hayat senaryolu (merdiven, gölge, açılır kapak, saat kadranı) geometrik çıkarım soruları.`
}
- DİKKAT: Karekök ve üslü ifadelerde LaTeX kodu (\\sqrt{2}, $3^5$ gibi) YAZMA; doğrudan okunabilir Unicode kullan (3√2, 16√3, 3⁵, 30° gibi).
GEOMETRİ ŞEKİL ÇİZİMİ ZORUNLULUĞU: Her soru için "figure_svg" alanında soruyu birebir temsil eden temiz, okunaklı, geçerli bir <svg viewBox="0 0 320 210" width="320" height="210" xmlns="http://www.w3.org/2000/svg">...</svg> vektör şekli çiz! Şekilde köşe harfleri (A, B, C, D...), verilen kenar uzunlukları/açılar, diklik işaretleri ve katlama sorularında kesikli çizgi yer alsın; koyu renk (#0f172a) çizgiler ve net etiketler kullan.)`
      : `
MATEMATİKSEL GÖSTERİM KURALI: LaTeX ($3^5$, \\sqrt{2} gibi) YAZMA; doğrudan okunabilir Unicode kullan (3⁵, 2√3, 45° gibi).`
  }

${categoryGuide}

DİL, MATEMATİKSEL TUTARLILIK VE FORMAT KURALLARI:
1. Türkçe dil bilgisi ve imla kusursuz olsun ("aşağıdakilerden eşittir?" gibi bozuk ifadeler kesinlikle kullanma; doğru kalıp "aşağıdakilerden hangisidir?" / "kaçtır?" olmalıdır).
2. Matematik ve Fen sorularında ÖNCE sayıları ve kesin sonucu hesapla, SONRA soru metnini ve 5 şıkkı yaz. Doğru cevap şıklarda birebir yer alsın; çözüm ("explanation") içinde "olmuyor", "hatalı", "tekrar kuralım", "şıklarda yok" gibi çelişkili veya düzeltme ifadeleri kesinlikle bulunmasın.
3. Şıklarda asla tekrar veya bariz saçma seçenek olmasın.
4. Çözüm açıklaması ("explanation") adım adım net ve öğretici olsun.
5. Çıktıyı SADECE geçerli bir JSON dizisi olarak ver:
[{"subject":"${category}","topic":"...","difficulty":"${isKpss ? 'Orta-Zor' : 'MSÜ Provası'}","stem":"...",${topicId === 'mat-geometri' ? '"figure_svg":"<svg viewBox=\\"0 0 320 210\\" ...>...</svg>",' : ''}"options":["...","...","...","...","..."],"correct_index":0,"explanation":"..."}]`;
}

async function generateWithGemini({ track, category, topicId, testNum, count }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY ortam değişkeni tanımlı değil.');
  }

  const prompt = buildOsymPrompt({ track, category, topicId, testNum, count });

  const models = [
    'gemini-flash-latest',
    'gemini-flash-lite-latest',
    'gemma-4-26b-a4b-it',
    'gemini-3.8-flash',
  ];
  const generationConfig = {
    responseMimeType: 'application/json',
  };
  if (category === 'Matematik' || category === 'Fen') {
    generationConfig.thinkingConfig = { thinkingBudget: 4096 };
  }

  let resp = null;
  let lastErr = null;
  for (const model of models) {
    try {
      const cfg =
        model.startsWith('gemma')
          ? { responseMimeType: 'application/json' }
          : generationConfig;
      resp = await postJsonHttps(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: cfg,
        }
      );
      if (resp.status >= 200 && resp.status < 300) break;
      lastErr = `${model}: HTTP ${resp.status} ${resp.text?.slice(0, 120)}`;
    } catch (err) {
      lastErr = `${model}: ${err.message}`;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  if (!resp || resp.status < 200 || resp.status >= 300) {
    throw new Error(`Gemini API hata: ${lastErr || resp?.status}`);
  }
  const data = JSON.parse(resp.text);
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleaned);

  const nonTurkishScript = /[\u0600-\u06FF\u4E00-\u9FFF\u0400-\u04FF]/;
  const isGeo = topicId === 'mat-geometri';
  const bannedPattern = isGeo
    ? /hangi sayının|a musluğu|aşağıdakilerden eşittir|karmaşık sayı|x_1\s*=.*i\b/i
    : /hangi sayının|a musluğu|aşağıdakilerden eşittir|karmaşık sayı|x_1\s*=.*i\b|şekil\s*\d|yukarıdaki şekilde|yandaki şekilde/i;
  const badExpPattern = /tekrar kuralım|hatalı olur|şıklarda\s*(yok|bulunm)|seçenekler(de|le)\s*(yok|uyumlu)|sayıları tam yapalım|yeniden düzenleyelim|düzeltme(siyle| yapalım|:)|\bolsaydı\b|\balalım\b|\bverelim\b|yerine\s+\d+.*\b(olmalı|diyelim)|\bolmadı\b|\btutmadı\b|\bolmuyor\b/i;

  return parsed
    .filter(
      (q) =>
        q &&
        typeof q.stem === 'string' &&
        q.stem.trim().length >= (category === 'Matematik' || category === 'Türkçe' ? 75 : 45) &&
        !nonTurkishScript.test(q.stem + ' ' + (q.explanation || '')) &&
        !bannedPattern.test(q.stem) &&
        !badExpPattern.test(String(q.explanation || '')) &&
        (!isGeo ||
          (typeof q.figure_svg === 'string' &&
            q.figure_svg.trim().startsWith('<svg') &&
            !/<script|on\w+=/i.test(q.figure_svg))) &&
        Array.isArray(q.options) &&
        q.options.length === 5 &&
        new Set(q.options.map((o) => String(o).trim().replace(/^[A-E]\)\s*/i, ''))).size === 5 &&
        Number.isInteger(Number(q.correct_index)) &&
        Number(q.correct_index) >= 0 &&
        Number(q.correct_index) <= 4
    )
    .map((q) => ({
      track,
      category,
      topic_id: topicId,
      test_number: Number(testNum),
      subject: q.subject || category,
      topic: q.topic || topicId,
      difficulty: q.difficulty || (track === 'msu' ? 'MSÜ Provası' : 'Orta'),
      stem: q.stem.trim(),
      ...(typeof q.figure_svg === 'string' && q.figure_svg.trim().startsWith('<svg')
        ? { figure_svg: q.figure_svg.trim() }
        : {}),
      options: q.options.map((o) => String(o).trim().replace(/^[A-E]\)\s*/i, '')),
      correct_index: Number(q.correct_index),
      explanation: String(q.explanation || '').trim() || 'ÖSYM mantığına göre doğru seçenek işaretlenmiştir.',
    }));
}

const BATCH_TOPICS = [
  // KPSS Ortaöğretim
  { track: 'kpss-ortaogretim', category: 'Türkçe', topicId: 'tr-sozcuk-anlam' },
  { track: 'kpss-ortaogretim', category: 'Türkçe', topicId: 'tr-paragraf' },
  { track: 'kpss-ortaogretim', category: 'Türkçe', topicId: 'tr-yazim' },
  { track: 'kpss-ortaogretim', category: 'Türkçe', topicId: 'tr-ses' },
  { track: 'kpss-ortaogretim', category: 'Türkçe', topicId: 'tr-turler' },
  { track: 'kpss-ortaogretim', category: 'Türkçe', topicId: 'tr-fiilimsi' },
  { track: 'kpss-ortaogretim', category: 'Türkçe', topicId: 'tr-cumle' },
  { track: 'kpss-ortaogretim', category: 'Türkçe', topicId: 'tr-mantik' },
  { track: 'kpss-ortaogretim', category: 'Matematik', topicId: 'mat-temel' },
  { track: 'kpss-ortaogretim', category: 'Matematik', topicId: 'mat-denklem' },
  { track: 'kpss-ortaogretim', category: 'Matematik', topicId: 'mat-oran' },
  { track: 'kpss-ortaogretim', category: 'Matematik', topicId: 'mat-hareket' },
  { track: 'kpss-ortaogretim', category: 'Matematik', topicId: 'mat-yas' },
  { track: 'kpss-ortaogretim', category: 'Matematik', topicId: 'mat-uslu' },
  { track: 'kpss-ortaogretim', category: 'Matematik', topicId: 'mat-kumeler' },
  { track: 'kpss-ortaogretim', category: 'Matematik', topicId: 'mat-geometri' },
  { track: 'kpss-ortaogretim', category: 'Sosyal', topicId: 'sos-ilk-turk' },
  { track: 'kpss-ortaogretim', category: 'Sosyal', topicId: 'sos-osmanli' },
  { track: 'kpss-ortaogretim', category: 'Sosyal', topicId: 'sos-inkilap' },
  { track: 'kpss-ortaogretim', category: 'Sosyal', topicId: 'sos-cagdas' },
  { track: 'kpss-ortaogretim', category: 'Sosyal', topicId: 'sos-cog-fiziki' },
  { track: 'kpss-ortaogretim', category: 'Sosyal', topicId: 'sos-cog-beseri' },
  { track: 'kpss-ortaogretim', category: 'Sosyal', topicId: 'sos-vatandaslik' },
  { track: 'kpss-ortaogretim', category: 'Sosyal', topicId: 'sos-guncel' },
  // MSÜ
  { track: 'msu', category: 'Türkçe', topicId: 'tr-sozcuk-anlam' },
  { track: 'msu', category: 'Türkçe', topicId: 'tr-paragraf' },
  { track: 'msu', category: 'Türkçe', topicId: 'tr-yazim' },
  { track: 'msu', category: 'Türkçe', topicId: 'tr-ses' },
  { track: 'msu', category: 'Türkçe', topicId: 'tr-turler' },
  { track: 'msu', category: 'Türkçe', topicId: 'tr-fiilimsi' },
  { track: 'msu', category: 'Türkçe', topicId: 'tr-cumle' },
  { track: 'msu', category: 'Türkçe', topicId: 'tr-mantik' },
  { track: 'msu', category: 'Matematik', topicId: 'mat-temel' },
  { track: 'msu', category: 'Matematik', topicId: 'mat-denklem' },
  { track: 'msu', category: 'Matematik', topicId: 'mat-oran' },
  { track: 'msu', category: 'Matematik', topicId: 'mat-hareket' },
  { track: 'msu', category: 'Matematik', topicId: 'mat-yas' },
  { track: 'msu', category: 'Matematik', topicId: 'mat-uslu' },
  { track: 'msu', category: 'Matematik', topicId: 'mat-kumeler' },
  { track: 'msu', category: 'Matematik', topicId: 'mat-geometri' },
  { track: 'msu', category: 'Sosyal', topicId: 'sos-ilk-turk' },
  { track: 'msu', category: 'Sosyal', topicId: 'sos-osmanli' },
  { track: 'msu', category: 'Sosyal', topicId: 'sos-inkilap' },
  { track: 'msu', category: 'Sosyal', topicId: 'sos-cog-fiziki' },
  { track: 'msu', category: 'Sosyal', topicId: 'sos-cog-beseri' },
  { track: 'msu', category: 'Sosyal', topicId: 'sos-cog-harita' },
  { track: 'msu', category: 'Sosyal', topicId: 'sos-felsefe' },
  { track: 'msu', category: 'Sosyal', topicId: 'sos-din' },
  { track: 'msu', category: 'Fen', topicId: 'fen-fiz-hareket' },
  { track: 'msu', category: 'Fen', topicId: 'fen-fiz-basinc' },
  { track: 'msu', category: 'Fen', topicId: 'fen-fiz-elektrik' },
  { track: 'msu', category: 'Fen', topicId: 'fen-kim-atom' },
  { track: 'msu', category: 'Fen', topicId: 'fen-kim-mol' },
  { track: 'msu', category: 'Fen', topicId: 'fen-kim-asit' },
  { track: 'msu', category: 'Fen', topicId: 'fen-biyo-hucre' },
  { track: 'msu', category: 'Fen', topicId: 'fen-biyo-ekoloji' },
];

async function upsertRows(rows) {
  if (!rows.length) return 0;
  const { error } = await supabase
    .from('questions')
    .upsert(rows, { onConflict: 'stem', ignoreDuplicates: true });
  if (error) {
    throw new Error(`Supabase yükleme hatası: ${error.message}`);
  }
  return rows.length;
}

async function loadExistingCountsMap() {
  const counts = new Map();
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('questions')
      .select('track, topic_id, test_number')
      .range(from, from + pageSize - 1);
    if (error) {
      throw new Error(`Mevcut soru sayıları okunamadı: ${error.message}`);
    }
    if (!data || data.length === 0) break;
    for (const r of data) {
      const key = `${r.track}|${r.topic_id}|${r.test_number}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    if (data.length < pageSize) break;
  }
  return counts;
}

async function runBatch(args) {
  const fromTest = Number(args['from-test'] || args.test || 1);
  const toTest = Number(args['to-test'] || args.test || 1);
  const perTopicCount = Number(args.count || 10);
  const delayMs = Number(args.delay || 4000);
  const filterTrack = args.track || null;
  const maxJobs = Number(args.limit || 9999);

  const topics = BATCH_TOPICS.filter((t) => !filterTrack || t.track === filterTrack);
  const jobs = [];
  for (let testNum = fromTest; testNum <= toTest; testNum++) {
    for (const t of topics) {
      jobs.push({ ...t, testNum });
      if (jobs.length >= maxJobs) break;
    }
    if (jobs.length >= maxJobs) break;
  }

  console.log('Mevcut soru dağılımı Supabase üzerinden tek seferde okunuyor...');
  const existingCounts = await loadExistingCountsMap();
  console.log(`Toplam ${existingCounts.size} farklı konu-test kaydı önbelleğe alındı.`);

  let totalAdded = 0;
  let consecutive429 = 0;

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    const existingCount = existingCounts.get(`${job.track}|${job.topicId}|${job.testNum}`) || 0;

    if (existingCount >= perTopicCount) {
      continue;
    }

    const needCount = Math.max(1, perTopicCount - (existingCount ?? 0));
    console.log(`[${i + 1}/${jobs.length}] ${job.track}/${job.topicId} Test ${job.testNum} için ${needCount} yeni nesil soru üretiliyor...`);

    try {
      const rows = await generateWithGemini({
        track: job.track,
        category: job.category,
        topicId: job.topicId,
        testNum: job.testNum,
        count: needCount,
      });
      const added = await upsertRows(rows);
      totalAdded += added;
      consecutive429 = 0;
      console.log(`  -> ${added} soru işlendi (Toplam bu tur: ${totalAdded}).`);
    } catch (err) {
      console.warn(`  -> Hata (${job.track}/${job.topicId} Test ${job.testNum}): ${err.message}`);
      if (String(err.message).includes('HTTP 429')) {
        consecutive429++;
        if (consecutive429 >= 5) {
          console.warn('Ardışık 5 kez 429 kota sınırı alındı; günlük ücretsiz API kotası dolmuş olabilir. Güvenli şekilde durduruluyor.');
          break;
        }
        await new Promise((r) => setTimeout(r, 15000));
      }
    }

    if (i < jobs.length - 1) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }

  const { count: finalTotal } = await supabase
    .from('questions')
    .select('id', { count: 'exact', head: true });
  console.log(`Toplu üretim tamamlandı. Bu turda işlenen: ${totalAdded}, Supabase toplam soru: ${finalTotal ?? '?'}`);
}

async function main() {
  const args = Object.fromEntries(
    process.argv.slice(2).map((a) => {
      const [k, v] = a.replace(/^--/, '').split('=');
      return [k, v ?? 'true'];
    })
  );

  if (args.batch === 'true') {
    await runBatch(args);
    return;
  }

  let rows = STARTER_NEWGEN_QUESTIONS;
  if (args.generate === 'true') {
    rows = await generateWithGemini({
      track: args.track || 'kpss-ortaogretim',
      category: args.category || 'Türkçe',
      topicId: args.topic || 'tr-paragraf',
      testNum: Number(args.test || 1),
      count: Number(args.count || 10),
    });
  }

  const count = await upsertRows(rows);
  console.log(`Başarıyla ${count} soru Supabase questions tablosuna işlendi.`);
}

// Ücretsiz katman (Free Tier) hız sınırına takılmamak için --batch=true ile
// örnek olarak seçili testleri aralıklı (5 sn bekleme ile) üretir.
main();
