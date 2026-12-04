import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  User,
  UserPlus,
} from 'lucide-react';
import { MSU_SCHOOLS } from '../data/msuData';
import { BrandLogo } from './BrandLogo';
import { KPSS_TARGETS } from '../data/kpssData';
import type { ExamTrack, Gender, PlanId } from '../types';

interface AuthViewProps {
  onLogin: (email: string, password: string) => Promise<string | null>;
  onRegister: (input: {
    examTrack: ExamTrack;
    fullName: string;
    email: string;
    password: string;
    city: string;
    gender: Gender;
    targetSchoolId: string;
    includeStarterSchedule: boolean;
    startFreeTrial: boolean;
    trialPlanId?: PlanId;
  }) => Promise<string | null>;
  onResetPassword?: (email: string, newPassword: string) => Promise<string | null>;
  isCloudAuth?: boolean;
  onQuickDemoLogin: (track?: ExamTrack) => void;
  onQuickAdminLogin?: () => void;
  initialMode?: 'login' | 'register';
  initialTrack?: ExamTrack;
  selectedTrialPlan?: PlanId | null;
  onBackToLanding?: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  onLogin,
  onRegister,
  onResetPassword,
  isCloudAuth = false,
  onQuickDemoLogin,
  onQuickAdminLogin,
  initialMode = 'login',
  initialTrack = 'msu',
  onBackToLanding,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [regTrack, setRegTrack] = useState<ExamTrack>(initialTrack);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Forgot password form state
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotNewPasswordConfirm, setForgotNewPasswordConfirm] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPasswordConfirm, setRegPasswordConfirm] = useState('');
  const [regCity, setRegCity] = useState('Ankara');
  const [regGender, setRegGender] = useState<Gender>('Erkek');
  const [regSchoolId, setRegSchoolId] = useState(
    initialTrack === 'kpss-ortaogretim' ? KPSS_TARGETS[0].id : MSU_SCHOOLS[0].id
  );
  const [includeStarter, setIncludeStarter] = useState(true);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!loginEmail.trim() || !loginPassword) {
      setError('Lütfen e-posta adresinizi ve şifrenizi girin.');
      return;
    }
    setSubmitting(true);
    const err = await onLogin(loginEmail, loginPassword);
    setSubmitting(false);
    if (err) setError(err);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!forgotEmail.trim()) {
      setError('Lütfen kayıtlı e-posta adresinizi girin.');
      return;
    }
    if (!isCloudAuth) {
      if (forgotNewPassword.length < 6) {
        setError('Yeni şifreniz en az 6 karakter olmalıdır.');
        return;
      }
      if (forgotNewPassword !== forgotNewPasswordConfirm) {
        setError('Girilen şifreler birbiriyle eşleşmiyor.');
        return;
      }
    }
    if (!onResetPassword) return;
    setSubmitting(true);
    const err = await onResetPassword(forgotEmail, forgotNewPassword);
    setSubmitting(false);
    if (err) {
      setError(err);
      return;
    }
    setSuccessMsg(
      isCloudAuth
        ? 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.'
        : 'Şifreniz güncellendi. Yeni şifrenizle giriş yapabilirsiniz.'
    );
    setLoginEmail(forgotEmail);
    setForgotNewPassword('');
    setForgotNewPasswordConfirm('');
    setMode('login');
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (regName.trim().length < 3) {
      setError('Lütfen ad ve soyadınızı en az 3 karakter olarak girin.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      setError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (regPassword.length < 6) {
      setError('Şifreniz en az 6 karakter olmalıdır.');
      return;
    }
    if (regPassword !== regPasswordConfirm) {
      setError('Girilen şifreler birbiriyle eşleşmiyor.');
      return;
    }

    setSubmitting(true);
    const err = await onRegister({
      examTrack: regTrack,
      fullName: regName,
      email: regEmail,
      password: regPassword,
      city: regCity,
      gender: regGender,
      targetSchoolId: regSchoolId,
      includeStarterSchedule: includeStarter,
      startFreeTrial: true,
      trialPlanId: 'starter',
    });
    setSubmitting(false);
    if (err) setError(err);
  };

  return (
    <div className="animate-page-enter flex min-h-screen flex-col items-center justify-center bg-[#FAF9F7] px-4 py-10 text-[#1C1B1A]">
      <div className="w-full max-w-md">
        {/* Top bar above centered card */}
        <div className="mb-5 flex items-center justify-between">
          {onBackToLanding ? (
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 transition hover:text-[#1C1B1A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Ana sayfaya dön
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <BrandLogo isKpss={regTrack === 'kpss-ortaogretim'} size={28} />
            <span className="font-display text-base font-extrabold tracking-tight">
              kademeNET
            </span>
          </div>
        </div>

        {/* Centered Card */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          {/* Tabs */}
          <div className="mb-6 grid grid-cols-2 rounded-xl border border-stone-200 bg-stone-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
              className={`rounded-lg py-2 transition ${
                mode === 'login' || mode === 'forgot'
                  ? 'bg-[#1C1B1A] text-white shadow-2xs'
                  : 'text-stone-600 hover:text-[#1C1B1A]'
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setSuccessMsg('');
              }}
              className={`rounded-lg py-2 transition ${
                mode === 'register'
                  ? 'bg-[#1C1B1A] text-white shadow-2xs'
                  : 'text-stone-600 hover:text-[#1C1B1A]'
              }`}
            >
              Üye Ol
            </button>
          </div>

          {successMsg && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
              {successMsg}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {mode === 'forgot' ? (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <h1 className="font-display text-xl font-extrabold text-[#1C1B1A]">
                  Şifremi Unuttum
                </h1>
                <p className="mt-1 text-xs text-stone-500">
                  {isCloudAuth
                    ? 'Kayıtlı e-posta adresini gir, şifre sıfırlama bağlantısı gönderelim.'
                    : 'Kayıtlı e-posta adresini ve yeni şifreni girerek hesabını güncelle.'}
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  E-posta
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="ornek@eposta.com"
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#1C1B1A]"
                  />
                </div>
              </div>

              {!isCloudAuth && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-700">
                      Yeni Şifre
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      placeholder="En az 6 karakter"
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2.5 text-sm outline-none focus:border-[#1C1B1A]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-700">
                      Yeni Şifre Tekrar
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={forgotNewPasswordConfirm}
                      onChange={(e) => setForgotNewPasswordConfirm(e.target.value)}
                      placeholder="Tekrar girin"
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2.5 text-sm outline-none focus:border-[#1C1B1A]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1B1A] py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
              >
                {submitting
                  ? 'İşleniyor...'
                  : isCloudAuth
                    ? 'Sıfırlama Bağlantısı Gönder'
                    : 'Şifreyi Güncelle'}
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className="text-xs font-semibold text-stone-600 underline hover:text-[#1C1B1A]"
                >
                  Giriş ekranına dön
                </button>
              </div>
            </form>
          ) : mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <h1 className="font-display text-xl font-extrabold text-[#1C1B1A]">
                  Giriş Yap
                </h1>
                <p className="mt-1 text-xs text-stone-500">
                  E-posta adresin ve şifrenle çalışma paneline geç.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  E-posta
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="ornek@eposta.com"
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#1C1B1A]"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-xs font-semibold text-stone-700">
                    Şifre
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(loginEmail);
                      setError('');
                      setSuccessMsg('');
                      setMode('forgot');
                    }}
                    className="text-[11px] font-semibold text-stone-500 hover:text-[#1C1B1A] hover:underline"
                  >
                    Şifremi Unuttum
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2.5 pl-9 pr-10 text-sm outline-none focus:border-[#1C1B1A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700"
                    title={showPassword ? 'Şifreyi Gizle' : 'Şifreyi Göster'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1B1A] py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
              >
                {submitting ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-4 text-center">
                <button
                  type="button"
                  onClick={() => onQuickDemoLogin(regTrack)}
                  className="text-xs font-semibold text-stone-600 underline hover:text-[#1C1B1A]"
                >
                  Demo Hesapla incele →
                </button>
                {onQuickAdminLogin && (
                  <button
                    type="button"
                    onClick={onQuickAdminLogin}
                    className="text-xs font-semibold text-blue-700 underline hover:text-blue-900"
                  >
                    Yönetici Paneli →
                  </button>
                )}
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <h1 className="font-display text-xl font-extrabold text-[#1C1B1A]">
                  Ücretsiz Hesap Oluştur
                </h1>
                <p className="mt-1 text-xs text-stone-500">
                  Kart bilgisi gerekmez. Ücretsiz sürümde günlük 60 soru, Deneme 1 ve en fazla 2 deneme kaydı açıktır.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Hazırlık Alanı
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRegTrack('msu');
                      setRegSchoolId(MSU_SCHOOLS[0].id);
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      regTrack === 'msu'
                        ? 'border-[#1C1B1A] bg-[#1C1B1A] text-white'
                        : 'border-stone-200 bg-[#FAF9F7] text-stone-600 hover:text-[#1C1B1A]'
                    }`}
                  >
                    MSÜ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRegTrack('kpss-ortaogretim');
                      setRegSchoolId(KPSS_TARGETS[0].id);
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      regTrack === 'kpss-ortaogretim'
                        ? 'border-[#1C1B1A] bg-[#1C1B1A] text-white'
                        : 'border-stone-200 bg-[#FAF9F7] text-stone-600 hover:text-[#1C1B1A]'
                    }`}
                  >
                    KPSS Ortaöğretim
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Ad Soyad *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Adınız Soyadınız"
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#1C1B1A]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  E-posta *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="ornek@eposta.com"
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#1C1B1A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Şifre (min 6) *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm outline-none focus:border-[#1C1B1A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Şifre Tekrar *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={regPasswordConfirm}
                    onChange={(e) => setRegPasswordConfirm(e.target.value)}
                    placeholder="••••••"
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm outline-none focus:border-[#1C1B1A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Şehir
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-stone-400" />
                    <input
                      type="text"
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2 pl-8 pr-2.5 text-xs font-medium outline-none focus:border-[#1C1B1A]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    {regTrack === 'kpss-ortaogretim' ? 'Hedef Kadro' : 'Hedef Okul'}
                  </label>
                  <select
                    value={regSchoolId}
                    onChange={(e) => setRegSchoolId(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-2.5 py-2 text-xs font-semibold text-stone-800 outline-none focus:border-[#1C1B1A]"
                  >
                    {(regTrack === 'kpss-ortaogretim' ? KPSS_TARGETS : MSU_SCHOOLS).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.shortName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {regTrack === 'msu' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Aday Tabanı
                  </label>
                  <select
                    value={regGender}
                    onChange={(e) => setRegGender(e.target.value as Gender)}
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs font-semibold text-stone-800 outline-none focus:border-[#1C1B1A]"
                  >
                    <option value="Erkek">Erkek Aday</option>
                    <option value="Kadin">Kadın Aday</option>
                  </select>
                </div>
              )}

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs text-stone-700">
                <input
                  type="checkbox"
                  checked={includeStarter}
                  onChange={(e) => setIncludeStarter(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#1C1B1A]"
                />
                <span>Haftalık başlangıç programı eklensin</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1B1A] py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                {submitting ? 'Hesap Oluşturuluyor...' : 'Ücretsiz Hesap Oluştur'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
