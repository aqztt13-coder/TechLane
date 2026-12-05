import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/catalog';
import {
  createMemoryStorage,
  createStoreService,
  STORAGE_KEYS,
} from '../services/storeService';
import { isKeyboardInputElement, isViewportKeyboardOpen } from './keyboard';
import {
  sanitizeImageUrl,
  sanitizePromoCodeInput,
  sanitizeSearchQuery,
  sanitizeText,
  validateAdminImageUrl,
} from './security';
import {
  DEFAULT_FILTERS,
  addOrIncrementCartItem,
  calculateCartTotals,
  countActiveFilters,
  filterAndSortProducts,
  formatIQD,
  reconcileCartWithCatalog,
  updateCartItemQuantity,
  validatePromoCode,
} from './storeLogic';

test('filterAndSortProducts filters by Arabic category, search, brand, and IQD price range', () => {
  const audio = filterAndSortProducts(PRODUCTS, {
    ...DEFAULT_FILTERS,
    category: 'سماعات وصوتيات',
    searchQuery: 'sony',
  });
  assert.equal(audio.length, 2);
  assert.ok(audio.every((p) => p.brand === 'Sony'));

  const under200k = filterAndSortProducts(PRODUCTS, {
    ...DEFAULT_FILTERS,
    priceRange: 'under-200k',
    brands: ['Logitech', 'Samsung'],
  });
  assert.equal(under200k.length, 2);
  assert.ok(under200k.every((p) => p.price < 200_000));
});

test('filterAndSortProducts filters by storage capacity and Arabic color family', () => {
  const oneTb = filterAndSortProducts(PRODUCTS, {
    ...DEFAULT_FILTERS,
    capacities: ['1TB'],
  });
  assert.ok(oneTb.length >= 4);
  assert.ok(oneTb.every((p) => p.capacities.includes('1TB')));

  const orangeWatches = filterAndSortProducts(PRODUCTS, {
    ...DEFAULT_FILTERS,
    colorFamilies: ['برتقالي'],
  });
  assert.equal(orangeWatches.length, 2);
});

test('cart addition, increment, removal, and TECH30 30% discount calculation in IQD', () => {
  const sony = PRODUCTS[0]; // 480,000 IQD
  const mouse = PRODUCTS.find((p) => p.id === 'logitech-mx-master-3s')!; // 135,000 IQD

  let cart = addOrIncrementCartItem([], sony, 'أسود ليلي', 'قياسي', 1);
  cart = addOrIncrementCartItem(cart, mouse, 'رمادي جرافيت', 'قياسي', 2);

  const totalsNoPromo = calculateCartTotals(cart, null);
  assert.equal(totalsNoPromo.itemCount, 3);
  assert.equal(totalsNoPromo.subtotal, 750_000);
  assert.equal(totalsNoPromo.discount, 0);
  assert.equal(totalsNoPromo.total, 750_000);

  const promoCheck = validatePromoCode('tech30');
  assert.equal(promoCheck.valid, true);
  assert.equal(promoCheck.normalized, 'TECH30');

  const totalsWithPromo = calculateCartTotals(cart, promoCheck.normalized);
  assert.equal(totalsWithPromo.discount, 225_000);
  assert.equal(totalsWithPromo.total, 525_000);

  // Decrementing quantity to 0 removes the item
  const sonyKey = cart[0].key;
  cart = updateCartItemQuantity(cart, sonyKey, -1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].productId, mouse.id);
});

test('validatePromoCode rejects invalid, inactive, and empty codes', () => {
  assert.equal(validatePromoCode('').valid, false);
  assert.equal(validatePromoCode('FAKE50').valid, false);
  const inactiveCheck = validatePromoCode('TECH30', [
    {
      code: 'TECH30',
      label: 'خصم 30%',
      discountRate: 0.3,
      active: false,
      createdAt: '01 كانون الأول 2026',
    },
  ]);
  assert.equal(inactiveCheck.valid, false);
});

test('countActiveFilters and formatIQD behave deterministically', () => {
  assert.equal(countActiveFilters(DEFAULT_FILTERS), 0);
  assert.equal(
    countActiveFilters({
      ...DEFAULT_FILTERS,
      minRating: 4.8,
      brands: ['Apple', 'Sony'],
      priceRange: '700k-1500k',
    }),
    4
  );
  assert.equal(formatIQD(1_250_000), '1,250,000 د.ع');
});

