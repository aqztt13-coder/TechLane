import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Lock,
  LockOpen,
  Package,
  Plus,
  ReceiptText,
  Settings,
  ShieldCheck,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { BRANDS, CATEGORIES } from '../data/catalog';
import { sanitizeImageUrl } from '../services/storeService';
import type {
  NewProductInput,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  PromoCode,
} from '../types/store';
import { formatCurrency } from '../utils/storeLogic';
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
}

const PRODUCT_CATEGORIES = CATEGORIES.filter(
  (c): c is ProductCategory => c !== 'All Tech'
);

const ORDER_STATUSES: OrderStatus[] = ['Processing', 'Shipped', 'Delivered'];

async function readAndCompressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data.'));
        return;
      }
      // Keep SVG or compact images directly
      if (file.type === 'image/svg+xml' || result.length <= 160_000) {
        resolve(result);
        return;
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
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(result);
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
  const [priceDraft, setPriceDraft] = useState(String(product.price));
  const [stockDraft, setStockDraft] = useState(String(product.stock));

  useEffect(() => {
    setPriceDraft(String(product.price));
  }, [product.price]);

  useEffect(() => {
    setStockDraft(String(product.stock));
  }, [product.stock]);

  const handlePriceChange = (val: string) => {
    setPriceDraft(val);
    const parsed = Number(val);
    if (val.trim() !== '' && Number.isFinite(parsed) && parsed > 0) {
      onUpdateProduct(product.id, { price: parsed });
    }
  };

  const handlePriceBlur = () => {
    const parsed = Number(priceDraft);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setPriceDraft(String(product.price));
    } else {
      setPriceDraft(String(Number(parsed.toFixed(2))));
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
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5B5F61] dark:text-slate-400">
            Price ($)
          </span>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={priceDraft}
            onChange={(e) => handlePriceChange(e.target.value)}
            onBlur={handlePriceBlur}
            aria-label={`Price for ${product.name}`}
            className="w-24 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs font-semibold text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
          />
        </label>

        <label className="flex flex-col gap-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5B5F61] dark:text-slate-400">
            Stock
          </span>
          <input
            type="number"
            min="0"
            step="1"
            value={stockDraft}
            onChange={(e) => handleStockChange(e.target.value)}
            onBlur={handleStockBlur}
            aria-label={`Stock for ${product.name}`}
            className="w-20 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs font-semibold text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
          />
        </label>

        <button
          type="button"
          onClick={() => onDeleteProduct(product.id)}
          aria-label={`Delete ${product.name}`}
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

  const [adminTab, setAdminTab] = useState<AdminTab>('products');

  // Product Manager add form state
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('Apple');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('Accessories');
  const [prodPrice, setProdPrice] = useState('149');
  const [prodStock, setProdStock] = useState('12');
  const [prodRating, setProdRating] = useState('4.8');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodUploadedImage, setProdUploadedImage] = useState<string | null>(null);
  const [prodDriver, setProdDriver] = useState('');
  const [prodBattery, setProdBattery] = useState('');
  const [prodStorage, setProdStorage] = useState('');
  const [prodWarranty, setProdWarranty] = useState('1-Year TechLane Care');
  const [prodError, setProdError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Promo Code Manager add form state
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoPercentInput, setPromoPercentInput] = useState('20');
  const [promoLabelInput, setPromoLabelInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);

  useEffect(() => {
    if (!unlocked) {
      setPromptOpen(false);
      setChangePinError(null);
      setChangePinSuccess(null);
      setCurrentPinInput('');
      setNewPinInput('');
      setConfirmNewPinInput('');
      setShowChangePins(false);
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
      setSetupError(res.error ?? 'Could not create Admin PIN.');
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
      setPinError('Incorrect Admin PIN. Please try again.');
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
      setChangePinSuccess('Admin PIN updated and securely hashed.');
    } else {
      setChangePinError(res.error ?? 'Unable to update Admin PIN.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProdError('Please choose a valid image file (PNG, JPG, WebP, or SVG).');
      return;
    }
    try {
      const dataUrl = await readAndCompressImageFile(file);
      setProdUploadedImage(dataUrl);
      setProdError(null);
    } catch {
      setProdError('Could not read the selected image file.');
    }
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = prodName.trim();
    const parsedPrice = Number(prodPrice);
    const parsedStock = Number(prodStock);
    const parsedRating = Number(prodRating);

    if (!trimmedName) {
      setProdError('Enter a product title.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setProdError('Enter a valid price greater than $0.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setProdError('Stock count cannot be negative.');
      return;
    }

    const candidateImg = prodUploadedImage ?? prodImageUrl.trim();
    const safeImg = sanitizeImageUrl(candidateImg);
    if (candidateImg && !safeImg) {
      setProdError('Image URL must start with https://, http://, /, or be a local upload.');
      return;
    }

    onAddProduct({
      name: trimmedName,
      brand: prodBrand.trim() || 'TechLane',
      category: prodCategory,
      price: parsedPrice,
      stock: Math.round(parsedStock),
      rating: Number.isFinite(parsedRating) ? parsedRating : 4.8,
      image: safeImg,
      specs: {
        processorOrDriver: prodDriver.trim() || 'Custom Silicon / Driver',
        memoryOrBattery: prodBattery.trim() || 'All-Day Power',
        storageOrOutput: prodStorage.trim() || 'USB-C / High-Speed',
        warranty: prodWarranty.trim() || '1-Year TechLane Care',
      },
    });

    // Reset form
    setProdName('');
    setProdPrice('149');
    setProdStock('12');
    setProdRating('4.8');
    setProdImageUrl('');
    setProdUploadedImage(null);
    setProdDriver('');
    setProdBattery('');
    setProdStorage('');
    setProdWarranty('1-Year TechLane Care');
    setProdError(null);
    setShowAddProduct(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const pct = Number(promoPercentInput);
    if (!Number.isFinite(pct) || pct < 1 || pct > 90) {
      setPromoError('Discount percentage must be between 1% and 90%.');
      return;
    }
    const res = onCreatePromoCode({
      code: promoCodeInput,
      discountPercent: pct,
      label: promoLabelInput,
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
        aria-label="Admin Dashboard Lock"
        className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-[#E0E3E6] dark:border-slate-800 shadow-sm flex flex-col gap-4"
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
                  Store Admin Dashboard
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                    hasAdminPin
                      ? 'bg-[#EFF1F4] dark:bg-slate-800 text-[#5B5F61] dark:text-slate-300'
                      : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  {hasAdminPin ? 'Locked' : 'Setup Required'}
                </span>
              </div>
              <p className="text-xs text-[#5B5F61] dark:text-slate-400 mt-0.5">
                {hasAdminPin
                  ? 'Protected by your custom SHA-256 encrypted Admin PIN.'
                  : 'Create an Admin PIN to manage products, promo codes, and orders.'}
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
              Admin
            </button>
          )}
        </div>

        {promptOpen && !hasAdminPin && (
          <form
            onSubmit={handleSetupPinSubmit}
            aria-label="Create New Admin PIN Form"
            className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-[#191C1E] dark:text-white">
                  Create a New Admin PIN
                </h4>
                <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                  Choose a 4+ character PIN. Your PIN is encrypted with SHA-256 and never stored in plain text.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSetupPin((prev) => !prev)}
                aria-label={showSetupPin ? 'Hide setup PINs' : 'Show setup PINs'}
                className="text-xs font-semibold text-[#5B5F61] dark:text-slate-300 hover:text-[#191C1E] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                {showSetupPin ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    Hide
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    Show
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  New Admin PIN *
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
                  placeholder="Min 4 characters"
                  maxLength={16}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB] tracking-widest"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  Confirm Admin PIN *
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
                  placeholder="Re-enter PIN"
                  maxLength={16}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB] tracking-widest"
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
                Cancel
              </button>
              <button
                type="submit"
                disabled={setupSubmitting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-bold shadow-sm hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                {setupSubmitting ? 'Securing...' : 'Create PIN & Open Admin'}
              </button>
            </div>
          </form>
        )}

        {promptOpen && hasAdminPin && (
          <form
            onSubmit={handlePinSubmit}
            aria-label="Unlock Admin Form"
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
                  aria-label="Admin PIN"
                  placeholder="Enter your Admin PIN"
                  maxLength={16}
                  className="flex-1 bg-transparent border-0 p-0 font-mono text-sm text-[#191C1E] dark:text-white placeholder:text-[#5B5F61] dark:placeholder:text-slate-400 focus:outline-none tracking-widest"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((prev) => !prev)}
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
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
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={unlockSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-bold shadow-sm hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <LockOpen className="w-4 h-4" aria-hidden="true" />
                  {unlockSubmitting ? 'Verifying...' : 'Unlock Admin'}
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
  const previewSrc = prodUploadedImage ?? sanitizeImageUrl(prodImageUrl);

  return (
    <section
      aria-label="Admin Dashboard"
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
                Admin Dashboard
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 text-[11px] font-semibold">
                Unlocked
              </span>
            </div>
            <p className="text-xs text-[#5B5F61] dark:text-slate-400">
              Changes sync live across storefront, cart, and order tracking
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLock}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E0E3E6] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#191C1E] dark:text-slate-200 hover:bg-[#EFF1F4] dark:hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <Lock className="w-3.5 h-3.5 text-[#5B5F61] dark:text-slate-400" aria-hidden="true" />
          Lock Admin
        </button>
      </div>

      {/* Quick Store KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
        <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E0E3E6] dark:border-slate-700">
          <span className="block text-[11px] font-medium text-[#5B5F61] dark:text-slate-400">
            Catalog Products
          </span>
          <span className="font-display text-xl text-[#191C1E] dark:text-white">
            {products.length}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E0E3E6] dark:border-slate-700">
          <span className="block text-[11px] font-medium text-[#5B5F61] dark:text-slate-400">
            Active Promos
          </span>
          <span className="font-display text-xl text-[#2563EB]">
            {activePromoCount} / {promoCodes.length}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E0E3E6] dark:border-slate-700">
          <span className="block text-[11px] font-medium text-[#5B5F61] dark:text-slate-400">
            Customer Orders
          </span>
          <span className="font-display text-xl text-[#191C1E] dark:text-white">
            {orders.length}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E0E3E6] dark:border-slate-700">
          <span className="block text-[11px] font-medium text-[#5B5F61] dark:text-slate-400">
            Store Revenue
          </span>
          <span className="font-display text-xl text-[#191C1E] dark:text-white">
            {formatCurrency(totalRevenue)}
          </span>
        </div>
      </div>

      {/* Admin Section Sub-tabs */}
      <div
        role="tablist"
        aria-label="Admin Management Sections"
        className="flex flex-wrap items-center gap-2"
      >
        {(
          [
            { id: 'products', label: 'Products', count: products.length, icon: Package },
            { id: 'promos', label: 'Promo Codes', count: promoCodes.length, icon: Tag },
            { id: 'orders', label: 'Orders', count: orders.length, icon: ReceiptText },
            { id: 'settings', label: 'Settings', count: null, icon: Settings },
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
                Product Inventory Manager
              </h3>
              <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                Add new electronics, adjust prices or stock inline, or remove items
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
                  Close Form
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add New Product
                </>
              )}
            </button>
          </div>

          {showAddProduct && (
            <form
              onSubmit={handleCreateProduct}
              aria-label="Add New Product Form"
              className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#2563EB]/30 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-display text-lg text-[#191C1E] dark:text-white">
                  New Tech Product
                </h4>
                {previewSrc && (
                  <img
                    src={previewSrc}
                    alt="New product preview"
                    className="w-12 h-12 rounded-lg object-cover border border-[#E0E3E6] dark:border-slate-700"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    Title *
                  </span>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="e.g. Studio Display 5K"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    Category
                  </span>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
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
                    Brand
                  </span>
                  <select
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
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
                    Price ($) *
                  </span>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    Stock Count *
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    Rating (1.0 – 5.0)
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    step="0.1"
                    value={prodRating}
                    onChange={(e) => setProdRating(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                  />
                </label>
              </div>

              {/* Image URL or Local Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <label className="flex flex-col gap-1 sm:col-span-7">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    Image URL (optional)
                  </span>
                  <input
                    type="text"
                    value={prodImageUrl}
                    onChange={(e) => {
                      setProdImageUrl(e.target.value);
                      if (prodUploadedImage) setProdUploadedImage(null);
                    }}
                    placeholder="https://... or /src/assets/images/..."
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <div className="sm:col-span-5 flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    aria-label="Upload product image file"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs font-semibold text-[#191C1E] dark:text-slate-200 hover:bg-[#EFF1F4] dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                    {prodUploadedImage ? 'Image Uploaded' : 'Upload Local Image'}
                  </button>
                  {prodUploadedImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setProdUploadedImage(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      aria-label="Clear uploaded image"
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
                    Processor / Driver Spec
                  </span>
                  <input
                    type="text"
                    value={prodDriver}
                    onChange={(e) => setProdDriver(e.target.value)}
                    placeholder="e.g. Apple M4 Pro / 40mm Neodymium"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    Memory / Battery Spec
                  </span>
                  <input
                    type="text"
                    value={prodBattery}
                    onChange={(e) => setProdBattery(e.target.value)}
                    placeholder="e.g. 16GB RAM · 24hr Battery"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    Storage / Output Spec
                  </span>
                  <input
                    type="text"
                    value={prodStorage}
                    onChange={(e) => setProdStorage(e.target.value)}
                    placeholder="e.g. 512GB NVMe / USB-C PD"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                    Warranty Spec
                  </span>
                  <input
                    type="text"
                    value={prodWarranty}
                    onChange={(e) => setProdWarranty(e.target.value)}
                    placeholder="e.g. 2-Year Official Warranty"
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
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
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#2563EB] text-white text-xs font-bold shadow-sm hover:bg-[#1D4ED8] transition-colors cursor-pointer"
                >
                  Save Product to Catalog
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
              Promo Code Manager
            </h3>
            <p className="text-xs text-[#5B5F61] dark:text-slate-400">
              Create storewide discount codes or toggle them active/inactive for cart checkout
            </p>
          </div>

          <form
            onSubmit={handleCreatePromo}
            aria-label="Create Promo Code Form"
            className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <label className="flex flex-col gap-1 sm:col-span-3">
              <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                Promo Code *
              </span>
              <input
                type="text"
                required
                value={promoCodeInput}
                onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                placeholder="e.g. VIP20"
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-xs uppercase text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-3">
              <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                Discount (%) *
              </span>
              <input
                type="number"
                min="1"
                max="90"
                required
                value={promoPercentInput}
                onChange={(e) => setPromoPercentInput(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-4">
              <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                Description Label
              </span>
              <input
                type="text"
                value={promoLabelInput}
                onChange={(e) => setPromoLabelInput(e.target.value)}
                placeholder="e.g. 20% OFF VIP Members"
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 text-xs text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
            </label>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#2563EB] text-white text-xs font-bold shadow-sm hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
              >
                Create Code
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
                      {Math.round(promo.discountRate * 100)}% OFF · {promo.label}
                    </div>
                    <div className="text-[11px] text-[#5B5F61] dark:text-slate-400">
                      Created {promo.createdAt} · {promo.active ? 'Active at checkout' : 'Paused'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={promo.active}
                    aria-label={`Toggle ${promo.code} active status`}
                    onClick={() => onTogglePromoCode(promo.code)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      promo.active ? 'bg-[#2563EB]' : 'bg-[#C4C7CA] dark:bg-slate-600'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                        promo.active ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeletePromoCode(promo.code)}
                    aria-label={`Delete promo code ${promo.code}`}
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
              Customer Order Manager
            </h3>
            <p className="text-xs text-[#5B5F61] dark:text-slate-400">
              Inspect incoming customer orders and update live fulfillment status
            </p>
          </div>

          {orders.length === 0 ? (
            <p className="text-sm text-[#5B5F61] dark:text-slate-400 py-6 text-center">
              No customer orders have been placed yet.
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
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#2563EB]">
                          Order #{order.id}
                        </span>
                        <span className="text-xs text-[#5B5F61] dark:text-slate-400">
                          {order.createdAt} · {order.paymentMethod}
                        </span>
                      </div>
                      <p className="text-xs text-[#191C1E] dark:text-slate-200 mt-1">
                        {order.items
                          .map((i) => `${i.quantity}x ${i.name}`)
                          .join(', ')}
                      </p>
                    </div>

                    <div className="text-right tabular-nums">
                      <span className="font-display text-lg text-[#191C1E] dark:text-white">
                        {formatCurrency(order.total)}
                      </span>
                      {order.promoCode && (
                        <span className="block text-[11px] font-mono text-[#2563EB]">
                          Promo {order.promoCode}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E0E3E6] dark:border-slate-700">
                    <span className="text-xs font-semibold text-[#5B5F61] dark:text-slate-400">
                      Delivery Status:
                    </span>
                    <div
                      role="group"
                      aria-label={`Delivery status for Order ${order.id}`}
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
                            {status}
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

      {/* 4. ADMIN SETTINGS / CHANGE ADMIN PIN */}
      {adminTab === 'settings' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
                Admin Security Settings
              </h3>
              <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                Update your store Admin PIN. Credentials are salted and hashed locally via Web Crypto SHA-256.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowChangePins((prev) => !prev)}
              aria-label={showChangePins ? 'Hide PIN inputs' : 'Show PIN inputs'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF1F4] dark:bg-slate-800 text-xs font-semibold text-[#191C1E] dark:text-slate-200 cursor-pointer shrink-0"
            >
              {showChangePins ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  Hide
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Show
                </>
              )}
            </button>
          </div>

          <form
            onSubmit={handleChangePinSubmit}
            aria-label="Change Admin PIN Form"
            className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#DBE1FF] dark:bg-blue-950 text-[#2563EB] flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#191C1E] dark:text-white">
                  Change Admin PIN
                </h4>
                <p className="text-xs text-[#5B5F61] dark:text-slate-400">
                  Enter your current PIN followed by your new PIN and confirmation
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  Current PIN *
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
                  placeholder="Current PIN"
                  maxLength={16}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB] tracking-widest"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  New PIN *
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
                  placeholder="Min 4 characters"
                  maxLength={16}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB] tracking-widest"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200">
                  Confirm New PIN *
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
                  placeholder="Confirm new PIN"
                  maxLength={16}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E0E3E6] dark:border-slate-700 font-mono text-sm text-[#191C1E] dark:text-white focus:outline-none focus:border-[#2563EB] tracking-widest"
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
                {changeSubmitting ? 'Updating PIN...' : 'Update Admin PIN'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
