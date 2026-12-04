import type { MsuSchool, PricingPlan, StudyTask, SubjectScores, TopicProgress, UserProfile } from '../types';

export const KPSS_DEMO_EMAIL = 'zeynep@kpssplus.demo';

export function calcKpssP94(scores: SubjectScores): {
  gyNet: number;
  gkNet: number;
  totalNet: number;
  p94: number;
} {
  const trNet = Math.max(0, scores.turkce.dogru - scores.turkce.yanlis * 0.25);
  const matNet = Math.max(0, scores.matematik.dogru - scores.matematik.yanlis * 0.25);
  const gkNet = Math.max(0, scores.sosyal.dogru - scores.sosyal.yanlis * 0.25);
  const gyNet = Number((trNet + matNet).toFixed(2));
  const totalNet = Number((gyNet + gkNet).toFixed(2));
  const p94 = Number(Math.min(100, Math.max(40, 55 + totalNet * 0.375)).toFixed(2));
  return { gyNet, gkNet: Number(gkNet.toFixed(2)), totalNet, p94 };
}

export const KPSS_PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    name: 'KPSS Başlangıç',
    badge: 'Temel',
    tagline: 'KPSS Ortaöğretim (P94) hazırlığına temel deneme takibiyle başla',
    monthlyPrice: 149,
    seasonalPrice: 1428,
    seasonalMonthlyEquivalent: 119,
    highlighted: false,
    ctaLabel: 'Başlangıç’ı Seç',
    features: [
      { text: 'Deneme 1–20 (120 Soru GY-GK) & P94 Hesaplama', included: true },
      { text: 'Konu Testleri (Test 1–10) • Günlük 120 Soru Limiti', included: true },
      { text: 'Konu İlerleme Takibi & Haftalık Etüt Programı', included: true },
      { text: 'Süreli Sınav Modu & Ders Bazlı Canlı Optik Form', included: false },
      { text: 'Yanlış & Boş Soru Defteri (Otomatik Telafi)', included: false },
      { text: 'Akıllı Trend Uyarıları & PDF Gelişim Raporu', included: false },
      { text: 'Bakanlık & Kadro Taban Puanı (P94) Karşılaştırma', included: false },
    ],
  },
  {
    id: 'harp-plus',
    name: 'KPSS Standart',
    badge: 'Standart',
    tagline: 'Düzenli GY-GK deneme analizi ve süreli optik sınav pratiği',
    monthlyPrice: 299,
    seasonalPrice: 2868,
    seasonalMonthlyEquivalent: 239,
    highlighted: false,
    ctaLabel: 'Başlangıç’ı Seç',
    features: [
      { text: 'Deneme 1–50 (GY-GK) & Sınırsız P94 Analizi', included: true },
      { text: 'Konu Testleri (Test 1–20) • Günlük 240 Soru Limiti', included: true },
      { text: 'Süreli Sınav Modu & Ders Bazlı Canlı Optik Form', included: true },
      { text: 'Grafiksel Net Trendi, Haftalık Ajanda & Kamp Şablonları', included: true },
      { text: 'Yanlış & Boş Soru Defteri (Otomatik Telafi)', included: false },
      { text: 'Akıllı Trend Uyarıları & PDF Gelişim Raporu', included: false },
      { text: 'Bakanlık & Kadro Taban Puanı (P94) Karşılaştırma', included: false },
    ],
  },
  {
    id: 'pro-kombo',
    name: 'KPSS Tam Hazırlık Pro',
    badge: 'En Çok Tercih Edilen',
    tagline: 'Tüm 40 Konu Testi + 150 Tam Deneme + Yanlış Defteri + Kadro Rehberi',
    monthlyPrice: 449,
    seasonalPrice: 4308,
    seasonalMonthlyEquivalent: 359,
    highlighted: true,
    ctaLabel: 'Başlangıç’ı Seç',
    features: [
      { text: 'Tüm 40 Konu Testi (SVG Geometri) & 150 Tam Deneme • Günlük 500 Soru', included: true },
      { text: 'Süreli Sınav, Ders Bazlı Optik Form & Detaylı P94 Analizi', included: true },
      { text: 'Sınırsız Yanlış & Boş Soru Defteri (Tek Tıkla Telafi Testi)', included: true },
      { text: 'Akıllı Trend Uyarıları & Tek Tıkla PDF Gelişim Raporu', included: true },
      { text: 'Haftalık & Aylık Takvim Ajandası + Tüm Kamp Şablonları', included: true },
      { text: 'Bakanlık & Kurum Taban Puanı (P94) Karşılaştırma', included: true },
      { text: 'Zabıt Katibi, İKM, VHKİ, Sağlık & Gümrük Kadro Hedefleme', included: true },
    ],
  },
];

