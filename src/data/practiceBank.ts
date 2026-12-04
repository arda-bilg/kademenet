import type { ExamTrack, PracticeQuestion } from '../types';

export type PracticeCategory = 'Deneme' | 'Türkçe' | 'Matematik' | 'Sosyal' | 'Fen';

export interface PracticeQuestionItem extends PracticeQuestion {
  track: ExamTrack;
  category: PracticeCategory;
  testNumber: number;
}

export interface PracticeTopicMeta {
  id: string;
  title: string;
  testCount: number;
  description: string;
}

export interface PracticeTestMeta {
  testNumber: number;
  title: string;
  subtitle: string;
  questionCount: number;
  minTier: 'trial' | 'standard' | 'pro';
}

export const TESTS_PER_TOPIC = 40;
export const DENEME_COUNT = 150;

export function getTopicsForCategory(
  track: ExamTrack,
  category: PracticeCategory
): PracticeTopicMeta[] {
  if (category === 'Deneme') return [];

  if (category === 'Türkçe') {
    return [
      { id: 'tr-sozcuk-anlam', title: 'Sözcükte & Cümlede Anlam', testCount: TESTS_PER_TOPIC, description: 'Gerçek-mecaz anlam, deyimler, kesin çıkarım ve cümle yorumu' },
      { id: 'tr-paragraf', title: 'Paragraf & Ana Düşünce', testCount: TESTS_PER_TOPIC, description: 'Anlam bütünlüğü, çıkarım ve yardımcı düşünce soruları' },
      { id: 'tr-yazim', title: 'Yazım Kuralları & Noktalama', testCount: TESTS_PER_TOPIC, description: 'Bitişik/ayrı yazım, büyük harfler, virgül ve noktalı virgül' },
      { id: 'tr-ses', title: 'Ses Bilgisi & Sözcük Yapısı', testCount: TESTS_PER_TOPIC, description: 'Ünsüz yumuşaması, benzeşme, ünlü düşmesi ve ekler' },
      { id: 'tr-turler', title: 'Sözcük Türleri & Tamlamalar', testCount: TESTS_PER_TOPIC, description: 'İsim, sıfat, zamir, zarf, edat-bağlaç ve tamlamalar' },
      { id: 'tr-fiilimsi', title: 'Fiilimsiler, Fiilde Çatı & Ek Eylem', testCount: TESTS_PER_TOPIC, description: 'İsim-fiil, sıfat-fiil, zarf-fiil ve etken-edilgen çatı' },
      { id: 'tr-cumle', title: 'Cümle Ögeleri & Cümle Türleri', testCount: TESTS_PER_TOPIC, description: 'Özne-yüklem, koşul-sonuç, amaç-sonuç ve birleşik cümle' },
      { id: 'tr-mantik', title: 'Sözel Mantık & Anlatım Bozukluğu', testCount: TESTS_PER_TOPIC, description: 'Sıralama, eşleştirme ve dil bilgisi/anlam bozuklukları' },
    ];
  }

  if (category === 'Matematik') {
    return [
      { id: 'mat-temel', title: 'Temel Kavramlar, Bölünebilme & EBOB-EKOK', testCount: TESTS_PER_TOPIC, description: 'Tek-çift sayılar, basamak çözümleme ve bölünebilme kuralları' },
      { id: 'mat-denklem', title: 'Denklemler, Mutlak Değer & Eşitsizlik', testCount: TESTS_PER_TOPIC, description: 'Bilinmeyen çözümü, mutlak değer ve basit eşitsizlikler' },
      { id: 'mat-oran', title: 'Oran-Orantı & Yüzde-Kâr-Zarar', testCount: TESTS_PER_TOPIC, description: 'Doğru-ters orantı, indirim, zam ve kademeli tarife' },
      { id: 'mat-hareket', title: 'Hareket, İşçi & Havuz Problemleri', testCount: TESTS_PER_TOPIC, description: 'Hız-zaman-yol, karşılaşma ve ortak iş bitirme' },
      { id: 'mat-yas', title: 'Yaş, Sayı-Kesir & Karışım Problemleri', testCount: TESTS_PER_TOPIC, description: 'Yaş farkı, denklem kurma ve karışım oranları' },
      { id: 'mat-uslu', title: 'Üslü-Köklü Sayılar & Sayısal Mantık', testCount: TESTS_PER_TOPIC, description: 'Üs-kök kuralları, grafik-tablo okuma ve örüntü' },
      { id: 'mat-kumeler', title: 'Kümeler, Fonksiyonlar & Olasılık', testCount: TESTS_PER_TOPIC, description: 'Venn şeması, permütasyon, kombinasyon ve olasılık' },
      { id: 'mat-geometri', title: 'Geometri (Üçgen, Dörtgen, Çember & Katı Cisim)', testCount: TESTS_PER_TOPIC, description: 'Şekilli katlama, açı-uzunluk, alan ve hacim soruları' },
    ];
  }

  if (category === 'Sosyal') {
    const base: PracticeTopicMeta[] = [
      { id: 'sos-ilk-turk', title: 'İslamiyet Öncesi & Türk-İslam Tarihi', testCount: TESTS_PER_TOPIC, description: 'Göktürkler, Uygurlar, Karahanlılar ve Selçuklu kültürü' },
      { id: 'sos-osmanli', title: 'Osmanlı Siyasi Tarihi & Kültür-Medeniyet', testCount: TESTS_PER_TOPIC, description: 'Divan teşkilatı, ıslahatlar, Kanun-i Esasi ve dağılma' },
      { id: 'sos-inkilap', title: 'Kurtuluş Savaşı & Atatürk İnkılapları', testCount: TESTS_PER_TOPIC, description: 'Kongreler, cepheler, Lozan ve Cumhuriyet ilkeleri' },
      { id: 'sos-cog-fiziki', title: 'Türkiye Fiziki Coğrafyası, İklim & Akarsular', testCount: TESTS_PER_TOPIC, description: 'Yer şekilleri, kıyı tipleri, yağış ve akarsu rejimleri' },
      { id: 'sos-cog-beseri', title: 'Türkiye Nüfus, Tarım, Sanayi & Ulaşım', testCount: TESTS_PER_TOPIC, description: 'Nüfus yoğunluğu, tarım ürünleri, madenler ve sınır kapıları' },
    ];
    if (track === 'kpss-ortaogretim') {
      base.push(
        {
          id: 'sos-cagdas',
          title: 'Çağdaş Türk ve Dünya Tarihi',
          testCount: TESTS_PER_TOPIC,
          description: 'II. Dünya Savaşı, Soğuk Savaş ve Türkiye dış politikası',
        },
        {
          id: 'sos-vatandaslik',
          title: '1982 Anayasası & İdare Hukuku',
          testCount: TESTS_PER_TOPIC,
          description: 'Yasama, yürütme, yargı, mahalli idareler ve temel hukuk',
        },
        {
          id: 'sos-guncel',
          title: 'Güncel Bilgiler & Genel Kültür',
          testCount: TESTS_PER_TOPIC,
          description: 'Uluslararası kuruluşlar, kültür-sanat ve güncel gelişmeler',
        }
      );
    } else {
      base.push(
        {
          id: 'sos-cog-harita',
          title: 'Harita Bilgisi, İzohips & Doğal Afetler',
          testCount: TESTS_PER_TOPIC,
          description: 'Ölçek, izohips okuma, küresel iklim ve ekstrem doğa olayları',
        },
        {
          id: 'sos-felsefe',
          title: 'Felsefe Temel Akımlar & Bilgi-Ahlak',
          testCount: TESTS_PER_TOPIC,
          description: 'Epistemoloji, ontoloji, etik, siyaset ve filozof görüşleri',
        },
        {
          id: 'sos-din',
          title: 'Din Kültürü & Ahlak Bilgisi',
          testCount: TESTS_PER_TOPIC,
          description: 'İnanç, ibadet, İslam düşüncesinde yorumlar ve ahlak',
        }
      );
    }
    return base;
  }

  return [
    { id: 'fen-fiz-hareket', title: 'Fizik: Hareket, Kuvvet & Enerji', testCount: TESTS_PER_TOPIC, description: 'Newton yasaları, sabit ivmeli hareket ve mekanik enerji' },
    { id: 'fen-fiz-basinc', title: 'Fizik: Basınç, Kaldırma Kuvveti & Isı-Dalgalar', testCount: TESTS_PER_TOPIC, description: 'Sıvı/katı basıncı, özkütle, ısı-sıcaklık ve dalga hareketi' },
    { id: 'fen-fiz-elektrik', title: 'Fizik: Elektrik, Manyetizma & Optik', testCount: TESTS_PER_TOPIC, description: 'Ohm yasası, lamba parlaklığı, aynalar ve mercekler' },
    { id: 'fen-kim-atom', title: 'Kimya: Atom Yapısı & Periyodik Sistem', testCount: TESTS_PER_TOPIC, description: 'Proton-nötron, elektron dizilimi ve periyodik özellikler' },
    { id: 'fen-kim-mol', title: 'Kimya: Mol Kavramı, Türler & Tepkimeler', testCount: TESTS_PER_TOPIC, description: 'Güçlü-zayıf etkileşimler, mol hesapları ve kimyasal yasalar' },
    { id: 'fen-kim-asit', title: 'Kimya: Asit-Baz, Karışımlar & Bileşikler', testCount: TESTS_PER_TOPIC, description: 'pH ölçeği, derişim hesapları ve çözeltiler' },
    { id: 'fen-biyo-hucre', title: 'Biyoloji: Hücre, Organeller & Metabolizma', testCount: TESTS_PER_TOPIC, description: 'Mitokondri, ribozom, madde geçişleri ve enzimler' },
    { id: 'fen-biyo-ekoloji', title: 'Biyoloji: Kalıtım, Sınıflandırma & Ekoloji', testCount: TESTS_PER_TOPIC, description: 'Soy ağacı, besin zinciri, ekosistem ve madde döngüleri' },
  ];
}

