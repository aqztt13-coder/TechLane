import {
  IRAQI_GOVERNORATES,
  type CartItem,
  type CheckoutCustomerDetails,
  type FilterState,
  type IraqiGovernorate,
  type Product,
  type PromoCode,
  type StoreSettings,
} from '../types/store';
import {
  sanitizeImageUrl,
  sanitizePromoCodeInput,
  sanitizeSearchQuery,
  sanitizeText,
  validateIraqiPhone,
} from './security';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  baghdadBasraFee: 5000,
  otherGovernoratesFee: 8000,
  electronicPaymentEnabled: true,
};

const TIER_1_GOVERNORATES = new Set<IraqiGovernorate>(['بغداد', 'البصرة']);

export function isValidIraqiGovernorate(value: unknown): value is IraqiGovernorate {
  return (
    typeof value === 'string' &&
    (IRAQI_GOVERNORATES as readonly string[]).includes(value)
  );
}

export function getDeliveryFeeForGovernorate(
  governorate: IraqiGovernorate | '' | null | undefined,
  settings: StoreSettings = DEFAULT_STORE_SETTINGS
): number {
  if (!governorate || !isValidIraqiGovernorate(governorate)) return 0;
  const rawFee = TIER_1_GOVERNORATES.has(governorate)
    ? settings.baghdadBasraFee
    : settings.otherGovernoratesFee;
  return Number.isFinite(rawFee) ? Math.min(1_000_000, Math.max(0, Math.round(rawFee))) : 0;
}

export const DEFAULT_FILTERS: FilterState = {
  searchQuery: '',
  category: 'الكل',
  minRating: 0,
  priceRange: 'all',
  brands: [],
  capacities: [],
  colorFamilies: [],
  sortBy: 'featured',
};

