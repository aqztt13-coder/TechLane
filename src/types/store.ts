export type Category =
  | 'الكل'
  | 'هواتف ذكية'
  | 'لابتوبات'
  | 'سماعات وصوتيات'
  | 'ساعات ذكية'
  | 'ألعاب'
  | 'إكسسوارات';

export type ProductCategory = Exclude<Category, 'الكل'>;

export type Brand = 'Apple' | 'Samsung' | 'Sony' | 'Logitech' | 'Asus' | (string & {});

export type ColorFamily = 'أسود' | 'فضي وتيتانيوم' | 'أزرق' | 'برتقالي';

export type PriceRangeKey =
  | 'all'
  | 'under-200k'
  | '200k-700k'
  | '700k-1500k'
  | '1500k-plus';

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

export const IRAQI_GOVERNORATES = [
  'بغداد',
  'البصرة',
  'نينوى',
  'أربيل',
  'السليمانية',
  'دهوك',
  'كركوك',
  'الأنبار',
  'ديالى',
  'بابل',
  'كربلاء',
  'النجف',
  'واسط',
  'القادسية',
  'ميسان',
  'ذي قار',
  'المثنى',
  'صلاح الدين',
] as const;

export type IraqiGovernorate = (typeof IRAQI_GOVERNORATES)[number];

export type PaymentMethod = 'COD' | 'ElectronicCard';

export type CardNetwork = 'QiCard' | 'Mastercard' | 'Visa';

export interface StoreSettings {
  baghdadBasraFee: number;
  otherGovernoratesFee: number;
  electronicPaymentEnabled: boolean;
}

export interface CheckoutCustomerDetails {
  fullName: string;
  governorate: IraqiGovernorate;
  address: string;
  phone: string;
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
  paymentMethod: PaymentMethod;
  cardNetwork?: CardNetwork;
  transactionId?: string;
  customerName: string;
  governorate: IraqiGovernorate;
  address: string;
  phone: string;
  promoCode: string | null;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  items: OrderItemSummary[];
}

export type ActiveTab = 'home' | 'orders' | 'favorites' | 'profile';
