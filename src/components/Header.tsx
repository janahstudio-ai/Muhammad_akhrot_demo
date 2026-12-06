import { useState } from 'react';
import { Globe, Menu, MessageCircle, Phone, Search, ShoppingBag, X } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { AppView, Language, PublicStoreSettings } from '../types';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  currentView: AppView;
  onNavigate: (view: AppView, opts?: { categorySlug?: string }) => void;
  cartCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchSubmit: (query: string) => void;
  settings: PublicStoreSettings;
}

export function Header({
  lang,
  onToggleLang,
  currentView,
  onNavigate,
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchSubmit,
  settings,
}: HeaderProps) {
  const t = getText(lang);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [draftSearch, setDraftSearch] = useState(searchQuery);

  const brandName = lang === 'ur' ? settings.brandNameUr : settings.brandNameEn;
  const topNotice = lang === 'ur' ? settings.topBarNoticeUr : settings.topBarNoticeEn;
  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');

  const navItems: { label: string; view: AppView; categorySlug?: string; isWalnuts?: boolean }[] = [
    { label: t.nav.home, view: 'home' },
    { label: t.nav.allProducts, view: 'catalog', categorySlug: 'all' },
    { label: t.nav.walnuts, view: 'catalog', categorySlug: 'walnuts', isWalnuts: true },
    { label: t.nav.trackOrder, view: 'track' },
    { label: t.nav.about, view: 'about' },
    { label: t.nav.contact, view: 'contact' },
  ];

  const handleNavClick = (item: (typeof navItems)[number]) => {
    onNavigate(item.view, { categorySlug: item.categorySlug });
    setMobileMenuOpen(false);
  };

  const handleSearchForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(draftSearch);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Top Information Bar */}
      <div className="bg-[#075B20] text-white text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium leading-[2.0] overflow-visible">{topNotice}</p>
          <div className="flex flex-wrap items-center gap-3 text-white/95 shrink-0">
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              dir="ltr"
              className="inline-flex items-center gap-1 hover:text-[#EAF5E5] tabular-nums"
            >
              <Phone className="w-3 h-3 shrink-0" />
              <span>{settings.phone}</span>
            </a>
            {whatsappClean && (
              <>
                <span className="text-white/40" aria-hidden="true">
                  ·
                </span>
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#EAF5E5] font-medium"
                >
                  <MessageCircle className="w-3 h-3 text-[#38A923] shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation (min-h + flex-wrap, overflow-visible for Urdu Nastaliq) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#18351E]/10 shadow-[0_1px_12px_-6px_rgba(24,53,30,0.12)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[68px] py-2 flex flex-wrap items-center justify-between gap-3">
          {/* Official Brand Logo */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#075B20] rounded-lg"
            aria-label={brandName}
          >
            <div className="min-h-12 sm:min-h-14 w-auto flex items-center justify-center shrink-0">
              <SafeImage
                src={settings.logoUrl}
                alt={brandName}
                loading="eager"
                className="max-h-12 sm:max-h-14 w-auto max-w-[115px] sm:max-w-[135px] object-contain"
              />
            </div>
            <span
              className={`hidden xl:inline text-base font-bold text-[#18351E] overflow-visible ${
                lang === 'ur' ? 'font-urdu-display leading-[2.2]' : 'font-en-display'
              }`}
            >
              {brandName}
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex flex-wrap items-center gap-5 xl:gap-6 text-sm font-medium text-[#18351E]/85 overflow-visible"
          >
            {navItems.map((item) => {
              const isActive =
                currentView === item.view && (!item.isWalnuts || currentView !== 'catalog');
              return (
                <button
                  key={`${item.view}-${item.label}`}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`py-1.5 border-b-2 transition-colors cursor-pointer leading-[2.0] overflow-visible ${
                    isActive
                      ? 'border-[#075B20] text-[#075B20] font-semibold'
                      : 'border-transparent hover:text-[#075B20] hover:border-[#38A923]/50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Utility Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={t.nav.searchBtn}
              className="min-h-10 min-w-10 px-2.5 py-1.5 rounded-lg border border-[#18351E]/12 flex items-center justify-center text-[#18351E] hover:bg-[#EAF5E5] hover:text-[#075B20] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-10 py-1.5 px-3 rounded-lg border border-[#18351E]/15 text-xs font-semibold text-[#075B20] bg-[#EAF5E5]/65 hover:bg-[#EAF5E5] flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer leading-[1.9] overflow-visible"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>{t.nav.langSwitch}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={t.nav.cart}
              className="min-h-10 py-1.5 px-3 rounded-lg bg-[#075B20] text-white hover:bg-[#054418] flex items-center gap-1.5 text-xs sm:text-sm font-semibold shrink-0 transition-colors cursor-pointer leading-[1.9] overflow-visible"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              <span className="tabular-nums bg-white/20 px-1.5 py-0.5 rounded text-[11px] font-bold">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu"
              className="lg:hidden min-h-10 min-w-10 p-2 rounded-lg border border-[#18351E]/15 flex items-center justify-center text-[#18351E] hover:bg-[#EAF5E5] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Inline Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#18351E]/10 bg-[#FAFBF8] px-4 sm:px-6 py-3">
            <form onSubmit={handleSearchForm} className="max-w-3xl mx-auto flex flex-wrap gap-2">
              <input
                type="search"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="flex-1 min-h-11 py-2 px-4 rounded-lg bg-white border border-[#18351E]/15 text-sm text-[#18351E] focus:outline-none focus:border-[#075B20]"
                autoFocus
              />
              <button
                type="submit"
                className="min-h-11 py-2 px-5 rounded-lg bg-[#075B20] text-white text-sm font-semibold hover:bg-[#054418] transition-colors cursor-pointer shrink-0"
              >
                {t.nav.searchBtn}
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#18351E]/10 bg-white px-4 py-4 space-y-1.5 shadow-lg">
            {navItems.map((item) => (
              <button
                key={`mob-${item.view}-${item.label}`}
                type="button"
                onClick={() => handleNavClick(item)}
                className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium text-[#18351E] hover:bg-[#EAF5E5] hover:text-[#075B20] transition-colors cursor-pointer leading-[2.0] overflow-visible"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-[#18351E]/10">
              <button
                type="button"
                onClick={() => {
                  onNavigate('admin');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-start px-3 py-2.5 rounded-lg text-xs font-medium text-[#18351E]/75 hover:bg-[#EAF5E5] cursor-pointer leading-[2.0] overflow-visible"
              >
                {t.nav.admin}
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
