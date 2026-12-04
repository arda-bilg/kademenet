import {
  buildTopics,
  createDemoMember,
  DEMO_PASSWORD_PLAIN,
  SCHEDULE_TEMPLATES,
} from '../data/msuData';
import { buildKpssTopics, KPSS_STARTER_TASKS } from '../data/kpssData';
import type { ExamTrack, Gender, StudyTask, UserProfile } from '../types';
import { ADMIN_EMAIL } from './adminStore';

// Pre-computed SHA-256 hash of default local admin password (never stored in plaintext)
const DEFAULT_LOCAL_ADMIN_HASH =
  'd38fc06a148c84dfedf9158f622b625abd11c71b8f4cc711ee4f7f7bd6087424';

export const AUTH_STORAGE_KEY = 'msu_plus_auth_v1';
const LEGACY_STORAGE_KEY = 'msu_kocplus_state_v1';

export interface AuthStoreState {
  currentUserId: string | null;
  users: UserProfile[];
}

export async function hashPassword(password: string): Promise<string> {
  const salted = `msu-plus-salt::${password}`;
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const encoded = new TextEncoder().encode(salted);
    const buffer = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback for non-secure origins
  let hash = 0;
  for (let i = 0; i < salted.length; i++) {
    hash = (hash * 31 + salted.charCodeAt(i)) | 0;
  }
  return `fb-${Math.abs(hash).toString(16)}`;
}

export function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function createAdminMember(passwordHash: string): UserProfile {
  return {
    id: 'user-admin-kademenet',
    examTrack: 'msu',
    fullName: 'Sistem Yöneticisi',
    email: ADMIN_EMAIL,
    passwordHash,
    avatarInitials: 'SY',
    city: 'Ankara',
    gender: 'Erkek',
    targetSchoolId: 'hho-say',
    targetExamDate: '2027-02-28',
    weeklyQuestionGoal: 750,
    createdAt: '2026-12-01',
    isAdmin: true,
    subscription: {
      planId: 'pro-kombo',
      billingCycle: 'seasonal',
      activatedAt: '2026-12-01',
      pricePaid: 4308,
    },
    exams: [],
    tasks: [],
    topics: buildTopics(),
    dailyLogs: [],
    fytRecords: [],
    interviewChecklist: {},
    personalNotes: [],
  };
}

export async function loadInitialAuthStore(): Promise<AuthStoreState> {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AuthStoreState;
      if (Array.isArray(parsed.users) && parsed.users.length > 0) {
        const migratedUsers: UserProfile[] = parsed.users.map((u) => ({
          ...u,
          isAdmin: u.isAdmin ?? u.email.toLowerCase() === ADMIN_EMAIL,
          subscription:
            u.subscription !== undefined
              ? u.subscription
              : u.isDemo
                ? {
                    planId: 'pro-kombo',
                    billingCycle: 'seasonal',
                    activatedAt: u.createdAt,
                    pricePaid: 1690,
                  }
                : null,
        }));
        if (!migratedUsers.some((u) => u.email.toLowerCase() === ADMIN_EMAIL)) {
          migratedUsers.push(createAdminMember(DEFAULT_LOCAL_ADMIN_HASH));
        }
        return {
          currentUserId: parsed.currentUserId ?? null,
          users: migratedUsers,
        };
      }
    }
  } catch {
    // Fallback to clean demo seed
  }

  const demoHash = await hashPassword(DEMO_PASSWORD_PLAIN);
  const demoUser = createDemoMember(demoHash);
  const adminUser = createAdminMember(DEFAULT_LOCAL_ADMIN_HASH);
  return {
    currentUserId: null,
    users: [demoUser, adminUser],
  };
}

export function saveAuthStore(store: AuthStoreState): void {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export interface RegisterPayload {
  examTrack?: ExamTrack;
  fullName: string;
  email: string;
  passwordHash: string;
  city: string;
  gender: Gender;
  targetSchoolId: string;
  includeStarterSchedule: boolean;
}

export function buildNewUserProfile(payload: RegisterPayload): UserProfile {
  const todayStr = new Date().toISOString().slice(0, 10);
  const track: ExamTrack = payload.examTrack ?? 'msu';
  const isKpss = track === 'kpss-ortaogretim';

  const starterTasks: StudyTask[] = payload.includeStarterSchedule
    ? (isKpss
        ? KPSS_STARTER_TASKS
        : SCHEDULE_TEMPLATES['MSÜ Sayısal Yoğun Kamp']
      ).map((item, idx) => ({
        ...item,
        id: `init-tsk-${Date.now()}-${idx}`,
      }))
    : [];

  return {
    id: `user-${Date.now()}`,
    examTrack: track,
    fullName: payload.fullName.trim(),
    email: payload.email.trim().toLowerCase(),
    passwordHash: payload.passwordHash,
    avatarInitials: getInitials(payload.fullName),
    city: payload.city.trim() || 'Ankara',
    gender: payload.gender,
    targetSchoolId: payload.targetSchoolId,
    targetExamDate: isKpss ? '2026-09-13' : '2027-02-28',
    weeklyQuestionGoal: isKpss ? 700 : 750,
    createdAt: todayStr,
    subscription: null,
    exams: [],
    tasks: starterTasks,
    topics: isKpss ? buildKpssTopics() : buildTopics(),
    dailyLogs: [],
    fytRecords: [],
    interviewChecklist: {},
    personalNotes: [
      {
        id: `pn-welcome-${Date.now()}`,
        date: todayStr,
        tag: 'Hedef',
        text: isKpss
          ? 'KPSS Ortaöğretim (P94) üyeliğim oluşturuldu. İlk GY-GK denememi ve haftalık programımı girerek hazırlığımı başlatıyorum.'
          : 'Kademe üyeliğim oluşturuldu. İlk deneme sonucumu ve haftalık etüt planımı girerek kadememi artırmaya başlıyorum.',
      },
    ],
  };
}
