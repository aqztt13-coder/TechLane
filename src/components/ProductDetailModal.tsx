import React, { useEffect, useState } from 'react';
import {
  BatteryCharging,
  ChevronLeft,
  Cpu,
  HardDrive,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import type { Product } from '../types/store';
import { formatIQD } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, color: string, capacity: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToCart,
}) => {
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedCapacity, setSelectedCapacity] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0]?.name ?? 'قياسي');
      setSelectedCapacity(product.capacities[0] ?? 'قياسي');
    }
  }, [product]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`تفاصيل ${product.name}`}
    >
      <div className="w-full max-w-2xl bg-[#F8FAFC] dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[85dvh] overflow-y-auto overscroll-contain flex flex-col">
        {/* Top Studio Gallery */}
        <div className="relative w-full bg-[#EFF1F4] dark:bg-slate-800 h-64 sm:h-72 shrink-0 flex items-center justify-center">
          <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق تفاصيل المنتج"
              className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 text-[#191C1E] dark:text-white shadow-sm flex items-center justify-center hover:bg-[#F8FAFC] dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 sm:hidden rtl:rotate-180" aria-hidden="true" />
              <X className="w-5 h-5 hidden sm:block" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              aria-label={
                isFavorite
                  ? `إزالة ${product.name} من المفضلة`
                  : `إضافة ${product.name} إلى المفضلة`
              }
              aria-pressed={isFavorite}
              className={`w-10 h-10 rounded-full bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center transition-transform active:scale-90 cursor-pointer ${
                isFavorite ? 'text-[#DE3730]' : 'text-[#5B5F61] dark:text-slate-300'
              }`}
            >
              <Heart
                className="w-5 h-5"
                fill={isFavorite ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-xl overflow-hidden">
            <ProductVisual
              image={product.image}
              svgType={product.svgType}
              alt={product.name}
              className="rounded-xl"
            />
          </div>
        </div>

        {/* Scrollable Details Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 flex flex-col gap-5">
          {/* Header & Stock */}
          <section className="flex flex-col gap-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#2563EB] tracking-wide">
                  {product.brand} · {product.category}
                </p>
                <h2 className="font-display text-2xl text-[#191C1E] dark:text-white leading-tight mt-0.5">
                  {product.name}
                </h2>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap tabular-nums shrink-0 ${
                  product.stock === 0
                    ? 'bg-red-100 dark:bg-red-950/60 text-[#DE3730] dark:text-red-300'
                    : 'bg-[#DBE1FF] dark:bg-blue-950 text-[#00174B] dark:text-blue-200'
                }`}
              >
                {product.stock === 0 ? 'نفذت الكمية' : `متبقي ${product.stock} قطع`}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs tabular-nums">
              <div className="inline-flex items-center gap-1 font-semibold text-[#191C1E] dark:text-slate-100">
                <Star className="w-4 h-4 text-[#FACC15] fill-[#FACC15]" aria-hidden="true" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-[#5B5F61] dark:text-slate-400">
                ({product.reviewCount.toLocaleString('en-US')} تقييم)
              </span>
              {product.originalPrice && (
                <>
                  <span aria-hidden="true" className="text-[#C4C7CA]">·</span>
                  <span className="line-through text-[#5B5F61] dark:text-slate-400 whitespace-nowrap">
                    {formatIQD(product.originalPrice)}
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#5B5F61] dark:text-slate-300 leading-relaxed pt-1">
              {product.description}
            </p>
          </section>

          {/* Technical Specs Grid */}
          <section aria-label="المواصفات التقنية" className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              المواصفات التقنية
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 rounded-xl p-3 flex items-start gap-2.5">
                <Cpu className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
                    المعالج / المشغل
                  </span>
                  <span className="block text-xs font-mono font-medium text-[#191C1E] dark:text-slate-100 truncate">
                    {product.specs.processorOrDriver}
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 rounded-xl p-3 flex items-start gap-2.5">
                <BatteryCharging className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
                    الذاكرة / البطارية
                  </span>
                  <span className="block text-xs font-mono font-medium text-[#191C1E] dark:text-slate-100 truncate">
                    {product.specs.memoryOrBattery}
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 rounded-xl p-3 flex items-start gap-2.5">
                <HardDrive className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
                    التخزين / المنافذ
                  </span>
                  <span className="block text-xs font-mono font-medium text-[#191C1E] dark:text-slate-100 truncate">
                    {product.specs.storageOrOutput}
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/80 border border-[#E0E3E6] dark:border-slate-700 rounded-xl p-3 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-[11px] text-[#5B5F61] dark:text-slate-400">
                    الضمان
                  </span>
                  <span className="block text-xs font-mono font-medium text-[#191C1E] dark:text-slate-100 truncate">
                    {product.specs.warranty}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Colorway Swatches */}
          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#191C1E] dark:text-white">
                الألوان المتوفرة
              </span>
              <span className="text-xs font-medium text-[#5B5F61] dark:text-slate-400">
                {selectedColor}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {product.colors.map((color) => {
                const active = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color.name)}
                    aria-label={color.name}
                    aria-pressed={active}
                    className={`w-9 h-9 rounded-full transition-transform active:scale-95 cursor-pointer border border-[#E0E3E6] dark:border-slate-600 ${
                      active
                        ? 'ring-2 ring-offset-2 ring-[#2563EB] dark:ring-offset-slate-900'
                        : ''
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                );
              })}
            </div>
          </section>

          {/* Storage / Edition Pills */}
          <section className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[#191C1E] dark:text-white">
              السعة / الإصدار
            </span>
            <div className="flex flex-wrap gap-2">
              {product.capacities.map((cap) => {
                const active = selectedCapacity === cap;
                return (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => setSelectedCapacity(cap)}
                    aria-pressed={active}
                    className={`px-4 py-2 rounded-full text-xs font-mono font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-[#191C1E] dark:text-slate-200 border border-[#E0E3E6] dark:border-slate-700 hover:bg-[#EFF1F4] dark:hover:bg-slate-700'
                    }`}
                  >
                    {cap}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Customer Highlight */}
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              أبرز تقييمات العملاء
            </h3>
            <article className="bg-white dark:bg-slate-800/70 rounded-xl p-4 border border-[#E0E3E6] dark:border-slate-700 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[#191C1E] dark:text-white">
                    {product.review.author}
                  </span>
                  <span aria-hidden="true" className="text-[#C4C7CA]">·</span>
                  <span className="text-[#5B5F61] dark:text-slate-400">
                    {product.review.badge}
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
              <p className="text-xs text-[#5B5F61] dark:text-slate-300 leading-relaxed">
                {product.review.comment}
              </p>
            </article>
          </section>
        </div>

        {/* Sticky Bottom Add to Cart Bar */}
        <div className="bg-white dark:bg-slate-900 border-t border-[#E0E3E6] dark:border-slate-800 px-5 py-3.5 flex items-center justify-between gap-4 shrink-0">
          <div className="flex flex-col">
            <span className="text-xs text-[#5B5F61] dark:text-slate-400">
              السعر الإجمالي
            </span>
            <span className="font-display text-xl text-[#191C1E] dark:text-white tabular-nums whitespace-nowrap">
              {formatIQD(product.price)}
            </span>
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => onAddToCart(product, selectedColor, selectedCapacity)}
            className="flex-1 max-w-xs inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#2563EB] text-white text-sm font-bold shadow-md hover:bg-[#1D4ED8] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>{product.stock <= 0 ? 'نفذت الكمية' : 'أضف للسلة'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
