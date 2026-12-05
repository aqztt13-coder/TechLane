import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Gamepad2,
  Headphones,
  Heart,
  Home,
  Laptop,
  ReceiptText,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Usb,
  User,
  Watch,
  WifiOff,
  X,
} from 'lucide-react';
import { CartSheet } from './components/CartSheet';
import { FavoritesView } from './components/FavoritesView';
import { FilterDrawer } from './components/FilterDrawer';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { InstallModal } from './components/InstallModal';
import { OrdersView } from './components/OrdersView';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProfileView } from './components/ProfileView';
import { CATEGORIES } from './data/catalog';
import { useMobileKeyboard } from './hooks/useMobileKeyboard';
import { usePWA } from './hooks/usePWA';
import { storeService } from './services/storeService';
import { scrollFocusedFieldIntoView } from './utils/keyboard';
import type {
  ActiveTab,
  CardNetwork,
  CartItem,
  Category,
  CheckoutCustomerDetails,
  FilterState,
  NewProductInput,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  PromoCode,
  StoreSettings,
} from './types/store';
import {
  DEFAULT_FILTERS,
  addOrIncrementCartItem,
  calculateCartTotals,
  countActiveFilters,
  filterAndSortProducts,
  formatIQD,
  reconcileCartWithCatalog,
  updateCartItemQuantity,
  validateCheckoutDetails,
} from './utils/storeLogic';
import { sanitizeSearchQuery } from './utils/security';

const ORDER_STATUS_AR: Record<OrderStatus, string> = {
  Processing: 'قيد التجهيز',
  Shipped: 'تم الشحن',
  Delivered: 'تم التوصيل',
};

