import type { Brand, Category, ColorFamily, Product } from '../types/store';

export const HERO_PROMOS = [
  {
    id: 'promo-smart-gadgets',
    headline: 'خصم 30% على أحدث الإلكترونيات! عروض لفترة محدودة.',
    subcopy: 'استخدم كود الخصم TECH30 عند إتمام الطلب للحصول على خصم فوري.',
    ctaLabel: 'تسوق الآن',
    targetCategory: 'الكل' as Category,
    badge: 'TECH30',
  },
  {
    id: 'promo-audio-pro',
    headline: 'صوت محيطي احترافي بنقاء استثنائي.',
    subcopy: 'وفر الآن على سماعات عزل الضوضاء الرائدة وسماعات الأذن اللاسلكية.',
    ctaLabel: 'تصفح الصوتيات',
    targetCategory: 'سماعات وصوتيات' as Category,
    badge: 'HI-RES',
  },
  {
    id: 'promo-pro-workstations',
    headline: 'أجهزة M4 و RTX جاهزة للشحن الفوري.',
    subcopy: 'أداء فائق بتصميم ألمنيوم نحيف مصمم للمبدعين ومحترفي الألعاب.',
    ctaLabel: 'تسوق اللابتوبات',
    targetCategory: 'لابتوبات' as Category,
    badge: 'NEW GEN',
  },
];

export const HERO_IMAGE = '/src/assets/images/hero_smart_gadgets_1796451261032.jpg';

export const CATEGORIES: Category[] = [
  'الكل',
  'هواتف ذكية',
  'لابتوبات',
  'سماعات وصوتيات',
  'ساعات ذكية',
  'ألعاب',
  'إكسسوارات',
];

export const BRANDS: Brand[] = ['Apple', 'Samsung', 'Sony', 'Logitech', 'Asus'];

export const CAPACITY_OPTIONS: string[] = [
  '128GB',
  '256GB',
  '512GB',
  '1TB',
  '20,000mAh',
  '65W GaN',
  'قياسي',
];