test('storeService hashes Admin PIN with SHA-256 and persists Arabic IQD product, promo, and order operations', async () => {
  const storage = createMemoryStorage();
  const service = createStoreService(storage);

  // First-time setup: no PIN configured initially
  assert.equal(service.hasAdminPin(), false);
  assert.equal(service.isAdminUnlocked(), false);
  assert.equal(await service.verifyAdminPin('9876'), false);

  // Validation guards on PIN creation
  const mismatch = await service.setupAdminPin('4567', '4568');
  assert.equal(mismatch.ok, false);
  const tooShort = await service.setupAdminPin('12', '12');
  assert.equal(tooShort.ok, false);

  // Valid PIN setup stores salted SHA-256 hash in admin_pin_hash (not plain text)
  const createdPin = await service.setupAdminPin('7429', '7429');
  assert.equal(createdPin.ok, true);
  assert.equal(service.hasAdminPin(), true);
  assert.equal(service.isAdminUnlocked(), true);
  const storedHash = storage.getItem('admin_pin_hash') ?? '';
  assert.ok(storedHash.length > 64);
  assert.equal(storedHash.includes('7429'), false);

  // Verification checks
  assert.equal(await service.verifyAdminPin('0000'), false);
  assert.equal(await service.verifyAdminPin('7429'), true);

  // Change PIN checks
  const badCurrent = await service.changeAdminPin('9999', '8520', '8520');
  assert.equal(badCurrent.ok, false);
  const changed = await service.changeAdminPin('7429', '8520', '8520');
  assert.equal(changed.ok, true);
  assert.equal(await service.verifyAdminPin('7429'), false);
  assert.equal(await service.verifyAdminPin('8520'), true);

  // Product Manager: add, inline update, delete
  const initialCount = service.getProducts().length;
  const afterAdd = service.addProduct({
    name: 'كيبورد Keychron Q1 Pro الميكانيكي',
    brand: 'Logitech',
    category: 'ألعاب',
    price: 290_000,
    stock: 15,
    rating: 4.9,
    specs: {
      processorOrDriver: 'QMK / VIA Wireless',
      memoryOrBattery: 'بطارية 4000mAh',
      storageOrOutput: 'بلوتوث 5.1 / USB-C',
      warranty: 'ضمان سنتين',
    },
  });
  assert.equal(afterAdd.length, initialCount + 1);
  const created = afterAdd[0];
  assert.equal(created.name, 'كيبورد Keychron Q1 Pro الميكانيكي');
  assert.equal(created.price, 290_000);

  const afterUpdate = service.updateProduct(created.id, { price: 265_000, stock: 7 });
  const updated = afterUpdate.find((p) => p.id === created.id)!;
  assert.equal(updated.price, 265_000);
  assert.equal(updated.stock, 7);

  const afterDelete = service.deleteProduct(created.id);
  assert.equal(afterDelete.length, initialCount);

  // Promo Code Manager: create, toggle inactive, validate, delete
  const createdPromo = service.createPromoCode({
    code: 'vip20',
    discountPercent: 20,
    label: 'خصم 20% للأعضاء',
  });
  assert.equal(createdPromo.error, undefined);
  assert.equal(validatePromoCode('VIP20', service.getPromoCodes()).valid, true);

  const toggled = service.togglePromoCode('VIP20');
  assert.equal(toggled.find((p) => p.code === 'VIP20')?.active, false);
  assert.equal(validatePromoCode('VIP20', service.getPromoCodes()).valid, false);

  const deletedPromo = service.deletePromoCode('VIP20');
  assert.equal(deletedPromo.some((p) => p.code === 'VIP20'), false);

  // Order Manager: update order status
  const updatedOrders = service.updateOrderStatus('TL-8421', 'Shipped');
  assert.equal(updatedOrders[0].status, 'Shipped');
});

test('keyboard helpers detect mobile soft keyboard shrinkage and text input elements', () => {
  assert.equal(isViewportKeyboardOpen(460, 844, true), true);
  assert.equal(isViewportKeyboardOpen(810, 844, true), false);
  assert.equal(isViewportKeyboardOpen(460, 844, false), false);

  assert.equal(
    isKeyboardInputElement({ tagName: 'INPUT', type: 'search', disabled: false, readOnly: false } as unknown as EventTarget),
    true
  );
  assert.equal(
    isKeyboardInputElement({ tagName: 'INPUT', type: 'file', disabled: false, readOnly: false } as unknown as EventTarget),
    false
  );
  assert.equal(
    isKeyboardInputElement({ tagName: 'SELECT', disabled: false } as unknown as EventTarget),
    true
  );
  assert.equal(
    isKeyboardInputElement({ tagName: 'TEXTAREA', disabled: false } as unknown as EventTarget),
    true
  );
});