export const KPSS_SCHEDULE_TEMPLATES: Record<string, Array<Omit<StudyTask, 'id'>>> = {
  'KPSS Yoğun GY-GK Kampı': [
    {
      day: 'Pazartesi',
      timeSlot: '18:30 - 20:00',
      subject: 'Türkçe',
      topic: 'Paragraf & Sözel Mantık (35 Soru)',
      resource: 'KPSS Ortaöğretim Soru Bankası',
      targetQuestions: 35,
      solvedQuestions: 0,
      durationMinutes: 90,
      completed: false,
    },
    {
      day: 'Salı',
      timeSlot: '19:00 - 20:30',
      subject: 'Tarih',
      topic: 'İnkılap Tarihi & Atatürk İlkeleri Tekrar',
      resource: 'KPSS Tarih Video + Test',
      targetQuestions: 45,
      solvedQuestions: 0,
      durationMinutes: 90,
      completed: false,
    },
    {
      day: 'Çarşamba',
      timeSlot: '18:30 - 20:00',
      subject: 'Matematik',
      topic: 'Problemler & Sayısal Mantık',
      resource: 'KPSS GY Matematik Fasikülü',
      targetQuestions: 30,
      solvedQuestions: 0,
      durationMinutes: 90,
      completed: false,
    },
    {
      day: 'Perşembe',
      timeSlot: '19:00 - 20:30',
      subject: 'Coğrafya',
      topic: 'Türkiye Ekonomik Coğrafyası & Harita',
      resource: 'KPSS Coğrafya Harita Defteri',
      targetQuestions: 40,
      solvedQuestions: 0,
      durationMinutes: 90,
      completed: false,
    },
    {
      day: 'Cumartesi',
      timeSlot: '10:00 - 12:15',
      subject: 'Deneme',
      topic: '120 Soruluk KPSS Ortaöğretim Genel Deneme',
      resource: 'ÖSYM Formatlı Deneme',
      targetQuestions: 120,
      solvedQuestions: 0,
      durationMinutes: 130,
      completed: false,
    },
  ],
  'KPSS Sözel & Vatandaşlık Odaklı': [
    {
      day: 'Pazartesi',
      timeSlot: '19:00 - 20:30',
      subject: 'Tarih',
      topic: 'Osmanlı Kültür ve Medeniyet Testleri',
      resource: 'KPSS Tarih Soru Bankası',
      targetQuestions: 50,
      solvedQuestions: 0,
      durationMinutes: 90,
      completed: false,
    },
    {
      day: 'Çarşamba',
      timeSlot: '19:00 - 20:30',
      subject: 'Felsefe/Din',
      topic: '1982 Anayasası & İdare Hukuku (Vatandaşlık)',
      resource: 'KPSS Vatandaşlık Notları',
      targetQuestions: 40,
      solvedQuestions: 0,
      durationMinutes: 90,
      completed: false,
    },
    {
      day: 'Cuma',
      timeSlot: '18:30 - 20:00',
      subject: 'Türkçe',
      topic: 'Yazım, Noktalama & Dil Bilgisi',
      resource: 'KPSS Türkçe Fasikül',
      targetQuestions: 40,
      solvedQuestions: 0,
      durationMinutes: 90,
      completed: false,
    },
  ],
};