export const COLOR_FAMILIES: { label: ColorFamily; swatch: string }[] = [
  { label: 'أسود', swatch: '#18181B' },
  { label: 'فضي وتيتانيوم', swatch: '#94A3B8' },
  { label: 'أزرق', swatch: '#2563EB' },
  { label: 'برتقالي', swatch: '#F97316' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'sony-wh1000xm5',
    name: 'سماعات Sony WH-1000XM5 اللاسلكية',
    brand: 'Sony',
    category: 'سماعات وصوتيات',
    price: 480000,
    originalPrice: 540000,
    rating: 4.9,
    reviewCount: 1284,
    stock: 8,
    image: '/src/assets/images/tech_headphones_sony_1796451259920.jpg',
    featured: true,
    description:
      'عزل ضوضاء نشط رائد بمعالجين مزدوجين و8 مايكروفونات لمكالمات فائقة الوضوح ووسائد أذن فائقة النعومة.',
    colors: [
      { name: 'أسود ليلي', hex: '#18181B', family: 'أسود' },
      { name: 'فضي بلاتيني', hex: '#CBD5E1', family: 'فضي وتيتانيوم' },
      { name: 'أزرق داكن', hex: '#1E3A8A', family: 'أزرق' },
    ],
    capacities: ['قياسي'],
    specs: {
      processorOrDriver: '30mm Carbon Fiber + QN1',
      memoryOrBattery: '30 ساعة تشغيل مع العزل',
      storageOrOutput: 'LDAC / بلوتوث 5.3 متعدد',
      warranty: 'ضمان سوني لمدة سنتين',
    },
    review: {
      author: 'مهند طارق',
      badge: 'مهندس صوت موثق',
      rating: 5,
      comment:
        'تعزل ضجيج السفر بالكامل مع الحفاظ على نقاء التفاصيل الصوتية والترددات المتوسطة.',
    },
  },
  {
    id: 'macbook-pro-m4',
    name: 'ماك بوك برو 14 إنش معالج M4',
    brand: 'Apple',
    category: 'لابتوبات',
    price: 2250000,
    originalPrice: 2490000,
    rating: 4.9,
    reviewCount: 842,
    stock: 6,
    image: '/src/assets/images/tech_laptop_macbook_1796451259775.jpg',
    featured: true,
    description:
      'معالج Apple M4 الجيل الأحدث بهيكل ألمنيوم أسود فضائي، شاشة Liquid Retina XDR بتردد 120Hz وكفاءة بطارية تدوم طوال اليوم.',
    colors: [
      { name: 'أسود فلكي', hex: '#1E293B', family: 'أسود' },
      { name: 'فضي ألمنيوم', hex: '#CBD5E1', family: 'فضي وتيتانيوم' },
    ],
    capacities: ['512GB', '1TB'],
    specs: {
      processorOrDriver: 'Apple M4 10-Core CPU/GPU',
      memoryOrBattery: '16GB RAM · بطارية 22 ساعة',
      storageOrOutput: '512GB / 1TB NVMe SSD',
      warranty: 'ضمان أبل الرسمي سنة واحدة',
    },
    review: {
      author: 'نور الهدى',
      badge: 'قائدة تطوير برمجيات',
      rating: 5,
      comment:
        'ينجز المشاريع البرمجية الضخمة بصمت تام وسلاسة مذهلة دون أي ارتفاع في الحرارة.',
    },
  },
  {
    id: 'iphone-16-pro',
    name: 'آيفون 16 برو - iPhone 16 Pro',
    brand: 'Apple',
    category: 'هواتف ذكية',
    price: 1450000,
    rating: 4.8,
    reviewCount: 2140,
    stock: 11,
    image: '/src/assets/images/tech_phone_iphone_1796451260555.jpg',
    featured: true,
    description:
      'هيكل تيتانيوم مصقول من الدرجة الخامسة مع شريحة A18 Pro، زر تحكم مخصص بالكاميرا، وتصوير فيديو 4K بمعدل 120 إطار.',
    colors: [
      { name: 'تيتانيوم طبيعي', hex: '#9CA3AF', family: 'فضي وتيتانيوم' },
      { name: 'تيتانيوم أسود', hex: '#18181B', family: 'أسود' },
      { name: 'أزرق محيطي', hex: '#1D4ED8', family: 'أزرق' },
    ],
    capacities: ['128GB', '256GB', '512GB', '1TB'],
    specs: {
      processorOrDriver: 'A18 Pro 3nm Neural Chip',
      memoryOrBattery: '8GB RAM · 27 ساعة فيديو',
      storageOrOutput: '128GB–1TB NVMe · USB-C 3',
      warranty: 'ضمان أبل الرسمي سنة واحدة',
    },
    review: {
      author: 'داود كاظم',
      badge: 'صانع محتوى موثق',
      rating: 5,
      comment:
        'عدسة التقريب 5x وسرعة استجابة التصوير تغنيك عن الكاميرا الاحترافية في السفر.',
    },
  },
  {
    id: 'apple-watch-ultra-2',
    name: 'ساعة Apple Watch Ultra 2',
    brand: 'Apple',
    category: 'ساعات ذكية',
    price: 1090000,
    rating: 4.9,
    reviewCount: 615,
    stock: 5,
    image: '/src/assets/images/tech_watch_ultra_1796451261555.jpg',
    featured: true,
    description:
      'إطار تيتانيوم 49 ملم فائق المتانة مع شاشة سافير بسطوع 3000 شمعة، GPS ثنائي التردد عالي الدقة ومقاومة ماء حتى 100 متر.',
    colors: [
      { name: 'سوار برتقالي ألبين', hex: '#F97316', family: 'برتقالي' },
      { name: 'تيتانيوم رمادي', hex: '#64748B', family: 'فضي وتيتانيوم' },
      { name: 'أسود أوبسيديان', hex: '#18181B', family: 'أسود' },
    ],
    capacities: ['قياسي'],
    specs: {
      processorOrDriver: 'S9 SiP Dual-Core + U2',
      memoryOrBattery: '36 ساعة عادي · 72 ساعة توفير',
      storageOrOutput: 'سعة داخلية 64GB',
      warranty: 'ضمان أبل الرسمي سنة واحدة',
    },
    review: {
      author: 'ليث وائل',
      badge: 'عداء رياضي موثق',
      rating: 5,
      comment:
        'دقة نظام تحديد المواقع مذهلة وسط المباني، والشاشة واضحة تماماً تحت شمس الظهيرة.',
    },
  },
  {
    id: 'logitech-g-pro-keyboard',
    name: 'كيبورد Logitech G Pro X الميكانيكي',
    brand: 'Logitech',
    category: 'ألعاب',
    price: 245000,
    originalPrice: 295000,
    rating: 4.8,
    reviewCount: 430,
    stock: 14,
    image: '/src/assets/images/tech_keyboard_gaming_1796451261305.jpg',
    featured: true,
    description:
      'لوحة مفاتيح احترافية للبطولات بحجم 75% وإطار ألمنيوم CNC مع مفاتيح ميكانيكية قابلة للتبديل واتصال لاسلكي فائق السرعة.',
    colors: [
      { name: 'جرافيت كوبالت', hex: '#1E293B', family: 'أسود' },
      { name: 'أزرق ملكي', hex: '#2563EB', family: 'أزرق' },
    ],
    capacities: ['قياسي'],
    specs: {
      processorOrDriver: 'مفاتيح GX Tactile قابلة للتبديل',
      memoryOrBattery: '50 ساعة اتصال LIGHTSPEED',
      storageOrOutput: 'سلك USB-C + دونغل 2.4GHz',
      warranty: 'ضمان لوجيتيك لمدة سنتين',
    },
    review: {
      author: 'ياسر سعد',
      badge: 'لاعب بطولات موثق',
      rating: 5,
      comment:
        'ثبات ممتاز للأزرار واستجابة لاسلكية فورية بدون أي تأخير في المنافسات.',
    },
  },
  {
    id: 'samsung-s24-ultra',
    name: 'سامسونج جالاكسي S24 الترا',
    brand: 'Samsung',
    category: 'هواتف ذكية',
    price: 1580000,
    originalPrice: 1720000,
    rating: 4.8,
    reviewCount: 1620,
    stock: 9,
    svgType: 'smartphone-ultra',
    featured: true,
    description:
      'قلم S Pen مدمج بدقة فائقة، شاشة QHD+ AMOLED بحماية مضادة للانعكاس، ونظام كاميرا رباعي بدقة 200 ميجابكسل.',
    colors: [
      { name: 'تيتانيوم أسود', hex: '#18181B', family: 'أسود' },
      { name: 'تيتانيوم رمادي', hex: '#94A3B8', family: 'فضي وتيتانيوم' },
      { name: 'تيتانيوم أزرق', hex: '#3B82F6', family: 'أزرق' },
    ],
    capacities: ['256GB', '512GB', '1TB'],
    specs: {
      processorOrDriver: 'Snapdragon 8 Gen 3',
      memoryOrBattery: '12GB RAM · بطارية 5,000mAh',
      storageOrOutput: '256GB–1TB UFS 4.0',
      warranty: 'ضمان سامسونج الرسمي سنة',
    },
    review: {
      author: 'سارة نبيل',
      badge: 'مراجعة تقنية موثقة',
      rating: 5,
      comment:
        'الزجاج المضاد للانعكاس يجعل القراءة في الخارج مريحة جداً والبطارية تصمد ليوم ونصف بسهولة.',
    },
  },
  {
    id: 'asus-rog-zephyrus-g16',
    name: 'لابتوب Asus ROG Zephyrus G16',
    brand: 'Asus',
    category: 'لابتوبات',
    price: 2650000,
    rating: 4.7,
    reviewCount: 318,
    stock: 4,
    svgType: 'gaming-laptop',
    description:
      'وحش ألعاب وتصميم بحجم 16 إنش وشاشة Nebula OLED بتردد 240Hz، تبريد احترافي متطور وكرت شاشة RTX 4070.',
    colors: [
      { name: 'رمادي داكن', hex: '#334155', family: 'أسود' },
      { name: 'أبيض بلاتيني', hex: '#E2E8F0', family: 'فضي وتيتانيوم' },
    ],
    capacities: ['1TB'],
    specs: {
      processorOrDriver: 'Core Ultra 9 + RTX 4070',
      memoryOrBattery: '32GB RAM · بطارية 90Wh',
      storageOrOutput: '1TB PCIe 4.0 NVMe SSD',
      warranty: 'ضمان أسوس الدولي سنتان',
    },
    review: {
      author: 'حسن مصطفى',
      badge: 'مصمم ثلاثي الأبعاد',
      rating: 5,
      comment:
        'أداء يضاهي أجهزة الديسكتوب في التصيير ثلاثي الأبعاد بهيكل نحيف وخفيف للتنقل.',
    },
  },
  {
    id: 'sony-wf1000xm5-earbuds',
    name: 'سماعات أذن Sony WF-1000XM5',
    brand: 'Sony',
    category: 'سماعات وصوتيات',
    price: 320000,
    originalPrice: 385000,
    rating: 4.7,
    reviewCount: 910,
    stock: 17,
    svgType: 'earbuds',
    description:
      'سماعات أذن لاسلكية فاخرة بصوت عالي الدقة مع مشغل Dynamic Driver X، أطراف عزل مريحة، وعلبة شحن لاسلكي Qi.',
    colors: [
      { name: 'أسود مطفي', hex: '#18181B', family: 'أسود' },
      { name: 'فضي دخاني', hex: '#CBD5E1', family: 'فضي وتيتانيوم' },
    ],
    capacities: ['قياسي'],
    specs: {
      processorOrDriver: '8.4mm Dynamic Driver X',
      memoryOrBattery: '24 ساعة (8 ساعات + العلبة)',
      storageOrOutput: 'بلوتوث 5.3 · مقاومة IPX4',
      warranty: 'ضمان سوني سنة واحدة',
    },
    review: {
      author: 'هدى لؤي',
      badge: 'مستخدمة يومية موثقة',
      rating: 5,
      comment:
        'ثابتة ومريحة داخل الأذن طوال اليوم مع صوت جهير عميق وتفاصيل واضحة.',
    },
  },
  {
    id: 'samsung-galaxy-watch-ultra',
    name: 'ساعة Samsung Galaxy Watch 7 Pro',
    brand: 'Samsung',
    category: 'ساعات ذكية',
    price: 580000,
    rating: 4.6,
    reviewCount: 385,
    stock: 12,
    svgType: 'smartwatch-round',
    description:
      'ساعة ذكية بإطار تيتانيوم متين ومستشعر BioActive لقياس نبضات القلب بدقة، GPS مزدوج التردد ونظام WearOS فائق السلاسة.',
    colors: [
      { name: 'تيتانيوم رمادي', hex: '#64748B', family: 'فضي وتيتانيوم' },
      { name: 'برتقالي رياضي', hex: '#F97316', family: 'برتقالي' },
      { name: 'أسود أونيكس', hex: '#18181B', family: 'أسود' },
    ],
    capacities: ['قياسي'],
    specs: {
      processorOrDriver: 'Exynos W1000 3nm خماسي',
      memoryOrBattery: '2GB RAM · بطارية 590mAh',
      storageOrOutput: '32GB تخزين · مقاومة 10ATM',
      warranty: 'ضمان سامسونج سنة واحدة',
    },
    review: {
      author: 'طارق أحمد',
      badge: 'رياضي موثق',
      rating: 4.6,
      comment:
        'بطارية تدوم عدة أيام بسهولة مع تفعيل تتبع التمارين والملاحة بشكل مستمر.',
    },
  },
  {
    id: 'sony-dualsense-edge',
    name: 'ذراع تحكم Sony DualSense Edge Pro',
    brand: 'Sony',
    category: 'ألعاب',
    price: 275000,
    rating: 4.8,
    reviewCount: 740,
    stock: 7,
    svgType: 'controller',
    description:
      'ذراع تحكم لاسلكية احترافية قابلة للتخصيص مع عصي تحكم قابلة للتبديل، أزرار خلفية ومشغلات تكيفية وكابل USB-C مجدول.',
    colors: [
      { name: 'أسود ليلي', hex: '#18181B', family: 'أسود' },
      { name: 'إصدار كوبالت أزرق', hex: '#2563EB', family: 'أزرق' },
    ],
    capacities: ['قياسي'],
    specs: {
      processorOrDriver: 'اهتزاز تفاعلي + جيروسكوب',
      memoryOrBattery: '4 ملفات تخصيص مدمجة',
      storageOrOutput: 'USB-C مجدول + بلوتوث 5.1',
      warranty: 'ضمان بلايستيشن سنة واحدة',
    },
    review: {
      author: 'كريم صباح',
      badge: 'لاعب تنافسي موثق',
      rating: 5,
      comment:
        'الأزرار الخلفية وقفل الزناد السريع يمنحان أفضلية حقيقية في ألعاب التصويب.',
    },
  },
  {
    id: 'gan-fast-charger-65w',
    name: 'شاحن سريع 65W GaN ثلاثي المنافذ',
    brand: 'Asus',
    category: 'إكسسوارات',
    price: 45000,
    originalPrice: 65000,
    rating: 4.8,
    reviewCount: 1490,
    stock: 24,
    svgType: 'gan-charger',
    featured: true,
    description:
      'شاحن جداري مدمج بتقنية GaN بقدرة 65 واط مع دعم PD 3.1 لشحن اللابتوب والهاتف والسماعات بسرعة عالية وفي وقت واحد.',
    colors: [
      { name: 'أسود مطفي', hex: '#18181B', family: 'أسود' },
      { name: 'فضي جليدي', hex: '#E2E8F0', family: 'فضي وتيتانيوم' },
    ],
    capacities: ['65W GaN'],
    specs: {
      processorOrDriver: 'معمارية GaN-III للحرارة المنخفضة',
      memoryOrBattery: 'توزيع ذكي 45W + 20W',
      storageOrOutput: 'منفذان USB-C PD + منفذ USB-A',
      warranty: 'ضمان استبدال لمدة سنتين',
    },
    review: {
      author: 'سميرة كريم',
      badge: 'مسافرة دائمة',
      rating: 5,
      comment:
        'أغنانِي عن حمل ثلاثة شواحن ثقيلة في الحقيبة ويبقى بارداً حتى مع شحن اللابتوب.',
    },
  },
  {
    id: 'logitech-mx-master-3s',
    name: 'ماوس Logitech MX Master 3S الاحترافي',
    brand: 'Logitech',
    category: 'إكسسوارات',
    price: 135000,
    rating: 4.9,
    reviewCount: 3120,
    stock: 19,
    svgType: 'mouse',
    featured: true,
    description:
      'ماوس لاسلكي مريح للأعمال الإبداعية بأزرار فائقة الهدوء، مستشعر 8000 DPI يعمل على الزجاج، وعجلة تمرير كهرومغناطيسية فائقة السرعة.',
    colors: [
      { name: 'رمادي جرافيت', hex: '#334155', family: 'أسود' },
      { name: 'رمادي فاتح', hex: '#CBD5E1', family: 'فضي وتيتانيوم' },
    ],
    capacities: ['قياسي'],
    specs: {
      processorOrDriver: 'حساس ليزر Darkfield 8000 DPI',
      memoryOrBattery: 'شحن USB-C يدوم 70 يوماً',
      storageOrOutput: 'ربط 3 أجهزة + مستقبل Logi Bolt',
      warranty: 'ضمان لوجيتيك لمدة سنتين',
    },
    review: {
      author: 'زيدان علي',
      badge: 'مصمم منتجات موثق',
      rating: 5,
      comment:
        'عجلة التمرير الجانبية والضغطات الهادئة تجعل العمل لساعات طويلة مريحاً للغاية.',
    },
  },
  {
    id: 'samsung-powerbank-20k',
    name: 'باور بانك Samsung بسعة 20,000mAh',
    brand: 'Samsung',
    category: 'إكسسوارات',
    price: 85000,
    rating: 4.7,
    reviewCount: 530,
    stock: 15,
    svgType: 'powerbank',
    description:
      'بطارية متنقلة عالية الكثافة بسعة 20,000mAh وشحن فائق السرعة 45 واط عبر ثلاثة منافذ USB-C ثنائية الاتجاه.',
    colors: [
      { name: 'رمادي تيتانيوم', hex: '#64748B', family: 'فضي وتيتانيوم' },
      { name: 'أزرق كوبالت', hex: '#2563EB', family: 'أزرق' },
    ],
    capacities: ['20,000mAh'],
    specs: {
      processorOrDriver: 'متحكم شحن PD 3.0 PPS',
      memoryOrBattery: '20,000mAh / معتمد للسفر الجوي',
      storageOrOutput: '3 منافذ USB-C بقدرة 45W',
      warranty: 'ضمان سامسونج سنة واحدة',
    },
    review: {
      author: 'رشا باسل',
      badge: 'منتجة ميدانية موثقة',
      rating: 4.8,
      comment:
        'تشحن هاتفي واللابتوب والكاميرا أثناء التصوير الخارجي بسرعة واعتمادية عالية.',
    },
  },
  {
    id: 'asus-rog-ally-x',
    name: 'جهاز ألعاب محمول Asus ROG Ally X',
    brand: 'Asus',
    category: 'ألعاب',
    price: 1120000,
    rating: 4.8,
    reviewCount: 492,
    stock: 6,
    svgType: 'handheld',
    description:
      'جهاز ألعاب كمبيوتر محمول مطوّر بذاكرة 24GB فائقة السرعة، تخزين 1TB NVMe، وبطارية ضخمة بسعة 80Wh لجلسات لعب ممتدة.',
    colors: [
      { name: 'أسود ستيلث', hex: '#18181B', family: 'أسود' },
    ],
    capacities: ['1TB'],
    specs: {
      processorOrDriver: 'AMD Ryzen Z1 Extreme',
      memoryOrBattery: '24GB LPDDR5X · بطارية 80Wh',
      storageOrOutput: '1TB NVMe + منفذين USB-C',
      warranty: 'ضمان أسوس سنة واحدة',
    },
    review: {
      author: 'عمر حسين',
      badge: 'هاوي ألعاب PC موثق',
      rating: 5,
      comment:
        'عمر البطارية مضاعف مقارنة بالجيل السابق والقبضة مريحة جداً للعب أثناء السفر.',
    },
  },
];
