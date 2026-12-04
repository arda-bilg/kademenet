import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Check,
  Download,
  Dumbbell,
  Monitor,
  Pause,
  Play,
  Plus,
  Smartphone,
  TrendingUp,
  X,
} from 'lucide-react';
import { MSU_SCHOOLS, PRICING_PLANS } from '../data/msuData';
import { KPSS_PRICING_PLANS, KPSS_TARGETS } from '../data/kpssData';
import type { BillingCycle, ExamTrack, PlanId } from '../types';
import { InfoPageView, type InfoPageSlug } from './InfoPageView';
import { Reveal } from './Reveal';
import { BrandLogo } from './BrandLogo';
import { CountUp } from './CountUp';

interface LandingViewProps {
  onStartTrial: (planId?: PlanId, track?: ExamTrack) => void;
  onGoToLogin: () => void;
  onQuickDemoLogin: (track?: ExamTrack) => void;
}

const FEATURES = [
  {
    num: '01',
    title: '120 Soruluk MSÜ Deneme & Puan Motoru',
    description:
      'Türkçe (40), Matematik (40), Sosyal (20) ve Fen (20) netlerini gir; SAY, EA, SÖZ ve GN puanlarını MSÜ katsayılarıyla anlık hesapla.',
  },
  {
    num: '02',
    title: 'Akıllı Trend Uyarıları',
    description:
      'Son denemelerdeki net düşüşlerini ve tekrarlayan konu eksiklerini otomatik yakalayıp seni önceden uyarır.',
  },
  {
    num: '03',
    title: 'Harp Okulu & MYO Hedef Takibi',
    description:
      'KHO, HHO, DHO ve Astsubay MYO taban puanlarıyla kendi puanını karşılaştır, hedefe kalan neti gör.',
  },
  {
    num: '04',
    title: 'Haftalık Etüt & Soru Sayacı',
    description:
      'Hazır MSÜ kamp şablonlarıyla haftalık programını kur, günlük çözdüğün soru ve etüt süreni takip et.',
  },
  {
    num: '05',
    title: '9 Derslik Müfredat Hakimiyeti',
    description:
      'MSÜ konu ağırlıklarına göre tüm konuları tamamlanma ve güven seviyesiyle tek ekrandan yönet.',
  },
  {
    num: '06',
    title: 'FYT Spor & Sözlü Mülakat Hazırlığı',
    description:
      'Mekik, şınav ve 400m koşu puanını hesapla; mülakat komisyon soruları ve evrak kontrol listesiyle 2. aşamaya hazırlan.',
  },
];

const KPSS_FEATURES = [
  {
    num: '01',
    title: '120 Soruluk GY-GK & P94 Puan Motoru',
    description:
      'Türkçe (30), Matematik (30) ve Genel Kültür (60) netlerini gir; KPSS Ortaöğretim P94 puanını anlık hesapla.',
  },
  {
    num: '02',
    title: 'Akıllı Net & Branş Uyarıları',
    description:
      'Genel Yetenek ve Genel Kültür denemelerindeki net düşüşlerini ve tekrarlayan konu eksiklerini otomatik tespit eder.',
  },
  {
    num: '03',
    title: 'Memurluk & Kadro Taban Puan Takibi',
    description:
      'VHKİ, Büro Personeli, Zabıt Katibi, İKM ve Gümrük kadrolarının P94 taban puanlarıyla kendi puanını kıyasla.',
  },
  {
    num: '04',
    title: 'Haftalık KPSS Etüt & Soru Sayacı',
    description:
      'Hazır KPSS GY-GK kamp şablonlarıyla haftalık çalışma programını kur, günlük soru ve dakika hedefini takip et.',
  },
  {
    num: '05',
    title: 'Tarih, Coğrafya & Vatandaşlık Takibi',
    description:
      'KPSS Ortaöğretim müfredatındaki tüm konuları tamamlanma durumu ve güven puanıyla tek panelden yönet.',
  },
  {
    num: '06',
    title: 'Güncel Bilgiler & Gelişim Raporu',
    description:
      'Anayasa, Güncel Bilgiler ve tüm branş gelişimini tek tıkla PDF gelişim raporu olarak dışa aktar.',
  },
];

const GEO_CHOICES = ['A) 10', 'B) 12', 'C) 14', 'D) 16', 'E) 18'];

// Kendi MP4 tanıtım videonuzu eklemek için dosyayı public/tanitim.mp4 içine koyup burayı '/tanitim.mp4' yapabilirsiniz.
const DEMO_VIDEO_URL: string | null = '/tanitim.webm';

const TOUR_SCENES = [
  {
    time: '00:00 – 00:15',
    title: '1. Kulvarını Seç ve Hedefini Belirle',
    desc: 'MSÜ (Harp Okulları / MYO) veya KPSS Ortaöğretim (P94) kulvarından birini seç; sistem tüm puan katsayılarını ve derslerini buna göre izole eder.',
    previewLabel: 'Kulvar & Hedef Seçimi',
    previewPoints: ['MSÜ SAY / EA / SÖZ / GN katsayıları', 'KPSS P94 Bakanlık & Kadro tabanları', 'Hedefe kalan net mesafesi'],
  },
  {
    time: '00:15 – 00:30',
    title: '2. Süreli Deneme & Canlı Optik Formla Çöz',
    desc: '120 soruluk denemeleri gerçek sınav süresiyle (165 dk / 130 dk) aç, sağdaki optikten işaretle, emin olmadığın soruları yer imiyle işaretle.',
    previewLabel: 'Sınav Odası & Optik',
    previewPoints: ['Otomatik geri sayım sayacı', 'Tek tıkla soru geçişli optik grid', 'Bitirince anlık net & puan karnesi'],
  },
  {
    time: '00:30 – 00:45',
    title: '3. Yanlış Defteri & Akıllı Uyarılarla Kapat',
    desc: 'Yanlış veya boş bıraktığın tüm sorular otomatik olarak Yanlış Defterine düşer; tek tıkla sadece eksiklerinden telafi testi çözersin.',
    previewLabel: 'Yanlış & Boş Defteri',
    previewPoints: ['Otomatik hata arşivi', 'Branş bazlı net düşüşü uyarıları', 'Doğru bildiklerini tek tıkla silme'],
  },
  {
    time: '00:45 – 01:00',
    title: '4. Haftalık & Aylık Ajanda ile Disiplin Kur',
    desc: 'İster hazır kamp şablonlarını uygula, ister haftalık ve aylık takvim ajandana kendi günlük etüt hedeflerini yazıp takip et.',
    previewLabel: 'Haftalık & Aylık Ajanda',
    previewPoints: ['Pazartesi–Pazar hızlı etüt ekleme', 'Aylık takvimde günlük plan notları', 'PDF gelişim raporu çıktısı'],
  },
];

