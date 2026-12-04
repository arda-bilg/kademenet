import type { BillingCycle, PlanId } from '../types';

export type PaymentProvider = 'iyzico' | 'paytr' | 'shopier' | 'demo';

export interface CheckoutRequest {
  userId: string;
  email: string;
  fullName: string;
  planId: PlanId;
  planName: string;
  billingCycle: BillingCycle;
  amountTry: number;
  couponCode?: string;
}

export interface CheckoutResult {
  status: 'redirected' | 'activated_demo' | 'error';
  message?: string;
}

const configuredProvider = (
  import.meta.env.VITE_PAYMENT_PROVIDER?.trim().toLowerCase() || 'demo'
) as PaymentProvider;

const checkoutEndpoint =
  import.meta.env.VITE_PAYMENT_CHECKOUT_URL?.trim() || '';

export function isLivePaymentConfigured(): boolean {
  return Boolean(checkoutEndpoint) && configuredProvider !== 'demo';
}

export function getPaymentProviderLabel(): string {
  if (!isLivePaymentConfigured()) return 'Yerel / Demo Aktivasyon';
  if (configuredProvider === 'shopier') return 'Shopier Güvenli Ödeme';
  return configuredProvider === 'paytr' ? 'PayTR Güvenli Ödeme' : 'iyzico Güvenli Ödeme';
}

/**
 * Initiates checkout through the configured payment backend (iyzico / PayTR)
 * when VITE_PAYMENT_CHECKOUT_URL is set, or completes local demo activation.
 */
export async function startPlanCheckout(
  req: CheckoutRequest
): Promise<CheckoutResult> {
  if (!isLivePaymentConfigured()) {
    return { status: 'activated_demo' };
  }

  try {
    const res = await fetch(checkoutEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: configuredProvider,
        ...req,
        returnUrl: window.location.origin,
      }),
    });

    if (!res.ok) {
      return {
        status: 'error',
        message: 'Ödeme oturumu başlatılamadı. Lütfen tekrar deneyin.',
      };
    }

    const data = (await res.json()) as { checkoutUrl?: string };
    if (data.checkoutUrl) {
      window.location.assign(data.checkoutUrl);
      return { status: 'redirected' };
    }

    return {
      status: 'error',
      message: 'Ödeme sağlayıcısından yönlendirme adresi alınamadı.',
    };
  } catch {
    return {
      status: 'error',
      message: 'Ödeme sunucusuna bağlanılamadı.',
    };
  }
}
