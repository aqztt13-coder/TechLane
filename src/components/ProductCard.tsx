import React from 'react';
import { Heart, Star } from 'lucide-react';
import type { Product } from '../types/store';
import { formatIQD } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorite,
  onToggleFavorite,
  onSelect,
}) => {
  return (
    <article className="h-full bg-white dark:bg-slate-900 rounded-xl p-3 shadow-sm border border-[#E0E3E6]/70 dark:border-slate-800 flex flex-col gap-2 hover:-translate-y-0.5 hover:shadow-md transition-all duration-150">
      <div className="relative bg-[#EFF1F4] dark:bg-slate-800 rounded-lg aspect-square flex items-center justify-center overflow-visible">
        <button
          type="button"
          onClick={() => onSelect(product)}
          aria-label={`معاينة سريعة للمنتج ${product.name}`}
          className="w-full h-full block rounded-lg overflow-hidden cursor-pointer focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <ProductVisual
            image={product.image}
            svgType={product.svgType}
            alt={product.name}
            className="rounded-lg"
          />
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
          className={`absolute top-2 end-2 w-8 h-8 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center shadow-sm transition-transform active:scale-90 cursor-pointer ${
            isFavorite
              ? 'text-[#DE3730]'
              : 'text-[#5B5F61] dark:text-slate-400 hover:text-[#DE3730]'
          }`}
        >
          <Heart
            className="w-4 h-4"
            fill={isFavorite ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>

        {/* Floating Royal Blue Price Tag */}
        <span className="absolute -bottom-3 start-2 px-2.5 py-1 rounded-full bg-[#2563EB] text-white shadow-sm tabular-nums pointer-events-none whitespace-nowrap">
          <span className="text-xs font-bold">{formatIQD(product.price)}</span>
        </span>
      </div>

      <div className="pt-3 flex flex-col gap-1 flex-1 justify-between">
        <div className="flex items-center justify-between gap-1 text-[11px] font-semibold tabular-nums">
          <span
            className={
              product.stock === 0
                ? 'text-[#DE3730] dark:text-red-400'
                : 'text-[#5B5F61] dark:text-slate-400'
            }
          >
            {product.stock === 0 ? 'نفذت الكمية' : `متبقي ${product.stock} قطع`}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[#191C1E] dark:text-slate-200">
            <Star
              className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]"
              aria-hidden="true"
            />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-[#5B5F61] dark:text-slate-400 font-normal">
              ({product.reviewCount})
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-start cursor-pointer group"
        >
          <span className="block text-[11px] font-medium text-[#5B5F61] dark:text-slate-400">
            {product.brand} · {product.category}
          </span>
          <h3 className="text-sm font-semibold text-[#191C1E] dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-[#2563EB] transition-colors">
            {product.name}
          </h3>
        </button>
      </div>
    </article>
  );
};