test('security sanitization strips HTML, script blocks, and inline event handlers', () => {
  assert.equal(
    sanitizeText('<script>alert(1)</script>ماك بوك <b>برو</b>'),
    'ماك بوك برو'
  );
  assert.equal(
    sanitizeText('<img src=x onerror=alert(1)>سماعات Sony'),
    'سماعات Sony'
  );
  assert.equal(
    sanitizeSearchQuery('apple <script>xss</script>watch '),
    'apple watch '
  );
  assert.equal(
    sanitizePromoCodeInput('tech<script>30</script>!@#'),
    'TECH'
  );
  assert.equal(
    sanitizePromoCodeInput('tech<img src=x>30!@#'),
    'TECH30'
  );
  assert.equal(sanitizeText('javascript:alert(1)Promo'), 'alert(1)Promo');
});

test('URL validation enforces https:// or safe base64 image data and blocks SSRF/dangerous schemes', () => {
  assert.equal(
    validateAdminImageUrl('https://cdn.example.com/headphones.webp'),
    'https://cdn.example.com/headphones.webp'
  );
  assert.equal(
    validateAdminImageUrl('data:image/png;base64,iVBORw0KGgo='),
    'data:image/png;base64,iVBORw0KGgo='
  );

  // Blocked schemes and private/SSRF hosts
  assert.equal(validateAdminImageUrl('http://cdn.example.com/item.jpg'), undefined);
  assert.equal(validateAdminImageUrl('javascript:alert(1)'), undefined);
  assert.equal(validateAdminImageUrl('data:text/html,<script>alert(1)</script>'), undefined);
  assert.equal(validateAdminImageUrl('https://127.0.0.1/admin.png'), undefined);
  assert.equal(
    validateAdminImageUrl('https://169.254.169.254/latest/meta-data/'),
    undefined
  );

  // Clean SVG allowed; scripted SVG blocked
  const cleanSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><circle r="10"/></svg>').toString('base64');
  const dirtySvg = Buffer.from('<svg onload="alert(1)"><script>alert(1)</script></svg>').toString('base64');
  assert.ok(validateAdminImageUrl(`data:image/svg+xml;base64,${cleanSvg}`));
  assert.equal(validateAdminImageUrl(`data:image/svg+xml;base64,${dirtySvg}`), undefined);

  // Local catalog asset allowed via sanitizeImageUrl, blocked if path-traversal attempted
  assert.equal(
    sanitizeImageUrl('/src/assets/images/tech_headphones_sony_1796451259920.jpg'),
    '/src/assets/images/tech_headphones_sony_1796451259920.jpg'
  );
  assert.equal(sanitizeImageUrl('/src/assets/images/../../secret.txt'), undefined);
});

test('cart integrity protection overrides tampered localStorage prices, clamps stock, and recovers corrupted storage', () => {
  const storage = createMemoryStorage();
  const sony = PRODUCTS[0]; // Sony WH-1000XM5 (480,000 IQD, stock: 8)

  // Tamper cart in storage with forged unitPrice, over-stock quantity, and nonexistent product
  storage.setItem(
    STORAGE_KEYS.CART,
    JSON.stringify([
      {
        key: 'sony-wh1000xm5__أسود ليلي__قياسي',
        productId: sony.id,
        name: '<script>Hacked</script>',
        brand: 'Evil',
        unitPrice: 1,
        quantity: 999,
        selectedColor: 'أسود ليلي',
        selectedCapacity: 'قياسي',
      },
      {
        key: 'forged__أسود__قياسي',
        productId: 'nonexistent-item',
        name: 'Fake 1 IQD Item',
        brand: 'Fake',
        unitPrice: 1,
        quantity: 5,
        selectedColor: 'أسود',
        selectedCapacity: 'قياسي',
      },
    ])
  );

  // Tamper promo list with illegal 99% discount alongside corrupted orders JSON
  storage.setItem(
    STORAGE_KEYS.PROMO_CODES,
    JSON.stringify([
      {
        code: 'FREE99',
        label: '99% Hack',
        discountRate: 0.99,
        active: true,
        createdAt: '01 كانون الأول 2026',
      },
    ])
  );
  storage.setItem(STORAGE_KEYS.ORDERS, '{corrupted-json');

  const service = createStoreService(storage);
  const loadedCart = service.getCart();
  assert.equal(loadedCart.length, 1);
  assert.equal(loadedCart[0].unitPrice, sony.price);
  assert.equal(loadedCart[0].quantity, sony.stock);
  assert.equal(loadedCart[0].name, sony.name);

  // Direct reconciliation & totals calculation refuses 99% tampered promo and restores canonical pricing
  const reconciled = reconcileCartWithCatalog(loadedCart, service.getProducts());
  const totals = calculateCartTotals(
    reconciled,
    'FREE99',
    service.getPromoCodes(),
    service.getProducts()
  );
  assert.equal(totals.subtotal, Math.round(sony.price * sony.stock));
  assert.equal(totals.discount, 0);
  assert.equal(totals.total, Math.round(sony.price * sony.stock));

  // Corrupted orders JSON recovered gracefully to seed orders
  assert.ok(service.getOrders().length >= 1);
});