export function getTestListForTopic(
  category: PracticeCategory,
  topicTitle: string,
  isKpss: boolean
): PracticeTestMeta[] {
  if (category === 'Deneme') {
    return Array.from({ length: DENEME_COUNT }, (_, idx) => {
      const n = idx + 1;
      return {
        testNumber: n,
        title: `Deneme ${n}`,
        subtitle: isKpss
          ? '120 Soruluk Gerçek KPSS GY-GK Denemesi (30 TR • 30 MAT • 60 GK)'
          : '120 Soruluk Gerçek MSÜ Denemesi (40 TR • 40 MAT • 20 SOS • 20 FEN)',
        questionCount: 120,
        minTier: n === 1 ? 'trial' : n <= 50 ? 'standard' : 'pro',
      };
    });
  }

  return Array.from({ length: TESTS_PER_TOPIC }, (_, idx) => {
    const n = idx + 1;
    return {
      testNumber: n,
      title: `Test ${n}`,
      subtitle: `${topicTitle} • 10 soruluk konu testi`,
      questionCount: 10,
      minTier: n <= 20 ? 'standard' : 'pro',
    };
  });
}

function makeOptions(
  correct: string,
  distractors: [string, string, string, string],
  seed: number
): { options: [string, string, string, string, string]; correctIndex: number } {
  const idx = Math.abs(seed) % 5;
  const arr = [...distractors];
  arr.splice(idx, 0, correct);
  return {
    options: arr as [string, string, string, string, string],
    correctIndex: idx,
  };
}

// Pick 4 distinct indices from [0..len-1] deterministically using a global unique index
function pickDistinct4(uid: number, len: number): [number, number, number, number] {
  const a = uid % len;
  const b = (a + 1 + (Math.floor(uid / len) % (len - 1))) % len;
  let c = (b + 1 + (Math.floor(uid / (len * 2)) % (len - 2))) % len;
  while (c === a || c === b) c = (c + 1) % len;
  let d = (c + 1 + (Math.floor(uid / (len * 3)) % (len - 3))) % len;
  while (d === a || d === b || d === c) d = (d + 1) % len;
  return [a, b, c, d];
}