export const KPSS_TARGETS: MsuSchool[] = [
  // Adalet Bakanlığı (Resmî İlan Barajı: 70 P94)
  {
    id: 'kpss-zabit',
    ministry: 'Adalet Bakanlığı',
    name: 'Zabıt Katibi – Adalet Bakanlığı (P94)',
    shortName: 'Zabıt Katibi (P94)',
    category: 'Astsubay MYO',
    puanTuru: 'GN',
    tabanErkek: 70.0,
    tabanKadin: 70.0,
    yksRequirement: 'Resmî Başvuru Barajı: 70 KPSS P94 + 3 Dakikada 90 Net Kelime Klavye',
    hedefNetler: { turkce: 18, matematik: 12, sosyal: 32, fen: 0 },
    description:
      'Adalet Bakanlığı resmî ilanlarında başvuru için en az 70 KPSS P94 şartı aranır. Başvuru sonrası klavye uygulaması ve sözlü sınav sıralaması yapılır.',
  },
  {
    id: 'kpss-ikm',
    ministry: 'Adalet Bakanlığı',
    name: 'İnfaz ve Koruma Memuru – İKM (P94)',
    shortName: 'İKM (P94)',
    category: 'Astsubay MYO',
    puanTuru: 'GN',
    tabanErkek: 70.0,
    tabanKadin: 70.0,
    yksRequirement: 'Resmî Başvuru Barajı: 70 KPSS P94 + Boy/Kilo Şartı & Sözlü Mülakat',
    hedefNetler: { turkce: 18, matematik: 12, sosyal: 32, fen: 0 },
    description:
      'Ceza ve Tevkifevleri Genel Müdürlüğü resmî ilanlarında erkek ve kadın adaylar için asgari başvuru barajı 70 KPSS P94 olarak uygulanır.',
  },
  {
    id: 'kpss-mubasir',
    ministry: 'Adalet Bakanlığı',
    name: 'Mübaşir – Adalet Bakanlığı (P94)',
    shortName: 'Mübaşir (P94)',
    category: 'Astsubay MYO',
    puanTuru: 'GN',
    tabanErkek: 70.0,
    tabanKadin: 70.0,
    yksRequirement: 'Resmî Başvuru Barajı: 70 KPSS P94 + Sözlü Mülakat',
    hedefNetler: { turkce: 18, matematik: 12, sosyal: 32, fen: 0 },
    description:
      'Adalet Bakanlığı resmî ilanında mübaşir kadrosu için asgari başvuru puanı 70 KPSS P94 olarak belirtilir.',
  },

  // Sağlık Bakanlığı (ÖSYM Merkezi Atama — Sabit Baraj Yok, Puan Sıralaması)
  {
    id: 'kpss-hemsire',
    ministry: 'Sağlık Bakanlığı',
    name: 'Hemşire / Sağlık Memuru (P94)',
    shortName: 'Hemşire (P94)',
    category: 'Harp Okulu',
    puanTuru: 'GN',
    tabanErkek: 79.0,
    tabanKadin: 79.0,
    yksRequirement: 'ÖSYM Merkezi Atama (Sabit baraj yok; son ÖSYM en küçük puan ~79)',
    hedefNetler: { turkce: 22, matematik: 17, sosyal: 42, fen: 0 },
    description:
      'Sağlık Bakanlığı lise hemşire/sağlık memuru alımlarında resmî bir ön baraj yoktur; ÖSYM merkezi yerleştirmede puan üstünlüğüne göre atanılır.',
  },
  {
    id: 'kpss-saglik-guvenlik',
    ministry: 'Sağlık Bakanlığı',
    name: 'Koruma ve Güvenlik Görevlisi (P94)',
    shortName: 'Güvenlik (Sağlık)',
    category: 'Astsubay MYO',
    puanTuru: 'GN',
    tabanErkek: 86.0,
    tabanKadin: 86.0,
    yksRequirement: 'ÖSYM Merkezi Atama + Özel Güvenlik Kimlik Kartı (Sabit baraj yok)',
    hedefNetler: { turkce: 25, matematik: 21, sosyal: 48, fen: 0 },
    description:
      'ÖSYM merkezi atama kadrolarında resmî alt baraj bulunmaz; önceki ÖSYM yerleştirme verilerinde güvenlik kadroları ~86 P94 bandında oluşmuştur.',
  },
  {
    id: 'kpss-saglik-destek',
    ministry: 'Sağlık Bakanlığı',
    name: 'Destek Personeli / Hizmetli – Sağlık (P94)',
    shortName: 'Destek Pers. (Sağlık)',
    category: 'Harp Okulu',
    puanTuru: 'GN',
    tabanErkek: 86.0,
    tabanKadin: 86.0,
    yksRequirement: 'ÖSYM Merkezi Atama (Düz Lise Dahil • Sabit baraj yok)',
    hedefNetler: { turkce: 25, matematik: 21, sosyal: 48, fen: 0 },
    description:
      'Sabit bir başvuru barajı yoktur; düz lise mezunlarına açık olduğu için ÖSYM puan sıralamasına göre en yüksek puanlı adaylar yerleşir.',
  },

  // İçişleri Bakanlığı (Resmî İlan Barajı: 60 P94)
  {
    id: 'kpss-buro',
    ministry: 'İçişleri Bakanlığı',
    name: 'Büro Personeli / Nüfus & Vatandaşlık (P94)',
    shortName: 'Büro Personeli (P94)',
    category: 'Harp Okulu',
    puanTuru: 'GN',
    tabanErkek: 60.0,
    tabanKadin: 60.0,
    yksRequirement: 'Resmî Başvuru Barajı: 60 KPSS P94 + Sözlü Sınav',
    hedefNetler: { turkce: 15, matematik: 10, sosyal: 25, fen: 0 },
    description:
      'İçişleri Bakanlığı sözleşmeli büro personeli ilanlarında resmî başvuru barajı 60 KPSS P94 olarak duyurulur; kontenjanın 4 katı aday sözlü sınava çağrılır.',
  },
  {
    id: 'kpss-icisleri-sofor',
    ministry: 'İçişleri Bakanlığı',
    name: 'Şoför / Destek Personeli – İçişleri (P94)',
    shortName: 'Şoför (İçişleri)',
    category: 'Astsubay MYO',
    puanTuru: 'GN',
    tabanErkek: 60.0,
    tabanKadin: 60.0,
    yksRequirement: 'Resmî Başvuru Barajı: 60 KPSS P94 + Sürücü Belgesi',
    hedefNetler: { turkce: 15, matematik: 10, sosyal: 25, fen: 0 },
    description:
      'İçişleri Bakanlığı taşra teşkilatı destek personeli ilanlarında asgari 60 KPSS P94 başvuru şartı uygulanır.',
  },

  // Millî Eğitim Bakanlığı (MEB) (ÖSYM Merkezi Atama)
  {
    id: 'kpss-meb-teknisyen',
    ministry: 'Millî Eğitim Bakanlığı (MEB)',
    name: 'Teknisyen – Elektrik / Tesisat / Bilgisayar (P94)',
    shortName: 'Teknisyen (MEB)',
    category: 'Astsubay MYO',
    puanTuru: 'GN',
    tabanErkek: 69.0,
    tabanKadin: 69.0,
    yksRequirement: 'ÖSYM Merkezi Atama + Meslek Lisesi İlgili Alan (Sabit baraj yok)',
    hedefNetler: { turkce: 18, matematik: 12, sosyal: 31, fen: 0 },
    description:
      'Resmî başvuru barajı yoktur; meslek lisesi alan şartı nedeniyle ÖSYM merkezi yerleştirmelerde ~69 P94 seviyesinden kapatabilmektedir.',
  },
  {
    id: 'kpss-meb-asci',
    ministry: 'Millî Eğitim Bakanlığı (MEB)',
    name: 'Aşçı / Destek Personeli – MEB (P94)',
    shortName: 'Aşçı / Destek (MEB)',
    category: 'Astsubay MYO',
    puanTuru: 'GN',
    tabanErkek: 68.0,
    tabanKadin: 68.0,
    yksRequirement: 'ÖSYM Merkezi Atama + Aşçılık Belgesi / Alan Mezuniyeti',
    hedefNetler: { turkce: 18, matematik: 12, sosyal: 30, fen: 0 },
    description:
      'ÖSYM merkezi atama kapsamında belgeli/meslek lisesi mezunlarına açılan kadrolarda sabit baraj olmayıp ~68+ P94 ile yerleşmeler görülmüştür.',
  },

  // Ticaret Bakanlığı (Resmî İlan Barajı: 70 P94 / Merkezi VHKİ)
  {
    id: 'kpss-gumruk',
    ministry: 'Ticaret Bakanlığı',
    name: 'Gümrük / Muhafaza & Büro Personeli (P94)',
    shortName: 'Gümrük / Büro (P94)',
    category: 'Harp Okulu',
    puanTuru: 'GN',
    tabanErkek: 70.0,
    tabanKadin: 70.0,
    yksRequirement: 'Resmî Başvuru Barajı: 70 KPSS P94 + Sözlü / Uygulama Sınavı',
    hedefNetler: { turkce: 18, matematik: 12, sosyal: 32, fen: 0 },
    description:
      'Ticaret Bakanlığı sözleşmeli personel ilanlarında başvuru için resmî alt sınır 70 KPSS P94 olarak belirlenir.',
  },
  {
    id: 'kpss-vhki',
    ministry: 'Ticaret Bakanlığı',
    name: 'VHKİ / Bilgisayar İşletmeni – Merkezi (P94)',
    shortName: 'VHKİ / İşletmen (P94)',
    category: 'Harp Okulu',
    puanTuru: 'GN',
    tabanErkek: 85.0,
    tabanKadin: 85.0,
    yksRequirement: 'ÖSYM Merkezi Atama + MEB Bilgisayar Sertifikası (Sabit baraj yok)',
    hedefNetler: { turkce: 24, matematik: 20, sosyal: 46, fen: 0 },
    description:
      'ÖSYM merkezi atamada sabit baraj yoktur; önceki ÖSYM yerleştirme sonuçlarında VHKİ kadroları ~85+ P94 bandında oluşmuştur.',
  },

  // Gençlik ve Spor Bakanlığı (GSB) (Resmî İlan Barajı: 50 / 60 P94)
  {
    id: 'kpss-gsb-destek',
    ministry: 'Gençlik ve Spor Bakanlığı (GSB)',
    name: 'Destek Personeli / Temizlik & Bakım – GSB (P94)',
    shortName: 'Destek Pers. (GSB)',
    category: 'Astsubay MYO',
    puanTuru: 'GN',
    tabanErkek: 50.0,
    tabanKadin: 50.0,
    yksRequirement: 'Resmî Başvuru Barajı: 50 KPSS P94 + Sözlü Mülakat',
    hedefNetler: { turkce: 12, matematik: 8, sosyal: 20, fen: 0 },
    description:
      'Gençlik ve Spor Bakanlığı destek personeli alımlarında resmî başvuru barajı 50 KPSS P94 olarak ilan edilir.',
  },
  {
    id: 'kpss-gsb-guvenlik',
    ministry: 'Gençlik ve Spor Bakanlığı (GSB)',
    name: 'Koruma ve Güvenlik Görevlisi – GSB (P94)',
    shortName: 'Güvenlik (GSB)',
    category: 'Astsubay MYO',
    puanTuru: 'GN',
    tabanErkek: 60.0,
    tabanKadin: 60.0,
    yksRequirement: 'Resmî Başvuru Barajı: 60 KPSS P94 + Özel Güvenlik Kimlik Kartı',
    hedefNetler: { turkce: 15, matematik: 10, sosyal: 25, fen: 0 },
    description:
      'GSB koruma ve güvenlik görevlisi ilanlarında resmî başvuru şartı en az 60 KPSS P94 ve geçerli özel güvenlik kartıdır.',
  },

  // Aile ve Sosyal Hizmetler Bakanlığı (Resmî İlan Barajı: 60 P94)
  {
    id: 'kpss-ashb-bakim',
    ministry: 'Aile ve Sosyal Hizmetler Bakanlığı',
    name: 'Bakım Personeli / Çocuk & Yaşlı Bakımı (P94)',
    shortName: 'Bakım Pers. (ASHB)',
    category: 'Astsubay MYO',
    puanTuru: 'GN',
    tabanErkek: 60.0,
    tabanKadin: 60.0,
    yksRequirement: 'Resmî Başvuru Barajı: 60 KPSS P94 + İlgili Alan / Sertifika',
    hedefNetler: { turkce: 15, matematik: 10, sosyal: 25, fen: 0 },
    description:
      'Aile ve Sosyal Hizmetler Bakanlığı sözleşmeli personel ilanlarında asgari başvuru barajı 60 KPSS P94 olarak uygulanır.',
  },
];

