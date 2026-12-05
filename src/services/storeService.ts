import { PRODUCTS as SEED_PRODUCTS } from '../data/catalog';
import type {
  CardNetwork,
  CartItem,
  ColorFamily,
  HardwareSvgType,
  NewProductInput,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCategory,
  PromoCode,
  StoreSettings,
} from '../types/store';
import {
  sanitizeImageUrl,
  sanitizePromoCodeInput,
  sanitizeText,
  validateAdminImageUrl,
  validateIraqiPhone,
} from '../utils/security';
import {
  DEFAULT_STORE_SETTINGS,
  isValidIraqiGovernorate,
  reconcileCartWithCatalog,
} from '../utils/storeLogic';

export { sanitizeImageUrl, validateAdminImageUrl };

export const STORAGE_KEYS = {
  PRODUCTS: 'techlane_products_ar_v1',
  PROMO_CODES: 'techlane_promo_codes_ar_v1',
  CART: 'techlane_cart_ar_v1',
  FAVORITES: 'techlane_favorites_ar_v1',
  ORDERS: 'techlane_orders_ar_v1',
  APPLIED_PROMO: 'techlane_promo_ar_v1',
  DARK: 'techlane_dark_v1',
  SETTINGS: 'techlane_settings_ar_v1',
  ADMIN_PIN_HASH: 'admin_pin_hash',
  ADMIN_UNLOCKED: 'techlane_admin_unlocked_v1',
} as const;

const VALID_PRODUCT_CATEGORIES = new Set<ProductCategory>([
  'هواتف ذكية',
  'لابتوبات',
  'سماعات وصوتيات',
  'ساعات ذكية',
  'ألعاب',
  'إكسسوارات',
]);

const VALID_COLOR_FAMILIES = new Set<ColorFamily>([
  'أسود',
  'فضي وتيتانيوم',
  'أزرق',
  'برتقالي',
]);

const VALID_SVG_TYPES = new Set<HardwareSvgType>([
  'smartphone-ultra',
  'gaming-laptop',
  'earbuds',
  'smartwatch-round',
  'controller',
  'gan-charger',
  'mouse',
  'powerbank',
  'handheld',
]);

export const SEED_PROMO_CODES: PromoCode[] = [
  {
    code: 'TECH30',
    label: 'خصم 30% على أحدث الإلكترونيات',
    discountRate: 0.3,
    active: true,
    createdAt: '01 كانون الأول 2026',
  },
  {
    code: 'WELCOME10',
    label: 'خصم 10% على طلبك الأول',
    discountRate: 0.1,
    active: true,
    createdAt: '01 كانون الأول 2026',
  },
];

export const SEED_CART: CartItem[] = [
  {
    key: 'sony-wh1000xm5__أسود ليلي__قياسي',
    productId: 'sony-wh1000xm5',
    name: 'سماعات Sony WH-1000XM5 اللاسلكية',
    brand: 'Sony',
    unitPrice: 480000,
    quantity: 1,
    selectedColor: 'أسود ليلي',
    selectedCapacity: 'قياسي',
    image: '/src/assets/images/tech_headphones_sony_1796451259920.jpg',
  },
  {
    key: 'apple-watch-ultra-2__سوار برتقالي ألبين__قياسي',
    productId: 'apple-watch-ultra-2',
    name: 'ساعة Apple Watch Ultra 2',
    brand: 'Apple',
    unitPrice: 1090000,
    quantity: 1,
    selectedColor: 'سوار برتقالي ألبين',
    selectedCapacity: 'قياسي',
    image: '/src/assets/images/tech_watch_ultra_1796451261555.jpg',
  },
  {
    key: 'logitech-mx-master-3s__رمادي جرافيت__قياسي',
    productId: 'logitech-mx-master-3s',
    name: 'ماوس Logitech MX Master 3S الاحترافي',
    brand: 'Logitech',
    unitPrice: 135000,
    quantity: 1,
    selectedColor: 'رمادي جرافيت',
    selectedCapacity: 'قياسي',
    svgType: 'mouse',
  },
];

export const SEED_FAVORITES: string[] = ['sony-wh1000xm5', 'macbook-pro-m4'];

