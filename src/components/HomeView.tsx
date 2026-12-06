import { ArrowLeft, ArrowRight, CheckCircle2, Leaf, PackageCheck, ShieldCheck, Sprout, Truck } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { AppView, Category, Language, Product, PublicStoreSettings } from '../types';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';

interface HomeViewProps {
  lang: Language;
  settings: PublicStoreSettings;
  categories: Category[];
  products: Product[];
  onNavigate: (view: AppView, opts?: { categorySlug?: string }) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variantIndex: number) => void;
  onBuyNow: (product: Product, variantIndex: number) => void;
}

export function HomeView({
  lang,
  settings,
  categories,
  products,
  onNavigate,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: HomeViewProps) {
  const t = getText(lang);
  const ArrowIcon = lang === 'ur' ? ArrowLeft : ArrowRight;
  const featuredProducts = products.filter((p) => p.isFeatured && p.isActive);
  const shownProducts = (featuredProducts.length > 0 ? featuredProducts : products).slice(0, 8);

  const whyIcons = [ShieldCheck, Sprout, PackageCheck, Truck, CheckCircle2];

  return (
    <div className="space-y-14 sm:space-y-20 pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#18351E] text-white">
        <div className="absolute inset-0">
          <SafeImage
            src={settings.heroImageUrl}
            alt={lang === 'ur' ? settings.heroHeadlineUr : settings.heroHeadlineEn}
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#18351E]/95 via-[#18351E]/65 to-[#18351E]/35" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-24 lg:py-28">
          <div className="max-w-2xl space-y-5 overflow-visible">
            <p className="text-xs sm:text-sm font-semibold text-[#EAF5E5] tracking-wide flex flex-wrap items-center gap-2 leading-[2.0] overflow-visible">
              <Leaf className="w-4 h-4 text-[#38A923] shrink-0" />
              <span>
                {lang === 'ur' ? settings.brandNameUr : settings.brandNameEn}
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                {t.hero.walnutSpecialty}
              </span>
            </p>

            <h1
              className={`text-3xl sm:text-5xl font-bold text-white overflow-visible ${
                lang === 'ur' ? 'font-urdu-display leading-[2.35]' : 'font-en-display leading-tight'
              }`}
              style={{ textWrap: 'balance' }}
            >
              {lang === 'ur' ? settings.heroHeadlineUr : settings.heroHeadlineEn}
            </h1>

            <p className="text-base sm:text-lg text-white/90 leading-[2.1] max-w-xl overflow-visible">
              {lang === 'ur' ? settings.heroSubtitleUr : settings.heroSubtitleEn}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('catalog', { categorySlug: 'walnuts' })}
                className="min-h-11 py-2.5 px-6 rounded-xl bg-[#38A923] hover:bg-[#2f921d] text-white text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-sm leading-[1.9] overflow-visible"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowIcon className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('catalog', { categorySlug: 'all' })}
                className="min-h-11 py-2.5 px-6 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/30 text-white text-sm font-semibold transition-colors cursor-pointer leading-[1.9] overflow-visible"
              >
                {t.hero.ctaSecondary}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Shopping Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-8">
          <div className="overflow-visible">
            <h2
              className={`text-xl sm:text-2xl font-bold text-[#18351E] overflow-visible ${
                lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
              }`}
            >
              {t.sections.categoriesTitle}
            </h2>
            <p className="text-sm text-[#18351E]/75 mt-1 leading-[2.0] overflow-visible">
              {t.sections.categoriesSub}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onNavigate('catalog', { categorySlug: cat.slug })}
              className="group text-start bg-white border border-[#18351E]/10 rounded-2xl p-4 sm:p-5 hover:border-[#075B20]/40 hover:bg-[#EAF5E5]/45 transition-all cursor-pointer flex flex-col justify-between gap-3 hover:-translate-y-0.5 hover:shadow-sm overflow-visible"
            >
              <div className="overflow-visible">
                <div className="w-9 h-9 rounded-xl bg-[#EAF5E5] text-[#075B20] flex items-center justify-center mb-3 group-hover:bg-[#075B20] group-hover:text-white transition-colors">
                  <Sprout className="w-4 h-4" />
                </div>
                <h3
                  className={`text-base sm:text-lg font-bold text-[#075B20] group-hover:text-[#18351E] transition-colors overflow-visible ${
                    lang === 'ur' ? 'font-urdu-display leading-[2.25]' : ''
                  }`}
                >
                  {lang === 'ur' ? cat.nameUr : cat.nameEn}
                </h3>
                <p className="text-[11px] text-[#18351E]/55 mt-0.5 overflow-visible">
                  {lang === 'ur' ? cat.nameEn : cat.nameUr}
                </p>
                <p className="text-xs sm:text-sm text-[#18351E]/75 mt-2 leading-[2.05] overflow-visible">
                  {lang === 'ur' ? cat.descriptionUr : cat.descriptionEn}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#075B20] leading-[1.9] overflow-visible">
                <span>{t.sections.viewAll}</span>
                <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-8">
          <div className="overflow-visible">
            <h2
              className={`text-xl sm:text-2xl font-bold text-[#18351E] overflow-visible ${
                lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
              }`}
            >
              {t.sections.featuredTitle}
            </h2>
            <p className="text-sm text-[#18351E]/75 mt-1 leading-[2.0] overflow-visible">
              {t.sections.featuredSub}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('catalog', { categorySlug: 'all' })}
            className="text-sm font-semibold text-[#075B20] hover:underline flex items-center gap-1.5 shrink-0 cursor-pointer leading-[2.0] overflow-visible"
          >
            <span>{t.sections.viewAll}</span>
            <ArrowIcon className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {shownProducts.map((product) => (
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
      </section>

      {/* Why Choose Us */}
      <section className="bg-[#EAF5E5]/60 border-y border-[#18351E]/10 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2
            className={`text-xl sm:text-2xl font-bold text-[#18351E] mb-8 overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
            }`}
          >
            {t.sections.whyUsTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {t.sections.whyUsItems.map((item, idx) => {
              const Icon = whyIcons[idx] || ShieldCheck;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-[#18351E]/10 rounded-2xl p-5 space-y-2.5 overflow-visible"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EAF5E5] text-[#075B20] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3
                    className={`text-sm sm:text-base font-bold text-[#18351E] overflow-visible ${
                      lang === 'ur' ? 'font-urdu-display leading-[2.2]' : ''
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#18351E]/75 leading-[2.05] overflow-visible">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How to Order */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2
          className={`text-xl sm:text-2xl font-bold text-[#18351E] mb-8 overflow-visible ${
            lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
          }`}
        >
          {t.sections.howToOrderTitle}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {t.sections.howToOrderSteps.map((step, index) => (
            <div
              key={step}
              className="bg-white border border-[#18351E]/10 rounded-2xl p-5 flex flex-wrap sm:flex-col items-center sm:items-start gap-4 sm:gap-3 overflow-visible"
            >
              <span className="w-9 h-9 rounded-xl bg-[#075B20] text-white font-bold text-sm tabular-nums flex items-center justify-center shrink-0">
                0{index + 1}
              </span>
              <p className="text-sm font-semibold text-[#18351E] leading-[2.05] overflow-visible">
                {step}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
