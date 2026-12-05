import React, { useState } from 'react';
import {
  Check,
  Download,
  Moon,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {
  NewProductInput,
  Order,
  OrderStatus,
  Product,
  PromoCode,
  StoreSettings,
} from '../types/store';
import { AdminDashboard } from './AdminDashboard';

interface ProfileViewProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  ordersCount: number;
  favoritesCount: number;
  isOnline: boolean;
  isInstalled: boolean;
  swReady: boolean;
  onTriggerInstall: () => void;
  onRefreshCache: () => boolean;
  onResetDemo: () => void;
  hasAdminPin: boolean;
  adminUnlocked: boolean;
  onSetupAdminPin: (pin: string, confirmPin: string) => Promise<{ ok: boolean; error?: string }>;
  onUnlockAdmin: (pin: string) => Promise<boolean>;
  onChangeAdminPin: (
    currentPin: string,
    newPin: string,
    confirmPin: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onLockAdmin: () => void;
  products: Product[];
  onAddProduct: (input: NewProductInput) => void;
  onUpdateProduct: (
    productId: string,
    patch: Partial<Pick<Product, 'price' | 'stock'>>
  ) => void;
  onDeleteProduct: (productId: string) => void;
  promoCodes: PromoCode[];
  onCreatePromoCode: (input: {
    code: string;
    discountPercent: number;
    label?: string;
  }) => { error?: string };
  onTogglePromoCode: (code: string) => void;
  onDeletePromoCode: (code: string) => void;
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  storeSettings: StoreSettings;
  onUpdateSettings: (settings: StoreSettings) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  darkMode,
  onToggleDarkMode,
  ordersCount,
  favoritesCount,
  isOnline,
  isInstalled,
  swReady,
  onTriggerInstall,
  onRefreshCache,
  onResetDemo,
  hasAdminPin,
  adminUnlocked,
  onSetupAdminPin,
  onUnlockAdmin,
  onChangeAdminPin,
  onLockAdmin,
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  promoCodes,
  onCreatePromoCode,
  onTogglePromoCode,
  onDeletePromoCode,
  orders,
  onUpdateOrderStatus,
  storeSettings,
  onUpdateSettings,
}) => {
  const [cacheSynced, setCacheSynced] = useState(false);

  const handleSyncCache = () => {
    onRefreshCache();
    setCacheSynced(true);
    setTimeout(() => setCacheSynced(false), 2500);
  };

  return (
    <section
      aria-label="حسابي وإعدادات التطبيق"
      className={`w-full mx-auto flex flex-col gap-5 ${adminUnlocked ? 'max-w-5xl' : 'max-w-3xl'}`}
    >
      <div>
        <h1 className="font-display text-2xl sm:text-3xl text-[#191C1E] dark:text-white">
          حسابي وإعدادات التطبيق
        </h1>
        <p className="text-sm text-[#5B5F61] dark:text-slate-400">
          إدارة المظهر، التخزين المؤقت للتصفح بدون إنترنت، تثبيت التطبيق، ولوحة إدارة المتجر
        </p>
      </div>

      {/* Member Card */}
      <article className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-[#E0E3E6] dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#2563EB] to-[#003EA8] text-white font-display text-lg flex items-center justify-center shadow-sm">
            ع م
          </div>
          <div>
            <h2 className="font-display text-xl text-[#191C1E] dark:text-white">
              علي المنصور
            </h2>
            <p className="text-xs text-[#5B5F61] dark:text-slate-400">
              عضو تيك لين بلس · ali.mansour@techlane.iq
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 tabular-nums">
          <div>
            <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
              الطلبات
            </span>
            <span className="font-display text-xl text-[#191C1E] dark:text-white">
              {ordersCount}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
              المفضلة
            </span>
            <span className="font-display text-xl text-[#191C1E] dark:text-white">
              {favoritesCount}
            </span>
          </div>
        </div>
      </article>

      {/* PIN-Protected Store Admin Dashboard */}
      <AdminDashboard
        hasAdminPin={hasAdminPin}
        unlocked={adminUnlocked}
        onSetupPin={onSetupAdminPin}
        onUnlock={onUnlockAdmin}
        onChangePin={onChangeAdminPin}
        onLock={onLockAdmin}
        products={products}
        onAddProduct={onAddProduct}
        onUpdateProduct={onUpdateProduct}
        onDeleteProduct={onDeleteProduct}
        promoCodes={promoCodes}
        onCreatePromoCode={onCreatePromoCode}
        onTogglePromoCode={onTogglePromoCode}
        onDeletePromoCode={onDeletePromoCode}
        orders={orders}
        onUpdateOrderStatus={onUpdateOrderStatus}
        storeSettings={storeSettings}
        onUpdateSettings={onUpdateSettings}
      />

      {/* Appearance & Dark Mode */}
      <article className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-[#E0E3E6] dark:border-slate-800 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#EFF1F4] dark:bg-slate-800 text-[#2563EB] flex items-center justify-center shrink-0">
            {darkMode ? (
              <Moon className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Sun className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              الوضع الداكن
            </h3>
            <p className="text-xs text-[#5B5F61] dark:text-slate-400">
              التبديل بين المظهر الفاتح النقي والمظهر الداكن المريح للعين
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={darkMode}
          aria-label="تبديل الوضع الداكن"
          onClick={onToggleDarkMode}
          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ${
            darkMode ? 'bg-[#2563EB]' : 'bg-[#C4C7CA]'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-150 ${
              darkMode ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </article>

      {/* PWA Install & Offline Status */}
      <article className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-[#E0E3E6] dark:border-slate-800 shadow-sm flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#DBE1FF] dark:bg-blue-950 text-[#2563EB] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
                تطبيق تيك لين (PWA)
              </h3>
              <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                {isInstalled
                  ? 'مثبت كـ تطبيق مستقل على هذا الجهاز'
                  : 'ثبّت التطبيق على شاشتك الرئيسية للتسوق السريع حتى بدون إنترنت'}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 whitespace-nowrap ${
              isOnline
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
            }`}
          >
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {isOnline ? 'متصل' : 'وضع عدم الاتصال'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {!isInstalled && (
            <button
              type="button"
              onClick={onTriggerInstall}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2563EB] text-white text-xs font-bold shadow-sm hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              تثبيت تطبيق تيك لين
            </button>
          )}

          <button
            type="button"
            onClick={handleSyncCache}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#EFF1F4] dark:bg-slate-800 text-[#191C1E] dark:text-slate-100 text-xs font-semibold hover:bg-[#E0E3E6] dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {cacheSynced ? (
              <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
            )}
            {cacheSynced
              ? 'تم حفظ الكتالوج محلياً'
              : swReady
                ? 'تحديث الذاكرة المؤقتة'
                : 'حفظ الكتالوج محلياً'}
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#E0E3E6] dark:border-slate-700 text-[#5B5F61] dark:text-slate-300 text-xs font-semibold hover:text-[#DE3730] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            استعادة البيانات الافتراضية
          </button>
        </div>
      </article>
    </section>
  );
};