export const SEED_ORDERS: Order[] = [
  {
    id: 'TL-8421',
    createdAt: '01 كانون الأول 2026',
    status: 'Delivered',
    paymentMethod: 'COD',
    customerName: 'علي المنصور',
    governorate: 'بغداد',
    address: 'الكرادة - قرب ساحة كهرمانة',
    phone: '07701234567',
    promoCode: null,
    subtotal: 1450000,
    discount: 0,
    deliveryFee: 5000,
    total: 1455000,
    items: [
      {
        productId: 'iphone-16-pro',
        name: 'آيفون 16 برو - iPhone 16 Pro',
        variant: 'تيتانيوم طبيعي · 256GB',
        quantity: 1,
        unitPrice: 1450000,
      },
    ],
  },
];

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function getDefaultStorage(): StorageLike {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return createMemoryStorage();
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function defaultSvgForCategory(category: ProductCategory): HardwareSvgType {
  switch (category) {
    case 'هواتف ذكية':
      return 'smartphone-ultra';
    case 'لابتوبات':
      return 'gaming-laptop';
    case 'سماعات وصوتيات':
      return 'earbuds';
    case 'ساعات ذكية':
      return 'smartwatch-round';
    case 'ألعاب':
      return 'controller';
    case 'إكسسوارات':
    default:
      return 'gan-charger';
  }
}

function colorHexForFamily(family: ColorFamily): string {
  switch (family) {
    case 'أزرق':
      return '#2563EB';
    case 'برتقالي':
      return '#F97316';
    case 'فضي وتيتانيوم':
      return '#94A3B8';
    case 'أسود':
    default:
      return '#18181B';
  }
}

function normalizeOrderStatus(status: unknown): OrderStatus {
  if (status === 'Delivered') return 'Delivered';
  if (status === 'Shipped') return 'Shipped';
  return 'Processing';
}

function formatTodayDate(): string {
  return new Date().toLocaleDateString('ar-IQ-u-nu-latn', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function slugifyProductId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 32);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'tech-item'}-${suffix}`;
}

function validateProductRecord(raw: unknown): Product | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.name !== 'string') return null;

  const id = sanitizeText(raw.id, 64);
  const name = sanitizeText(raw.name, 120);
  const brand = sanitizeText(typeof raw.brand === 'string' ? raw.brand : 'تيك لين', 60);
  if (!id || !name || !brand) return null;

  const category =
    typeof raw.category === 'string' &&
    VALID_PRODUCT_CATEGORIES.has(raw.category as ProductCategory)
      ? (raw.category as ProductCategory)
      : null;
  if (!category) return null;

  const price = Number(raw.price);
  const stock = Number(raw.stock);
  const rating = Number(raw.rating);
  if (!Number.isFinite(price) || price <= 0) return null;
  if (!Number.isFinite(stock) || stock < 0) return null;

  const safeRating = Number.isFinite(rating)
    ? Math.min(5, Math.max(1, Number(rating.toFixed(1))))
    : 4.8;
  const reviewCount =
    Number.isFinite(Number(raw.reviewCount)) && Number(raw.reviewCount) >= 0
      ? Math.round(Number(raw.reviewCount))
      : 1;

  const originalPrice =
    raw.originalPrice !== undefined &&
    Number.isFinite(Number(raw.originalPrice)) &&
    Number(raw.originalPrice) > price
      ? Math.round(Number(raw.originalPrice))
      : undefined;

  const safeImage =
    typeof raw.image === 'string' ? sanitizeImageUrl(raw.image) : undefined;
  const svgType =
    typeof raw.svgType === 'string' &&
    VALID_SVG_TYPES.has(raw.svgType as HardwareSvgType)
      ? (raw.svgType as HardwareSvgType)
      : safeImage
        ? undefined
        : defaultSvgForCategory(category);

  const rawColors = Array.isArray(raw.colors) ? raw.colors : [];
  const colors = rawColors
    .map((c) => {
      if (!isPlainObject(c) || typeof c.name !== 'string') return null;
      const cName = sanitizeText(c.name, 60);
      if (!cName) return null;
      const family = VALID_COLOR_FAMILIES.has(c.family as ColorFamily)
        ? (c.family as ColorFamily)
        : 'أسود';
      const hex =
        typeof c.hex === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c.hex.trim())
          ? c.hex.trim()
          : colorHexForFamily(family);
      return { name: cName, hex, family };
    })
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const capacities = Array.isArray(raw.capacities)
    ? raw.capacities
        .filter((cap): cap is string => typeof cap === 'string')
        .map((cap) => sanitizeText(cap, 40))
        .filter(Boolean)
    : [];

  const rawSpecs = isPlainObject(raw.specs) ? raw.specs : {};
  const specs = {
    processorOrDriver:
      sanitizeText(
        typeof rawSpecs.processorOrDriver === 'string'
          ? rawSpecs.processorOrDriver
          : 'معمارية معالجة حديثة',
        120
      ) || 'معمارية معالجة حديثة',
    memoryOrBattery:
      sanitizeText(
        typeof rawSpecs.memoryOrBattery === 'string'
          ? rawSpecs.memoryOrBattery
          : 'كفاءة عالية طوال اليوم',
        120
      ) || 'كفاءة عالية طوال اليوم',
    storageOrOutput:
      sanitizeText(
        typeof rawSpecs.storageOrOutput === 'string'
          ? rawSpecs.storageOrOutput
          : 'USB-C / سرعة فائقة',
        120
      ) || 'USB-C / سرعة فائقة',
    warranty:
      sanitizeText(
        typeof rawSpecs.warranty === 'string'
          ? rawSpecs.warranty
          : 'ضمان تيك لين لمدة سنة',
        120
      ) || 'ضمان تيك لين لمدة سنة',
  };

  const rawReview = isPlainObject(raw.review) ? raw.review : {};
  const review = {
    author:
      sanitizeText(
        typeof rawReview.author === 'string' ? rawReview.author : 'مختبر تيك لين',
        60
      ) || 'مختبر تيك لين',
    badge:
      sanitizeText(
        typeof rawReview.badge === 'string'
          ? rawReview.badge
          : 'مراجعة تقنية موثقة',
        60
      ) || 'مراجعة تقنية موثقة',
    rating:
      Number.isFinite(Number(rawReview.rating)) &&
      Number(rawReview.rating) >= 1 &&
      Number(rawReview.rating) <= 5
        ? Number(rawReview.rating)
        : safeRating,
    comment:
      sanitizeText(
        typeof rawReview.comment === 'string'
          ? rawReview.comment
          : 'تم اختباره واعتماده من قبل فريق تيك لين.',
        300
      ) || 'تم اختباره واعتماده من قبل فريق تيك لين.',
  };

  return {
    id,
    name,
    brand,
    category,
    price: Math.max(1, Math.round(price)),
    ...(originalPrice ? { originalPrice } : {}),
    rating: safeRating,
    reviewCount,
    stock: Math.round(stock),
    ...(safeImage ? { image: safeImage } : {}),
    ...(svgType ? { svgType } : {}),
    description:
      sanitizeText(
        typeof raw.description === 'string' ? raw.description : name,
        500
      ) || name,
    colors:
      colors.length > 0
        ? colors
        : [{ name: 'أسود أوبسيديان', hex: '#18181B', family: 'أسود' }],
    capacities: capacities.length > 0 ? capacities : ['قياسي'],
    specs,
    review,
    featured: Boolean(raw.featured),
  };
}

function validatePromoRecord(raw: unknown): PromoCode | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.code !== 'string') return null;

  const code = sanitizePromoCodeInput(raw.code);
  if (code.length < 3) return null;

  const rate = Number(raw.discountRate);
  if (!Number.isFinite(rate) || rate <= 0 || rate > 0.9) return null;

  const pct = Math.round(rate * 100);
  const label =
    sanitizeText(typeof raw.label === 'string' ? raw.label : '', 80) ||
    `خصم ${pct}% على جميع المنتجات`;

  return {
    code,
    label,
    discountRate: Number(rate.toFixed(2)),
    active: typeof raw.active === 'boolean' ? raw.active : true,
    createdAt:
      sanitizeText(
        typeof raw.createdAt === 'string' ? raw.createdAt : formatTodayDate(),
        40
      ) || formatTodayDate(),
  };
}

function validateCartItemRecord(raw: unknown): CartItem | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.productId !== 'string') return null;

  const productId = sanitizeText(raw.productId, 64);
  const quantity = Number(raw.quantity);
  const unitPrice = Number(raw.unitPrice);

  if (!productId) return null;
  if (!Number.isFinite(quantity) || quantity <= 0) return null;
  if (!Number.isFinite(unitPrice) || unitPrice <= 0) return null;

  const selectedColor =
    sanitizeText(typeof raw.selectedColor === 'string' ? raw.selectedColor : 'قياسي', 60) ||
    'قياسي';
  const selectedCapacity =
    sanitizeText(typeof raw.selectedCapacity === 'string' ? raw.selectedCapacity : 'قياسي', 60) ||
    'قياسي';

  return {
    key: sanitizeText(
      typeof raw.key === 'string'
        ? raw.key
        : `${productId}__${selectedColor}__${selectedCapacity}`,
      180
    ),
    productId,
    name: sanitizeText(typeof raw.name === 'string' ? raw.name : productId, 120),
    brand: sanitizeText(typeof raw.brand === 'string' ? raw.brand : 'تيك لين', 60),
    unitPrice: Math.max(1, Math.round(unitPrice)),
    quantity: Math.round(quantity),
    selectedColor,
    selectedCapacity,
    image: typeof raw.image === 'string' ? sanitizeImageUrl(raw.image) : undefined,
    svgType:
      typeof raw.svgType === 'string' &&
      VALID_SVG_TYPES.has(raw.svgType as HardwareSvgType)
        ? (raw.svgType as HardwareSvgType)
        : undefined,
  };
}

function normalizePaymentMethod(raw: unknown): PaymentMethod {
  if (raw === 'ElectronicCard' || raw === 'Card' || raw === 'Apple Pay') {
    return 'ElectronicCard';
  }
  return 'COD';
}

function normalizeCardNetwork(raw: unknown): CardNetwork | undefined {
  if (raw === 'QiCard' || raw === 'Mastercard' || raw === 'Visa') {
    return raw;
  }
  return undefined;
}

function validateStoreSettingsRecord(raw: unknown): StoreSettings | null {
  if (!isPlainObject(raw)) return null;
  const baghdadBasraFee = Number(raw.baghdadBasraFee);
  const otherGovernoratesFee = Number(raw.otherGovernoratesFee);
  if (
    !Number.isFinite(baghdadBasraFee) ||
    baghdadBasraFee < 0 ||
    baghdadBasraFee > 1_000_000 ||
    !Number.isFinite(otherGovernoratesFee) ||
    otherGovernoratesFee < 0 ||
    otherGovernoratesFee > 1_000_000
  ) {
    return null;
  }
  return {
    baghdadBasraFee: Math.round(baghdadBasraFee),
    otherGovernoratesFee: Math.round(otherGovernoratesFee),
    electronicPaymentEnabled:
      typeof raw.electronicPaymentEnabled === 'boolean'
        ? raw.electronicPaymentEnabled
        : true,
  };
}

function validateOrderRecord(raw: unknown): Order | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.id !== 'string' || !Array.isArray(raw.items)) return null;

  const id = sanitizeText(raw.id, 32);
  if (!id) return null;

  const paymentMethod: PaymentMethod =
    raw.paymentMethod === 'COD' ? 'COD' : normalizePaymentMethod(raw.paymentMethod);
  const cardNetwork =
    paymentMethod === 'ElectronicCard' ? normalizeCardNetwork(raw.cardNetwork) : undefined;
  const transactionId =
    paymentMethod === 'ElectronicCard' && typeof raw.transactionId === 'string'
      ? sanitizeText(raw.transactionId, 64) || undefined
      : undefined;

  const subtotal = Number(raw.subtotal);
  const discount = Number(raw.discount);
  const rawDeliveryFee = raw.deliveryFee !== undefined ? Number(raw.deliveryFee) : 0;
  const total = Number(raw.total);
  if (
    !Number.isFinite(subtotal) ||
    subtotal < 0 ||
    !Number.isFinite(discount) ||
    discount < 0 ||
    !Number.isFinite(rawDeliveryFee) ||
    rawDeliveryFee < 0 ||
    !Number.isFinite(total) ||
    total < 0
  ) {
    return null;
  }

  const items = raw.items
    .map((item) => {
      if (!isPlainObject(item) || typeof item.productId !== 'string') return null;
      const productId = sanitizeText(item.productId, 64);
      const name = sanitizeText(typeof item.name === 'string' ? item.name : productId, 120);
      const variant = sanitizeText(typeof item.variant === 'string' ? item.variant : 'قياسي', 120);
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      if (
        !productId ||
        !name ||
        !Number.isFinite(quantity) ||
        quantity < 1 ||
        !Number.isFinite(unitPrice) ||
        unitPrice < 0
      ) {
        return null;
      }
      return {
        productId,
        name,
        variant: variant || 'قياسي',
        quantity: Math.round(quantity),
        unitPrice: Math.round(unitPrice),
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  if (items.length === 0) return null;

  const promoCode =
    typeof raw.promoCode === 'string' && sanitizePromoCodeInput(raw.promoCode)
      ? sanitizePromoCodeInput(raw.promoCode)
      : null;

  const governorate = isValidIraqiGovernorate(raw.governorate)
    ? raw.governorate
    : 'بغداد';
  const address =
    sanitizeText(
      typeof raw.address === 'string' ? raw.address : 'بغداد - توصيل قياسي',
      180
    ) || 'بغداد - توصيل قياسي';
  const phoneCheck = validateIraqiPhone(typeof raw.phone === 'string' ? raw.phone : '');
  const phone = phoneCheck.valid ? phoneCheck.normalized : '07700000000';

  return {
    id,
    createdAt:
      sanitizeText(
        typeof raw.createdAt === 'string' ? raw.createdAt : formatTodayDate(),
        40
      ) || formatTodayDate(),
    status: normalizeOrderStatus(raw.status),
    paymentMethod,
    ...(cardNetwork ? { cardNetwork } : {}),
    ...(transactionId ? { transactionId } : {}),
    customerName:
      sanitizeText(
        typeof raw.customerName === 'string' ? raw.customerName : 'علي المنصور',
        80
      ) || 'علي المنصور',
    governorate,
    address,
    phone,
    promoCode,
    subtotal: Math.round(subtotal),
    discount: Math.round(discount),
    deliveryFee: Math.round(rawDeliveryFee),
    total: Math.round(total),
    items,
  };
}

async function sha256Hex(input: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('واجهة التشفير غير مدعومة في هذا المتصفح.');
  }
  const encoded = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSaltHex(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPinWithSalt(pin: string): Promise<string> {
  const salt = generateSaltHex();
  const hash = await sha256Hex(`${salt}:${pin}`);
  return `${salt}:${hash}`;
}

async function verifyPinAgainstHash(pin: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(':');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    if (/^[a-f0-9]{64}$/i.test(storedHash)) {
      const computed = await sha256Hex(pin);
      return computed === storedHash.toLowerCase();
    }
    return false;
  }
  const [salt, expectedHex] = parts;
  const computedHex = await sha256Hex(`${salt}:${pin}`);
  if (computedHex.length !== expectedHex.length) return false;
  let diff = 0;
  for (let i = 0; i < computedHex.length; i += 1) {
    diff |= computedHex.charCodeAt(i) ^ expectedHex.charCodeAt(i);
  }
  return diff === 0;
}

export interface StoreService {
  // Catalog / Products
  getProducts(): Product[];
  saveProducts(products: Product[]): void;
  addProduct(input: NewProductInput): Product[];
  updateProduct(
    productId: string,
    patch: Partial<Pick<Product, 'name' | 'price' | 'stock' | 'rating' | 'category' | 'brand' | 'image' | 'featured'>>
  ): Product[];
  deleteProduct(productId: string): Product[];

  // Promo Codes
  getPromoCodes(): PromoCode[];
  savePromoCodes(promoCodes: PromoCode[]): void;
  createPromoCode(input: {
    code: string;
    discountPercent: number;
    label?: string;
    active?: boolean;
  }): { promoCodes: PromoCode[]; error?: string };
  togglePromoCode(code: string): PromoCode[];
  deletePromoCode(code: string): PromoCode[];

  // Orders
  getOrders(): Order[];
  saveOrders(orders: Order[]): void;
  createOrder(order: Order): Order[];
  updateOrderStatus(orderId: string, status: OrderStatus): Order[];

  // Cart, Favorites, Settings & Preferences
  getCart(): CartItem[];
  saveCart(cart: CartItem[]): void;
  getFavorites(): string[];
  saveFavorites(favoriteIds: string[]): void;
  getAppliedPromo(): string | null;
  saveAppliedPromo(code: string | null): void;
  getDarkMode(): boolean;
  saveDarkMode(dark: boolean): void;
  getSettings(): StoreSettings;
  saveSettings(settings: StoreSettings): StoreSettings;

  // Admin Authentication & Reset
  hasAdminPin(): boolean;
  setupAdminPin(pin: string, confirmPin: string): Promise<{ ok: boolean; error?: string }>;
  verifyAdminPin(pin: string): Promise<boolean>;
  changeAdminPin(
    currentPin: string,
    newPin: string,
    confirmPin: string
  ): Promise<{ ok: boolean; error?: string }>;
  isAdminUnlocked(): boolean;
  setAdminUnlocked(unlocked: boolean): void;
  resetAllData(): {
    products: Product[];
    promoCodes: PromoCode[];
    cart: CartItem[];
    favoriteIds: string[];
    orders: Order[];
    appliedPromo: string | null;
    settings: StoreSettings;
  };
}

/**
 * Isolated data access layer backed by localStorage (or an injected StorageLike
 * adapter for tests) with strict schema validation and sanitization on all reads/writes.
 */
export function createStoreService(storage: StorageLike = getDefaultStorage()): StoreService {
  const readValidatedJson = <T,>(
    key: string,
    fallback: T,
    validate: (parsed: unknown) => T | null
  ): T => {
    try {
      const raw = storage.getItem(key);
      if (raw === null || raw === '') return fallback;
      const parsed: unknown = JSON.parse(raw);
      const validated = validate(parsed);
      if (validated === null) {
        try {
          storage.removeItem(key);
        } catch {
          // Ignore storage cleanup errors
        }
        return fallback;
      }
      return validated;
    } catch {
      try {
        storage.removeItem(key);
      } catch {
        // Ignore storage cleanup errors
      }
      return fallback;
    }
  };

  const writeJson = <T,>(key: string, value: T): void => {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota / private mode failures
    }
  };

  const getProducts = (): Product[] =>
    readValidatedJson<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS, (parsed) => {
      if (!Array.isArray(parsed) || parsed.length === 0) return null;
      const valid = parsed
        .map(validateProductRecord)
        .filter((p): p is Product => Boolean(p));
      return valid.length > 0 ? valid : null;
    });

  const saveProducts = (products: Product[]): void => {
    const valid = products
      .map(validateProductRecord)
      .filter((p): p is Product => Boolean(p));
    writeJson(STORAGE_KEYS.PRODUCTS, valid);
  };

  const addProduct = (input: NewProductInput): Product[] => {
    const current = getProducts();
    const safeName = sanitizeText(input.name, 120) || 'منتج إلكتروني';
    const safeBrand = sanitizeText(input.brand || 'تيك لين', 60) || 'تيك لين';
    const safeImage = validateAdminImageUrl(input.image);
    const colorFamily: ColorFamily = VALID_COLOR_FAMILIES.has(
      input.colorFamily as ColorFamily
    )
      ? (input.colorFamily as ColorFamily)
      : 'أسود';
    const colorName =
      sanitizeText(input.colorName ?? '', 60) || 'أسود أوبسيديان';
    const capacity = sanitizeText(input.capacity ?? '', 40) || 'قياسي';
    const parsedPrice = Number.isFinite(input.price)
      ? Math.max(1000, Math.round(input.price))
      : 50000;
    const parsedStock = Number.isFinite(input.stock)
      ? Math.max(0, Math.round(input.stock))
      : 10;
    const parsedRating = Number.isFinite(input.rating)
      ? Math.min(5, Math.max(1, Number(input.rating)))
      : 4.8;
    const safeDescription =
      sanitizeText(input.description ?? '', 500) ||
      `${safeName} مصمم لأداء يومي موثوق ومشمول بضمان تيك لين الرسمي.`;

    const newProduct: Product = {
      id: slugifyProductId(safeName),
      name: safeName,
      brand: safeBrand,
      category: VALID_PRODUCT_CATEGORIES.has(input.category)
        ? input.category
        : 'إكسسوارات',
      price: Math.max(1, Math.round(parsedPrice)),
      rating: Number(parsedRating.toFixed(1)),
      reviewCount: 1,
      stock: parsedStock,
      image: safeImage,
      svgType: safeImage ? undefined : defaultSvgForCategory(input.category),
      description: safeDescription,
      colors: [
        {
          name: colorName,
          hex: colorHexForFamily(colorFamily),
          family: colorFamily,
        },
      ],
      capacities: [capacity],
      specs: {
        processorOrDriver:
          sanitizeText(input.specs.processorOrDriver, 120) ||
          'معمارية معالجة حديثة',
        memoryOrBattery:
          sanitizeText(input.specs.memoryOrBattery, 120) ||
          'كفاءة طاقة طوال اليوم',
        storageOrOutput:
          sanitizeText(input.specs.storageOrOutput, 120) || capacity,
        warranty:
          sanitizeText(input.specs.warranty, 120) || 'ضمان تيك لين لمدة سنة',
      },
      review: {
        author: 'مختبر تيك لين',
        badge: 'منتج مختار من المتجر',
        rating: parsedRating,
        comment: 'تم الفحص والاعتماد من قبل فريق الجودة في تيك لين.',
      },
      featured: true,
    };

    const next = [newProduct, ...current];
    saveProducts(next);
    return next;
  };

  const updateProduct = (
    productId: string,
    patch: Partial<
      Pick<
        Product,
        | 'name'
        | 'price'
        | 'stock'
        | 'rating'
        | 'category'
        | 'brand'
        | 'image'
        | 'featured'
      >
    >
  ): Product[] => {
    const next = getProducts().map((product) => {
      if (product.id !== productId) return product;
      const nextName =
        patch.name !== undefined
          ? sanitizeText(patch.name, 120) || product.name
          : product.name;
      const nextBrand =
        patch.brand !== undefined
          ? sanitizeText(patch.brand, 60) || product.brand
          : product.brand;
      const nextImage =
        patch.image !== undefined
          ? validateAdminImageUrl(patch.image)
          : product.image;
      const nextCategory =
        patch.category !== undefined &&
        VALID_PRODUCT_CATEGORIES.has(patch.category)
          ? patch.category
          : product.category;

      return {
        ...product,
        name: nextName,
        brand: nextBrand,
        category: nextCategory,
        image: nextImage,
        featured:
          patch.featured !== undefined ? Boolean(patch.featured) : product.featured,
        price:
          patch.price !== undefined && Number.isFinite(patch.price)
            ? Math.max(1, Math.round(patch.price))
            : product.price,
        stock:
          patch.stock !== undefined && Number.isFinite(patch.stock)
            ? Math.max(0, Math.round(patch.stock))
            : product.stock,
        rating:
          patch.rating !== undefined && Number.isFinite(patch.rating)
            ? Math.min(5, Math.max(1, Number(Number(patch.rating).toFixed(1))))
            : product.rating,
      };
    });
    saveProducts(next);
    return next;
  };

  const deleteProduct = (productId: string): Product[] => {
    const next = getProducts().filter((p) => p.id !== productId);
    saveProducts(next);
    return next;
  };

  const getPromoCodes = (): PromoCode[] =>
    readValidatedJson<PromoCode[]>(
      STORAGE_KEYS.PROMO_CODES,
      SEED_PROMO_CODES,
      (parsed) => {
        if (!Array.isArray(parsed)) return null;
        return parsed
          .map(validatePromoRecord)
          .filter((p): p is PromoCode => Boolean(p));
      }
    );

  const savePromoCodes = (promoCodes: PromoCode[]): void => {
    const valid = promoCodes
      .map(validatePromoRecord)
      .filter((p): p is PromoCode => Boolean(p));
    writeJson(STORAGE_KEYS.PROMO_CODES, valid);
  };

  const createPromoCode = (input: {
    code: string;
    discountPercent: number;
    label?: string;
    active?: boolean;
  }): { promoCodes: PromoCode[]; error?: string } => {
    const current = getPromoCodes();
    const normalized = sanitizePromoCodeInput(input.code);
    if (!normalized || normalized.length < 3) {
      return {
        promoCodes: current,
        error: 'كود الخصم يجب أن يتكون من 3 أحرف أو أرقام إنجليزية على الأقل.',
      };
    }
    if (current.some((p) => p.code === normalized)) {
      return {
        promoCodes: current,
        error: `كود الخصم "${normalized}" موجود مسبقاً.`,
      };
    }
    const pct = Math.min(90, Math.max(1, Math.round(input.discountPercent)));
    const safeLabel =
      sanitizeText(input.label ?? '', 80) || `خصم ${pct}% على المتجر`;
    const newPromo: PromoCode = {
      code: normalized,
      label: safeLabel,
      discountRate: Number((pct / 100).toFixed(2)),
      active: input.active ?? true,
      createdAt: formatTodayDate(),
    };
    const next = [newPromo, ...current];
    savePromoCodes(next);
    return { promoCodes: next };
  };

  const togglePromoCode = (code: string): PromoCode[] => {
    const normalized = sanitizePromoCodeInput(code);
    const next = getPromoCodes().map((p) =>
      p.code === normalized ? { ...p, active: !p.active } : p
    );
    savePromoCodes(next);
    return next;
  };

  const deletePromoCode = (code: string): PromoCode[] => {
    const normalized = sanitizePromoCodeInput(code);
    const next = getPromoCodes().filter((p) => p.code !== normalized);
    savePromoCodes(next);
    return next;
  };

  const getOrders = (): Order[] =>
    readValidatedJson<Order[]>(STORAGE_KEYS.ORDERS, SEED_ORDERS, (parsed) => {
      if (!Array.isArray(parsed)) return null;
      return parsed
        .map(validateOrderRecord)
        .filter((o): o is Order => Boolean(o));
    });

  const saveOrders = (orders: Order[]): void => {
    const valid = orders
      .map(validateOrderRecord)
      .filter((o): o is Order => Boolean(o));
    writeJson(STORAGE_KEYS.ORDERS, valid);
  };

  const createOrder = (order: Order): Order[] => {
    const validated = validateOrderRecord(order);
    if (!validated) return getOrders();
    const next = [validated, ...getOrders()];
    saveOrders(next);
    return next;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus): Order[] => {
    const safeStatus = normalizeOrderStatus(status);
    const next = getOrders().map((order) =>
      order.id === orderId ? { ...order, status: safeStatus } : order
    );
    saveOrders(next);
    return next;
  };

  const getCart = (): CartItem[] => {
    const products = getProducts();
    const stored = readValidatedJson<CartItem[]>(
      STORAGE_KEYS.CART,
      SEED_CART,
      (parsed) => {
        if (!Array.isArray(parsed)) return null;
        return parsed
          .map(validateCartItemRecord)
          .filter((item): item is CartItem => Boolean(item));
      }
    );
    return reconcileCartWithCatalog(stored, products);
  };

  const saveCart = (cart: CartItem[]): void => {
    const valid = cart
      .map(validateCartItemRecord)
      .filter((item): item is CartItem => Boolean(item));
    writeJson(STORAGE_KEYS.CART, valid);
  };

  const getFavorites = (): string[] =>
    readValidatedJson<string[]>(
      STORAGE_KEYS.FAVORITES,
      SEED_FAVORITES,
      (parsed) => {
        if (!Array.isArray(parsed)) return null;
        return parsed
          .filter((id): id is string => typeof id === 'string')
          .map((id) => sanitizeText(id, 64))
          .filter(Boolean);
      }
    );

  const saveFavorites = (favoriteIds: string[]): void => {
    const valid = favoriteIds
      .filter((id): id is string => typeof id === 'string')
      .map((id) => sanitizeText(id, 64))
      .filter(Boolean);
    writeJson(STORAGE_KEYS.FAVORITES, valid);
  };

  const getAppliedPromo = (): string | null =>
    readValidatedJson<string | null>(
      STORAGE_KEYS.APPLIED_PROMO,
      null,
      (parsed) => {
        if (parsed === null) return null;
        if (typeof parsed !== 'string') return null;
        const normalized = sanitizePromoCodeInput(parsed);
        return normalized || null;
      }
    );

  const saveAppliedPromo = (code: string | null): void => {
    const normalized = code ? sanitizePromoCodeInput(code) : null;
    writeJson(STORAGE_KEYS.APPLIED_PROMO, normalized || null);
  };

  const getDarkMode = (): boolean =>
    readValidatedJson<boolean>(STORAGE_KEYS.DARK, false, (parsed) =>
      typeof parsed === 'boolean' ? parsed : null
    );

  const saveDarkMode = (dark: boolean): void =>
    writeJson(STORAGE_KEYS.DARK, Boolean(dark));

  const getSettings = (): StoreSettings =>
    readValidatedJson<StoreSettings>(
      STORAGE_KEYS.SETTINGS,
      DEFAULT_STORE_SETTINGS,
      validateStoreSettingsRecord
    );

  const saveSettings = (settings: StoreSettings): StoreSettings => {
    const validated =
      validateStoreSettingsRecord(settings) ?? DEFAULT_STORE_SETTINGS;
    writeJson(STORAGE_KEYS.SETTINGS, validated);
    return validated;
  };

  const hasAdminPin = (): boolean => {
    try {
      const stored = storage.getItem(STORAGE_KEYS.ADMIN_PIN_HASH);
      return Boolean(stored && stored.trim().length > 0);
    } catch {
      return false;
    }
  };

  const setupAdminPin = async (
    pin: string,
    confirmPin: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (hasAdminPin()) {
      return { ok: false, error: 'تم إعداد رمز مرور الإدارة مسبقاً.' };
    }
    const normalized = pin.trim();
    const normalizedConfirm = confirmPin.trim();
    if (normalized.length < 4) {
      return { ok: false, error: 'يجب أن يتكون الرمز من 4 خانات على الأقل.' };
    }
    if (normalized !== normalizedConfirm) {
      return { ok: false, error: 'الرمز وتأكيد الرمز غير متطابقين.' };
    }
    try {
      const pinHash = await hashPinWithSalt(normalized);
      storage.setItem(STORAGE_KEYS.ADMIN_PIN_HASH, pinHash);
      writeJson(STORAGE_KEYS.ADMIN_UNLOCKED, true);
      return { ok: true };
    } catch {
      return { ok: false, error: 'تعذر تشفير الرمز السري في هذا المتصفح.' };
    }
  };

  const verifyAdminPin = async (pin: string): Promise<boolean> => {
    const normalized = pin.trim();
    if (!normalized) return false;
    try {
      const storedHash = storage.getItem(STORAGE_KEYS.ADMIN_PIN_HASH);
      if (!storedHash) return false;
      return await verifyPinAgainstHash(normalized, storedHash);
    } catch {
      return false;
    }
  };

  const changeAdminPin = async (
    currentPin: string,
    newPin: string,
    confirmPin: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!hasAdminPin()) {
      return { ok: false, error: 'لا يوجد رمز إدارة حالي.' };
    }
    const isCurrentValid = await verifyAdminPin(currentPin);
    if (!isCurrentValid) {
      return { ok: false, error: 'الرمز الحالي غير صحيح.' };
    }
    const normalizedNew = newPin.trim();
    const normalizedConfirm = confirmPin.trim();
    if (normalizedNew.length < 4) {
      return { ok: false, error: 'الرمز الجديد يجب أن يكون 4 خانات على الأقل.' };
    }
    if (normalizedNew !== normalizedConfirm) {
      return { ok: false, error: 'الرمز الجديد وتأكيده غير متطابقين.' };
    }
    if (normalizedNew === currentPin.trim()) {
      return { ok: false, error: 'الرمز الجديد يجب أن يختلف عن الرمز الحالي.' };
    }
    try {
      const nextHash = await hashPinWithSalt(normalizedNew);
      storage.setItem(STORAGE_KEYS.ADMIN_PIN_HASH, nextHash);
      return { ok: true };
    } catch {
      return { ok: false, error: 'تعذر تشفير الرمز الجديد.' };
    }
  };

  const isAdminUnlocked = (): boolean =>
    hasAdminPin() &&
    readValidatedJson<boolean>(STORAGE_KEYS.ADMIN_UNLOCKED, false, (parsed) =>
      typeof parsed === 'boolean' ? parsed : null
    );

  const setAdminUnlocked = (unlocked: boolean): void =>
    writeJson(STORAGE_KEYS.ADMIN_UNLOCKED, Boolean(unlocked) && hasAdminPin());

  const resetAllData = () => {
    saveProducts(SEED_PRODUCTS);
    savePromoCodes(SEED_PROMO_CODES);
    saveCart(SEED_CART);
    saveFavorites(SEED_FAVORITES);
    saveOrders(SEED_ORDERS);
    saveAppliedPromo(null);
    const settings = saveSettings(DEFAULT_STORE_SETTINGS);
    return {
      products: SEED_PRODUCTS,
      promoCodes: SEED_PROMO_CODES,
      cart: SEED_CART,
      favoriteIds: SEED_FAVORITES,
      orders: SEED_ORDERS,
      appliedPromo: null,
      settings,
    };
  };

  return {
    getProducts,
    saveProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    getPromoCodes,
    savePromoCodes,
    createPromoCode,
    togglePromoCode,
    deletePromoCode,
    getOrders,
    saveOrders,
    createOrder,
    updateOrderStatus,
    getCart,
    saveCart,
    getFavorites,
    saveFavorites,
    getAppliedPromo,
    saveAppliedPromo,
    getDarkMode,
    saveDarkMode,
    getSettings,
    saveSettings,
    hasAdminPin,
    setupAdminPin,
    verifyAdminPin,
    changeAdminPin,
    isAdminUnlocked,
    setAdminUnlocked,
    resetAllData,
  };
}

export const storeService = createStoreService();
