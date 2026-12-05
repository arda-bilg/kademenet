import type { UserProfile } from '../types';

export type ThemeId =
  | 'classic'
  | 'sapphire'
  | 'tactical'
  | 'midnight'
  | 'gold-summit';

export type RequiredTier = 'free' | 'starter' | 'standard' | 'pro';

export interface AppTheme {
  id: ThemeId;
  name: string;
  subtitle: string;
  requiredTier: RequiredTier;
  tierLabel: string;
  previewBg: string;
  previewCard: string;
  previewAccent: string;
  isDark?: boolean;
}

export const APP_THEMES: AppTheme[] = [
  {
    id: 'classic',
    name: 'Klasik Kâğıt',
    subtitle: 'Sıcak krem zemin ve net odak mavisi',
    requiredTier: 'free',
    tierLabel: 'Tüm Üyeler',
    previewBg: '#FAF9F7',
    previewCard: '#FFFFFF',
    previewAccent: '#1d4ed8',
  },
  {
    id: 'sapphire',
    name: 'Buz Safir',
    subtitle: 'Lacivert komuta barı ve buz mavisi noktalı zemin',
    requiredTier: 'starter',
    tierLabel: 'Başlangıç ve Üzeri',
    previewBg: '#e0f2fe',
    previewCard: '#0f2744',
    previewAccent: '#0284c7',
  },
  {
    id: 'tactical',
    name: 'Askerî Haki',
    subtitle: 'Koyu zeytin paneli ve taktik ızgara zemin',
    requiredTier: 'standard',
    tierLabel: 'Standart / Pro',
    previewBg: '#e5ead7',
    previewCard: '#232b18',
    previewAccent: '#3f6212',
  },
  {
    id: 'midnight',
    name: 'Gece Operasyonu',
    subtitle: 'Göz yormayan koyu lacivert gece modu',
    requiredTier: 'pro',
    tierLabel: 'Tam Hazırlık Pro',
    previewBg: '#0f172a',
    previewCard: '#1e293b',
    previewAccent: '#38bdf8',
    isDark: true,
  },
  {
    id: 'gold-summit',
    name: 'Altın Zirve',
    subtitle: 'Koyu antrasit zemin ve altın madalya vurgusu',
    requiredTier: 'pro',
    tierLabel: 'Tam Hazırlık Pro',
    previewBg: '#181512',
    previewCard: '#24201c',
    previewAccent: '#d97706',
    isDark: true,
  },
];

export function getUserTierRank(user: UserProfile): number {
  if (user.isAdmin) return 3;
  const sub = user.subscription;
  if (!sub || (sub.pricePaid === 0 && sub.planId === 'starter')) return 0;
  if (sub.planId === 'pro-kombo') return 3;
  if (sub.planId === 'harp-plus') return 2;
  if (sub.planId === 'starter' && sub.pricePaid > 0) return 1;
  return 0;
}

const TIER_RANK: Record<RequiredTier, number> = {
  free: 0,
  starter: 1,
  standard: 2,
  pro: 3,
};

export function canUseTheme(theme: AppTheme, user: UserProfile): boolean {
  return getUserTierRank(user) >= TIER_RANK[theme.requiredTier];
}

export function loadUserTheme(user: UserProfile): ThemeId {
  try {
    const raw = localStorage.getItem(`kademenet_theme_${user.id}`) as ThemeId | null;
    if (raw) {
      const found = APP_THEMES.find((t) => t.id === raw);
      if (found && canUseTheme(found, user)) return found.id;
    }
  } catch {
    // ignore
  }
  return 'classic';
}

export function saveUserTheme(userId: string, themeId: ThemeId): void {
  try {
    localStorage.setItem(`kademenet_theme_${userId}`, themeId);
  } catch {
    // ignore
  }
}
