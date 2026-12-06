import { ExternalLink, Lock, Mail, MessageCircle, Phone } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { AppView, Language, PublicStoreSettings } from '../types';
import { isSafeExternalLink } from '../utils/imageHelpers';
import { SafeImage } from './SafeImage';

interface FooterProps {
  lang: Language;
  settings: PublicStoreSettings;
  onNavigate: (view: AppView, opts?: { categorySlug?: string }) => void;
}

export function Footer({ lang, settings, onNavigate }: FooterProps) {
  const t = getText(lang);
  const brandName = lang === 'ur' ? settings.brandNameUr : settings.brandNameEn;
  const aboutText = lang === 'ur' ? settings.aboutStoryUr : settings.aboutStoryEn;
  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');

  return (
    <footer className="bg-[#18351E] text-white/90 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10">
        {/* Brand & About */}
        <div className="md:col-span-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3.5">
            <div className="min-h-16 w-auto rounded-xl bg-white px-3 py-2 shrink-0 inline-flex items-center justify-center">
              <SafeImage
                src={settings.logoUrl}
                alt={brandName}
                className="h-14 w-auto object-contain"
              />
            </div>
            <div className="overflow-visible">
              <h2
                className={`text-lg font-bold text-white overflow-visible ${
                  lang === 'ur' ? 'font-urdu-display leading-[2.2]' : 'font-en-display'
                }`}
              >
                {brandName}
              </h2>
              <p className="text-xs text-[#EAF5E5]/80">
                {lang === 'ur' ? settings.brandNameEn : settings.brandNameUr}
              </p>
            </div>
          </div>
          <p className="text-sm text-white/80 leading-[2.1] max-w-md overflow-visible">
            {aboutText}
          </p>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3 space-y-3">
          <h3
            className={`text-sm font-bold text-white overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.2]' : ''
            }`}
          >
            {t.footer.quickLinks}
          </h3>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-white cursor-pointer py-0.5 leading-[2.0] overflow-visible"
              >
                {t.nav.home}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('catalog', { categorySlug: 'all' })}
                className="hover:text-white cursor-pointer py-0.5 leading-[2.0] overflow-visible"
              >
                {t.nav.allProducts}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('catalog', { categorySlug: 'walnuts' })}
                className="hover:text-white cursor-pointer py-0.5 leading-[2.0] overflow-visible"
              >
                {t.nav.walnuts}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('track')}
                className="hover:text-white cursor-pointer py-0.5 leading-[2.0] overflow-visible"
              >
                {t.nav.trackOrder}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="hover:text-white cursor-pointer py-0.5 leading-[2.0] overflow-visible"
              >
                {t.nav.about}
              </button>
            </li>
          </ul>
        </div>

        {/* Contact & WhatsApp */}
        <div className="md:col-span-4 space-y-3">
          <h3
            className={`text-sm font-bold text-white overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.2]' : ''
            }`}
          >
            {t.footer.supportTitle}
          </h3>
          <div className="space-y-2.5 text-sm text-white/85">
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="flex flex-wrap items-center gap-2 hover:text-white"
            >
              <Phone className="w-4 h-4 text-[#38A923] shrink-0" />
              <span className="tabular-nums" dir="ltr">
                {settings.phone}
              </span>
            </a>
            <div className="flex flex-wrap items-center gap-2">
              <Mail className="w-4 h-4 text-[#38A923] shrink-0" />
              <span className="break-all" dir="ltr">
                {settings.email}
              </span>
            </div>
            {whatsappClean && (
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-wrap items-center gap-2 min-h-10 py-2 px-4 rounded-xl bg-[#38A923] hover:bg-[#2f921d] text-white text-xs font-bold transition-colors mt-1"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{t.sections.whatsappSupport}</span>
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-white/75">
            {isSafeExternalLink(settings.facebookUrl) && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline"
              >
                Facebook
              </a>
            )}
            {isSafeExternalLink(settings.instagramUrl) && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline"
              >
                Instagram
              </a>
            )}
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer py-1"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{t.nav.admin}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Developer Promotional Credit Bar — Janah Studio */}
      <div className="border-t border-white/10 bg-[#122917]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-white/75">
          <p className="leading-[2.0] overflow-visible">
            {t.footer.rights} · {new Date().getFullYear()}
          </p>

          <a
            href="https://janahstudio.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-colors"
          >
            <span className="text-[#EAF5E5]/90 leading-[1.9] overflow-visible">
              {lang === 'ur'
                ? 'ویب سائٹ و ڈیجیٹل ڈیزائن پارٹنر:'
                : 'Designed & Built by'}
            </span>
            <strong className="text-[#38A923] font-bold tracking-wide" dir="ltr">
              Janah Studio
            </strong>
            <ExternalLink className="w-3.5 h-3.5 text-[#EAF5E5]/80 shrink-0" />
          </a>
        </div>
      </div>
    </footer>
  );
}
