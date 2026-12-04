import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Crown,
  Database,
  Download,
  Megaphone,
  MessageSquare,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Tag,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { BillingCycle, ExamTrack, Gender, PlanId, UserProfile } from '../types';
import {
  type CouponItem,
  type SiteAnnouncement,
  type SupportRequestItem,
  type SupportStatus,
  type SystemSettings,
} from '../utils/adminStore';
import { CountUp } from './CountUp';

interface AdminViewProps {
  users: UserProfile[];
  coupons: CouponItem[];
  requests: SupportRequestItem[];
  announcements: SiteAnnouncement[];
  systemSettings: SystemSettings;
  onAdminUpdateUserPlan: (
    userId: string,
    planId: PlanId,
    billingCycle: BillingCycle,
    pricePaid: number
  ) => void;
  onAdminAddUser: (input: {
    fullName: string;
    email: string;
    password: string;
    examTrack: ExamTrack;
    city: string;
    gender: Gender;
    planChoice: 'trial' | PlanId;
    billingCycle: BillingCycle;
  }) => Promise<string | null>;
  onAdminDeleteUser: (userId: string) => void;
  onUpdateCoupons: (next: CouponItem[]) => void;
  onUpdateRequests: (next: SupportRequestItem[]) => void;
  onUpdateAnnouncements: (next: SiteAnnouncement[]) => void;
  onUpdateSystemSettings: (next: SystemSettings) => void;
}

type AdminTab = 'overview' | 'users' | 'coupons' | 'inbox' | 'system';

