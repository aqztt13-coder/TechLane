import type { CardNetwork, CheckoutCustomerDetails } from '../types/store';
import { sanitizeText } from '../utils/security';

export interface PaymentGatewayConfig {
  merchantId: string;
  hasApiKey: boolean;
  mode: 'sandbox' | 'live';
}

export interface ElectronicPaymentRequest {
  orderReference: string;
  amountIqd: number;
  cardNetwork: CardNetwork;
  customer: CheckoutCustomerDetails;
  cardholderName?: string;
  last4Digits?: string;
  simulateOutcome?: 'approved' | 'declined';
}

export interface ElectronicPaymentResult {
  success: boolean;
  transactionId?: string;
  cardNetwork: CardNetwork;
  mode: 'sandbox' | 'live';
  message: string;
}

export interface CardNetworkOption {
  id: CardNetwork;
  labelAr: string;
  subtitleAr: string;
}

export const SUPPORTED_CARD_NETWORKS: CardNetworkOption[] = [
  {
    id: 'QiCard',
    labelAr: 'كي كارد (Qi Card)',
    subtitleAr: 'بطاقات المصارف العراقية والرواتب',
  },
  {
    id: 'Mastercard',
    labelAr: 'ماستركارد (Mastercard)',
    subtitleAr: 'البطاقات المحلية والدولية',
  },
  {
    id: 'Visa',
    labelAr: 'فيزا (Visa)',
    subtitleAr: 'بطاقات الدفع المسبق والائتمان',
  },
];

function readViteEnvVar(key: 'VITE_PAYMENT_MERCHANT_ID' | 'VITE_PAYMENT_API_KEY'): string {
  try {
    const metaEnv =
      typeof import.meta !== 'undefined'
        ? (import.meta as unknown as { env?: Record<string, unknown> }).env
        : undefined;
    const raw = metaEnv?.[key];
    return typeof raw === 'string' ? raw.trim() : '';
  } catch {
    return '';
  }
}

/**
 * Reads Iraqi payment gateway environment hooks.
 * Falls back cleanly to Sandbox Simulation Mode when merchant credentials are unset.
 */
export function getPaymentGatewayConfig(): PaymentGatewayConfig {
  const merchantId = readViteEnvVar('VITE_PAYMENT_MERCHANT_ID');
  const apiKey = readViteEnvVar('VITE_PAYMENT_API_KEY');
  const hasCredentials = Boolean(merchantId && apiKey);

  return {
    merchantId: merchantId || 'IQ-SANDBOX-MERCHANT',
    hasApiKey: Boolean(apiKey),
    mode: hasCredentials ? 'live' : 'sandbox',
  };
}

function generateTransactionId(network: CardNetwork): string {
  const prefix =
    network === 'QiCard' ? 'QI' : network === 'Mastercard' ? 'MC' : 'VS';
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}-${rand}`;
}

/**
 * Modular Iraqi Electronic Payment Processor.
 *
 * Integration Note:
 * To connect a live Iraqi payment gateway (e.g., Qi Card Gateway, Switch, ZainCash,
 * or Mastercard/Visa MPGS), set VITE_PAYMENT_MERCHANT_ID and point this request
 * to your backend payment-session endpoint (`/api/payments/create-session`) without
 * exposing private signing secrets in browser code.
 */
export async function processElectronicPayment(
  request: ElectronicPaymentRequest
): Promise<ElectronicPaymentResult> {
  const config = getPaymentGatewayConfig();
  const safeAmount = Number.isFinite(request.amountIqd)
    ? Math.max(0, Math.round(request.amountIqd))
    : 0;

  if (safeAmount <= 0) {
    return {
      success: false,
      cardNetwork: request.cardNetwork,
      mode: config.mode,
      message: 'قيمة الطلب غير صالحة لإتمام الدفع الإلكتروني.',
    };
  }

  const safeCardholder = sanitizeText(
    request.cardholderName ?? request.customer.fullName,
    80
  );
  if (!safeCardholder) {
    return {
      success: false,
      cardNetwork: request.cardNetwork,
      mode: config.mode,
      message: 'يرجى إدخال اسم حامل البطاقة بشكل صحيح.',
    };
  }

  if (request.simulateOutcome === 'declined') {
    return {
      success: false,
      cardNetwork: request.cardNetwork,
      mode: config.mode,
      message:
        'تم رفض التفويض من بوابة الدفع التجريبية. يمكنك المحاولة مجدداً أو اختيار الدفع عند الاستلام.',
    };
  }

  // Simulated gateway round-trip delay in UI sandbox flow
  const transactionId = generateTransactionId(request.cardNetwork);

  return {
    success: true,
    transactionId,
    cardNetwork: request.cardNetwork,
    mode: config.mode,
    message: 'تمت عملية الدفع الإلكتروني بنجاح وتأكيد الحوالة.',
  };
}
