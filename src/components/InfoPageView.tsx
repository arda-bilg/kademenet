import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Cookie,
  CreditCard,
  FileText,
  Info,
  Lock,
  Mail,
  Scale,
} from 'lucide-react';
import type { ExamTrack, PlanId } from '../types';
import { BrandLogo } from './BrandLogo';

export type InfoPageSlug =
  | 'about'
  | 'features'
  | 'pricing'
  | 'contact'
  | 'kvkk'
  | 'privacy'
  | 'terms'
  | 'cookies';

interface InfoPageViewProps {
  slug: InfoPageSlug;
  selectedTrack: ExamTrack;
  onSelectPage: (slug: InfoPageSlug) => void;
  onBack: () => void;
  onStartTrial: (planId?: PlanId, track?: ExamTrack) => void;
}

interface PageSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface InfoPageContent {
  slug: InfoPageSlug;
  category: 'Kurumsal' | 'Yasal & KVKK';
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  updatedAt: string;
  sections: PageSection[];
}

const INFO_PAGES: Record<InfoPageSlug, InfoPageContent> = {
  about: {
    slug: 'about',
    category: 'Kurumsal',
    title: 'Hakkımızda',
    subtitle:
      'kademeNET; MSÜ ve KPSS Ortaöğretim adaylarının her denemede netlerini, puanlarını ve hazırlık disiplinini ölçerek kademelerini bir üst seviyeye taşımaları için geliştirilmiş bağımsız eğitim teknolojisi platformudur.',
    icon: Info,
    updatedAt: 'Son Güncelleme: Kasım 2026',
    sections: [
      {
        heading: '1. kademeNET Nedir ve Neden Kuruldu?',
        paragraphs: [
          'Sınav hazırlık sürecinde öğrencilerin yaşadığı en büyük sorun yalnızca kaynak eksikliği değildir; asıl sorun hangi derste hangi konunun puanı aşağı çektiğini görememek, deneme sonuçlarını dağınık defterlerde kaybetmek ve haftalık etüt disiplinini sürdürememektir.',
          'kademeNET, hem Millî Savunma Üniversitesi (MSÜ) adaylarının hem de KPSS Ortaöğretim (P94) memur adaylarının tüm hazırlık verilerini tek bir akıllı panelde toplamak amacıyla kurulmuştur. Platformumuz, çözdüğünüz her konu testini ve 120 soruluk denemeyi ölçülebilir bir gelişim haritasına dönüştürür.',
        ],
      },
      {
        heading: '2. İki Ayrı Sınav Kulvarı, Tek Disiplin',
        paragraphs: [
          'kademeNET içinde iki farklı sınav kulvarı birbirinden tamamen izole ve özelleştirilmiş biçimde çalışır. Kayıt sırasında veya tanıtım ekranında seçtiğiniz kulvara göre tüm puan motoru, konu listesi, hedef kurum/kadro rehberi ve soru bankası otomatik olarak şekillenir:',
        ],
        bullets: [
          'MSÜ Kulvarı: Harp Okulları (KHO, DHO, HHO) ve Astsubay MYO adayları için SAY, EA, SÖZ ve GN puan motoru, 400m koşu–şınav–mekik FYT parkur hesaplayıcı ve sözlü mülakat hazırlık kartları.',
          'KPSS Ortaöğretim (P94) Kulvarı: Lise mezunu kamu personeli adayları için 120 soruluk Genel Yetenek–Genel Kültür (30 Türkçe, 30 Matematik, 60 Tarih-Coğrafya-Vatandaşlık) deneme analizi, P94 puan hesaplama ve Bakanlık/Kadro taban puan karşılaştırma motoru.',
        ],
      },
      {
        heading: '3. "Kademenizi Artırın" Yaklaşımımız',
        paragraphs: [
          'Platformun adı olan "kademeNET", hem askerî rütbe ve aşamaları hem de kamu memuriyetindeki kademe/derece ilerlemesini simgeler. kademeNET’de her deneme kaydı, her çözülen konu testi ve tamamlanan her haftalık etüt görevi mevcut seviyenizi somut verilerle yukarı taşır.',
          'Hedeflediğiniz okul veya kadro taban puanına kaç net kaldığını anlık olarak görür, hangi derse öncelik vermeniz gerektiğini tahminlerle değil gerçek hata oranlarınızla belirlersiniz.',
        ],
      },
      {
        heading: '4. Bağımsızlık ve Resmî Kurum Beyanı',
        paragraphs: [
          'kademeNET; ÖSYM, Millî Savunma Bakanlığı (MSB), Millî Savunma Üniversitesi veya herhangi bir kamu kurum/bakanlığına bağlı resmî bir kuruluş değildir. Tamamen bireysel sınav hazırlık, deneme takibi ve performans analizi sunan bağımsız bir eğitim teknolojisi platformudur. Platformda yer alan geçmiş taban puanlar ve katsayı simülasyonları adaylara rehberlik amaçlı sunulmaktadır; resmî duyuru ve kılavuzlar için ilgili kurumların kendi internet siteleri esas alınmalıdır.',
        ],
      },
    ],
  },

  features: {
    slug: 'features',
    category: 'Kurumsal',
    title: 'Platform Özellikleri',
    subtitle:
      '52.800 soruluk dev soru bankası, akıllı puan hesaplama motorları, haftalık etüt planlayıcı ve bulut senkronizasyonu ile kademeNET’nin sunduğu tüm modülleri yakından inceleyin.',
    icon: BookOpenCheck,
    updatedAt: 'Tüm Modüller Aktif',
    sections: [
      {
        heading: '1. 52.800 Soruluk Özgün & Yeni Nesil Soru Bankası',
        paragraphs: [
          'kademeNET’nin Soru Çözüm & Deneme modülü, her iki sınav kulvarı için ayrı ayrı kurgulanmış toplam 52.800 benzersiz sorudan oluşur. Tüm sorular ÖSYM’nin güncel yeni nesil soru mantığına (paragraf çıkarım, I-II-III öncüllü analiz, çok adımlı problem) uygun olarak hazırlanmıştır.',
        ],
        bullets: [
          '150 Tam Kapsamlı Deneme (Kulvar Başına): Her deneme 120 sorudan oluşur (KPSS için 30 Türkçe + 30 Matematik + 60 Sosyal; MSÜ için 40 Türkçe + 40 Matematik + 20 Sosyal + 20 Fen).',
          '1.680 Konu Testi: KPSS için 18 konu × 40 test, MSÜ için 24 konu × 40 test olmak üzere her konuda 40 ayrı test (test başına 10 soru) bulunur.',
          'Tek Soru Odaklı Çözüm Ekranı: Sınav atmosferini bozmayan sade arayüz, anlık doğru/yanlış geri bildirimi ve ayrıntılı çözüm açıklamaları.',
          'Bulut + Yerel Hibrit Altyapı: Supabase soru bankasından çekilen yeni nesil sorular, kesintisiz erişim için yerel soru motoruyla desteklenir.',
        ],
      },
      {
        heading: '2. Deneme Analiz & Puan Hesaplama Motoru',
        paragraphs: [
          'Çözdüğünüz her denemenin doğru/yanlış sayılarını ders bazında girdiğinizde kademeNET otomatik olarak netlerinizi (4 yanlış 1 doğruyu götürecek şekilde) hesaplar ve güncel katsayı simülasyonlarıyla tahmini puanınızı çıkarır.',
        ],
        bullets: [
          'MSÜ Puan Türleri: SAY, EA, SÖZ ve GN puanlarının tamamı aynı anda hesaplanır; KHO, DHO, HHO ve Astsubay MYO taban puanlarıyla kıyaslanır.',
          'KPSS P94 Puan Motoru: Genel Yetenek (60 soru) ve Genel Kültür (60 soru) netlerinizden tahmini P94 puanınız hesaplanır ve seçtiğiniz Bakanlık/Kadro barajına kalan fark gösterilir.',
          'Zayıf Konu Tespiti: Yanlış yaptığınız konular otomatik olarak analiz edilerek çalışma önceliği listesine eklenir.',
        ],
      },
      {
        heading: '3. MSÜ 2. Aşama: FYT Parkur & Sözlü Mülakat Modülü',
        paragraphs: [
          'MSÜ yalnızca yazılı sınavdan ibaret değildir. kademeNET, yazılı sınavın ardından gelen Fiziki Yeterlilik Testi (FYT) ve sözlü mülakat aşamalarını da aynı panelden yönetmenizi sağlar (KPSS kullanıcılarında bu menü otomatik gizlenir).',
        ],
        bullets: [
          'Erkek ve Kadın aday standartlarına göre 400 metre koşu süresi, mekik ve şınav tekrar sayılarından 100 üzerinden anlık FYT puanı hesaplama.',
          'Gelişim grafiğiyle parkur performansınızın haftalık artışını takip etme.',
          'Sözlü mülakat için kurumsal duruş, güncel savunma/tarih soruları ve kendini ifade etme kontrol listeleri.',
        ],
      },
      {
        heading: '4. KPSS Hedef Kurum & Kadro Rehberi',
        paragraphs: [
          'KPSS Ortaöğretim kulvarındaki adaylar için Bakanlık → Pozisyon/Kadro şeklinde kademeli seçim sunan Hedefler modülü yer alır. Adalet Bakanlığı (Zabıt Kâtibi, İKM), Sağlık Bakanlığı, MEB, Emniyet, SGK ve diğer kurumların güncel P94 taban puan aralıklarını kendi mevcut puanınızla yan yana görebilirsiniz.',
        ],
      },
      {
        heading: '5. Haftalık Etüt Programı, Bulut Eşitleme & Gelişim Raporu',
        paragraphs: [
          'Günlük ve haftalık soru hedeflerinizi, ders çalışma saatlerinizi ve etüt görevlerinizi tek ekrandan planlayın. Tüm verileriniz Supabase bulut hesabınızla eşitlenir; telefonunuzdan girdiğiniz bir denemeyi bilgisayarınızdan anında inceleyebilir, tek tıkla yazdırılabilir veya paylaşılabilir Kişisel Gelişim Raporu oluşturabilirsiniz.',
        ],
      },
    ],
  },

  pricing: {
    slug: 'pricing',
    category: 'Kurumsal',
    title: 'Ücretlendirme & Ücretsiz Deneme',
    subtitle:
      'Şeffaf fiyatlandırma, sürpriz kesinti yok. Kartsız ücretsiz deneme sürümüyle sistemi test edin; ihtiyacınıza uygun Başlangıç, Standart veya Tam Hazırlık Pro paketle devam edin.',
    icon: CreditCard,
    updatedAt: 'Şeffaf Abonelik Politikası',
    sections: [
      {
        heading: '1. Ücretsiz Deneme Sürümü Nasıl İşler?',
        paragraphs: [
          'kademeNET’ye yeni kayıt olan her aday, kredi kartı bilgisi girmeden ücretsiz deneme sürümüyle başlayabilir. Ücretsiz sürümde günlük 60 soru çözümü, 120 soruluk Tam Deneme 1 ve en fazla 2 deneme kaydı açıktır.',
          'Konu testleri, süreli sınav modu, yanlış defteri ve tüm denemeler için dilediğiniz zaman Başlangıç, Standart veya Tam Hazırlık Pro paketlerinden birine geçebilirsiniz.',
        ],
      },
      {
        heading: '2. Paket Seçenekleri ve Günlük Soru Limitleri',
        paragraphs: [
          'Platformda tamamen ücretsiz/kısıtlı bir başlangıç planı yerine tüm ciddi adaylara hitap eden iki net paket sunulmaktadır. Aylık ödemenin yanı sıra yıllık planda 12 ay kullanım için yalnızca 10 ay ücreti ödersiniz (2 ay ücretsiz avantajı):',
        ],
        bullets: [
          'Standart Paket: Deneme 1–50 ve her konuda Test 1–20 erişimi, günlük 240 soru çözme limiti, süreli sınav/optik form ve haftalık çalışma ajandası.',
          'Tam Hazırlık Pro (En Çok Tercih Edilen — 449 ₺/ay veya 4.490 ₺/yıl): 150 tam deneme ve 1.680 konu testinin tamamına sınırsız erişim, günlük 500 soru limiti, tüm geçmiş deneme/FYT/kadro analizleri, öncelikli bulut senkronizasyonu ve tam gelişim raporu dışa aktarımı.',
        ],
      },
      {
        heading: '3. Paket Yükseltme, Değişiklik ve İptal',
        paragraphs: [
          'Üyeliğiniz başladıktan sonra dilediğiniz an Üyelik Planları sekmesinden Standart paketten Tam Hazırlık Pro pakete geçebilirsiniz; mevcut deneme kayıtlarınız, çalışma notlarınız ve hedefleriniz hiçbir kayıp olmadan korunur.',
          'Yıllık planlarda dönem ortasında bile memnun kalmamanız durumunda kullanılmamış dönemler için 14 gün koşulsuz iade ve destek üzerinden hızlı iptal güvencesi sunulur.',
        ],
      },
    ],
  },

  contact: {
    slug: 'contact',
    category: 'Kurumsal',
    title: 'İletişim & Destek',
    subtitle:
      'Teknik destek, üyelik/iade talepleri, soru bildirimi veya kurumsal iş birlikleri için bize haftanın 7 günü ulaşabilirsiniz.',
    icon: Mail,
    updatedAt: 'Yanıt Süresi: Ortalama 2 Saat',
    sections: [
      {
        heading: '1. Resmî İletişim Kanalları',
        paragraphs: [
          'kademeNET destek ekibi, adayların sınav hazırlık sürecinin kesintiye uğramaması için haftanın her günü (Pazartesi–Pazar) 09:00–21:00 saatleri arasında aktif olarak hizmet vermektedir.',
        ],
        bullets: [
          'Genel Destek & Üyelik İşlemleri: destek@kademe.app',
          'Hizmet Saatleri: Haftanın her günü 09:00 – 21:00 (Resmî tatiller dâhil)',
          'Ortalama Geri Dönüş Süresi: İş günleri içinde ortalama 2 saat, yoğun dönemlerde en geç 24 saat.',
        ],
      },
      {
        heading: '2. Hızlı Çözüm İçin E-Postanızda Neler Yer Almalı?',
        paragraphs: [
          'Sorununuzun tek seferde ve hızlıca çözülebilmesi için destek@kademe.app adresine yazarken şu bilgileri eklemeniz yeterlidir:',
        ],
        bullets: [
          'Kayıtlı e-posta adresiniz (güvenlik nedeniyle şifrenizi kesinlikle paylaşmayın).',
          'Seçili sınav kulvarınız (MSÜ veya KPSS Ortaöğretim).',
          'Varsa hata aldığınız ekranın adı veya ilgili deneme/test numarası (ör. Matematik Oran-Orantı Test 4, Soru 7).',
          'İade veya abonelik iptali taleplerinde kayıtlı ad-soyad ve talep nedeni.',
        ],
      },
      {
        heading: '3. Kurumsal İş Birliği & Toplu Lisanslar',
        paragraphs: [
          'Lise son sınıf öğrencilerine, mezun gruplara veya askerî okul hazırlık kurslarına yönelik toplu öğrenci lisansları ve kurumlara özel takip panelleri için destek@kademe.app üzerinden "Kurumsal İş Birliği" başlığıyla iletişime geçebilirsiniz.',
        ],
      },
    ],
  },

  kvkk: {
    slug: 'kvkk',
    category: 'Yasal & KVKK',
    title: 'KVKK Aydınlatma Metni',
    subtitle:
      '6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca kişisel verilerinizin işlenmesi, saklanması, aktarılması ve yasal haklarınız hakkında detaylı bilgilendirme metnidir.',
    icon: Scale,
    updatedAt: '6698 Sayılı Kanun Uyumlu',
    sections: [
      {
        heading: '1. Veri Sorumlusu ve Kapsam',
        paragraphs: [
          '6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca, kademeNET platformu üzerinden paylaştığınız kişisel verileriniz veri sorumlusu sıfatıyla kademeNET tarafından aşağıda açıklanan kapsamda, hukuka ve dürüstlük kurallarına uygun olarak işlenmektedir.',
        ],
      },
      {
        heading: '2. İşlenen Kişisel Veri Kategorileri',
        paragraphs: [
          'Platform hizmetlerinden yararlanabilmeniz için yalnızca hizmetin doğası gereği zorunlu olan veriler işlenir:',
        ],
        bullets: [
          'Kimlik ve İletişim Verileri: Ad, soyad, e-posta adresi, şehir bilgisi ve tercih edilen sınav kulvarı (MSÜ / KPSS Ortaöğretim).',
          'Hesap ve Güvenlik Verileri: Şifrelenmiş/özetlenmiş parola bilgisi, oturum kayıtları ve üyelik planı bilgisi.',
          'Akademik ve Performans Verileri: Girdiğiniz deneme netleri, çözdüğünüz soru istatistikleri, haftalık çalışma görevleri, hedef okul/kadro seçimleri ve varsa MSÜ FYT kayıtları.',
          'Ödeme Ön Provizyon Bilgileri: Abonelik işlemleri sırasında güvenli ödeme altyapısı üzerinden doğrulanan kart son 4 hanesi ve son kullanma tarihi özeti (kart güvenlik kodu CVV kesinlikle açık metin olarak saklanmaz).',
        ],
      },
      {
        heading: '3. Kişisel Verilerin İşlenme Amaçları ve Hukuki Sebepleri',
        paragraphs: [
          'Toplanan verileriniz KVKK’nın 5. maddesinin 2. fıkrasında belirtilen “bir sözleşmenin kurulması veya ifasıyla doğrudan doğruya ilgili olması”, “veri sorumlusunun hukuki yükümlülüğünü yerine getirebilmesi” ve “ilgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla meşru menfaat” hukuki sebeplerine dayanılarak şu amaçlarla işlenir:',
        ],
        bullets: [
          'Üyelik hesabınızın oluşturulması, doğrulanması ve farklı cihazlar arasında bulut senkronizasyonunun sağlanması.',
          'Deneme netlerinizin, puan simülasyonlarınızın, zayıf konularınızın ve kişisel gelişim raporlarınızın hesaplanması.',
          'Abonelik, ücretsiz deneme sürümü ve müşteri destek süreçlerinin yürütülmesi.',
        ],
      },
      {
        heading: '4. Verilerin Aktarımı ve Saklama Süresi',
        paragraphs: [
          'Kişisel verileriniz üçüncü kişilere reklam, pazarlama veya profilleme amacıyla kesinlikle satılmaz ve devredilmez. Veriler yalnızca kimlik doğrulama ve bulut veri tabanı barındırma hizmeti alınan şifreli altyapı sağlayıcıları ile (hizmetin ifası ile sınırlı olmak üzere) işlenir.',
          'Verileriniz üyeliğiniz devam ettiği sürece saklanır. Hesabım sekmesinden “Hesabı Kalıcı Olarak Sil” işlemini gerçekleştirdiğinizde profiliniz ve tüm çalışma geçmişiniz sistemden kalıcı olarak silinir.',
        ],
      },
      {
        heading: '5. KVKK Madde 11 Kapsamındaki Haklarınız',
        paragraphs: [
          'KVKK’nın 11. maddesi uyarınca veri sorumlusuna başvurarak; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse buna ilişkin bilgi talep etme, işlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme, eksik veya yanlış işlenmişse düzeltilmesini isteme, kanuni şartlar çerçevesinde silinmesini veya yok edilmesini talep etme ve zarara uğramanız hâlinde tazminat talep etme haklarına sahipsiniz. Taleplerinizi destek@kademe.app adresine iletebilirsiniz.',
        ],
      },
    ],
  },

  privacy: {
    slug: 'privacy',
    category: 'Yasal & KVKK',
    title: 'Gizlilik Politikası',
    subtitle:
      'Hesap güvenliğiniz, çalışma verilerinizin korunması, şifreleme standartlarımız ve hesap silme haklarınız hakkında şeffaf gizlilik ilkelerimiz.',
    icon: Lock,
    updatedAt: 'Son Güncelleme: Kasım 2026',
    sections: [
      {
        heading: '1. Veri Güvenliği ve Şifreleme',
        paragraphs: [
          'kademeNET üzerinde oluşturduğunuz tüm oturumlar ve veri aktarımları HTTPS/TLS protokolü üzerinden uçtan uca şifreli iletişimle gerçekleştirilir. Parolalarınız tek yönlü kriptografik özetleme (hashing) yöntemleriyle korunur; sistem yöneticileri dâhil hiç kimse parolanızı açık metin olarak göremez.',
        ],
      },
      {
        heading: '2. Çalışma ve Sınav Verilerinizin Gizliliği',
        paragraphs: [
          'Deneme netleriniz, çözdüğünüz test sayıları, hedeflediğiniz okul/kadro bilgileri ve kişisel çalışma notlarınız yalnızca sizin hesabınıza özeldir. Diğer kullanıcılar tarafından görüntülenemez, kamuya açık sıralama listelerinde izniniz olmadan paylaşılmaz.',
        ],
      },
      {
        heading: '3. Hesap Düzenleme ve Kalıcı Silme Hakkı',
        paragraphs: [
          'Profil bilgilerinizin bütünlüğünü korumak amacıyla ad-soyad ve kayıtlı e-posta alanları hesap güvenliği kapsamında korunur; ancak şifrenizi dilediğiniz zaman Hesabım sekmesinden güncelleyebilirsiniz.',
          'Platformu kullanmayı bırakmak istediğinizde, Hesabım sekmesinde yer alan “Hesabı Kalıcı Olarak Sil” seçeneğini kullanarak hem yerel tarayıcı verilerinizi hem de bulut sunucularındaki profil ve çalışma kayıtlarınızı tek tıkla geri döndürülemez biçimde silebilirsiniz.',
        ],
      },
      {
        heading: '4. Çocukların ve Reşit Olmayan Adayların Gizliliği',
        paragraphs: [
          'MSÜ ve KPSS Ortaöğretim sınavlarına hazırlanan adayların bir bölümü 18 yaş altı lise öğrencilerinden oluşabilmektedir. 18 yaşından küçük adayların üyelik ve ödeme işlemlerini veli/vasi bilgisi ve onayı dâhilinde gerçekleştirmesi gerekmektedir.',
        ],
      },
    ],
  },

  terms: {
    slug: 'terms',
    category: 'Yasal & KVKK',
    title: 'Kullanım Koşulları & İade Politikası',
    subtitle:
      'kademeNET platformunun kullanım şartları, üyelik ve abonelik kuralları, 14 gün iade politikası ve fikri mülkiyet hakları.',
    icon: FileText,
    updatedAt: 'Son Güncelleme: Kasım 2026',
    sections: [
      {
        heading: '1. Hizmetin Kapsamı ve Üyelik',
        paragraphs: [
          'kademeNET’ye üye olarak işbu Kullanım Koşulları’nı kabul etmiş sayılırsınız. Her üyelik hesabı yalnızca kayıtlı tek bir kullanıcıya özeldir; hesap bilgilerinin üçüncü kişilerle paylaşılması, ticari amaçla çoğaltılması veya otomatik botlarla soru bankasının taranması yasaktır.',
        ],
      },
      {
        heading: '2. Ücretsiz Deneme Sürümü ve Abonelik Yenileme',
        paragraphs: [
          'Ücretsiz deneme sürümü kartsız açılır ve sınırlı özellikler (günlük 60 soru, Tam Deneme 1 ve en fazla 2 deneme kaydı) içerir. Ücretli paketlere geçiş yaptığınızda aboneliğiniz seçilen aylık veya yıllık dönem tutarı üzerinden aktif edilir.',
          'Aboneliğinizi Hesabım sekmesinden dilediğiniz zaman iptal edebilirsiniz.',
        ],
      },
      {
        heading: '3. 14 Gün Cayma ve İade Politikası',
        paragraphs: [
          'Ücretli abonelik dönemi başladıktan sonra, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği çerçevesinde 14 gün içinde destek@kademe.app üzerinden iade talebi oluşturabilirsiniz. İade talepleri en geç 3 iş günü içinde incelenir ve onaylanan iadeler ödeme yaptığınız karta/hesaba bankanızın işlem sürelerine bağlı olarak 3–7 iş günü içinde aktarılır.',
        ],
      },
      {
        heading: '4. Fikri Mülkiyet Hakları',
        paragraphs: [
          'kademeNET platformunun arayüz tasarımı, puan/net hesaplama algoritmaları, FYT değerlendirme motoru ve 52.800 soruluk özgün soru bankasındaki tüm metin ve çözüm açıklamaları kademeNET’nin fikri mülkiyetindedir. Yazılı izin alınmaksızın kopyalanamaz, başka platformlarda yayınlanamaz veya ticari olarak dağıtılamaz.',
        ],
      },
      {
        heading: '5. Sorumluluk Sınırı',
        paragraphs: [
          'kademeNET’de sunulan puan hesaplamaları, net projeksiyonları ve taban puan karşılaştırmaları geçmiş yıl ÖSYM/MSB/KPSS verilerine dayalı simülasyonlardır. Sınav sisteminde veya katsayılarda yapılacak resmî değişikliklerden dolayı kademeNET kesin yerleştirme garantisi vermez.',
        ],
      },
    ],
  },

  cookies: {
    slug: 'cookies',
    category: 'Yasal & KVKK',
    title: 'Çerez ve Tarayıcı Depolama Politikası',
    subtitle:
      'kademeNET’nin oturum sürekliliği ve kulvar tercihlerinizi korumak için kullandığı çerezler ve yerel depolama teknolojileri hakkında bilgilendirme.',
    icon: Cookie,
    updatedAt: 'Yalnızca Zorunlu Çerezler',
    sections: [
      {
        heading: '1. Çerez ve Yerel Depolama (LocalStorage) Nedir?',
        paragraphs: [
          'Çerezler ve modern tarayıcı depolama alanları (localStorage / sessionStorage), bir web uygulamasını ziyaret ettiğinizde tarayıcınızda saklanan küçük boyutlu veri dosyalarıdır. kademeNET, reklam veya üçüncü taraf izleme amacıyla değil, yalnızca uygulamanın hızlı ve kesintisiz çalışması için bu teknolojilerden yararlanır.',
        ],
      },
      {
        heading: '2. kademeNET’de Kullanılan Depolama Türleri',
        paragraphs: [
          'Platformumuzda kesinlikle reklam, yeniden pazarlama (remarketing) veya davranışsal takip çerezi kullanılmaz. Yalnızca şu zorunlu teknik veriler tutulur:',
        ],
        bullets: [
          'Oturum Sürekliliği Verisi: Giriş yaptığınızda sayfayı yenileseniz bile oturumunuzun açık kalmasını ve verilerinizin korunmasını sağlar.',
          'Sınav Kulvarı Tercihi: MSÜ veya KPSS Ortaöğretim seçimlerinizi hatırlayarak size doğru paneli gösterir.',
          'Çözüm ve İlerleme Önbelleği: Çözdüğünüz testlerin yanıtlarını ve günlük soru limitinizi anlık olarak takip eder.',
        ],
      },
      {
        heading: '3. Çerezleri Nasıl Yönetebilirsiniz?',
        paragraphs: [
          'Tarayıcınızın (Chrome, Edge, Safari, Firefox vb.) gizlilik ayarları bölümünden mevcut çerezleri ve site verilerini dilediğiniz zaman silebilir veya engelleyebilirsiniz. Ancak zorunlu oturum depolamasını tamamen engellemeniz durumunda kademeNET paneline giriş yapma ve çalışma verilerinizi kaydetme özellikleri beklenen şekilde çalışmayabilir.',
        ],
      },
    ],
  },
};

