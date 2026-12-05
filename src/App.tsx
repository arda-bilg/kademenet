import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpenCheck,
  CalendarDays,
  Compass,
  Crown,
  Dumbbell,
  FileBarChart2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  PenTool,
  ShieldCheck,
  TrendingUp,
  UserCog,
  X,
} from 'lucide-react';
import { AdminView } from './components/AdminView';
import { AuthView } from './components/AuthView';
import { BrandLogo } from './components/BrandLogo';
import { CountUp } from './components/CountUp';
import { DashboardView } from './components/DashboardView';
import { ExamsView } from './components/ExamsView';
import { FytInterviewView } from './components/FytInterviewView';
import { LandingView } from './components/LandingView';
import { PracticeView } from './components/PracticeView';
import { PricingPlansView } from './components/PricingPlansView';
import { ProfileView } from './components/ProfileView';
import { ProgressReportModal } from './components/ProgressReportModal';
import { ScheduleView } from './components/ScheduleView';
import { TargetsView } from './components/TargetsView';
import { TopicsView } from './components/TopicsView';
import {
  buildTopics,
  createDemoMember,
  DEMO_EMAIL,
  DEMO_PASSWORD_PLAIN,
  MSU_SCHOOLS,
  PRICING_PLANS,
} from './data/msuData';
import {
  createKpssDemoMember,
  KPSS_DEMO_EMAIL,
  KPSS_PRICING_PLANS,
  KPSS_TARGETS,
} from './data/kpssData';
import type {
  BillingCycle,
  ExamTrack,
  FytRecord,
  Gender,
  MockExam,
  NavTab,
  PersonalNote,
  PlanId,
  StudyTask,
  SubjectKey,
  TopicProgress,
  UserProfile,
} from './types';
import {
  deleteCloudProfile,
  fetchCloudAdminConfig,
  fetchCloudProfile,
  fetchCloudSupportRequests,
  insertCloudSupportRequest,
  isSupabaseConfigured,
  supabase,
  syncCloudSupportRequestAction,
  upsertCloudAdminConfig,
  upsertCloudProfile,
} from './lib/supabase';
import {
  type AuthStoreState,
  buildNewUserProfile,
  getInitials,
  hashPassword,
  loadInitialAuthStore,
  saveAuthStore,
} from './utils/auth';
import { generateSmartAlerts } from './utils/scoring';
import { APP_THEMES, loadUserTheme, saveUserTheme, type ThemeId } from './utils/themes';
import {
  ADMIN_EMAIL,
  loadCoupons,
  loadSiteAnnouncements,
  loadSupportRequests,
  loadSystemSettings,
  saveCoupons,
  saveSiteAnnouncements,
  saveSupportRequests,
  saveSystemSettings,
  submitSupportRequest,
  type CouponItem,
  type SiteAnnouncement,
  type SupportRequestItem,
  type SystemSettings,
} from './utils/adminStore';

const isAppShell = (): boolean => {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean };
    navigator?: Navigator & { standalone?: boolean };
  };
  if (win.Capacitor?.isNativePlatform?.()) return true;
  if (window.matchMedia?.('(display-mode: standalone)').matches) return true;
  if (win.navigator?.standalone === true) return true;
  if (window.location.hostname === '127.0.0.1' && window.location.port === '41790') return true;
  if (new URLSearchParams(window.location.search).get('app') === '1') return true;
  return false;
};

