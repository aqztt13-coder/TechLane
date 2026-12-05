import React, { useState } from 'react';
import { HERO_IMAGE, HERO_PROMOS } from '../data/catalog';
import type { Category } from '../types/store';

interface HeroBannerProps {
  onShopPromo: (category: Category, promoCode?: string) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onShopPromo }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = HERO_PROMOS[activeIndex];

  return (
    <section aria-label="Featured Tech Deals" className="flex flex-col items-center gap-2.5">
      <article className="w-full rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#003EA8] text-white p-4 sm:p-7 lg:p-8 shadow-md grid grid-cols-12 items-center gap-3 sm:gap-4 overflow-hidden">
        <div className="col-span-8 flex flex-col items-start gap-2.5 sm:gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] sm:text-xs font-mono font-medium text-[#FACC15] tracking-tight sm:tracking-wide whitespace-nowrap">
              {current.badge} · Limited Time Deals
            </span>
            <h1 className="font-display text-xl sm:text-3xl lg:text-4xl text-white leading-tight text-balance max-w-xl">
              {current.headline}
            </h1>
            <p className="text-xs sm:text-sm lg:text-base text-blue-100 max-w-lg leading-relaxed">
              {current.subcopy}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onShopPromo(
                current.targetCategory,
                current.badge === 'TECH30' ? 'TECH30' : undefined
              )
            }
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#FACC15] text-[#231B00] text-xs sm:text-sm font-bold shadow-sm hover:brightness-95 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
          >
            {current.ctaLabel}
          </button>
        </div>

        <div className="col-span-4 flex justify-end">
          <div className="w-24 h-24 sm:w-40 sm:h-40 lg:w-48 lg:h-48 rounded-xl overflow-hidden shadow-lg bg-slate-900/40 shrink-0">
            <img
              src={HERO_IMAGE}
              alt="Wireless headphones, flagship smartphone, and smartwatch showcase"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </article>

      {/* Carousel Indicator Dots */}
      <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="Promotions">
        {HERO_PROMOS.map((promo, index) => {
          const selected = index === activeIndex;
          return (
            <button
              key={promo.id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-label={`View promotion: ${promo.headline}`}
              onClick={() => setActiveIndex(index)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                selected
                  ? 'w-6 bg-[#2563EB]'
                  : 'w-2 bg-[#C4C7CA] dark:bg-slate-700 hover:bg-[#2563EB]/60'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
};