// ============================================================================
// UNIQUE MATHEMATICAL QUESTION GENERATOR (Topics + Deneme separated by mode)
// ============================================================================
function buildUniqueMath(
  track: ExamTrack,
  isDeneme: boolean,
  topicId: string,
  topicTitle: string,
  testNum: number,
  qIdx: number
): PracticeQuestionItem {
  const trackTag = track === 'kpss-ortaogretim' ? 'KPSS' : 'MSÜ';
  const uid = (testNum - 1) * 40 + qIdx + (track === 'kpss-ortaogretim' ? 7000 : 0);
  const id = `${track}-${isDeneme ? 'den' : topicId}-t${testNum}-m${qIdx + 1}`;

  if (!isDeneme) {
    const items = ['kitaplığın', 'deponun', 'mağazanın', 'atölyenin', 'kütüphanenin', 'fabrikanın', 'kantin', 'kırtasiyenin', 'ofisin', 'aracın'];
    const item = items[uid % items.length];

    if (topicId === 'mat-denklem') {
      // Multi-step fraction + linear equation: 2(x - a) + 3(x + b) = c
      const x = 4 + (uid % 29);
      const a = 1 + (qIdx % 6);
      const b = 2 + (Math.floor(uid / 29) % 7);
      const c = 2 * (x - a) + 3 * (x + b);
      const { options, correctIndex } = makeOptions(
        String(x + a),
        [String(x + a - 2), String(x + a - 1), String(x + a + 2), String(x + a + 4)],
        uid
      );
      return {
        id, track, category: 'Matematik', testNumber: testNum, subject: 'Matematik', topic: topicTitle, difficulty: 'Orta',
        stem: `[${trackTag} • K${testNum}.${qIdx + 1}] Bir denklemde 2(x - ${a}) + 3(x + ${b}) = ${c} eşitliği sağlanmaktadır. Buna göre (x + ${a}) değeri kaçtır?`,
        options,
        correctIndex,
        explanation: `5x + ${3 * b - 2 * a} = ${c} → x = ${x}. İstenen değer x + ${a} = ${x + a}.`,
      };
    }

    if (topicId === 'mat-oran') {
      // Real OSYM two-step profit + discount problem
      const markup = [20, 40, 50, 60][(uid + qIdx) % 4];
      const disc = [10, 20, 25][(uid + qIdx) % 3];
      const netFactor = ((100 + markup) * (100 - disc)) / 100;
      const diff = Number((netFactor - 100).toFixed(1));
      const label = diff > 0 ? `%${diff} kâr` : diff < 0 ? `%${Math.abs(diff)} zarar` : 'Ne kâr ne zarar';
      const { options, correctIndex } = makeOptions(
        label,
        ['%5 kâr', '%12 kâr', '%8 zarar', '%15 kâr'],
        uid
      );
      return {
        id, track, category: 'Matematik', testNumber: testNum, subject: 'Matematik', topic: topicTitle, difficulty: track === 'msu' ? 'MSÜ Provası' : 'Orta',
        stem: `[${trackTag} • K${testNum}.${qIdx + 1}] Bir satıcı, maliyet fiyatının %${markup} fazlasına etiketlediği bir ürüne satış fiyatı üzerinden %${disc} indirim uyguluyor. Bu satıştan elde edilen kâr-zarar durumu nedir?`,
        options,
        correctIndex,
        explanation: `Maliyet 100 TL olsun: Etiket ${100 + markup} TL, %${disc} indirimli satış ${netFactor} TL → ${label}.`,
      };
    }

    if (topicId === 'mat-hareket') {
      // Same-direction overtaking problem
      const vSlow = 40 + (uid % 8) * 5;
      const vFast = vSlow + 15 + (qIdx % 4) * 5;
      const headStartHours = 2 + (qIdx % 3);
      const gap = vSlow * headStartHours;
      const catchHours = Number((gap / (vFast - vSlow)).toFixed(1));
      const { options, correctIndex } = makeOptions(`${catchHours} saat`, [`${catchHours - 1} saat`, `${catchHours + 1} saat`, `${catchHours + 2} saat`, `${headStartHours} saat`], uid);
      return {
        id, track, category: 'Matematik', testNumber: testNum, subject: 'Matematik', topic: topicTitle, difficulty: track === 'msu' ? 'MSÜ Provası' : 'Orta',
        stem: `[${trackTag} • K${testNum}.${qIdx + 1}] A kentinden saatte ${vSlow} km hızla hareket eden bir araçtan ${headStartHours} saat sonra, aynı yönde saatte ${vFast} km hızla ikinci bir araç yola çıkıyor. İkinci araç ilk araca kaç saat sonra yetişir?`,
        options, correctIndex, explanation: `Aradaki fark = ${vSlow} × ${headStartHours} = ${gap} km. Hız farkı = ${vFast - vSlow} km/sa → ${gap} / ${vFast - vSlow} = ${catchHours} saat.`,
      };
    }

    if (topicId === 'mat-yas') {
      // Past-future age ratio problem
      const k = 3 + (uid % 5);
      const child = 2 * k + 4;
      const parent = 5 * k + 4;
      const sumNow = child + parent;
      const { options, correctIndex } = makeOptions(String(parent), [String(parent - 4), String(parent - 2), String(parent + 3), String(child)], uid);
      return {
        id, track, category: 'Matematik', testNumber: testNum, subject: 'Matematik', topic: topicTitle, difficulty: 'Orta',
        stem: `[${trackTag} • K${testNum}.${qIdx + 1}] 4 yıl önce annenin yaşı çocuğunun yaşının 2,5 katıydı. Bugün ikisinin yaşları toplamı ${sumNow} olduğuna göre anne bugün kaç yaşındadır?`,
        options, correctIndex, explanation: `4 yıl önce toplam = ${sumNow - 8} = 7k → k = ${k}. Anne bugün 5(${k}) + 4 = ${parent} yaşındadır.`,
      };
    }

    if (topicId === 'mat-uslu') {
      // Exponential equation: 2^(x+2) + 2^x = 5 * 2^n
      const n = 2 + (uid % 7);
      const rhs = 5 * Math.pow(2, n);
      const { options, correctIndex } = makeOptions(String(n), [String(n - 1), String(n + 1), String(n + 2), String(n + 3)], uid);
      return {
        id, track, category: 'Matematik', testNumber: testNum, subject: 'Matematik', topic: topicTitle, difficulty: 'Orta',
        stem: `[${trackTag} • K${testNum}.${qIdx + 1}] 2^(x+2) + 2^x = ${rhs} denklemini sağlayan x tam sayısı kaçtır?`,
        options, correctIndex, explanation: `2^x(4 + 1) = 5 · 2^${n} → 2^x = 2^${n} → x = ${n}.`,
      };
    }

    // Two-digit number digit reversal: AB - BA = 9(A-B)
    const diff = 2 + (uid % 7);
    const abMin = 10 * (diff + 1) + 1;
    const abVal = abMin + (qIdx % 2) * 11;
    const baVal = (abVal % 10) * 10 + Math.floor(abVal / 10);
    const sumDigits = Math.floor(abVal / 10) + (abVal % 10);
    const { options, correctIndex } = makeOptions(String(sumDigits), [String(sumDigits - 2), String(sumDigits - 1), String(sumDigits + 2), String(diff)], uid);
    return {
      id, track, category: 'Matematik', testNumber: testNum, subject: 'Matematik', topic: topicTitle, difficulty: 'Orta',
      stem: `[${trackTag} • K${testNum}.${qIdx + 1}] İki basamaklı AB doğal sayısının rakamları yer değiştirildiğinde sayı ${abVal - baVal} azalmaktadır. Bu koşulu sağlayan en küçük AB sayısı için ${item} içindeki A+B toplamı kaçtır?`,
      options, correctIndex, explanation: `9(A - B) = ${abVal - baVal} → A - B = ${diff}. En küçük AB = ${abMin} → A+B = ${sumDigits}.`,
    };
  }

  // DENEME-ONLY MATH (10 realistic multi-step OSYM problem structures)
  const kind = qIdx % 10;
  if (kind === 0) {
    // Worker A works t days alone, then A+B finish together
    const a = 6 + (uid % 4) * 3;
    const b = a * 2;
    const alone = 2 + (qIdx % 3);
    const rem = 1 - alone / a;
    const togetherDays = Number((rem / (1 / a + 1 / b)).toFixed(1));
    const { options, correctIndex } = makeOptions(`${togetherDays} gün`, [`${togetherDays - 1} gün`, `${togetherDays + 1} gün`, `${togetherDays + 2} gün`, `${alone} gün`], uid);
    return {
      id, track, category: 'Deneme', testNumber: testNum, subject: 'Matematik', topic: 'İşçi Problemleri', difficulty: 'Orta',
      stem: `[${trackTag} D${testNum} • M${qIdx + 1}] Bir işi Ahmet tek başına ${a} günde, Mehmet ise ${b} günde bitirebilmektedir. Ahmet ${alone} gün tek başına çalıştıktan sonra Mehmet de katılıyor. Kalan işi ikisi birlikte kaç günde bitirirler?`,
      options, correctIndex, explanation: `Ahmet ${alone}/${a} iş yaptı; kalan ${rem.toFixed(2)} işi birlikte (1/${a} + 1/${b}) hızla ${togetherDays} günde bitirirler.`,
    };
  }
  if (kind === 1) {
    // Mixing two different concentration solutions
    const w1 = 20 + (uid % 5) * 10;
    const p1 = 20;
    const w2 = w1;
    const p2 = 40 + (qIdx % 3) * 10;
    const finalPct = (w1 * p1 + w2 * p2) / (w1 + w2);
    const { options, correctIndex } = makeOptions(`%${finalPct}`, [`%${finalPct - 5}`, `%${finalPct + 5}`, `%${p1 + 5}`, `%${p2}`], uid);
    return {
      id, track, category: 'Deneme', testNumber: testNum, subject: 'Matematik', topic: 'Karışım Problemleri', difficulty: 'Orta',
      stem: `[${trackTag} D${testNum} • M${qIdx + 1}] Tuz oranı %${p1} olan ${w1} g tuzlu su ile tuz oranı %${p2} olan ${w2} g tuzlu su karıştırılırsa yeni karışımın tuz oranı yüzde kaç olur?`,
      options, correctIndex, explanation: `Eşit kütleler karıştırıldığında ortalama alınır: (%${p1} + %${p2}) / 2 = %${finalPct}.`,
    };
  }
  if (kind === 2) {
    // Geometry: Rectangle with ratio of sides
    const k = 2 + (uid % 7);
    const shortS = 3 * k;
    const longS = 4 * k;
    const perim = 2 * (shortS + longS);
    const area = shortS * longS;
    const { options, correctIndex } = makeOptions(`${area} cm²`, [`${area - 12} cm²`, `${area + 12} cm²`, `${area + 24} cm²`, `${perim * 2} cm²`], uid);
    return {
      id, track, category: 'Deneme', testNumber: testNum, subject: 'Matematik', topic: 'Geometri - Alan', difficulty: 'Orta',
      stem: `[${trackTag} D${testNum} • M${qIdx + 1}] Kısa kenarının uzun kenarına oranı 3/4 olan bir dikdörtgenin çevresi ${perim} cm olduğuna göre alanı kaç cm²’dir?`,
      options, correctIndex, explanation: `2(3k + 4k) = 14k = ${perim} → k = ${k}. Alan = ${shortS} × ${longS} = ${area} cm².`,
    };
  }
  if (kind === 3) {
    const both = 2 + (uid % 11);
    const onlyA = 4 + (qIdx % 13);
    const onlyB = 5 + (Math.floor(uid / 11) % 13);
    const total = both + onlyA + onlyB;
    const { options, correctIndex } = makeOptions(String(total), [String(total - 3), String(total + 2), String(total + both), String(onlyA + onlyB)], uid);
    return {
      id, track, category: 'Deneme', testNumber: testNum, subject: 'Matematik', topic: 'Kümeler', difficulty: 'Orta',
      stem: `[${trackTag} D${testNum} • M${qIdx + 1}] Bir grupta satranç oynayan ${onlyA + both}, dama oynayan ${onlyB + both} kişi vardır. Her iki oyunu da oynayan ${both} kişi olduğuna göre en az bir oyun oynayan kaç kişidir?`,
      options, correctIndex, explanation: `${onlyA + both} + ${onlyB + both} - ${both} = ${total}.`,
    };
  }
  if (kind === 4) {
    // Arithmetic mean of 5 days
    const avg = 40 + (uid % 45);
    const total5 = avg * 5;
    const { options, correctIndex } = makeOptions(String(avg), [String(avg - 5), String(avg - 2), String(avg + 4), String(avg + 8)], uid);
    return {
      id, track, category: 'Deneme', testNumber: testNum, subject: 'Matematik', topic: 'Ortalama Problemleri', difficulty: 'Temel',
      stem: `[${trackTag} D${testNum} • M${qIdx + 1}] Beş gün boyunca toplam ${total5} soru çözen bir öğrencinin günlük soru ortalaması kaçtır?`,
      options, correctIndex, explanation: `${total5} / 5 = ${avg} soru.`,
    };
  }
  if (kind === 5) {
    // Profit/loss
    const cost = (5 + (uid % 15)) * 20;
    const profitPct = [15, 20, 25, 30, 40][uid % 5];
    const sell = cost + (cost * profitPct) / 100;
    const { options, correctIndex } = makeOptions(`${sell} TL`, [`${sell - 20} TL`, `${sell - 10} TL`, `${sell + 15} TL`, `${sell + 30} TL`], uid);
    return {
      id, track, category: 'Deneme', testNumber: testNum, subject: 'Matematik', topic: 'Kâr-Zarar', difficulty: 'Orta',
      stem: `[${trackTag} D${testNum} • M${qIdx + 1}] Maliyeti ${cost} TL olan bir ürün %${profitPct} kârla kaç TL’ye satılır?`,
      options, correctIndex, explanation: `${cost} + (${cost} × %${profitPct}) = ${sell} TL.`,
    };
  }
  if (kind === 6) {
    // Divisibility / remainder
    const div = 7 + (uid % 6);
    const quot = 4 + (Math.floor(uid / 6) % 9);
    const rem = 2 + (uid % (div - 2));
    const num = div * quot + rem;
    const { options, correctIndex } = makeOptions(String(rem), [String(0), String(1), String(rem + 1), String(div - 1)], uid);
    return {
      id, track, category: 'Deneme', testNumber: testNum, subject: 'Matematik', topic: 'Bölme-Bölünebilme', difficulty: 'Temel',
      stem: `[${trackTag} D${testNum} • M${qIdx + 1}] ${num} sayısının ${div} ile bölümünden elde edilen kalan kaçtır?`,
      options, correctIndex, explanation: `${num} = ${div} × ${quot} + ${rem} olduğundan kalan ${rem} olur.`,
    };
  }
  if (kind === 7) {
    // System of 2 linear equations: x+y=S, x-y=D
    const y = 3 + (uid % 14);
    const diff = 2 + (qIdx % 9);
    const x = y + diff;
    const sum = x + y;
    const { options, correctIndex } = makeOptions(String(x), [String(y), String(x - 1), String(x + 2), String(sum)], uid);
    return {
      id, track, category: 'Deneme', testNumber: testNum, subject: 'Matematik', topic: 'Denklem Sistemleri', difficulty: 'Orta',
      stem: `[${trackTag} D${testNum} • M${qIdx + 1}] Toplamları ${sum}, farkları ${diff} olan iki sayıdan büyük olanı kaçtır?`,
      options, correctIndex, explanation: `2x = ${sum + diff} → x = ${x}.`,
    };
  }
  if (kind === 8) {
    // Triangle interior angles
    const a1 = 35 + (uid % 35);
    const a2 = 45 + (Math.floor(uid / 35) % 40);
    const a3 = 180 - a1 - a2;
    const { options, correctIndex } = makeOptions(`${a3}°`, [`${a3 - 5}°`, `${a3 + 5}°`, `${a3 + 10}°`, `${180 - a1}°`], uid);
    return {
      id, track, category: 'Deneme', testNumber: testNum, subject: 'Matematik', topic: 'Geometri - Üçgende Açılar', difficulty: 'Temel',
      stem: `[${trackTag} D${testNum} • M${qIdx + 1}] İki iç açısının ölçüsü ${a1}° ve ${a2}° olan bir üçgenin üçüncü iç açısı kaç derecedir?`,
      options, correctIndex, explanation: `180° - (${a1}° + ${a2}°) = ${a3}°.`,
    };
  }
  // Probability
  const red = 2 + (uid % 5);
  const blue = 3 + (qIdx % 5);
  const totalBalls = red + blue;
  const { options, correctIndex } = makeOptions(`${red}/${totalBalls}`, [`${blue}/${totalBalls}`, `1/${totalBalls}`, `${red}/${totalBalls + 2}`, `1/2`], uid);
  return {
    id, track, category: 'Deneme', testNumber: testNum, subject: 'Matematik', topic: 'Olasılık', difficulty: 'Orta',
    stem: `[${trackTag} D${testNum} • M${qIdx + 1}] Bir torbada ${red} kırmızı ve ${blue} mavi bilye vardır. Rastgele çekilen bir bilyenin kırmızı olma olasılığı nedir?`,
    options, correctIndex, explanation: `Toplam ${totalBalls} bilyeden ${red} tanesi kırmızı olduğundan olasılık ${red}/${totalBalls}.`,
  };
}