export const AdminView: React.FC<AdminViewProps> = ({
  users,
  coupons,
  requests,
  announcements,
  systemSettings,
  onAdminUpdateUserPlan,
  onAdminAddUser,
  onAdminDeleteUser,
  onUpdateCoupons,
  onUpdateRequests,
  onUpdateAnnouncements,
  onUpdateSystemSettings,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [userSearch, setUserSearch] = useState('');
  const [trackFilter, setTrackFilter] = useState<'all' | 'msu' | 'kpss-ortaogretim'>('all');
  const [showAddUser, setShowAddUser] = useState(false);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);
  const [newUserForm, setNewUserForm] = useState({
    fullName: '',
    email: '',
    password: '',
    examTrack: 'msu' as ExamTrack,
    city: 'Ankara',
    gender: 'Erkek' as Gender,
    planChoice: 'pro-kombo' as 'trial' | PlanId,
    billingCycle: 'monthly' as BillingCycle,
  });
  const [addUserError, setAddUserError] = useState('');

  // Coupon form state
  const [couponCode, setCouponCode] = useState('');
  const [couponPercent, setCouponPercent] = useState(20);
  const [notice, setNotice] = useState('');

  // Announcement form state
  const [annTitle, setAnnTitle] = useState('');
  const [annDesc, setAnnDesc] = useState('');
  const [annSeverity, setAnnSeverity] = useState<'info' | 'success' | 'warning'>('info');

  // Live Supabase question count
  const [cloudQuestionCount, setCloudQuestionCount] = useState<number | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase
      .from('questions')
      .select('*', { count: 'exact', head: true })
      .then(({ count }) => {
        if (typeof count === 'number') setCloudQuestionCount(count);
      });
  }, []);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2800);
  };

  const regularUsers = users.filter((u) => !u.isAdmin);
  const paidUsers = regularUsers.filter(
    (u) => !u.isDemo && u.subscription && u.subscription.pricePaid > 0
  );
  const totalRevenue = paidUsers.reduce(
    (sum, u) => sum + (u.subscription?.pricePaid ?? 0),
    0
  );
  const openRequestsCount = requests.filter((r) => r.status !== 'cozuldu').length;

  const msuCount = regularUsers.filter((u) => u.examTrack !== 'kpss-ortaogretim').length;
  const kpssCount = regularUsers.filter((u) => u.examTrack === 'kpss-ortaogretim').length;
  const starterCount = regularUsers.filter((u) => u.subscription?.planId === 'starter' && (u.subscription?.pricePaid ?? 0) > 0).length;
  const standardCount = regularUsers.filter((u) => u.subscription?.planId === 'harp-plus' && (u.subscription?.pricePaid ?? 0) > 0).length;
  const proCount = regularUsers.filter((u) => u.subscription?.planId === 'pro-kombo' && (u.subscription?.pricePaid ?? 0) > 0).length;
  const freeTrialCount = Math.max(0, regularUsers.length - starterCount - standardCount - proCount);

  const filteredUsers = regularUsers.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.city.toLowerCase().includes(q);
    const matchesTrack =
      trackFilter === 'all' ||
      (trackFilter === 'kpss-ortaogretim'
        ? u.examTrack === 'kpss-ortaogretim'
        : u.examTrack !== 'kpss-ortaogretim');
    return matchesQuery && matchesTrack;
  });

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = couponCode.trim().toUpperCase().replace(/\s+/g, '');
    if (!cleaned) return;
    if (coupons.some((c) => c.code === cleaned)) {
      flashNotice(`${cleaned} kodu zaten mevcut.`);
      return;
    }
    const next: CouponItem[] = [
      {
        id: `cpn-${Date.now()}`,
        code: cleaned,
        discountPercent: Math.min(80, Math.max(5, couponPercent)),
        active: true,
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...coupons,
    ];
    onUpdateCoupons(next);
    setCouponCode('');
    flashNotice(`${cleaned} (%${couponPercent}) kuponu eklendi.`);
  };

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annDesc.trim()) return;
    const next: SiteAnnouncement[] = [
      {
        id: `ann-${Date.now()}`,
        title: annTitle.trim(),
        description: annDesc.trim(),
        severity: annSeverity,
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...announcements,
    ];
    onUpdateAnnouncements(next);
    setAnnTitle('');
    setAnnDesc('');
    flashNotice('Yeni duyuru tüm kullanıcıların bildirim çekmecesine yayınlandı.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                kademeNET Yönetici Paneli
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Kod yazmadan üyelikleri, indirim kuponlarını, kullanıcı taleplerini ve site içi duyuruları yönet.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
            {(
              [
                ['overview', 'İstatistikler', BarChart3],
                ['users', `Üyeler (${regularUsers.length})`, Users],
                ['coupons', `Kuponlar (${coupons.length})`, Tag],
                ['inbox', `Talepler & Duyuru (${openRequestsCount})`, MessageSquare],
                ['system', 'Sistem & Yedek', Settings],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                  tab === key
                    ? 'bg-[#1C1B1A] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {notice && (
        <div className="animate-subtle-pop flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {notice}
        </div>
      )}

      {/* TAB 1: OVERVIEW & STATS */}
      {tab === 'overview' && (
        <div key="overview" className="animate-page-enter space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div
              className="animate-stagger-card rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              style={{ animationDelay: '0ms' }}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Toplam Üye</span>
                <Users className="h-4 w-4 text-blue-600" />
              </div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-slate-900">
                <CountUp end={regularUsers.length} durationMs={700} />
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {msuCount} MSÜ • {kpssCount} KPSS P94
              </div>
            </div>

            <div
              className="animate-stagger-card rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              style={{ animationDelay: '70ms' }}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Ücretli Üye</span>
                <Crown className="h-4 w-4 text-amber-500" />
              </div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-slate-900">
                <CountUp end={paidUsers.length} durationMs={700} />
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {freeTrialCount} ücretsiz deneme / demo
              </div>
            </div>

            <div
              className="animate-stagger-card rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              style={{ animationDelay: '140ms' }}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Toplam Tahsilat</span>
                <Tag className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-slate-900">
                <CountUp end={totalRevenue} durationMs={850} suffix=" ₺" />
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {coupons.filter((c) => c.active).length} aktif indirim kuponu
              </div>
            </div>

            <div
              className="animate-stagger-card rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              style={{ animationDelay: '210ms' }}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Bulut Soru Havuzu</span>
                <Database className="h-4 w-4 text-blue-600" />
              </div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-slate-900">
                {cloudQuestionCount !== null ? (
                  <CountUp end={cloudQuestionCount} durationMs={900} />
                ) : (
                  '58.400'
                )}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {cloudQuestionCount !== null
                  ? 'Supabase canlı soru kaydı'
                  : 'Yerel soru motoru kapasitesi'}
              </div>
            </div>
          </div>

          {/* Paket & Kulvar Dağılımı */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Paket Dağılımı
              </h3>
              <div className="mt-4 space-y-3 text-xs">
                {[
                  { label: 'Ücretsiz Deneme / Demo', count: freeTrialCount, color: 'bg-slate-400' },
                  { label: 'Başlangıç (149 ₺)', count: starterCount, color: 'bg-blue-500' },
                  { label: 'Standart (299 ₺)', count: standardCount, color: 'bg-emerald-500' },
                  { label: 'Tam Hazırlık Pro (449 ₺)', count: proCount, color: 'bg-[#1C1B1A]' },
                ].map((row) => {
                  const pct = regularUsers.length
                    ? Math.round((row.count / regularUsers.length) * 100)
                    : 0;
                  return (
                    <div key={row.label}>
                      <div className="mb-1 flex justify-between font-semibold text-slate-700">
                        <span>{row.label}</span>
                        <span className="font-mono">
                          {row.count} üye (%{pct})
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`animate-bar-fill h-full rounded-full ${row.color}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Son Gelen Kullanıcı Talepleri
              </h3>
              <div className="mt-3 space-y-2.5">
                {requests.slice(0, 3).map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{req.subject}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          req.status === 'cozuldu'
                            ? 'bg-emerald-100 text-emerald-700'
                            : req.status === 'inceleniyor'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-slate-600">{req.message}</p>
                    <div className="mt-1 text-[10px] text-slate-400">
                      {req.userName} • {req.createdAt}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USERS MANAGEMENT */}
      {tab === 'users' && (
        <div key="users" className="animate-page-enter rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Ad, e-posta veya şehir ara..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-slate-900"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
              {(
                [
                  ['all', 'Tümü'],
                  ['msu', 'MSÜ'],
                  ['kpss-ortaogretim', 'KPSS P94'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTrackFilter(k)}
                  className={`rounded-lg px-3 py-1.5 ${
                    trackFilter === k
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {lbl}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setShowAddUser((v) => !v);
                  setAddUserError('');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C1B1A] px-3 py-1.5 text-white hover:bg-black"
              >
                <UserPlus className="h-3.5 w-3.5" />
                {showAddUser ? 'Formu Kapat' : 'Yeni Kullanıcı Ekle'}
              </button>
            </div>
          </div>

          {showAddUser && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAddUserError('');
                const err = await onAdminAddUser(newUserForm);
                if (err) {
                  setAddUserError(err);
                  return;
                }
                flashNotice(`${newUserForm.fullName} sisteme eklendi.`);
                setNewUserForm({
                  fullName: '',
                  email: '',
                  password: '',
                  examTrack: 'msu',
                  city: 'Ankara',
                  gender: 'Erkek',
                  planChoice: 'pro-kombo',
                  billingCycle: 'monthly',
                });
                setShowAddUser(false);
              }}
              className="animate-subtle-pop rounded-xl border border-slate-300 bg-slate-50/80 p-4 text-xs space-y-3"
            >
              <div className="font-display text-sm font-bold text-slate-900">
                Yeni Kullanıcı Oluştur
              </div>
              {addUserError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 font-semibold text-rose-700">
                  {addUserError}
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  type="text"
                  required
                  value={newUserForm.fullName}
                  onChange={(e) => setNewUserForm({ ...newUserForm, fullName: e.target.value })}
                  placeholder="Ad Soyad"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-slate-900"
                />
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  placeholder="E-posta adresi"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-slate-900"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  placeholder="Şifre (en az 6 karakter)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-slate-900"
                />
                <input
                  type="text"
                  value={newUserForm.city}
                  onChange={(e) => setNewUserForm({ ...newUserForm, city: e.target.value })}
                  placeholder="Şehir"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-slate-900"
                />
                <select
                  value={newUserForm.examTrack}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, examTrack: e.target.value as ExamTrack })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold"
                >
                  <option value="msu">MSÜ Kulvarı</option>
                  <option value="kpss-ortaogretim">KPSS Ortaöğretim (P94)</option>
                </select>
                <select
                  value={newUserForm.gender}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, gender: e.target.value as Gender })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold"
                >
                  <option value="Erkek">Erkek</option>
                  <option value="Kadin">Kadın</option>
                </select>
                <select
                  value={newUserForm.planChoice}
                  onChange={(e) =>
                    setNewUserForm({
                      ...newUserForm,
                      planChoice: e.target.value as 'trial' | PlanId,
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold"
                >
                  <option value="trial">Ücretsiz Deneme (0 ₺)</option>
                  <option value="starter">Başlangıç</option>
                  <option value="harp-plus">Standart</option>
                  <option value="pro-kombo">Tam Hazırlık Pro</option>
                </select>
                <select
                  value={newUserForm.billingCycle}
                  onChange={(e) =>
                    setNewUserForm({
                      ...newUserForm,
                      billingCycle: e.target.value as BillingCycle,
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold"
                >
                  <option value="monthly">Aylık</option>
                  <option value="seasonal">Yıllık</option>
                </select>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Kullanıcıyı Kaydet
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {filteredUsers.map((u) => {
              const planLabel = u.isDemo
                ? 'Demo Hesap'
                : !u.subscription || u.subscription.pricePaid === 0
                  ? 'Ücretsiz Deneme'
                  : u.subscription.planId === 'pro-kombo'
                    ? 'Tam Hazırlık Pro'
                    : u.subscription.planId === 'harp-plus'
                      ? 'Standart'
                      : 'Başlangıç';

              return (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{u.fullName}</span>
                      <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {u.examTrack === 'kpss-ortaogretim' ? 'KPSS P94' : 'MSÜ'}
                      </span>
                      <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                        {planLabel}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      {u.email} • {u.city} • {u.exams.length} deneme kaydı
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!u.isDemo && (
                      <>
                        <select
                          aria-label={`${u.fullName} paket seçimi`}
                          value={
                            !u.subscription || u.subscription.pricePaid === 0
                              ? 'trial'
                              : u.subscription.planId
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            const cycle = u.subscription?.billingCycle ?? 'monthly';
                            if (val === 'trial') {
                              onAdminUpdateUserPlan(u.id, 'starter', 'monthly', 0);
                              flashNotice(`${u.fullName} ücretsiz denemeye çekildi.`);
                            } else {
                              const pid = val as PlanId;
                              const price =
                                cycle === 'seasonal'
                                  ? pid === 'pro-kombo'
                                    ? 4308
                                    : pid === 'harp-plus'
                                      ? 2868
                                      : 1428
                                  : pid === 'pro-kombo'
                                    ? 449
                                    : pid === 'harp-plus'
                                      ? 299
                                      : 149;
                              onAdminUpdateUserPlan(u.id, pid, cycle, price);
                              flashNotice(`${u.fullName} paketi güncellendi.`);
                            }
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                        >
                          <option value="trial">Ücretsiz Deneme (0 ₺)</option>
                          <option value="starter">Başlangıç</option>
                          <option value="harp-plus">Standart</option>
                          <option value="pro-kombo">Tam Hazırlık Pro</option>
                        </select>

                        {u.subscription && u.subscription.pricePaid > 0 && (
                          <select
                            aria-label={`${u.fullName} dönem seçimi`}
                            value={u.subscription.billingCycle}
                            onChange={(e) => {
                              const cycle = e.target.value as BillingCycle;
                              const pid = u.subscription!.planId;
                              const price =
                                cycle === 'seasonal'
                                  ? pid === 'pro-kombo'
                                    ? 4308
                                    : pid === 'harp-plus'
                                      ? 2868
                                      : 1428
                                  : pid === 'pro-kombo'
                                    ? 449
                                    : pid === 'harp-plus'
                                      ? 299
                                      : 149;
                              onAdminUpdateUserPlan(u.id, pid, cycle, price);
                              flashNotice(`${u.fullName} dönemi güncellendi.`);
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700"
                          >
                            <option value="monthly">Aylık</option>
                            <option value="seasonal">Yıllık</option>
                          </select>
                        )}

                        {confirmDeleteUserId === u.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onAdminDeleteUser(u.id);
                                setConfirmDeleteUserId(null);
                                flashNotice(`${u.fullName} üyeliği silindi.`);
                              }}
                              className="rounded-lg bg-rose-600 px-2.5 py-1.5 font-bold text-white hover:bg-rose-700"
                            >
                              Onayla
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUserId(null)}
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-semibold text-slate-600"
                            >
                              İptal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteUserId(u.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Sil
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: COUPONS & DISCOUNTS */}
      {tab === 'coupons' && (
        <div key="coupons" className="animate-page-enter grid gap-6 lg:grid-cols-5">
          <form
            onSubmit={handleAddCoupon}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2 space-y-4"
          >
            <h3 className="font-display text-sm font-bold text-slate-900">
              Yeni İndirim Kuponu Oluştur
            </h3>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kupon Kodu
              </label>
              <input
                type="text"
                required
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Örn: YAZ25"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs uppercase outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                İndirim Oranı: <span className="font-mono font-bold">%{couponPercent}</span>
              </label>
              <input
                type="range"
                min={5}
                max={75}
                step={5}
                value={couponPercent}
                onChange={(e) => setCouponPercent(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Kuponu Yayınla
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Kayıtlı İndirim Kuponları
            </h3>
            <p className="text-xs text-slate-500">
              Aktif kuponlar ödeme ekranında anında geçerli olur.
            </p>
            <div className="space-y-2.5">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#1C1B1A] px-2 py-0.5 font-mono font-bold text-white">
                        {c.code}
                      </span>
                      <span className="font-bold text-emerald-700">
                        %{c.discountPercent} İndirim
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      Oluşturulma: {c.createdAt}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateCoupons(
                          coupons.map((item) =>
                            item.id === c.id ? { ...item, active: !item.active } : item
                          )
                        );
                      }}
                      className={`rounded-lg px-3 py-1.5 font-bold transition ${
                        c.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {c.active ? 'Aktif' : 'Pasif'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateCoupons(coupons.filter((item) => item.id !== c.id));
                        flashNotice(`${c.code} kuponu silindi.`);
                      }}
                      className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SUPPORT REQUESTS & SITE ANNOUNCEMENTS */}
      {tab === 'inbox' && (
        <div key="inbox" className="animate-page-enter grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Kullanıcıdan Gelen Talepler ({requests.length})
            </h3>
            {requests.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Bekleyen talep yok.
              </div>
            ) : (
              <div className="space-y-2.5">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-900">{req.subject}</span>
                        <span className="ml-2 text-[11px] text-slate-500">
                          {req.userName} ({req.userEmail})
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <select
                          value={req.status}
                          onChange={(e) => {
                            const st = e.target.value as SupportStatus;
                            onUpdateRequests(
                              requests.map((r) =>
                                r.id === req.id ? { ...r, status: st } : r
                              )
                            );
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold"
                        >
                          <option value="yeni">Yeni</option>
                          <option value="inceleniyor">İnceleniyor</option>
                          <option value="cozuldu">Çözüldü</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateRequests(requests.filter((r) => r.id !== req.id))
                          }
                          className="rounded-lg border border-rose-200 bg-rose-50 p-1 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 leading-relaxed text-slate-700">{req.message}</p>
                    <div className="mt-1.5 text-[10px] text-slate-400">{req.createdAt}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-blue-600" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                Site İçi Duyuru Yayınla
              </h3>
            </div>
            <form onSubmit={handleAddAnnouncement} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Duyuru başlığı..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-slate-900"
              />
              <textarea
                rows={3}
                required
                value={annDesc}
                onChange={(e) => setAnnDesc(e.target.value)}
                placeholder="Kullanıcıların bildirim çekmecesinde görünecek mesaj..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-slate-900"
              />
              <div className="flex items-center justify-between gap-2">
                <select
                  value={annSeverity}
                  onChange={(e) =>
                    setAnnSeverity(e.target.value as 'info' | 'success' | 'warning')
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold"
                >
                  <option value="info">Bilgi (Mavi)</option>
                  <option value="success">Müjde / Güncelleme (Yeşil)</option>
                  <option value="warning">Önemli Uyarı (Sarı)</option>
                </select>
                <button
                  type="submit"
                  className="rounded-xl bg-[#1C1B1A] px-4 py-2 font-bold text-white hover:bg-black"
                >
                  Duyuru Yayınla
                </button>
              </div>
            </form>

            <div className="border-t border-slate-100 pt-3 space-y-2">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">{a.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-600">{a.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAnnouncements(announcements.filter((x) => x.id !== a.id))
                    }
                    className="shrink-0 rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SYSTEM SETTINGS & BACKUP EXPORT */}
      {tab === 'system' && (
        <div key="system" className="animate-page-enter grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-blue-600" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                Ücretsiz Deneme &amp; Kayıt Ayarları
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Ücretsiz sürüm limitlerini ve yeni üye alımını kod değiştirmeden anlık yönet.
            </p>

            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>Ücretsiz Deneme Günlük Soru Limiti</span>
                  <span className="font-mono font-bold text-slate-900">
                    {systemSettings.trialDailyLimit} soru/gün
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={120}
                  step={10}
                  value={systemSettings.trialDailyLimit}
                  onChange={(e) => {
                    onUpdateSystemSettings({
                      ...systemSettings,
                      trialDailyLimit: Number(e.target.value),
                    });
                    flashNotice('Ücretsiz deneme soru limiti güncellendi.');
                  }}
                  className="mt-2.5 w-full accent-blue-600"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>Ücretsiz Deneme Maksimum Deneme Kaydı</span>
                  <span className="font-mono font-bold text-slate-900">
                    {systemSettings.trialMaxExams} kayıt
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={systemSettings.trialMaxExams}
                  onChange={(e) => {
                    onUpdateSystemSettings({
                      ...systemSettings,
                      trialMaxExams: Number(e.target.value),
                    });
                    flashNotice('Ücretsiz deneme kayıt limiti güncellendi.');
                  }}
                  className="mt-2.5 w-full accent-blue-600"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div>
                  <div className="font-bold text-slate-900">Yeni Üye Kayıtları</div>
                  <div className="text-[11px] text-slate-500">
                    Kapatıldığında yeni kayıt formunda geçici durdurma mesajı gösterilir.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSystemSettings({
                      ...systemSettings,
                      registrationsOpen: !systemSettings.registrationsOpen,
                    });
                    flashNotice(
                      !systemSettings.registrationsOpen
                        ? 'Yeni üye kayıtları açıldı.'
                        : 'Yeni üye kayıtları geçici olarak durduruldu.'
                    );
                  }}
                  className={`rounded-xl px-3.5 py-2 font-bold transition ${
                    systemSettings.registrationsOpen
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {systemSettings.registrationsOpen ? 'Kayıtlar Açık' : 'Kayıtlar Kapalı'}
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Download className="h-4 w-4 text-blue-600" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                Veri Yedekleme &amp; Dışa Aktarım
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Üye listesini ve gelen destek taleplerini tek tıkla bilgisayarınıza yedekleyin.
            </p>
            <div className="space-y-2.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  const payload = regularUsers.map((u) => ({
                    id: u.id,
                    fullName: u.fullName,
                    email: u.email,
                    track: u.examTrack,
                    city: u.city,
                    plan: u.subscription?.planId ?? 'free',
                    pricePaid: u.subscription?.pricePaid ?? 0,
                    examCount: u.exams.length,
                    createdAt: u.createdAt,
                  }));
                  const blob = new Blob([JSON.stringify(payload, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `kademenet-uyeler-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  flashNotice('Üye listesi JSON olarak indirildi.');
                }}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-800 hover:bg-slate-100"
              >
                <span>Üye Listesi Yedeği İndir (.json)</span>
                <Download className="h-4 w-4 text-blue-600" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const header = 'Tarih,Ad,E-posta,Konu,Durum,Mesaj\n';
                  const lines = requests
                    .map((r) =>
                      [r.createdAt, r.userName, r.userEmail, r.subject, r.status, r.message]
                        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
                        .join(',')
                    )
                    .join('\n');
                  const blob = new Blob([header + lines], {
                    type: 'text/csv;charset=utf-8;',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `kademenet-talepler-${new Date().toISOString().slice(0, 10)}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                  flashNotice('Destek talepleri CSV olarak indirildi.');
                }}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-800 hover:bg-slate-100"
              >
                <span>Kullanıcı Taleplerini İndir (.csv)</span>
                <Download className="h-4 w-4 text-emerald-600" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
