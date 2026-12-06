import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import { Database, ExternalLink, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { auth, googleProvider } from '../firebase/config';
import {
  checkIsAdminUser,
  fetchAdminCategories,
  fetchAdminOrders,
  fetchAdminProducts,
  seedDemoCatalogBatch,
} from '../firebase/storeService';
import type {
  Category,
  Language,
  Order,
  PaymentAccountsSettings,
  Product,
  PublicStoreSettings,
} from '../types';
import { AdminCatalogTab } from './AdminCatalogTab';
import { AdminOrdersTab } from './AdminOrdersTab';
import { AdminSettingsTab } from './AdminSettingsTab';

type AdminTab = 'overview' | 'orders' | 'products' | 'categories' | 'payments' | 'website';

interface AdminDashboardProps {
  lang: Language;
  publicSettings: PublicStoreSettings;
  paymentAccounts: PaymentAccountsSettings;
  hasSeededCatalog: boolean;
  onRefreshStorefront: () => Promise<void>;
}

function formatFirebaseAuthError(err: unknown, lang: Language): { message: string; isIframeOrPopup: boolean } {
  const code = (err as { code?: string })?.code || '';
  const raw = err instanceof Error ? err.message : String(err);

  if (
    code === 'auth/popup-blocked' ||
    code === 'auth/cancelled-popup-request' ||
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/internal-error' ||
    code === 'auth/operation-not-supported-in-this-environment' ||
    code === 'auth/web-storage-unsupported'
  ) {
    return {
      isIframeOrPopup: true,
      message:
        lang === 'ur'
          ? `براؤزر پاپ اپ یا آئی فریم پابندی کی وجہ سے لاگ ان مکمل نہیں ہو سکا (${code || 'popup'})۔ نیچے دیے گئے بٹن سے "نئی ٹیب میں ایڈمن کھولیں" یا "ری ڈائریکٹ لاگ ان" استعمال کریں۔`
          : `Google sign-in popup was blocked or restricted by the embedded preview (${code || 'popup'}). Please use "Open Admin in New Tab" or "Sign in via Redirect" below.`,
    };
  }

  if (code === 'auth/unauthorized-domain') {
    return {
      isIframeOrPopup: true,
      message:
        lang === 'ur'
          ? `یہ ڈومین (${window.location.hostname}) فائر بیس Auth میں مجاز ڈومینز میں شامل نہیں ہے۔ براہِ کرم اسے Firebase Console -> Authentication -> Authorized Domains میں شامل کریں یا آفیشل ایپ لنک استعمال کریں۔`
          : `Domain "${window.location.hostname}" is not listed in Firebase Authorized Domains. Add it in Firebase Console -> Authentication -> Settings -> Authorized domains.`,
    };
  }

  return {
    isIframeOrPopup: false,
    message: raw || 'Sign-in failed.',
  };
}

export function AdminDashboard({
  lang,
  publicSettings,
  paymentAccounts,
  hasSeededCatalog,
  onRefreshStorefront,
}: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showFallbackHint, setShowFallbackHint] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [dataError, setDataError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const langRef = useRef(lang);
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const inIframe = typeof window !== 'undefined' && window.self !== window.top;

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const [ordList, prodList, catList] = await Promise.all([
        fetchAdminOrders(),
        fetchAdminProducts(),
        fetchAdminCategories(),
      ]);
      setOrders(ordList);
      setProducts(prodList);
      setCategories(catList);
      await onRefreshStorefront();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load dashboard records.');
    } finally {
      setLoadingData(false);
    }
  }, [onRefreshStorefront]);

  useEffect(() => {
    getRedirectResult(auth).catch((err) => {
      if (err) {
        const formatted = formatFirebaseAuthError(err, langRef.current);
        setAuthError(formatted.message);
        setShowFallbackHint(formatted.isIframeOrPopup);
      }
    });

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const ok = await checkIsAdminUser(
            nextUser.uid,
            nextUser.email,
            nextUser.emailVerified
          );
          setIsAdmin(ok);
        } catch (err) {
          setIsAdmin(false);
          setAuthError(err instanceof Error ? err.message : 'Failed to verify admin role.');
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  const handleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const formatted = formatFirebaseAuthError(err, lang);
      setAuthError(formatted.message);
      setShowFallbackHint(formatted.isIframeOrPopup);
    } finally {
      setSigningIn(false);
    }
  };

  const handleRedirectSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      const formatted = formatFirebaseAuthError(err, lang);
      setAuthError(formatted.message);
      setSigningIn(false);
    }
  };

  const handleSeedDemo = async () => {
    setSeeding(true);
    setDataError('');
    try {
      await seedDemoCatalogBatch();
      await loadAdminData();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to seed catalog.');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[#18351E]/65">
        {lang === 'ur' ? 'تصدیق کی جا رہی ہے...' : 'Checking authentication...'}
      </div>
    );
  }

  if (!user) {
    return (
      <section className="max-w-lg mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white border border-[#18351E]/12 rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#EAF5E5] text-[#075B20] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <h1
            className={`text-xl sm:text-2xl font-bold text-[#18351E] ${
              lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
            }`}
          >
            {lang === 'ur' ? 'ایڈمن پینل لاگ ان' : 'Admin Dashboard Sign-In'}
          </h1>

          <p className="text-sm text-[#18351E]/75 leading-relaxed">
            {lang === 'ur'
              ? 'مصنوعات، آرڈرز اور ادائیگیوں کے انتظام کے لیے اپنے مجاز گوگل ایڈمن اکاؤنٹ سے سائن ان کریں۔'
              : 'Sign in with your authorized administrator Google account to manage products, orders, and settings.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm text-start leading-relaxed"
            >
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="w-full min-h-11 py-2.5 px-4 rounded-xl bg-[#075B20] hover:bg-[#054418] disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
            >
              {signingIn
                ? '...'
                : lang === 'ur'
                ? 'گوگل کے ذریعے لاگ ان کریں'
                : 'Sign in with Google'}
            </button>

            {(inIframe || showFallbackHint) && (
              <div className="pt-3 border-t border-[#18351E]/10 space-y-2.5">
                <p className="text-xs text-[#18351E]/75 leading-[2.0] overflow-visible">
                  {lang === 'ur'
                    ? 'اگر پری ویو ونڈو (iframe) میں گوگل پاپ اپ بلاک ہو تو براہِ کرم ایڈمن پینل کو نئی براؤزر ٹیب میں کھول کر لاگ ان کریں:'
                    : 'Embedded previews often block Google Sign-In popups and third-party cookies. Open the Admin Panel in a full browser tab to sign in reliably:'}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <a
                    href="/?view=admin"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-10 py-2 px-4 rounded-xl border border-[#075B20] bg-[#EAF5E5]/60 text-[#075B20] hover:bg-[#EAF5E5] text-xs font-bold inline-flex items-center gap-1.5 leading-[1.9] overflow-visible"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {lang === 'ur' ? 'نئی ٹیب میں ایڈمن کھولیں' : 'Open Admin in New Tab'}
                    </span>
                  </a>

                  {!inIframe && (
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={handleRedirectSignIn}
                      className="min-h-10 py-2 px-4 rounded-xl border border-[#18351E]/20 text-[#18351E] hover:bg-[#FAFBF8] text-xs font-semibold cursor-pointer leading-[1.9] overflow-visible"
                    >
                      {lang === 'ur' ? 'ری ڈائریکٹ کے ذریعے لاگ ان' : 'Sign in via Redirect'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-red-800">
            {lang === 'ur' ? 'اجازت نہیں ہے' : 'Unauthorized Admin Account'}
          </h1>
          <p className="text-sm text-[#18351E]/75">
            {lang === 'ur'
              ? `آپ ${user.email} سے لاگ ان ہیں، جو ایڈمن لسٹ میں شامل نہیں ہے۔ براہِ کرم مجاز اکاؤنٹ (janahstudio.ai@gmail.com) سے سائن ان کریں۔`
              : `Signed in as ${user.email}. This account is not listed as an administrator.`}
          </p>
          <p className="text-xs text-[#18351E]/60 tabular-nums" dir="ltr">
            UID: {user.uid}
          </p>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="min-h-10 py-2 px-5 rounded-xl border border-[#18351E]/20 text-sm font-semibold cursor-pointer"
          >
            {lang === 'ur' ? 'لاگ آؤٹ کر کے دوسرا اکاؤنٹ چنیں' : 'Sign Out & Switch Account'}
          </button>
        </div>
      </section>
    );
  }

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.orderStatus === 'pending').length;
  const confirmedOrders = orders.filter((o) => o.orderStatus === 'confirmed').length;
  const completedOrders = orders.filter((o) => o.orderStatus === 'delivered').length;
  const totalSalesPkr = orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + o.totalPkr, 0);
  const lowStockProducts = products.filter(
    (p) => p.totalStock <= 15 || p.variants.some((v) => v.stock <= 5)
  );

  const tabs: { id: AdminTab; labelUr: string; labelEn: string }[] = [
    { id: 'overview', labelUr: 'جائزہ', labelEn: 'Overview' },
    { id: 'orders', labelUr: 'آرڈرز اور ادائیگی', labelEn: 'Orders & Payments' },
    { id: 'products', labelUr: 'مصنوعات', labelEn: 'Products' },
    { id: 'categories', labelUr: 'اقسام', labelEn: 'Categories' },
    { id: 'payments', labelUr: 'ادائیگی ترتیبات', labelEn: 'Payment Accounts' },
    { id: 'website', labelUr: 'ویب سائٹ و ڈیلیوری', labelEn: 'Website & Delivery' },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            className={`text-2xl font-bold text-[#18351E] ${
              lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
            }`}
          >
            {lang === 'ur' ? 'محمد ایگری بزنس — ایڈمن ڈیش بورڈ' : 'Muhammad Agri Business — Admin'}
          </h1>
          <p className="text-xs text-[#18351E]/65 mt-0.5" dir="ltr">
            {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!hasSeededCatalog && products.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDemo}
              className="min-h-10 py-2 px-4 rounded-xl bg-[#38A923] hover:bg-[#2f921d] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Database className="w-4 h-4 shrink-0" />
              <span>
                {seeding
                  ? '...'
                  : lang === 'ur'
                  ? 'ابتدائی ڈیمو کیٹلاگ شامل کریں'
                  : 'Seed Initial Demo Catalog'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={loadAdminData}
            className="min-h-10 py-2 px-3.5 rounded-xl border border-[#18351E]/15 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EAF5E5] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{lang === 'ur' ? 'تازہ کریں' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={() => signOut(auth)}
            className="min-h-10 py-2 px-4 rounded-xl border border-[#18351E]/15 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EAF5E5] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'ur' ? 'لاگ آؤٹ' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs (Flex-wrap instead of rigid height) */}
      <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[#18351E]/10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-10 py-2 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#075B20] text-white'
                : 'text-[#18351E]/75 hover:bg-[#EAF5E5]'
            }`}
          >
            {lang === 'ur' ? tab.labelUr : tab.labelEn}
          </button>
        ))}
      </div>

      {dataError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
        >
          {dataError}
        </div>
      )}

      {loadingData && (
        <p className="text-xs text-[#18351E]/60">
          {lang === 'ur' ? 'ڈیٹا لوڈ ہو رہا ہے...' : 'Refreshing Firestore data...'}
        </p>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#18351E]/10 rounded-xl p-5">
              <p className="text-xs text-[#18351E]/65">
                {lang === 'ur' ? 'کل آرڈرز' : 'Total Orders'}
              </p>
              <p className="text-2xl font-bold text-[#18351E] tabular-nums mt-1">{totalOrders}</p>
            </div>
            <div className="bg-white border border-[#18351E]/10 rounded-xl p-5">
              <p className="text-xs text-[#18351E]/65">
                {lang === 'ur' ? 'زیر التواء آرڈرز' : 'Pending Orders'}
              </p>
              <p className="text-2xl font-bold text-[#8B542C] tabular-nums mt-1">
                {pendingOrders}
              </p>
            </div>
            <div className="bg-white border border-[#18351E]/10 rounded-xl p-5">
              <p className="text-xs text-[#18351E]/65">
                {lang === 'ur' ? 'تصدیق شدہ / مکمل' : 'Confirmed / Delivered'}
              </p>
              <p className="text-2xl font-bold text-[#075B20] tabular-nums mt-1">
                {confirmedOrders} / {completedOrders}
              </p>
            </div>
            <div className="bg-white border border-[#18351E]/10 rounded-xl p-5">
              <p className="text-xs text-[#18351E]/65">
                {lang === 'ur' ? 'کل فروخت' : 'Total Sales'}
              </p>
              <p className="text-2xl font-bold text-[#075B20] tabular-nums mt-1">
                {totalSalesPkr.toLocaleString()} PKR
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-[#18351E]/10 rounded-xl p-5 space-y-2">
              <h2 className="text-sm font-bold text-[#18351E]">
                {lang === 'ur' ? 'کل مصنوعات' : 'Catalog Inventory'}
              </h2>
              <p className="text-2xl font-bold text-[#075B20] tabular-nums">{products.length}</p>
              <p className="text-xs text-[#18351E]/65">
                {categories.length} {lang === 'ur' ? 'اقسام' : 'categories'}
              </p>
            </div>

            <div className="bg-white border border-[#18351E]/10 rounded-xl p-5 space-y-2">
              <h2 className="text-sm font-bold text-[#8B542C]">
                {lang === 'ur' ? 'کم اسٹاک مصنوعات' : 'Low Stock Products'} ({lowStockProducts.length})
              </h2>
              {lowStockProducts.length === 0 ? (
                <p className="text-xs text-[#18351E]/65">
                  {lang === 'ur' ? 'اسٹاک کی صورتحال بہتر ہے۔' : 'All stocked items are healthy.'}
                </p>
              ) : (
                <ul className="space-y-1 text-xs">
                  {lowStockProducts.slice(0, 5).map((p) => (
                    <li key={p.id} className="flex justify-between gap-2">
                      <span>{lang === 'ur' ? p.nameUr : p.nameEn}</span>
                      <span className="font-bold tabular-nums text-[#8B542C] shrink-0">
                        {p.totalStock} left
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <AdminOrdersTab lang={lang} orders={orders} onRefresh={loadAdminData} />
      )}

      {(activeTab === 'products' || activeTab === 'categories') && (
        <AdminCatalogTab
          lang={lang}
          mode={activeTab}
          categories={categories}
          products={products}
          onRefresh={loadAdminData}
        />
      )}

      {(activeTab === 'payments' || activeTab === 'website') && (
        <AdminSettingsTab
          lang={lang}
          mode={activeTab}
          publicSettings={publicSettings}
          paymentAccounts={paymentAccounts}
          onRefresh={loadAdminData}
        />
      )}
    </section>
  );
}