const FAQS = [
  {
    q: 'Ücretsiz deneme sürümü nasıl işler? Kart bilgisi istenir mi?',
    a: 'Kayıt olurken kart bilgisi istenmez. Ücretsiz deneme sürümünde günlük 60 soru çözümü, Tam Deneme 1 ve en fazla 2 deneme kaydı açıktır. Tüm denemeler, konu testleri ve sınırsız kayıt için dilediğiniz zaman ücretli paketlere geçebilirsiniz.',
  },
  {
    q: 'MSÜ ve KPSS Ortaöğretim (P94) kulvarları neden ayrı?',
    a: 'İki sınavın soru dağılımı, katsayı motoru ve 2. aşama hedefleri tamamen farklıdır. kademeNET, seçtiğiniz kulvara göre verilerinizi izole eder: MSÜ kulvarında SAY/EA/SÖZ/GN ve FYT-Mülakat araçları; KPSS kulvarında ise P94 ve Bakanlık kadro rehberi görünür.',
  },
  {
    q: 'Soru bankası ve denemeler ÖSYM müfredatına uygun mu?',
    a: 'Evet. Toplam 56 konuda 22.400 konu testi sorusu ve her kulvar için 150 adet tam 120 soruluk deneme, son 5 yılın ÖSYM MSÜ (TYT ayarı) ve KPSS Ortaöğretim (P94) soru tarzı esas alınarak hazırlanmıştır. AYT konuları müfredat dışı bırakılmıştır.',
  },
  {
    q: 'Geometri sorularında şekiller nasıl gösteriliyor?',
    a: 'Geometri (mat-geometri) testlerindeki sorular, soru metninin üzerinde net ve ölçekli vektörel (SVG) şekil çizimleriyle birlikte sunulur.',
  },
  {
    q: 'FYT ve Sözlü Mülakat modülü neleri kapsıyor?',
    a: 'MSÜ kulvarına özel 2. aşama modülünde 400m koşu, 1 dakika mekik ve şınav performansınıza göre FYT puanınızı hesaplayabilir; sözlü mülakat komisyon soruları ve evrak kontrol listesini takip edebilirsiniz.',
  },
  {
    q: 'MSÜ Boy–Kilo sınırı ve Vücut Kitle İndeksi (VKİ) nasıl kontrol edilir?',
    a: 'FYT & Mülakat sekmesindeki MSB Boy–Kilo ön kontrol aracına boy (cm) ve kilonuzu (kg) girerek erkek/kadın alt sınırını ve ideal askerî VKİ aralığını (19.0–26.0) anlık görebilirsiniz.',
  },
  {
    q: 'MSÜ puan hesaplama ve KPSS P94 puan hesaplama nasıl çalışır?',
    a: 'Deneme & Puan ekranında veya Soru Çözüm Odası’ndaki ders bazlı canlı optik formda doğru/yanlışlarınız 4 yanlış 1 doğru kuralıyla nete çevrilir; MSÜ’de SAY/EA/SÖZ/GN, KPSS Ortaöğretim’de ise P94 puanınız otomatik hesaplanıp hedef okul veya kadro taban puanıyla karşılaştırılır.',
  },
  {
    q: 'kademeNET resmî bir kurum (ÖSYM / MSB) uygulaması mı?',
    a: 'Hayır. kademeNET, sınava hazırlanan adayların netlerini, konu eksiklerini ve hedef puanlarını sistemli takip edebilmesi için geliştirilmiş bağımsız bir bireysel hazırlık ve analiz platformudur.',
  },
];

