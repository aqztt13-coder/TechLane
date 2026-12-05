import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type { CartItem, Order, OrderStatus, Product, PromoCode } from '../types/store';
import { scrollFocusedFieldIntoView } from '../utils/keyboard';
import { sanitizePromoCodeInput } from '../utils/security';
import {
  calculateCartTotals,
  formatIQD,
  reconcileCartWithCatalog,
  validatePromoCode,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface CartSheetProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  products: Product[];
  promoCode: string | null;
  promoCodes: PromoCode[];
  onUpdateQty: (key: string, delta: number) => void;
  onApplyPromoCode: (code: string | null) => void;
  onCheckout: (paymentMethod: 'Apple Pay' | 'Card') => Order | null;
  onViewOrders: () => void;
}

const ORDER_STATUS_AR: Record<OrderStatus, string> = {
  Processing: 'قيد التجهيز',
  Shipped: 'تم الشحن',
  Delivered: 'تم التوصيل',
};

const PAYMENT_METHOD_AR: Record<'Apple Pay' | 'Card', string> = {
  'Apple Pay': 'Apple Pay',
  Card: 'بطاقة دفع',
};

export const CartSheet: React.FC<CartSheetProps> = ({
  open,
  onClose,
  items,
  products,
  promoCode,
  promoCodes,
  onUpdateQty,
  onApplyPromoCode,
  onCheckout,
  onViewOrders,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode ?? '');
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    setPromoInput(promoCode ?? '');
  }, [promoCode]);

  useEffect(() => {
    if (!open) {
      setConfirmedOrder(null);
      setPromoFeedback(null);
    }
  }, [open]);

  if (!open) return null;

  const verifiedItems = reconcileCartWithCatalog(items, products);
  const totals = calculateCartTotals(verifiedItems, promoCode, promoCodes, products);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = sanitizePromoCodeInput(promoInput);
    setPromoInput(cleanedCode);
    const res = validatePromoCode(cleanedCode, promoCodes);
    if (res.valid) {
      onApplyPromoCode(res.normalized);
      setPromoFeedback({ ok: true, text: res.message });
    } else {
      setPromoFeedback({ ok: false, text: res.message });
    }
  };

  const handlePlaceOrder = (method: 'Apple Pay' | 'Card') => {
    const order = onCheckout(method);
    if (order) {
      setConfirmedOrder(order);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-stretch lg:justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق"
    >
      <div
        onFocusCapture={(e) => scrollFocusedFieldIntoView(e.target)}
        className="w-full max-w-lg lg:max-w-md bg-white dark:bg-slate-900 rounded-t-2xl lg:rounded-none lg:rounded-s-2xl shadow-2xl max-h-[85dvh] overflow-y-auto overscroll-contain lg:max-h-full lg:h-full lg:overflow-hidden flex flex-col"
      >
        <div
          className="w-10 h-1 rounded-full bg-[#C4C7CA] dark:bg-slate-700 mx-auto mt-3 lg:hidden"
          aria-hidden="true"
        />

        {/* Sheet Header */}
        <header className="px-5 py-4 border-b border-[#E0E3E6] dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-2xl text-[#191C1E] dark:text-white">
              {confirmedOrder ? 'تأكيد الطلب' : 'سلة التسوق'}
            </h2>
            {!confirmedOrder && (
              <span className="text-sm text-[#5B5F61] dark:text-slate-400 tabular-nums">
                {totals.itemCount} منتج
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full bg-[#EFF1F4] dark:bg-slate-800 text-[#191C1E] dark:text-white flex items-center justify-center hover:bg-[#E0E3E6] dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Body */}
        {confirmedOrder ? (
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-8 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">
                رقم الطلب #{confirmedOrder.id}
              </span>
              <h3 className="font-display text-2xl text-[#191C1E] dark:text-white">
                حالة الطلب: {ORDER_STATUS_AR[confirmedOrder.status]}
              </h3>
              <p className="text-sm text-[#5B5F61] dark:text-slate-400 max-w-xs">
                تم دفع {formatIQD(confirmedOrder.total)} عبر{' '}
                {PAYMENT_METHOD_AR[confirmedOrder.paymentMethod]}. تم جدولة التوصيل السريع.
              </p>
            </div>

            <div className="w-full bg-[#F8FAFC] dark:bg-slate-800 rounded-xl p-4 border border-[#E0E3E6] dark:border-slate-700 text-start flex flex-col gap-2">
              {confirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variant}`}
                  className="flex items-center justify-between text-xs gap-2"
                >
                  <span className="text-[#191C1E] dark:text-slate-200 font-medium truncate pe-2">
                    {item.quantity}x {item.name}
                  </span>
                  <span className="font-semibold text-[#191C1E] dark:text-slate-100 tabular-nums shrink-0 whitespace-nowrap">
                    {formatIQD(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
              {confirmedOrder.discount > 0 && (
                <div className="flex items-center justify-between text-xs text-[#2563EB] pt-1 border-t border-[#E0E3E6] dark:border-slate-700">
                  <span>كود الخصم ({confirmedOrder.promoCode})</span>
                  <span className="tabular-nums whitespace-nowrap">
                    خصم {formatIQD(confirmedOrder.discount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm font-bold text-[#191C1E] dark:text-white pt-1 border-t border-[#E0E3E6] dark:border-slate-700">
                <span>الإجمالي المدفوع</span>
                <span className="tabular-nums whitespace-nowrap">
                  {formatIQD(confirmedOrder.total)}
                </span>
              </div>
            </div>

            <div className="w-full flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewOrders();
                }}
                className="w-full py-3.5 rounded-full bg-[#2563EB] text-white text-sm font-bold shadow-md hover:bg-[#1D4ED8] transition-colors cursor-pointer"
              >
                عرض سجل الطلبات
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-full bg-[#EFF1F4] dark:bg-slate-800 text-[#191C1E] dark:text-slate-200 text-sm font-semibold hover:bg-[#E0E3E6] dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                مواصلة التسوق
              </button>
            </div>
          </div>
        ) : verifiedItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[#EFF1F4] dark:bg-slate-800 text-[#2563EB] flex items-center justify-center">
              <ShoppingBag className="w-7 h-7" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl text-[#191C1E] dark:text-white">
              سلتك فارغة
            </h3>
            <p className="text-sm text-[#5B5F61] dark:text-slate-400 max-w-xs">
              تصفح أحدث الهواتف واللابتوبات والسماعات واستخدم كود TECH30 للحصول على خصم 30%.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2.5 rounded-full bg-[#2563EB] text-white text-sm font-bold shadow-sm hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              تصفح المتجر
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 flex flex-col gap-3">
              {verifiedItems.map((item) => {
                const catalogProduct = products.find(
                  (p) => p.id === item.productId
                );
                const maxStock = catalogProduct?.stock ?? item.quantity;
                const atMaxStock = item.quantity >= maxStock;

                return (
                  <article
                    key={item.key}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#EFF1F4] dark:bg-slate-800 shrink-0">
                      <ProductVisual
                        image={item.image}
                        svgType={item.svgType}
                        alt={item.name}
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white truncate">
                        {item.name}
                      </h3>
                      <span className="text-xs text-[#5B5F61] dark:text-slate-400 truncate">
                        {item.selectedColor} · {item.selectedCapacity}
                      </span>
                      <span className="text-sm font-bold text-[#2563EB] tabular-nums whitespace-nowrap">
                        {formatIQD(item.unitPrice * item.quantity)}
                      </span>
                    </div>

                    <div
                      role="group"
                      aria-label={`كمية ${item.name}`}
                      className="inline-flex items-center gap-1 bg-[#EFF1F4] dark:bg-slate-900 rounded-full p-1 shrink-0"
                    >
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, -1)}
                        aria-label={
                          item.quantity === 1
                            ? `إزالة ${item.name}`
                            : `إنقاص كمية ${item.name}`
                        }
                        className="w-7 h-7 rounded-full bg-white dark:bg-slate-800 text-[#191C1E] dark:text-slate-100 shadow-xs flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                      >
                        {item.quantity === 1 ? (
                          <Trash2 className="w-3.5 h-3.5 text-[#DE3730]" aria-hidden="true" />
                        ) : (
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-[#191C1E] dark:text-white tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={atMaxStock}
                        onClick={() => onUpdateQty(item.key, 1)}
                        aria-label={`زيادة كمية ${item.name}`}
                        className="w-7 h-7 rounded-full bg-[#2563EB] text-white shadow-xs flex items-center justify-center hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}

              {/* Promo Code Input */}
              <section aria-label="كود الخصم" className="pt-1">
                <form
                  onSubmit={handlePromoSubmit}
                  className="flex items-center gap-2 bg-[#F8FAFC] dark:bg-slate-800 rounded-full ps-4 pe-1.5 py-1.5 border border-[#E0E3E6] dark:border-slate-700"
                >
                  <Tag className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) =>
                      setPromoInput(sanitizePromoCodeInput(e.target.value))
                    }
                    aria-label="كود الخصم"
                    placeholder="كود الخصم (مثال: TECH30)"
                    className="flex-1 min-w-0 bg-transparent border-0 p-0 font-mono text-base sm:text-sm text-[#191C1E] dark:text-slate-100 placeholder:text-[#5B5F61] dark:placeholder:text-slate-400 focus:outline-none uppercase"
                  />
                  {promoCode ? (
                    <button
                      type="button"
                      onClick={() => {
                        onApplyPromoCode(null);
                        setPromoInput('');
                        setPromoFeedback(null);
                      }}
                      className="px-4 py-2 rounded-full bg-[#DBE1FF] dark:bg-blue-950 text-[#00174B] dark:text-blue-200 text-xs font-bold hover:opacity-90 cursor-pointer"
                    >
                      إزالة
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-full bg-[#2563EB] text-white text-xs font-bold hover:bg-[#1D4ED8] cursor-pointer"
                    >
                      تطبيق
                    </button>
                  )}
                </form>
                {promoFeedback && (
                  <p
                    className={`mt-1.5 px-2 text-xs font-medium ${
                      promoFeedback.ok
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-[#DE3730] dark:text-red-400'
                    }`}
                  >
                    {promoFeedback.text}
                  </p>
                )}
              </section>
            </div>

            {/* Order Summary & Checkout Footer */}
            <div className="px-5 py-4 border-t border-[#E0E3E6] dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col gap-3">
              <div className="flex flex-col gap-1.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#5B5F61] dark:text-slate-400">المجموع الفرعي</span>
                  <span className="font-semibold text-[#191C1E] dark:text-slate-100 tabular-nums whitespace-nowrap">
                    {formatIQD(totals.subtotal)}
                  </span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#5B5F61] dark:text-slate-400">
                      خصم البروموكود ({promoCode})
                    </span>
                    <span className="font-semibold text-[#2563EB] tabular-nums whitespace-nowrap">
                      خصم {formatIQD(totals.discount)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[#5B5F61] dark:text-slate-400">
                    التوصيل السريع
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    مجاني
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E0E3E6] dark:border-slate-800">
                  <span className="font-semibold text-[#191C1E] dark:text-white">
                    الإجمالي
                  </span>
                  <span className="font-display text-xl text-[#191C1E] dark:text-white tabular-nums whitespace-nowrap">
                    {formatIQD(totals.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handlePlaceOrder('Apple Pay')}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#191C1E] dark:bg-white text-white dark:text-[#191C1E] text-sm font-bold shadow-md hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-[#FACC15] fill-[#FACC15]" aria-hidden="true" />
                  <span>الدفع السريع · Apple Pay</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePlaceOrder('Card')}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#2563EB] text-white text-sm font-bold shadow-md hover:bg-[#1D4ED8] active:scale-[0.98] transition-all cursor-pointer tabular-nums"
                >
                  <span>إتمام الطلب · {formatIQD(totals.total)}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