export const DEFAULT_PROMO_CODES: PromoCode[] = [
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

/**
 * Formats an Iraqi Dinar amount using clear Western digits with comma separators
 * and no unnecessary decimal places (e.g., "1,250,000 د.ع").
 */
export function formatIQD(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${safeAmount.toLocaleString('en-US')} د.ع`;
}

export const formatCurrency = formatIQD;

export function buildCartItemKey(
  productId: string,
  color: string,
  capacity: string
): string {
  return `${productId}__${color}__${capacity}`;
}

/**
 * Reconciles untrusted / persisted cart items strictly against the canonical
 * product catalog: overrides tampered prices/names, clamps quantities between
 * 1 and available stock, drops missing or out-of-stock products, and validates variants.
 */
export function reconcileCartWithCatalog(
  items: CartItem[],
  products: Product[]
): CartItem[] {
  if (!Array.isArray(items) || !Array.isArray(products)) return [];

  const productMap = new Map(products.map((p) => [p.id, p]));
  const merged = new Map<string, CartItem>();

  for (const rawItem of items) {
    if (!rawItem || typeof rawItem !== 'object') continue;
    const product = productMap.get(rawItem.productId);
    if (!product || !Number.isFinite(product.stock) || product.stock <= 0) {
      continue;
    }

    const rawQty = Number(rawItem.quantity);
    if (!Number.isFinite(rawQty) || rawQty <= 0) continue;

    const requestedColor = sanitizeText(rawItem.selectedColor ?? '', 60);
    const matchedColor =
      product.colors.find((c) => c.name === requestedColor)?.name ??
      product.colors[0]?.name ??
      'قياسي';

    const requestedCapacity = sanitizeText(rawItem.selectedCapacity ?? '', 60);
    const matchedCapacity =
      product.capacities.find((cap) => cap === requestedCapacity) ??
      product.capacities[0] ??
      'قياسي';

    const canonicalKey = buildCartItemKey(
      product.id,
      matchedColor,
      matchedCapacity
    );

    const existing = merged.get(canonicalKey);
    const combinedQty = (existing?.quantity ?? 0) + Math.round(rawQty);
    const clampedQty = Math.min(product.stock, Math.max(1, combinedQty));

    merged.set(canonicalKey, {
      key: canonicalKey,
      productId: product.id,
      name: sanitizeText(product.name, 120),
      brand: sanitizeText(product.brand, 60),
      unitPrice: Math.max(1, Math.round(product.price)),
      quantity: clampedQty,
      selectedColor: matchedColor,
      selectedCapacity: matchedCapacity,
      image: sanitizeImageUrl(product.image),
      svgType: product.svgType,
    });
  }

  return Array.from(merged.values());
}

export function addOrIncrementCartItem(
  items: CartItem[],
  product: Product,
  selectedColor: string,
  selectedCapacity: string,
  quantity = 1
): CartItem[] {
  if (!Number.isFinite(product.stock) || product.stock <= 0) return items;

  const safeColor =
    product.colors.find((c) => c.name === sanitizeText(selectedColor, 60))?.name ??
    product.colors[0]?.name ??
    'قياسي';
  const safeCapacity =
    product.capacities.find((cap) => cap === sanitizeText(selectedCapacity, 60)) ??
    product.capacities[0] ??
    'قياسي';

  const safeDelta = Number.isFinite(quantity) ? Math.max(1, Math.round(quantity)) : 1;
  const key = buildCartItemKey(product.id, safeColor, safeCapacity);
  const existing = items.find((item) => item.key === key);

  if (existing) {
    return items.map((item) =>
      item.key === key
        ? {
            ...item,
            unitPrice: Math.max(1, Math.round(product.price)),
            quantity: Math.min(product.stock, Math.max(1, item.quantity + safeDelta)),
          }
        : item
    );
  }

  return [
    ...items,
    {
      key,
      productId: product.id,
      name: sanitizeText(product.name, 120),
      brand: sanitizeText(product.brand, 60),
      unitPrice: Math.max(1, Math.round(product.price)),
      quantity: Math.min(product.stock, safeDelta),
      selectedColor: safeColor,
      selectedCapacity: safeCapacity,
      image: sanitizeImageUrl(product.image),
      svgType: product.svgType,
    },
  ];
}

export function updateCartItemQuantity(
  items: CartItem[],
  key: string,
  delta: number,
  maxStock?: number
): CartItem[] {
  const safeDelta = Number.isFinite(delta) ? Math.round(delta) : 0;
  return items
    .map((item) => {
      if (item.key !== key) return item;
      const nextQty = item.quantity + safeDelta;
      const capped =
        maxStock !== undefined && Number.isFinite(maxStock)
          ? Math.min(Math.max(0, Math.round(maxStock)), nextQty)
          : nextQty;
      return { ...item, quantity: capped };
    })
    .filter((item) => item.quantity > 0);
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  appliedPromoLabel: string | null;
}

export function calculateCartTotals(
  items: CartItem[],
  promoCode: string | null,
  promoCodes: PromoCode[] = DEFAULT_PROMO_CODES,
  catalogProducts?: Product[],
  governorate?: IraqiGovernorate | '' | null,
  storeSettings: StoreSettings = DEFAULT_STORE_SETTINGS
): CartTotals {
  const verifiedItems = catalogProducts
    ? reconcileCartWithCatalog(items, catalogProducts)
    : items.filter(
        (item) =>
          item &&
          Number.isFinite(item.unitPrice) &&
          item.unitPrice > 0 &&
          Number.isFinite(item.quantity) &&
          item.quantity >= 1
      );

  const itemCount = verifiedItems.reduce(
    (sum, item) => sum + Math.max(1, Math.round(item.quantity)),
    0
  );
  const subtotal = verifiedItems.reduce(
    (sum, item) =>
      sum + Math.max(1, Math.round(item.unitPrice)) * Math.max(1, Math.round(item.quantity)),
    0
  );

  const normalizedCode = promoCode ? sanitizePromoCodeInput(promoCode) : '';
  const promo = normalizedCode
    ? promoCodes.find(
        (p) =>
          sanitizePromoCodeInput(p.code) === normalizedCode &&
          p.active &&
          Number.isFinite(p.discountRate) &&
          p.discountRate > 0 &&
          p.discountRate <= 0.9
      )
    : undefined;

  const discountRate = promo
    ? Math.min(0.9, Math.max(0.01, promo.discountRate))
    : 0;
  const discount = promo ? Math.round(subtotal * discountRate) : 0;
  const deliveryFee =
    itemCount > 0 && governorate
      ? getDeliveryFeeForGovernorate(governorate, storeSettings)
      : 0;
  const total = Math.max(0, Math.round(subtotal - discount + deliveryFee));

  return {
    itemCount,
    subtotal: Math.round(subtotal),
    discount,
    deliveryFee,
    total,
    appliedPromoLabel: promo
      ? `${normalizedCode} (${sanitizeText(promo.label, 80)})`
      : null,
  };
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutCustomerDetails, string>>;
  sanitized?: CheckoutCustomerDetails;
}

export function validateCheckoutDetails(input: {
  fullName: string;
  governorate: string;
  address: string;
  phone: string;
}): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutCustomerDetails, string>> = {};
  const fullName = sanitizeText(input.fullName ?? '', 80);
  const address = sanitizeText(input.address ?? '', 180);
  const phoneResult = validateIraqiPhone(input.phone ?? '');

  if (fullName.length < 2) {
    errors.fullName = 'يرجى إدخال الاسم الكامل للمستلم.';
  }

  if (!isValidIraqiGovernorate(input.governorate)) {
    errors.governorate = 'يرجى اختيار المحافظة العراقية.';
  }

  if (address.length < 4) {
    errors.address = 'يرجى كتابة المنطقة وأقرب نقطة دالة للتوصيل.';
  }

  if (!phoneResult.valid) {
    errors.phone = phoneResult.error;
  }

  if (Object.keys(errors).length > 0 || !isValidIraqiGovernorate(input.governorate)) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      fullName,
      governorate: input.governorate,
      address,
      phone: phoneResult.normalized,
    },
  };
}

export function validatePromoCode(
  code: string,
  promoCodes: PromoCode[] = DEFAULT_PROMO_CODES
): {
  valid: boolean;
  normalized: string;
  message: string;
} {
  const normalized = sanitizePromoCodeInput(code);
  if (!normalized) {
    return {
      valid: false,
      normalized: '',
      message: 'أدخل كود الخصم مثل TECH30.',
    };
  }
  const promo = promoCodes.find(
    (p) => sanitizePromoCodeInput(p.code) === normalized
  );
  if (!promo) {
    return {
      valid: false,
      normalized,
      message: `كود "${normalized}" غير صالح. جرّب كود خصم فعالاً.`,
    };
  }
  if (!promo.active) {
    return {
      valid: false,
      normalized,
      message: `كود "${normalized}" متوقف حالياً.`,
    };
  }
  return {
    valid: true,
    normalized,
    message: `تم تطبيق ${normalized}: ${sanitizeText(promo.label, 80)}!`,
  };
}

export function matchesPriceRange(
  price: number,
  range: FilterState['priceRange']
): boolean {
  switch (range) {
    case 'under-200k':
      return price < 200_000;
    case '200k-700k':
      return price >= 200_000 && price <= 700_000;
    case '700k-1500k':
      return price > 700_000 && price <= 1_500_000;
    case '1500k-plus':
      return price > 1_500_000;
    case 'all':
    default:
      return true;
  }
}

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState
): Product[] {
  const q = sanitizeSearchQuery(filters.searchQuery).trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category !== 'الكل' && product.category !== filters.category) {
      return false;
    }

    if (q) {
      const haystack = [
        product.name,
        product.brand,
        product.category,
        product.description,
        product.specs.processorOrDriver,
        product.specs.memoryOrBattery,
        product.specs.storageOrOutput,
        ...product.capacities,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (filters.minRating > 0 && product.rating < filters.minRating) {
      return false;
    }

    if (!matchesPriceRange(product.price, filters.priceRange)) {
      return false;
    }

    if (filters.brands.length > 0 && !filters.brands.includes(product.brand)) {
      return false;
    }

    if (filters.capacities.length > 0) {
      const hasCapacity = product.capacities.some((cap) =>
        filters.capacities.includes(cap)
      );
      if (!hasCapacity) return false;
    }

    if (filters.colorFamilies.length > 0) {
      const hasColor = product.colors.some((color) =>
        filters.colorFamilies.includes(color.family)
      );
      if (!hasColor) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating-desc':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
      break;
  }

  return sorted;
}

export function countActiveFilters(filters: FilterState): number {
  let count = 0;
  if (filters.minRating > 0) count += 1;
  if (filters.priceRange !== 'all') count += 1;
  count += filters.brands.length;
  count += filters.capacities.length;
  count += filters.colorFamilies.length;
  if (filters.sortBy !== 'featured') count += 1;
  return count;
}