// ============================================================================
// COMBINATORIAL NON-REPEATING TURKCE / SOSYAL / FEN GENERATORS
// ============================================================================
const NAMES_POOL = ['Ali', 'Burak', 'Cem', 'Deniz', 'Ece', 'Furkan', 'Gizem', 'Hakan', 'İrem', 'Kaan', 'Lale', 'Mert', 'Nisa', 'Onur', 'Pınar', 'Serkan'];
const VERB_WORDS: Array<[string, string]> = [
  ['yazdı', 'Geçişli'], ['bekledi', 'Geçişsiz'], ['açıldı', 'Edilgen'], ['buluştu', 'İşteş'], ['süslendi', 'Dönüşlü'],
  ['okudu', 'Geçişli'], ['yürüdü', 'Geçişsiz'], ['yapıldı', 'Edilgen'], ['selamlaştı', 'İşteş'], ['tarandı', 'Dönüşlü'],
];
const PLACES = ['kütüphanede', 'okulda', 'parkta', 'salonda', 'bahçede', 'evde', 'sınıfta', 'laboratuvarda', 'kampta', 'stadyumda'];
const OBJECTS = ['kitabı', 'defteri', 'raporu', 'mektubu', 'notları', 'dosyayı', 'haritayı', 'projeyi', 'makaleyi', 'soruları'];

