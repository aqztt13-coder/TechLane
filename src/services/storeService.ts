import { PRODUCTS as SEED_PRODUCTS } from '../data/catalog';
import type {
  CartItem,
  ColorFamily,
  HardwareSvgType,
  NewProductInput,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  PromoCode,
} from '../types/store';

export const STORAGE_KEYS = {
  PRODUCTS: 'techlane_products_v1',
  PROMO_CODES: 'techlane_promo_codes_v1',
  CART: 'techlane_cart_v1',
  FAVORITES: 'techlane_favorites_v1',
  ORDERS: 'techlane_orders_v1',
  APPLIED_PROMO: 'techlane_promo_v1',
  DARK: 'techlane_dark_v1',
  ADMIN_PIN_HASH: 'admin_pin_hash',
  ADMIN_UNLOCKED: 'techlane_admin_unlocked_v1',
} as const;

export const SEED_PROMO_CODES: PromoCode[] = [
  {
    code: 'TECH30',
    label: '30% OFF Smart Gadgets',
    discountRate: 0.3,
    active: true,
    createdAt: 'Dec 01, 2026',
  },
  {
    code: 'WELCOME10',
    label: '10% OFF First Order',
    discountRate: 0.1,
    active: true,
    createdAt: 'Dec 01, 2026',
  },
];

export const SEED_CART: CartItem[] = [
  {
    key: 'sony-wh1000xm5__Midnight Black__Standard',
    productId: 'sony-wh1000xm5',
    name: 'Sony WH-1000XM5 Headphones',
    brand: 'Sony',
    unitPrice: 349,
    quantity: 1,
    selectedColor: 'Midnight Black',
    selectedCapacity: 'Standard',
    image: '/src/assets/images/tech_headphones_sony_1796451259920.jpg',
  },
  {
    key: 'apple-watch-ultra-2__Alpine Orange Loop__Standard',
    productId: 'apple-watch-ultra-2',
    name: 'Apple Watch Ultra 2',
    brand: 'Apple',
    unitPrice: 799,
    quantity: 1,
    selectedColor: 'Alpine Orange Loop',
    selectedCapacity: 'Standard',
    image: '/src/assets/images/tech_watch_ultra_1796451261555.jpg',
  },
  {
    key: 'logitech-mx-master-3s__Graphite__Standard',
    productId: 'logitech-mx-master-3s',
    name: 'Logitech MX Master 3S Mouse',
    brand: 'Logitech',
    unitPrice: 99,
    quantity: 1,
    selectedColor: 'Graphite',
    selectedCapacity: 'Standard',
    svgType: 'mouse',
  },
];

export const SEED_FAVORITES: string[] = ['sony-wh1000xm5', 'macbook-pro-m4'];

