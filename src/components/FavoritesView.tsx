import React from 'react';
import { Heart } from 'lucide-react';
import type { Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface FavoritesViewProps {
  products: Product[];
  favoriteIds: string[];
  onToggleFavorite: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onBrowseStore: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  products,
  favoriteIds,
  onToggleFavorite,
  onSelectProduct,
  onBrowseStore,
}) => {
  const savedProducts = products.filter((p) => favoriteIds.includes(p.id));

  return (
    <section aria-label="Saved Favorites" className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-[#191C1E] dark:text-white">
            Saved Favorites
          </h1>
          <p className="text-sm text-[#5B5F61] dark:text-slate-400">
            Your curated shortlist of smart gadgets and hardware
          </p>
        </div>
        <span className="text-xs font-semibold text-[#5B5F61] dark:text-slate-400 tabular-nums">
          {savedProducts.length} saved
        </span>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-[#E0E3E6] dark:border-slate-800 text-center flex flex-col items-center gap-3">
          <Heart className="w-10 h-10 text-[#2563EB]" aria-hidden="true" />
          <h2 className="font-display text-xl text-[#191C1E] dark:text-white">
            No saved gear yet
          </h2>
          <p className="text-sm text-[#5B5F61] dark:text-slate-400 max-w-sm">
            Tap the heart icon on any product card to save it here for quick comparison.
          </p>
          <button
            type="button"
            onClick={onBrowseStore}
            className="mt-1 px-6 py-2.5 rounded-full bg-[#2563EB] text-white text-sm font-bold cursor-pointer"
          >
            Discover Tech Gear
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 lg:gap-6 items-stretch">
          {savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isFavorite={true}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
};