export function buildKpssTopics(): TopicProgress[] {
  const list: Array<{
    subject: TopicProgress['subject'];
    title: string;
    importance: TopicProgress['importance'];
  }> = [
    { subject: 'Türkçe', title: 'Sözcükte ve Cümlede Anlam', importance: 'Yüksek Önem' },
    { subject: 'Türkçe', title: 'Paragraf Anlam & Yorum (14-16 Soru)', importance: 'Yüksek Önem' },
    { subject: 'Türkçe', title: 'Ses Bilgisi, Yazım ve Noktalama', importance: 'Yüksek Önem' },
    { subject: 'Türkçe', title: 'Sözel Mantık & Akıl Yürütme', importance: 'Yüksek Önem' },
    { subject: 'Matematik', title: 'Temel Kavramlar, Sayılar & Bölünebilme', importance: 'Yüksek Önem' },
    { subject: 'Matematik', title: 'Oran-Orantı ve Yüzde-Kar-Zarar Problemleri', importance: 'Yüksek Önem' },
    { subject: 'Matematik', title: 'Hareket, İşçi ve Yaş Problemleri', importance: 'Yüksek Önem' },
    { subject: 'Matematik', title: 'Sayısal Mantık & Grafik Yorumlama', importance: 'Yüksek Önem' },
    { subject: 'Geometri', title: 'Üçgenler, Çokgenler ve Analitik Temeller', importance: 'Orta' },
    { subject: 'Tarih', title: 'İslamiyet Öncesi & İlk Türk-İslam Devletleri', importance: 'Orta' },
    { subject: 'Tarih', title: 'Osmanlı Kültür, Medeniyet ve Dağılma', importance: 'Yüksek Önem' },
    { subject: 'Tarih', title: 'Kurtuluş Savaşı & Atatürk İlke ve İnkılapları', importance: 'Yüksek Önem' },
    { subject: 'Coğrafya', title: 'Türkiye’nin Fiziki Özellikleri & İklimi', importance: 'Yüksek Önem' },
    { subject: 'Coğrafya', title: 'Türkiye’de Nüfus, Tarım, Sanayi & Ulaşım', importance: 'Yüksek Önem' },
    { subject: 'Felsefe/Din', title: 'Vatandaşlık: Temel Hukuk & 1982 Anayasası', importance: 'Yüksek Önem' },
    { subject: 'Felsefe/Din', title: 'Yasama, Yürütme, Yargı & İdare Hukuku', importance: 'Yüksek Önem' },
    { subject: 'Felsefe/Din', title: 'Güncel Bilgiler & Uluslararası Kuruluşlar', importance: 'Orta' },
  ];

  return list.map((item, idx) => ({
    id: `kpss-top-${idx + 1}`,
    subject: item.subject,
    title: item.title,
    importance: item.importance,
    status: 'Baslanmadi',
    solvedCount: 0,
    confidence: 3,
  }));
}

