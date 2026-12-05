import type { Brand, Category, ColorFamily, Product } from '../types/store';

export const HERO_PROMOS = [
  {
    id: 'promo-smart-gadgets',
    headline: 'Get 30% OFF on Smart Gadgets!',
    subcopy: 'Limited time tech deals. Use code TECH30 at checkout.',
    ctaLabel: 'Shop Now',
    targetCategory: 'All Tech' as Category,
    badge: 'TECH30',
  },
  {
    id: 'promo-audio-pro',
    headline: 'Studio Spatial Audio, Engineered Pure.',
    subcopy: 'Save on flagship noise-canceling headphones and hi-res earbuds.',
    ctaLabel: 'Explore Audio',
    targetCategory: 'Audio & Headphones' as Category,
    badge: 'HI-RES',
  },
  {
    id: 'promo-pro-workstations',
    headline: 'M4 & RTX Laptops Ready to Ship.',
    subcopy: 'Ultra-thin aluminum powerhouses built for creators and gamers.',
    ctaLabel: 'Shop Laptops',
    targetCategory: 'Laptops' as Category,
    badge: 'NEW GEN',
  },
];

export const HERO_IMAGE = '/src/assets/images/hero_smart_gadgets_1796451261032.jpg';

export const CATEGORIES: Category[] = [
  'All Tech',
  'Smartphones',
  'Laptops',
  'Audio & Headphones',
  'Smartwatches',
  'Gaming',
  'Accessories',
];

export const BRANDS: Brand[] = ['Apple', 'Samsung', 'Sony', 'Logitech', 'Asus'];

export const CAPACITY_OPTIONS: string[] = [
  '128GB',
  '256GB',
  '512GB',
  '1TB',
  '20,000mAh',
  '65W GaN',
  'Standard',
];