const WRITING_PAIRS: Array<[string, string]> = [
  ['yalnız', 'yanlız'], ['yanlış', 'yalnış'], ['herkes', 'herkez'], ['birkaç', 'bir kaç'], ['hiçbir', 'hiç bir'],
  ['herhangi', 'her hangi'], ['bir şey', 'birşey'], ['her şey', 'herşey'], ['pek çok', 'pekçok'], ['şoför', 'şöför'],
  ['sürpriz', 'süpriz'], ['makine', 'makina'], ['orijinal', 'orjinal'], ['stajyer', 'stajer'], ['laboratuvar', 'labaratuvar'],
  ['restoran', 'restorant'], ['kravat', 'kıravat'], ['tıraş', 'traş'], ['kılavuz', 'klavuz'], ['kulüp', 'klüp'],
];

const DENEME_COMPOUNDS: Array<[string, string]> = [
  ['fark etmeden', 'farketmeden'], ['terk etti', 'terketti'], ['arz ederim', 'arzederim'], ['rast geldi', 'rastgeldi'],
  ['söz etti', 'sözetti'], ['hak etti', 'haketti'], ['göç etti', 'göçetti'], ['affetti', 'af etti'],
  ['hissetti', 'his etti'], ['reddetti', 'red etti'], ['kayboldu', 'kayıp oldu'], ['emretti', 'emir etti'],
  ['zannetti', 'zan etti'], ['sabretti', 'sabır etti'], ['halletmek', 'hal etmek'], ['kaydetti', 'kayıt etti'],
];

