import type { Language } from '../types';

interface WhatsAppFloatButtonProps {
  lang: Language;
  whatsapp: string;
}

export function WhatsAppFloatButton({ lang, whatsapp }: WhatsAppFloatButtonProps) {
  const cleanNumber = whatsapp.replace(/[^0-9]/g, '');
  if (!cleanNumber) return null;

  const greeting =
    lang === 'ur'
      ? 'السلام علیکم! مجھے محمد ایگری بزنس کی مصنوعات کے بارے میں معلومات درکار ہیں۔'
      : 'Assalam-o-Alaikum! I would like to inquire about Muhammad Agri Business products.';

  const href = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(greeting)}`;
  const label = lang === 'ur' ? 'واٹس ایپ پر رابطہ' : 'Chat on WhatsApp';

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="fixed bottom-4 end-4 sm:bottom-6 sm:end-6 z-30 group inline-flex items-center gap-2.5 min-h-12 py-2 px-3 sm:px-4 rounded-2xl bg-[#075B20] hover:bg-[#054418] text-white border border-white/15 shadow-[0_12px_28px_-6px_rgba(7,91,32,0.45)] transition-all duration-200 hover:-translate-y-0.5"
    >
      <span className="w-8 h-8 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-inner">
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 fill-current"
          aria-hidden="true"
        >
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.4 1.3-1.95 1.38-.51.08-1.15.11-1.86-.11-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.31.4-.44.53-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.12.07.7-.17 1.38z" />
        </svg>
      </span>
      <span className="hidden sm:inline text-xs font-bold leading-[1.9] overflow-visible">
        {label}
      </span>
    </a>
  );
}