export const COLOR_FAMILIES: { label: ColorFamily; swatch: string }[] = [
  { label: 'Black', swatch: '#18181B' },
  { label: 'Silver & Titanium', swatch: '#94A3B8' },
  { label: 'Blue', swatch: '#2563EB' },
  { label: 'Orange', swatch: '#F97316' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'sony-wh1000xm5',
    name: 'Sony WH-1000XM5 Headphones',
    brand: 'Sony',
    category: 'Audio & Headphones',
    price: 349,
    originalPrice: 399,
    rating: 4.9,
    reviewCount: 1284,
    stock: 8,
    image: '/src/assets/images/tech_headphones_sony_1796451259920.jpg',
    featured: true,
    description:
      'Industry-leading dual-processor active noise cancellation with 8 microphones, crystal-clear call pickup, and ultra-plush synthetic leather earcups.',
    colors: [
      { name: 'Midnight Black', hex: '#18181B', family: 'Black' },
      { name: 'Platinum Silver', hex: '#CBD5E1', family: 'Silver & Titanium' },
      { name: 'Midnight Blue', hex: '#1E3A8A', family: 'Blue' },
    ],
    capacities: ['Standard'],
    specs: {
      processorOrDriver: '30mm Carbon Fiber + QN1',
      memoryOrBattery: '30 Hours ANC Playback',
      storageOrOutput: 'LDAC / Multipoint BT 5.3',
      warranty: '2-Year Sony Care',
    },
    review: {
      author: 'Marcus T.',
      badge: 'Verified Audio Engineer',
      rating: 5,
      comment:
        'Silences cabin rumble completely on transcontinental flights while keeping vocal mids remarkably crisp.',
    },
  },
  {
    id: 'macbook-pro-m4',
    name: 'MacBook Pro 14" M4',
    brand: 'Apple',
    category: 'Laptops',
    price: 1599,
    originalPrice: 1799,
    rating: 4.9,
    reviewCount: 842,
    stock: 6,
    image: '/src/assets/images/tech_laptop_macbook_1796451259775.jpg',
    featured: true,
    description:
      'Next-generation M4 silicon in an anodized space-black aluminum chassis with Liquid Retina XDR 120Hz display and all-day thermal efficiency.',
    colors: [
      { name: 'Space Black', hex: '#1E293B', family: 'Black' },
      { name: 'Silver Aluminum', hex: '#CBD5E1', family: 'Silver & Titanium' },
    ],
    capacities: ['512GB', '1TB'],
    specs: {
      processorOrDriver: 'Apple M4 10-Core CPU/GPU',
      memoryOrBattery: '16GB RAM · 22hr Battery',
      storageOrOutput: '512GB / 1TB NVMe SSD',
      warranty: '1-Year Apple Warranty',
    },
    review: {
      author: 'Elena R.',
      badge: 'Verified Software Lead',
      rating: 5,
      comment:
        'Compiles massive TypeScript and Rust monorepos silently without the fans ever spinning up.',
    },
  },
  {
    id: 'iphone-16-pro',
    name: 'iPhone 16 Pro',
    brand: 'Apple',
    category: 'Smartphones',
    price: 999,
    rating: 4.8,
    reviewCount: 2140,
    stock: 11,
    image: '/src/assets/images/tech_phone_iphone_1796451260555.jpg',
    featured: true,
    description:
      'Grade 5 brushed titanium enclosure powered by the A18 Pro chip, dedicated Camera Control shutter, and 4K 120fps Dolby Vision capture.',
    colors: [
      { name: 'Natural Titanium', hex: '#9CA3AF', family: 'Silver & Titanium' },
      { name: 'Black Titanium', hex: '#18181B', family: 'Black' },
      { name: 'Deep Pacific Blue', hex: '#1D4ED8', family: 'Blue' },
    ],
    capacities: ['128GB', '256GB', '512GB', '1TB'],
    specs: {
      processorOrDriver: 'A18 Pro 3nm Neural Chip',
      memoryOrBattery: '8GB RAM · 27hr Video',
      storageOrOutput: '128GB–1TB NVMe · USB-C 3',
      warranty: '1-Year Apple Warranty',
    },
    review: {
      author: 'Devon K.',
      badge: 'Verified Mobile Creator',
      rating: 5,
      comment:
        'The 5x tetraprism telephoto and instant RAW shutter response completely replaced my travel mirrorless kit.',
    },
  },
  {
    id: 'apple-watch-ultra-2',
    name: 'Apple Watch Ultra 2',
    brand: 'Apple',
    category: 'Smartwatches',
    price: 799,
    rating: 4.9,
    reviewCount: 615,
    stock: 5,
    image: '/src/assets/images/tech_watch_ultra_1796451261555.jpg',
    featured: true,
    description:
      '49mm aerospace titanium case with 3000-nit sapphire display, precision dual-frequency GPS, and 100m water resistance.',
    colors: [
      { name: 'Alpine Orange Loop', hex: '#F97316', family: 'Orange' },
      { name: 'Titanium Slate', hex: '#64748B', family: 'Silver & Titanium' },
      { name: 'Obsidian Trail', hex: '#18181B', family: 'Black' },
    ],
    capacities: ['Standard'],
    specs: {
      processorOrDriver: 'S9 SiP Dual-Core + U2',
      memoryOrBattery: '36hr Normal · 72hr Low',
      storageOrOutput: '64GB On-Device Storage',
      warranty: '1-Year Apple Warranty',
    },
    review: {
      author: 'Liam V.',
      badge: 'Verified Triathlete',
      rating: 5,
      comment:
        'Dual-band GPS locks onto downtown canyon runs effortlessly and the screen stays readable in direct noon glare.',
    },
  },
  {
    id: 'logitech-g-pro-keyboard',
    name: 'Logitech G Pro X 75% Keyboard',
    brand: 'Logitech',
    category: 'Gaming',
    price: 179,
    originalPrice: 219,
    rating: 4.8,
    reviewCount: 430,
    stock: 14,
    image: '/src/assets/images/tech_keyboard_gaming_1796451261305.jpg',
    featured: true,
    description:
      'Tournament-grade 75% CNC aluminum mechanical keyboard with factory-lubed tactile switches, gasket mount acoustics, and LIGHTSPEED wireless.',
    colors: [
      { name: 'Graphite Cobalt', hex: '#1E293B', family: 'Black' },
      { name: 'Royal Blue Accent', hex: '#2563EB', family: 'Blue' },
    ],
    capacities: ['Standard'],
    specs: {
      processorOrDriver: 'GX Tactile Hot-Swap Switches',
      memoryOrBattery: '50hr LIGHTSPEED Wireless',
      storageOrOutput: 'USB-C Coiled + 2.4GHz Dongle',
      warranty: '2-Year Logitech Hardware',
    },
    review: {
      author: 'Noah S.',
      badge: 'Verified Competitive Gamer',
      rating: 5,
      comment:
        'Zero wobble on the PBT keycaps and sub-millisecond wireless latency even in crowded LAN rooms.',
    },
  },
  {
    id: 'samsung-s24-ultra',
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    category: 'Smartphones',
    price: 1199,
    originalPrice: 1299,
    rating: 4.8,
    reviewCount: 1620,
    stock: 9,
    svgType: 'smartphone-ultra',
    featured: true,
    description:
      'Built-in S Pen precision, anti-reflective Gorilla Armor 6.8" QHD+ AMOLED display, and 200MP quad telephoto optics.',
    colors: [
      { name: 'Titanium Black', hex: '#18181B', family: 'Black' },
      { name: 'Titanium Gray', hex: '#94A3B8', family: 'Silver & Titanium' },
      { name: 'Titanium Blue', hex: '#3B82F6', family: 'Blue' },
    ],
    capacities: ['256GB', '512GB', '1TB'],
    specs: {
      processorOrDriver: 'Snapdragon 8 Gen 3',
      memoryOrBattery: '12GB RAM · 5,000mAh',
      storageOrOutput: '256GB–1TB UFS 4.0',
      warranty: '1-Year Samsung Care',
    },
    review: {
      author: 'Priya N.',
      badge: 'Verified Tech Reviewer',
      rating: 5,
      comment:
        'The matte anti-reflective glass makes reading outdoors effortless, and battery easily pushes past 1.5 days.',
    },
  },
  {
    id: 'asus-rog-zephyrus-g16',
    name: 'Asus ROG Zephyrus G16',
    brand: 'Asus',
    category: 'Laptops',
    price: 1899,
    rating: 4.7,
    reviewCount: 318,
    stock: 4,
    svgType: 'gaming-laptop',
    description:
      'CNC-milled 16-inch creator & gaming powerhouse featuring a 240Hz Nebula OLED panel, vapor-chamber cooling, and RTX 4070 graphics.',
    colors: [
      { name: 'Eclipse Gray', hex: '#334155', family: 'Black' },
      { name: 'Platinum White', hex: '#E2E8F0', family: 'Silver & Titanium' },
    ],
    capacities: ['1TB'],
    specs: {
      processorOrDriver: 'Core Ultra 9 + RTX 4070',
      memoryOrBattery: '32GB RAM · 90Wh Battery',
      storageOrOutput: '1TB PCIe 4.0 NVMe SSD',
      warranty: '2-Year Asus Global',
    },
    review: {
      author: 'Jordan M.',
      badge: 'Verified 3D Artist',
      rating: 5,
      comment:
        'Desktop-class Blender viewport rendering in a chassis thin enough to slip into an everyday commuter sleeve.',
    },
  },
  {
    id: 'sony-wf1000xm5-earbuds',
    name: 'Sony WF-1000XM5 Earbuds',
    brand: 'Sony',
    category: 'Audio & Headphones',
    price: 249,
    originalPrice: 299,
    rating: 4.7,
    reviewCount: 910,
    stock: 17,
    svgType: 'earbuds',
    description:
      'Compact hi-res true wireless earbuds with Dynamic Driver X, noise-isolation foam tips, and wireless Qi charging case.',
    colors: [
      { name: 'Matte Black', hex: '#18181B', family: 'Black' },
      { name: 'Smoky Silver', hex: '#CBD5E1', family: 'Silver & Titanium' },
    ],
    capacities: ['Standard'],
    specs: {
      processorOrDriver: '8.4mm Dynamic Driver X',
      memoryOrBattery: '24hr Total (8hr + Case)',
      storageOrOutput: 'Bluetooth 5.3 · IPX4',
      warranty: '1-Year Sony Warranty',
    },
    review: {
      author: 'Hannah L.',
      badge: 'Verified Daily Commuter',
      rating: 5,
      comment:
        'Fits flush in the ear with noticeably deeper sub-bass than previous generations.',
    },
  },
  {
    id: 'samsung-galaxy-watch-ultra',
    name: 'Samsung Galaxy Watch 7 Pro',
    brand: 'Samsung',
    category: 'Smartwatches',
    price: 429,
    rating: 4.6,
    reviewCount: 385,
    stock: 12,
    svgType: 'smartwatch-round',
    description:
      'Cushion-titanium bezel smartwatch featuring BioActive heart-rate tracking, dual-frequency GPS, and 3nm WearOS performance.',
    colors: [
      { name: 'Titanium Gray', hex: '#64748B', family: 'Silver & Titanium' },
      { name: 'Peak Orange', hex: '#F97316', family: 'Orange' },
      { name: 'Onyx Black', hex: '#18181B', family: 'Black' },
    ],
    capacities: ['Standard'],
    specs: {
      processorOrDriver: 'Exynos W1000 3nm Penta',
      memoryOrBattery: '2GB RAM · 590mAh (80hr)',
      storageOrOutput: '32GB Storage · 10ATM',
      warranty: '1-Year Samsung Care',
    },
    review: {
      author: 'Tariq A.',
      badge: 'Verified Trail Runner',
      rating: 4.6,
      comment:
        'Multi-day battery easily handles weekend ultra-marathons with full GPS tracking active.',
    },
  },
  {
    id: 'sony-dualsense-edge',
    name: 'Sony DualSense Edge Pro',
    brand: 'Sony',
    category: 'Gaming',
    price: 199,
    rating: 4.8,
    reviewCount: 740,
    stock: 7,
    svgType: 'controller',
    description:
      'Customizable pro wireless controller with swappable stick modules, back paddle buttons, adaptive triggers, and braided locking USB-C cable.',
    colors: [
      { name: 'Midnight Black', hex: '#18181B', family: 'Black' },
      { name: 'Cobalt Edition', hex: '#2563EB', family: 'Blue' },
    ],
    capacities: ['Standard'],
    specs: {
      processorOrDriver: 'Haptic Feedback + Gyro',
      memoryOrBattery: 'On-Board 4 Profiles',
      storageOrOutput: 'USB-C Braided + BT 5.1',
      warranty: '1-Year PlayStation Care',
    },
    review: {
      author: 'Chris P.',
      badge: 'Verified FPS Player',
      rating: 5,
      comment:
        'Half-dome back paddles and hair-trigger locks shave precious milliseconds off every shot.',
    },
  },
  {
    id: 'gan-fast-charger-65w',
    name: '65W GaN Fast Charger Trio',
    brand: 'Asus',
    category: 'Accessories',
    price: 59,
    originalPrice: 75,
    rating: 4.8,
    reviewCount: 1490,
    stock: 24,
    svgType: 'gan-charger',
    featured: true,
    description:
      'Pocket-sized Gallium Nitride 65W USB-C PD 3.1 wall adapter capable of simultaneously fast-charging a laptop, phone, and earbuds.',
    colors: [
      { name: 'Obsidian Matte', hex: '#18181B', family: 'Black' },
      { name: 'Glacier Silver', hex: '#E2E8F0', family: 'Silver & Titanium' },
    ],
    capacities: ['65W GaN'],
    specs: {
      processorOrDriver: 'GaN-III Thermal Architecture',
      memoryOrBattery: 'Dynamic 45W + 20W Split',
      storageOrOutput: '2x USB-C PD + 1x USB-A',
      warranty: '2-Year Replacement',
    },
    review: {
      author: 'Samira K.',
      badge: 'Verified Traveler',
      rating: 5,
      comment:
        'Replaced three bulky bricks in my tech pouch and stays surprisingly cool under full 65W laptop load.',
    },
  },
  {
    id: 'logitech-mx-master-3s',
    name: 'Logitech MX Master 3S Mouse',
    brand: 'Logitech',
    category: 'Accessories',
    price: 99,
    rating: 4.9,
    reviewCount: 3120,
    stock: 19,
    svgType: 'mouse',
    featured: true,
    description:
      'Ergonomic wireless performance mouse with whisper-quiet switches, 8000 DPI glass-tracking sensor, and electromagnetic MagSpeed scroll wheel.',
    colors: [
      { name: 'Graphite', hex: '#334155', family: 'Black' },
      { name: 'Pale Gray', hex: '#CBD5E1', family: 'Silver & Titanium' },
    ],
    capacities: ['Standard'],
    specs: {
      processorOrDriver: '8000 DPI Darkfield Laser',
      memoryOrBattery: '70-Day USB-C Rechargeable',
      storageOrOutput: '3-Device Flow + Logi Bolt',
      warranty: '2-Year Logitech Hardware',
    },
    review: {
      author: 'Daniel W.',
      badge: 'Verified Product Designer',
      rating: 5,
      comment:
        'Thumb side-scroll for timelines and silent clicks make 8-hour editing sessions completely fatigue-free.',
    },
  },
  {
    id: 'samsung-powerbank-20k',
    name: 'Samsung 20,000mAh Power Bank',
    brand: 'Samsung',
    category: 'Accessories',
    price: 79,
    rating: 4.7,
    reviewCount: 530,
    stock: 15,
    svgType: 'powerbank',
    description:
      'High-density 20,000mAh portable battery pack with 45W Super Fast Charging 2.0 across triple bidirectional USB-C ports.',
    colors: [
      { name: 'Titanium Slate', hex: '#64748B', family: 'Silver & Titanium' },
      { name: 'Cobalt Blue', hex: '#2563EB', family: 'Blue' },
    ],
    capacities: ['20,000mAh'],
    specs: {
      processorOrDriver: 'PD 3.0 PPS Controller',
      memoryOrBattery: '20,000mAh / 74Wh Airline Safe',
      storageOrOutput: '3x USB-C (45W Max)',
      warranty: '1-Year Samsung Warranty',
    },
    review: {
      author: 'Rachel B.',
      badge: 'Verified Field Producer',
      rating: 4.8,
      comment:
        'Charges my MacBook Air and camera batteries simultaneously on shoot days without breaking a sweat.',
    },
  },
  {
    id: 'asus-rog-ally-x',
    name: 'Asus ROG Ally X Handheld',
    brand: 'Asus',
    category: 'Gaming',
    price: 799,
    rating: 4.8,
    reviewCount: 492,
    stock: 6,
    svgType: 'handheld',
    description:
      'Portable Windows PC gaming handheld upgraded with 24GB high-speed RAM, 1TB M.2 2280 SSD, and massive 80Wh endurance battery.',
    colors: [
      { name: 'Stealth Black', hex: '#18181B', family: 'Black' },
    ],
    capacities: ['1TB'],
    specs: {
      processorOrDriver: 'AMD Ryzen Z1 Extreme',
      memoryOrBattery: '24GB LPDDR5X · 80Wh',
      storageOrOutput: '1TB NVMe + Dual USB-C',
      warranty: '1-Year Asus Warranty',
    },
    review: {
      author: 'Kevin H.',
      badge: 'Verified PC Enthusiast',
      rating: 5,
      comment:
        'Double the battery life of the original model and Hall-effect ergonomics feel rock solid for 3-hour flights.',
    },
  },
];