const HIST_EVENTS: Array<{ title: string; year: number; detail: string }> = [
  { title: 'Malazgirt Zaferi', year: 1071, detail: 'Anadolu’nun kapılarının Türklere açılması' },
  { title: 'İstanbul’un Fethi', year: 1453, detail: 'Orta Çağ’ın kapanıp Yeni Çağ’ın başlaması' },
  { title: 'Pasarofça Antlaşması', year: 1718, detail: 'Lale Devri’nin başlaması' },
  { title: 'Sened-i İttifak', year: 1808, detail: 'Padişahın yetkilerinin ilk kez sınırlandırılması' },
  { title: 'Tanzimat Fermanı', year: 1839, detail: 'Hukuk devleti yolunda ilk büyük adım' },
  { title: 'Islahat Fermanı', year: 1856, detail: 'Azınlıklara geniş haklar tanınması' },
  { title: 'Kanun-i Esasi', year: 1876, detail: 'İlk yazılı Osmanlı anayasasının ilanı' },
  { title: 'II. Meşrutiyet', year: 1908, detail: 'Anayasal yönetimin yeniden başlaması' },
  { title: 'Havza Genelgesi', year: 1919, detail: 'İşgallere karşı mitingler düzenlenmesi' },
  { title: 'Erzurum Kongresi', year: 1919, detail: 'Manda ve himayenin ilk kez reddedilmesi' },
  { title: 'Gümrü Antlaşması', year: 1920, detail: 'TBMM’nin ilk uluslararası antlaşması' },
  { title: 'Sakarya Meydan Muharebesi', year: 1921, detail: 'Mustafa Kemal’e Gazilik ve Mareşallik verilmesi' },
  { title: 'Saltanatın Kaldırılması', year: 1922, detail: 'Osmanlı saltanatının sona erdirilmesi' },
  { title: 'Lozan Barış Antlaşması', year: 1923, detail: 'Yeni Türk devletinin tam bağımsızlığının tescili' },
  { title: 'Tevhid-i Tedrisat Kanunu', year: 1924, detail: 'Tüm okulların MEB’e bağlanması' },
  { title: 'Medeni Kanun’un Kabulü', year: 1926, detail: 'Aile ve miras hukukunda eşitlik sağlanması' },
  { title: 'Harf İnkılabı', year: 1928, detail: 'Latin esaslı yeni Türk alfabesinin kabulü' },
  { title: 'Soyadı Kanunu', year: 1934, detail: 'Her vatandaşın soyadı almasının zorunlu kılınması' },
  { title: 'Sadabat Paktı', year: 1937, detail: 'Doğu sınırının güvence altına alınması' },
  { title: 'Hatay’ın Anavatana Katılması', year: 1939, detail: 'Misak-ı Millî’ye uygun son sınır düzenlemesi' },
];

const GEO_CIT_FACTS: Array<[string, string]> = [
  ['Rize', 'Türkiye’nin en fazla yağış alan ili'],
  ['Kızılırmak', 'Tamamı Türkiye sınırları içinde doğup dökülen en uzun akarsu'],
  ['Van Gölü', 'Türkiye’nin yüzölçümü en büyük gölü'],
  ['Ağrı Dağı', '5137 m ile Türkiye’nin en yüksek volkanik dağı'],
  ['Çukurova', 'Seyhan ve Ceyhan nehirlerinin oluşturduğu en büyük delta ovası'],
  ['Bafra Ovası', 'Kızılırmak’ın Karadeniz’e döküldüğü yerdeki delta ovası'],
  ['Suriye', 'Türkiye’nin yaklaşık 911 km ile en uzun kara sınırı'],
  ['Maki', 'Akdeniz ikliminin karakteristik doğal bitki örtüsü'],
  ['Çernezyom', 'Erzurum-Kars platosunun verimli kara toprağı'],
  ['Bor', 'Balıkesir, Eskişehir ve Kütahya’da çıkarılan stratejik maden'],
  ['Çay', 'Yalnızca Doğu Karadeniz’de yetiştirilen tarım ürünü'],
  ['TBMM', '1982 Anayasası’na göre 600 milletvekilinden oluşan yasama organı'],
  ['Cumhurbaşkanı', '1982 Anayasası’na göre yürütme yetkisini kullanan makam'],
  ['Danıştay', 'İdari mahkeme kararlarının son inceleme mercii'],
  ['Yargıtay', 'Adliye mahkemesi kararlarının son inceleme mercii'],
  ['Sayıştay', 'Kamu idarelerinin mali denetimini TBMM adına yapan kurum'],
  ['Anayasa Mahkemesi', 'Kanunların Anayasa’ya uygunluğunu denetleyen yüksek mahkeme'],
  ['YSK', 'Seçimlerin yönetimi ve denetiminden sorumlu yüksek kurul'],
];

