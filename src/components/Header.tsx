import React from 'react';
import {
  Download,
  Heart,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import type { ActiveTab } from '../types/store';
import { sanitizeSearchQuery } from '../utils/security';
import { formatIQD } from '../utils/storeLogic';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenFilter: () => void;
  activeFilterCount: number;
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  favoritesCount: number;
  isOnline: boolean;
  isInstalled: boolean;
  onTriggerInstall: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  onOpenFilter,
  activeFilterCount,
  cartCount,
  cartTotal,
  onOpenCart,
  favoritesCount,
  isOnline,
  isInstalled,
  onTriggerInstall,
}) => {
  return (
    <>
      {/* Desktop Sticky Glassmorphism Header (>= 1024px) */}
      <header className="hidden lg:block sticky top-0 z-30 backdrop-blur-md bg-white/85 dark:bg-slate-900/85 border-b border-[#E0E3E6] dark:border-slate-800">
        <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 h-[72px] flex items-center justify-between gap-6">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 text-start whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/icon.svg"
              alt="شعار تيك لين"
              className="w-9 h-9 rounded-lg shadow-sm"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl tracking-tight text-[#191C1E] dark:text-white">
                تيك لين
              </span>
              <span className="text-[10px] font-semibold tracking-wide text-[#5B5F61] dark:text-slate-400">
                TechLane
              </span>
            </div>
          </button>

          {/* Navigation Links */}
          <nav aria-label="التنقل الرئيسي" className="flex items-center gap-6 shrink-0">
            {(
              [
                { id: 'home', label: 'المتجر' },
                { id: 'orders', label: 'الطلبات' },
                { id: 'favorites', label: 'المفضلة' },
                { id: 'profile', label: 'حسابي' },
              ] as { id: ActiveTab; label: string }[]
            ).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`text-sm font-semibold whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#2563EB] border-[#2563EB]'
                      : 'text-[#5B5F61] dark:text-slate-300 border-transparent hover:text-[#191C1E] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Inline Live Search */}
          <div className="flex-1 max-w-md flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2.5 bg-[#F8FAFC] dark:bg-slate-800 rounded-full px-4 py-2 border border-[#E0E3E6] dark:border-slate-700 focus-within:border-[#2563EB] transition-colors">
              <Search className="w-4 h-4 text-[#5B5F61] dark:text-slate-400 shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(sanitizeSearchQuery(e.target.value));
                  if (activeTab !== 'home') onSelectTab('home');
                }}
                aria-label="ابحث عن منتج إلكتروني"
                placeholder="ابحث عن منتج إلكتروني..."
                className="w-full bg-transparent border-0 p-0 text-base sm:text-sm text-[#191C1E] dark:text-slate-100 placeholder:text-[#5B5F61] dark:placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="مسح البحث"
                  className="text-[#5B5F61] hover:text-[#191C1E] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenFilter}
              aria-label="فتح تصفية المنتجات"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#2563EB] text-white shadow-sm hover:bg-[#1D4ED8] transition-colors shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FACC15] text-[#231B00] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 shrink-0">
            {!isOnline && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-2.5 py-1.5 rounded-lg whitespace-nowrap">
                <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                غير متصل
              </span>
            )}

            {!isInstalled && (
              <button
                type="button"
                onClick={onTriggerInstall}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E0E3E6] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#191C1E] dark:text-slate-100 hover:bg-[#EFF1F4] dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                تثبيت التطبيق
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectTab('favorites')}
              aria-label={`المفضلة (${favoritesCount})`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-[#E0E3E6] dark:border-slate-700 text-[#191C1E] dark:text-slate-100 hover:bg-[#EFF1F4] dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {favoritesCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              aria-label="فتح حسابي والإعدادات"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-[#E0E3E6] dark:border-slate-700 text-[#191C1E] dark:text-slate-100 hover:bg-[#EFF1F4] dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
            >
              <User className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563EB] text-white text-sm font-semibold shadow-sm hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>{cartCount}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{formatIQD(cartTotal)}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Compact Header (< 1024px) */}
      <header className="lg:hidden pt-4 pb-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 text-start min-w-0"
        >
          <img
            src="/icon.svg"
            alt="شعار تيك لين"
            className="w-10 h-10 rounded-full shadow-sm shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-xs text-[#5B5F61] dark:text-slate-400 leading-tight">
              أهلاً بك مجدداً
            </span>
            <span className="font-display text-lg text-[#191C1E] dark:text-white leading-tight truncate">
              تيك لين
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {!isInstalled && (
            <button
              type="button"
              onClick={onTriggerInstall}
              aria-label="تثبيت تطبيق تيك لين"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white dark:bg-slate-800 border border-[#E0E3E6] dark:border-slate-700 text-xs font-semibold text-[#191C1E] dark:text-slate-100 shadow-sm whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>تثبيت التطبيق</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`فتح سلة التسوق (${cartCount} منتجات)`}
            className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-white dark:bg-slate-800 text-[#191C1E] dark:text-slate-100 shadow-sm border border-[#E0E3E6] dark:border-slate-700"
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -end-0.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900 tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>
    </>
  );
};
