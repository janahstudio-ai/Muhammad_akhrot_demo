import type {
  Category,
  PaymentAccountsSettings,
  Product,
  PublicStoreSettings,
} from '../types';

export const BUILTIN_IMAGES = {
  hero: '/src/assets/images/hero_walnut_orchard_1796545588187.jpg',
  kaghziWalnuts: '/src/assets/images/product_kaghzi_walnuts_1796545588859.jpg',
  walnutKernels: '/src/assets/images/product_walnut_kernels_1796545590173.jpg',
  dryFruits: '/src/assets/images/product_dry_fruits_1796545590365.jpg',
  mountainHoney: '/src/assets/images/product_mountain_honey_1796545590531.jpg',
  logo: '/assets/muhammad-agri-logo.webp',
} as const;

export const DEFAULT_PUBLIC_SETTINGS: PublicStoreSettings = {
  brandNameUr: 'محمد ایگری بزنس',
  brandNameEn: 'Muhammad Agri Business',
  logoUrl: BUILTIN_IMAGES.logo,
  phone: '+92 333 9661512',
  whatsapp: '923339661512',
  email: 'support@muhammadagribusiness.example',
  facebookUrl: '',
  instagramUrl: '',
  deliveryChargesPkr: 250,
  freeDeliveryThresholdPkr: 5000,
  estimatedDeliveryNoteUr: '',
  estimatedDeliveryNoteEn: '',
  activeProvinces: [
    'Punjab',
    'Sindh',
    'Khyber Pakhtunkhwa',
    'Islamabad Capital Territory',
    'Balochistan',
    'Azad Jammu & Kashmir',
    'Gilgit-Baltistan',
  ],
  heroHeadlineUr: 'قدرتی ذائقہ، بہترین معیار',
  heroHeadlineEn: 'Natural Taste, Finest Quality',
  heroSubtitleUr: 'معیاری اخروٹ اور دیگر منتخب مصنوعات، اب پورے پاکستان میں آپ کے گھر تک',
  heroSubtitleEn:
    'Carefully sourced Pakistani walnuts and pure agricultural produce, delivered to your doorstep across Pakistan.',
  heroImageUrl: BUILTIN_IMAGES.hero,
  topBarNoticeUr: 'پورے پاکستان میں ڈیلیوری · معیار کی ضمانت · کسٹمر سپورٹ',
  topBarNoticeEn: 'Nationwide Delivery Across Pakistan · Quality Assured · Dedicated Customer Support',
  aboutStoryUr:
    'محمد ایگری بزنس پاکستان کے شمالی علاقہ جات اور زرخیز باغات سے براہِ راست معیاری اخروٹ، اخروٹ کی گری، خشک میوہ جات اور قدرتی زرعی مصنوعات فراہم کرنے والا قابلِ اعتماد نام ہے۔ ہم صفائی، محفوظ پیکنگ اور مناسب قیمت پر معیاری خوراک آپ کے گھر تک پہنچانے کے لیے پرعزم ہیں۔',
  aboutStoryEn:
    'Muhammad Agri Business is dedicated to bringing authentic, carefully graded Pakistani walnuts, fresh kernels, dry fruits, and pure agricultural produce directly from northern orchards and trusted growers to households across Pakistan.',
  defaultLanguage: 'ur',
  isDemoNoticeActive: true,
};

export const DEFAULT_PAYMENT_ACCOUNTS: PaymentAccountsSettings = {
  codEnabled: true,
  bankEnabled: true,
  bankName: 'Demo Bank Limited (Configure in Admin)',
  bankAccountTitle: 'Muhammad Agri Business (Demo)',
  bankAccountNumber: '0000-0000000000',
  bankIban: 'PK00DEMO0000000000000000',
  easypaisaEnabled: true,
  easypaisaTitle: 'Muhammad Agri Business (Demo)',
  easypaisaNumber: '0345-0000000',
  jazzcashEnabled: true,
  jazzcashTitle: 'Muhammad Agri Business (Demo)',
  jazzcashNumber: '0300-0000000',
};

