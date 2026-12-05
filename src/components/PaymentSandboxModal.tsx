import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  SUPPORTED_CARD_NETWORKS,
  getPaymentGatewayConfig,
  processElectronicPayment,
} from '../services/paymentService';
import type { CardNetwork, CheckoutCustomerDetails } from '../types/store';
import { scrollFocusedFieldIntoView } from '../utils/keyboard';
import { sanitizeTextLive } from '../utils/security';
import { formatIQD } from '../utils/storeLogic';
import { CardNetworkBadge } from './PaymentCardBadges';

interface PaymentSandboxModalProps {
  open: boolean;
  amountIqd: number;
  customer: CheckoutCustomerDetails | null;
  onClose: () => void;
  onPaymentSuccess: (result: {
    cardNetwork: CardNetwork;
    transactionId: string;
  }) => void;
}

export const PaymentSandboxModal: React.FC<PaymentSandboxModalProps> = ({
  open,
  amountIqd,
  customer,
  onClose,
  onPaymentSuccess,
}) => {
  const [selectedNetwork, setSelectedNetwork] = useState<CardNetwork>('QiCard');
  const [cardholderName, setCardholderName] = useState('');
  const [demoLast4, setDemoLast4] = useState('4242');
  const [processing, setProcessing] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (open && customer) {
      setCardholderName(customer.fullName);
      setErrorText(null);
      setProcessing(false);
    }
  }, [open, customer]);

  if (!open || !customer) return null;

  const gatewayConfig = getPaymentGatewayConfig();

  const runSandboxAttempt = async (outcome: 'approved' | 'declined') => {
    setErrorText(null);
    setProcessing(true);

    // Brief realistic gateway simulation delay
    await new Promise((resolve) => window.setTimeout(resolve, 350));

    const result = await processElectronicPayment({
      orderReference: `PRE-${Date.now().toString(36).toUpperCase()}`,
      amountIqd,
      cardNetwork: selectedNetwork,
      customer,
      cardholderName,
      last4Digits: demoLast4,
      simulateOutcome: outcome,
    });

    setProcessing(false);

    if (result.success && result.transactionId) {
      onPaymentSuccess({
        cardNetwork: result.cardNetwork,
        transactionId: result.transactionId,
      });
    } else {
      setErrorText(result.message);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSandboxAttempt('approved');
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="بوابة الدفع الإلكتروني"
    >
      <div
        onFocusCapture={(e) => scrollFocusedFieldIntoView(e.target)}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E0E3E6] dark:border-slate-800 max-h-[85dvh] overflow-y-auto overscroll-contain flex flex-col"
      >
        <header className="px-5 py-4 bg-gradient-to-l from-[#2563EB] to-[#1E40AF] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-lg leading-tight truncate">
                بوابة الدفع الإلكتروني الآمنة
              </h3>
              <span className="text-[11px] text-blue-100 block truncate">
                {gatewayConfig.mode === 'live'
                  ? `معرف التاجر: ${gatewayConfig.merchantId}`
                  : 'وضع المحاكاة التجريبي (Sandbox)'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            aria-label="إغلاق نافذة الدفع الإلكتروني"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {/* Amount & Recipient Summary */}
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
                المستلم · {customer.governorate}
              </span>
              <span className="text-sm font-semibold text-[#191C1E] dark:text-white truncate block">
                {customer.fullName}
              </span>
            </div>
            <div className="text-end shrink-0">
              <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
                المبلغ المطلوب
              </span>
              <span className="font-display text-lg text-[#2563EB] tabular-nums whitespace-nowrap">
                {formatIQD(amountIqd)}
              </span>
            </div>
          </div>

          {/* Card Network Picker */}
          <fieldset className="flex flex-col gap-2">
            <legend className="text-xs font-semibold text-[#191C1E] dark:text-slate-200 mb-1">
              اختر شبكة البطاقة الإلكترونية
            </legend>
            <div className="grid grid-cols-1 gap-2">
              {SUPPORTED_CARD_NETWORKS.map((network) => {
                const active = selectedNetwork === network.id;
                return (
                  <button
                    key={network.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedNetwork(network.id);
                      if (errorText) setErrorText(null);
                    }}
                    className={`w-full p-3 rounded-xl border text-start flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      active
                        ? 'border-[#2563EB] bg-[#DBE1FF]/40 dark:bg-blue-950/40 ring-1 ring-[#2563EB]'
                        : 'border-[#E0E3E6] dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-[#F8FAFC] dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-[#191C1E] dark:text-white">
                        {network.labelAr}
                      </span>
                      <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
                        {network.subtitleAr}
                      </span>
                    </div>
                    <CardNetworkBadge network={network.id} className="shrink-0" />
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Sandbox Card Preview Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                اسم حامل البطاقة
              </span>
              <input
                type="text"
                required
                value={cardholderName}
                onChange={(e) =>
                  setCardholderName(sanitizeTextLive(e.target.value, 80))
                }
                placeholder="الاسم المدون على البطاقة"
                className="px-3 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                آخر 4 أرقام (تجريبي)
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={demoLast4}
                onChange={(e) =>
                  setDemoLast4(e.target.value.replace(/\D/g, '').slice(0, 4))
                }
                dir="ltr"
                placeholder="4242"
                className="px-3 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-[#E0E3E6] dark:border-slate-700 font-mono text-base sm:text-sm text-center text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
            </label>
          </div>

          <p className="text-[11px] text-[#5B5F61] dark:text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
            <span>
              للمحاكاة التجريبية فقط — لا يتم إرسال أو تخزين أي أرقام بطاقات حقيقية.
            </span>
          </p>

          {errorText && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-[#DE3730]/30 text-xs text-[#DE3730] dark:text-red-300 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorText}</span>
            </div>
          )}

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="submit"
              disabled={processing}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#2563EB] text-white text-sm font-bold shadow-md hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {processing ? (
                <span>جارٍ معالجة الدفع عبر {selectedNetwork}...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                  <span>تأكيد الدفع الإلكتروني · {formatIQD(amountIqd)}</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={processing}
                onClick={() => void runSandboxAttempt('declined')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#EFF1F4] dark:bg-slate-800 text-[#5B5F61] dark:text-slate-300 text-xs font-semibold hover:bg-[#E0E3E6] dark:hover:bg-slate-700 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                محاكاة رفض البطاقة
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={onClose}
                className="flex-1 px-3 py-2.5 rounded-full border border-[#E0E3E6] dark:border-slate-700 text-[#191C1E] dark:text-slate-200 text-xs font-semibold hover:bg-[#F8FAFC] dark:hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
              >
                إلغاء والعودة
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
