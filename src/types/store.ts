export type Category =
  | 'All Tech'
  | 'Smartphones'
  | 'Laptops'
  | 'Audio & Headphones'
  | 'Smartwatches'
  | 'Gaming'
  | 'Accessories';

export type ProductCategory = Exclude<Category, 'All Tech'>;

export type Brand = 'Apple' | 'Samsung' | 'Sony' | 'Logitech' | 'Asus' | (string & {});

export type ColorFamily = 'Black' | 'Silver & Titanium' | 'Blue' | 'Orange';

export type PriceRangeKey = 'all' | 'under-150' | '150-500' | '500-1200' | '1200-plus';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc';

export type HardwareSvgType =
  | 'smartphone-ultra'
  | 'gaming-laptop'
  | 'earbuds'
  | 'smartwatch-round'
  | 'controller'
  | 'gan-charger'
  | 'mouse'
  | 'powerbank'
  | 'handheld';

export interface ProductColorOption {
  name: string;
  hex: string;
  family: ColorFamily;
}

export interface ProductSpecs {
  processorOrDriver: string;
  memoryOrBattery: string;
  storageOrOutput: string;
  warranty: string;
}

export interface ProductReview {
  author: string;
  badge: string;
  rating: number;
  comment: string;
}

export interface Product {
  id: string;
  name: string;
  brand: Brand;
  category: ProductCategory;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  image?: string;
  svgType?: HardwareSvgType;
  description: string;
  colors: ProductColorOption[];
  capacities: string[];
  specs: ProductSpecs;
  review: ProductReview;
  featured?: boolean;
}

export interface NewProductInput {
  name: string;
  brand: Brand;
  category: ProductCategory;
  price: number;
  stock: number;
  rating: number;
  image?: string;
  description?: string;
  specs: ProductSpecs;
  capacity?: string;
  colorName?: string;
  colorFamily?: ColorFamily;
}

export interface PromoCode {
  code: string;
  label: string;
  discountRate: number; // 0.30 = 30% off
  active: boolean;
  createdAt: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  brand: Brand;
  unitPrice: number;
  quantity: number;
  selectedColor: string;
  selectedCapacity: string;
  image?: string;
  svgType?: HardwareSvgType;
}

export interface FilterState {
  searchQuery: string;
  category: Category;
  minRating: number;
  priceRange: PriceRangeKey;
  brands: Brand[];
  capacities: string[];
  colorFamilies: ColorFamily[];
  sortBy: SortOption;
}

export type OrderStatus = 'Processing' | 'Shipped' | 'Delivered';

export interface OrderItemSummary {
  productId: string;
  name: string;
  variant: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: 'Apple Pay' | 'Card';
  customerName?: string;
  promoCode: string | null;
  subtotal: number;
  discount: number;
  total: number;
  items: OrderItemSummary[];
}

export type ActiveTab = 'home' | 'orders' | 'favorites' | 'profile';