export const DEMO_CATEGORIES: Category[] = [
  {
    id: 'cat-walnuts',
    slug: 'walnuts',
    nameUr: 'اخروٹ',
    nameEn: 'Walnuts',
    descriptionUr: 'کاغذی اخروٹ، دیسی اخروٹ اور تازہ گری',
    descriptionEn: 'Whole thin-shell Kaghzi walnuts, local orchard walnuts, and fresh kernels',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'cat-dry-fruits',
    slug: 'dry-fruits',
    nameUr: 'خشک میوہ جات',
    nameEn: 'Dry Fruits',
    descriptionUr: 'بادام، پستہ، خوبانی اور قدرتی میوہ جات',
    descriptionEn: 'Almonds, pistachios, apricots, figs, and natural orchard dry fruits',
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'cat-agri-products',
    slug: 'agri-products',
    nameUr: 'زرعی مصنوعات',
    nameEn: 'Agricultural Products',
    descriptionUr: 'خالص پہاڑی شہد، دیسی اناج اور زرعی پیداوار',
    descriptionEn: 'Raw mountain honey, farm grains, and natural agricultural harvests',
    sortOrder: 3,
    isActive: true,
  },
  {
    id: 'cat-other',
    slug: 'other-products',
    nameUr: 'دیگر مصنوعات',
    nameEn: 'Other Products',
    descriptionUr: 'گھریلو راشن اور قدرتی غذائی اشیاء',
    descriptionEn: 'Pantry essentials and natural food items',
    sortOrder: 4,
    isActive: true,
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'prod-kaghzi-walnuts',
    categoryId: 'cat-walnuts',
    categorySlug: 'walnuts',
    nameUr: 'سوات و کشمیر کاغذی اخروٹ (ثابت)',
    nameEn: 'Swat & Kashmir Kaghzi Whole Walnuts',
    descriptionUr:
      'نرم چھلکے والے منتخب کاغذی اخروٹ جو آسانی سے ہاتھ سے ٹوٹ جاتے ہیں اور اندر سے بھرپور سفید و سنہری گری نکلتی ہے۔ (ڈیمو تفصیلات — ایڈمن پینل سے ترمیم کریں)',
    descriptionEn:
      'Selected thin-shell whole Kaghzi walnuts with plump, rich kernels inside. Easy to crack and naturally packed. (Demo description — editable via Admin)',
    originUr: 'سوات / کشمیر (ڈیمو)',
    originEn: 'Swat / Kashmir (Demo)',
    images: [BUILTIN_IMAGES.kaghziWalnuts, BUILTIN_IMAGES.hero],
    variants: [
      { labelUr: '500 گرام', labelEn: '500g', weightGrams: 500, pricePkr: 950, stock: 35 },
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 1800, stock: 40 },
      { labelUr: '2 کلوگرام فیملی پیک', labelEn: '2kg Family Pack', weightGrams: 2000, pricePkr: 3450, stock: 18 },
    ],
    basePricePkr: 950,
    totalStock: 93,
    isFeatured: true,
    isDemo: true,
    isActive: true,
  },
  {
    id: 'prod-walnut-kernels',
    categoryId: 'cat-walnuts',
    categorySlug: 'walnuts',
    nameUr: 'خالص سفید اخروٹ کی گری (ہاف کٹ)',
    nameEn: 'Premium Extra-Light Walnut Kernels (Halves)',
    descriptionUr:
      'تازہ نکالی گئی صاف ستھری اور بغیر چھلکے اخروٹ کی گری، ناشتے، مٹھائی اور روزمرہ صحت بخش استعمال کے لیے بہترین۔ (ڈیمو تفصیلات)',
    descriptionEn:
      'Freshly shelled whole-half walnut kernels, hygienically sorted and packed without shell for snacking and culinary use. (Demo listing)',
    originUr: 'چترال / گلگت (ڈیمو)',
    originEn: 'Chitral / Gilgit (Demo)',
    images: [BUILTIN_IMAGES.walnutKernels, BUILTIN_IMAGES.kaghziWalnuts],
    variants: [
      { labelUr: '250 گرام', labelEn: '250g', weightGrams: 250, pricePkr: 1150, stock: 25 },
      { labelUr: '500 گرام', labelEn: '500g', weightGrams: 500, pricePkr: 2200, stock: 30 },
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 4250, stock: 15 },
    ],
    basePricePkr: 1150,
    totalStock: 70,
    isFeatured: true,
    isDemo: true,
    isActive: true,
  },
  {
    id: 'prod-dry-fruit-mix',
    categoryId: 'cat-dry-fruits',
    categorySlug: 'dry-fruits',
    nameUr: 'منتخب بادام، خوبانی اور خشک میوہ جات',
    nameEn: 'Assorted Mountain Almonds & Dry Fruits',
    descriptionUr:
      'قدرتی دھوپ میں خشک کی گئی خوبانی، کاغذی بادام، پستہ اور انجیر کا معیاری انتخاب۔ (ڈیمو تفصیلات)',
    descriptionEn:
      'Sun-dried mountain apricots, whole almonds, pistachios, and dried figs prepared in clean airtight packs. (Demo listing)',
    originUr: 'ہنزہ و بلوچستان (ڈیمو)',
    originEn: 'Hunza & Balochistan (Demo)',
    images: [BUILTIN_IMAGES.dryFruits],
    variants: [
      { labelUr: '500 گرام', labelEn: '500g', weightGrams: 500, pricePkr: 1650, stock: 22 },
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 3150, stock: 14 },
    ],
    basePricePkr: 1650,
    totalStock: 36,
    isFeatured: true,
    isDemo: true,
    isActive: true,
  },
  {
    id: 'prod-mountain-honey',
    categoryId: 'cat-agri-products',
    categorySlug: 'agri-products',
    nameUr: 'خالص پہاڑی بیری و جنگلی پھولوں کا شہد',
    nameEn: 'Pure Raw Mountain Wildflower & Sidr Honey',
    descriptionUr:
      'بغیر ملاوٹ اور بغیر ہیٹ پروسیسنگ کے خالص قدرتی شہد، شیشے کے محفوظ جار میں دستیاب۔ (ڈیمو تفصیلات)',
    descriptionEn:
      'Unprocessed, raw mountain honey bottled in sealed glass jars directly from trusted apiaries. (Demo listing)',
    originUr: 'کرک / شمالی پہاڑ (ڈیمو)',
    originEn: 'Karak / Northern Foothills (Demo)',
    images: [BUILTIN_IMAGES.mountainHoney],
    variants: [
      { labelUr: '500 گرام جار', labelEn: '500g Jar', weightGrams: 500, pricePkr: 1900, stock: 19 },
      { labelUr: '1 کلوگرام جار', labelEn: '1kg Jar', weightGrams: 1000, pricePkr: 3600, stock: 12 },
    ],
    basePricePkr: 1900,
    totalStock: 31,
    isFeatured: true,
    isDemo: true,
    isActive: true,
  },
];
