import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Crown,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Palette,
  RotateCcw,
  Send,
  Trash2,
  UserCog,
} from 'lucide-react';
import { MSU_SCHOOLS, PRICING_PLANS } from '../data/msuData';
import { KPSS_TARGETS } from '../data/kpssData';
import type { Gender, UserProfile } from '../types';
import { APP_THEMES, canUseTheme, type ThemeId } from '../utils/themes';

interface ProfileViewProps {
  user: UserProfile;
  onUpdateProfile?: (patch: {
    fullName: string;
    city: string;
    gender: Gender;
    targetSchoolId: string;
    targetExamDate: string;
    weeklyQuestionGoal: number;
  }) => void;
  onChangePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<string | null>;
  onOpenPricing: () => void;
  onResetProgress: () => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  onSubmitSupportRequest?: (input: { subject: string; message: string }) => void;
  activeTheme?: ThemeId;
  onSelectTheme?: (themeId: ThemeId) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onChangePassword,
  onOpenPricing,
  onResetProgress,
  onLogout,
  onDeleteAccount,
  onSubmitSupportRequest,
  activeTheme = 'classic',
  onSelectTheme,
}) => {
  const fullName = user.fullName;
  const city = user.city;
  const gender = user.gender;
  const targetSchoolId = user.targetSchoolId;
  const targetExamDate = user.targetExamDate;
  const weeklyQuestionGoal = user.weeklyQuestionGoal;

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newPassConfirm, setNewPassConfirm] = useState('');
  const [passMessage, setPassMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMsg, setSupportMsg] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMessage(null);
    if (newPass.length < 6) {
      setPassMessage({
        type: 'err',
        text: 'Yeni şifre en az 6 karakter olmalıdır.',
      });
      return;
    }
    if (newPass !== newPassConfirm) {
      setPassMessage({
        type: 'err',
        text: 'Yeni şifreler eşleşmiyor.',
      });
      return;
    }
    const err = await onChangePassword(currPass, newPass);
    if (err) {
      setPassMessage({ type: 'err', text: err });
    } else {
      setPassMessage({ type: 'ok', text: 'Şifren başarıyla güncellendi.' });
      setCurrPass('');
      setNewPass('');
      setNewPassConfirm('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 font-mono text-base font-bold text-white">
            {user.avatarInitials}
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Hesabım & Üyelik Ayarları
            </h2>
            <p className="text-xs text-slate-500">
              {user.email} • Üyelik tarihi: {user.createdAt}
              {user.isDemo ? ' • Demo Üye Hesabı' : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4 text-rose-600" />
          Çıkış Yap
        </button>
      </div>

      {/* Active Plan Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-slate-900 to-slate-800 p-5 text-white shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Crown className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white">
              Aktif Üyelik Planın
            </div>
            <div className="font-display text-base font-bold">
              {PRICING_PLANS.find((p) => p.id === user.subscription?.planId)
                ?.name ?? 'Plan Seçilmedi'}
              {user.subscription && (
                <span className="ml-2 text-xs font-normal text-slate-300">
                  •{' '}
                  {user.subscription.billingCycle === 'seasonal'
                    ? 'Yıllık Paket (12 Ay)'
                    : 'Aylık Abonelik'}{' '}
                  ({user.subscription.activatedAt})
                </span>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenPricing}
          className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-blue-700"
        >
          Planı Değiştir / Yükselt
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Read-only Profile Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <UserCog className="h-5 w-5 text-blue-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Aday Profili & Sınav Hedefleri
            </h3>
          </div>

          <div className="space-y-3.5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCog className="h-5 w-5 text-slate-700" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  Üyelik Bilgileri
                </h3>
              </div>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">
                Salt Okunur
              </span>
            </div>

            <p className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
              Ad soyad, cinsiyet ve kayıt bilgileri güvenlik nedeniyle değiştirilemez. Yalnızca sağdaki alandan şifrenizi güncelleyebilirsiniz.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ad Soyad
                </label>
                <input
                  type="text"
                  disabled
                  value={fullName}
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Şehir
                </label>
                <input
                  type="text"
                  disabled
                  value={city}
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600 outline-none"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Aday Cinsiyet Kriteri
                </label>
                <input
                  type="text"
                  disabled
                  value={gender === 'Erkek' ? 'Erkek Aday' : 'Kadın Aday'}
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Haftalık Soru Hedefi
                </label>
                <input
                  type="text"
                  disabled
                  value={`${weeklyQuestionGoal} soru`}
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-sm font-bold text-slate-600 outline-none"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {user.examTrack === 'kpss-ortaogretim'
                    ? 'Hedef KPSS Kadrosu (P94)'
                    : 'Hedef MSÜ Okulu'}
                </label>
                <input
                  type="text"
                  disabled
                  value={
                    (user.examTrack === 'kpss-ortaogretim'
                      ? KPSS_TARGETS
                      : MSU_SCHOOLS
                    ).find((s) => s.id === targetSchoolId)?.name ?? '-'
                  }
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Hedef Sınav Tarihi
                </label>
                <input
                  type="date"
                  disabled
                  value={targetExamDate}
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs font-semibold text-slate-600 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Security & Password */}
        <div className="space-y-6">
          <form
            onSubmit={handlePasswordSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="mb-4 flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-blue-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Şifre Değiştir
              </h3>
            </div>

            {passMessage && (
              <div
                className={`mb-3 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  passMessage.type === 'ok'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {passMessage.text}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mevcut Şifre
                </label>
                <input
                  type="password"
                  required
                  value={currPass}
                  onChange={(e) => setCurrPass(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-slate-900"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Yeni Şifre
                  </label>
                  <input
                    type="password"
                    required
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Yeni Şifre Tekrar
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassConfirm}
                    onChange={(e) => setNewPassConfirm(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-slate-900"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="rounded-xl border border-slate-200 bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Şifreyi Güncelle
              </button>
            </div>
          </form>

          {/* Subscription-Exclusive Themes */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-blue-600" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  Aboneliğe Özel Temalar
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">
                Paketine göre özel arayüz &amp; gece modları
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {APP_THEMES.map((theme) => {
                const unlocked = canUseTheme(theme, user);
                const selected = activeTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      if (!unlocked) {
                        onOpenPricing();
                        return;
                      }
                      onSelectTheme?.(theme.id);
                    }}
                    className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-blue-600 ring-2 ring-blue-600/20'
                        : unlocked
                          ? 'border-slate-200 hover:border-slate-300'
                          : 'border-slate-200 bg-slate-50/70 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div>
                      {/* Mini Swatch Preview */}
                      <div
                        className="mb-2.5 flex h-12 items-center justify-between rounded-lg border border-slate-200/70 px-3"
                        style={{ backgroundColor: theme.previewBg }}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-5 w-5 rounded-md border border-black/10"
                            style={{ backgroundColor: theme.previewCard }}
                          />
                          <span
                            className="h-5 w-10 rounded-md"
                            style={{ backgroundColor: theme.previewAccent }}
                          />
                        </div>
                        {selected ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        ) : !unlocked ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/75 text-white">
                            <Lock className="h-3 w-3" />
                          </span>
                        ) : null}
                      </div>

                      <div className="text-xs font-extrabold text-slate-900">
                        {theme.name}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-slate-500">
                        {theme.subtitle}
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          unlocked
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {theme.tierLabel}
                      </span>
                      <span className="text-[10px] font-bold text-blue-600">
                        {selected ? 'Aktif ✓' : unlocked ? 'Uygula' : 'Paketi Aç →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Data & Account Danger Zone */}
          <div className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Hesap & Veri Yönetimi
              </h3>
            </div>
            <p className="mb-4 text-xs text-slate-500">
              İlerleme kayıtlarını sıfırlayabilir veya üyeliğini kalıcı olarak kaldırabilirsin.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onResetProgress}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Deneme & Program Verilerini Sıfırla
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Üyeliği Sil
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onDeleteAccount}
                    className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    Evet, Hesabımı Sil
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"
                  >
                    Vazgeç
                  </button>
                </div>
              )}
            </div>
          </div>

          {onSubmitSupportRequest && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!supportSubject.trim() || !supportMsg.trim()) return;
                onSubmitSupportRequest({
                  subject: supportSubject,
                  message: supportMsg,
                });
                setSupportSubject('');
                setSupportMsg('');
                setSupportSent(true);
                setTimeout(() => setSupportSent(false), 3000);
              }}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  Yöneticiye Talep / Destek Gönder
                </h3>
              </div>
              {supportSent && (
                <div className="animate-subtle-pop rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  Talebiniz yönetici paneline iletildi!
                </div>
              )}
              <input
                type="text"
                required
                value={supportSubject}
                onChange={(e) => setSupportSubject(e.target.value)}
                placeholder="Konu (örn. Fatura, Soru Hatası, Kadro Önerisi)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-slate-900"
              />
              <textarea
                rows={3}
                required
                value={supportMsg}
                onChange={(e) => setSupportMsg(e.target.value)}
                placeholder="Mesajınızı yazın..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-slate-900"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1B1A] px-4 py-2 text-xs font-bold text-white hover:bg-black"
              >
                <Send className="h-3.5 w-3.5" />
                Talebi Gönder
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
