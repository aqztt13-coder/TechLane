import type { CartItem, FilterState, Product, PromoCode } from '../types/store';

export const DEFAULT_FILTERS: FilterState = {
  searchQuery: '',
  category: 'All Tech',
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

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function buildCartItemKey(
  productId: string,
  color: string,
  capacity: string
): string {
  return `${productId}__${color}__${capacity}`;
}

export function addOrIncrementCartItem(
  items: CartItem[],
  product: Product,
  selectedColor: string,
  selectedCapacity: string,
  quantity = 1
): CartItem[] {
  if (product.stock <= 0) return items;
  const key = buildCartItemKey(product.id, selectedColor, selectedCapacity);
  const existing = items.find((item) => item.key === key);
  if (existing) {
    return items.map((item) =>
      item.key === key
        ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
        : item
    );
  }
  return [
    ...items,
    {
      key,
      productId: product.id,
      name: product.name,
      brand: product.brand,
      unitPrice: product.price,
      quantity: Math.min(product.stock, Math.max(1, quantity)),
      selectedColor,
      selectedCapacity,
      image: product.image,
      svgType: product.svgType,
    },
  ];
}

export function updateCartItemQuantity(
  items: CartItem[],
  key: string,
  delta: number
): CartItem[] {
  return items
    .map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
  appliedPromoLabel: string | null;
}

export function calculateCartTotals(
  items: CartItem[],
  promoCode: string | null,
  promoCodes: PromoCode[] = DEFAULT_PROMO_CODES
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const normalizedCode = promoCode ? promoCode.trim().toUpperCase() : '';
  const promo = normalizedCode
    ? promoCodes.find((p) => p.code.toUpperCase() === normalizedCode && p.active)
    : undefined;
  const discount = promo ? Number((subtotal * promo.discountRate).toFixed(2)) : 0;
  const total = Math.max(0, Number((subtotal - discount).toFixed(2)));

  return {
    itemCount,
    subtotal: Number(subtotal.toFixed(2)),
    discount,
    total,
    appliedPromoLabel: promo ? `${normalizedCode} (${promo.label})` : null,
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
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, normalized: '', message: 'Enter a promo code such as TECH30.' };
  }
  const promo = promoCodes.find((p) => p.code.toUpperCase() === normalized);
  if (!promo) {
    return {
      valid: false,
      normalized,
      message: `Code "${normalized}" is invalid. Try an active promo code.`,
    };
  }
  if (!promo.active) {
    return {
      valid: false,
      normalized,
      message: `Code "${normalized}" is currently inactive.`,
    };
  }
  return {
    valid: true,
    normalized,
    message: `Applied ${normalized}: ${promo.label}!`,
  };
}

export function matchesPriceRange(price: number, range: FilterState['priceRange']): boolean {
  switch (range) {
    case 'under-150':
      return price < 150;
    case '150-500':
      return price >= 150 && price <= 500;
    case '500-1200':
      return price > 500 && price <= 1200;
    case '1200-plus':
      return price > 1200;
    case 'all':
    default:
      return true;
  }
}

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState
): Product[] {
  const q = filters.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category !== 'All Tech' && product.category !== filters.category) {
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
