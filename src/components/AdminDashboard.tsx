import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Lock,
  LockOpen,
  MapPin,
  Package,
  Plus,
  ReceiptText,
  Settings,
  ShieldCheck,
  Star,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { BRANDS, CATEGORIES } from '../data/catalog';
import { validateAdminImageUrl } from '../services/storeService';
import type {
  NewProductInput,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  PromoCode,
  StoreSettings,
} from '../types/store';
import { scrollFocusedFieldIntoView } from '../utils/keyboard';
import {
  sanitizePromoCodeInput,
  sanitizeText,
  sanitizeTextLive,
} from '../utils/security';
import { formatIQD } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

type AdminTab = 'products' | 'promos' | 'orders' | 'settings';

interface AdminDashboardProps {
  hasAdminPin: boolean;
  unlocked: boolean;
  onSetupPin: (pin: string, confirmPin: string) => Promise<{ ok: boolean; error?: string }>;
  onUnlock: (pin: string) => Promise<boolean>;
  onChangePin: (
    currentPin: string,
    newPin: string,
    confirmPin: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onLock: () => void;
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

const PRODUCT_CATEGORIES = CATEGORIES.filter(
  (c): c is ProductCategory => c !== 'الكل'
);

const ORDER_STATUSES: OrderStatus[] = ['Processing', 'Shipped', 'Delivered'];

const ORDER_STATUS_AR: Record<OrderStatus, string> = {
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

const ALLOWED_UPLOAD_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
]);

async function readAndCompressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة المختار.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('ملف الصورة فارغ.'));
        return;
      }

      if (file.type === 'image/svg+xml') {
        const validatedSvg = validateAdminImageUrl(result);
        if (!validatedSvg) {
          reject(new Error('ملف SVG يحتوي على وسوم أو محتوى غير مسموح به.'));
          return;
        }
        resolve(validatedSvg);
        return;
      }

      if (ALLOWED_UPLOAD_MIMES.has(file.type) && result.length <= 160_000) {
        const validated = validateAdminImageUrl(result);
        if (validated) {
          resolve(validated);
          return;
        }
      }

      const img = new Image();
      img.onload = () => {
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('تعذرت معالجة الصورة المرفوعة.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        const validated = validateAdminImageUrl(compressed);
        if (!validated) {
          reject(new Error('فشلت الصورة المرفوعة في التحقق الأمني.'));
          return;
        }
        resolve(validated);
      };
      img.onerror = () => reject(new Error('تنسيق الصورة غير مدعوم أو غير قابل للقراءة.'));
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

interface AdminProductRowProps {
  product: Product;
  onUpdateProduct: (
    productId: string,
    patch: Partial<Pick<Product, 'price' | 'stock'>>
  ) => void;
  onDeleteProduct: (productId: string) => void;
}

const AdminProductRow: React.FC<AdminProductRowProps> = ({
  product,
  onUpdateProduct,
  onDeleteProduct,
}) => {
  const [priceDraft, setPriceDraft] = useState(String(Math.round(product.price)));
  const [stockDraft, setStockDraft] = useState(String(product.stock));

  useEffect(() => {
    setPriceDraft(String(Math.round(product.price)));
  }, [product.price]);

  useEffect(() => {
    setStockDraft(String(product.stock));
  }, [product.stock]);

  const handlePriceChange = (val: string) => {
    setPriceDraft(val);
    const parsed = Number(val);
    if (val.trim() !== '' && Number.isFinite(parsed) && parsed >= 1) {
      onUpdateProduct(product.id, { price: Math.round(parsed) });
    }
  };

  const handlePriceBlur = () => {
    const parsed = Number(priceDraft);
    if (!Number.isFinite(parsed) || parsed < 1) {
      setPriceDraft(String(Math.round(product.price)));
    } else {
      setPriceDraft(String(Math.round(parsed)));
    }
  };

  const handleStockChange = (val: string) => {
    setStockDraft(val);
    const parsed = Number(val);
    if (val.trim() !== '' && Number.isFinite(parsed) && parsed >= 0) {
      onUpdateProduct(product.id, { stock: Math.round(parsed) });
    }
  };

  const handleStockBlur = () => {
    const parsed = Number(stockDraft);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setStockDraft(String(product.stock));
    } else {
      setStockDraft(String(Math.round(parsed)));
    }
  };

  return (
    <article className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-[#E0E3E6] dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#EFF1F4] dark:bg-slate-800 shrink-0 border border-[#E0E3E6] dark:border-slate-700">
          <ProductVisual
            image={product.image}
            svgType={product.svgType}
            alt={product.name}
          />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold text-[#191C1E] dark:text-white truncate">
            {product.name}
          </h4>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5B5F61] dark:text-slate-400">
            <span>{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-0.5 tabular-nums">
              <Star
                className="w-3 h-3 text-[#FACC15] fill-[#FACC15]"
                aria-hidden="true"
              />
              {product.rating.toFixed(1)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <label className="flex flex-col gap-0.5">
          <span className="text-[10px] font-semibold text-[#5B5F61] dark:text-slate-400">
            السعر (د.ع)
          </span>
          <input
            type="number"
            min="1"
            step="1"
            value={priceDraft}
            onChange={(e) => handlePriceChange(e.target.value)}
            onBlur={handlePriceBlur}
            aria-label={`سعر ${product.name} بالدينار العراقي`}
            className="w-28 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs font-semibold text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
          />
        </label>

        <label className="flex flex-col gap-0.5">
          <span className="text-[10px] font-semibold text-[#5B5F61] dark:text-slate-400">
            المخزون
          </span>
          <input
            type="number"
            min="0"
            step="1"
            value={stockDraft}
            onChange={(e) => handleStockChange(e.target.value)}
            onBlur={handleStockBlur}
            aria-label={`مخزون ${product.name}`}
            className="w-20 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs font-semibold text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
          />
        </label>

        <button
          type="button"
          onClick={() => onDeleteProduct(product.id)}
          aria-label={`حذف ${product.name}`}
          className="mt-4 w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-[#DE3730] hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  hasAdminPin,
  unlocked,
  onSetupPin,
  onUnlock,
  onChangePin,
  onLock,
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
  const [promptOpen, setPromptOpen] = useState(false);

  // First-Time PIN Setup state
  const [setupPinInput, setSetupPinInput] = useState('');
  const [setupConfirmInput, setSetupConfirmInput] = useState('');
  const [showSetupPin, setShowSetupPin] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [setupSubmitting, setSetupSubmitting] = useState(false);

  // Unlock PIN state
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [unlockSubmitting, setUnlockSubmitting] = useState(false);

  // Change PIN settings state
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmNewPinInput, setConfirmNewPinInput] = useState('');
  const [showChangePins, setShowChangePins] = useState(false);
  const [changePinError, setChangePinError] = useState<string | null>(null);
  const [changePinSuccess, setChangePinSuccess] = useState<string | null>(null);
  const [changeSubmitting, setChangeSubmitting] = useState(false);

  // Delivery & Payment settings state
  const [baghdadBasraDraft, setBaghdadBasraDraft] = useState(
    String(storeSettings.baghdadBasraFee)
  );
  const [otherGovDraft, setOtherGovDraft] = useState(
    String(storeSettings.otherGovernoratesFee)
  );
  const [settingsSavedNotice, setSettingsSavedNotice] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const [adminTab, setAdminTab] = useState<AdminTab>('products');

  // Product Manager add form state
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('Apple');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('إكسسوارات');
  const [prodPrice, setProdPrice] = useState('250000');
  const [prodStock, setProdStock] = useState('12');
  const [prodRating, setProdRating] = useState('4.8');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodUploadedImage, setProdUploadedImage] = useState<string | null>(null);
  const [prodDriver, setProdDriver] = useState('');
  const [prodBattery, setProdBattery] = useState('');
  const [prodStorage, setProdStorage] = useState('');
  const [prodWarranty, setProdWarranty] = useState('ضمان تيك لين لمدة سنة');
  const [prodError, setProdError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Promo Code Manager add form state
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoPercentInput, setPromoPercentInput] = useState('20');
  const [promoLabelInput, setPromoLabelInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);

  useEffect(() => {
    setBaghdadBasraDraft(String(storeSettings.baghdadBasraFee));
    setOtherGovDraft(String(storeSettings.otherGovernoratesFee));
  }, [storeSettings.baghdadBasraFee, storeSettings.otherGovernoratesFee]);

  useEffect(() => {
    if (!unlocked) {
      setPromptOpen(false);
      setChangePinError(null);
      setChangePinSuccess(null);
      setCurrentPinInput('');
      setNewPinInput('');
      setConfirmNewPinInput('');
      setShowChangePins(false);
      setSettingsSavedNotice(null);
      setSettingsError(null);
    }
  }, [unlocked]);

  const handleSetupPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSetupSubmitting(true);
    const res = await onSetupPin(setupPinInput, setupConfirmInput);
    setSetupSubmitting(false);
    if (res.ok) {
      setSetupError(null);
      setSetupPinInput('');
      setSetupConfirmInput('');
      setPromptOpen(false);
    } else {
      setSetupError(res.error ?? 'تعذر إنشاء رمز لوحة الإدارة.');
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockSubmitting(true);
    const ok = await onUnlock(pinInput);
    setUnlockSubmitting(false);
    if (ok) {
      setPinError(null);
      setPinInput('');
      setPromptOpen(false);
    } else {
      setPinError('رمز لوحة الإدارة غير صحيح. يرجى المحاولة مجدداً.');
    }
  };

  const handleChangePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangePinSuccess(null);
    setChangeSubmitting(true);
    const res = await onChangePin(currentPinInput, newPinInput, confirmNewPinInput);
    setChangeSubmitting(false);
    if (res.ok) {
      setChangePinError(null);
      setCurrentPinInput('');
      setNewPinInput('');
      setConfirmNewPinInput('');
      setChangePinSuccess('تم تحديث رمز لوحة الإدارة وتشفيره بنجاح.');
    } else {
      setChangePinError(res.error ?? 'تعذر تحديث رمز لوحة الإدارة.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProdError('يرجى اختيار ملف صورة صالح (PNG أو JPG أو WebP أو SVG).');
      return;
    }
    try {
      const dataUrl = await readAndCompressImageFile(file);
      setProdUploadedImage(dataUrl);
      setProdError(null);
    } catch (err) {
      setProdError(
        err instanceof Error
          ? err.message
          : 'تعذر التحقق من ملف الصورة المختار.'
      );
    }
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = sanitizeText(prodName, 120);
    const parsedPrice = Number(prodPrice);
    const parsedStock = Number(prodStock);
    const parsedRating = Number(prodRating);

    if (!trimmedName) {
      setProdError('أدخل اسماً صحيحاً للمنتج.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
      setProdError('أدخل سعراً صحيحاً بالدينار العراقي.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setProdError('لا يمكن أن تكون كمية المخزون سالبة.');
      return;
    }

    const candidateImg = prodUploadedImage ?? prodImageUrl.trim();
    const safeImg = validateAdminImageUrl(candidateImg);
    if (candidateImg && !safeImg) {
      setProdError(
        'يجب أن يبدأ رابط الصورة بـ https:// أو يكون ملف صورة صالحاً (PNG, JPEG, WebP, SVG).'
      );
      return;
    }

    onAddProduct({
      name: trimmedName,
      brand: sanitizeText(prodBrand, 60) || 'تيك لين',
      category: prodCategory,
      price: Math.round(parsedPrice),
      stock: Math.round(parsedStock),
      rating: Number.isFinite(parsedRating) ? parsedRating : 4.8,
      image: safeImg,
      specs: {
        processorOrDriver:
          sanitizeText(prodDriver, 120) || 'معمارية معالجة حديثة',
        memoryOrBattery:
          sanitizeText(prodBattery, 120) || 'كفاءة عالية طوال اليوم',
        storageOrOutput:
          sanitizeText(prodStorage, 120) || 'USB-C / سرعة فائقة',
        warranty:
          sanitizeText(prodWarranty, 120) || 'ضمان تيك لين لمدة سنة',
      },
    });

    // Reset form
    setProdName('');
    setProdPrice('250000');
    setProdStock('12');
    setProdRating('4.8');
    setProdImageUrl('');
    setProdUploadedImage(null);
    setProdDriver('');
    setProdBattery('');
    setProdStorage('');
    setProdWarranty('ضمان تيك لين لمدة سنة');
    setProdError(null);
    setShowAddProduct(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = sanitizePromoCodeInput(promoCodeInput);
    const pct = Number(promoPercentInput);
    if (!Number.isFinite(pct) || pct < 1 || pct > 90) {
      setPromoError('نسبة الخصم يجب أن تكون بين 1% و 90%.');
      return;
    }
    const res = onCreatePromoCode({
      code: cleanedCode,
      discountPercent: pct,
      label: sanitizeText(promoLabelInput, 80),
    });
    if (res.error) {
      setPromoError(res.error);
    } else {
      setPromoError(null);
      setPromoCodeInput('');
      setPromoPercentInput('20');
      setPromoLabelInput('');
    }
  };

  if (!unlocked) {
    return (
      <article
        aria-label="قفل لوحة الإدارة"
        onFocusCapture={(e) => scrollFocusedFieldIntoView(e.target)}
        className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-[#E0E3E6] dark:border-slate-800 shadow-sm max-h-[85dvh] overflow-y-auto overscroll-contain flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#DBE1FF] dark:bg-blue-950 text-[#2563EB] flex items-center justify-center shrink-0">
              {hasAdminPin ? (
                <Lock className="w-5 h-5" aria-hidden="true" />
              ) : (
                <KeyRound className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
                  لوحة إدارة المتجر
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                    hasAdminPin
                      ? 'bg-[#EFF1F4] dark:bg-slate-800 text-[#5B5F61] dark:text-slate-300'
                      : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  {hasAdminPin ? 'مقفلة' : 'يتطلب إعداد الرمز'}
                </span>
              </div>
              <p className="text-xs text-[#5B5F61] dark:text-slate-400 mt-0.5">
                {hasAdminPin
                  ? 'محمية برمزك الشخصي المشفّر بخوارزمية SHA-256.'
                  : 'أنشئ رمزاً سرياً للوحة الإدارة للتحكم بالمنتجات وأكواد الخصم والطلبات.'}
              </p>
            </div>
          </div>

          {!promptOpen && (
            <button
              type="button"
              onClick={() => {
                setPromptOpen(true);
                setPinError(null);
                setSetupError(null);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-bold shadow-sm hover:bg-[#1D4ED8] transition-colors cursor-pointer shrink-0"
            >
              {hasAdminPin ? (
                <LockOpen className="w-4 h-4" aria-hidden="true" />
              ) : (
                <KeyRound className="w-4 h-4" aria-hidden="true" />
              )}
              لوحة الإدارة
            </button>
          )}
        </div>

        {promptOpen && !hasAdminPin && (
          <form
            onSubmit={handleSetupPinSubmit}
            aria-label="نموذج إنشاء رمز إدارة جديد"
            className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-[#191C1E] dark:text-white">
                  إنشاء رمز إدارة جديد
                </h4>
                <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                  اختر رمزاً من 4 خانات على الأقل. يتم تشفير الرمز بتقنية SHA-256 ولا يُحفظ كنص مكشوف.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSetupPin((prev) => !prev)}
                aria-label={showSetupPin ? 'إخفاء رمز الإعداد' : 'إظهار رمز الإعداد'}
                className="text-xs font-semibold text-[#5B5F61] dark:text-slate-300 hover:text-[#191C1E] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                {showSetupPin ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    إخفاء
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    إظهار
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  رمز الإدارة الجديد *
                </span>
                <input
                  type={showSetupPin ? 'text' : 'password'}
                  inputMode="numeric"
                  autoFocus
                  required
                  value={setupPinInput}
                  onChange={(e) => {
                    setSetupPinInput(e.target.value);
                    if (setupError) setSetupError(null);
                  }}
                  placeholder="4 خانات على الأقل"
                  maxLength={16}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-base sm:text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB] tracking-widest"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  تأكيد رمز الإدارة *
                </span>
                <input
                  type={showSetupPin ? 'text' : 'password'}
                  inputMode="numeric"
                  required
                  value={setupConfirmInput}
                  onChange={(e) => {
                    setSetupConfirmInput(e.target.value);
                    if (setupError) setSetupError(null);
                  }}
                  placeholder="أعد إدخال الرمز"
                  maxLength={16}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-base sm:text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB] tracking-widest"
                />
              </label>
            </div>

            {setupError && (
              <p role="alert" className="text-xs font-medium text-[#DE3730] dark:text-red-400">
                {setupError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setPromptOpen(false);
                  setSetupPinInput('');
                  setSetupConfirmInput('');
                  setSetupError(null);
                }}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs font-semibold text-[#5B5F61] dark:text-slate-300 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={setupSubmitting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-bold shadow-sm hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                {setupSubmitting ? 'جارٍ التأمين...' : 'إنشاء الرمز وفتح اللوحة'}
              </button>
            </div>
          </form>
        )}

        {promptOpen && hasAdminPin && (
          <form
            onSubmit={handlePinSubmit}
            aria-label="نموذج فتح لوحة الإدارة"
            className="flex flex-col gap-3 pt-1"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1 flex items-center gap-2 bg-[#F8FAFC] dark:bg-slate-800 rounded-xl px-3.5 py-2.5 border border-[#E0E3E6] dark:border-slate-700 focus-within:border-[#2563EB]">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                <input
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (pinError) setPinError(null);
                  }}
                  aria-label="رمز لوحة الإدارة"
                  placeholder="أدخل رمز الإدارة"
                  maxLength={16}
                  className="flex-1 bg-transparent border-0 p-0 font-mono text-base sm:text-sm text-[#191C1E] dark:text-white placeholder:text-[#5B5F61] dark:placeholder:text-slate-400 focus:outline-none tracking-widest"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((prev) => !prev)}
                  aria-label={showPin ? 'إخفاء الرمز' : 'إظهار الرمز'}
                  className="text-[#5B5F61] dark:text-slate-400 hover:text-[#191C1E] dark:hover:text-white cursor-pointer"
                >
                  {showPin ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setPromptOpen(false);
                    setPinInput('');
                    setPinError(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs font-semibold text-[#5B5F61] dark:text-slate-300 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={unlockSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-bold shadow-sm hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <LockOpen className="w-4 h-4" aria-hidden="true" />
                  {unlockSubmitting ? 'جارٍ التحقق...' : 'فتح لوحة الإدارة'}
                </button>
              </div>
            </div>

            {pinError && (
              <p role="alert" className="text-xs font-medium text-[#DE3730] dark:text-red-400">
                {pinError}
              </p>
            )}
          </form>
        )}
      </article>
    );
  }

  const activePromoCount = promoCodes.filter((p) => p.active).length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const previewSrc = prodUploadedImage ?? validateAdminImageUrl(prodImageUrl);

  return (
    <section
      aria-label="لوحة الإدارة"
      onFocusCapture={(e) => scrollFocusedFieldIntoView(e.target)}
      className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-[#E0E3E6] dark:border-slate-800 shadow-sm flex flex-col gap-5"
    >
      {/* Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E0E3E6] dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#003EA8] text-white flex items-center justify-center shadow-sm shrink-0">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl text-[#191C1E] dark:text-white">
                لوحة الإدارة
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 text-[11px] font-semibold">
                مفتوحة
              </span>
            </div>
            <p className="text-xs text-[#5B5F61] dark:text-slate-400">
              تتزامن جميع التعديلات مباشرة مع واجهة المتجر والسلة وتتبع الطلبات
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLock}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E0E3E6] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#191C1E] dark:text-slate-200 hover:bg-[#EFF1F4] dark:hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <Lock className="w-3.5 h-3.5 text-[#5B5F61] dark:text-slate-400" aria-hidden="true" />
          قفل اللوحة
        </button>
      </div>

      {/* Quick Store KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
        <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E0E3E6] dark:border-slate-700">
          <span className="block text-[11px] font-medium text-[#5B5F61] dark:text-slate-400">
            إجمالي المنتجات
          </span>
          <span className="font-display text-xl text-[#191C1E] dark:text-white">
            {products.length}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E0E3E6] dark:border-slate-700">
          <span className="block text-[11px] font-medium text-[#5B5F61] dark:text-slate-400">
            الأكواد الفعالة
          </span>
          <span className="font-display text-xl text-[#2563EB]">
            {activePromoCount} / {promoCodes.length}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E0E3E6] dark:border-slate-700">
          <span className="block text-[11px] font-medium text-[#5B5F61] dark:text-slate-400">
            طلبات العملاء
          </span>
          <span className="font-display text-xl text-[#191C1E] dark:text-white">
            {orders.length}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E0E3E6] dark:border-slate-700">
          <span className="block text-[11px] font-medium text-[#5B5F61] dark:text-slate-400">
            إجمالي المبيعات
          </span>
          <span className="font-display text-lg text-[#191C1E] dark:text-white whitespace-nowrap">
            {formatIQD(totalRevenue)}
          </span>
        </div>
      </div>

      {/* Admin Section Sub-tabs */}
      <div
        role="tablist"
        aria-label="أقسام لوحة الإدارة"
        className="flex flex-wrap items-center gap-2"
      >
        {(
          [
            { id: 'products', label: 'المنتجات', count: products.length, icon: Package },
            { id: 'promos', label: 'أكواد الخصم', count: promoCodes.length, icon: Tag },
            { id: 'orders', label: 'الطلبات', count: orders.length, icon: ReceiptText },
            { id: 'settings', label: 'التوصيل والأمان', count: null, icon: Settings },
          ] as const
        ).map((tab) => {
          const active = adminTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setAdminTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'bg-[#EFF1F4] dark:bg-slate-800 text-[#191C1E] dark:text-slate-200 hover:bg-[#E0E3E6] dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-white dark:bg-slate-700 text-[#5B5F61] dark:text-slate-300'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 1. PRODUCT MANAGER */}
      {adminTab === 'products' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
                إدارة المنتجات والمخزون
              </h3>
              <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                أضف منتجات جديدة أو عدّل الأسعار والمخزون مباشرة أو احذف المنتجات
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddProduct((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FACC15] text-[#231B00] text-xs font-bold shadow-xs hover:brightness-95 transition-all cursor-pointer"
            >
              {showAddProduct ? (
                <>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  إغلاق النموذج
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  إضافة منتج جديد
                </>
              )}
            </button>
          </div>

          {showAddProduct && (
            <form
              onSubmit={handleCreateProduct}
              aria-label="نموذج إضافة منتج جديد"
              className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#2563EB]/30 max-h-[85dvh] overflow-y-auto overscroll-contain flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-display text-lg text-[#191C1E] dark:text-white">
                  منتج تقني جديد
                </h4>
                {previewSrc && (
                  <img
                    src={previewSrc}
                    alt="معاينة صورة المنتج الجديد"
                    className="w-12 h-12 rounded-lg object-cover border border-[#E0E3E6] dark:border-slate-700"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    اسم المنتج *
                  </span>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(sanitizeTextLive(e.target.value, 120))}
                    placeholder="مثال: شاشة ستوديو 5K"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    التصنيف
                  </span>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    الماركة
                  </span>
                  <select
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  >
                    {BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    السعر (د.ع) *
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    الكمية بالمخزون *
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    التقييم (1.0 – 5.0)
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    step="0.1"
                    value={prodRating}
                    onChange={(e) => setProdRating(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                  />
                </label>
              </div>

              {/* Image URL or Local Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <label className="flex flex-col gap-1 sm:col-span-7">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    رابط الصورة HTTPS (اختياري)
                  </span>
                  <input
                    type="text"
                    inputMode="url"
                    value={prodImageUrl}
                    onChange={(e) => {
                      setProdImageUrl(e.target.value);
                      if (prodUploadedImage) setProdUploadedImage(null);
                      if (prodError) setProdError(null);
                    }}
                    placeholder="https://example.com/product.jpg"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <div className="sm:col-span-5 flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    aria-label="رفع صورة المنتج من الجهاز"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs font-semibold text-[#191C1E] dark:text-slate-200 hover:bg-[#EFF1F4] dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                    {prodUploadedImage ? 'تم رفع الصورة' : 'رفع صورة من الجهاز'}
                  </button>
                  {prodUploadedImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setProdUploadedImage(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      aria-label="إزالة الصورة المرفوعة"
                      className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-[#DE3730] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Technical Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    المعالج / المشغل
                  </span>
                  <input
                    type="text"
                    value={prodDriver}
                    onChange={(e) =>
                      setProdDriver(sanitizeTextLive(e.target.value, 120))
                    }
                    placeholder="مثال: Apple M4 Pro"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    الذاكرة / البطارية
                  </span>
                  <input
                    type="text"
                    value={prodBattery}
                    onChange={(e) =>
                      setProdBattery(sanitizeTextLive(e.target.value, 120))
                    }
                    placeholder="مثال: 16GB RAM · 24 ساعة"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    التخزين / المنافذ
                  </span>
                  <input
                    type="text"
                    value={prodStorage}
                    onChange={(e) =>
                      setProdStorage(sanitizeTextLive(e.target.value, 120))
                    }
                    placeholder="مثال: 512GB NVMe / USB-C"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    الضمان
                  </span>
                  <input
                    type="text"
                    value={prodWarranty}
                    onChange={(e) =>
                      setProdWarranty(sanitizeTextLive(e.target.value, 120))
                    }
                    placeholder="مثال: ضمان تيك لين لمدة سنتين"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>
              </div>

              {prodError && (
                <p role="alert" className="text-xs font-medium text-[#DE3730] dark:text-red-400">
                  {prodError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="px-4 py-2 rounded-full bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs font-semibold text-[#5B5F61] dark:text-slate-300 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#2563EB] text-white text-xs font-bold shadow-sm hover:bg-[#1D4ED8] transition-colors cursor-pointer"
                >
                  حفظ المنتج في المتجر
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-col gap-2.5">
            {products.map((product) => (
              <AdminProductRow
                key={product.id}
                product={product}
                onUpdateProduct={onUpdateProduct}
                onDeleteProduct={onDeleteProduct}
              />
            ))}
          </div>
        </div>
      )}

      {/* 2. PROMO CODE MANAGER */}
      {adminTab === 'promos' && (
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              إدارة أكواد الخصم
            </h3>
            <p className="text-xs text-[#5B5F61] dark:text-slate-400">
              أنشئ أكواد خصم للمتجر أو فعّلها وأوقفها مباشرة عند الدفع
            </p>
          </div>

          <form
            onSubmit={handleCreatePromo}
            aria-label="نموذج إنشاء كود خصم"
            className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <label className="flex flex-col gap-1 sm:col-span-3">
              <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                كود الخصم *
              </span>
              <input
                type="text"
                required
                value={promoCodeInput}
                onChange={(e) =>
                  setPromoCodeInput(sanitizePromoCodeInput(e.target.value))
                }
                placeholder="مثال: VIP20"
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-base sm:text-xs uppercase text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-3">
              <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                نسبة الخصم (%) *
              </span>
              <input
                type="number"
                min="1"
                max="90"
                required
                value={promoPercentInput}
                onChange={(e) => setPromoPercentInput(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-4">
              <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                وصف العرض
              </span>
              <input
                type="text"
                value={promoLabelInput}
                onChange={(e) =>
                  setPromoLabelInput(sanitizeTextLive(e.target.value, 80))
                }
                placeholder="مثال: خصم 20% لأعضاء تيك لين"
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
            </label>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#2563EB] text-white text-xs font-bold shadow-sm hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
              >
                إنشاء الكود
              </button>
            </div>
          </form>

          {promoError && (
            <p role="alert" className="text-xs font-medium text-[#DE3730] dark:text-red-400">
              {promoError}
            </p>
          )}

          <div className="flex flex-col gap-2.5">
            {promoCodes.map((promo) => (
              <article
                key={promo.code}
                className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-[#E0E3E6] dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="px-2.5 py-1 rounded-lg bg-[#DBE1FF] dark:bg-blue-950 text-[#00174B] dark:text-blue-200 font-mono text-xs font-bold">
                    {promo.code}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#191C1E] dark:text-white truncate">
                      خصم {Math.round(promo.discountRate * 100)}% · {promo.label}
                    </div>
                    <div className="text-[11px] text-[#5B5F61] dark:text-slate-400">
                      أُنشئ في {promo.createdAt} · {promo.active ? 'مفعّل عند الدفع' : 'متوقف مؤقتاً'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={promo.active}
                    aria-label={`تبديل حالة كود ${promo.code}`}
                    onClick={() => onTogglePromoCode(promo.code)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      promo.active ? 'bg-[#2563EB]' : 'bg-[#C4C7CA] dark:bg-slate-600'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                        promo.active ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeletePromoCode(promo.code)}
                    aria-label={`حذف كود الخصم ${promo.code}`}
                    className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-[#DE3730] hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 3. ORDER MANAGER */}
      {adminTab === 'orders' && (
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              إدارة طلبات العملاء
            </h3>
            <p className="text-xs text-[#5B5F61] dark:text-slate-400">
              راجع الطلبات الواردة وحدّث حالة التوصيل مباشرة
            </p>
          </div>

          {orders.length === 0 ? (
            <p className="text-sm text-[#5B5F61] dark:text-slate-400 py-6 text-center">
              لا توجد طلبات مسجلة حتى الآن.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-[#E0E3E6] dark:border-slate-700 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#2563EB]">
                          طلب #{order.id}
                        </span>
                        <span className="text-xs text-[#5B5F61] dark:text-slate-400">
                          {order.createdAt} · {formatOrderPaymentLabel(order)}
                        </span>
                      </div>
                      <p className="text-xs text-[#191C1E] dark:text-slate-200 mt-1">
                        {order.items
                          .map((i) => `${i.quantity}x ${i.name}`)
                          .join('، ')}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5B5F61] dark:text-slate-400">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#191C1E] dark:text-slate-300">
                          <MapPin className="w-3 h-3 text-[#2563EB]" aria-hidden="true" />
                          {order.customerName} · {order.governorate} ({order.address})
                        </span>
                        <span dir="ltr" className="font-mono">
                          {order.phone}
                        </span>
                        <span>توصيل: {formatIQD(order.deliveryFee)}</span>
                        {order.transactionId && (
                          <span dir="ltr" className="font-mono text-[#2563EB]">
                            {order.transactionId}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-end tabular-nums">
                      <span className="font-display text-lg text-[#191C1E] dark:text-white whitespace-nowrap">
                        {formatIQD(order.total)}
                      </span>
                      {order.promoCode && (
                        <span className="block text-[11px] font-mono text-[#2563EB]">
                          كود {order.promoCode}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E0E3E6] dark:border-slate-700">
                    <span className="text-xs font-semibold text-[#5B5F61] dark:text-slate-400">
                      حالة التوصيل:
                    </span>
                    <div
                      role="group"
                      aria-label={`حالة التوصيل للطلب ${order.id}`}
                      className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-[#E0E3E6] dark:border-slate-700"
                    >
                      {ORDER_STATUSES.map((status) => {
                        const active = order.status === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onUpdateOrderStatus(order.id, status)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? status === 'Delivered'
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : status === 'Shipped'
                                    ? 'bg-[#2563EB] text-white shadow-xs'
                                    : 'bg-[#FACC15] text-[#231B00] shadow-xs'
                                : 'text-[#5B5F61] dark:text-slate-400 hover:text-[#191C1E] dark:hover:text-white'
                            }`}
                          >
                            {ORDER_STATUS_AR[status]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. ADMIN SETTINGS / DELIVERY, PAYMENT & CHANGE ADMIN PIN */}
      {adminTab === 'settings' && (
        <div className="flex flex-col gap-5">
          {/* Iraq Delivery Fees & Electronic Payment Controls */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fee1 = Number(baghdadBasraDraft);
              const fee2 = Number(otherGovDraft);
              if (
                !Number.isFinite(fee1) ||
                fee1 < 0 ||
                fee1 > 1_000_000 ||
                !Number.isFinite(fee2) ||
                fee2 < 0 ||
                fee2 > 1_000_000
              ) {
                setSettingsError('يرجى إدخال أجور توصيل صالحة بالدينار العراقي.');
                setSettingsSavedNotice(null);
                return;
              }
              setSettingsError(null);
              onUpdateSettings({
                ...storeSettings,
                baghdadBasraFee: Math.round(fee1),
                otherGovernoratesFee: Math.round(fee2),
              });
              setSettingsSavedNotice('تم حفظ أجور التوصيل في العراق بنجاح.');
            }}
            aria-label="إعدادات التوصيل والدفع الإلكتروني"
            className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#DBE1FF] dark:bg-blue-950 text-[#2563EB] flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#191C1E] dark:text-white">
                  إعدادات التوصيل والدفع في العراق
                </h3>
                <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                  تحكم بأجور التوصيل للمحافظات العراقية وتفعيل أو إيقاف الدفع الإلكتروني
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  توصيل بغداد والبصرة (د.ع)
                </span>
                <input
                  type="number"
                  min="0"
                  max="1000000"
                  step="500"
                  required
                  value={baghdadBasraDraft}
                  onChange={(e) => {
                    setBaghdadBasraDraft(e.target.value);
                    if (settingsSavedNotice) setSettingsSavedNotice(null);
                    if (settingsError) setSettingsError(null);
                  }}
                  aria-label="أجرة التوصيل لبغداد والبصرة بالدينار العراقي"
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-sm font-semibold text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  توصيل باقي المحافظات (د.ع)
                </span>
                <input
                  type="number"
                  min="0"
                  max="1000000"
                  step="500"
                  required
                  value={otherGovDraft}
                  onChange={(e) => {
                    setOtherGovDraft(e.target.value);
                    if (settingsSavedNotice) setSettingsSavedNotice(null);
                    if (settingsError) setSettingsError(null);
                  }}
                  aria-label="أجرة التوصيل لباقي المحافظات بالدينار العراقي"
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-base sm:text-sm font-semibold text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </label>
            </div>

            {/* Electronic Payment Switch */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CreditCard className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-xs font-bold text-[#191C1E] dark:text-white">
                    تفعيل الدفع الإلكتروني (Qi Card / Mastercard / Visa)
                  </span>
                  <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
                    {storeSettings.electronicPaymentEnabled
                      ? 'متاح للعملاء عند إتمام الطلب بجانب الدفع عند الاستلام'
                      : 'متوقف حالياً — يظهر الدفع عند الاستلام فقط'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={storeSettings.electronicPaymentEnabled}
                aria-label="تفعيل الدفع الإلكتروني"
                onClick={() =>
                  onUpdateSettings({
                    ...storeSettings,
                    electronicPaymentEnabled: !storeSettings.electronicPaymentEnabled,
                  })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ${
                  storeSettings.electronicPaymentEnabled
                    ? 'bg-[#2563EB]'
                    : 'bg-[#C4C7CA] dark:bg-slate-600'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-150 ${
                    storeSettings.electronicPaymentEnabled
                      ? 'translate-x-5 rtl:-translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settingsError && (
              <p role="alert" className="text-xs font-medium text-[#DE3730] dark:text-red-400">
                {settingsError}
              </p>
            )}

            {settingsSavedNotice && (
              <p
                role="status"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                {settingsSavedNotice}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-bold shadow-sm hover:bg-[#1D4ED8] transition-colors cursor-pointer"
              >
                حفظ إعدادات التوصيل والدفع
              </button>
            </div>
          </form>

          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
                إعدادات أمان الإدارة
              </h3>
              <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                حدّث رمز الدخول للوحة الإدارة. يتم تشفير الرمز محلياً بتقنية Web Crypto SHA-256.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowChangePins((prev) => !prev)}
              aria-label={showChangePins ? 'إخفاء حقول الرمز' : 'إظهار حقول الرمز'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF1F4] dark:bg-slate-800 text-xs font-semibold text-[#191C1E] dark:text-slate-200 cursor-pointer shrink-0"
            >
              {showChangePins ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  إخفاء
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  إظهار
                </>
              )}
            </button>
          </div>

          <form
            onSubmit={handleChangePinSubmit}
            aria-label="نموذج تغيير رمز الإدارة"
            className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#DBE1FF] dark:bg-blue-950 text-[#2563EB] flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#191C1E] dark:text-white">
                  تغيير رمز الإدارة
                </h4>
                <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                  أدخل الرمز الحالي متبوعاً بالرمز الجديد وتأكيده
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  الرمز الحالي *
                </span>
                <input
                  type={showChangePins ? 'text' : 'password'}
                  inputMode="numeric"
                  required
                  value={currentPinInput}
                  onChange={(e) => {
                    setCurrentPinInput(e.target.value);
                    if (changePinError) setChangePinError(null);
                    if (changePinSuccess) setChangePinSuccess(null);
                  }}
                  placeholder="الرمز الحالي"
                  maxLength={16}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-base sm:text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB] tracking-widest"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  الرمز الجديد *
                </span>
                <input
                  type={showChangePins ? 'text' : 'password'}
                  inputMode="numeric"
                  required
                  value={newPinInput}
                  onChange={(e) => {
                    setNewPinInput(e.target.value);
                    if (changePinError) setChangePinError(null);
                    if (changePinSuccess) setChangePinSuccess(null);
                  }}
                  placeholder="4 خانات على الأقل"
                  maxLength={16}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-base sm:text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB] tracking-widest"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  تأكيد الرمز الجديد *
                </span>
                <input
                  type={showChangePins ? 'text' : 'password'}
                  inputMode="numeric"
                  required
                  value={confirmNewPinInput}
                  onChange={(e) => {
                    setConfirmNewPinInput(e.target.value);
                    if (changePinError) setChangePinError(null);
                    if (changePinSuccess) setChangePinSuccess(null);
                  }}
                  placeholder="تأكيد الرمز الجديد"
                  maxLength={16}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-base sm:text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB] tracking-widest"
                />
              </label>
            </div>

            {changePinError && (
              <p role="alert" className="text-xs font-medium text-[#DE3730] dark:text-red-400">
                {changePinError}
              </p>
            )}

            {changePinSuccess && (
              <p
                role="status"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                {changePinSuccess}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={changeSubmitting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-bold shadow-sm hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                {changeSubmitting ? 'جارٍ التحديث...' : 'تحديث رمز الإدارة'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