function buildUniqueVerbal(
  track: ExamTrack,
  category: PracticeCategory,
  isDeneme: boolean,
  topicId: string,
  topicTitle: string,
  testNum: number,
  qIdx: number
): PracticeQuestionItem {
  const trackTag = track === 'kpss-ortaogretim' ? 'KPSS' : 'MSÜ';
  const uid = (testNum - 1) * 60 + qIdx + (track === 'kpss-ortaogretim' ? 15000 : 0) + (isDeneme ? 50000 : 0);
  const id = `${track}-${topicId}-t${testNum}-v${qIdx + 1}`;
  const topicTag = isDeneme ? `D${testNum}` : `${topicId.toUpperCase()}•T${testNum}`;

  if (category === 'Türkçe' || (isDeneme && topicId === 'den-tr')) {
    const n1 = NAMES_POOL[uid % NAMES_POOL.length];
    const n2 = NAMES_POOL[(uid + 3) % NAMES_POOL.length];
    const n3 = NAMES_POOL[(uid + 7) % NAMES_POOL.length];
    const n4 = NAMES_POOL[(uid + 11) % NAMES_POOL.length];
    const n5 = NAMES_POOL[(uid + 13) % NAMES_POOL.length];
    const place = PLACES[Math.floor(uid / 16) % PLACES.length];
    const obj = OBJECTS[Math.floor(uid / 7) % OBJECTS.length];

    if (isDeneme) {
      const mode = qIdx % 3;
      if (mode === 0) {
        const [corr, wrong] = DENEME_COMPOUNDS[uid % DENEME_COMPOUNDS.length];
        const dIdx = pickDistinct4(uid + 5, DENEME_COMPOUNDS.length);
        const distractors = dIdx.map((idx) =>
          DENEME_COMPOUNDS[idx][0] === corr ? DENEME_COMPOUNDS[(idx + 1) % DENEME_COMPOUNDS.length][0] : DENEME_COMPOUNDS[idx][0]
        ) as [string, string, string, string];
        const { options, correctIndex } = makeOptions(wrong, distractors, uid);
        return {
          id, track, category: 'Deneme', testNumber: testNum, subject: 'Türkçe', topic: 'Yazım Kuralları (ÖSYM)', difficulty: 'Orta',
          stem: `[${trackTag} ${topicTag}.${qIdx + 1}] ${n1}, ${place} ${obj} incelerken uzun bir değerlendirme kaleme aldı. Ancak yazısında '${wrong}' ifadesini kullanırken TDK kuralını gözden kaçırdı. Bu metindeki yazım yanlışı hangi ifadede yapılmıştır?`,
          options, correctIndex, explanation: `Ses düşmesi/türemesi kuralına göre doğru yazım "${corr}" olmalıdır.`,
        };
      }
      if (mode === 1) {
        const { options, correctIndex } = makeOptions(
          'Özne – Dolaylı Tümleç – Belirtili Nesne – Yüklem',
          [
            'Özne – Zarf Tümleci – Yüklem',
            'Dolaylı Tümleç – Özne – Nesne – Yüklem',
            'Özne – Belirtisiz Nesne – Zarf Tümleci – Yüklem',
            'Zarf Tümleci – Özne – Dolaylı Tümleç – Yüklem',
          ],
          uid
        );
        return {
          id, track, category: 'Deneme', testNumber: testNum, subject: 'Türkçe', topic: 'Cümlenin Ögeleri', difficulty: 'Orta',
          stem: `[${trackTag} ${topicTag}.${qIdx + 1}] "${n1}, ${place} elindeki ${obj} özenle düzenledi." cümlesinin öge dizilişi aşağıdakilerden hangisidir? (Özne, yer tamlayıcısı, nesne ve yüklemi sırayla belirleyiniz.)`,
          options, correctIndex, explanation: `Kim? ${n1} (Özne) • Nerede? ${place} (Dolaylı Tümleç) • Neyi? elindeki ${obj} (Belirtili Nesne) • Ne yaptı? düzenledi (Yüklem).`,
        };
      }
      const { options, correctIndex } = makeOptions(
        'Yalnızca ezberin kalıcı başarıyı garanti ettiği',
        [
          'Anlayarak okumanın yorum gücünü artırdığı',
          'Düzenli tekrarın bilgiyi pekiştirdiği',
          'Planlı çalışmanın zamanı verimli kıldığı',
          'Hata analizinin netleri yükselttiği',
        ],
        uid
      );
      return {
        id, track, category: 'Deneme', testNumber: testNum, subject: 'Türkçe', topic: 'Paragraf Yorumu', difficulty: 'Orta',
        stem: `[${trackTag} ${topicTag}.${qIdx + 1}] ${n1}, ${place} yaptığı sınav hazırlığında yalnızca ezbere dayalı yöntemlerin kısa sürede unutulduğunu; buna karşın anlayarak okuma, düzenli tekrar ve hata analizinin kalıcı başarı getirdiğini savunmaktadır. Bu parçadan hareketle ${n1}’in savunduğu görüşe göre aşağıdakilerden hangisine ulaşılamaz?`,
        options, correctIndex, explanation: `Parçada ezberin tek başına kalıcı başarı getirmediği vurgulanmaktadır.`,
      };
    }

    if (topicId === 'tr-yazim') {
      const [corr, wrong] = WRITING_PAIRS[uid % WRITING_PAIRS.length];
      const dIdx = pickDistinct4(uid + 2, WRITING_PAIRS.length);
      const distractors = dIdx.map((idx) =>
        WRITING_PAIRS[idx][0] === corr ? WRITING_PAIRS[(idx + 1) % WRITING_PAIRS.length][0] : WRITING_PAIRS[idx][0]
      ) as [string, string, string, string];
      const { options, correctIndex } = makeOptions(wrong, distractors, uid);
      return {
        id, track, category, testNumber: testNum, subject: 'Türkçe', topic: topicTitle, difficulty: 'Orta',
        stem: `[${trackTag} ${topicTag}.${qIdx + 1}] "${n1}, ${place} ${obj} düzenlerken '${wrong}' sözcüğünü yanlış yazdığını sonradan fark etti." Bu cümledeki yazım yanlışı hangi sözcükten kaynaklanmaktadır?`,
        options, correctIndex, explanation: `TDK Yazım Kılavuzu’na göre doğru yazım "${corr}" olmalıdır.`,
      };
    }

    if (topicId === 'tr-mantik') {
      const { options, correctIndex } = makeOptions(n2, [n1, n3, n4, n5], uid);
      return {
        id, track, category, testNumber: testNum, subject: 'Türkçe', topic: topicTitle, difficulty: track === 'msu' ? 'MSÜ Provası' : 'Orta',
        stem: `[${trackTag} ${topicTag}.${qIdx + 1}] ${place} düzenlenen bilgi yarışmasında ${n1}, ${n2}, ${n3}, ${n4} ve ${n5} ilk beş sırayı paylaşmıştır. ${n5} beşincidir. ${n4}, ${n3}’ün hemen arkasındadır. ${n3} ikinci değildir ve ${n2}, ${n1}’in hemen önündedir. Buna göre yarışmayı birinci sırada tamamlayan kimdir?`,
        options, correctIndex, explanation: `${n5} 5., ${n3}-${n4} (3-4), ${n2}-${n1} (1-2) sırasına yerleşir; birinci ${n2}’dir.`,
      };
    }

    const [verb, voice] = VERB_WORDS[uid % VERB_WORDS.length];
    const allVoices = ['Geçişli', 'Geçişsiz', 'Edilgen', 'İşteş', 'Dönüşlü'];
    const dist = allVoices.filter((v) => v !== voice) as [string, string, string, string];
    const { options, correctIndex } = makeOptions(voice, dist, uid);
    return {
      id, track, category, testNumber: testNum, subject: 'Türkçe', topic: topicTitle, difficulty: 'Orta',
      stem: `[${trackTag} ${topicTag}.${qIdx + 1}] "${n1}, akşamüstü ${place} uzun zamandır beklediği ${obj} dikkatle ${verb}." cümlesindeki yüklemin çatı/nesne özelliği aşağıdakilerden hangisidir?`,
      options, correctIndex, explanation: `"${verb}" yüklemi dil bilgisi bakımından ${voice} özellik gösterir.`,
    };
  }

  if (category === 'Sosyal' || (isDeneme && topicId === 'den-sos')) {
    if (isDeneme) {
      if (qIdx % 2 === 0) {
        const [i1, i2, i3, i4] = pickDistinct4(uid, HIST_EVENTS.length);
        const picked = [HIST_EVENTS[i1], HIST_EVENTS[i2], HIST_EVENTS[i3], HIST_EVENTS[i4]];
        const earliest = [...picked].sort((a, b) => a.year - b.year)[0];
        const latest = [...picked].sort((a, b) => b.year - a.year)[0];
        const dist = picked.filter((p) => p.title !== earliest.title).map((p) => p.title);
        const { options, correctIndex } = makeOptions(
          earliest.title,
          [dist[0], dist[1], dist[2], 'Hepsi aynı dönemde gerçekleşmiştir'],
          uid
        );
        return {
          id, track, category: 'Deneme', testNumber: testNum, subject: 'Sosyal', topic: 'Tarih Kronolojisi (ÖSYM)', difficulty: 'Orta',
          stem: `[${trackTag} D${testNum} • S${qIdx + 1}] Türk tarihinin önemli dönüm noktalarından "${latest.title}" (${latest.year}) öncesinde gelişen olaylar incelendiğinde, aşağıdaki gelişmelerden hangisi kronolojik olarak diğerlerinden daha önce gerçekleşmiştir?`,
          options, correctIndex, explanation: `${earliest.title} (${earliest.year}) verilen seçenekler içinde en erken tarihlidir.`,
        };
      }
      const [i1, i2, i3, i4] = pickDistinct4(uid + 7, GEO_CIT_FACTS.length);
      const target = GEO_CIT_FACTS[i1];
      const dist = [GEO_CIT_FACTS[i2][0], GEO_CIT_FACTS[i3][0], GEO_CIT_FACTS[i4][0], 'Hiçbiri'] as [string, string, string, string];
      const { options, correctIndex } = makeOptions(target[0], dist, uid);
      return {
        id, track, category: 'Deneme', testNumber: testNum, subject: 'Sosyal', topic: 'Coğrafya & Anayasa (ÖSYM)', difficulty: 'Orta',
        stem: `[${trackTag} D${testNum} • S${qIdx + 1}] Türkiye’nin coğrafi özellikleri ve 1982 Anayasası idari yapısı dikkate alındığında, "${target[1]}" tanımı aşağıdakilerden hangisine karşılık gelir?`,
        options, correctIndex, explanation: `Doğru eşleştirme ${target[0]} olmalıdır.`,
      };
    }

    const [i1, i2, i3, i4] = pickDistinct4(uid, HIST_EVENTS.length);
    const ev = HIST_EVENTS[i1];
    const dist = [HIST_EVENTS[i2].title, HIST_EVENTS[i3].title, HIST_EVENTS[i4].title, 'Hiçbiri'] as [string, string, string, string];
    const { options, correctIndex } = makeOptions(ev.title, dist, uid);
    return {
      id, track, category, testNumber: testNum, subject: 'Sosyal', topic: topicTitle, difficulty: 'Orta',
      stem: `[${trackTag} ${topicTag}.${qIdx + 1}] Tarihî süreçte ${ev.year} yılında gerçekleşen ve "${ev.detail}" sonucunu doğuran gelişme aşağıdakilerden hangisidir?`,
      options, correctIndex, explanation: `${ev.title} (${ev.year}) bu gelişmeye karşılık gelir.`,
    };
  }

  // FEN (Multi-step OSYM Physics & Chemistry)
  if (qIdx % 2 === 0) {
    const m = 2 + (uid % 12);
    const a = 2 + (Math.floor(uid / 12) % 7);
    const friction = 4 + (qIdx % 5) * 2;
    const appliedF = m * a + friction;
    const { options, correctIndex } = makeOptions(`${a} m/s²`, [`${a - 1} m/s²`, `${a + 1} m/s²`, `${a + 2} m/s²`, `${appliedF} m/s²`], uid);
    return {
      id, track, category: isDeneme ? 'Deneme' : 'Fen', testNumber: testNum, subject: 'Fen', topic: isDeneme ? 'Fizik - Dinamik' : topicTitle, difficulty: 'Orta',
      stem: `[${trackTag} ${topicTag}.${qIdx + 1}] Sürtünme kuvvetinin ${friction} N olduğu yatay düzlemde duran ${m} kg kütleli cisme yatay doğrultuda ${appliedF} N kuvvet uygulanmaktadır. Cismin ivmesi kaç m/s² olur?`,
      options, correctIndex, explanation: `F_net = ${appliedF} - ${friction} = ${m * a} N → a = ${m * a} / ${m} = ${a} m/s².`,
    };
  }
  const p = 6 + (uid % 15);
  const charge = (qIdx % 3) + 1;
  const elec = p - charge;
  const n = p + 1 + (qIdx % 3);
  const mass = p + n;
  const { options, correctIndex } = makeOptions(String(mass), [String(mass - 2), String(mass + 1), String(p + elec), String(n + charge)], uid);
  return {
    id, track, category: isDeneme ? 'Deneme' : 'Fen', testNumber: testNum, subject: 'Fen', topic: isDeneme ? 'Kimya - İyon Yapısı' : topicTitle, difficulty: 'Orta',
    stem: `[${trackTag} ${topicTag}.${qIdx + 1}] +${charge} yüklü bir iyonun elektron sayısı ${elec} ve nötron sayısı ${n} olduğuna göre bu atomun kütle numarası kaçtır?`,
    options, correctIndex, explanation: `Proton = ${elec} + ${charge} = ${p}. Kütle numarası = ${p} + ${n} = ${mass}.`,
  };
}

