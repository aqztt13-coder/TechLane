import React from 'react';
import { RotateCcw, Star, X } from 'lucide-react';
import { BRANDS, CAPACITY_OPTIONS, COLOR_FAMILIES } from '../data/catalog';
import type { Brand, ColorFamily, FilterState, PriceRangeKey, SortOption } from '../types/store';

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: FilterState;
  onChangeFilters: (next: FilterState) => void;
  onResetFilters: () => void;
  matchedCount: number;
}

const PRICE_RANGES: { key: PriceRangeKey; label: string }[] = [
  { key: 'all', label: 'All Prices' },
  { key: 'under-150', label: 'Under $150' },
  { key: '150-500', label: '$150 – $500' },
  { key: '500-1200', label: '$500 – $1,200' },
  { key: '1200-plus', label: '$1,200+' },
];

const RATING_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'Any Rating' },
  { value: 4.8, label: '4.8+ Stars' },
  { value: 4.5, label: '4.5+ Stars' },
  { value: 4.0, label: '4.0+ Stars' },
];

const SORT_OPTIONS: { key: SortOption; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'rating-desc', label: 'Top Rated' },
  { key: 'price-asc', label: 'Price: Low to High' },
  { key: 'price-desc', label: 'Price: High to Low' },
];

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  open,
  onClose,
  filters,
  onChangeFilters,
  onResetFilters,
  matchedCount,
}) => {
  if (!open) return null;

  const toggleBrand = (brand: Brand) => {
    const exists = filters.brands.includes(brand);
    onChangeFilters({
      ...filters,
      brands: exists
        ? filters.brands.filter((b) => b !== brand)
        : [...filters.brands, brand],
    });
  };

  const toggleCapacity = (cap: string) => {
    const exists = filters.capacities.includes(cap);
    onChangeFilters({
      ...filters,
      capacities: exists
        ? filters.capacities.filter((c) => c !== cap)
        : [...filters.capacities, cap],
    });
  };

  const toggleColor = (family: ColorFamily) => {
    const exists = filters.colorFamilies.includes(family);
    onChangeFilters({
      ...filters,
      colorFamilies: exists
        ? filters.colorFamilies.filter((c) => c !== family)
        : [...filters.colorFamilies, family],
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-stretch lg:justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Filter Tech Catalog"
    >
      <div
        className="w-full max-w-lg lg:max-w-md bg-white dark:bg-slate-900 rounded-t-2xl lg:rounded-none lg:rounded-l-2xl shadow-2xl max-h-[88dvh] lg:max-h-full lg:h-full flex flex-col overflow-hidden"
      >
        <div className="w-10 h-1 rounded-full bg-[#C4C7CA] dark:bg-slate-700 mx-auto mt-3 lg:hidden" aria-hidden="true" />

        <div className="px-5 py-4 border-b border-[#E0E3E6] dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl text-[#191C1E] dark:text-white">
              Filter &amp; Sort
            </h2>
            <p className="text-xs text-[#5B5F61] dark:text-slate-400 tabular-nums">
              {matchedCount} matching products
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-[#2563EB] hover:bg-[#DBE1FF]/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filter drawer"
              className="w-9 h-9 rounded-full bg-[#EFF1F4] dark:bg-slate-800 text-[#191C1E] dark:text-slate-100 flex items-center justify-center hover:bg-[#E0E3E6] dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-6">
          {/* Sort */}
          <section className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              Sort By
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {SORT_OPTIONS.map((opt) => {
                const active = filters.sortBy === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, sortBy: opt.key })}
                    aria-pressed={active}
                    className={`px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 text-[#191C1E] dark:text-slate-200 border border-[#E0E3E6] dark:border-slate-700 hover:bg-[#EFF1F4] dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Rating */}
          <section className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              Minimum Rating
            </h3>
            <div className="flex flex-wrap gap-2">
              {RATING_OPTIONS.map((opt) => {
                const active = filters.minRating === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, minRating: opt.value })}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 text-[#191C1E] dark:text-slate-200 border border-[#E0E3E6] dark:border-slate-700 hover:bg-[#EFF1F4] dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.value > 0 && (
                      <Star
                        className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]"
                        aria-hidden="true"
                      />
                    )}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Price Range */}
          <section className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              Price Range
            </h3>
            <div className="flex flex-wrap gap-2">
              {PRICE_RANGES.map((range) => {
                const active = filters.priceRange === range.key;
                return (
                  <button
                    key={range.key}
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, priceRange: range.key })}
                    aria-pressed={active}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 text-[#191C1E] dark:text-slate-200 border border-[#E0E3E6] dark:border-slate-700 hover:bg-[#EFF1F4] dark:hover:bg-slate-700'
                    }`}
                  >
                    {range.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Brand */}
          <section className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              Brand
            </h3>
            <div className="flex flex-wrap gap-2">
              {BRANDS.map((brand) => {
                const active = filters.brands.includes(brand);
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => toggleBrand(brand)}
                    aria-pressed={active}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 text-[#191C1E] dark:text-slate-200 border border-[#E0E3E6] dark:border-slate-700 hover:bg-[#EFF1F4] dark:hover:bg-slate-700'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Storage / Capacity */}
          <section className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              Storage / Capacity
            </h3>
            <div className="flex flex-wrap gap-2">
              {CAPACITY_OPTIONS.map((cap) => {
                const active = filters.capacities.includes(cap);
                return (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => toggleCapacity(cap)}
                    aria-pressed={active}
                    className={`px-3.5 py-2 rounded-full text-xs font-mono font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 text-[#191C1E] dark:text-slate-200 border border-[#E0E3E6] dark:border-slate-700 hover:bg-[#EFF1F4] dark:hover:bg-slate-700'
                    }`}
                  >
                    {cap}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Color */}
          <section className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-[#191C1E] dark:text-white">
              Color Finish
            </h3>
            <div className="flex flex-wrap gap-2">
              {COLOR_FAMILIES.map((c) => {
                const active = filters.colorFamilies.includes(c.label);
                return (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => toggleColor(c.label)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 text-[#191C1E] dark:text-slate-200 border border-[#E0E3E6] dark:border-slate-700 hover:bg-[#EFF1F4] dark:hover:bg-slate-700'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/60 shrink-0"
                      style={{ backgroundColor: c.swatch }}
                      aria-hidden="true"
                    />
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="p-4 border-t border-[#E0E3E6] dark:border-slate-800 bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3.5 rounded-full bg-[#2563EB] text-white text-sm font-bold shadow-md hover:bg-[#1D4ED8] active:scale-[0.99] transition-all cursor-pointer tabular-nums"
          >
            Show {matchedCount} {matchedCount === 1 ? 'Product' : 'Products'}
          </button>
        </div>
      </div>
    </div>
  );
};
