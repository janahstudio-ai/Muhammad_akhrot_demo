import { Mail, MapPin, MessageCircle, Phone, ShieldCheck, Truck } from 'lucide-react';
import { PAKISTAN_PROVINCES } from '../data/pakistanLocations';
import { getText } from '../i18n/translations';
import type { Language, PublicStoreSettings } from '../types';
import { SafeImage } from './SafeImage';

export function AboutView({
  lang,
  settings,
  onBrowseCatalog,
}: {
  lang: Language;
  settings: PublicStoreSettings;
  onBrowseCatalog: () => void;
}) {
  const t = getText(lang);
  const brandName = lang === 'ur' ? settings.brandNameUr : settings.brandNameEn;
  const story = lang === 'ur' ? settings.aboutStoryUr : settings.aboutStoryEn;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <div className="bg-white border border-[#18351E]/10 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 min-h-64 bg-[#F5F7F2]">
          <SafeImage
            src={settings.heroImageUrl}
            alt={brandName}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="md:col-span-7 p-6 sm:p-10 space-y-4 overflow-visible">
          <h1
            className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
            }`}
          >
            {t.sections.aboutTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#18351E]/85 leading-[2.15] whitespace-pre-line overflow-visible">
            {story}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="min-h-11 py-2.5 px-6 rounded-xl bg-[#075B20] hover:bg-[#054418] text-white text-sm font-bold cursor-pointer leading-[1.9] overflow-visible"
            >
              {t.hero.ctaSecondary}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-2 overflow-visible">
          <ShieldCheck className="w-6 h-6 text-[#075B20]" />
          <h2
            className={`text-lg font-bold text-[#18351E] overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.2]' : ''
            }`}
          >
            {lang === 'ur' ? 'معیار اور صفائی' : 'Quality & Hygiene'}
          </h2>
          <p className="text-sm text-[#18351E]/80 leading-[2.1] overflow-visible">
            {lang === 'ur'
              ? 'ہمارے تمام اخروٹ اور زرعی مصنوعات چھان بین کے بعد محفوظ فوڈ گریڈ پیکنگ میں تیار کی جاتی ہیں۔'
              : 'Every batch of walnuts and farm produce is graded and sealed in moisture-safe packaging.'}
          </p>
        </div>

        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-2 overflow-visible">
          <Truck className="w-6 h-6 text-[#075B20]" />
          <h2
            className={`text-lg font-bold text-[#18351E] overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.2]' : ''
            }`}
          >
            {lang === 'ur' ? 'پورے پاکستان میں ترسیل' : 'Nationwide Pakistan Delivery'}
          </h2>
          <p className="text-sm text-[#18351E]/80 leading-[2.1] overflow-visible">
            {lang === 'ur'
              ? 'لاہور، کراچی، اسلام آباد، راولپنڈی، پشاور، کوئٹہ سمیت ملک بھر میں پارسل کی سہولت دستیاب ہے۔'
              : 'Reliable parcel dispatch to major cities and towns across all provinces of Pakistan.'}
          </p>
        </div>
      </div>
    </section>
  );
}

export function ContactView({
  lang,
  settings,
}: {
  lang: Language;
  settings: PublicStoreSettings;
}) {
  const t = getText(lang);
  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="space-y-2 overflow-visible">
        <h1
          className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
            lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
          }`}
        >
          {t.sections.contactTitle}
        </h1>
        <p className="text-sm sm:text-base text-[#18351E]/80 leading-[2.1] overflow-visible">
          {lang === 'ur'
            ? 'آرڈر، تھوک خریداری یا ادائیگی کی تصدیق کے لیے ہم سے براہِ راست رابطہ کریں۔'
            : 'Reach out directly for order inquiries, wholesale walnut orders, or payment confirmation.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-2 overflow-visible">
          <Phone className="w-6 h-6 text-[#075B20]" />
          <h2 className="text-sm font-bold text-[#18351E] leading-[2.0] overflow-visible">
            {t.sections.phoneSupport}
          </h2>
          <a
            href={`tel:${settings.phone.replace(/\s+/g, '')}`}
            className="inline-block text-sm font-semibold tabular-nums text-[#075B20] hover:underline"
            dir="ltr"
          >
            {settings.phone}
          </a>
        </div>

        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-2 overflow-visible">
          <Mail className="w-6 h-6 text-[#075B20]" />
          <h2 className="text-sm font-bold text-[#18351E] leading-[2.0] overflow-visible">
            {t.sections.emailSupport}
          </h2>
          <p className="text-sm font-semibold text-[#075B20] break-all" dir="ltr">
            {settings.email}
          </p>
        </div>

        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-3 overflow-visible">
          <MessageCircle className="w-6 h-6 text-[#38A923]" />
          <h2 className="text-sm font-bold text-[#18351E]">WhatsApp</h2>
          {whatsappClean ? (
            <a
              href={`https://wa.me/${whatsappClean}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-wrap items-center gap-2 min-h-10 py-2 px-4 rounded-xl bg-[#38A923] hover:bg-[#2f921d] text-white text-xs font-bold leading-[1.9] overflow-visible"
            >
              {t.sections.whatsappSupport}
            </a>
          ) : (
            <p className="text-xs text-[#18351E]/60">Configure in Admin Panel</p>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-3 overflow-visible">
        <div className="flex flex-wrap items-center gap-2 text-[#075B20] font-bold text-base leading-[2.0] overflow-visible">
          <MapPin className="w-5 h-5 shrink-0" />
          <span>{lang === 'ur' ? 'فعال ڈیلیوری علاقے' : 'Active Delivery Coverage'}</span>
        </div>
        <div className="flex flex-wrap gap-2 text-xs sm:text-sm text-[#18351E]/85">
          {PAKISTAN_PROVINCES.filter((p) => settings.activeProvinces.includes(p.id)).map((p) => (
            <span
              key={p.id}
              className="px-3.5 py-2 rounded-xl bg-[#EAF5E5]/70 border border-[#075B20]/15 font-medium leading-[1.9] overflow-visible"
            >
              {lang === 'ur' ? p.nameUr : p.nameEn}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