export function getQuestionsForTest(
  track: ExamTrack,
  category: PracticeCategory,
  topicId: string | null,
  topicTitle: string,
  testNumber: number
): PracticeQuestionItem[] {
  if (category === 'Deneme') {
    const items: PracticeQuestionItem[] = [];
    const isKpss = track === 'kpss-ortaogretim';
    const trCount = isKpss ? 30 : 40;
    const matCount = isKpss ? 30 : 40;
    const sosCount = isKpss ? 60 : 20;
    const fenCount = isKpss ? 0 : 20;

    for (let i = 0; i < trCount; i++) {
      items.push(buildUniqueVerbal(track, 'Deneme', true, 'den-tr', 'Türkçe', testNumber, i));
    }
    for (let i = 0; i < matCount; i++) {
      items.push(buildUniqueMath(track, true, 'den-mat', 'Matematik', testNumber, i));
    }
    for (let i = 0; i < sosCount; i++) {
      items.push(buildUniqueVerbal(track, 'Deneme', true, 'den-sos', 'Sosyal', testNumber, i));
    }
    for (let i = 0; i < fenCount; i++) {
      items.push(buildUniqueVerbal(track, 'Deneme', true, 'den-fen', 'Fen', testNumber, i));
    }
    return items;
  }

  const activeTopicId = topicId ?? 'mat-temel';
  const result: PracticeQuestionItem[] = [];
  for (let i = 0; i < 10; i++) {
    if (category === 'Matematik') {
      result.push(buildUniqueMath(track, false, activeTopicId, topicTitle, testNumber, i));
    } else {
      result.push(buildUniqueVerbal(track, category, false, activeTopicId, topicTitle, testNumber, i));
    }
  }
  return result;
}