export function App() {
  const [isAppMode] = useState<boolean>(() => isAppShell());
  const [activeTheme, setActiveTheme] = useState<ThemeId>('classic');
  const [store, setStore] = useState<AuthStoreState | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [authScreen, setAuthScreen] = useState<'landing' | 'auth'>(() =>
    isAppShell() ? 'auth' : 'landing'
  );
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [selectedTrack, setSelectedTrack] = useState<ExamTrack>('msu');
  const [selectedTrialPlan, setSelectedTrialPlan] = useState<PlanId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [tabLoading, setTabLoading] = useState(false);
  const [enteringApp, setEnteringApp] = useState(false);
  const [alertsDrawerOpen, setAlertsDrawerOpen] = useState(false);
  const [mountNowMs] = useState(() => Date.now());
  const [coupons, setCoupons] = useState<CouponItem[]>(() => loadCoupons());
  const [supportRequests, setSupportRequests] = useState<SupportRequestItem[]>(() =>
    loadSupportRequests()
  );
  const [siteAnnouncements, setSiteAnnouncements] = useState<SiteAnnouncement[]>(() =>
    loadSiteAnnouncements()
  );
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(() =>
    loadSystemSettings()
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      const initial = await loadInitialAuthStore();
      if (!mounted) return;

      let resolvedStore = initial;
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        const sessionUser = data.session?.user;
        if (sessionUser) {
          const cloudProfile = await fetchCloudProfile(sessionUser.id);
          if (cloudProfile) {
            const others = initial.users.filter((u) => u.id !== cloudProfile.id);
            resolvedStore = {
              currentUserId: cloudProfile.id,
              users: [cloudProfile, ...others],
            };
          }
          const [cloudCoupons, cloudAnnouncements, cloudSettings, cloudReqs] =
            await Promise.all([
              fetchCloudAdminConfig<CouponItem[]>('coupons'),
              fetchCloudAdminConfig<SiteAnnouncement[]>('announcements'),
              fetchCloudAdminConfig<SystemSettings>('system_settings'),
              fetchCloudSupportRequests(),
            ]);
          if (cloudCoupons) {
            saveCoupons(cloudCoupons);
            setCoupons(cloudCoupons);
          }
          if (cloudAnnouncements) {
            saveSiteAnnouncements(cloudAnnouncements);
            setSiteAnnouncements(cloudAnnouncements);
          }
          if (cloudSettings) {
            saveSystemSettings(cloudSettings);
            setSystemSettings(cloudSettings);
          }
          if (cloudReqs) {
            saveSupportRequests(cloudReqs);
            setSupportRequests(cloudReqs);
          }
        }
      }

      if (!mounted) return;
      setStore(resolvedStore);
      const initialState =
        resolvedStore.currentUserId !== null
          ? { view: 'app', tab: 'dashboard' as NavTab }
          : { view: 'landing' };
      window.history.replaceState(
        initialState,
        '',
        resolvedStore.currentUserId !== null ? '#dashboard' : '#tanitim'
      );
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as { view?: 'landing' | 'auth' | 'app'; tab?: NavTab; mode?: 'login' | 'register' } | null;
      if (!state || state.view === 'landing') {
        setStore((prev) => (prev ? { ...prev, currentUserId: null } : prev));
        setAuthScreen(isAppMode ? 'auth' : 'landing');
        setMobileMenuOpen(false);
        setReportModalOpen(false);
        return;
      }
      if (state.view === 'auth') {
        setStore((prev) => (prev ? { ...prev, currentUserId: null } : prev));
        setAuthScreen('auth');
        if (state.mode) setAuthInitialMode(state.mode);
        setMobileMenuOpen(false);
        setReportModalOpen(false);
        return;
      }
      if (state.view === 'app') {
        setStore((prev) => {
          if (!prev || prev.currentUserId === null) {
            window.history.replaceState(
              { view: isAppMode ? 'auth' : 'landing' },
              '',
              isAppMode ? '#giris' : '#tanitim'
            );
            setAuthScreen(isAppMode ? 'auth' : 'landing');
            return prev;
          }
          if (state.tab) {
            setActiveTab(state.tab);
          }
          return prev;
        });
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (store) {
      saveAuthStore(store);
    }
  }, [store]);

  useEffect(() => {
    const activeUser =
      store && store.currentUserId !== null
        ? store.users.find((u) => u.id === store.currentUserId) ?? null
        : null;
    if (!activeUser || !activeUser.subscription) {
      document.documentElement.removeAttribute('data-theme');
      return;
    }
    const th = loadUserTheme(activeUser);
    setActiveTheme(th);
    document.documentElement.setAttribute('data-theme', th);
  }, [store]);

  if (!store) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f7fb] text-sm font-medium text-slate-600">
        kademeNET yükleniyor...
      </div>
    );
  }

  const currentUser =
    store.currentUserId !== null
      ? store.users.find((u) => u.id === store.currentUserId) ?? null
      : null;

  const handleLogin = async (
    email: string,
    password: string
  ): Promise<string | null> => {
    const normalized = email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase && normalized !== ADMIN_EMAIL) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalized,
        password,
      });
      if (error || !data.user) {
        return 'E-posta veya şifre hatalı (veya e-posta doğrulaması henüz tamamlanmadı).';
      }

      let profile = await fetchCloudProfile(data.user.id);
      if (!profile) {
        const meta = (data.user.user_metadata || {}) as Partial<{
          examTrack: ExamTrack;
          fullName: string;
          city: string;
          gender: Gender;
          targetSchoolId: string;
          includeStarterSchedule: boolean;
        }>;
        const metaTrack: ExamTrack = meta.examTrack ?? 'msu';
        profile = {
          ...buildNewUserProfile({
            examTrack: metaTrack,
            fullName: meta.fullName || normalized.split('@')[0],
            email: normalized,
            passwordHash: '',
            city: meta.city || 'Ankara',
            gender: meta.gender || 'Erkek',
            targetSchoolId:
              meta.targetSchoolId ||
              (metaTrack === 'kpss-ortaogretim'
                ? KPSS_TARGETS[0].id
                : MSU_SCHOOLS[0].id),
            includeStarterSchedule: meta.includeStarterSchedule ?? true,
          }),
          id: data.user.id,
        };
        await upsertCloudProfile(profile);
      }

      setStore((prev) => {
        if (!prev) return prev;
        const others = prev.users.filter((u) => u.id !== profile.id);
        return { currentUserId: profile.id, users: [profile, ...others] };
      });
      setActiveTab('dashboard');
      window.history.pushState({ view: 'app', tab: 'dashboard' }, '', '#dashboard');
      return null;
    }

    const user = store.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user) {
      return 'Bu e-posta adresine kayıtlı bir üyelik bulunamadı.';
    }
    const candidateHash = await hashPassword(password);
    if (candidateHash !== user.passwordHash) {
      return 'E-posta veya şifre hatalı. Lütfen tekrar deneyin.';
    }
    setStore((prev) => (prev ? { ...prev, currentUserId: user.id } : prev));
    const landingTab: NavTab = user.isAdmin ? 'admin' : 'dashboard';
    setActiveTab(landingTab);
    window.history.pushState({ view: 'app', tab: landingTab }, '', `#${landingTab}`);
    return null;
  };

  const handleResetPassword = async (
    email: string,
    newPassword: string
  ): Promise<string | null> => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      return 'Lütfen kayıtlı e-posta adresinizi girin.';
    }

    if (isSupabaseConfigured && supabase && normalizedEmail !== ADMIN_EMAIL) {
      const { error } = await supabase.auth.resetPasswordForEmail(
        normalizedEmail,
        {
          redirectTo: window.location.origin,
        }
      );
      if (error) {
        return 'Şifre sıfırlama bağlantısı gönderilemedi. E-posta adresinizi kontrol edin.';
      }
      return null;
    }

    if (!store) {
      return 'Oturum verisi henüz hazır değil. Lütfen tekrar deneyin.';
    }
    const target = store.users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && !u.isDemo
    );
    if (!target) {
      return 'Bu e-posta adresiyle kayıtlı bir hesap bulunamadı.';
    }
    if (newPassword.length < 6) {
      return 'Yeni şifreniz en az 6 karakter olmalıdır.';
    }

    const newHash = await hashPassword(newPassword);
    setStore((prev) => {
      if (!prev) return prev;
      const next: AuthStoreState = {
        ...prev,
        users: prev.users.map((u) =>
          u.id === target.id ? { ...u, passwordHash: newHash } : u
        ),
      };
      saveAuthStore(next);
      return next;
    });
    return null;
  };

  const handleRegister = async (input: {
    examTrack?: ExamTrack;
    fullName: string;
    email: string;
    password: string;
    city: string;
    gender: Gender;
    targetSchoolId: string;
    includeStarterSchedule: boolean;
    startFreeTrial?: boolean;
    trialPlanId?: PlanId;
  }): Promise<string | null> => {
    const track: ExamTrack = input.examTrack ?? 'msu';
    const normalized = input.email.trim().toLowerCase();
    if (!systemSettings.registrationsOpen) {
      return 'Yeni üye kayıtları yönetici tarafından geçici olarak durdurulmuştur.';
    }
    const trialSubscription = input.startFreeTrial
      ? {
          planId: (input.trialPlanId === 'starter' ? 'pro-kombo' : input.trialPlanId) ?? ('pro-kombo' as PlanId),
          billingCycle: 'monthly' as BillingCycle,
          activatedAt: new Date().toISOString().slice(0, 10),
          pricePaid: 0,
        }
      : null;

    if (isSupabaseConfigured && supabase && normalized !== ADMIN_EMAIL) {
      const { data, error } = await supabase.auth.signUp({
        email: normalized,
        password: input.password,
        options: {
          data: {
            examTrack: track,
            fullName: input.fullName,
            city: input.city,
            gender: input.gender,
            targetSchoolId: input.targetSchoolId,
            includeStarterSchedule: input.includeStarterSchedule,
          },
        },
      });
      if (error || !data.user) {
        if (error?.message.toLowerCase().includes('already')) {
          return 'Bu e-posta adresi ile zaten kayıtlı bir hesap mevcut.';
        }
        return error?.message || 'Kayıt sırasında bir hata oluştu.';
      }

      const cloudUser: UserProfile = {
        ...buildNewUserProfile({
          examTrack: track,
          fullName: input.fullName,
          email: normalized,
          passwordHash: '',
          city: input.city,
          gender: input.gender,
          targetSchoolId: input.targetSchoolId,
          includeStarterSchedule: input.includeStarterSchedule,
        }),
        id: data.user.id,
        subscription: trialSubscription,
      };

      if (!data.session) {
        return 'Kayıt oluşturuldu! Lütfen e-posta adresinize gelen doğrulama bağlantısına tıklayıp ardından giriş yapın.';
      }

      await upsertCloudProfile(cloudUser);
      setStore((prev) =>
        prev
          ? {
              currentUserId: cloudUser.id,
              users: [cloudUser, ...prev.users.filter((u) => u.id !== cloudUser.id)],
            }
          : prev
      );
      setActiveTab('dashboard');
      window.history.pushState({ view: 'app', tab: 'dashboard' }, '', '#dashboard');
      return null;
    }

    const exists = store.users.some(
      (u) => u.email.toLowerCase() === normalized
    );
    if (exists) {
      return 'Bu e-posta adresi ile zaten kayıtlı bir hesap mevcut.';
    }
    const passwordHash = await hashPassword(input.password);
    const newUser: UserProfile = {
      ...buildNewUserProfile({
        examTrack: track,
        fullName: input.fullName,
        email: normalized,
        passwordHash,
        city: input.city,
        gender: input.gender,
        targetSchoolId: input.targetSchoolId,
        includeStarterSchedule: input.includeStarterSchedule,
      }),
      subscription: trialSubscription,
    };

    setStore((prev) =>
      prev
        ? {
            currentUserId: newUser.id,
            users: [...prev.users, newUser],
          }
        : prev
    );
    setActiveTab('dashboard');
    window.history.pushState({ view: 'app', tab: 'dashboard' }, '', '#dashboard');
    return null;
  };

  const handleQuickDemoLogin = async (track: ExamTrack = 'msu') => {
    setEnteringApp(true);
    window.setTimeout(() => setEnteringApp(false), 280);
    const isKpssDemo = track === 'kpss-ortaogretim';
    const targetDemoEmail = isKpssDemo ? KPSS_DEMO_EMAIL : DEMO_EMAIL;
    const existingDemo = store.users.find(
      (u) => u.email.toLowerCase() === targetDemoEmail
    );
    if (existingDemo) {
      setStore((prev) =>
        prev ? { ...prev, currentUserId: existingDemo.id } : prev
      );
      setActiveTab('dashboard');
      window.history.pushState({ view: 'app', tab: 'dashboard' }, '', '#dashboard');
      return;
    }
    const demoHash = await hashPassword(DEMO_PASSWORD_PLAIN);
    const demoUser = isKpssDemo
      ? createKpssDemoMember(demoHash)
      : createDemoMember(demoHash);
    setStore((prev) =>
      prev
        ? {
            currentUserId: demoUser.id,
            users: [demoUser, ...prev.users],
          }
        : prev
    );
    setActiveTab('dashboard');
    window.history.pushState({ view: 'app', tab: 'dashboard' }, '', '#dashboard');
  };

  if (!currentUser) {
    if (authScreen === 'landing' && !isAppMode) {
      return (
        <LandingView
          onStartTrial={(planId, track) => {
            setSelectedTrialPlan(planId ?? 'pro-kombo');
            setSelectedTrack(track ?? 'msu');
            setAuthInitialMode('register');
            setAuthScreen('auth');
            window.history.pushState(
              { view: 'auth', mode: 'register' },
              '',
              '#kayit'
            );
          }}
          onGoToLogin={() => {
            setSelectedTrialPlan(null);
            setAuthInitialMode('login');
            setAuthScreen('auth');
            window.history.pushState(
              { view: 'auth', mode: 'login' },
              '',
              '#giris'
            );
          }}
          onQuickDemoLogin={handleQuickDemoLogin}
        />
      );
    }

    return (
      <AuthView
        key={`${authInitialMode}-${selectedTrack}-${selectedTrialPlan ?? 'none'}`}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onResetPassword={handleResetPassword}
        isCloudAuth={isSupabaseConfigured}
        onQuickDemoLogin={() => handleQuickDemoLogin(selectedTrack)}
        initialMode={authInitialMode}
        initialTrack={selectedTrack}
        selectedTrialPlan={selectedTrialPlan}
        onBackToLanding={
          isAppMode
            ? undefined
            : () => {
                setAuthScreen('landing');
                window.history.pushState({ view: 'landing' }, '', '#tanitim');
              }
        }
      />
    );
  }

  const updateCurrentUser = (updater: (u: UserProfile) => UserProfile) => {
    setStore((prev) => {
      if (!prev) return prev;
      const updatedUsers = prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        const nextUser = updater(u);
        if (!nextUser.isDemo && isSupabaseConfigured) {
          void upsertCloudProfile(nextUser);
        }
        return nextUser;
      });
      return {
        ...prev,
        users: updatedUsers,
      };
    });
  };

  const handleSelectPlan = (
    planId: PlanId,
    billingCycle: BillingCycle,
    pricePaid: number
  ) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    updateCurrentUser((u) => ({
      ...u,
      subscription: {
        planId,
        billingCycle,
        activatedAt: todayStr,
        pricePaid,
      },
    }));
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    if (!currentUser.isDemo && isSupabaseConfigured && supabase) {
      void supabase.auth.signOut();
    }
    setStore((prev) => (prev ? { ...prev, currentUserId: null } : prev));
    setMobileMenuOpen(false);
    window.history.pushState({ view: 'auth' }, '', '#giris');
  };

  // Immediately after signup (before picking a plan), show Membership Pricing Plans
  if (!currentUser.subscription) {
    return (
      <PricingPlansView
        user={currentUser}
        isOnboarding
        onSelectPlan={handleSelectPlan}
        onLogout={handleLogout}
      />
    );
  }

  const activePlan = (
    currentUser.examTrack === 'kpss-ortaogretim'
      ? KPSS_PRICING_PLANS
      : PRICING_PLANS
  ).find((p) => p.id === currentUser.subscription?.planId);

  const isKpssUser = currentUser.examTrack === 'kpss-ortaogretim';
  const allTargets = isKpssUser ? KPSS_TARGETS : MSU_SCHOOLS;
  const targetSchool =
    allTargets.find((s) => s.id === currentUser.targetSchoolId) ??
    allTargets[0];

  const smartAlerts = [
    ...siteAnnouncements.map((a) => ({
      id: a.id,
      severity: a.severity,
      title: `📢 ${a.title}`,
      description: a.description,
    })),
    ...generateSmartAlerts(currentUser, MSU_SCHOOLS),
  ];
  const urgentAlertCount = smartAlerts.filter(
    (a) => a.severity === 'danger' || a.severity === 'warning'
  ).length;

  const examDateMs = new Date(
    `${currentUser.targetExamDate}T09:00:00`
  ).getTime();
  const diffDays = Math.max(
    0,
    Math.ceil((examDateMs - mountNowMs) / (1000 * 60 * 60 * 24))
  );

  const handleToggleTask = (taskId: string) => {
    updateCurrentUser((u) => ({
      ...u,
      tasks: u.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: !t.completed,
              solvedQuestions: !t.completed
                ? Math.max(t.solvedQuestions, t.targetQuestions)
                : t.solvedQuestions,
            }
          : t
      ),
    }));
  };

  const handleUpdateTaskSolved = (taskId: string, solved: number) => {
    updateCurrentUser((u) => ({
      ...u,
      tasks: u.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              solvedQuestions: solved,
              completed: solved >= t.targetQuestions,
            }
          : t
      ),
    }));
  };

  const handleAddTask = (task: Omit<StudyTask, 'id'>) => {
    const id = `tsk-${Date.now()}`;
    updateCurrentUser((u) => ({
      ...u,
      tasks: [...u.tasks, { ...task, id }],
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    updateCurrentUser((u) => ({
      ...u,
      tasks: u.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleUpdateTask = (taskId: string, patch: Partial<StudyTask>) => {
    updateCurrentUser((u) => ({
      ...u,
      tasks: u.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
    }));
  };

  const handleQuickAddDailyLog = (
    subject: SubjectKey,
    count: number,
    minutes: number
  ) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    updateCurrentUser((u) => {
      const existingIdx = u.dailyLogs.findIndex((l) => l.date === todayStr);
      if (existingIdx >= 0) {
        const nextLogs = [...u.dailyLogs];
        const target = nextLogs[existingIdx];
        nextLogs[existingIdx] = {
          ...target,
          studyMinutes: target.studyMinutes + minutes,
          questionsBySubject: {
            ...target.questionsBySubject,
            [subject]: (target.questionsBySubject[subject] ?? 0) + count,
          },
        };
        return { ...u, dailyLogs: nextLogs };
      }
      return {
        ...u,
        dailyLogs: [
          ...u.dailyLogs,
          {
            date: todayStr,
            studyMinutes: minutes,
            questionsBySubject: { [subject]: count },
          },
        ],
      };
    });
  };

  const handleSyncPracticeSolved = (
    breakdown: Partial<Record<SubjectKey, number>>,
    minutes: number
  ) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    updateCurrentUser((u) => {
      const existingIdx = u.dailyLogs.findIndex((l) => l.date === todayStr);
      if (existingIdx >= 0) {
        const nextLogs = [...u.dailyLogs];
        const target = nextLogs[existingIdx];
        const merged = { ...target.questionsBySubject };
        for (const [k, v] of Object.entries(breakdown)) {
          const sk = k as SubjectKey;
          merged[sk] = (merged[sk] ?? 0) + (v ?? 0);
        }
        nextLogs[existingIdx] = {
          ...target,
          studyMinutes: target.studyMinutes + minutes,
          questionsBySubject: merged,
        };
        return { ...u, dailyLogs: nextLogs };
      }
      return {
        ...u,
        dailyLogs: [
          ...u.dailyLogs,
          {
            date: todayStr,
            studyMinutes: minutes,
            questionsBySubject: breakdown,
          },
        ],
      };
    });
  };

  const handleAddNote = (text: string, tag: PersonalNote['tag']) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    updateCurrentUser((u) => ({
      ...u,
      personalNotes: [
        {
          id: `pn-${Date.now()}`,
          date: todayStr,
          tag,
          text,
        },
        ...u.personalNotes,
      ],
    }));
  };

  const handleAddExam = (exam: Omit<MockExam, 'id'>) => {
    updateCurrentUser((u) => {
      const isTrialOnly =
        !u.isDemo && (!u.subscription || u.subscription.pricePaid === 0);
      if (isTrialOnly && u.exams.length >= systemSettings.trialMaxExams) {
        return u;
      }
      return {
        ...u,
        exams: [...u.exams, { ...exam, id: `ex-${Date.now()}` }],
      };
    });
  };

  const handleDeleteExam = (examId: string) => {
    updateCurrentUser((u) => ({
      ...u,
      exams: u.exams.filter((e) => e.id !== examId),
    }));
  };

  const handleSetTargetSchool = (schoolId: string) => {
    updateCurrentUser((u) => ({
      ...u,
      targetSchoolId: schoolId,
    }));
  };

  const handleChangeGender = (gender: Gender) => {
    updateCurrentUser((u) => ({
      ...u,
      gender,
    }));
  };

  const handleUpdateTopic = (
    topicId: string,
    patch: Partial<Pick<TopicProgress, 'status' | 'solvedCount' | 'confidence'>>
  ) => {
    updateCurrentUser((u) => ({
      ...u,
      topics: u.topics.map((t) =>
        t.id === topicId ? { ...t, ...patch } : t
      ),
    }));
  };

  const handleAddFytRecord = (record: Omit<FytRecord, 'id'>) => {
    updateCurrentUser((u) => ({
      ...u,
      fytRecords: [...u.fytRecords, { ...record, id: `fyt-${Date.now()}` }],
    }));
  };

  const handleToggleChecklist = (itemId: string) => {
    updateCurrentUser((u) => ({
      ...u,
      interviewChecklist: {
        ...u.interviewChecklist,
        [itemId]: !u.interviewChecklist[itemId],
      },
    }));
  };

  const handleUpdateProfile = (patch: {
    fullName: string;
    city: string;
    gender: Gender;
    targetSchoolId: string;
    targetExamDate: string;
    weeklyQuestionGoal: number;
  }) => {
    updateCurrentUser((u) => ({
      ...u,
      ...patch,
      avatarInitials: getInitials(patch.fullName),
    }));
  };

  const handleChangePassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<string | null> => {
    const currHash = await hashPassword(currentPassword);
    if (currHash !== currentUser.passwordHash) {
      return 'Mevcut şifreniz doğrulanamadı.';
    }
    const nextHash = await hashPassword(newPassword);
    updateCurrentUser((u) => ({
      ...u,
      passwordHash: nextHash,
    }));
    return null;
  };

  const handleResetProgress = () => {
    if (currentUser.isDemo) {
      const freshDemo = createDemoMember(currentUser.passwordHash);
      updateCurrentUser(() => freshDemo);
    } else {
      updateCurrentUser((u) => ({
        ...u,
        exams: [],
        tasks: [],
        topics: buildTopics(),
        dailyLogs: [],
        fytRecords: [],
        interviewChecklist: {},
        personalNotes: [],
      }));
    }
    setActiveTab('dashboard');
  };

  const handleDeleteAccount = () => {
    if (!currentUser.isDemo && isSupabaseConfigured && supabase) {
      void deleteCloudProfile(currentUser.id).then(() => supabase?.auth.signOut());
    }
    setStore((prev) => {
      if (!prev) return prev;
      return {
        currentUserId: null,
        users: prev.users.filter((u) => u.id !== currentUser.id),
      };
    });
    window.history.pushState({ view: 'auth' }, '', '#giris');
  };

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = currentUser.isAdmin
    ? [
        {
          id: 'admin',
          label: 'Yönetim Paneli',
          icon: ShieldCheck,
          badge:
            supportRequests.filter((r) => r.status !== 'cozuldu').length > 0
              ? supportRequests.filter((r) => r.status !== 'cozuldu').length
              : undefined,
        },
      ]
    : [
        {
          id: 'dashboard',
          label: 'Genel Bakış',
          icon: LayoutDashboard,
          badge: urgentAlertCount > 0 ? urgentAlertCount : undefined,
        },
        { id: 'exams', label: 'Deneme & Puan', icon: TrendingUp },
        {
          id: 'targets',
          label: isKpssUser ? 'Hedef Kadrolar (P94)' : 'Hedef Okullar',
          icon: Compass,
        },
        { id: 'schedule', label: 'Haftalık Program', icon: CalendarDays },
        { id: 'topics', label: 'Konu Takibi', icon: BookOpenCheck },
        ...(isKpssUser
          ? []
          : [{ id: 'fyt' as NavTab, label: 'FYT & Mülakat', icon: Dumbbell }]),
        { id: 'practice', label: 'Soru Çöz', icon: PenTool },
        { id: 'pricing', label: 'Üyelik Planları', icon: Crown },
        { id: 'profile', label: 'Hesabım', icon: UserCog },
      ];

  const selectTab = (tab: NavTab) => {
    if (tab !== activeTab) {
      window.history.pushState({ view: 'app', tab }, '', `#${tab}`);
      setTabLoading(true);
      window.setTimeout(() => setTabLoading(false), 200);
    }
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const accentBg = 'bg-[#1C1B1A]';
  const accentText = isKpssUser ? 'text-emerald-700' : 'text-blue-700';

  if (enteringApp) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] lg:flex animate-pulse">
        <aside className="hidden w-68 border-r border-stone-200 bg-white p-5 lg:block">
          <div className="h-8 w-32 rounded-lg bg-stone-200" />
          <div className="mt-6 h-14 w-full rounded-xl bg-stone-100" />
          <div className="mt-6 space-y-2.5">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-9 w-full rounded-xl bg-stone-100" />
            ))}
          </div>
        </aside>
        <div className="flex-1">
          <div className="h-16 border-b border-stone-200 bg-white px-6" />
          <div className="mx-auto max-w-7xl space-y-6 p-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-28 rounded-2xl border border-stone-200 bg-white" />
              ))}
            </div>
            <div className="h-72 rounded-2xl border border-stone-200 bg-white" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#1C1B1A] lg:flex">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-68 flex-col justify-between border-r border-slate-200 bg-white text-slate-900 transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand */}
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5">
            <div className="flex items-center gap-2.5">
              <BrandLogo isKpss={isKpssUser} size={36} className="shrink-0" />
              <div>
                <div className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                  kademeNET
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {currentUser.isAdmin
                    ? 'Yönetici Kontrol Merkezi'
                    : isKpssUser
                      ? 'KPSS Ortaöğretim (P94)'
                      : 'MSÜ & 2. Aşama Paneli'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:text-slate-700 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Active Member Card */}
          <button
            type="button"
            onClick={() => selectTab(currentUser.isAdmin ? 'admin' : 'profile')}
            className="mx-4 mt-4 flex w-[calc(100%-2rem)] items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 text-left transition hover:bg-slate-100/80"
          >
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accentBg} font-mono text-xs font-bold text-white shadow-xs`}>
              {currentUser.avatarInitials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-bold text-slate-900">
                {currentUser.fullName}
              </div>
              {currentUser.isAdmin ? (
                <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                  <ShieldCheck className="h-2.5 w-2.5" />
                  Süper Admin
                </div>
              ) : (
                <>
                  <div className="truncate text-[11px] text-slate-500">
                    {targetSchool.shortName} •{' '}
                    {currentUser.gender === 'Erkek' ? 'Erkek' : 'Kadın'}
                  </div>
                  {activePlan && (
                    <div className={`mt-1 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold shadow-2xs ${accentText}`}>
                      <Crown className="h-2.5 w-2.5" />
                      {activePlan.name}
                    </div>
                  )}
                </>
              )}
            </div>
          </button>

          {/* Nav Links */}
          <nav className="mt-4 space-y-1 px-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? `${accentBg} text-white shadow-xs`
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        active
                          ? 'bg-white text-slate-900'
                          : 'bg-rose-500 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="space-y-3 border-t border-slate-100 p-4">
          {currentUser.isAdmin ? (
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3 text-[11px] text-slate-600">
              <div className="flex items-center justify-between font-bold text-blue-700">
                <span>Sistem Durumu</span>
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>Kayıt Alımı</span>
                <span className={systemSettings.registrationsOpen ? 'text-emerald-700' : 'text-rose-600'}>
                  {systemSettings.registrationsOpen ? 'Açık' : 'Kapalı'}
                </span>
              </div>
              <div className="mt-1 text-[10px] text-slate-500">
                {coupons.filter((c) => c.active).length} aktif kupon • {supportRequests.filter((r) => r.status !== 'cozuldu').length} açık talep
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3 text-[11px] text-slate-600">
              <div className={`flex items-center justify-between font-bold ${accentText}`}>
                <span>{isKpssUser ? 'KPSS Sınav Sayacı' : 'MSÜ Sınav Sayacı'}</span>
                <GraduationCap className="h-4 w-4" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold tabular-nums text-slate-900">
                <CountUp end={diffDays} durationMs={750} suffix=" Gün Kaldı" />
              </div>
              <div className="text-[10px] text-slate-500">
                Hedef Tarih: {currentUser.targetExamDate}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-[11px] font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-extrabold text-slate-900">
                {navItems.find((n) => n.id === activeTab)?.label ?? 'Yönetim Paneli'}
              </h1>
              {currentUser.isAdmin ? (
                <p className="hidden text-[11px] text-slate-500 sm:block">
                  Yönetici oturumu • Üyeler, kuponlar, talepler ve sistem ayarları
                </p>
              ) : (
                <p className="hidden text-[11px] text-slate-500 sm:block">
                  {currentUser.fullName} ({currentUser.city}) • Hedef:{' '}
                  <button
                    type="button"
                    onClick={() => selectTab('targets')}
                    className="font-semibold text-slate-800 hover:underline"
                  >
                    {targetSchool.name}
                  </button>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!currentUser.isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => selectTab('pricing')}
                  className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold ${accentText} transition hover:bg-slate-100`}
                >
                  <Crown className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">
                    {activePlan?.name ?? 'Plan Seç'}
                  </span>
                  <span className="md:hidden">Plan</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectTab('profile')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                  title="Aboneliğe Özel Temalar"
                >
                  <Palette className={`h-4 w-4 ${accentText}`} />
                  <span className="hidden lg:inline">
                    {activeTheme === 'classic'
                      ? 'Tema'
                      : `Tema: ${APP_THEMES.find((t) => t.id === activeTheme)?.name ?? 'Tema'}`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setAlertsDrawerOpen(true)}
                  className="relative inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                >
                  <Bell className={`h-4 w-4 ${accentText}`} />
                  <span className="hidden sm:inline">Duyurular</span>
                  {urgentAlertCount > 0 && (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[10px] font-bold text-white">
                      {urgentAlertCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setReportModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                >
                  <FileBarChart2 className={`h-4 w-4 ${accentText}`} />
                  <span className="hidden sm:inline">Gelişim Raporum</span>
                  <span className="sm:hidden">Rapor</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectTab('profile')}
                  className={`inline-flex items-center gap-1.5 rounded-xl ${accentBg} px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-95`}
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded bg-white font-mono text-[9px] font-extrabold text-slate-900">
                    {currentUser.avatarInitials}
                  </span>
                  <span className="hidden sm:inline">Hesabım</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* Active View Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {!currentUser.isDemo &&
            (!currentUser.subscription ||
              currentUser.subscription.pricePaid === 0) && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-lg ${accentBg} px-2.5 py-1 font-mono text-[11px] font-bold text-white`}>
                    Ücretsiz Deneme Sürümü
                  </span>
                  <span>
                    Günlük <strong>60 soru</strong>, yalnızca <strong>Deneme 1</strong> ve en fazla <strong>2 deneme kaydı</strong> açıktır. Tüm denemeler ve konu testleri için pakete geç.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => selectTab('pricing')}
                  className={`rounded-xl ${accentBg} px-3.5 py-1.5 font-bold text-white hover:opacity-90`}
                >
                  Paketleri İncele →
                </button>
              </div>
            )}
          {tabLoading ? (
            <div className="space-y-5 animate-pulse">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-28 rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="h-3 w-24 rounded bg-slate-200" />
                    <div className="mt-4 h-7 w-20 rounded bg-slate-200" />
                  </div>
                ))}
              </div>
              <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6">
                <div className="h-4 w-48 rounded bg-slate-200" />
                <div className="mt-4 space-y-3">
                  <div className="h-3 w-full rounded bg-slate-100" />
                  <div className="h-3 w-5/6 rounded bg-slate-100" />
                  <div className="h-3 w-4/6 rounded bg-slate-100" />
                </div>
              </div>
            </div>
          ) : (
          <div key={activeTab} className="animate-page-enter">
          {activeTab === 'dashboard' && (
            <DashboardView
              user={currentUser}
              schools={allTargets}
              onNavigate={selectTab}
              onToggleTask={handleToggleTask}
              onQuickAddDailyLog={handleQuickAddDailyLog}
              onAddNote={handleAddNote}
            />
          )}

          {activeTab === 'exams' && (
            <ExamsView
              user={currentUser}
              schools={allTargets}
              onAddExam={handleAddExam}
              onDeleteExam={handleDeleteExam}
            />
          )}

          {activeTab === 'targets' && (
            <TargetsView
              user={currentUser}
              schools={allTargets}
              onSetTargetSchool={handleSetTargetSchool}
              onChangeGender={handleChangeGender}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleView
              user={currentUser}
              onToggleTask={handleToggleTask}
              onUpdateTaskSolved={handleUpdateTaskSolved}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === 'topics' && (
            <TopicsView
              user={currentUser}
              onUpdateTopic={handleUpdateTopic}
            />
          )}

          {activeTab === 'fyt' && !isKpssUser && (
            <div className="space-y-4">
              {activePlan?.id !== 'pro-kombo' && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DFDBD2] bg-[#F2EDE2] px-5 py-3.5 text-xs text-[#121417]">
                  <div>
                    <strong className="font-bold">Pro Paket Önizlemesi:</strong>{' '}
                    FYT Parkur Hesaplayıcı ve Sözlü Mülakat Modülü tam kapsamlı olarak{' '}
                    <strong>MSÜ Tam Hazırlık Pro</strong> paketine dahildir.
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab('pricing')}
                    className="rounded-md bg-[#14284B] px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F4] hover:opacity-90"
                  >
                    Pro Pakete Geç
                  </button>
                </div>
              )}
              <FytInterviewView
                user={currentUser}
                onAddFytRecord={handleAddFytRecord}
                onToggleChecklist={handleToggleChecklist}
              />
            </div>
          )}

          {activeTab === 'practice' && (
            <PracticeView
              user={currentUser}
              onNavigate={selectTab}
              onSyncSolvedQuestions={handleSyncPracticeSolved}
            />
          )}

          {activeTab === 'pricing' && (
            <PricingPlansView
              user={currentUser}
              isOnboarding={false}
              onSelectPlan={handleSelectPlan}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              user={currentUser}
              onUpdateProfile={handleUpdateProfile}
              onChangePassword={handleChangePassword}
              onOpenPricing={() => selectTab('pricing')}
              onResetProgress={handleResetProgress}
              onLogout={handleLogout}
              onDeleteAccount={handleDeleteAccount}
              activeTheme={activeTheme}
              onSelectTheme={(themeId) => {
                setActiveTheme(themeId);
                saveUserTheme(currentUser.id, themeId);
                document.documentElement.setAttribute('data-theme', themeId);
              }}
              onSubmitSupportRequest={({ subject, message }) => {
                const next = submitSupportRequest({
                  userName: currentUser.fullName,
                  userEmail: currentUser.email,
                  subject,
                  message,
                });
                setSupportRequests(next);
                if (isSupabaseConfigured && next[0]) {
                  void insertCloudSupportRequest({
                    ...next[0],
                    userId: currentUser.id,
                  });
                }
              }}
            />
          )}

          {activeTab === 'admin' && currentUser.isAdmin && (
            <AdminView
              users={store.users}
              coupons={coupons}
              requests={supportRequests}
              announcements={siteAnnouncements}
              systemSettings={systemSettings}
              onAdminUpdateUserPlan={(userId, planId, billingCycle, pricePaid) => {
                setStore((prev) => {
                  if (!prev) return prev;
                  return {
                    ...prev,
                    users: prev.users.map((u) =>
                      u.id === userId
                        ? {
                            ...u,
                            subscription: {
                              planId,
                              billingCycle,
                              activatedAt: new Date().toISOString().slice(0, 10),
                              pricePaid,
                            },
                          }
                        : u
                    ),
                  };
                });
              }}
              onAdminAddUser={async (input) => {
                const email = input.email.trim().toLowerCase();
                if (!email || !input.fullName.trim()) {
                  return 'Ad Soyad ve E-posta zorunludur.';
                }
                if (store.users.some((u) => u.email.toLowerCase() === email)) {
                  return 'Bu e-posta adresi ile zaten kayıtlı bir kullanıcı var.';
                }
                const pwHash = await hashPassword(input.password);
                const pricePaid =
                  input.planChoice === 'trial'
                    ? 0
                    : input.billingCycle === 'seasonal'
                      ? input.planChoice === 'pro-kombo'
                        ? 4308
                        : input.planChoice === 'harp-plus'
                          ? 2868
                          : 1428
                      : input.planChoice === 'pro-kombo'
                        ? 449
                        : input.planChoice === 'harp-plus'
                          ? 299
                          : 149;
                const newUser: UserProfile = {
                  ...buildNewUserProfile({
                    examTrack: input.examTrack,
                    fullName: input.fullName,
                    email,
                    passwordHash: pwHash,
                    city: input.city,
                    gender: input.gender,
                    targetSchoolId:
                      input.examTrack === 'kpss-ortaogretim'
                        ? KPSS_TARGETS[0].id
                        : MSU_SCHOOLS[0].id,
                    includeStarterSchedule: true,
                  }),
                  subscription: {
                    planId: input.planChoice === 'trial' ? 'starter' : input.planChoice,
                    billingCycle: input.billingCycle,
                    activatedAt: new Date().toISOString().slice(0, 10),
                    pricePaid,
                  },
                };
                setStore((prev) =>
                  prev ? { ...prev, users: [...prev.users, newUser] } : prev
                );
                if (isSupabaseConfigured) {
                  void upsertCloudProfile(newUser);
                }
                return null;
              }}
              onAdminDeleteUser={(userId) => {
                if (isSupabaseConfigured) {
                  void deleteCloudProfile(userId);
                }
                setStore((prev) => {
                  if (!prev) return prev;
                  return {
                    ...prev,
                    users: prev.users.filter((u) => u.id !== userId),
                  };
                });
              }}
              onUpdateCoupons={(next) => {
                saveCoupons(next);
                setCoupons(next);
                if (isSupabaseConfigured) {
                  void upsertCloudAdminConfig('coupons', next);
                }
              }}
              onUpdateRequests={(next) => {
                if (isSupabaseConfigured) {
                  for (const oldItem of supportRequests) {
                    const updated = next.find((n) => n.id === oldItem.id);
                    if (!updated) {
                      void syncCloudSupportRequestAction('delete', oldItem.id);
                    } else if (updated.status !== oldItem.status) {
                      void syncCloudSupportRequestAction('update', oldItem.id, updated.status);
                    }
                  }
                }
                saveSupportRequests(next);
                setSupportRequests(next);
              }}
              onUpdateAnnouncements={(next) => {
                saveSiteAnnouncements(next);
                setSiteAnnouncements(next);
                if (isSupabaseConfigured) {
                  void upsertCloudAdminConfig('announcements', next);
                }
              }}
              onUpdateSystemSettings={(next) => {
                saveSystemSettings(next);
                setSystemSettings(next);
                if (isSupabaseConfigured) {
                  void upsertCloudAdminConfig('system_settings', next);
                }
              }}
            />
          )}
          </div>
          )}
        </main>
      </div>

      {/* Right Slide-Over Drawer for Duyurular & Akıllı Uyarılar */}
      {alertsDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={() => setAlertsDrawerOpen(false)}
          />
          <aside className="animate-drawer-slide relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Duyurular &amp; Akıllı Uyarılar
                </h2>
                <p className="text-[11px] text-slate-500">
                  kademeNET kişisel analiz bildirimleri
                </p>
              </div>
              <button
                type="button"
                aria-label="Duyuruları kapat"
                onClick={() => setAlertsDrawerOpen(false)}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {smartAlerts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  Şimdilik yeni bir uyarı yok. Tempon stabil ilerliyor!
                </div>
              ) : (
                smartAlerts.map((al, idx) => (
                  <div
                    key={al.id}
                    className="animate-stagger-card rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                    style={{ animationDelay: `${idx * 60}ms` }}
                  >
                    <div className="font-bold text-slate-900">{al.title}</div>
                    <p className="mt-1 leading-relaxed text-slate-600">{al.description}</p>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}

      {reportModalOpen && (
        <ProgressReportModal
          user={currentUser}
          schools={MSU_SCHOOLS}
          onClose={() => setReportModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
