import React, { useState } from 'react';
import {
  ArrowRight,
  BadgePercent,
  Check,
  CheckCircle2,
  Crown,
  LogOut,
  Shield,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { PRICING_PLANS } from '../data/msuData';
import { KPSS_PRICING_PLANS } from '../data/kpssData';
import type {
  BillingCycle,
  PlanId,
  PricingPlan,
  UserProfile,
} from '../types';
import {
  getPaymentProviderLabel,
  isLivePaymentConfigured,
  startPlanCheckout,
} from '../utils/payment';
import { loadCoupons, type CouponItem } from '../utils/adminStore';

interface PricingPlansViewProps {
  user: UserProfile;
  isOnboarding: boolean;
  onSelectPlan: (
    planId: PlanId,
    billingCycle: BillingCycle,
    pricePaid: number
  ) => void;
  onLogout?: () => void;
}

const DEFAULT_COUPON_HINT = 'MSU2027';

export const PricingPlansView: React.FC<PricingPlansViewProps> = ({
  user,
  isOnboarding,
  onSelectPlan,
  onLogout,
}) => {
  const isKpss = user.examTrack === 'kpss-ortaogretim';
  const activePlans = isKpss ? KPSS_PRICING_PLANS : PRICING_PLANS;
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    user.subscription?.billingCycle ?? 'seasonal'
  );
  const [pendingPlan, setPendingPlan] = useState<PricingPlan | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponItem | null>(null);
  const [couponError, setCouponError] = useState('');
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const getPlanPrice = (plan: PricingPlan) =>
    billingCycle === 'monthly' ? plan.monthlyPrice : plan.seasonalPrice;

  const handlePlanClick = (plan: PricingPlan) => {
    setPendingPlan(plan);
    setCouponError('');
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const matched = loadCoupons().find(
      (c) => c.active && c.code.toUpperCase() === code
    );
    if (matched) {
      setAppliedCoupon(matched);
      setCouponError('');
    } else {
      setAppliedCoupon(null);
      setCouponError(`Geçersiz veya pasif kod. Örnek kod: ${DEFAULT_COUPON_HINT}`);
    }
  };

  const pendingBasePrice = pendingPlan ? getPlanPrice(pendingPlan) : 0;
  const discountAmount = appliedCoupon
    ? Math.round(pendingBasePrice * (appliedCoupon.discountPercent / 100))
    : 0;
  const finalPrice = Math.max(0, pendingBasePrice - discountAmount);

  return (
    <div
      className={
        isOnboarding
          ? 'min-h-screen bg-[#f4f7fb] px-4 py-6 sm:px-8 sm:py-10'
          : 'space-y-6'
      }
    >
      {/* Onboarding Header */}
      {isOnboarding && (
        <header className="mx-auto mb-8 flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-base font-extrabold text-slate-900">
                kademeNET
              </div>
              <div className="text-[11px] text-slate-500">
                Üyelik Kurulumu • {user.fullName}
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-2 text-xs font-semibold sm:flex">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              1. Üyelik Oluşturuldu
            </span>
            <span className="text-slate-300">→</span>
            <span className="rounded-full bg-blue-600 px-3 py-1 text-white">
              2. Üyelik Planı Seçimi
            </span>
            <span className="text-slate-300">→</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-500">
              3. Hazırlık Paneli
            </span>
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıkış
            </button>
          )}
        </header>
      )}

      <div className={isOnboarding ? 'mx-auto max-w-6xl space-y-8' : 'space-y-6'}>
        {/* Title + Billing Toggle */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
            <Crown className="h-3.5 w-3.5 text-blue-600" />
            {isOnboarding
              ? `Hoş geldin, ${user.fullName}!`
              : 'Üyelik Planları & Ücretlendirme'}
          </span>
          <h2 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {isOnboarding
              ? isKpss
                ? 'KPSS Ortaöğretim hazırlığına uygun üyelik planını seç'
                : 'MSÜ hazırlığına uygun üyelik planını seç'
              : 'Planını karşılaştır, istediğin zaman yükselt'}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
            {isKpss
              ? 'Ücretsiz sürümde günlük 60 soru ve Deneme 1 açıktır. Tüm GY-GK denemeleri, konu testleri ve kadro karşılaştırma modülleri için pakete geç.'
              : 'Ücretsiz sürümde günlük 60 soru ve Deneme 1 açıktır. Tüm denemeler, konu testleri, FYT parkur ve Sözlü Mülakat modülü için pakete geç.'}
          </p>

          {/* Billing Cycle Toggle */}
          <div className="mt-6 inline-flex items-center rounded-2xl border border-slate-200 bg-slate-100 p-1.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`rounded-xl px-4 py-2 transition ${
                billingCycle === 'monthly'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Aylık
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('seasonal')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 transition ${
                billingCycle === 'seasonal'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <BadgePercent className="h-4 w-4" />
              Yıllık
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-3">
          {activePlans.map((plan) => {
            const isCurrent =
              user.subscription?.planId === plan.id &&
              user.subscription.pricePaid > 0;
            const price = getPlanPrice(plan);
            const isHighlighted = Boolean(plan.highlighted);

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-6 transition ${
                  isHighlighted
                    ? 'border-slate-900 bg-slate-900 text-white shadow-xl ring-2 ring-amber-400/50'
                    : 'border-slate-200 bg-white text-slate-900 shadow-xs hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-extrabold">
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          isHighlighted
                            ? 'bg-blue-600 text-white'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isHighlighted ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {plan.tagline}
                  </p>

                  {/* Price */}
                  <div className="mt-5 border-b border-current/10 pb-5">
                    {price === 0 ? (
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono text-4xl font-extrabold">
                          0 ₺
                        </span>
                        <span
                          className={`text-xs ${
                            isHighlighted ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          / Süresiz Ücretsiz
                        </span>
                      </div>
                    ) : billingCycle === 'monthly' ? (
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono text-4xl font-extrabold">
                          {plan.monthlyPrice} ₺
                        </span>
                        <span
                          className={`text-xs ${
                            isHighlighted ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          / ay
                        </span>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-4xl font-extrabold">
                            {plan.seasonalPrice.toLocaleString('tr-TR')} ₺
                          </span>
                          <span
                            className={`text-xs ${
                              isHighlighted ? 'text-white' : 'text-emerald-700'
                            } font-semibold`}
                          >
                            12 Ay Erişim (10 Ay Fiyatına • 2 Ay Bedava)
                          </span>
                        </div>
                        <div
                          className={`mt-1 text-[11px] ${
                            isHighlighted ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          Aylık ortalama{' '}
                          <strong className="font-mono">
                            {plan.seasonalMonthlyEquivalent} ₺
                          </strong>{' '}
                          (Normalde {plan.monthlyPrice} ₺/ay)
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Feature List */}
                  <ul className="mt-5 space-y-2.5 text-xs">
                    {plan.features.map((feat) => (
                      <li key={feat.text} className="flex items-start gap-2.5">
                        {feat.included ? (
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                              isHighlighted
                                ? 'bg-blue-600/20 text-white'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                          </span>
                        ) : (
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                              isHighlighted
                                ? 'bg-white/10 text-slate-500'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            <X className="h-3 w-3" />
                          </span>
                        )}
                        <span
                          className={
                            feat.included
                              ? isHighlighted
                                ? 'text-slate-100'
                                : 'text-slate-700'
                              : isHighlighted
                                ? 'text-slate-500 line-through'
                                : 'text-slate-400 line-through'
                          }
                        >
                          {feat.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  {isCurrent ? (
                    <div
                      className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold ${
                        isHighlighted
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Aktif Planın
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePlanClick(plan)}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-3 text-xs font-bold transition ${
                        isHighlighted
                          ? 'animate-shimmer-sweep relative overflow-hidden bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {plan.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Paid Plan Activation Modal / Drawer */}
        {pendingPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-blue-600/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                    Paket Aktivasyonu
                  </span>
                  <h3 className="font-display mt-1.5 text-lg font-bold text-slate-900">
                    {pendingPlan.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {billingCycle === 'monthly'
                      ? 'Aylık Abonelik'
                      : 'Yıllık Paket (12 Ay • 10 Ay Öde 2 Ay Bedava)'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingPlan(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                {/* Discount Code */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    İndirim Kodu (İsteğe Bağlı — Örn: MSU2027)
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="MSU2027"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 font-mono text-xs uppercase outline-none focus:border-slate-900"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      Uygula
                    </button>
                  </div>
                  {appliedCoupon && (
                    <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                      ✓ {appliedCoupon.code} kodu uygulandı (%{appliedCoupon.discountPercent} indirim).
                    </p>
                  )}
                  {couponError && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-600">
                      {couponError}
                    </p>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Paket Ücreti</span>
                    <span className="font-mono font-semibold">
                      {pendingBasePrice.toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  {discountAmount > 0 && appliedCoupon && (
                    <div className="flex justify-between text-emerald-700">
                      <span>{appliedCoupon.code} İndirimi (%{appliedCoupon.discountPercent})</span>
                      <span className="font-mono font-semibold">
                        -{discountAmount.toLocaleString('tr-TR')} ₺
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
                    <span>Toplam Tutar</span>
                    <span className="font-mono">
                      {finalPrice.toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-[11px] leading-relaxed text-blue-900">
                  {isLivePaymentConfigured() ? (
                    <>
                      <strong>{getPaymentProviderLabel()}:</strong> Güvenli ödeme sayfasına yönlendirileceksiniz. Ödeme tamamlandığında paketiniz otomatik açılır.
                    </>
                  ) : (
                    <>
                      <strong>Demo Ödeme Bilgisi:</strong> Canlı ödeme anahtarları (<code>VITE_PAYMENT_CHECKOUT_URL</code>) tanımlanmadığı için bu ortamda gerçek kart çekimi yapılmaz; onayladığında paket hesabında anında aktifleştirilir.
                    </>
                  )}
                </div>

                {checkoutError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    {checkoutError}
                  </div>
                )}

                <button
                  type="button"
                  disabled={checkoutBusy}
                  onClick={async () => {
                    setCheckoutError('');
                    setCheckoutBusy(true);
                    const result = await startPlanCheckout({
                      userId: user.id,
                      email: user.email,
                      fullName: user.fullName,
                      planId: pendingPlan.id,
                      planName: pendingPlan.name,
                      billingCycle,
                      amountTry: finalPrice,
                      couponCode: appliedCoupon?.code,
                    });
                    setCheckoutBusy(false);
                    if (result.status === 'error') {
                      setCheckoutError(result.message ?? 'Ödeme başlatılamadı.');
                      return;
                    }
                    if (result.status === 'activated_demo') {
                      onSelectPlan(pendingPlan.id, billingCycle, finalPrice);
                      setPendingPlan(null);
                    }
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4 text-white" />
                  {checkoutBusy
                    ? 'Ödeme Başlatılıyor...'
                    : isLivePaymentConfigured()
                      ? `${getPaymentProviderLabel()} ile Öde (${finalPrice.toLocaleString('tr-TR')} ₺)`
                      : 'Paketi Aktifleştir ve Panele Geç'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Short FAQ Strip */}
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              q: 'Üyelik paketleri arasında sonradan geçiş yapılabilir mi?',
              a: isKpss
                ? 'Evet. İstediğin zaman Üyelik Planları veya Hesabım sekmesinden KPSS Standart ya da Pro pakete tek tıkla geçebilirsin; mevcut verilerin korunur.'
                : 'Evet. İstediğin zaman Üyelik Planları veya Hesabım sekmesinden Harp Plus ya da Pro pakete tek tıkla geçebilirsin; mevcut verilerin korunur.',
            },
            {
              q: isKpss
                ? 'KPSS Sezon Paketi ne zamana kadar geçerlidir?'
                : 'MSÜ Sezon Paketi ne zamana kadar geçerlidir?',
              a: isKpss
                ? 'Tek seferlik dönem ödemesiyle KPSS Ortaöğretim sınavı ve yerleştirme dönemi bitimine kadar tüm özelliklere erişim sağlar.'
                : 'Tek seferlik dönem ödemesiyle MSÜ 2027 yazılı sınavı ve yaz dönemi 2. seçim aşamaları bitimine kadar tüm özelliklere erişim sağlar.',
            },
            {
              q: 'İndirim kodu nasıl uygulanır?',
              a: isKpss
                ? 'KPSS Standart veya Tam Hazırlık Pro paketini seçtikten sonra açılan ödeme özetinde MSU2027 kodunu girerek %15 ek indirim uygulayabilirsin.'
                : 'Harp Plus veya Tam Hazırlık Pro paketini seçtikten sonra açılan ödeme özetinde MSU2027 kodunu girerek %15 ek indirim uygulayabilirsin.',
            },
          ].map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <h4 className="text-xs font-bold text-slate-900">{item.q}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
