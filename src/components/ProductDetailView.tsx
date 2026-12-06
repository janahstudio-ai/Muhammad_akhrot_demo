import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingCart, Truck } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { Language, Product, PublicStoreSettings } from '../types';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  lang: Language;
  settings: PublicStoreSettings;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variantIndex: number, quantity: number) => void;
  onBuyNow: (product: Product, variantIndex: number, quantity: number) => void;
}

export function ProductDetailView({
  product,
  relatedProducts,
  lang,
  settings,
  onBack,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: ProductDetailViewProps) {
  const t = getText(lang);
  const BackArrow = lang === 'ur' ? ArrowRight : ArrowLeft;
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedImgIdx(0);
    setSelectedVariantIdx(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  const activeVariant = product.variants[selectedVariantIdx] || product.variants[0];
  const price = activeVariant?.pricePkr ?? product.basePricePkr;
  const variantStock = activeVariant?.stock ?? 0;
  const displayName = lang === 'ur' ? product.nameUr : product.nameEn;
  const secondaryName = lang === 'ur' ? product.nameEn : product.nameUr;
  const displayDesc = lang === 'ur' ? product.descriptionUr : product.descriptionEn;
  const origin = lang === 'ur' ? product.originUr : product.originEn;

  const estimatedDeliveryNote =
    lang === 'ur' ? settings.estimatedDeliveryNoteUr : settings.estimatedDeliveryNoteEn;

  const productLdJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.nameEn} (${product.nameUr})`,
    description: product.descriptionEn,
    brand: { '@type': 'Brand', name: settings.brandNameEn },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'PKR',
      price: String(price),
      availability:
        variantStock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productLdJson }} />

      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#075B20] hover:underline cursor-pointer mb-6 leading-[2.0] overflow-visible"
        >
          <BackArrow className="w-4 h-4 shrink-0" />
          <span>{t.product.backToCatalog}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Product Image Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-white border border-[#18351E]/10">
              <SafeImage
                src={product.images[selectedImgIdx] || product.images[0]}
                alt={`${product.nameUr} - ${product.nameEn}`}
                loading="eager"
                fallbackLabel={displayName}
                className="w-full h-full object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="flex flex-wrap items-center gap-3 pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImgIdx(idx)}
                    className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                      selectedImgIdx === idx
                        ? 'border-[#075B20]'
                        : 'border-[#18351E]/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`${displayName} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-6 bg-white border border-[#18351E]/10 rounded-2xl p-5 sm:p-8 space-y-6 overflow-visible">
            <div className="space-y-2 overflow-visible">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#18351E]/65 leading-[1.9] overflow-visible">
                {origin && (
                  <>
                    <span>
                      {t.product.origin}: {origin}
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span
                  className={
                    variantStock > 0 ? 'text-[#075B20] font-semibold' : 'text-[#8B542C] font-semibold'
                  }
                >
                  {variantStock > 0
                    ? `${t.product.inStock} (${variantStock})`
                    : t.product.outOfStock}
                </span>
                {product.isDemo && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#8B542C] font-medium">{t.demoTag}</span>
                  </>
                )}
              </div>

              <h1
                className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
                  lang === 'ur' ? 'font-urdu-display leading-[2.35]' : 'font-en-display leading-snug'
                }`}
              >
                {displayName}
              </h1>
              <p className="text-sm text-[#18351E]/60 overflow-visible">{secondaryName}</p>
            </div>

            <div className="text-2xl sm:text-3xl font-bold text-[#075B20] tabular-nums">
              {price.toLocaleString()} <span className="text-base font-semibold">{t.product.pkr}</span>
            </div>

            <p className="text-sm sm:text-base text-[#18351E]/85 leading-[2.15] whitespace-pre-line overflow-visible">
              {displayDesc}
            </p>

            {/* Package Weight Selector */}
            <div className="space-y-2.5 overflow-visible">
              <label className="block text-sm font-semibold text-[#18351E] leading-[2.0] overflow-visible">
                {t.product.selectWeight}
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant, idx) => {
                  const label = lang === 'ur' ? variant.labelUr : variant.labelEn;
                  const active = selectedVariantIdx === idx;
                  return (
                    <button
                      key={`${variant.labelEn}-${idx}`}
                      type="button"
                      onClick={() => {
                        setSelectedVariantIdx(idx);
                        setQuantity(1);
                      }}
                      className={`min-h-11 py-2 px-4 rounded-xl text-sm font-semibold border transition-colors cursor-pointer leading-[1.9] overflow-visible ${
                        active
                          ? 'bg-[#075B20] border-[#075B20] text-white'
                          : 'bg-[#FAFBF8] border-[#18351E]/15 text-[#18351E] hover:border-[#075B20]'
                      }`}
                    >
                      {label} — {variant.pricePkr.toLocaleString()} {t.product.pkr}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm font-semibold text-[#18351E] leading-[2.0] overflow-visible">
                {t.product.quantity}:
              </span>
              <div className="inline-flex items-center border border-[#18351E]/15 rounded-xl bg-[#FAFBF8]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="min-w-10 min-h-10 p-2 flex items-center justify-center text-[#18351E] hover:bg-[#EAF5E5] rounded-s-xl cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="min-w-12 text-center text-sm font-bold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, variantStock), q + 1))}
                  aria-label="Increase quantity"
                  className="min-w-10 min-h-10 p-2 flex items-center justify-center text-[#18351E] hover:bg-[#EAF5E5] rounded-e-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Primary Buy Actions */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={variantStock <= 0}
                onClick={() => onAddToCart(product, selectedVariantIdx, quantity)}
                className="flex-1 min-w-[140px] min-h-11 py-2.5 px-4 rounded-xl border border-[#075B20] bg-[#EAF5E5]/60 text-[#075B20] hover:bg-[#EAF5E5] disabled:opacity-40 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer leading-[1.9] overflow-visible"
              >
                <ShoppingCart className="w-4 h-4 shrink-0" />
                <span>{t.product.addToCart}</span>
              </button>

              <button
                type="button"
                disabled={variantStock <= 0}
                onClick={() => onBuyNow(product, selectedVariantIdx, quantity)}
                className="flex-1 min-w-[140px] min-h-11 py-2.5 px-4 rounded-xl bg-[#075B20] hover:bg-[#054418] text-white disabled:opacity-40 font-bold text-xs sm:text-sm flex items-center justify-center transition-colors cursor-pointer leading-[1.9] overflow-visible"
              >
                {t.product.buyNow}
              </button>
            </div>

            {/* Delivery Information */}
            <div className="pt-4 border-t border-[#18351E]/10 space-y-1.5 text-xs sm:text-sm text-[#18351E]/80 leading-[2.0] overflow-visible">
              <div className="flex items-center gap-2 font-semibold text-[#075B20]">
                <Truck className="w-4 h-4 shrink-0" />
                <span>{t.product.deliveryInfo}</span>
              </div>
              <p className="tabular-nums">
                {t.product.deliveryFeeText}{' '}
                <span className="font-semibold">
                  {settings.deliveryChargesPkr.toLocaleString()} {t.product.pkr}
                </span>
              </p>
              {settings.freeDeliveryThresholdPkr > 0 && (
                <p className="tabular-nums">
                  {t.product.freeDeliveryText}{' '}
                  <span className="font-semibold">
                    {settings.freeDeliveryThresholdPkr.toLocaleString()} {t.product.pkr}
                  </span>
                </p>
              )}
              {estimatedDeliveryNote && <p>{estimatedDeliveryNote}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-[#18351E]/10">
          <h2
            className={`text-xl sm:text-2xl font-bold text-[#18351E] overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
            }`}
          >
            {t.product.relatedProducts}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {relatedProducts.slice(0, 4).map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                lang={lang}
                onSelectProduct={onSelectProduct}
                onAddToCart={(p, v) => onAddToCart(p, v, 1)}
                onBuyNow={(p, v) => onBuyNow(p, v, 1)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
