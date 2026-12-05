import React from 'react';
import { MapPin, PackageCheck, RotateCw } from 'lucide-react';
import type { Order, OrderStatus } from '../types/store';
import { formatIQD } from '../utils/storeLogic';

interface OrdersViewProps {
  orders: Order[];
  onReorder: (order: Order) => void;
  onBrowseStore: () => void;
}

const STATUS_LABEL_AR: Record<OrderStatus, string> = {
  Processing: 'قيد التجهيز',
  Shipped: 'تم الشحن',
  Delivered: 'تم التوصيل',
};

function formatOrderPaymentLabel(order: Order): string {
  if (order.paymentMethod === 'COD') {
    return 'الدفع عند الاستلام';
  }
  if (order.cardNetwork) {
    return `دفع إلكتروني (${order.cardNetwork})`;
  }
  return 'الدفع الإلكتروني';
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onReorder,
  onBrowseStore,
}) => {
  return (
    <section aria-label="سجل الطلبات" className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-[#191C1E] dark:text-white">
            الطلبات
          </h1>
          <p className="text-sm text-[#5B5F61] dark:text-slate-400">
            تتبع حالة الشحنات داخل العراق وأعد طلب أجهزتك المفضلة بسهولة
          </p>
        </div>
        <span className="text-xs font-semibold text-[#5B5F61] dark:text-slate-400 tabular-nums">
          {orders.length} طلب
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-[#E0E3E6] dark:border-slate-800 text-center flex flex-col items-center gap-3">
          <PackageCheck className="w-10 h-10 text-[#2563EB]" aria-hidden="true" />
          <h2 className="font-display text-xl text-[#191C1E] dark:text-white">
            لا توجد طلبات حتى الآن
          </h2>
          <p className="text-sm text-[#5B5F61] dark:text-slate-400 max-w-sm">
            أكمل عملية الشراء من سلة التسوق لمتابعة تفاصيل وتحديثات طلباتك هنا.
          </p>
          <button
            type="button"
            onClick={onBrowseStore}
            className="mt-1 px-6 py-2.5 rounded-full bg-[#2563EB] text-white text-sm font-bold cursor-pointer"
          >
            استكشف المتجر
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-[#E0E3E6] dark:border-slate-800 shadow-sm flex flex-col gap-4 justify-between"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-[#2563EB]">
                      طلب #{order.id}
                    </span>
                    <p className="text-xs text-[#5B5F61] dark:text-slate-400 mt-0.5">
                      {order.createdAt} · {formatOrderPaymentLabel(order)}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                      order.status === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : order.status === 'Shipped'
                          ? 'bg-[#DBE1FF] text-[#00174B] dark:bg-blue-950 dark:text-blue-200'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {STATUS_LABEL_AR[order.status]}
                  </span>
                </div>

                {/* Delivery Summary */}
                <div className="px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-[#E0E3E6] dark:border-slate-700 text-xs flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[#191C1E] dark:text-slate-200 font-medium min-w-0 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {order.governorate} · {order.address}
                    </span>
                  </span>
                  <span dir="ltr" className="font-mono text-[11px] text-[#5B5F61] dark:text-slate-400 shrink-0">
                    {order.phone}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 py-2.5 border-y border-[#E0E3E6] dark:border-slate-800">
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}-${item.productId}-${item.variant}`}
                      className="flex items-center justify-between text-xs gap-2"
                    >
                      <span className="text-[#191C1E] dark:text-slate-200 truncate pe-3">
                        <strong className="tabular-nums">{item.quantity}x</strong> {item.name}{' '}
                        <span className="text-[#5B5F61] dark:text-slate-400">
                          ({item.variant})
                        </span>
                      </span>
                      <span className="font-semibold text-[#191C1E] dark:text-slate-100 tabular-nums shrink-0 whitespace-nowrap">
                        {formatIQD(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between text-[11px] text-[#5B5F61] dark:text-slate-400 pt-1">
                    <span>أجور التوصيل ({order.governorate})</span>
                    <span className="tabular-nums whitespace-nowrap">
                      {formatIQD(order.deliveryFee)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
                    {order.promoCode
                      ? `تم تطبيق كود ${order.promoCode}`
                      : order.transactionId
                        ? `مرجع ${order.transactionId}`
                        : 'الإجمالي النهائي'}
                  </span>
                  <span className="font-display text-lg text-[#191C1E] dark:text-white tabular-nums whitespace-nowrap">
                    {formatIQD(order.total)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onReorder(order)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EFF1F4] dark:bg-slate-800 text-[#191C1E] dark:text-white text-xs font-semibold hover:bg-[#DBE1FF] hover:text-[#00174B] dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  إعادة الطلب
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
