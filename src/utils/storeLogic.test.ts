import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/catalog';
import { createMemoryStorage, createStoreService } from '../services/storeService';
import {
  DEFAULT_FILTERS,
  addOrIncrementCartItem,
  calculateCartTotals,
  countActiveFilters,
  filterAndSortProducts,
  formatCurrency,
  updateCartItemQuantity,
  validatePromoCode,
} from './storeLogic';

test('filterAndSortProducts filters by category, search, brand, and price range', () => {
  const audio = filterAndSortProducts(PRODUCTS, {
    ...DEFAULT_FILTERS,
    category: 'Audio & Headphones',
    searchQuery: 'sony',
  });
  assert.equal(audio.length, 2);
  assert.ok(audio.every((p) => p.brand === 'Sony'));

  const under150 = filterAndSortProducts(PRODUCTS, {
    ...DEFAULT_FILTERS,
    priceRange: 'under-150',
    brands: ['Logitech', 'Samsung'],
  });
  assert.equal(under150.length, 2);
  assert.ok(under150.every((p) => p.price < 150));
});

test('filterAndSortProducts filters by storage capacity and color family', () => {
  const oneTb = filterAndSortProducts(PRODUCTS, {
    ...DEFAULT_FILTERS,
    capacities: ['1TB'],
  });
  assert.ok(oneTb.length >= 4);
  assert.ok(oneTb.every((p) => p.capacities.includes('1TB')));

  const orangeWatches = filterAndSortProducts(PRODUCTS, {
    ...DEFAULT_FILTERS,
    colorFamilies: ['Orange'],
  });
  assert.equal(orangeWatches.length, 2);
});

test('cart addition, increment, removal, and TECH30 30% discount calculation', () => {
  const sony = PRODUCTS[0]; // $349
  const mouse = PRODUCTS.find((p) => p.id === 'logitech-mx-master-3s')!; // $99

  let cart = addOrIncrementCartItem([], sony, 'Midnight Black', 'Standard', 1);
  cart = addOrIncrementCartItem(cart, mouse, 'Graphite', 'Standard', 2);

  const totalsNoPromo = calculateCartTotals(cart, null);
  assert.equal(totalsNoPromo.itemCount, 3);
  assert.equal(totalsNoPromo.subtotal, 547);
  assert.equal(totalsNoPromo.discount, 0);
  assert.equal(totalsNoPromo.total, 547);

  const promoCheck = validatePromoCode('tech30');
  assert.equal(promoCheck.valid, true);
  assert.equal(promoCheck.normalized, 'TECH30');

  const totalsWithPromo = calculateCartTotals(cart, promoCheck.normalized);
  assert.equal(totalsWithPromo.discount, 164.1);
  assert.equal(totalsWithPromo.total, 382.9);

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
      label: '30% OFF',
      discountRate: 0.3,
      active: false,
      createdAt: 'Dec 01, 2026',
    },
  ]);
  assert.equal(inactiveCheck.valid, false);
});

test('countActiveFilters and formatCurrency behave deterministically', () => {
  assert.equal(countActiveFilters(DEFAULT_FILTERS), 0);
  assert.equal(
    countActiveFilters({
      ...DEFAULT_FILTERS,
      minRating: 4.8,
      brands: ['Apple', 'Sony'],
      priceRange: '500-1200',
    }),
    4
  );
  assert.equal(formatCurrency(1250), '$1,250.00');
});

test('storeService hashes Admin PIN with SHA-256 and persists product, promo, and order operations', async () => {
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
    name: 'Keychron Q1 Pro Mechanical',
    brand: 'Logitech',
    category: 'Gaming',
    price: 199,
    stock: 15,
    rating: 4.9,
    specs: {
      processorOrDriver: 'QMK / VIA Wireless',
      memoryOrBattery: '4000mAh Battery',
      storageOrOutput: 'Bluetooth 5.1 / USB-C',
      warranty: '2-Year Hardware',
    },
  });
  assert.equal(afterAdd.length, initialCount + 1);
  const created = afterAdd[0];
  assert.equal(created.name, 'Keychron Q1 Pro Mechanical');
  assert.equal(created.price, 199);

  const afterUpdate = service.updateProduct(created.id, { price: 179, stock: 7 });
  const updated = afterUpdate.find((p) => p.id === created.id)!;
  assert.equal(updated.price, 179);
  assert.equal(updated.stock, 7);

  const afterDelete = service.deleteProduct(created.id);
  assert.equal(afterDelete.length, initialCount);

  // Promo Code Manager: create, toggle inactive, validate, delete
  const createdPromo = service.createPromoCode({
    code: 'vip20',
    discountPercent: 20,
    label: '20% OFF VIP Gear',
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
