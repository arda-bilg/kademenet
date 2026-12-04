export const ADMIN_EMAIL = (
  import.meta.env.VITE_ADMIN_EMAIL?.trim().toLowerCase() || 'admin@kademenet.app'
);

export interface CouponItem {
  id: string;
  code: string;
  discountPercent: number;
  active: boolean;
  createdAt: string;
}

export type SupportStatus = 'yeni' | 'inceleniyor' | 'cozuldu';

export interface SupportRequestItem {
  id: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  status: SupportStatus;
  createdAt: string;
}

export interface SiteAnnouncement {
  id: string;
  title: string;
  description: string;
  severity: 'info' | 'success' | 'warning';
  createdAt: string;
}

export interface SystemSettings {
  trialDailyLimit: number;
  trialMaxExams: number;
  registrationsOpen: boolean;
}

const COUPONS_KEY = 'kademenet_admin_coupons_v1';
const REQUESTS_KEY = 'kademenet_admin_requests_v1';
const ANNOUNCEMENTS_KEY = 'kademenet_admin_announcements_v1';
const SETTINGS_KEY = 'kademenet_admin_settings_v1';

const DEFAULT_SETTINGS: SystemSettings = {
  trialDailyLimit: 60,
  trialMaxExams: 2,
  registrationsOpen: true,
};

const DEFAULT_COUPONS: CouponItem[] = [
  {
    id: 'cpn-msu2027',
    code: 'MSU2027',
    discountPercent: 15,
    active: true,
    createdAt: '2026-12-01',
  },
];

const DEFAULT_REQUESTS: SupportRequestItem[] = [
  {
    id: 'req-1',
    userName: 'Emre Kaya',
    userEmail: 'emre.kaya@ornek.com',
    subject: 'Yıllık Paket Fatura Talebi',
    message: 'Tam Hazırlık Pro yıllık paket satın aldım, faturamı e-posta adresime gönderebilir misiniz?',
    status: 'yeni',
    createdAt: '2026-12-04 14:20',
  },
  {
    id: 'req-2',
    userName: 'Zeynep Demir',
    userEmail: 'zeynep.d@ornek.com',
    subject: 'KPSS P94 Kadro Önerisi',
    message: 'Ticaret Bakanlığı Gümrük Muhafaza Memurluğu taban puanını da kadrolar listesine ekleyebilir misiniz?',
    status: 'inceleniyor',
    createdAt: '2026-12-03 19:45',
  },
];

const DEFAULT_ANNOUNCEMENTS: SiteAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'Yeni Özellik: Ders Bazlı Canlı Optik Form & Boy–Kilo VKİ Kontrolü',
    description:
      'Soru Çözüm Odası artık derslere bölünmüş optik form ve modal pencereyle açılıyor; MSÜ adayları için FYT sekmesine Boy–Kilo VKİ ön kontrolü eklendi.',
    severity: 'info',
    createdAt: '2026-12-04',
  },
];

export function loadCoupons(): CouponItem[] {
  try {
    const raw = localStorage.getItem(COUPONS_KEY);
    if (!raw) return DEFAULT_COUPONS;
    const parsed = JSON.parse(raw) as CouponItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_COUPONS;
  } catch {
    return DEFAULT_COUPONS;
  }
}

export function saveCoupons(items: CouponItem[]): void {
  try {
    localStorage.setItem(COUPONS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function loadSupportRequests(): SupportRequestItem[] {
  try {
    const raw = localStorage.getItem(REQUESTS_KEY);
    if (!raw) return DEFAULT_REQUESTS;
    const parsed = JSON.parse(raw) as SupportRequestItem[];
    return Array.isArray(parsed) ? parsed : DEFAULT_REQUESTS;
  } catch {
    return DEFAULT_REQUESTS;
  }
}

export function saveSupportRequests(items: SupportRequestItem[]): void {
  try {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function submitSupportRequest(input: {
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
}): SupportRequestItem[] {
  const current = loadSupportRequests();
  const next: SupportRequestItem[] = [
    {
      id: `req-${Date.now()}`,
      userName: input.userName.trim() || 'Aday',
      userEmail: input.userEmail.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
      status: 'yeni',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    },
    ...current,
  ];
  saveSupportRequests(next);
  return next;
}

export function loadSiteAnnouncements(): SiteAnnouncement[] {
  try {
    const raw = localStorage.getItem(ANNOUNCEMENTS_KEY);
    if (!raw) return DEFAULT_ANNOUNCEMENTS;
    const parsed = JSON.parse(raw) as SiteAnnouncement[];
    return Array.isArray(parsed) ? parsed : DEFAULT_ANNOUNCEMENTS;
  } catch {
    return DEFAULT_ANNOUNCEMENTS;
  }
}

export function saveSiteAnnouncements(items: SiteAnnouncement[]): void {
  try {
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function loadSystemSettings(): SystemSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<SystemSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSystemSettings(settings: SystemSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}
