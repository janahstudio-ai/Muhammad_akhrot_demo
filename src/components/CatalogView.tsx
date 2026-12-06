import { Search } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { Category, Language, Product } from '../types';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  lang: Language;
  categories: Category[];
  products: Product[];
  selectedCategorySlug: string;
  onSelectCategorySlug: (slug: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variantIndex: number) => void;
  onBuyNow: (product: Product, variantIndex: number) => void;
}

export function CatalogView({
  lang,
  categories,
  products,
  selectedCategorySlug,
  onSelectCategorySlug,
  searchQuery,
  onSearchChange,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: CatalogViewProps) {
  const t = getText(lang);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (!p.isActive) return false;
    if (selectedCategorySlug !== 'all' && p.categorySlug !== selectedCategorySlug) {
      return false;
    }
    if (normalizedQuery) {
      const hay = `${p.nameUr} ${p.nameEn} ${p.descriptionUr} ${p.descriptionEn} ${p.originUr} ${p.originEn}`.toLowerCase();
      return hay.includes(normalizedQuery);
    }
    return true;
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1
            className={`text-2xl sm:text-3xl font-bold text-[#18351E] ${
              lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
            }`}
          >
            {t.nav.allProducts}
          </h1>
          <p className="text-sm text-[#18351E]/65 mt-1 tabular-nums">
            {filtered.length} {lang === 'ur' ? 'مصنوعات دستیاب' : 'products'}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#18351E]/45 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            className="w-full h-11 ps-10 pe-4 rounded-lg bg-white border border-[#18351E]/15 text-sm text-[#18351E] focus:outline-none focus:border-[#075B20]"
          />
        </div>
      </div>

      {/* Interactive Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onSelectCategorySlug('all')}
          className={`h-10 px-4 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            selectedCategorySlug === 'all'
              ? 'bg-[#075B20] text-white'
              : 'bg-white border border-[#18351E]/12 text-[#18351E] hover:bg-[#EAF5E5]'
          }`}
        >
          {t.product.allCategories}
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategorySlug(cat.slug)}
            className={`h-10 px-4 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategorySlug === cat.slug
                ? 'bg-[#075B20] text-white'
                : 'bg-white border border-[#18351E]/12 text-[#18351E] hover:bg-[#EAF5E5]'
            }`}
          >
            {lang === 'ur' ? cat.nameUr : cat.nameEn}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#18351E]/10 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm sm:text-base text-[#18351E]/75">{t.product.noResults}</p>
          <button
            type="button"
            onClick={() => {
              onSelectCategorySlug('all');
              onSearchChange('');
            }}
            className="h-10 px-5 rounded-lg bg-[#075B20] text-white text-sm font-semibold cursor-pointer"
          >
            {t.product.allCategories}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
            />
          ))}
        </div>
      )}
    </section>
  );
}