export const LandingView: React.FC<LandingViewProps> = ({
  onStartTrial,
  onGoToLogin,
  onQuickDemoLogin,
}) => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('seasonal');
  const [selectedTrack, setSelectedTrack] = useState<ExamTrack>('msu');
  const [widgetTab, setWidgetTab] = useState<'calc' | 'question'>('calc');

  // Interactive calculator state
  const [trNet, setTrNet] = useState(32);
  const [matNet, setMatNet] = useState(28);
  const [sosNet, setSosNet] = useState(14);
  const [fenNet, setFenNet] = useState(13);
  const [gkNet, setGkNet] = useState(40);

  // Interactive sample question state
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [tourIndex, setTourIndex] = useState(0);
  const [tourPlaying, setTourPlaying] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [videoStarted, setVideoStarted] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
      setScrolled(window.scrollY > 16);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!tourPlaying) return;
    const id = window.setInterval(() => {
      setTourIndex((prev) => (prev + 1) % TOUR_SCENES.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [tourPlaying]);

  const [activeInfoPage, setActiveInfoPage] = useState<InfoPageSlug | null>(() => {
    const param = new URLSearchParams(window.location.search).get('sayfa') as InfoPageSlug | null;
    const valid: InfoPageSlug[] = [
      'about',
      'features',
      'pricing',
      'contact',
      'kvkk',
      'privacy',
      'terms',
      'cookies',
    ];
    return param && valid.includes(param) ? param : null;
  });

  useEffect(() => {
    const onPopState = () => {
      const param = new URLSearchParams(window.location.search).get('sayfa') as InfoPageSlug | null;
      setActiveInfoPage(param || null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openInfoPage = (slug: InfoPageSlug) => {
    const url = new URL(window.location.href);
    url.searchParams.set('sayfa', slug);
    window.history.pushState({ infoPage: slug }, '', url.toString());
    setActiveInfoPage(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeInfoPage = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('sayfa');
    window.history.pushState({}, '', url.toString());
    setActiveInfoPage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activeInfoPage) {
    return (
      <InfoPageView
        slug={activeInfoPage}
        selectedTrack={selectedTrack}
        onSelectPage={openInfoPage}
        onBack={closeInfoPage}
        onStartTrial={onStartTrial}
      />
    );
  }

  const isKpss = selectedTrack === 'kpss-ortaogretim';
  const activeFeatures = isKpss ? KPSS_FEATURES : FEATURES;
  const activePlans = isKpss ? KPSS_PRICING_PLANS : PRICING_PLANS;

  // Live score calculation
  const msuTotalNet = trNet + matNet + sosNet + fenNet;
  const msuSayScore = Math.min(500, Math.round((130 + trNet * 2.8 + matNet * 3.5 + sosNet * 1.6 + fenNet * 3.2) * 100) / 100);
  const kpssTr = Math.min(30, trNet);
  const kpssMat = Math.min(30, matNet);
  const kpssTotalNet = kpssTr + kpssMat + gkNet;
  const kpssP94Score = Number(Math.min(100, Math.max(40, 55 + kpssTotalNet * 0.375)).toFixed(2));
  const activeScore = isKpss ? kpssP94Score : msuSayScore;
  const cutoffTargets = (isKpss ? KPSS_TARGETS : MSU_SCHOOLS).slice(0, 3);

  const primaryBtn = 'bg-[#1C1B1A] hover:bg-black text-white';
  const accentText = isKpss ? 'text-emerald-700' : 'text-blue-700';

  return (
    <div className="animate-page-enter min-h-screen bg-[#FAF9F7] text-[#1C1B1A]">
      {/* Scroll Progress Bar */}
      <div className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-0.5 bg-transparent">
        <div
          className={`h-full transition-[width] duration-150 ${isKpss ? 'bg-emerald-600' : 'bg-blue-600'}`}
          style={{ width: `${scrollPct}%` }}
        />
      </div>
      {/* Top Navbar */}
      <header
        className={`sticky top-0 z-30 border-b transition-all duration-300 ${
          scrolled
            ? 'border-slate-200 bg-white/95 shadow-xs backdrop-blur-md'
            : 'border-slate-200/50 bg-white/80 backdrop-blur-xs'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandLogo isKpss={isKpss} size={32} className="shrink-0" />
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
              kademeNET
            </span>
          </div>

          {/* Track Switcher */}
          <div className="hidden items-center rounded-lg border border-slate-200 bg-slate-100 p-1 text-xs font-semibold md:flex">
            <button
              type="button"
              onClick={() => setSelectedTrack('msu')}
              className={`rounded-md px-3.5 py-1.5 transition ${
                !isKpss
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              MSÜ
            </button>
            <button
              type="button"
              onClick={() => setSelectedTrack('kpss-ortaogretim')}
              className={`rounded-md px-3.5 py-1.5 transition ${
                isKpss
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              KPSS Ortaöğretim (P94)
            </button>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-slate-600 lg:flex">
            <a href="#ozellikler" className="hover:text-slate-900">
              Özellikler
            </a>
            <a href="#karsilastirma" className="hover:text-slate-900">
              Kulvarlar
            </a>
            <a href="#paketler" className="hover:text-slate-900">
              Paketler
            </a>
            <a href="#sss" className="hover:text-slate-900">
              SSS
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onGoToLogin}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => onStartTrial('pro-kombo', selectedTrack)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${primaryBtn}`}
            >
              Ücretsiz Başla
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="overflow-x-hidden border-b border-stone-200 bg-[#FAF9F7] py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6 lg:pt-4">
            {/* Mobile Track Switcher */}
            <div className="mb-5 inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold md:hidden">
              <button
                type="button"
                onClick={() => setSelectedTrack('msu')}
                className={`rounded-md px-3 py-1.5 ${
                  !isKpss ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                MSÜ
              </button>
              <button
                type="button"
                onClick={() => setSelectedTrack('kpss-ortaogretim')}
                className={`rounded-md px-3 py-1.5 ${
                  isKpss ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                KPSS P94
              </button>
            </div>

            <h1
              key={selectedTrack}
              className="animate-hero-slide-right font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl"
            >
              {isKpss
                ? 'KPSS P94 puanını her denemede ölç ve yükselt.'
                : 'MSÜ ve 2. aşama hazırlığını tek yerden yönet.'}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {isKpss
                ? '120 soruluk GY-GK denemelerini P94 motoruyla hesapla; VHKİ, Zabıt Katibi ve Gümrük kadrolarının taban puanlarıyla arandaki farkı net gör.'
                : '120 soruluk MSÜ denemelerini SAY, EA, SÖZ ve GN katsayılarıyla hesapla; 56 konuluk soru bankası ve FYT parkuruyla Harp Okulu hedefine hazırlan.'}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onStartTrial('pro-kombo', selectedTrack)}
                className={`group inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition active:scale-[0.98] ${primaryBtn}`}
              >
                Ücretsiz Başla
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={() => onQuickDemoLogin(selectedTrack)}
                className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {isKpss ? 'KPSS Demo Hesabını Aç' : 'MSÜ Demo Hesabını Aç'}
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-5 text-xs font-medium text-slate-600">
              <span>
                <strong className="font-mono text-slate-900">
                  <CountUp end={22400} />
                </strong>{' '}
                konu sorusu
              </span>
              <span>
                <strong className="font-mono text-slate-900">
                  <CountUp end={300} />
                </strong>{' '}
                tam 120'lik deneme
              </span>
              <span>
                <strong className="font-mono text-slate-900">
                  <CountUp end={10} /> gün
                </strong>{' '}
                0 ₺ deneme
              </span>
            </div>
          </div>

          {/* Right: REAL Interactive Tool (Live Score Calculator + Clickable Geometry Sample) */}
          <div className="animate-hero-delay-2 lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 pt-3">
                <div className="flex gap-4 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setWidgetTab('calc')}
                    className={`border-b-2 pb-3 transition ${
                      widgetTab === 'calc'
                        ? isKpss
                          ? 'border-emerald-700 text-emerald-700'
                          : 'border-blue-700 text-blue-700'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Canlı Puan Hesapla
                  </button>
                  <button
                    type="button"
                    onClick={() => setWidgetTab('question')}
                    className={`border-b-2 pb-3 transition ${
                      widgetTab === 'question'
                        ? isKpss
                          ? 'border-emerald-700 text-emerald-700'
                          : 'border-blue-700 text-blue-700'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Örnek Geometri Sorusu Çöz
                  </button>
                </div>
                <span className="pb-3 font-mono text-[11px] text-slate-400">
                  {isKpss ? 'KPSS-P94' : 'MSÜ-SAY'}
                </span>
              </div>

              {widgetTab === 'calc' ? (
                <div className="p-5">
                  <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-4 border border-slate-200/80">
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">
                        Toplam Net
                      </div>
                      <div className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                        {isKpss ? kpssTotalNet : msuTotalNet}{' '}
                        <span className="text-xs font-normal text-slate-400">/ 120</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">
                        {isKpss ? 'Tahmini P94 Puanı' : 'Tahmini MSÜ-SAY'}
                      </div>
                      <div className={`font-mono text-2xl font-bold tabular-nums ${accentText}`}>
                        {isKpss ? kpssP94Score.toFixed(2) : msuSayScore.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div>
                      <div className="mb-1 flex justify-between font-medium">
                        <span>Türkçe</span>
                        <span className="font-mono font-bold">
                          {isKpss ? `${kpssTr} / 30` : `${trNet} / 40`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={isKpss ? 30 : 40}
                        value={isKpss ? kpssTr : trNet}
                        onChange={(e) => setTrNet(Number(e.target.value))}
                        className="w-full accent-blue-700"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex justify-between font-medium">
                        <span>Matematik</span>
                        <span className="font-mono font-bold">
                          {isKpss ? `${kpssMat} / 30` : `${matNet} / 40`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={isKpss ? 30 : 40}
                        value={isKpss ? kpssMat : matNet}
                        onChange={(e) => setMatNet(Number(e.target.value))}
                        className="w-full accent-blue-700"
                      />
                    </div>

                    {isKpss ? (
                      <div>
                        <div className="mb-1 flex justify-between font-medium">
                          <span>Genel Kültür (Tarih · Coğrafya · Vatandaşlık)</span>
                          <span className="font-mono font-bold">{gkNet} / 60</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={60}
                          value={gkNet}
                          onChange={(e) => setGkNet(Number(e.target.value))}
                          className="w-full accent-emerald-700"
                        />
                      </div>
                    ) : (
                      <>
                        <div>
                          <div className="mb-1 flex justify-between font-medium">
                            <span>Sosyal Bilimler</span>
                            <span className="font-mono font-bold">{sosNet} / 20</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={20}
                            value={sosNet}
                            onChange={(e) => setSosNet(Number(e.target.value))}
                            className="w-full accent-blue-700"
                          />
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between font-medium">
                            <span>Fen Bilimleri</span>
                            <span className="font-mono font-bold">{fenNet} / 20</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={20}
                            value={fenNet}
                            onChange={(e) => setFenNet(Number(e.target.value))}
                            className="w-full accent-blue-700"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Bu Puanla Hedef Durumun
                    </div>
                    <div className="space-y-1.5">
                      {cutoffTargets.map((t) => {
                        const diff = Number((activeScore - t.tabanErkek).toFixed(2));
                        const passed = diff >= 0;
                        return (
                          <div
                            key={t.id}
                            className="flex items-center justify-between rounded-md bg-slate-50 px-2.5 py-1.5 text-xs"
                          >
                            <span className="truncate font-semibold text-slate-800">
                              {t.shortName}{' '}
                              <span className="font-mono text-[10px] font-normal text-slate-400">
                                ({t.tabanErkek.toFixed(1)})
                              </span>
                            </span>
                            <span
                              className={`shrink-0 font-mono text-[11px] font-bold ${
                                passed ? 'text-emerald-700' : 'text-slate-500'
                              }`}
                            >
                              {passed ? `Geçti (+${diff.toFixed(1)})` : `${Math.abs(diff).toFixed(1)} puan kaldı`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5">
                  <div className="flex justify-center rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <svg viewBox="0 0 300 140" width="280" height="130" xmlns="http://www.w3.org/2000/svg">
                      <polygon
                        points="35,120 245,120 115,24"
                        fill="none"
                        stroke="#0f172a"
                        strokeWidth="2"
                        pathLength={100}
                        className="animate-draw-line"
                      />
                      <line x1="115" y1="24" x2="115" y2="120" stroke="#1d4ed8" strokeWidth="1.5" strokeDasharray="4,3" />
                      <rect x="115" y="108" width="12" height="12" fill="none" stroke="#1d4ed8" strokeWidth="1.2" />
                      <text x="24" y="132" fontSize="11" fill="#0f172a" fontFamily="monospace">B</text>
                      <text x="247" y="132" fontSize="11" fill="#0f172a" fontFamily="monospace">C</text>
                      <text x="111" y="17" fontSize="11" fill="#0f172a" fontFamily="monospace">A</text>
                      <text x="111" y="134" fontSize="11" fill="#1d4ed8" fontFamily="monospace">H</text>
                      <text x="58" y="68" fontSize="11" fill="#475569" fontFamily="monospace">13 cm</text>
                      <text x="184" y="68" fontSize="11" fill="#475569" fontFamily="monospace">15 cm</text>
                    </svg>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-800">
                    Şekildeki ABC üçgeninde [AH] ⊥ [BC], |AB| = 13 cm, |AC| = 15 cm ve |BH| = 5 cm olduğuna göre <strong>|BC|</strong> kaç santimetredir?
                  </p>
                  <div className="mt-3 grid grid-cols-5 gap-2">
                    {GEO_CHOICES.map((ch, idx) => {
                      const isCorrect = idx === 2;
                      const picked = selectedChoice === idx;
                      return (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => setSelectedChoice(idx)}
                          className={`rounded-lg border py-2 font-mono text-xs font-semibold transition ${
                            picked
                              ? isCorrect
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                                : 'border-rose-500 bg-rose-50 text-rose-700'
                              : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          {ch}
                        </button>
                      );
                    })}
                  </div>
                  {selectedChoice !== null && (
                    <p
                      key={selectedChoice}
                      className={`animate-subtle-pop mt-3 text-xs font-medium ${
                        selectedChoice === 2 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {selectedChoice === 2
                        ? 'Doğru! ABH (5-12-13) üçgeninden |AH| = 12 cm, AHC (9-12-15) üçgeninden |HC| = 9 cm bulunur; |BC| = 5 + 9 = 14 cm.'
                        : 'Tekrar dene: Önce ABH dik üçgeninden |AH| yüksekliğini (5-12-13), sonra AHC üçgeninden |HC| uzunluğunu bul.'}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features: Clean Editorial List instead of 6 identical pastel boxes */}
      <section id="ozellikler" className="py-16">
        <Reveal>
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {isKpss
                ? 'KPSS Ortaöğretim hazırlığı tek çalışma alanında'
                : 'Yazılı sınavdan 2. aşama FYT’ye tam takip'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Karmaşık menüler yerine doğrudan netini, konu eksiklerini ve hedef barajına olan mesafeni gösteren araçlar.
            </p>
          </div>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200 lg:col-span-8">
            {activeFeatures.map((feat, idx) => (
              <Reveal key={feat.num} delayMs={idx * 65}>
                <div className="grid gap-2 py-5 transition-colors hover:bg-stone-50/70 sm:grid-cols-12 sm:gap-6">
                  <div className={`font-mono text-xs font-bold sm:col-span-1 ${accentText}`}>
                    {feat.num}
                  </div>
                  <div className="text-sm font-bold text-slate-900 sm:col-span-4">
                    {feat.title}
                  </div>
                  <div className="text-sm leading-relaxed text-slate-600 sm:col-span-7">
                    {feat.description}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        </Reveal>
      </section>

      {/* Track Comparison Table */}
      <section id="karsilastirma" className="border-y border-slate-200 bg-slate-50 py-14">
        <Reveal>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-2xl font-extrabold text-slate-900">
            İki İzole Kulvar: MSÜ ve KPSS Ortaöğretim
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Her kulvarın puan motoru, deneme dağılımı ve hedef rehberi birbirinden tamamen ayrıdır.
          </p>

          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Özellik</th>
                  <th className="px-4 py-3 text-blue-700">MSÜ Kulvarı</th>
                  <th className="px-4 py-3 text-emerald-700">KPSS Ortaöğretim (P94)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-900">120 Soruluk Dağılım</td>
                  <td className="px-4 py-3 font-mono">40 TR · 40 MAT · 20 SOS · 20 FEN</td>
                  <td className="px-4 py-3 font-mono">30 TR · 30 MAT · 60 Genel Kültür</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-900">Puan Türleri</td>
                  <td className="px-4 py-3">SAY, EA, SÖZ, Genel (GN)</td>
                  <td className="px-4 py-3">KPSS P94</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-900">Hedef &amp; 2. Aşama</td>
                  <td className="px-4 py-3">HHO / KHO / DHO / MYO + FYT Spor &amp; Mülakat</td>
                  <td className="px-4 py-3">Bakanlık → Kadro P94 Taban Puan Rehberi</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-900">Soru Bankası</td>
                  <td className="px-4 py-3">32 MSÜ konusu × 40 test + 150 tam deneme</td>
                  <td className="px-4 py-3">24 KPSS konusu × 40 test + 150 tam deneme</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        </Reveal>
      </section>

      {/* İçeriden Gerçek Araç Vitrini (3 Kısa Blok) */}
      <section className="py-14">
        <Reveal>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              İçeride Seni Neler Bekliyor?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Hesabına giriş yaptığında dağınık listeler yerine doğrudan netini yükseltmeye odaklanan üç temel araç açılır.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {/* Blok 1: Akıllı Trend Uyarıları */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                  <span className="inline-flex items-center gap-1.5">
                    <TrendingUp className={`h-4 w-4 ${accentText}`} />
                    Akıllı Trend Uyarıları
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">OTOMATİK</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Son 3 denemedeki branş dalgalanmalarını ve tekrarlayan konu eksiklerini otomatik yakalar.
                </p>
              </div>
              <div className="mt-4 space-y-2 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-950">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                  {isKpss ? 'Genel Kültür Net Uyarısı' : 'Geometri Net Düşüşü'}
                </div>
                <p className="text-amber-900/90">
                  {isKpss
                    ? 'Son 2 denemede Tarih netin 2.5 puan geriledi. Telafi için Test 12 öneriliyor.'
                    : 'Son 2 denemede Geometri netin 1.75 düştü. Yanlış Defterinde 6 soru bekliyor.'}
                </p>
              </div>
            </div>

            {/* Blok 2: Haftalık & Aylık Ajanda */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className={`h-4 w-4 ${accentText}`} />
                    Haftalık &amp; Aylık Ajanda
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">PLANLAYICI</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  İster hazır kamp şablonu ekle, ister haftalık ve aylık takvimde kendi günlük programını yaz.
                </p>
              </div>
              <div className="mt-4 space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px]">
                <div className="flex items-center justify-between font-semibold text-slate-800">
                  <span>Pazartesi · Matematik</span>
                  <span className="font-mono text-emerald-700">✓ 40/40</span>
                </div>
                <div className="flex items-center justify-between font-semibold text-slate-800">
                  <span>Salı · {isKpss ? 'Tarih & Vatandaşlık' : 'Türkçe Paragraf'}</span>
                  <span className="font-mono text-slate-500">18:00</span>
                </div>
                <div className="flex items-center justify-between font-semibold text-slate-800">
                  <span>Cumartesi · 120’lik Deneme</span>
                  <span className="font-mono text-blue-700">10:00</span>
                </div>
              </div>
            </div>

            {/* Blok 3: 2. Aşama FYT veya Kadro Rehberi */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                  <span className="inline-flex items-center gap-1.5">
                    <Dumbbell className={`h-4 w-4 ${accentText}`} />
                    {isKpss ? 'Bakanlık & Kadro Rehberi' : '2. Aşama FYT & Mülakat'}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {isKpss ? 'P94' : 'SPOR + SÖZLÜ'}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {isKpss
                    ? 'Adalet, Sağlık ve Ticaret Bakanlığı kadrolarının güncel P94 taban puanlarıyla durumunu kıyasla.'
                    : '400m koşu, mekik ve şınav derecelerinle FYT puanını hesapla; komisyon sorularına hazırlan.'}
                </p>
              </div>
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px]">
                {isKpss ? (
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-700">Adalet · Zabıt Katibi</span>
                      <strong className="font-mono text-emerald-700">86.40 ✓</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-700">Ticaret · Gümrük</span>
                      <strong className="font-mono text-slate-800">88.15</strong>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-700">400m Koşu · 62 sn</span>
                      <strong className="font-mono text-blue-700">85 Puan</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-700">Mekik (48) + Şınav (38)</span>
                      <strong className="font-mono text-emerald-700">Baraj Üstü ✓</strong>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        </Reveal>
      </section>

      {/* Nasıl Kullanılır? Kısa Video / Etkileşimli Tur */}
      <section className="border-y border-slate-200 bg-slate-50 py-14">
        <Reveal>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Platform Nasıl Kullanılır? (1 Dakikalık Tur)
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Deneme çözümünden ajanda takibine kadar tüm işleyişi adım adım izle.
              </p>
            </div>
            {!DEMO_VIDEO_URL && (
              <button
                type="button"
                onClick={() => setTourPlaying((p) => !p)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${primaryBtn}`}
              >
                {tourPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {tourPlaying ? 'Turu Duraklat' : 'Otomatik Oynat'}
              </button>
            )}
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {DEMO_VIDEO_URL ? (
              <div className="relative aspect-video w-full bg-slate-950">
                <video
                  src={DEMO_VIDEO_URL}
                  controls={videoStarted}
                  autoPlay={videoStarted}
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
                {!videoStarted && (
                  <button
                    type="button"
                    onClick={() => setVideoStarted(true)}
                    className="group absolute inset-0 grid grid-cols-1 items-center bg-[#FAF9F7] p-6 text-left transition hover:bg-[#F5F3EE] sm:grid-cols-12 sm:p-10"
                  >
                    <div className="sm:col-span-5">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-stone-500">
                        kademeNET
                      </span>
                      <div className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#1C1B1A] sm:text-3xl">
                        Nasıl çalışır?
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                        MSÜ &amp; KPSS P94 deneme analizi, canlı optik form, yanlış defteri ve çalışma ajandası.
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1C1B1A] px-3 py-1 font-mono text-[11px] font-semibold text-white">
                        ● Canlı Platform Turu
                      </span>
                    </div>

                    <div className="hidden sm:col-span-7 sm:block">
                      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-lg">
                        <div className="flex items-center gap-1.5 border-b border-stone-100 pb-2.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                          <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                          <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                          <span className="ml-2 font-mono text-[10px] text-stone-400">kademeNET · Öğrenci Paneli</span>
                        </div>
                        <div className="mt-3 grid grid-cols-3 gap-2">
                          <div className="rounded-lg bg-[#FAF9F7] p-2.5">
                            <div className="text-[10px] text-stone-500">Son Net</div>
                            <div className="font-mono text-base font-extrabold text-[#1C1B1A]">88.75</div>
                          </div>
                          <div className="rounded-lg bg-[#FAF9F7] p-2.5">
                            <div className="text-[10px] text-stone-500">MSÜ-SAY</div>
                            <div className="font-mono text-base font-extrabold text-blue-700">392.4</div>
                          </div>
                          <div className="rounded-lg bg-[#FAF9F7] p-2.5">
                            <div className="text-[10px] text-stone-500">FYT Puanı</div>
                            <div className="font-mono text-base font-extrabold text-emerald-700">85 / 100</div>
                          </div>
                        </div>
                        <div className="mt-3 space-y-1.5">
                          <div className="h-2 w-5/6 rounded bg-stone-100" />
                          <div className="h-2 w-4/6 rounded bg-stone-100" />
                        </div>
                      </div>
                    </div>

                    {/* Centered KoçPlus-style Dark Play Button */}
                    <span className="absolute left-1/2 top-1/2 flex h-18 w-18 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#1C1B1A] text-white shadow-[0_16px_40px_-12px_rgba(28,27,26,0.65)] transition-transform duration-200 group-hover:scale-110 sm:h-20 sm:w-20">
                      <Play className="ml-1 h-7 w-7 fill-white" />
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid lg:grid-cols-12">
                {/* Left: 16:9 Simulated Video Stage */}
                <div className="flex flex-col justify-between bg-slate-900 p-6 text-white sm:p-8 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-white/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-200">
                      {TOUR_SCENES[tourIndex].time}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      Adım {tourIndex + 1} / {TOUR_SCENES.length}
                    </span>
                  </div>

                  <div className="my-6 rounded-xl border border-white/10 bg-white/5 p-5">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-blue-300">
                      {TOUR_SCENES[tourIndex].previewLabel}
                    </div>
                    <h3 className="font-display mt-1.5 text-xl font-bold text-white sm:text-2xl">
                      {TOUR_SCENES[tourIndex].title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {TOUR_SCENES[tourIndex].desc}
                    </p>
                    <ul className="mt-4 space-y-1.5 text-xs text-slate-200">
                      {TOUR_SCENES[tourIndex].previewPoints.map((pt) => (
                        <li key={pt} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Video Scrubber Bar */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-4 gap-1.5">
                      {TOUR_SCENES.map((sc, i) => (
                        <button
                          key={sc.title}
                          type="button"
                          onClick={() => {
                            setTourIndex(i);
                            setTourPlaying(false);
                          }}
                          className={`h-1.5 rounded-full transition ${
                            i <= tourIndex ? 'bg-blue-500' : 'bg-white/20'
                          }`}
                          aria-label={sc.title}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: Step Chapters */}
                <div className="divide-y divide-slate-100 lg:col-span-5">
                  {TOUR_SCENES.map((sc, idx) => {
                    const active = tourIndex === idx;
                    return (
                      <button
                        key={sc.title}
                        type="button"
                        onClick={() => {
                          setTourIndex(idx);
                          setTourPlaying(false);
                        }}
                        className={`flex w-full flex-col gap-1 p-4 text-left transition ${
                          active ? 'bg-slate-50' : 'bg-white hover:bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`font-mono text-[11px] font-bold ${active ? accentText : 'text-slate-400'}`}>
                            {sc.time}
                          </span>
                          {active && (
                            <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                              Oynatılıyor
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-bold text-slate-900 sm:text-sm">
                          {sc.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
        </Reveal>
      </section>

      {/* Ücretsiz Deneme Süreci Nasıl İşler? (3 Adım) */}
      <section className="pt-14">
        <Reveal>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
            <h2 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
              Ücretsiz Deneme Sürümü Nasıl İşler?
            </h2>
            <div className="mt-5 grid gap-6 md:grid-cols-3">
              <div>
                <div className={`font-mono text-xs font-bold ${accentText}`}>ADIM 01</div>
                <div className="mt-1 text-sm font-bold text-slate-900">Kartsız Hesap Aç (0 ₺)</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Sadece adın, e-postan ve kulvarınla kayıt ol; kredi kartı bilgisi girmen gerekmez.
                </p>
              </div>
              <div>
                <div className={`font-mono text-xs font-bold ${accentText}`}>ADIM 02</div>
                <div className="mt-1 text-sm font-bold text-slate-900">Sınırlı Sürümle Test Et</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Günlük 60 soru, Tam Deneme 1, puan motoru ve en fazla 2 deneme kaydıyla sistemi dene.
                </p>
              </div>
              <div>
                <div className={`font-mono text-xs font-bold ${accentText}`}>ADIM 03</div>
                <div className="mt-1 text-sm font-bold text-slate-900">İhtiyacına Göre Paket Seç</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Tüm denemeleri (1–150), konu testlerini ve yüksek limitleri açmak için istediğin pakete geç.
                </p>
              </div>
            </div>
          </div>
        </div>
        </Reveal>
      </section>

      {/* Pricing Section */}
      <section id="paketler" className="py-16">
        <Reveal>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Üyelik Paketleri
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Kartsız ücretsiz deneme sürümüyle başla, tüm özellikler için ihtiyacına uygun paketi seç.
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setBillingCycle('seasonal')}
                className={`rounded-md px-3.5 py-1.5 transition ${
                  billingCycle === 'seasonal'
                    ? `${primaryBtn} shadow-xs`
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Yıllık
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`rounded-md px-3.5 py-1.5 transition ${
                  billingCycle === 'monthly'
                    ? `${primaryBtn} shadow-xs`
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Aylık
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {activePlans.map((plan, idx) => {
              const isHighlighted = plan.highlighted;

              return (
                <Reveal key={plan.id} delayMs={idx * 100} className="flex">
                <div
                  className={`flex w-full flex-col justify-between rounded-xl border bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
                    isHighlighted
                      ? isKpss
                        ? 'border-emerald-700 ring-1 ring-emerald-700 shadow-sm'
                        : 'border-blue-700 ring-1 ring-blue-700 shadow-sm'
                      : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {plan.name}
                      </span>
                      {plan.badge && (
                        <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {plan.badge}
                        </span>
                      )}
                    </div>

                    {billingCycle === 'monthly' ? (
                      <div className="mt-3 flex items-baseline gap-1">
                        <span className="font-mono text-3xl font-extrabold tabular-nums text-slate-900">
                          {plan.monthlyPrice} ₺
                        </span>
                        <span className="text-xs text-slate-500">/ ay</span>
                      </div>
                    ) : (
                      <div className="mt-3">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-mono text-3xl font-extrabold tabular-nums text-slate-900">
                            {plan.seasonalPrice.toLocaleString('tr-TR')} ₺
                          </span>
                          <span className="text-xs font-semibold text-emerald-700">
                            12 Ay (2 Ay Bedava)
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">
                          Aylık ortalama{' '}
                          <strong className="font-mono">
                            {plan.seasonalMonthlyEquivalent} ₺
                          </strong>{' '}
                          (Normalde {plan.monthlyPrice} ₺/ay)
                        </div>
                      </div>
                    )}
                    <p className="mt-1.5 text-xs text-slate-500">{plan.tagline}</p>

                    <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
                      {plan.features.map((f) => (
                        <li
                          key={f.text}
                          className={`flex items-start gap-2 ${
                            f.included ? 'text-slate-700' : 'text-slate-400 line-through'
                          }`}
                        >
                          {f.included ? (
                            <Check className={`mt-0.5 h-4 w-4 shrink-0 ${accentText}`} />
                          ) : (
                            <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                          )}
                          <span>{f.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartTrial(plan.id, selectedTrack)}
                    className={`mt-6 w-full rounded-lg py-2.5 text-xs font-semibold transition active:scale-[0.98] ${
                      isHighlighted
                        ? `animate-shimmer-sweep relative overflow-hidden ${primaryBtn}`
                        : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {plan.ctaLabel || 'Paketi Seç'}
                  </button>
                </div>
                </Reveal>
              );
            })}
          </div>
        </div>
        </Reveal>
      </section>

      {/* Sık Sorulan Sorular */}
      <section id="sss" className="border-t border-slate-200 bg-white py-16">
        <Reveal>
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Sık Sorulan Sorular
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Üyelik paketleri, ücretsiz deneme sürümü ve kulvar işleyişi hakkında en çok merak edilenler.
            </p>
            <p className="mt-4 text-xs text-slate-500">
              Başka bir sorunuz varsa{' '}
              <button
                type="button"
                onClick={() => openInfoPage('contact')}
                className={`font-semibold underline ${accentText}`}
              >
                İletişim &amp; Destek
              </button>{' '}
              sayfasından veya <span className="font-mono text-slate-700">destek@kademe.app</span> adresinden ulaşabilirsiniz.
            </p>
          </div>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200 lg:col-span-8">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-bold text-[#1C1B1A]">
                      {item.q}
                    </span>
                    <Plus
                      className={`h-4 w-4 shrink-0 text-stone-500 transition-transform duration-300 ${
                        isOpen ? 'rotate-45 text-[#1C1B1A]' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen ? 'mt-2.5 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pr-6 text-sm leading-relaxed text-stone-600">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </Reveal>
      </section>

      {/* Download Apps Section (Windows, Android, Apple) */}
      <section id="indir" className="mx-auto max-w-6xl px-4 pb-14 pt-4 sm:px-6">
        <Reveal>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  <Download className="h-3.5 w-3.5" />
                  Masaüstü &amp; Mobil Uygulamalar
                </span>
                <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  kademeNET&apos;i Cihazına İndir
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                  Windows bilgisayarında, Android telefonunda veya Apple cihazında tek tıkla kurulum dosyasını indir ve tam ekran uygulama olarak kullan.
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500">
                v1.0 • Ücretsiz Kurulum
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {/* Windows */}
              <a
                href="/downloads/kademeNET-Windows.exe"
                download="kademeNET-Windows.exe"
                className="group flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/40 hover:shadow-md"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white transition group-hover:bg-blue-700">
                    <Monitor className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">Windows</div>
                    <div className="text-xs text-slate-500">Windows 10 / 11 (.exe)</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 shadow-sm ring-1 ring-slate-200 group-hover:bg-blue-700 group-hover:text-white group-hover:ring-blue-700">
                  <Download className="h-3.5 w-3.5" />
                  İndir
                </span>
              </a>

              {/* Android */}
              <a
                href="/downloads/kademeNET-Android.apk"
                download="kademeNET-Android.apk"
                className="group flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/40 hover:shadow-md"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition group-hover:bg-emerald-700">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">Android</div>
                    <div className="text-xs text-slate-500">Android APK Paketi (.apk)</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 shadow-sm ring-1 ring-slate-200 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600">
                  <Download className="h-3.5 w-3.5" />
                  İndir
                </span>
              </a>

              {/* Apple */}
              <a
                href="/downloads/kademeNET-Apple.mobileconfig"
                download="kademeNET-Apple.mobileconfig"
                className="group flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-100 hover:shadow-md"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white transition group-hover:bg-black">
                    <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">Apple (iOS &amp; Mac)</div>
                    <div className="text-xs text-slate-500">Kurulum Profili (.mobileconfig)</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 shadow-sm ring-1 ring-slate-200 group-hover:bg-slate-900 group-hover:text-white group-hover:ring-slate-900">
                  <Download className="h-3.5 w-3.5" />
                  İndir
                </span>
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Bottom Dark CTA Banner */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-[#1C1B1A] p-8 text-white shadow-lg sm:p-12">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                Hedefin için daha düzenli bir hazırlık başlasın.
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Kartsız ücretsiz sürümle hemen başla, hazır olduğunda tam pakete geç.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartTrial('pro-kombo', selectedTrack)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100"
            >
              Ücretsiz başla
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 px-4 py-12 text-xs text-slate-500 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="font-display text-lg font-extrabold text-slate-900">
              kademeNET
            </div>
            <p className="mt-2 leading-relaxed">
              {isKpss
                ? 'KPSS Ortaöğretim (P94) adayları için deneme analizi, konu takibi ve kadro taban puan karşılaştırma platformu.'
                : 'Millî Savunma Üniversitesi adayları için deneme analizi, FYT parkur hesaplama ve mülakat hazırlık platformu.'}
            </p>
            <p className="mt-3 font-mono text-[11px] font-semibold text-slate-700">
              destek@kademe.app
            </p>
          </div>

          <div>
            <div className="font-bold uppercase tracking-wider text-slate-900">
              Kurumsal
            </div>
            <ul className="mt-3 space-y-2">
              <li>
                <button type="button" onClick={() => openInfoPage('about')} className="hover:text-slate-900 hover:underline">
                  Hakkımızda
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openInfoPage('features')} className="hover:text-slate-900 hover:underline">
                  Platform Özellikleri
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openInfoPage('pricing')} className="hover:text-slate-900 hover:underline">
                  Ücretlendirme &amp; Paketler
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openInfoPage('contact')} className="hover:text-slate-900 hover:underline">
                  İletişim &amp; Destek
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-bold uppercase tracking-wider text-slate-900">
              Yasal &amp; KVKK
            </div>
            <ul className="mt-3 space-y-2">
              <li>
                <button type="button" onClick={() => openInfoPage('kvkk')} className="hover:text-slate-900 hover:underline">
                  KVKK Aydınlatma Metni
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openInfoPage('privacy')} className="hover:text-slate-900 hover:underline">
                  Gizlilik Politikası
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openInfoPage('terms')} className="hover:text-slate-900 hover:underline">
                  Kullanım Koşulları &amp; İade
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openInfoPage('cookies')} className="hover:text-slate-900 hover:underline">
                  Çerez Politikası
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-bold uppercase tracking-wider text-slate-900">
              Hızlı İşlemler
            </div>
            <ul className="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onStartTrial('pro-kombo', selectedTrack)}
                  className="font-semibold text-slate-900 underline"
                >
                  Ücretsiz Hesap Oluştur
                </button>
              </li>
              <li>
                <button type="button" onClick={onGoToLogin} className="hover:text-slate-900 hover:underline">
                  Üye Girişi Yap
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onQuickDemoLogin(selectedTrack)} className="hover:text-slate-900 hover:underline">
                  Demo Hesapla İncele
                </button>
              </li>
              <li>
                <a href="#indir" className="font-semibold text-blue-700 hover:underline">
                  Uygulamayı İndir (Win / Android / Apple)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-6 text-[11px] text-slate-400">
          <span>© {new Date().getFullYear()} kademeNET. Tüm hakları saklıdır.</span>
          <span>
            Bu platform resmî kurum (ÖSYM / MSB / Bakanlıklar) değildir; bireysel sınav hazırlık ve analiz aracıdır.
          </span>
        </div>
      </footer>

      {/* Floating Quick-Action Pill on Scroll */}
      <div
        className={`fixed right-5 bottom-5 z-40 transition-all duration-300 ${
          scrollPct > 12
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={() => onStartTrial('pro-kombo', selectedTrack)}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold shadow-xl transition duration-200 hover:-translate-y-0.5 ${primaryBtn}`}
        >
          Ücretsiz Başla
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Animated Quick Auth / Track Choice Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            onClick={() => setAuthModalOpen(false)}
          />
          <div className="animate-modal-pop relative z-10 w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  Hoş geldin.
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Nasıl devam etmek istersin?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setAuthModalOpen(false);
                  onGoToLogin();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-left transition hover:border-slate-300 hover:bg-slate-100/70"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">Üye Girişi Yap</div>
                  <div className="text-[11px] text-slate-500">Mevcut hesabınla oturum aç</div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthModalOpen(false);
                  onQuickDemoLogin(selectedTrack);
                }}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-left transition hover:border-slate-300 hover:bg-slate-100/70"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    {isKpss ? 'KPSS Demo Hesabını İncele' : 'MSÜ Demo Hesabını İncele'}
                  </div>
                  <div className="text-[11px] text-slate-500">Kayıt olmadan paneli test et</div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthModalOpen(false);
                  onStartTrial('pro-kombo', selectedTrack);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1B1A] py-3 text-xs font-bold text-white transition hover:bg-black"
              >
                Ücretsiz hesap aç (Kart gerekmez)
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