export const SEED_ORDERS: Order[] = [
  {
    id: 'TL-8421',
    createdAt: 'Dec 01, 2026',
    status: 'Delivered',
    paymentMethod: 'Apple Pay',
    customerName: 'Alex Mercer',
    promoCode: null,
    subtotal: 999,
    discount: 0,
    total: 999,
    items: [
      {
        productId: 'iphone-16-pro',
        name: 'iPhone 16 Pro',
        variant: 'Natural Titanium · 256GB',
        quantity: 1,
        unitPrice: 999,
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

export function sanitizeImageUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return undefined;
}

function defaultSvgForCategory(category: ProductCategory): HardwareSvgType {
  switch (category) {
    case 'Smartphones':
      return 'smartphone-ultra';
    case 'Laptops':
      return 'gaming-laptop';
    case 'Audio & Headphones':
      return 'earbuds';
    case 'Smartwatches':
      return 'smartwatch-round';
    case 'Gaming':
      return 'controller';
    case 'Accessories':
    default:
      return 'gan-charger';
  }
}

function colorHexForFamily(family: ColorFamily): string {
  switch (family) {
    case 'Blue':
      return '#2563EB';
    case 'Orange':
      return '#F97316';
    case 'Silver & Titanium':
      return '#94A3B8';
    case 'Black':
    default:
      return '#18181B';
  }
}

function normalizeOrderStatus(status: string): OrderStatus {
  if (status === 'Delivered') return 'Delivered';
  if (status === 'Shipped') return 'Shipped';
  return 'Processing';
}

function formatTodayDate(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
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

async function sha256Hex(input: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is unavailable in this browser context.');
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

  // Cart, Favorites & Preferences
  getCart(): CartItem[];
  saveCart(cart: CartItem[]): void;
  getFavorites(): string[];
  saveFavorites(favoriteIds: string[]): void;
  getAppliedPromo(): string | null;
  saveAppliedPromo(code: string | null): void;
  getDarkMode(): boolean;
  saveDarkMode(dark: boolean): void;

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
  };
}

/**
 * Creates a clean data access layer isolated from UI components.
 * Currently backed by localStorage (or an injected StorageLike adapter for tests)
 * and structured so methods map 1:1 to future Supabase table queries/mutations.
 */
export function createStoreService(storage: StorageLike = getDefaultStorage()): StoreService {
  const readJson = <T,>(key: string, fallback: T): T => {
    try {
      const raw = storage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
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

  const getProducts = (): Product[] => {
    const stored = readJson<Product[] | null>(STORAGE_KEYS.PRODUCTS, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      return SEED_PRODUCTS;
    }
    return stored;
  };

  const saveProducts = (products: Product[]): void => {
    writeJson(STORAGE_KEYS.PRODUCTS, products);
  };

  const addProduct = (input: NewProductInput): Product[] => {
    const current = getProducts();
    const safeImage = sanitizeImageUrl(input.image);
    const colorFamily: ColorFamily = input.colorFamily ?? 'Black';
    const colorName = input.colorName?.trim() || 'Obsidian Black';
    const capacity = input.capacity?.trim() || 'Standard';
    const parsedPrice = Number.isFinite(input.price) ? Math.max(1, Number(input.price)) : 99;
    const parsedStock = Number.isFinite(input.stock) ? Math.max(0, Math.round(input.stock)) : 10;
    const parsedRating = Number.isFinite(input.rating)
      ? Math.min(5, Math.max(1, Number(input.rating)))
      : 4.8;

    const newProduct: Product = {
      id: slugifyProductId(input.name),
      name: input.name.trim(),
      brand: (input.brand || 'TechLane').trim(),
      category: input.category,
      price: Number(parsedPrice.toFixed(2)),
      rating: Number(parsedRating.toFixed(1)),
      reviewCount: 1,
      stock: parsedStock,
      image: safeImage,
      svgType: safeImage ? undefined : defaultSvgForCategory(input.category),
      description:
        input.description?.trim() ||
        `${input.name.trim()} engineered for reliable daily tech performance and backed by official TechLane warranty.`,
      colors: [
        {
          name: colorName,
          hex: colorHexForFamily(colorFamily),
          family: colorFamily,
        },
      ],
      capacities: [capacity],
      specs: {
        processorOrDriver: input.specs.processorOrDriver.trim() || 'Next-Gen Architecture',
        memoryOrBattery: input.specs.memoryOrBattery.trim() || 'All-Day Efficiency',
        storageOrOutput: input.specs.storageOrOutput.trim() || capacity,
        warranty: input.specs.warranty.trim() || '1-Year TechLane Care',
      },
      review: {
        author: 'TechLane Lab',
        badge: 'Store Curated Hardware',
        rating: parsedRating,
        comment: 'Benchmarked and verified by the TechLane merchandising team.',
      },
      featured: true,
    };

    const next = [newProduct, ...current];
    saveProducts(next);
    return next;
  };

  const updateProduct = (
    productId: string,
    patch: Partial<Pick<Product, 'name' | 'price' | 'stock' | 'rating' | 'category' | 'brand' | 'image' | 'featured'>>
  ): Product[] => {
    const next = getProducts().map((product) => {
      if (product.id !== productId) return product;
      return {
        ...product,
        ...patch,
        price:
          patch.price !== undefined && Number.isFinite(patch.price)
            ? Math.max(0.01, Number(Number(patch.price).toFixed(2)))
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

  const getPromoCodes = (): PromoCode[] => {
    const stored = readJson<PromoCode[] | null>(STORAGE_KEYS.PROMO_CODES, null);
    if (!stored || !Array.isArray(stored)) {
      return SEED_PROMO_CODES;
    }
    return stored;
  };

  const savePromoCodes = (promoCodes: PromoCode[]): void => {
    writeJson(STORAGE_KEYS.PROMO_CODES, promoCodes);
  };

  const createPromoCode = (input: {
    code: string;
    discountPercent: number;
    label?: string;
    active?: boolean;
  }): { promoCodes: PromoCode[]; error?: string } => {
    const current = getPromoCodes();
    const normalized = input.code.trim().toUpperCase().replace(/\s+/g, '');
    if (!normalized || normalized.length < 3) {
      return {
        promoCodes: current,
        error: 'Promo code must be at least 3 characters.',
      };
    }
    if (current.some((p) => p.code === normalized)) {
      return {
        promoCodes: current,
        error: `Promo code "${normalized}" already exists.`,
      };
    }
    const pct = Math.min(90, Math.max(1, Math.round(input.discountPercent)));
    const newPromo: PromoCode = {
      code: normalized,
      label: input.label?.trim() || `${pct}% OFF Storewide`,
      discountRate: Number((pct / 100).toFixed(2)),
      active: input.active ?? true,
      createdAt: formatTodayDate(),
    };
    const next = [newPromo, ...current];
    savePromoCodes(next);
    return { promoCodes: next };
  };

  const togglePromoCode = (code: string): PromoCode[] => {
    const normalized = code.trim().toUpperCase();
    const next = getPromoCodes().map((p) =>
      p.code === normalized ? { ...p, active: !p.active } : p
    );
    savePromoCodes(next);
    return next;
  };

  const deletePromoCode = (code: string): PromoCode[] => {
    const normalized = code.trim().toUpperCase();
    const next = getPromoCodes().filter((p) => p.code !== normalized);
    savePromoCodes(next);
    return next;
  };

  const getOrders = (): Order[] => {
    const stored = readJson<Order[] | null>(STORAGE_KEYS.ORDERS, null);
    if (!stored || !Array.isArray(stored)) {
      return SEED_ORDERS;
    }
    return stored.map((order) => ({
      ...order,
      status: normalizeOrderStatus(order.status),
    }));
  };

  const saveOrders = (orders: Order[]): void => {
    writeJson(STORAGE_KEYS.ORDERS, orders);
  };

  const createOrder = (order: Order): Order[] => {
    const next = [order, ...getOrders()];
    saveOrders(next);
    return next;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus): Order[] => {
    const next = getOrders().map((order) =>
      order.id === orderId ? { ...order, status } : order
    );
    saveOrders(next);
    return next;
  };

  const getCart = (): CartItem[] => readJson<CartItem[]>(STORAGE_KEYS.CART, SEED_CART);
  const saveCart = (cart: CartItem[]): void => writeJson(STORAGE_KEYS.CART, cart);

  const getFavorites = (): string[] =>
    readJson<string[]>(STORAGE_KEYS.FAVORITES, SEED_FAVORITES);
  const saveFavorites = (favoriteIds: string[]): void =>
    writeJson(STORAGE_KEYS.FAVORITES, favoriteIds);

  const getAppliedPromo = (): string | null =>
    readJson<string | null>(STORAGE_KEYS.APPLIED_PROMO, null);
  const saveAppliedPromo = (code: string | null): void =>
    writeJson(STORAGE_KEYS.APPLIED_PROMO, code);

  const getDarkMode = (): boolean => readJson<boolean>(STORAGE_KEYS.DARK, false);
  const saveDarkMode = (dark: boolean): void => writeJson(STORAGE_KEYS.DARK, dark);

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
      return { ok: false, error: 'An Admin PIN is already configured.' };
    }
    const normalized = pin.trim();
    const normalizedConfirm = confirmPin.trim();
    if (normalized.length < 4) {
      return { ok: false, error: 'PIN must be at least 4 characters.' };
    }
    if (normalized !== normalizedConfirm) {
      return { ok: false, error: 'PIN and confirmation PIN do not match.' };
    }
    try {
      const pinHash = await hashPinWithSalt(normalized);
      storage.setItem(STORAGE_KEYS.ADMIN_PIN_HASH, pinHash);
      writeJson(STORAGE_KEYS.ADMIN_UNLOCKED, true);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to securely hash PIN in this browser.' };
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
      return { ok: false, error: 'No existing Admin PIN found.' };
    }
    const isCurrentValid = await verifyAdminPin(currentPin);
    if (!isCurrentValid) {
      return { ok: false, error: 'Current PIN is incorrect.' };
    }
    const normalizedNew = newPin.trim();
    const normalizedConfirm = confirmPin.trim();
    if (normalizedNew.length < 4) {
      return { ok: false, error: 'New PIN must be at least 4 characters.' };
    }
    if (normalizedNew !== normalizedConfirm) {
      return { ok: false, error: 'New PIN and confirmation do not match.' };
    }
    if (normalizedNew === currentPin.trim()) {
      return { ok: false, error: 'New PIN must differ from your current PIN.' };
    }
    try {
      const nextHash = await hashPinWithSalt(normalizedNew);
      storage.setItem(STORAGE_KEYS.ADMIN_PIN_HASH, nextHash);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to securely hash new PIN.' };
    }
  };

  const isAdminUnlocked = (): boolean =>
    hasAdminPin() && readJson<boolean>(STORAGE_KEYS.ADMIN_UNLOCKED, false);

  const setAdminUnlocked = (unlocked: boolean): void =>
    writeJson(STORAGE_KEYS.ADMIN_UNLOCKED, unlocked && hasAdminPin());

  const resetAllData = () => {
    saveProducts(SEED_PRODUCTS);
    savePromoCodes(SEED_PROMO_CODES);
    saveCart(SEED_CART);
    saveFavorites(SEED_FAVORITES);
    saveOrders(SEED_ORDERS);
    saveAppliedPromo(null);
    return {
      products: SEED_PRODUCTS,
      promoCodes: SEED_PROMO_CODES,
      cart: SEED_CART,
      favoriteIds: SEED_FAVORITES,
      orders: SEED_ORDERS,
      appliedPromo: null,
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