export const KPSS_STARTER_TASKS: Array<Omit<StudyTask, 'id'>> = [
  {
    day: 'Pazartesi',
    timeSlot: '18:30 - 20:00',
    subject: 'Türkçe',
    topic: 'Paragraf & Sözel Mantık (35 Soru)',
    resource: 'KPSS Ortaöğretim Soru Bankası',
    targetQuestions: 35,
    solvedQuestions: 0,
    durationMinutes: 90,
    completed: false,
  },
  {
    day: 'Salı',
    timeSlot: '19:00 - 20:30',
    subject: 'Tarih',
    topic: 'İnkılap Tarihi & Atatürk İlkeleri Tekrar',
    resource: 'KPSS Tarih Video + Test',
    targetQuestions: 45,
    solvedQuestions: 0,
    durationMinutes: 90,
    completed: false,
  },
  {
    day: 'Çarşamba',
    timeSlot: '18:30 - 20:00',
    subject: 'Matematik',
    topic: 'Problemler & Sayısal Mantık',
    resource: 'KPSS GY Matematik Fasikülü',
    targetQuestions: 30,
    solvedQuestions: 0,
    durationMinutes: 90,
    completed: false,
  },
  {
    day: 'Perşembe',
    timeSlot: '19:00 - 20:30',
    subject: 'Coğrafya',
    topic: 'Türkiye Ekonomik Coğrafyası & Harita',
    resource: 'KPSS Coğrafya Harita Defteri',
    targetQuestions: 40,
    solvedQuestions: 0,
    durationMinutes: 90,
    completed: false,
  },
  {
    day: 'Cumartesi',
    timeSlot: '10:00 - 12:15',
    subject: 'Deneme',
    topic: '120 Soruluk KPSS Ortaöğretim Genel Deneme',
    resource: 'ÖSYM Formatlı Deneme',
    targetQuestions: 120,
    solvedQuestions: 0,
    durationMinutes: 130,
    completed: false,
  },
];