const NAV_ORDER: InfoPageSlug[] = [
  'about',
  'features',
  'pricing',
  'contact',
  'kvkk',
  'privacy',
  'terms',
  'cookies',
];

export const InfoPageView: React.FC<InfoPageViewProps> = ({
  slug,
  selectedTrack,
  onSelectPage,
  onBack,
  onStartTrial,
}) => {
  const page = INFO_PAGES[slug];
  const Icon = page.icon;
  const isKpss = selectedTrack === 'kpss-ortaogretim';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-slate-50/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4" />
              Ana Sayfaya Dön
            </button>
            <div className="hidden items-center gap-2.5 sm:flex">
              <BrandLogo isKpss={isKpss} size={32} />
              <div>
                <div className="font-display font-extrabold text-2xl leading-none tracking-tight text-slate-900">
                  kademeNET
                </div>
                <div className="mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                  {page.category}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartTrial('pro-kombo', selectedTrack)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white transition ${
              isKpss ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            Ücretsiz Başla
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[260px_1fr]">
        {/* Left Navigation */}
        <aside className="space-y-4">
          <div className="border border-slate-200 bg-white p-4">
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-600">
              Bilgi &amp; Yasal Sayfalar
            </div>
            <nav className="mt-3 space-y-1">
              {NAV_ORDER.map((itemSlug) => {
                const item = INFO_PAGES[itemSlug];
                const ItemIcon = item.icon;
                const active = itemSlug === slug;
                return (
                  <button
                    key={itemSlug}
                    type="button"
                    onClick={() => onSelectPage(itemSlug)}
                    className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-semibold transition ${
                      active
                        ? `${isKpss ? 'bg-emerald-600' : 'bg-blue-600'} text-white`
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <ItemIcon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="border border-slate-200 bg-slate-100 p-4 text-xs text-slate-900">
            <div className="flex items-center gap-2 font-bold">
              <Clock className="h-4 w-4 text-blue-600" />
              7/24 Destek &amp; Danışma
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">
              Sorularınız için haftanın her günü 09:00–21:00 arası{' '}
              <strong className="text-slate-900">destek@kademe.app</strong> adresinden bize ulaşabilirsiniz.
            </p>
          </div>
        </aside>

        {/* Article Body */}
        <article key={slug} className="animate-page-enter space-y-6">
          <div className="border border-slate-200 bg-white p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 border border-slate-200 bg-slate-100 px-3 py-1 font-mono text-[11px] font-semibold text-slate-900">
                <Icon className="h-3.5 w-3.5 text-blue-600" />
                {page.category}
              </span>
              <span className="font-mono text-xs text-slate-600">
                {page.updatedAt}
              </span>
            </div>

            <h1 className="font-display font-extrabold mt-4 text-3xl tracking-tight text-slate-900 sm:text-4xl">
              {page.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {page.subtitle}
            </p>

            <hr className="my-7 border-slate-200" />

            <div className="space-y-8">
              {page.sections.map((section) => (
                <section key={section.heading} className="space-y-3">
                  <h2 className="text-lg font-bold text-slate-900">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className="text-sm leading-relaxed text-slate-600"
                    >
                      {p}
                    </p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="mt-2 space-y-2 border border-slate-200 bg-slate-50 p-4">
                      {section.bullets.map((b, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-900"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 border border-slate-200 bg-slate-100 p-6 sm:p-8">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-600">
                <BookOpenCheck className="h-4 w-4" />
                kademeNET ile Hemen Başlayın
              </div>
              <h3 className="font-display font-extrabold mt-1 text-2xl text-slate-900">
                Ücretsiz Başlayın, Her Denemede Kademenizi Artırın
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                MSÜ ve KPSS Ortaöğretim kulvarlarında 58.400 soruluk banka ve akıllı puan analizi.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onStartTrial('pro-kombo', selectedTrack)}
                className={`inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-white transition ${
                  isKpss ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                Ücretsiz Denemeyi Başlat
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onBack}
                className="border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-900 transition hover:bg-slate-50"
              >
                Ana Sayfaya Dön
              </button>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
};
