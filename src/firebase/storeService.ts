import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  DEFAULT_PAYMENT_ACCOUNTS,
  DEFAULT_PUBLIC_SETTINGS,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
} from '../data/defaultData';
import type {
  Category,
  Order,
  OrderItem,
  OrderReceipt,
  OrderStatus,
  OrderTracking,
  PaymentAccountsSettings,
  PaymentMethod,
  PaymentStatus,
  Product,
  PublicStoreSettings,
} from '../types';
import { db, handleFirestoreError, OperationType } from './config';

function sanitizeString(value: string, maxLen: number): string {
  return String(value || '')
    .trim()
    .slice(0, maxLen);
}

export function generateOrderId(): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `ord_${Date.now()}_${random}`;
}

export function generateTrackingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'MAB-';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function checkIsAdminUser(
  uid: string,
  email: string | null,
  emailVerified: boolean
): Promise<boolean> {
  if (!emailVerified) return false;
  if ((email || '').toLowerCase() === 'janahstudio.ai@gmail.com') return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `admins/${uid}`);
  }
}

export async function fetchStorefrontData(): Promise<{
  categories: Category[];
  products: Product[];
  publicSettings: PublicStoreSettings;
  paymentAccounts: PaymentAccountsSettings;
  hasSeededCatalog: boolean;
}> {
  let categories: Category[] = [];
  let products: Product[] = [];
  let publicSettings: PublicStoreSettings = DEFAULT_PUBLIC_SETTINGS;
  let paymentAccounts: PaymentAccountsSettings = DEFAULT_PAYMENT_ACCOUNTS;
  let hasSeededCatalog = false;

  try {
    const catSnap = await getDocs(
      query(collection(db, 'categories'), where('isActive', '==', true), limit(40))
    );
    categories = catSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }

  try {
    const prodSnap = await getDocs(
      query(collection(db, 'products'), where('isActive', '==', true), limit(100))
    );
    products = prodSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }

  try {
    const pubSnap = await getDoc(doc(db, 'settings', 'public'));
    if (pubSnap.exists()) {
      const saved = pubSnap.data() as PublicStoreSettings;
      publicSettings = {
        ...DEFAULT_PUBLIC_SETTINGS,
        ...saved,
        logoUrl:
          !saved.logoUrl || saved.logoUrl.includes('brand_agri_emblem')
            ? DEFAULT_PUBLIC_SETTINGS.logoUrl
            : saved.logoUrl,
        phone:
          !saved.phone || saved.phone.includes('0300-0000000')
            ? DEFAULT_PUBLIC_SETTINGS.phone
            : saved.phone,
        whatsapp:
          !saved.whatsapp || saved.whatsapp === '923000000000'
            ? DEFAULT_PUBLIC_SETTINGS.whatsapp
            : saved.whatsapp,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/public');
  }

  try {
    const paySnap = await getDoc(doc(db, 'settings', 'paymentAccounts'));
    if (paySnap.exists()) {
      paymentAccounts = {
        ...DEFAULT_PAYMENT_ACCOUNTS,
        ...(paySnap.data() as PaymentAccountsSettings),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/paymentAccounts');
  }

  hasSeededCatalog = categories.length > 0 || products.length > 0;

  return {
    categories: categories.length > 0 ? categories : DEMO_CATEGORIES,
    products: products.length > 0 ? products : DEMO_PRODUCTS,
    publicSettings,
    paymentAccounts,
    hasSeededCatalog,
  };
}

export interface SubmitOrderInput {
  customerName: string;
  mobile: string;
  whatsapp: string;
  province: string;
  city: string;
  address: string;
  notes: string;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  receiptDataUrl?: string;
  receiptFileName?: string;
  items: OrderItem[];
  subtotalPkr: number;
  deliveryChargePkr: number;
  totalPkr: number;
}

export async function submitOrderBatch(input: SubmitOrderInput): Promise<{
  orderId: string;
  trackingCode: string;
  paymentStatus: PaymentStatus;
}> {
  const orderId = generateOrderId();
  const trackingCode = generateTrackingCode();
  const paymentStatus: PaymentStatus =
    input.paymentMethod === 'cod' ? 'unpaid' : 'awaiting_verification';
  const hasReceipt = Boolean(input.receiptDataUrl && input.receiptDataUrl.length >= 10);

  const sanitizedItems = input.items.slice(0, 25).map((item) => ({
    productId: sanitizeString(item.productId, 128),
    nameUr: sanitizeString(item.nameUr, 140),
    nameEn: sanitizeString(item.nameEn, 140),
    variantLabelUr: sanitizeString(item.variantLabelUr, 60),
    variantLabelEn: sanitizeString(item.variantLabelEn, 60),
    pricePkr: Math.max(0, Number(item.pricePkr) || 0),
    quantity: Math.max(1, Math.min(500, Math.round(Number(item.quantity) || 1))),
    lineTotalPkr: Math.max(0, Number(item.lineTotalPkr) || 0),
  }));

  const itemCount = sanitizedItems.reduce((sum, item) => sum + item.quantity, 0);

  const orderPayload = {
    trackingCode,
    customerName: sanitizeString(input.customerName, 120),
    mobile: sanitizeString(input.mobile, 24),
    whatsapp: sanitizeString(input.whatsapp, 24),
    province: sanitizeString(input.province, 64),
    city: sanitizeString(input.city, 80),
    address: sanitizeString(input.address, 360),
    notes: sanitizeString(input.notes, 500),
    paymentMethod: input.paymentMethod,
    transactionRef: sanitizeString(input.transactionRef, 120),
    hasReceipt,
    items: sanitizedItems,
    subtotalPkr: Math.max(0, Number(input.subtotalPkr) || 0),
    deliveryChargePkr: Math.max(0, Number(input.deliveryChargePkr) || 0),
    totalPkr: Math.max(0, Number(input.totalPkr) || 0),
    paymentStatus,
    orderStatus: 'pending' as OrderStatus,
    courierNoteUr: '',
    courierNoteEn: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const trackingPayload = {
    trackingCode,
    orderId,
    province: sanitizeString(input.province, 64),
    city: sanitizeString(input.city, 80),
    itemCount: Math.max(1, Math.min(500, itemCount)),
    totalPkr: Math.max(0, Number(input.totalPkr) || 0),
    paymentMethod: input.paymentMethod,
    paymentStatus,
    orderStatus: 'pending' as OrderStatus,
    courierNoteUr: '',
    courierNoteEn: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', orderId), orderPayload);
    batch.set(doc(db, 'orderTracking', trackingCode), trackingPayload);

    if (hasReceipt && input.receiptDataUrl) {
      batch.set(doc(db, 'orderReceipts', orderId), {
        orderId,
        receiptDataUrl: sanitizeString(input.receiptDataUrl, 450000),
        fileName: sanitizeString(input.receiptFileName || 'receipt.jpg', 120),
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return { orderId, trackingCode, paymentStatus };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
  }
}

export function subscribeToOrderTracking(
  trackingCode: string,
  onData: (tracking: OrderTracking | null) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const cleanCode = trackingCode.trim().toUpperCase();
  if (!/^MAB-[A-Z0-9]{6,10}$/.test(cleanCode)) {
    onData(null);
    return () => {};
  }
  const ref = doc(db, 'orderTracking', cleanCode);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      onData(snapshot.data() as OrderTracking);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, `orderTracking/${cleanCode}`);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

// --- Admin Operations ---

export async function seedDemoCatalogBatch(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const cat of DEMO_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        slug: cat.slug,
        nameUr: cat.nameUr,
        nameEn: cat.nameEn,
        descriptionUr: cat.descriptionUr,
        descriptionEn: cat.descriptionEn,
        sortOrder: cat.sortOrder,
        isActive: cat.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const prod of DEMO_PRODUCTS) {
      batch.set(doc(db, 'products', prod.id), {
        categoryId: prod.categoryId,
        categorySlug: prod.categorySlug,
        nameUr: prod.nameUr,
        nameEn: prod.nameEn,
        descriptionUr: prod.descriptionUr,
        descriptionEn: prod.descriptionEn,
        originUr: prod.originUr,
        originEn: prod.originEn,
        images: prod.images,
        variants: prod.variants,
        basePricePkr: prod.basePricePkr,
        totalStock: prod.totalStock,
        isFeatured: prod.isFeatured,
        isDemo: prod.isDemo,
        isActive: prod.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'settings', 'public'), {
      ...DEFAULT_PUBLIC_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'settings', 'paymentAccounts'), {
      ...DEFAULT_PAYMENT_ACCOUNTS,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedDemoCatalogBatch');
  }
}

export async function fetchAdminCategories(): Promise<Category[]> {
  try {
    const snap = await getDocs(query(collection(db, 'categories'), limit(60)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function fetchAdminProducts(): Promise<Product[]> {
  try {
    const snap = await getDocs(query(collection(db, 'products'), limit(150)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

function getTimestampMs(val: unknown): number {
  if (!val || typeof val !== 'object') return 0;
  const obj = val as { toMillis?: () => number; seconds?: number };
  if (typeof obj.toMillis === 'function') return obj.toMillis();
  if (typeof obj.seconds === 'number') return obj.seconds * 1000;
  return 0;
}

export async function fetchAdminOrders(): Promise<Order[]> {
  try {
    const snap = await getDocs(query(collection(db, 'orders'), limit(100)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
      .sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchOrderReceiptAdmin(orderId: string): Promise<OrderReceipt | null> {
  try {
    const snap = await getDoc(doc(db, 'orderReceipts', orderId));
    return snap.exists() ? (snap.data() as OrderReceipt) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `orderReceipts/${orderId}`);
  }
}

export async function saveCategoryAdmin(
  cat: Omit<Category, 'createdAt' | 'updatedAt'> & { createdAt?: unknown },
  isNew: boolean
): Promise<void> {
  const id = cat.id.replace(/[^a-zA-Z0-9_\-]/g, '-');
  try {
    const ref = doc(db, 'categories', id);
    const payload = {
      slug: sanitizeString(cat.slug, 64).toLowerCase().replace(/[^a-z0-9\-]/g, '-'),
      nameUr: sanitizeString(cat.nameUr, 80),
      nameEn: sanitizeString(cat.nameEn, 80),
      descriptionUr: sanitizeString(cat.descriptionUr, 300),
      descriptionEn: sanitizeString(cat.descriptionEn, 300),
      sortOrder: Math.max(0, Math.min(10000, Number(cat.sortOrder) || 1)),
      isActive: Boolean(cat.isActive),
      createdAt: isNew ? serverTimestamp() : cat.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `categories/${id}`);
  }
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

export async function saveProductAdmin(
  prod: Omit<Product, 'createdAt' | 'updatedAt'> & { createdAt?: unknown },
  isNew: boolean
): Promise<void> {
  const id = prod.id.replace(/[^a-zA-Z0-9_\-]/g, '-');
  const variants = prod.variants.slice(0, 8).map((v) => ({
    labelUr: sanitizeString(v.labelUr, 60),
    labelEn: sanitizeString(v.labelEn, 60),
    weightGrams: Math.max(1, Number(v.weightGrams) || 250),
    pricePkr: Math.max(0, Number(v.pricePkr) || 0),
    stock: Math.max(0, Number(v.stock) || 0),
  }));
  const basePricePkr = variants.reduce((min, v) => Math.min(min, v.pricePkr), variants[0]?.pricePkr ?? 0);
  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);

  try {
    const ref = doc(db, 'products', id);
    await setDoc(ref, {
      categoryId: sanitizeString(prod.categoryId, 128),
      categorySlug: sanitizeString(prod.categorySlug, 64),
      nameUr: sanitizeString(prod.nameUr, 140),
      nameEn: sanitizeString(prod.nameEn, 140),
      descriptionUr: sanitizeString(prod.descriptionUr, 1500),
      descriptionEn: sanitizeString(prod.descriptionEn, 1500),
      originUr: sanitizeString(prod.originUr, 120),
      originEn: sanitizeString(prod.originEn, 120),
      images: prod.images.slice(0, 8).map((img) => sanitizeString(img, 350000)),
      variants,
      basePricePkr,
      totalStock,
      isFeatured: Boolean(prod.isFeatured),
      isDemo: Boolean(prod.isDemo),
      isActive: Boolean(prod.isActive),
      createdAt: isNew ? serverTimestamp() : prod.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `products/${id}`);
  }
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function savePublicSettingsAdmin(settings: PublicStoreSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'public'), {
      brandNameUr: sanitizeString(settings.brandNameUr, 120),
      brandNameEn: sanitizeString(settings.brandNameEn, 120),
      logoUrl: sanitizeString(settings.logoUrl, 350000),
      phone: sanitizeString(settings.phone, 40),
      whatsapp: sanitizeString(settings.whatsapp, 40),
      email: sanitizeString(settings.email, 120),
      facebookUrl: sanitizeString(settings.facebookUrl, 240),
      instagramUrl: sanitizeString(settings.instagramUrl, 240),
      deliveryChargesPkr: Math.max(0, Number(settings.deliveryChargesPkr) || 0),
      freeDeliveryThresholdPkr: Math.max(0, Number(settings.freeDeliveryThresholdPkr) || 0),
      estimatedDeliveryNoteUr: sanitizeString(settings.estimatedDeliveryNoteUr, 180),
      estimatedDeliveryNoteEn: sanitizeString(settings.estimatedDeliveryNoteEn, 180),
      activeProvinces: settings.activeProvinces.slice(0, 12),
      heroHeadlineUr: sanitizeString(settings.heroHeadlineUr, 160),
      heroHeadlineEn: sanitizeString(settings.heroHeadlineEn, 160),
      heroSubtitleUr: sanitizeString(settings.heroSubtitleUr, 320),
      heroSubtitleEn: sanitizeString(settings.heroSubtitleEn, 320),
      heroImageUrl: sanitizeString(settings.heroImageUrl, 350000),
      topBarNoticeUr: sanitizeString(settings.topBarNoticeUr, 200),
      topBarNoticeEn: sanitizeString(settings.topBarNoticeEn, 200),
      aboutStoryUr: sanitizeString(settings.aboutStoryUr, 1500),
      aboutStoryEn: sanitizeString(settings.aboutStoryEn, 1500),
      defaultLanguage: settings.defaultLanguage === 'en' ? 'en' : 'ur',
      isDemoNoticeActive: Boolean(settings.isDemoNoticeActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'settings/public');
  }
}

export async function savePaymentAccountsAdmin(accounts: PaymentAccountsSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'paymentAccounts'), {
      codEnabled: Boolean(accounts.codEnabled),
      bankEnabled: Boolean(accounts.bankEnabled),
      bankName: sanitizeString(accounts.bankName, 120),
      bankAccountTitle: sanitizeString(accounts.bankAccountTitle, 120),
      bankAccountNumber: sanitizeString(accounts.bankAccountNumber, 64),
      bankIban: sanitizeString(accounts.bankIban, 64),
      easypaisaEnabled: Boolean(accounts.easypaisaEnabled),
      easypaisaTitle: sanitizeString(accounts.easypaisaTitle, 120),
      easypaisaNumber: sanitizeString(accounts.easypaisaNumber, 40),
      jazzcashEnabled: Boolean(accounts.jazzcashEnabled),
      jazzcashTitle: sanitizeString(accounts.jazzcashTitle, 120),
      jazzcashNumber: sanitizeString(accounts.jazzcashNumber, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'settings/paymentAccounts');
  }
}

export async function updateOrderAdmin(
  order: Order,
  updates: {
    orderStatus: OrderStatus;
    paymentStatus: PaymentStatus;
    courierNoteUr: string;
    courierNoteEn: string;
  }
): Promise<void> {
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', order.id), {
      trackingCode: order.trackingCode,
      customerName: order.customerName,
      mobile: order.mobile,
      whatsapp: order.whatsapp,
      province: order.province,
      city: order.city,
      address: order.address,
      notes: order.notes,
      paymentMethod: order.paymentMethod,
      transactionRef: order.transactionRef,
      hasReceipt: order.hasReceipt,
      items: order.items,
      subtotalPkr: order.subtotalPkr,
      deliveryChargePkr: order.deliveryChargePkr,
      totalPkr: order.totalPkr,
      paymentStatus: updates.paymentStatus,
      orderStatus: updates.orderStatus,
      courierNoteUr: sanitizeString(updates.courierNoteUr, 240),
      courierNoteEn: sanitizeString(updates.courierNoteEn, 240),
      createdAt: order.createdAt,
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'orderTracking', order.trackingCode), {
      trackingCode: order.trackingCode,
      orderId: order.id,
      province: order.province,
      city: order.city,
      itemCount: Math.max(1, itemCount),
      totalPkr: order.totalPkr,
      paymentMethod: order.paymentMethod,
      paymentStatus: updates.paymentStatus,
      orderStatus: updates.orderStatus,
      courierNoteUr: sanitizeString(updates.courierNoteUr, 240),
      courierNoteEn: sanitizeString(updates.courierNoteEn, 240),
      createdAt: order.createdAt,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
  }
}

export async function deleteOrderAdmin(orderId: string, trackingCode: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'orders', orderId));
    batch.delete(doc(db, 'orderTracking', trackingCode));
    batch.delete(doc(db, 'orderReceipts', orderId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
  }
}