export function createKpssDemoMember(passwordHash: string): UserProfile {
  return {
    id: 'user-demo-kpss-zeynep',
    examTrack: 'kpss-ortaogretim',
    fullName: 'Zeynep Kaya',
    email: KPSS_DEMO_EMAIL,
    passwordHash,
    avatarInitials: 'ZK',
    city: 'İzmir',
    gender: 'Kadin',
    targetSchoolId: 'kpss-vhki',
    targetExamDate: '2026-09-13',
    weeklyQuestionGoal: 700,
    createdAt: '2026-10-01',
    isDemo: true,
    subscription: {
      planId: 'pro-kombo',
      billingCycle: 'seasonal',
      activatedAt: '2026-10-01',
      pricePaid: 0,
    },
    exams: [
      {
        id: 'kpss-ex-1',
        title: 'Pegem KPSS Ortaöğretim Deneme-1',
        publisher: 'Pegem Akademi',
        date: '2026-10-08',
        durationMinutes: 130,
        scores: {
          turkce: { dogru: 22, yanlis: 5 },
          matematik: { dogru: 18, yanlis: 4 },
          sosyal: { dogru: 42, yanlis: 10 },
          fen: { dogru: 0, yanlis: 0 },
        },
        weakTopics: ['Sözel Mantık', 'Osmanlı Kültür Medeniyet'],
      },
      {
        id: 'kpss-ex-2',
        title: 'Yediiklim KPSS Ortaöğretim Deneme-2',
        publisher: 'Yediiklim',
        date: '2026-10-18',
        durationMinutes: 130,
        scores: {
          turkce: { dogru: 25, yanlis: 3 },
          matematik: { dogru: 21, yanlis: 3 },
          sosyal: { dogru: 46, yanlis: 8 },
          fen: { dogru: 0, yanlis: 0 },
        },
        weakTopics: ['1982 Anayasası İdare Hukuku'],
      },
    ],
    tasks: KPSS_STARTER_TASKS.map((t, i) => ({
      ...t,
      id: `kpss-demo-tsk-${i + 1}`,
      completed: i < 2,
      solvedQuestions: i < 2 ? t.targetQuestions : 0,
    })),
    topics: buildKpssTopics().map((t, i) => ({
      ...t,
      status: i < 5 ? 'Tamamlandi' : i < 10 ? 'SoruCozuluyor' : 'Calisiliyor',
      solvedCount: i < 5 ? 120 : 45,
      confidence: i < 5 ? 5 : 3,
    })),
    dailyLogs: [
      {
        date: '2026-11-22',
        questionsBySubject: { Türkçe: 40, Tarih: 50 },
        studyMinutes: 150,
      },
      {
        date: '2026-11-23',
        questionsBySubject: { Matematik: 35, Coğrafya: 40 },
        studyMinutes: 140,
      },
    ],
    fytRecords: [],
    interviewChecklist: {},
    personalNotes: [
      {
        id: 'kpss-pn-1',
        date: '2026-11-20',
        tag: 'Hedef',
        text: 'KPSS Ortaöğretim P94 hedefim 88+ puan. Tarih ve Vatandaşlık tekrarlarını hızlandırıyorum.',
      },
    ],
  };
}