function getCategoryIcon(category: Category) {
  switch (category) {
    case 'هواتف ذكية':
      return Smartphone;
    case 'لابتوبات':
      return Laptop;
    case 'سماعات وصوتيات':
      return Headphones;
    case 'ساعات ذكية':
      return Watch;
    case 'ألعاب':
      return Gamepad2;
    case 'إكسسوارات':
      return Usb;
    case 'الكل':
    default:
      return Sparkles;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [products, setProducts] = useState<Product[]>(() => storeService.getProducts());
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>(() =>
    storeService.getPromoCodes()
  );
  const [cart, setCart] = useState<CartItem[]>(() => storeService.getCart());
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    storeService.getFavorites()
  );
  const [orders, setOrders] = useState<Order[]>(() => storeService.getOrders());
  const [promoCode, setPromoCode] = useState<string | null>(() =>
    storeService.getAppliedPromo()
  );
  const [darkMode, setDarkMode] = useState<boolean>(() => storeService.getDarkMode());
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() =>
    storeService.getSettings()
  );
  const [hasAdminPin, setHasAdminPin] = useState<boolean>(() =>
    storeService.hasAdminPin()
  );
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(() =>
    storeService.isAdminUnlocked()
  );

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const catalogRef = useRef<HTMLElement | null>(null);
  const pwa = usePWA();
  const isKeyboardVisible = useMobileKeyboard();

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    storeService.saveDarkMode(darkMode);
  }, [darkMode]);

  useEffect(() => {
    storeService.saveCart(cart);
  }, [cart]);

  useEffect(() => {
    storeService.saveFavorites(favoriteIds);
  }, [favoriteIds]);

  useEffect(() => {
    storeService.saveAppliedPromo(promoCode);
  }, [promoCode]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, filters),
    [products, filters]
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters]
  );

  const cartTotals = useMemo(
    () => calculateCartTotals(cart, promoCode, promoCodes, products),
    [cart, promoCode, promoCodes, products]
  );

  const handleToggleFavorite = (productId: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      showToast(exists ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة');
      return next;
    });
  };

  const handleAddToCart = (
    product: Product,
    color: string,
    capacity: string
  ) => {
    const canonicalProduct =
      products.find((p) => p.id === product.id) ?? product;
    if (canonicalProduct.stock <= 0) {
      showToast(`${canonicalProduct.name} نفذ من المخزون حالياً`);
      return;
    }
    setCart((prev) =>
      addOrIncrementCartItem(prev, canonicalProduct, color, capacity, 1)
    );
    setSelectedProduct(null);
    showToast(`تمت إضافة ${canonicalProduct.name} إلى السلة`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) => {
      const target = prev.find((item) => item.key === key);
      const maxStock = target
        ? products.find((p) => p.id === target.productId)?.stock
        : undefined;
      return updateCartItemQuantity(prev, key, delta, maxStock);
    });
  };

  const handleCheckout = (
    paymentMethod: PaymentMethod,
    customer: CheckoutCustomerDetails,
    paymentMeta?: { cardNetwork: CardNetwork; transactionId: string }
  ): Order | null => {
    const canonicalProducts = storeService.getProducts();
    const canonicalPromos = storeService.getPromoCodes();
    const canonicalSettings = storeService.getSettings();
    const verifiedCart = reconcileCartWithCatalog(cart, canonicalProducts);
    if (verifiedCart.length === 0) {
      setCart([]);
      return null;
    }

    const customerCheck = validateCheckoutDetails(customer);
    if (!customerCheck.valid || !customerCheck.sanitized) {
      showToast('يرجى التحقق من بيانات التوصيل ورقم الهاتف العراقي');
      return null;
    }

    const effectiveMethod: PaymentMethod =
      paymentMethod === 'ElectronicCard' &&
      canonicalSettings.electronicPaymentEnabled
        ? 'ElectronicCard'
        : 'COD';

    const totals = calculateCartTotals(
      verifiedCart,
      promoCode,
      canonicalPromos,
      canonicalProducts,
      customerCheck.sanitized.governorate,
      canonicalSettings
    );
    const orderNumber = `TL-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: orderNumber,
      createdAt: new Date().toLocaleDateString('ar-IQ-u-nu-latn', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      status: 'Processing',
      paymentMethod: effectiveMethod,
      ...(effectiveMethod === 'ElectronicCard' && paymentMeta
        ? {
            cardNetwork: paymentMeta.cardNetwork,
            transactionId: paymentMeta.transactionId,
          }
        : {}),
      customerName: customerCheck.sanitized.fullName,
      governorate: customerCheck.sanitized.governorate,
      address: customerCheck.sanitized.address,
      phone: customerCheck.sanitized.phone,
      promoCode: totals.discount > 0 ? promoCode : null,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      items: verifiedCart.map((item) => ({
        productId: item.productId,
        name: item.name,
        variant: `${item.selectedColor} · ${item.selectedCapacity}`,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    };
    const nextOrders = storeService.createOrder(newOrder);
    setOrders(nextOrders);
    setCart([]);
    setPromoCode(null);
    return newOrder;
  };

  const handleReorder = (order: Order) => {
    let nextCart = [...cart];
    for (const item of order.items) {
      const product = products.find((p) => p.id === item.productId);
      if (product && product.stock > 0) {
        const [color, cap] = item.variant.split(' · ');
        nextCart = addOrIncrementCartItem(
          nextCart,
          product,
          color || product.colors[0].name,
          cap || product.capacities[0],
          item.quantity
        );
      }
    }
    setCart(nextCart);
    setCartOpen(true);
    showToast(`تمت إضافة منتجات الطلب #${order.id} إلى السلة`);
  };

  const handleTriggerInstall = async () => {
    if (pwa.isInstallable) {
      const outcome = await pwa.install();
      if (outcome === 'accepted') {
        showToast('تم تثبيت تطبيق تيك لين بنجاح');
      }
    } else {
      setInstallModalOpen(true);
    }
  };

  const handleShopPromo = (category: Category, code?: string) => {
    setFilters((prev) => ({ ...prev, category }));
    if (code) {
      const activePromo = promoCodes.find(
        (p) => p.code.toUpperCase() === code.toUpperCase() && p.active
      );
      if (activePromo) {
        setPromoCode(activePromo.code);
        showToast(
          `تم تطبيق كود ${activePromo.code} (خصم ${Math.round(
            activePromo.discountRate * 100
          )}%) على السلة`
        );
      }
    }
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetDemo = () => {
    const reset = storeService.resetAllData();
    setProducts(reset.products);
    setPromoCodes(reset.promoCodes);
    setCart(reset.cart);
    setFavoriteIds(reset.favoriteIds);
    setOrders(reset.orders);
    setPromoCode(reset.appliedPromo);
    setStoreSettings(reset.settings);
    setFilters(DEFAULT_FILTERS);
    showToast('تمت استعادة بيانات المتجر الافتراضية');
  };

  const handleUpdateSettings = (nextSettings: StoreSettings) => {
    const saved = storeService.saveSettings(nextSettings);
    setStoreSettings(saved);
    showToast('تم تحديث إعدادات التوصيل والدفع');
  };

  // Admin Handlers via storeService
  const handleSetupAdminPin = async (
    pin: string,
    confirmPin: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await storeService.setupAdminPin(pin, confirmPin);
    if (res.ok) {
      setHasAdminPin(true);
      setAdminUnlocked(true);
      showToast('تم إنشاء رمز لوحة الإدارة وفتحها بنجاح');
    }
    return res;
  };

  const handleUnlockAdmin = async (pin: string): Promise<boolean> => {
    const valid = await storeService.verifyAdminPin(pin);
    if (valid) {
      storeService.setAdminUnlocked(true);
      setAdminUnlocked(true);
      showToast('تم فتح لوحة الإدارة');
    }
    return valid;
  };

  const handleChangeAdminPin = async (
    currentPin: string,
    newPin: string,
    confirmPin: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await storeService.changeAdminPin(currentPin, newPin, confirmPin);
    if (res.ok) {
      showToast('تم تحديث رمز لوحة الإدارة بنجاح');
    }
    return res;
  };

  const handleLockAdmin = () => {
    storeService.setAdminUnlocked(false);
    setAdminUnlocked(false);
    showToast('تم قفل لوحة الإدارة');
  };

  const handleAddProduct = (input: NewProductInput) => {
    const next = storeService.addProduct(input);
    setProducts(next);
    showToast(`تمت إضافة "${input.name}" إلى المتجر`);
  };

  const handleUpdateProduct = (
    productId: string,
    patch: Partial<Pick<Product, 'price' | 'stock'>>
  ) => {
    const next = storeService.updateProduct(productId, patch);
    setProducts(next);
    if (patch.price !== undefined) {
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId
            ? { ...item, unitPrice: Math.max(1, Math.round(patch.price!)) }
            : item
        )
      );
    }
  };

  const handleDeleteProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    const next = storeService.deleteProduct(productId);
    setProducts(next);
    setFavoriteIds((prev) => prev.filter((id) => id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    if (selectedProduct?.id === productId) {
      setSelectedProduct(null);
    }
    if (target) {
      showToast(`تم حذف "${target.name}"`);
    }
  };

  const handleCreatePromoCode = (input: {
    code: string;
    discountPercent: number;
    label?: string;
  }) => {
    const res = storeService.createPromoCode(input);
    setPromoCodes(res.promoCodes);
    if (!res.error) {
      showToast(`تم إنشاء كود الخصم ${input.code.trim().toUpperCase()}`);
    }
    return { error: res.error };
  };

  const handleTogglePromoCode = (code: string) => {
    const next = storeService.togglePromoCode(code);
    setPromoCodes(next);
    const toggled = next.find((p) => p.code === code.toUpperCase());
    if (toggled && !toggled.active && promoCode === toggled.code) {
      setPromoCode(null);
    }
    showToast(
      toggled
        ? `${toggled.code}: ${toggled.active ? 'مفعّل الآن' : 'تم إيقافه مؤقتاً'}`
        : 'تم تحديث كود الخصم'
    );
  };

  const handleDeletePromoCode = (code: string) => {
    const next = storeService.deletePromoCode(code);
    setPromoCodes(next);
    if (promoCode === code.toUpperCase()) {
      setPromoCode(null);
    }
    showToast(`تم حذف كود الخصم ${code}`);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    const next = storeService.updateOrderStatus(orderId, status);
    setOrders(next);
    showToast(`تم تحديث حالة الطلب #${orderId} إلى ${ORDER_STATUS_AR[status]}`);
  };

  const isFiltered =
    filters.category !== 'الكل' ||
    filters.searchQuery.trim().length > 0 ||
    activeFilterCount > 0;

  return (
    <div className="min-h-[100dvh] w-full bg-[#F8FAFC] dark:bg-slate-950 text-[#191C1E] dark:text-slate-100 transition-colors">
      {/* Desktop Header (>= 1024px) */}
      <div className="hidden lg:block">
        <Header
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          searchQuery={filters.searchQuery}
          onSearchChange={(q) =>
            setFilters((prev) => ({
              ...prev,
              searchQuery: sanitizeSearchQuery(q),
            }))
          }
          onOpenFilter={() => setFilterOpen(true)}
          activeFilterCount={activeFilterCount}
          cartCount={cartTotals.itemCount}
          cartTotal={cartTotals.total}
          onOpenCart={() => setCartOpen(true)}
          favoritesCount={favoriteIds.length}
          isOnline={pwa.isOnline}
          isInstalled={pwa.isInstalled}
          onTriggerInstall={handleTriggerInstall}
        />
      </div>

      {/* Main Fluid Responsive Container */}
      <div
        className={`min-h-[100dvh] lg:min-h-[calc(100dvh-72px)] w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 overflow-x-hidden ${
          isKeyboardVisible ? 'pb-8' : 'pb-36'
        } lg:pb-12 flex flex-col`}
      >
        {/* Mobile Header (< 1024px) */}
        <div className="lg:hidden">
          <Header
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            searchQuery={filters.searchQuery}
            onSearchChange={(q) =>
              setFilters((prev) => ({
                ...prev,
                searchQuery: sanitizeSearchQuery(q),
              }))
            }
            onOpenFilter={() => setFilterOpen(true)}
            activeFilterCount={activeFilterCount}
            cartCount={cartTotals.itemCount}
            cartTotal={cartTotals.total}
            onOpenCart={() => setCartOpen(true)}
            favoritesCount={favoriteIds.length}
            isOnline={pwa.isOnline}
            isInstalled={pwa.isInstalled}
            onTriggerInstall={handleTriggerInstall}
          />
        </div>

        <main className="flex-1 flex flex-col gap-5 sm:gap-6 pt-2 lg:pt-6">
          {activeTab === 'home' && (
            <>
              {/* Mobile Search Input + Square Royal Blue Filter Button (< 1024px) */}
              <section aria-label="البحث عن المنتجات" className="lg:hidden flex items-center gap-2.5">
                <div className="flex-1 flex items-center gap-2 bg-white dark:bg-slate-900 rounded-full px-4 py-3 shadow-sm border border-[#E0E3E6] dark:border-slate-800 focus-within:border-[#2563EB]">
                  <Search className="w-4 h-4 text-[#5B5F61] dark:text-slate-400 shrink-0" aria-hidden="true" />
                  <input
                    type="search"
                    value={filters.searchQuery}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        searchQuery: sanitizeSearchQuery(e.target.value),
                      }))
                    }
                    onFocus={(e) => scrollFocusedFieldIntoView(e.currentTarget)}
                    aria-label="ابحث عن منتج إلكتروني"
                    placeholder="ابحث عن منتج إلكتروني..."
                    className="w-full bg-transparent border-0 p-0 text-base sm:text-sm text-[#191C1E] dark:text-slate-100 placeholder:text-[#5B5F61] dark:placeholder:text-slate-400 focus:outline-none"
                  />
                  {filters.searchQuery && (
                    <button
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({ ...prev, searchQuery: '' }))
                      }
                      aria-label="مسح البحث"
                      className="text-[#5B5F61] dark:text-slate-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setFilterOpen(true)}
                  aria-label="تصفية المنتجات"
                  className="relative inline-flex items-center justify-center w-12 h-12 shrink-0 rounded-xl bg-[#2563EB] text-white shadow-sm hover:bg-[#1D4ED8] active:scale-[0.96] transition-transform"
                >
                  <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
                  {activeFilterCount > 0 && (
                    <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FACC15] text-[#231B00] text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </section>

              {/* Category Chips */}
              <section
                aria-label="تصنيفات الإلكترونيات"
                className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar"
              >
                <div className="flex items-center gap-2 sm:gap-2.5 w-max py-1">
                  {CATEGORIES.map((category) => {
                    const active = filters.category === category;
                    const Icon = getCategoryIcon(category);
                    return (
                      <button
                        key={category}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setFilters((prev) => ({ ...prev, category }))
                        }
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-white dark:bg-slate-900 text-[#191C1E] dark:text-slate-200 border border-[#E0E3E6] dark:border-slate-800 hover:bg-[#EFF1F4] dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 ${
                            active
                              ? 'text-white'
                              : 'text-[#5B5F61] dark:text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{category}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Promo Hero Banner */}
              <HeroBanner onShopPromo={handleShopPromo} />

              {/* Quick Filter Bar */}
              <section
                aria-label="فلاتر سريعة للمنتجات"
                className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar"
              >
                <div className="flex items-center gap-2 w-max py-0.5">
                  <button
                    type="button"
                    onClick={() => setFilterOpen(true)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      activeFilterCount > 0
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-white dark:bg-slate-900 text-[#191C1E] dark:text-slate-200 border border-[#E0E3E6] dark:border-slate-800 hover:bg-[#EFF1F4] dark:hover:bg-slate-800'
                    }`}
                  >
                    <SlidersHorizontal
                      className={`w-3.5 h-3.5 ${
                        activeFilterCount > 0 ? 'text-white' : 'text-[#2563EB]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      تصفية{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </span>
                  </button>

                  {(
                    [
                      { label: 'التقييم', active: filters.minRating > 0 },
                      { label: 'نطاق السعر', active: filters.priceRange !== 'all' },
                      { label: 'الماركة', active: filters.brands.length > 0 },
                      { label: 'السعة / القدرة', active: filters.capacities.length > 0 },
                      { label: 'اللون', active: filters.colorFamilies.length > 0 },
                    ] as const
                  ).map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setFilterOpen(true)}
                      className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        chip.active
                          ? 'bg-[#DBE1FF] dark:bg-blue-950 text-[#00174B] dark:text-blue-200 border border-[#2563EB]/30'
                          : 'bg-white dark:bg-slate-900 text-[#191C1E] dark:text-slate-200 border border-[#E0E3E6] dark:border-slate-800 hover:bg-[#EFF1F4] dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{chip.label}</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                    </button>
                  ))}

                  {isFiltered && (
                    <button
                      type="button"
                      onClick={() => setFilters(DEFAULT_FILTERS)}
                      className="px-3 py-2 rounded-full text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      مسح الكل
                    </button>
                  )}
                </div>
              </section>

              {/* Uniform Product Grid */}
              <section
                ref={catalogRef}
                aria-label="كتالوج الإلكترونيات"
                className="flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl sm:text-2xl text-[#191C1E] dark:text-white">
                    {filters.category === 'الكل'
                      ? 'أحدث الأجهزة التقنية'
                      : filters.category}
                  </h2>
                  <span className="text-xs sm:text-sm font-medium text-[#5B5F61] dark:text-slate-400 tabular-nums">
                    {filteredProducts.length} منتج
                  </span>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-[#E0E3E6] dark:border-slate-800 text-center flex flex-col items-center gap-3">
                    <h3 className="font-display text-xl text-[#191C1E] dark:text-white">
                      لا توجد منتجات مطابقة لبحثك
                    </h3>
                    <p className="text-sm text-[#5B5F61] dark:text-slate-400 max-w-sm">
                      جرّب إزالة بعض الفلاتر أو البحث عن علامة تجارية أو فئة أخرى.
                    </p>
                    <button
                      type="button"
                      onClick={() => setFilters(DEFAULT_FILTERS)}
                      className="mt-1 px-5 py-2.5 rounded-full bg-[#2563EB] text-white text-sm font-bold cursor-pointer"
                    >
                      إعادة ضبط الفلاتر
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 lg:gap-6 items-stretch">
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isFavorite={favoriteIds.includes(product.id)}
                        onToggleFavorite={handleToggleFavorite}
                        onSelect={setSelectedProduct}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              onReorder={handleReorder}
              onBrowseStore={() => setActiveTab('home')}
            />
          )}

          {activeTab === 'favorites' && (
            <FavoritesView
              products={products}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onSelectProduct={setSelectedProduct}
              onBrowseStore={() => setActiveTab('home')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((prev) => !prev)}
              ordersCount={orders.length}
              favoritesCount={favoriteIds.length}
              isOnline={pwa.isOnline}
              isInstalled={pwa.isInstalled}
              swReady={pwa.swReady}
              onTriggerInstall={handleTriggerInstall}
              onRefreshCache={pwa.refreshCache}
              onResetDemo={handleResetDemo}
              hasAdminPin={hasAdminPin}
              adminUnlocked={adminUnlocked}
              onSetupAdminPin={handleSetupAdminPin}
              onUnlockAdmin={handleUnlockAdmin}
              onChangeAdminPin={handleChangeAdminPin}
              onLockAdmin={handleLockAdmin}
              products={products}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              promoCodes={promoCodes}
              onCreatePromoCode={handleCreatePromoCode}
              onTogglePromoCode={handleTogglePromoCode}
              onDeletePromoCode={handleDeletePromoCode}
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              storeSettings={storeSettings}
              onUpdateSettings={handleUpdateSettings}
            />
          )}
        </main>
      </div>

      {/* Mobile / Tablet Sticky Floating Royal Blue Cart Bar (< 1024px) */}
      {cartTotals.itemCount > 0 && (
        <div
          aria-hidden={isKeyboardVisible}
          className={`lg:hidden fixed bottom-[76px] left-4 right-4 max-w-md mx-auto z-30 transition-all duration-200 ${
            isKeyboardVisible
              ? 'translate-y-28 opacity-0 pointer-events-none invisible'
              : 'translate-y-0 opacity-100'
          }`}
        >
          <button
            type="button"
            tabIndex={isKeyboardVisible ? -1 : undefined}
            onClick={() => setCartOpen(true)}
            className="w-full h-11 flex items-center justify-between px-4 rounded-full bg-[#2563EB] text-white shadow-lg shadow-blue-600/25 hover:bg-[#1D4ED8] active:scale-[0.99] transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-white text-[#2563EB] text-xs font-bold tabular-nums">
                {cartTotals.itemCount}x
              </span>
              <span className="text-sm font-semibold">عرض السلة</span>
            </div>
            <span className="text-sm font-bold tabular-nums whitespace-nowrap">
              {formatIQD(cartTotals.total)}
            </span>
          </button>
        </div>
      )}

      {/* Mobile / Tablet Floating Pill Bottom Navigation (< 1024px) */}
      <nav
        aria-label="التنقل السفلي للجوال"
        aria-hidden={isKeyboardVisible}
        className={`lg:hidden fixed bottom-3 left-4 right-4 max-w-md mx-auto z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-full px-6 py-2 shadow-xl border border-[#E0E3E6] dark:border-slate-800 flex items-center justify-between pb-safe transition-all duration-200 ${
          isKeyboardVisible
            ? 'translate-y-28 opacity-0 pointer-events-none invisible'
            : 'translate-y-0 opacity-100'
        }`}
      >
        {(
          [
            { id: 'home', label: 'الرئيسية', icon: Home },
            { id: 'orders', label: 'الطلبات', icon: ReceiptText },
            { id: 'favorites', label: 'المفضلة', icon: Heart },
            { id: 'profile', label: 'حسابي', icon: User },
          ] as { id: ActiveTab; label: string; icon: typeof Home }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 min-w-[48px] py-0.5 transition-colors cursor-pointer ${
                active
                  ? 'text-[#2563EB]'
                  : 'text-[#5B5F61] dark:text-slate-400 hover:text-[#191C1E] dark:hover:text-white'
              }`}
            >
              <Icon
                className="w-5 h-5"
                fill={active && tab.id === 'favorites' ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span className="text-[11px] font-semibold leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Subtle Offline Connectivity Banner */}
      {!pwa.isOnline && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-white shadow-lg whitespace-nowrap"
        >
          <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
          <span>وضع عدم الاتصال — التصفح من الذاكرة المحلية</span>
        </div>
      )}

      {/* Subtle Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-3 lg:top-auto lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#191C1E] dark:bg-white text-white dark:text-[#191C1E] text-xs font-semibold shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}

      {/* Drawers & Modals */}
      <FilterDrawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={filters}
        onChangeFilters={setFilters}
        onResetFilters={() => setFilters(DEFAULT_FILTERS)}
        matchedCount={filteredProducts.length}
      />

      <ProductDetailModal
        product={selectedProduct}
        isFavorite={selectedProduct ? favoriteIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
      />

      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        products={products}
        promoCode={promoCode}
        promoCodes={promoCodes}
        storeSettings={storeSettings}
        onUpdateQty={handleUpdateQty}
        onApplyPromoCode={setPromoCode}
        onCheckout={handleCheckout}
        onViewOrders={() => setActiveTab('orders')}
      />

      <InstallModal
        open={installModalOpen}
        isIOS={pwa.isIOS}
        onClose={() => setInstallModalOpen(false)}
      />
    </div>
  );
}
