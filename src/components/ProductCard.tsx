import { ArrowLeft, ArrowRight, ShoppingCart } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { Language, Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  lang: Language;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variantIndex: number) => void;
  onBuyNow: (product: Product, variantIndex: number) => void;
}

export function ProductCard({
  product,
  lang,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: ProductCardProps) {
  const t = getText(lang);
  const primaryVariant = product.variants[0];
  const displayName = lang === 'ur' ? product.nameUr : product.nameEn;
  const secondaryName = lang === 'ur' ? product.nameEn : product.nameUr;
  const variantLabel = primaryVariant
    ? lang === 'ur'
      ? primaryVariant.labelUr
      : primaryVariant.labelEn
    : '';
  const price = primaryVariant?.pricePkr ?? product.basePricePkr;
  const inStock = product.totalStock > 0;
  const BuyArrow = lang === 'ur' ? ArrowLeft : ArrowRight;

  return (
    <article className="group bg-white border border-[#18351E]/10 rounded-2xl p-2 sm:p-2.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-[#075B20]/30 hover:shadow-[0_12px_28px_-10px_rgba(7,91,32,0.16)] overflow-visible">
      <div className="overflow-visible">
        {/* 4:3 Studio Product Photography */}
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="relative aspect-[4/3] w-full rounded-xl bg-[#F4F6F0] overflow-hidden cursor-pointer block"
        >
          <SafeImage
            src={product.images[0]}
            alt={`${product.nameUr} - ${product.nameEn}`}
            fallbackLabel={displayName}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </button>

        {/* Product Info (No clipping line-clamp on Urdu Nastaliq) */}
        <div className="px-1.5 pt-2.5 space-y-1 overflow-visible">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#18351E]/65 overflow-visible leading-[1.9]">
            <span>{variantLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={inStock ? 'text-[#075B20] font-semibold' : 'text-[#8B542C] font-semibold'}>
              {inStock ? t.product.inStock : t.product.outOfStock}
            </span>
            {product.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#8B542C]">{t.demoTag}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="text-start w-full cursor-pointer block overflow-visible"
          >
            <h3
              className={`text-sm sm:text-[15px] font-bold text-[#18351E] group-hover:text-[#075B20] transition-colors overflow-visible ${
                lang === 'ur' ? 'font-urdu-display leading-[2.2]' : 'leading-snug'
              }`}
            >
              {displayName}
            </h3>
            <p className="text-[11px] text-[#18351E]/60 mt-0.5 leading-[1.85] overflow-visible">
              {secondaryName}
            </p>
          </button>
        </div>
      </div>

      {/* Compact Flexible Price & Single-Row Action Bar */}
      <div className="px-1.5 pt-2.5 pb-1 mt-2 border-t border-[#18351E]/8 space-y-2 overflow-visible">
        <div className="flex flex-wrap items-baseline justify-between gap-1.5">
          <span className="text-sm sm:text-base font-bold text-[#075B20] tabular-nums">
            {price.toLocaleString()}{' '}
            <span className="text-[11px] font-semibold text-[#18351E]/70">{t.product.pkr}</span>
          </span>
          {product.variants.length > 1 && (
            <span className="text-[11px] text-[#18351E]/60 leading-[1.9] overflow-visible">
              {product.variants.length} {lang === 'ur' ? 'سائز' : 'sizes'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!inStock}
            onClick={() => onAddToCart(product, 0)}
            title={t.product.addToCart}
            aria-label={`${t.product.addToCart} — ${displayName}`}
            className="min-h-9 min-w-9 p-2 rounded-lg border border-[#075B20]/25 bg-[#EAF5E5]/70 text-[#075B20] hover:bg-[#075B20] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={!inStock}
            onClick={() => onBuyNow(product, 0)}
            className="flex-1 min-h-9 py-1.5 px-3 rounded-lg bg-[#075B20] hover:bg-[#054418] text-white disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer leading-[1.9] overflow-visible"
          >
            <span>{t.product.buyNow}</span>
            <BuyArrow className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
          </button>
        </div>
      </div>
    </article>
  );
}
