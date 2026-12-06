import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { Database, LogOut, ShieldCheck } from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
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
    } finally {
      setLoadingData(false);
    }
  }, [onRefreshStorefront]);

  useEffect(() => {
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
        } catch {
          setIsAdmin(false);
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
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  const handleSeedDemo = async () => {
    setSeeding(true);
    try {
      await seedDemoCatalogBatch();
      await loadAdminData();
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[#18351E]/65">
        ...
      </div>
    );
  }

  if (!user) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-[#18351E]/12 rounded-2xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#EAF5E5] text-[#075B20] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#18351E]">
            {lang === 'ur' ? 'ایڈمن پینل لاگ ان' : 'Admin Dashboard Sign-In'}
          </h1>
          <p className="text-sm text-[#18351E]/75 leading-relaxed">
            {lang === 'ur'
              ? 'مصنوعات، آرڈرز اور ادائیگیوں کے انتظام کے لیے اپنے مجاز گوگل ایڈمن اکاؤنٹ سے سائن ان کریں۔'
              : 'Sign in with your authorized administrator Google account to manage products, orders, and settings.'}
          </p>
          {authError && <p className="text-xs text-red-700">{authError}</p>}
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full h-11 rounded-lg bg-[#075B20] hover:bg-[#054418] text-white font-bold text-sm cursor-pointer"
          >
            {lang === 'ur' ? 'گوگل کے ذریعے لاگ ان کریں' : 'Sign in with Google'}
          </button>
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
            Signed in as <strong>{user.email}</strong> (UID: <code className="text-xs">{user.uid}</code>).
            This account is not listed as an administrator.
          </p>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="h-10 px-5 rounded-lg border border-[#18351E]/20 text-sm font-semibold cursor-pointer"
          >
            {lang === 'ur' ? 'لاگ آؤٹ' : 'Sign Out'}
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
          <h1 className="text-2xl font-bold text-[#18351E]">
            {lang === 'ur' ? 'محمد ایگری بزنس — ایڈمن ڈیش بورڈ' : 'Muhammad Agri Business — Admin'}
          </h1>
          <p className="text-xs text-[#18351E]/65 mt-0.5">{user.email}</p>
        </div>

        <div className="flex items-center gap-2">
          {!hasSeededCatalog && products.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDemo}
              className="h-10 px-4 rounded-lg bg-[#38A923] hover:bg-[#2f921d] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Database className="w-4 h-4" />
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
            onClick={() => signOut(auth)}
            className="h-10 px-4 rounded-lg border border-[#18351E]/15 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EAF5E5] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'ur' ? 'لاگ آؤٹ' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#18351E]/10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`h-10 px-4 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#075B20] text-white'
                : 'text-[#18351E]/75 hover:bg-[#EAF5E5]'
            }`}
          >
            {lang === 'ur' ? tab.labelUr : tab.labelEn}
          </button>
        ))}
      </div>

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
                <p className="text-xs text-[#18351E]/65">All stocked items are healthy.</p>
              ) : (
                <ul className="space-y-1 text-xs">
                  {lowStockProducts.slice(0, 5).map((p) => (
                    <li key={p.id} className="flex justify-between">
                      <span className="truncate">{lang === 'ur' ? p.nameUr : p.nameEn}</span>
                      <span className="font-bold tabular-nums text-[#8B542C]">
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
