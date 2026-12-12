import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  inMemoryPersistence,
  onAuthStateChanged,
  RecaptchaVerifier,
  setPersistence,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

// ============================================================================
// Constants & Studio Garment Assets
// ============================================================================
const OWNER_ADMIN_EMAIL = 'vaibhavvedmutha@gmail.com';
const LOCKED_ADMIN_MOBILE = {
  local10: '8722260556',
  digits: '918722260556',
  e164: '+918722260556',
};
const DEFAULT_CONTACT_PHONE = '9448937166';

const STUDIO_IMAGES = [
  { label: 'Quilted Bomber', url: './images/product_bomber_jacket_1795887459674.jpg' },
  { label: 'Wool Cardigan', url: './images/product_wool_cardigan_1795887487476.jpg' },
  { label: 'Alpine Puffer', url: './images/product_puffer_jacket_1795887461062.jpg' },
  { label: 'Merino Pullover', url: './images/product_vneck_sweater_1795887460932.jpg' },
  { label: 'Sherpa Hoodie', url: './images/product_knit_hoodie_1795887463314.jpg' },
];

const STARTER_CATEGORIES = [
  {
    id: 'cat_jackets',
    name: 'Jackets',
    slug: 'jackets',
    description: 'Quilted bombers, insulated puffers, and windproof outerwear lots.',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'cat_cardigans',
    name: 'Cardigans',
    slug: 'cardigans',
    description: 'Cable-knit, fine-gauge wool, and button-down winter cardigans.',
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'cat_sweaters',
    name: 'Sweaters',
    slug: 'sweaters',
    description: 'Merino and blended wool pullovers in full size runs.',
    sortOrder: 3,
    isActive: true,
  },
  {
    id: 'cat_hoodies',
    name: 'Hoodies & Fleece',
    slug: 'hoodies-fleece',
    description: 'Heavyweight 380 GSM brushed fleece zip-ups and winter hoodies.',
    sortOrder: 4,
    isActive: true,
  },
  {
    id: 'cat_accessories',
    name: 'Winter Accessories',
    slug: 'winter-accessories',
    description: 'Knitted caps, mufflers, and thermal gloves packed by the dozen.',
    sortOrder: 5,
    isActive: true,
  },
];

const STARTER_PRODUCTS = [
  {
    id: 'prod_hti_jkt_01',
    sku: 'HTI-JKT-104',
    name: 'Diamond Quilted Bomber Jacket',
    categoryId: 'cat_jackets',
    categoryName: 'Jackets',
    description:
      'Structured diamond-quilted matte shell with thermal polyfill lining, brushed rib collar, and heavy-gauge antique brass zipper.',
    fabric: 'Matte Poly-Twill · 220 GSM Fill',
    sizeRange: 'M, L, XL, XXL (Assorted Set)',
    colors: ['Deep Navy', 'Charcoal', 'Espresso'],
    wholesalePrice: 840,
    mrp: 1899,
    packSize: 6,
    minOrderQty: 6,
    stockQty: 144,
    qtyOptions: [6, 12, 24, 48],
    showStockQty: true,
    isVisible: true,
    imageUrl: './images/product_bomber_jacket_1795887459674.jpg',
  },
  {
    id: 'prod_hti_crd_01',
    sku: 'HTI-CRD-208',
    name: 'Heritage Cable-Knit Wool Cardigan',
    categoryId: 'cat_cardigans',
    categoryName: 'Cardigans',
    description:
      'Classic collared full-sleeve cable-knit wool blend cardigan with horn-finish buttons and reinforced ribbed placket.',
    fabric: '70% Pure Wool / 30% Acrylic · 7GG',
    sizeRange: 'M, L, XL, XXL (Assorted Set)',
    colors: ['Charcoal', 'Oatmeal', 'Dark Navy'],
    wholesalePrice: 690,
    mrp: 1599,
    packSize: 6,
    minOrderQty: 6,
    stockQty: 120,
    qtyOptions: [6, 12, 24, 36, 60],
    showStockQty: true,
    isVisible: true,
    imageUrl: './images/product_wool_cardigan_1795887487476.jpg',
  },
  {
    id: 'prod_hti_jkt_02',
    sku: 'HTI-JKT-119',
    name: 'Alpine Insulated Stand-Collar Puffer',
    categoryId: 'cat_jackets',
    categoryName: 'Jackets',
    description:
      'Heavy-winter baffled puffer jacket with storm stand collar, fleece-lined side pockets, and adjustable cuff tabs.',
    fabric: 'Water-Repellent Nylon · 300 GSM Fill',
    sizeRange: 'L, XL, XXL (Assorted Set)',
    colors: ['Olive Moss', 'Jet Black', 'Slate'],
    wholesalePrice: 1120,
    mrp: 2599,
    packSize: 6,
    minOrderQty: 6,
    stockQty: 72,
    qtyOptions: [6, 12, 24, 48],
    showStockQty: true,
    isVisible: true,
    imageUrl: './images/product_puffer_jacket_1795887461062.jpg',
  },
  {
    id: 'prod_hti_swt_01',
    sku: 'HTI-SWT-305',
    name: 'Fine-Gauge Merino Crew Pullover',
    categoryId: 'cat_sweaters',
    categoryName: 'Sweaters',
    description:
      'Soft anti-pill fine-gauge knitted pullover engineered for layering and daily retail volume sales.',
    fabric: 'Merino Wool Blend · 12GG Fine Knit',
    sizeRange: 'S, M, L, XL, XXL',
    colors: ['Burgundy', 'Forest Green', 'Midnight Navy'],
    wholesalePrice: 540,
    mrp: 1299,
    packSize: 12,
    minOrderQty: 12,
    stockQty: 240,
    qtyOptions: [12, 24, 48, 96],
    showStockQty: true,
    isVisible: true,
    imageUrl: './images/product_vneck_sweater_1795887460932.jpg',
  },
  {
    id: 'prod_hti_hdy_01',
    sku: 'HTI-HDY-412',
    name: 'Sherpa-Lined Heavyweight Zip Hoodie',
    categoryId: 'cat_hoodies',
    categoryName: 'Hoodies & Fleece',
    description:
      'Thick 380 GSM brushed cotton fleece exterior paired with plush sherpa hood lining and heavy metal front zip.',
    fabric: '380 GSM Cotton Fleece + Sherpa Lining',
    sizeRange: 'M, L, XL, XXL',
    colors: ['Slate Heather', 'Black', 'Stone Gray'],
    wholesalePrice: 760,
    mrp: 1799,
    packSize: 6,
    minOrderQty: 6,
    stockQty: 18,
    qtyOptions: [6, 12, 18, 24],
    showStockQty: true,
    isVisible: true,
    imageUrl: './images/product_knit_hoodie_1795887463314.jpg',
  },
  {
    id: 'prod_hti_crd_02',
    sku: 'HTI-CRD-214',
    name: 'Ribbed Merino Executive Cardigan',
    categoryId: 'cat_cardigans',
    categoryName: 'Cardigans',
    description:
      'Clean flat-knit winter cardigan with dual welt pockets and anti-pilling wash finish for retail chains.',
    fabric: 'Combed Wool Blend · 9GG Knit',
    sizeRange: 'M, L, XL, XXL',
    colors: ['Graphite', 'Camel', 'Navy'],
    wholesalePrice: 640,
    mrp: 1499,
    packSize: 6,
    minOrderQty: 6,
    stockQty: 96,
    qtyOptions: [6, 12, 24, 48],
    showStockQty: true,
    isVisible: true,
    imageUrl: './images/product_wool_cardigan_1795887487476.jpg',
  },
];

const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

// ============================================================================
// Firebase Instances & Listener Registry
// ============================================================================
let firebaseApp = null;
let auth = null;
let db = null;
let activeListeners = [];
let recaptchaVerifier = null;
let pendingConfirmationResult = null;

function clearListeners() {
  for (const unsub of activeListeners) {
    try {
      unsub();
    } catch {
      // Ignore
    }
  }
  activeListeners = [];
}

function resetRecaptcha() {
  if (recaptchaVerifier) {
    try {
      recaptchaVerifier.clear();
    } catch {
      // Ignore
    }
    recaptchaVerifier = null;
  }
  const container = document.getElementById('recaptcha-container');
  if (container) container.innerHTML = '';
}

function getRecaptchaVerifier() {
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
      callback: () => {},
      'expired-callback': () => {
        resetRecaptcha();
      },
    });
  }
  return recaptchaVerifier;
}

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid ?? null,
      email: auth?.currentUser?.email ?? null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
      phoneNumber: auth?.currentUser?.phoneNumber ?? null,
      isAnonymous: auth?.currentUser?.isAnonymous ?? null,
      tenantId: auth?.currentUser?.tenantId ?? null,
      providerInfo:
        auth?.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
          phoneNumber: p.phoneNumber,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      showToast('Offline or unreachable Firebase database. Check network connection.', 'error');
    }
  }
}

// ============================================================================
// Application State (Customers NEVER persisted across reloads -> OTP each time!)
// ============================================================================
const state = {
  booted: false,
  bootError: '',
  authReady: false,
  firebaseUser: null,

  // Gate & Per-Login OTP Flow
  gateTab: 'customer', // 'customer' | 'admin'
  adminLoginMethod: 'otp', // 'otp' | 'google_pin'
  gateError: '',
  gateInfo: '',
  gateBusy: false,

  // Pending OTP state (strictly in-memory for this login)
  otpStep: 'idle', // 'idle' | 'customer_sent' | 'admin_sent'
  otpTargetNorm: null, // { digits, e164, local10 }
  otpPhoneHash: '',

  adminPinConfig: null,
  adminPinChecked: false,

  // Strictly in-memory session (forces fresh OTP each time customer logs in)
  session: null, // { role: 'customer'|'admin', mobile, digits, e164, phoneHash, operatorName }

  // Active Mode & Views
  portalMode: 'viewer', // 'viewer' | 'admin'
  viewerView: 'catalog', // 'catalog' | 'orders'
  adminTab: 'inventory', // 'inventory' | 'categories' | 'orders' | 'buyers' | 'blacklist' | 'access' | 'settings'
  mobileSidebarOpen: false,

  // Storefront Settings
  settings: {
    shopName: 'HIRA TRADING INC',
    tagline: 'Wholesale Knitwear & Winter Apparel',
    currencySymbol: '₹',
    dispatchNote: '',
    contactPhone: DEFAULT_CONTACT_PHONE,
    location: '',
    requirePasscode: false,
    passcodeHash: 'none',
  },

  // Live Firestore Data
  categories: [],
  products: [],
  allowedBuyers: [],
  blacklistedNumbers: [],
  adminAccessPeople: [],
  adminLoginLogs: [],
  orders: [],
  orderItemsMap: {},

  // Viewer Catalog Filters
  selectedCategoryId: 'all',
  viewerSearch: '',
  cardQtyChoice: {},

  // Admin Filters
  adminProductSearch: '',
  adminProductCategory: 'all',
  adminOrderStatusFilter: 'all',

  // Wholesale Order Sheet (Cart) & Database-Synced Dispatch Profile
  drawerOpen: false,
  cart: [], // [{ productId, quantity }]
  dispatchForm: {
    firmName: '',
    buyerName: '',
    phone: '',
    city: '',
    gstNumber: '',
    notes: '',
  },
};

// ============================================================================
// Utilities (Escaping, Formatting, Crypto, Images, CSV)
// ============================================================================
function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeImageUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().slice(0, 150000);
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/images/')) {
    return `./images/${trimmed.slice('/src/assets/images/'.length)}`;
  }
  if (
    trimmed.startsWith('./images/') ||
    trimmed.startsWith('images/') ||
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('https://') ||
    /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

function normalizePhone(raw) {
  if (typeof raw !== 'string') return null;
  let cleaned = raw.replace(/\D/g, '');
  if (cleaned.length === 11 && cleaned.startsWith('0')) {
    cleaned = cleaned.slice(1);
  }
  if (cleaned.length === 10) {
    const digits = `91${cleaned}`;
    return { digits, e164: `+${digits}`, local10: cleaned };
  }
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return { digits: cleaned, e164: `+${cleaned}`, local10: cleaned.slice(2) };
  }
  if (cleaned.length >= 10 && cleaned.length <= 15) {
    return { digits: cleaned, e164: `+${cleaned}`, local10: cleaned.slice(-10) };
  }
  return null;
}

function slugify(value) {
  const cleaned = String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (cleaned || 'category').slice(0, 80);
}

function generateId(prefix) {
  const rand = new Uint8Array(5);
  crypto.getRandomValues(rand);
  const hex = Array.from(rand, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${Date.now().toString(36)}_${hex}`;
}

function bytesToHex(buf) {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(digest);
}

async function derivePinHash(pin, saltHex, iterations = 100000) {
  const keyMat = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations,
      hash: 'SHA-256',
    },
    keyMat,
    256
  );
  return bytesToHex(bits);
}

function generateSaltHex(len = 16) {
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function formatMoney(amount) {
  const sym = state.settings.currencySymbol || '₹';
  const num = Number(amount) || 0;
  return `${sym}${num.toLocaleString('en-IN')}`;
}

function formatDateTime(ts) {
  if (!ts) return '—';
  const date = typeof ts?.toDate === 'function' ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function sanitizeSettings(raw) {
  const s = { ...state.settings, ...(raw || {}) };
  s.shopName = (s.shopName || 'HIRA TRADING INC').trim() || 'HIRA TRADING INC';
  if (s.contactPhone === '948937166' || !s.contactPhone) {
    s.contactPhone = DEFAULT_CONTACT_PHONE;
  }
  if (typeof s.location === 'string' && s.location.trim().toLowerCase() === 'bangalore') {
    s.location = '';
  }
  return s;
}

function parseQtyOptions(rawText, fallbackPack = 6) {
  const parts = Array.isArray(rawText)
    ? rawText
    : String(rawText || '')
        .split(/[\s,]+/)
        .filter(Boolean);
  const valid = Array.from(
    new Set(
      parts
        .map((n) => Math.floor(Number(n)))
        .filter((n) => Number.isFinite(n) && n >= 1 && n <= 100000)
    )
  ).sort((a, b) => a - b);
  if (valid.length === 0) {
    const base = Math.max(1, Math.floor(Number(fallbackPack) || 6));
    return [base, base * 2, base * 4, base * 8];
  }
  return valid.slice(0, 10);
}

function isOwnerFirebaseUser(user = state.firebaseUser) {
  if (!user) return false;
  if (user.phoneNumber === LOCKED_ADMIN_MOBILE.e164) return true;
  if (
    user.emailVerified &&
    String(user.email || '').toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase()
  ) {
    return true;
  }
  return false;
}

function getWhatsAppDigits() {
  const norm = normalizePhone(state.settings.contactPhone || DEFAULT_CONTACT_PHONE);
  return norm ? norm.digits : `91${DEFAULT_CONTACT_PHONE}`;
}

function showToast(message, type = 'info') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type === 'success' ? 'toast-success' : type === 'error' ? 'toast-error' : ''}`;
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3800);
}

function formatPhoneAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/operation-not-allowed') {
    return 'Phone OTP Sign-In is not enabled yet in Firebase Console. Enable Phone under Firebase Console → Authentication → Sign-in method.';
  }
  if (code === 'auth/billing-not-enabled') {
    return 'SMS OTP requires Blaze billing (or Firebase Test Phone Numbers) in Firebase Console → Authentication → Sign-in method → Phone.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Add this site domain in Firebase Console → Authentication → Settings → Authorized domains.';
  }
  if (code === 'auth/invalid-verification-code') {
    return 'Invalid 6-digit OTP code. Please check the SMS and try again.';
  }
  if (code === 'auth/code-expired') {
    return 'OTP expired. Please request a fresh OTP.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many OTP requests. Please wait a few minutes before retrying.';
  }
  return err?.message || 'OTP verification failed. Please try again.';
}

// ============================================================================
// Client-Side Image Compression
// ============================================================================
async function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxDim = 760;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 120000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// Order Sheet Text, WhatsApp Link & High-DPI Canvas PNG Generator (with Photos)
// ============================================================================
function getHydratedCartItems() {
  const prodMap = new Map(state.products.map((p) => [p.id, p]));
  const items = [];
  for (const entry of state.cart) {
    const prod = prodMap.get(entry.productId);
    if (!prod || !prod.isVisible) continue;
    const qty = Math.max(1, Math.floor(Number(entry.quantity) || prod.packSize || 6));
    items.push({
      productId: prod.id,
      sku: prod.sku,
      productName: prod.name,
      categoryName: prod.categoryName,
      packSize: prod.packSize,
      unitPrice: prod.wholesalePrice,
      quantity: qty,
      lineTotal: qty * prod.wholesalePrice,
      stockQty: prod.stockQty,
      qtyOptions: prod.qtyOptions,
      imageUrl: sanitizeImageUrl(prod.imageUrl),
    });
  }
  return items;
}

function buildOrderSheetText(orderMeta, items) {
  const shopName = state.settings.shopName || 'HIRA TRADING INC';
  const contactPhone = state.settings.contactPhone || DEFAULT_CONTACT_PHONE;
  const totalPieces = items.reduce((s, i) => s + i.quantity, 0);
  const totalAmount = items.reduce((s, i) => s + i.lineTotal, 0);
  const lines = [
    `*${shopName} — WHOLESALE ORDER SHEET*`,
    `Mob: ${contactPhone}`,
    orderMeta.orderNumber ? `Order Ref: ${orderMeta.orderNumber}` : `Date: ${new Date().toLocaleDateString('en-IN')}`,
    '--------------------------------',
  ];

  if (orderMeta.firmName) lines.push(`Firm: ${orderMeta.firmName}`);
  if (orderMeta.buyerName) lines.push(`Buyer: ${orderMeta.buyerName}`);
  if (orderMeta.phone) lines.push(`Mobile: ${orderMeta.phone}`);
  if (orderMeta.city) lines.push(`City: ${orderMeta.city}`);
  if (orderMeta.gstNumber) lines.push(`GST: ${orderMeta.gstNumber}`);
  if (orderMeta.notes) lines.push(`Notes: ${orderMeta.notes}`);

  lines.push('--------------------------------');
  items.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. ${item.productName} [${item.sku}]`,
      `   Qty: ${item.quantity} pcs × ${formatMoney(item.unitPrice)} = ${formatMoney(item.lineTotal)}`
    );
  });
  lines.push(
    '--------------------------------',
    `Total Styles: ${items.length}`,
    `Total Pieces: ${totalPieces} pcs`,
    `*Grand Total: ${formatMoney(totalAmount)}*`,
    '',
    'Please confirm stock & dispatch. (Order Sheet Image attached)'
  );
  return lines.join('\n');
}

function buildWhatsAppOrderUrl(orderMeta, items, targetDigits = null) {
  const digits = targetDigits || getWhatsAppDigits();
  const text = buildOrderSheetText(orderMeta, items);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function loadImageForCanvas(url) {
  return new Promise((resolve) => {
    const safe = sanitizeImageUrl(url);
    if (!safe) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = safe;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateText(ctx, text, maxWidth) {
  const str = String(text || '');
  if (ctx.measureText(str).width <= maxWidth) return str;
  let out = str;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

async function generateOrderSheetPng(orderMeta, items) {
  const loadedImages = await Promise.all(items.map((it) => loadImageForCanvas(it.imageUrl)));

  const scale = 2;
  const width = 960;
  const padding = 36;
  const headerH = 114;
  const buyerH = 116;
  const tableHeadH = 42;
  const rowH = 92;
  const summaryH = 104;
  const totalHeight = headerH + buyerH + tableHeadH + items.length * rowH + summaryH + 64;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = totalHeight * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, totalHeight);

  // Header Band
  ctx.fillStyle = '#0F4C81';
  ctx.fillRect(0, 0, width, headerH);

  const shopName = state.settings.shopName || 'HIRA TRADING INC';
  const contactPhone = state.settings.contactPhone || DEFAULT_CONTACT_PHONE;

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(shopName, padding, 48);

  ctx.fillStyle = '#DBEAFE';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(`Mob: ${contactPhone}`, padding, 76);

  ctx.fillStyle = '#93C5FD';
  ctx.font = '500 13px "DM Sans", sans-serif';
  ctx.fillText('WHOLESALE ORDER SHEET', padding, 98);

  const refLabel = orderMeta.orderNumber || `DRAFT-${Date.now().toString().slice(-6)}`;
  const dateLabel =
    orderMeta.dateLabel ||
    new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillText(`Ref: ${refLabel}`, width - padding, 48);
  ctx.fillStyle = '#DBEAFE';
  ctx.font = '500 13px "DM Sans", sans-serif';
  ctx.fillText(`Date: ${dateLabel}`, width - padding, 72);
  ctx.textAlign = 'left';

  // Buyer Box
  const buyerY = headerH + 20;
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, padding, buyerY, width - padding * 2, buyerH - 16, 8);
  ctx.fill();
  ctx.stroke();

  const col1X = padding + 18;
  const col2X = padding + 455;
  ctx.fillStyle = '#64748B';
  ctx.font = '700 11px "DM Sans", sans-serif';
  ctx.fillText('BUYER / FIRM', col1X, buyerY + 24);
  ctx.fillText('DISPATCH & CONTACT', col2X, buyerY + 24);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(truncateText(ctx, orderMeta.firmName || 'Wholesale Buyer', 410), col1X, buyerY + 48);
  ctx.fillStyle = '#334155';
  ctx.font = '500 13.5px "DM Sans", sans-serif';
  ctx.fillText(
    truncateText(
      ctx,
      `Contact: ${orderMeta.buyerName || '—'}${orderMeta.gstNumber ? `  ·  GST: ${orderMeta.gstNumber}` : ''}`,
      410
    ),
    col1X,
    buyerY + 72
  );

  ctx.fillStyle = '#0F172A';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText(truncateText(ctx, `Mob: ${orderMeta.phone || '—'}`, 400), col2X, buyerY + 48);
  ctx.fillStyle = '#334155';
  ctx.font = '500 13.5px "DM Sans", sans-serif';
  ctx.fillText(
    truncateText(
      ctx,
      `City: ${orderMeta.city || '—'}${orderMeta.notes ? `  ·  ${orderMeta.notes}` : ''}`,
      400
    ),
    col2X,
    buyerY + 72
  );

  // Table Head
  let cursorY = buyerY + buyerH;
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(padding, cursorY, width - padding * 2, tableHeadH);
  ctx.strokeStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(padding, cursorY + tableHeadH);
  ctx.lineTo(width - padding, cursorY + tableHeadH);
  ctx.stroke();

  const cols = {
    img: padding + 12,
    item: padding + 98,
    rate: padding + 545,
    qty: padding + 675,
    total: width - padding - 16,
  };

  ctx.fillStyle = '#475569';
  ctx.font = '700 11.5px "DM Sans", sans-serif';
  ctx.fillText('PHOTO', cols.img + 10, cursorY + 26);
  ctx.fillText('PRODUCT & SKU', cols.item, cursorY + 26);
  ctx.textAlign = 'right';
  ctx.fillText('RATE', cols.rate, cursorY + 26);
  ctx.fillText('QTY (PCS)', cols.qty, cursorY + 26);
  ctx.fillText('LINE TOTAL', cols.total, cursorY + 26);
  ctx.textAlign = 'left';

  cursorY += tableHeadH;

  // Table Rows with Garment Photos
  items.forEach((item, index) => {
    if (index % 2 === 1) {
      ctx.fillStyle = '#FAFBFD';
      ctx.fillRect(padding, cursorY, width - padding * 2, rowH);
    }

    const imgX = cols.img;
    const imgY = cursorY + 12;
    const imgSize = 68;
    const loadedImg = loadedImages[index];

    ctx.save();
    drawRoundedRect(ctx, imgX, imgY, imgSize, imgSize, 6);
    ctx.clip();
    if (loadedImg) {
      const ratio = Math.max(imgSize / loadedImg.width, imgSize / loadedImg.height);
      const dw = loadedImg.width * ratio;
      const dh = loadedImg.height * ratio;
      ctx.drawImage(loadedImg, imgX + (imgSize - dw) / 2, imgY + (imgSize - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(imgX, imgY, imgSize, imgSize);
      ctx.fillStyle = '#64748B';
      ctx.font = '700 11px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NO IMG', imgX + imgSize / 2, imgY + imgSize / 2 + 4);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    ctx.strokeStyle = '#E2E8F0';
    drawRoundedRect(ctx, imgX, imgY, imgSize, imgSize, 6);
    ctx.stroke();

    ctx.fillStyle = '#0F4C81';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(`${item.sku}  ·  ${item.categoryName || ''}`, cols.item, cursorY + 30);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(truncateText(ctx, item.productName, 360), cols.item, cursorY + 53);

    ctx.fillStyle = '#64748B';
    ctx.font = '500 12px "DM Sans", sans-serif';
    ctx.fillText(`Pack Size: ${item.packSize || 6} pcs`, cols.item, cursorY + 73);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#334155';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText(formatMoney(item.unitPrice), cols.rate, cursorY + 52);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 14.5px "JetBrains Mono", monospace';
    ctx.fillText(`${item.quantity} pcs`, cols.qty, cursorY + 52);

    ctx.fillStyle = '#0F4C81';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(formatMoney(item.lineTotal), cols.total, cursorY + 52);
    ctx.textAlign = 'left';

    ctx.strokeStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(padding, cursorY + rowH);
    ctx.lineTo(width - padding, cursorY + rowH);
    ctx.stroke();

    cursorY += rowH;
  });

  // Grand Total Band
  const totalPieces = items.reduce((s, i) => s + i.quantity, 0);
  const totalAmount = items.reduce((s, i) => s + i.lineTotal, 0);
  const sumY = cursorY + 20;

  ctx.fillStyle = '#0F172A';
  drawRoundedRect(ctx, padding, sumY, width - padding * 2, 76, 8);
  ctx.fill();

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('TOTAL STYLES', padding + 24, sumY + 28);
  ctx.fillText('TOTAL PIECES', padding + 210, sumY + 28);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(String(items.length), padding + 24, sumY + 56);
  ctx.fillText(`${totalPieces} pcs`, padding + 210, sumY + 56);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('ESTIMATED WHOLESALE TOTAL', width - padding - 24, sumY + 28);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px "JetBrains Mono", monospace';
  ctx.fillText(formatMoney(totalAmount), width - padding - 24, sumY + 58);
  ctx.textAlign = 'left';

  return {
    dataUrl: canvas.toDataURL('image/png'),
    filename: `HIRA-Order-Sheet-${refLabel.replace(/[^a-zA-Z0-9_-]/g, '')}.png`,
  };
}

function triggerDownload(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// ============================================================================
// Firestore Live Subscriptions & Customer Profile Sync
// ============================================================================
async function loadPublicSettings() {
  const path = 'settings/storefront';
  try {
    const snap = await getDoc(doc(db, 'settings', 'storefront'));
    if (snap.exists()) {
      state.settings = sanitizeSettings(snap.data());
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function checkAdminPinDoc() {
  if (!isOwnerFirebaseUser()) {
    state.adminPinConfig = null;
    state.adminPinChecked = false;
    return;
  }
  const path = 'settings/adminPin';
  try {
    const snap = await getDoc(doc(db, 'settings', 'adminPin'));
    state.adminPinConfig = snap.exists() ? snap.data() : null;
    state.adminPinChecked = true;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function hydrateCustomerDispatchProfile(phoneDigits, local10) {
  const uid = auth?.currentUser?.uid;
  const next = {
    firmName: '',
    buyerName: '',
    phone: local10 || '',
    city: '',
    gstNumber: '',
    notes: '',
  };

  // 1. Pre-fill from Admin's allowedBuyers record in Firestore
  if (phoneDigits) {
    try {
      const buyerSnap = await getDoc(doc(db, 'allowedBuyers', phoneDigits));
      if (buyerSnap.exists()) {
        const b = buyerSnap.data();
        next.firmName = b.firmName || '';
        next.buyerName = b.customerName || '';
        next.city = b.city || '';
        next.gstNumber = b.gstNumber || '';
      }
    } catch {
      // Non-fatal fallback
    }
  }

  // 2. Overlay customer's own saved profile from Firestore (synced across mobile & laptop)
  if (uid) {
    try {
      const profSnap = await getDoc(doc(db, 'customerProfiles', uid));
      if (profSnap.exists()) {
        const p = profSnap.data();
        if (p.firmName) next.firmName = p.firmName;
        if (p.buyerName) next.buyerName = p.buyerName;
        if (p.phone) next.phone = p.phone;
        if (p.city) next.city = p.city;
        if (p.gstNumber) next.gstNumber = p.gstNumber;
        if (p.notes) next.notes = p.notes;
      }
    } catch {
      // Non-fatal
    }
  }

  state.dispatchForm = next;
}

async function persistCustomerDispatchProfile() {
  const uid = auth?.currentUser?.uid;
  if (!uid) return;
  const f = state.dispatchForm;
  const path = `customerProfiles/${uid}`;
  try {
    await setDoc(doc(db, 'customerProfiles', uid), {
      uid,
      phoneE164: auth.currentUser.phoneNumber || '',
      firmName: String(f.firmName || '').trim().slice(0, 140),
      buyerName: String(f.buyerName || '').trim().slice(0, 120),
      phone: String(f.phone || '').trim().slice(0, 30),
      city: String(f.city || '').trim().slice(0, 100),
      gstNumber: String(f.gstNumber || '').trim().slice(0, 30),
      notes: String(f.notes || '').trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch {
      // Non-fatal
    }
  }
}

function startLiveSubscriptions() {
  clearListeners();
  if (!state.session) return;

  const isAdminSession = state.session.role === 'admin' && isOwnerFirebaseUser();

  // Real-time revocation & blacklist watcher for logged-in customer
  if (state.session.role === 'customer' && state.session.phoneHash) {
    const hash = state.session.phoneHash;
    activeListeners.push(
      onSnapshot(
        doc(db, 'blacklistAccess', hash),
        (snap) => {
          if (snap.exists() && snap.data()?.isBlacklisted === true) {
            forceSignOutWithNotice('Your mobile number has been blacklisted by the administrator.');
          }
        },
        () => {}
      )
    );
    activeListeners.push(
      onSnapshot(
        doc(db, 'buyerAccess', hash),
        (snap) => {
          if (!snap.exists() || snap.data()?.isActive !== true) {
            forceSignOutWithNotice('Your catalog access has been paused by the administrator.');
          }
        },
        () => {}
      )
    );
  }

  // 1. Storefront Settings
  activeListeners.push(
    onSnapshot(
      doc(db, 'settings', 'storefront'),
      (snap) => {
        if (snap.exists()) {
          state.settings = sanitizeSettings(snap.data());
          renderApp();
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'settings/storefront');
        } catch {
          // Logged
        }
      }
    )
  );

  // 2. Categories
  const catQuery = isAdminSession
    ? query(collection(db, 'categories'), limit(100))
    : query(collection(db, 'categories'), where('isActive', '==', true), limit(100));

  activeListeners.push(
    onSnapshot(
      catQuery,
      (snap) => {
        state.categories = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name));
        renderApp();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'categories');
        } catch {
          // Logged
        }
      }
    )
  );

  // 3. Products
  const prodQuery = isAdminSession
    ? query(collection(db, 'products'), limit(300))
    : query(collection(db, 'products'), where('isVisible', '==', true), limit(300));

  activeListeners.push(
    onSnapshot(
      prodQuery,
      (snap) => {
        state.products = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ...data,
              imageUrl: sanitizeImageUrl(data.imageUrl),
            };
          })
          .sort((a, b) => String(a.sku || '').localeCompare(String(b.sku || '')));
        renderApp();
        if (state.drawerOpen) renderDrawer();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'products');
        } catch {
          // Logged
        }
      }
    )
  );

  // 4. Orders + Admin Collections
  if (isAdminSession) {
    activeListeners.push(
      onSnapshot(
        query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100)),
        (snap) => {
          state.orders = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          renderApp();
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'orders');
          } catch {
            // Logged
          }
        }
      )
    );

    activeListeners.push(
      onSnapshot(
        query(collection(db, 'allowedBuyers'), limit(300)),
        (snap) => {
          state.allowedBuyers = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
          renderApp();
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'allowedBuyers');
          } catch {
            // Logged
          }
        }
      )
    );

    activeListeners.push(
      onSnapshot(
        query(collection(db, 'blacklistedNumbers'), limit(300)),
        (snap) => {
          state.blacklistedNumbers = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.blacklistedAt?.toMillis?.() || 0) - (a.blacklistedAt?.toMillis?.() || 0));
          renderApp();
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'blacklistedNumbers');
          } catch {
            // Logged
          }
        }
      )
    );

    activeListeners.push(
      onSnapshot(
        query(collection(db, 'adminAccessPeople'), limit(200)),
        (snap) => {
          state.adminAccessPeople = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.grantedAt?.toMillis?.() || 0) - (a.grantedAt?.toMillis?.() || 0));
          renderApp();
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'adminAccessPeople');
          } catch {
            // Logged
          }
        }
      )
    );

    activeListeners.push(
      onSnapshot(
        query(collection(db, 'adminLoginLogs'), orderBy('loggedInAt', 'desc'), limit(100)),
        (snap) => {
          state.adminLoginLogs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          renderApp();
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'adminLoginLogs');
          } catch {
            // Logged
          }
        }
      )
    );
  } else if (state.firebaseUser) {
    activeListeners.push(
      onSnapshot(
        query(collection(db, 'orders'), where('buyerUid', '==', state.firebaseUser.uid), limit(100)),
        (snap) => {
          state.orders = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
          renderApp();
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'orders');
          } catch {
            // Logged
          }
        }
      )
    );
  }
}

async function loadOrderItems(orderId) {
  if (state.orderItemsMap[orderId]) return state.orderItemsMap[orderId];
  const path = `orders/${orderId}/items`;
  try {
    const isAdminSession = state.session?.role === 'admin' && isOwnerFirebaseUser();
    const q = isAdminSession
      ? query(collection(db, 'orders', orderId, 'items'), limit(100))
      : query(
          collection(db, 'orders', orderId, 'items'),
          where('buyerUid', '==', state.firebaseUser?.uid || ''),
          limit(100)
        );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        imageUrl: sanitizeImageUrl(data.imageUrl || ''),
      };
    });
    state.orderItemsMap[orderId] = items;
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ============================================================================
// Authentication Actions: Customer Per-Login OTP + Blacklist & Admin 8722260556
// ============================================================================
async function requestCustomerOtp(rawMobile) {
  state.gateError = '';
  state.gateInfo = '';
  const norm = normalizePhone(rawMobile);
  if (!norm) {
    state.gateError = 'Please enter a valid 10-digit mobile number.';
    renderApp();
    return;
  }
  if (norm.digits === LOCKED_ADMIN_MOBILE.digits) {
    state.gateTab = 'admin';
    state.gateInfo = `Admin mobile ${LOCKED_ADMIN_MOBILE.local10} detected. Please sign in on the Admin Login tab.`;
    renderApp();
    return;
  }

  state.gateBusy = true;
  renderApp();
  try {
    const phoneHash = await sha256Hex(norm.digits);

    // 1. Check Blacklist FIRST
    let blSnap;
    try {
      blSnap = await getDoc(doc(db, 'blacklistAccess', phoneHash));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `blacklistAccess/${phoneHash}`);
    }
    if (blSnap.exists() && blSnap.data()?.isBlacklisted === true) {
      state.gateBusy = false;
      state.gateError = `Mobile number ${norm.local10} is blacklisted and cannot access ${state.settings.shopName}.`;
      renderApp();
      return;
    }

    // 2. Check Approved Customer Database List
    let allowSnap;
    try {
      allowSnap = await getDoc(doc(db, 'buyerAccess', phoneHash));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `buyerAccess/${phoneHash}`);
    }
    if (!allowSnap.exists() || allowSnap.data()?.isActive !== true) {
      state.gateBusy = false;
      state.gateError = `Mobile number ${norm.local10} is not on the approved customer list. Contact ${state.settings.shopName} (Mob: ${state.settings.contactPhone}) to authorize access.`;
      renderApp();
      return;
    }

    // 3. Enforce fresh in-memory persistence (so customer MUST verify OTP every visit)
    await setPersistence(auth, inMemoryPersistence);
    resetRecaptcha();
    const verifier = getRecaptchaVerifier();
    pendingConfirmationResult = await signInWithPhoneNumber(auth, norm.e164, verifier);

    state.otpStep = 'customer_sent';
    state.otpTargetNorm = norm;
    state.otpPhoneHash = phoneHash;
    state.gateInfo = `6-digit SMS OTP sent to ${norm.e164}. Enter it below to unlock the catalog.`;
    state.gateBusy = false;
    renderApp();
  } catch (err) {
    resetRecaptcha();
    state.gateBusy = false;
    state.gateError = formatPhoneAuthError(err);
    renderApp();
  }
}

async function verifyCustomerOtp(otpCode) {
  state.gateError = '';
  const code = String(otpCode || '').trim();
  if (!/^\d{6}$/.test(code)) {
    state.gateError = 'Please enter the 6-digit SMS OTP.';
    renderApp();
    return;
  }
  if (!pendingConfirmationResult || !state.otpTargetNorm) {
    state.otpStep = 'idle';
    state.gateError = 'OTP session expired. Please request a fresh OTP.';
    renderApp();
    return;
  }

  state.gateBusy = true;
  renderApp();
  try {
    const result = await pendingConfirmationResult.confirm(code);
    state.firebaseUser = result.user;

    // Double-check blacklist & allowlist right after confirmation
    const [blSnap, allowSnap] = await Promise.all([
      getDoc(doc(db, 'blacklistAccess', state.otpPhoneHash)),
      getDoc(doc(db, 'buyerAccess', state.otpPhoneHash)),
    ]);
    if (blSnap.exists() && blSnap.data()?.isBlacklisted === true) {
      await signOut(auth);
      state.firebaseUser = null;
      state.otpStep = 'idle';
      state.gateBusy = false;
      state.gateError = 'This mobile number has been blacklisted.';
      renderApp();
      return;
    }
    if (!allowSnap.exists() || allowSnap.data()?.isActive !== true) {
      await signOut(auth);
      state.firebaseUser = null;
      state.otpStep = 'idle';
      state.gateBusy = false;
      state.gateError = 'Your mobile number is no longer active on the approved customer list.';
      renderApp();
      return;
    }

    const norm = state.otpTargetNorm;
    state.session = {
      role: 'customer',
      mobile: norm.local10,
      digits: norm.digits,
      e164: norm.e164,
      phoneHash: state.otpPhoneHash,
    };
    pendingConfirmationResult = null;
    state.otpStep = 'idle';
    state.portalMode = 'viewer';
    state.viewerView = 'catalog';

    await hydrateCustomerDispatchProfile(norm.digits, norm.local10);
    startLiveSubscriptions();

    state.gateBusy = false;
    showToast(`OTP verified. Welcome to ${state.settings.shopName}.`, 'success');
    renderApp();
  } catch (err) {
    state.gateBusy = false;
    state.gateError = formatPhoneAuthError(err);
    renderApp();
  }
}

async function requestAdminOtp(rawMobile) {
  state.gateError = '';
  state.gateInfo = '';
  const norm = normalizePhone(rawMobile);
  if (!norm || norm.digits !== LOCKED_ADMIN_MOBILE.digits) {
    state.gateError = `Only Admin mobile ${LOCKED_ADMIN_MOBILE.local10} has administrative access.`;
    renderApp();
    return;
  }

  state.gateBusy = true;
  renderApp();
  try {
    await setPersistence(auth, inMemoryPersistence);
    resetRecaptcha();
    const verifier = getRecaptchaVerifier();
    pendingConfirmationResult = await signInWithPhoneNumber(auth, LOCKED_ADMIN_MOBILE.e164, verifier);

    state.otpStep = 'admin_sent';
    state.otpTargetNorm = LOCKED_ADMIN_MOBILE;
    state.gateInfo = `6-digit Admin SMS OTP sent to ${LOCKED_ADMIN_MOBILE.e164}.`;
    state.gateBusy = false;
    renderApp();
  } catch (err) {
    resetRecaptcha();
    state.gateBusy = false;
    state.gateError = formatPhoneAuthError(err);
    renderApp();
  }
}

async function verifyAdminOtp(otpCode, operatorName) {
  state.gateError = '';
  const code = String(otpCode || '').trim();
  if (!/^\d{6}$/.test(code)) {
    state.gateError = 'Enter the 6-digit SMS OTP sent to 8722260556.';
    renderApp();
    return;
  }
  if (!pendingConfirmationResult) {
    state.otpStep = 'idle';
    state.gateError = 'OTP session expired. Request a new Admin OTP.';
    renderApp();
    return;
  }

  state.gateBusy = true;
  renderApp();
  try {
    const result = await pendingConfirmationResult.confirm(code);
    state.firebaseUser = result.user;

    if (result.user.phoneNumber !== LOCKED_ADMIN_MOBILE.e164) {
      await signOut(auth);
      state.firebaseUser = null;
      state.otpStep = 'idle';
      state.gateBusy = false;
      state.gateError = `Only ${LOCKED_ADMIN_MOBILE.local10} is authorized for Admin access.`;
      renderApp();
      return;
    }

    await ensurePrimaryAdminRecord();
    await writeAdminLoginAudit({
      mobile: LOCKED_ADMIN_MOBILE.local10,
      operatorName: operatorName || 'Primary Admin',
      status: 'success',
      reason: 'Signed in via Admin Mobile 8722260556 + SMS OTP',
    });

    state.session = {
      role: 'admin',
      mobile: LOCKED_ADMIN_MOBILE.local10,
      digits: LOCKED_ADMIN_MOBILE.digits,
      e164: LOCKED_ADMIN_MOBILE.e164,
      operatorName: (operatorName || 'Primary Admin').trim().slice(0, 100),
    };
    pendingConfirmationResult = null;
    state.otpStep = 'idle';
    state.portalMode = 'admin';
    state.adminTab = 'inventory';
    state.gateBusy = false;
    startLiveSubscriptions();
    showToast('Admin Panel unlocked via 8722260556 OTP.', 'success');
    renderApp();
  } catch (err) {
    state.gateBusy = false;
    state.gateError = formatPhoneAuthError(err);
    renderApp();
  }
}

async function handleAdminGoogleSignIn() {
  state.gateError = '';
  state.gateInfo = '';
  state.gateBusy = true;
  renderApp();
  try {
    await setPersistence(auth, browserLocalPersistence);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    state.firebaseUser = result.user;

    if (!isOwnerFirebaseUser(result.user)) {
      await signOut(auth);
      state.firebaseUser = null;
      state.gateError = 'This Google account is not authorized as Owner Admin.';
      state.gateBusy = false;
      renderApp();
      return;
    }
    await checkAdminPinDoc();
    state.gateInfo = state.adminPinConfig
      ? `Owner Google account verified. Enter Admin Mobile ${LOCKED_ADMIN_MOBILE.local10} and your 6-digit Security PIN.`
      : `Owner Google account verified. Enter ${LOCKED_ADMIN_MOBILE.local10} and set your permanent 6-digit Security PIN.`;
    state.gateBusy = false;
    renderApp();
  } catch (err) {
    state.gateBusy = false;
    state.gateError = formatPhoneAuthError(err);
    renderApp();
  }
}

async function ensurePrimaryAdminRecord() {
  if (!isOwnerFirebaseUser()) return;
  try {
    const primaryRef = doc(db, 'adminAccessPeople', 'adm_primary_owner');
    const primarySnap = await getDoc(primaryRef);
    if (!primarySnap.exists()) {
      await setDoc(primaryRef, {
        id: 'adm_primary_owner',
        fullName: 'Primary Owner (HIRA TRADING INC)',
        personalPhone: LOCKED_ADMIN_MOBILE.local10,
        designation: 'Owner / Sole Admin Mobile',
        email: state.firebaseUser?.email || '',
        city: '',
        address: '',
        idReference: 'PRIMARY-ADMIN',
        notes: `Sole authorized admin mobile (+91 ${LOCKED_ADMIN_MOBILE.local10}).`,
        isActive: true,
        grantedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch {
    // Non-fatal
  }
}

async function writeAdminLoginAudit({ mobile, operatorName, status, reason }) {
  if (!isOwnerFirebaseUser()) return;
  const id = generateId('log');
  try {
    await setDoc(doc(db, 'adminLoginLogs', id), {
      id,
      mobile: String(mobile || '').slice(0, 20),
      operatorName: String(operatorName || 'Primary Admin').slice(0, 100),
      adminEmail: String(state.firebaseUser?.email || state.firebaseUser?.phoneNumber || '').slice(0, 200),
      status,
      reason: String(reason || '').slice(0, 160),
      userAgent: String(navigator.userAgent || 'Browser').slice(0, 220),
      loggedInAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal
  }
}

async function handleAdminPinUnlock({ mobile, pin, confirmPin, operatorName }) {
  state.gateError = '';
  state.gateInfo = '';

  if (!isOwnerFirebaseUser()) {
    state.gateError = 'Please verify Owner Google Account first.';
    renderApp();
    return;
  }

  const norm = normalizePhone(mobile);
  if (!norm || norm.digits !== LOCKED_ADMIN_MOBILE.digits) {
    await writeAdminLoginAudit({
      mobile: norm?.local10 || String(mobile || ''),
      operatorName,
      status: 'failed',
      reason: 'Unauthorized mobile number attempted Admin unlock',
    });
    state.gateError = `Only Admin mobile ${LOCKED_ADMIN_MOBILE.local10} has administrative access.`;
    renderApp();
    return;
  }

  const trimmedPin = String(pin || '').trim();
  if (!/^\d{6}$/.test(trimmedPin)) {
    state.gateError = 'Security PIN must be exactly 6 digits.';
    renderApp();
    return;
  }

  state.gateBusy = true;
  renderApp();
  try {
    if (!state.adminPinChecked) {
      await checkAdminPinDoc();
    }

    if (!state.adminPinConfig) {
      if (trimmedPin !== String(confirmPin || '').trim()) {
        state.gateBusy = false;
        state.gateError = 'Both 6-digit PIN entries must match.';
        renderApp();
        return;
      }
      const pinSalt = generateSaltHex(16);
      const iterations = 100000;
      const pinHash = await derivePinHash(trimmedPin, pinSalt, iterations);
      try {
        await setDoc(doc(db, 'settings', 'adminPin'), {
          pinHash,
          pinSalt,
          iterations,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'settings/adminPin');
      }
      state.adminPinConfig = { pinHash, pinSalt, iterations };
      await ensurePrimaryAdminRecord();
      await writeAdminLoginAudit({
        mobile: LOCKED_ADMIN_MOBILE.local10,
        operatorName: operatorName || 'Primary Admin',
        status: 'success',
        reason: 'Activated permanent 6-digit Admin PIN and unlocked panel',
      });
    } else {
      const candidateHash = await derivePinHash(
        trimmedPin,
        state.adminPinConfig.pinSalt,
        state.adminPinConfig.iterations || 100000
      );
      if (!constantTimeEqual(candidateHash, state.adminPinConfig.pinHash)) {
        await writeAdminLoginAudit({
          mobile: LOCKED_ADMIN_MOBILE.local10,
          operatorName: operatorName || 'Primary Admin',
          status: 'failed',
          reason: 'Incorrect 6-digit Admin Security PIN',
        });
        state.gateBusy = false;
        state.gateError = 'Incorrect 6-digit Security PIN.';
        renderApp();
        return;
      }
      await writeAdminLoginAudit({
        mobile: LOCKED_ADMIN_MOBILE.local10,
        operatorName: operatorName || 'Primary Admin',
        status: 'success',
        reason: 'Signed in with Admin Mobile 8722260556 + 6-digit PIN + Google Auth',
      });
    }

    state.session = {
      role: 'admin',
      mobile: LOCKED_ADMIN_MOBILE.local10,
      digits: LOCKED_ADMIN_MOBILE.digits,
      e164: LOCKED_ADMIN_MOBILE.e164,
      operatorName: (operatorName || 'Primary Admin').trim().slice(0, 100),
    };
    state.portalMode = 'admin';
    state.adminTab = 'inventory';
    state.gateBusy = false;
    startLiveSubscriptions();
    showToast('Admin Panel unlocked with live database sync.', 'success');
    renderApp();
  } catch (err) {
    state.gateBusy = false;
    state.gateError = err instanceof Error ? err.message : 'Admin sign-in failed.';
    renderApp();
  }
}

async function forceSignOutWithNotice(message) {
  clearListeners();
  pendingConfirmationResult = null;
  state.otpStep = 'idle';
  state.session = null;
  state.cart = [];
  state.drawerOpen = false;
  closeDrawerDom();
  state.orders = [];
  state.orderItemsMap = {};
  state.gateTab = 'customer';
  state.gateError = message;
  try {
    if (auth?.currentUser) await signOut(auth);
  } catch {
    // Ignore
  }
  showToast(message, 'error');
  renderApp();
}

async function handleSignOut() {
  clearListeners();
  pendingConfirmationResult = null;
  resetRecaptcha();
  state.otpStep = 'idle';
  state.session = null;
  state.portalMode = 'viewer';
  state.drawerOpen = false;
  closeDrawerDom();
  state.orders = [];
  state.orderItemsMap = {};
  state.gateError = '';
  state.gateInfo = '';
  try {
    if (auth?.currentUser) {
      await signOut(auth);
    }
  } catch {
    // Ignore
  }
  showToast('Signed out. A fresh OTP will be required on next customer login.');
  renderApp();
}

// ============================================================================
// Cart & Order Placement (Mobile + Laptop, Saved Directly in Firestore)
// ============================================================================
function addToOrderSheet(productId, chosenQty) {
  const prod = state.products.find((p) => p.id === productId);
  if (!prod) return;
  if (prod.stockQty <= 0) {
    showToast('This style is currently out of stock.', 'error');
    return;
  }
  const qty = Math.min(prod.stockQty, Math.max(1, Number(chosenQty) || prod.packSize || 6));
  const existing = state.cart.find((c) => c.productId === productId);
  if (existing) {
    existing.quantity = qty;
  } else {
    state.cart.push({ productId, quantity: qty });
  }
  showToast(`Added ${prod.name} (${qty} pcs) to Order Sheet.`, 'success');
  renderApp();
  if (state.drawerOpen) renderDrawer();
}

function updateCartItemQty(productId, qty) {
  const item = state.cart.find((c) => c.productId === productId);
  if (!item) return;
  item.quantity = Math.max(1, Math.floor(Number(qty) || 1));
  renderApp();
  renderDrawer();
}

function removeCartItem(productId) {
  state.cart = state.cart.filter((c) => c.productId !== productId);
  renderApp();
  renderDrawer();
}

function clearOrderSheet() {
  state.cart = [];
  renderApp();
  renderDrawer();
}

async function submitOrderToDatabase({ meta, items, deductImmediately = false }) {
  if (!auth?.currentUser) {
    showToast('Authentication required to place an order.', 'error');
    return null;
  }
  if (!items || items.length === 0) {
    showToast('Add at least one garment before placing an order.', 'error');
    return null;
  }
  if (
    !String(meta.firmName || '').trim() ||
    !String(meta.buyerName || '').trim() ||
    String(meta.phone || '').trim().length < 6 ||
    !String(meta.city || '').trim()
  ) {
    showToast('Firm Name, Buyer Name, Mobile, and City are required.', 'error');
    return null;
  }

  const orderId = generateId('ord');
  const orderNumber = `HTI-${Date.now().toString().slice(-6)}`;
  const totalPieces = items.reduce((s, i) => s + i.quantity, 0);
  const totalAmount = items.reduce((s, i) => s + i.lineTotal, 0);

  const batch = writeBatch(db);
  batch.set(doc(db, 'orders', orderId), {
    id: orderId,
    orderNumber,
    buyerUid: auth.currentUser.uid,
    buyerEmail: auth.currentUser.email || '',
    firmName: String(meta.firmName).trim().slice(0, 140),
    buyerName: String(meta.buyerName).trim().slice(0, 120),
    phone: String(meta.phone).trim().slice(0, 30),
    city: String(meta.city).trim().slice(0, 100),
    gstNumber: String(meta.gstNumber || '').trim().slice(0, 30),
    notes: String(meta.notes || '').trim().slice(0, 500),
    status: 'pending',
    itemCount: items.length,
    totalPieces,
    totalAmount,
    stockDeducted: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  for (const item of items) {
    const itemId = generateId('itm');
    batch.set(doc(db, 'orders', orderId, 'items', itemId), {
      id: itemId,
      orderId,
      buyerUid: auth.currentUser.uid,
      productId: item.productId,
      sku: item.sku,
      productName: item.productName,
      categoryName: item.categoryName,
      unitPrice: item.unitPrice,
      packSize: item.packSize,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
      imageUrl: sanitizeImageUrl(item.imageUrl),
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }

  // Optional immediate stock deduction when Admin takes an order directly
  if (deductImmediately && isOwnerFirebaseUser()) {
    const prodMap = new Map(state.products.map((p) => [p.id, p]));
    const stockBatch = writeBatch(db);
    for (const item of items) {
      const prod = prodMap.get(item.productId);
      if (!prod) continue;
      stockBatch.update(doc(db, 'products', prod.id), {
        stockQty: Math.max(0, (Number(prod.stockQty) || 0) - item.quantity),
        updatedAt: serverTimestamp(),
      });
    }
    stockBatch.update(doc(db, 'orders', orderId), {
      stockDeducted: true,
      status: 'confirmed',
      updatedAt: serverTimestamp(),
    });
    try {
      await stockBatch.commit();
    } catch {
      // Order is saved; stock can still be deducted manually
    }
  }

  return { orderId, orderNumber };
}

async function submitCustomerCartOrder() {
  const items = getHydratedCartItems();
  const created = await submitOrderToDatabase({ meta: state.dispatchForm, items });
  if (!created) return;

  // Save dispatch details to Firestore customerProfiles for future mobile/laptop orders
  await persistCustomerDispatchProfile();

  clearOrderSheet();
  state.drawerOpen = false;
  closeDrawerDom();
  state.viewerView = 'orders';
  showToast(`Order ${created.orderNumber} placed and saved to database.`, 'success');
  renderApp();
}

async function openOrderSheetImagePreview(orderMeta, items) {
  if (!items || items.length === 0) {
    showToast('No items available to generate Order Sheet image.', 'error');
    return;
  }
  showToast('Rendering Order Sheet image...');
  try {
    const { dataUrl, filename } = await generateOrderSheetPng(orderMeta, items);
    const waUrl = buildWhatsAppOrderUrl(orderMeta, items);
    openModal({
      title: 'Visual Order Sheet Image (PNG)',
      wide: true,
      bodyHtml: `
        <div class="png-preview-frame">
          <img src="${dataUrl}" alt="HIRA TRADING INC Order Sheet Preview" />
        </div>
        <p class="field-hint" style="margin-top:10px;">
          Download this PNG Order Sheet with garment photos and attach it directly in WhatsApp.
        </p>
      `,
      footHtml: `
        <button type="button" class="btn btn-secondary" data-close-modal>Close</button>
        <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
          Place Order on WhatsApp
        </a>
        <button type="button" class="btn btn-primary" id="modal-download-png">Download PNG Image</button>
      `,
      onMount: () => {
        document.getElementById('modal-download-png')?.addEventListener('click', () => {
          triggerDownload(dataUrl, filename);
          showToast(`Downloaded ${filename}`, 'success');
        });
      },
    });
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Could not render Order Sheet PNG.', 'error');
  }
}

// ============================================================================
// Admin "+ Take New Order" Modal (Works Smoothly on Mobile & Laptop!)
// ============================================================================
function openTakeOrderModal() {
  if (state.products.length === 0) {
    showToast('Add products to inventory before taking an order.', 'error');
    return;
  }

  let draftItems = [];
  const defaultProd = state.products.find((p) => p.stockQty > 0) || state.products[0];

  openModal({
    title: 'Take New Wholesale Order',
    wide: true,
    bodyHtml: `
      <form id="admin-take-order-form" style="display:flex;flex-direction:column;gap:14px;">
        ${
          state.allowedBuyers.length > 0
            ? `
          <div class="field">
            <label class="field-label" for="to-pick-buyer">Quick-Fill from Approved Customers</label>
            <select class="select" id="to-pick-buyer">
              <option value="">— Select existing customer or enter manually —</option>
              ${state.allowedBuyers
                .filter((b) => b.isActive)
                .map(
                  (b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.customerName)} (${escapeHtml(b.firmName || b.phoneE164)})</option>`
                )
                .join('')}
            </select>
          </div>
        `
            : ''
        }

        <div class="form-grid">
          <div class="field">
            <label class="field-label" for="to-firm">Firm / Shop Name *</label>
            <input class="input" id="to-firm" required maxlength="140" placeholder="Customer Shop Name" />
          </div>
          <div class="field">
            <label class="field-label" for="to-buyer">Buyer Name *</label>
            <input class="input" id="to-buyer" required maxlength="120" placeholder="Contact Person" />
          </div>
          <div class="field">
            <label class="field-label" for="to-phone">Mobile Number *</label>
            <input class="input mono" id="to-phone" required maxlength="30" placeholder="10-digit mobile" />
          </div>
          <div class="field">
            <label class="field-label" for="to-city">City *</label>
            <input class="input" id="to-city" required maxlength="100" placeholder="Dispatch City" />
          </div>
          <div class="field">
            <label class="field-label" for="to-gst">GST Number</label>
            <input class="input mono" id="to-gst" maxlength="30" />
          </div>
          <div class="field">
            <label class="field-label" for="to-notes">Transport / Notes</label>
            <input class="input" id="to-notes" maxlength="500" placeholder="Remarks" />
          </div>
        </div>

        <div style="border-top:1px solid var(--border-hairline);padding-top:12px;">
          <div style="font-family:var(--font-heading);font-weight:700;font-size:13.5px;margin-bottom:8px;">Add Garments to Order</div>
          <div class="take-order-row" style="border-bottom:none;padding:0;">
            <select class="select" id="to-prod-select">
              ${state.products
                .map(
                  (p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.sku)} — ${escapeHtml(p.name)} (${formatMoney(p.wholesalePrice)} · Stock ${p.stockQty})</option>`
                )
                .join('')}
            </select>
            <input class="input mono" id="to-prod-qty" type="number" min="1" value="${defaultProd?.packSize || 6}" placeholder="Qty" />
            <button type="button" class="btn btn-secondary" id="to-add-item-btn">+</button>
          </div>
          <div id="to-items-list" style="margin-top:10px;"></div>
        </div>

        <label class="checkbox-row">
          <input type="checkbox" id="to-deduct-now" checked />
          Deduct ordered pieces from live stock immediately & confirm order
        </label>
      </form>
    `,
    footHtml: `
      <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
      <button type="submit" form="admin-take-order-form" class="btn btn-primary" id="to-submit-btn">Save Order to Database</button>
    `,
    onMount: (root) => {
      const renderDraftList = () => {
        const host = root.querySelector('#to-items-list');
        if (!host) return;
        if (draftItems.length === 0) {
          host.innerHTML = `<p class="field-hint" style="margin:6px 0;">No items added yet. Choose a garment and tap + to add it.</p>`;
          return;
        }
        const totalPcs = draftItems.reduce((s, i) => s + i.quantity, 0);
        const totalAmt = draftItems.reduce((s, i) => s + i.lineTotal, 0);
        host.innerHTML = `
          ${draftItems
            .map(
              (it, idx) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--border-hairline);">
              <div style="min-width:0;">
                <div style="font-weight:700;font-size:13px;">${escapeHtml(it.productName)}</div>
                <div class="mono" style="font-size:11.5px;color:var(--ink-muted);">${escapeHtml(it.sku)} · ${it.quantity} pcs × ${formatMoney(it.unitPrice)} = <strong>${formatMoney(it.lineTotal)}</strong></div>
              </div>
              <button type="button" class="btn btn-danger btn-sm" data-to-rem="${idx}">Remove</button>
            </div>`
            )
            .join('')}
          <div class="mono" style="margin-top:8px;font-weight:700;color:var(--accent-steel);display:flex;justify-content:space-between;">
            <span>${draftItems.length} styles · ${totalPcs} pcs</span>
            <span>Total: ${formatMoney(totalAmt)}</span>
          </div>
        `;
        host.querySelectorAll('[data-to-rem]').forEach((btn) => {
          btn.addEventListener('click', () => {
            draftItems.splice(Number(btn.dataset.toRem), 1);
            renderDraftList();
          });
        });
      };

      renderDraftList();

      root.querySelector('#to-pick-buyer')?.addEventListener('change', (e) => {
        const b = state.allowedBuyers.find((x) => x.id === e.target.value);
        if (!b) return;
        root.querySelector('#to-firm').value = b.firmName || b.customerName;
        root.querySelector('#to-buyer').value = b.customerName || '';
        root.querySelector('#to-phone').value = b.phoneDigits?.slice(-10) || b.phoneE164 || '';
        root.querySelector('#to-city').value = b.city || '';
        root.querySelector('#to-gst').value = b.gstNumber || '';
      });

      root.querySelector('#to-add-item-btn')?.addEventListener('click', () => {
        const prodId = root.querySelector('#to-prod-select')?.value;
        const qty = Math.max(1, Math.floor(Number(root.querySelector('#to-prod-qty')?.value) || 6));
        const prod = state.products.find((p) => p.id === prodId);
        if (!prod) return;
        const existing = draftItems.find((i) => i.productId === prod.id);
        if (existing) {
          existing.quantity += qty;
          existing.lineTotal = existing.quantity * existing.unitPrice;
        } else {
          draftItems.push({
            productId: prod.id,
            sku: prod.sku,
            productName: prod.name,
            categoryName: prod.categoryName,
            packSize: prod.packSize,
            unitPrice: prod.wholesalePrice,
            quantity: qty,
            lineTotal: qty * prod.wholesalePrice,
            imageUrl: prod.imageUrl,
          });
        }
        renderDraftList();
      });

      root.querySelector('#admin-take-order-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (draftItems.length === 0) {
          showToast('Add at least one garment to this order.', 'error');
          return;
        }
        const btn = root.querySelector('#to-submit-btn');
        btn.disabled = true;
        try {
          const meta = {
            firmName: root.querySelector('#to-firm').value,
            buyerName: root.querySelector('#to-buyer').value,
            phone: root.querySelector('#to-phone').value,
            city: root.querySelector('#to-city').value,
            gstNumber: root.querySelector('#to-gst').value,
            notes: root.querySelector('#to-notes').value,
          };
          const deductImmediately = root.querySelector('#to-deduct-now').checked;
          const res = await submitOrderToDatabase({ meta, items: draftItems, deductImmediately });
          if (res) {
            closeModal();
            state.adminTab = 'orders';
            showToast(`Order ${res.orderNumber} created and saved to database.`, 'success');
            renderApp();
          } else {
            btn.disabled = false;
          }
        } catch (err) {
          btn.disabled = false;
          showToast(err instanceof Error ? err.message : 'Failed to create order.', 'error');
        }
      });
    },
  });
}

// ============================================================================
// Admin Firestore CRUD Operations (Inventory, Categories, Allowed Buyers, Blacklist)
// ============================================================================
async function seedStarterCatalog() {
  if (!isOwnerFirebaseUser()) return;
  const batch = writeBatch(db);
  for (const cat of STARTER_CATEGORIES) {
    batch.set(doc(db, 'categories', cat.id), {
      ...cat,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  for (const prod of STARTER_PRODUCTS) {
    batch.set(doc(db, 'products', prod.id), {
      ...prod,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  batch.set(doc(db, 'settings', 'storefront'), {
    shopName: state.settings.shopName || 'HIRA TRADING INC',
    tagline: state.settings.tagline || 'Wholesale Knitwear & Winter Apparel',
    currencySymbol: state.settings.currencySymbol || '₹',
    dispatchNote: state.settings.dispatchNote || '',
    contactPhone: state.settings.contactPhone || DEFAULT_CONTACT_PHONE,
    location: '',
    requirePasscode: false,
    passcodeHash: 'none',
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
    showToast('Starter winter catalog saved to database.', 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

async function saveCategory(payload, existingId = null) {
  const name = String(payload.name || '').trim().slice(0, 80);
  if (!name) throw new Error('Category name is required.');
  const slug = slugify(name);
  const description = String(payload.description || '').trim().slice(0, 300);
  const sortOrder = Math.max(0, Math.min(1000, Math.floor(Number(payload.sortOrder) || 0)));
  const isActive = payload.isActive !== false;

  if (existingId) {
    try {
      await updateDoc(doc(db, 'categories', existingId), {
        name,
        slug,
        description,
        sortOrder,
        isActive,
        updatedAt: serverTimestamp(),
      });
      showToast(`Updated category "${name}".`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `categories/${existingId}`);
    }
  } else {
    const id = generateId('cat');
    try {
      await setDoc(doc(db, 'categories', id), {
        id,
        name,
        slug,
        description,
        sortOrder,
        isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast(`Created category "${name}".`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `categories/${id}`);
    }
  }
}

async function deleteCategory(categoryId) {
  if (state.products.some((p) => p.categoryId === categoryId)) {
    showToast('Reassign or delete products in this category first.', 'error');
    return;
  }
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
    showToast('Category deleted.', 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

async function saveProduct(payload, existingId = null) {
  const sku = String(payload.sku || '').trim().slice(0, 40);
  const name = String(payload.name || '').trim().slice(0, 140);
  const cat = state.categories.find((c) => c.id === payload.categoryId);
  if (!sku || !name || !cat) {
    throw new Error('SKU, Product Name, and Category are required.');
  }

  const packSize = Math.max(1, Math.min(500, Math.floor(Number(payload.packSize) || 6)));
  const colors = String(payload.colors || '')
    .split(',')
    .map((s) => s.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 10);

  const data = {
    sku,
    name,
    categoryId: cat.id,
    categoryName: cat.name,
    description: String(payload.description || '').trim().slice(0, 600),
    fabric: String(payload.fabric || '').trim().slice(0, 120),
    sizeRange: String(payload.sizeRange || '').trim().slice(0, 80),
    colors: colors.length > 0 ? colors : ['Assorted'],
    wholesalePrice: Math.max(1, Math.min(1000000, Math.round(Number(payload.wholesalePrice) || 100))),
    mrp: Math.max(0, Math.min(1000000, Math.round(Number(payload.mrp) || 0))),
    packSize,
    minOrderQty: Math.max(1, Math.min(10000, Math.floor(Number(payload.minOrderQty) || packSize))),
    stockQty: Math.max(0, Math.min(1000000, Math.floor(Number(payload.stockQty) || 0))),
    qtyOptions: parseQtyOptions(payload.qtyOptions, packSize),
    showStockQty: payload.showStockQty !== false,
    isVisible: payload.isVisible !== false,
    imageUrl: sanitizeImageUrl(payload.imageUrl),
    updatedAt: serverTimestamp(),
  };

  if (existingId) {
    try {
      await updateDoc(doc(db, 'products', existingId), data);
      showToast(`Saved "${name}".`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${existingId}`);
    }
  } else {
    const id = generateId('prod');
    try {
      await setDoc(doc(db, 'products', id), {
        id,
        ...data,
        createdAt: serverTimestamp(),
      });
      showToast(`Added "${name}" to database.`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${id}`);
    }
  }
}

async function quickUpdateProduct(productId, updates) {
  try {
    await updateDoc(doc(db, 'products', productId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    showToast('Inventory updated in database.', 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `products/${productId}`);
  }
}

async function deleteProduct(productId) {
  try {
    await deleteDoc(doc(db, 'products', productId));
    showToast('Product removed.', 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

async function saveAllowedBuyer(payload) {
  const norm = normalizePhone(payload.phone);
  if (!norm) throw new Error('Enter a valid 10-digit customer mobile number.');
  if (norm.digits === LOCKED_ADMIN_MOBILE.digits) {
    throw new Error(`${LOCKED_ADMIN_MOBILE.local10} is reserved strictly for Admin access.`);
  }
  const blacklisted = state.blacklistedNumbers.find((b) => b.id === norm.digits && b.isActive);
  if (blacklisted) {
    throw new Error(
      `Mobile ${norm.local10} is currently blacklisted. Remove it from Blacklisted Numbers first.`
    );
  }

  const phoneHash = await sha256Hex(norm.digits);
  const existing = state.allowedBuyers.find((b) => b.id === norm.digits);

  const batch = writeBatch(db);
  const buyerRef = doc(db, 'allowedBuyers', norm.digits);
  const accessRef = doc(db, 'buyerAccess', phoneHash);

  const baseFields = {
    customerName: String(payload.customerName || 'Wholesale Customer').trim().slice(0, 120) || 'Wholesale Customer',
    firmName: String(payload.firmName || '').trim().slice(0, 140),
    email: String(payload.email || '').trim().slice(0, 140),
    city: String(payload.city || '').trim().slice(0, 100),
    address: String(payload.address || '').trim().slice(0, 260),
    gstNumber: String(payload.gstNumber || '').trim().slice(0, 30),
    notes: String(payload.notes || '').trim().slice(0, 300),
    isActive: true,
    updatedAt: serverTimestamp(),
  };

  if (existing) {
    batch.update(buyerRef, baseFields);
  } else {
    batch.set(buyerRef, {
      id: norm.digits,
      phoneDigits: norm.digits,
      phoneE164: norm.e164,
      phoneHash,
      ...baseFields,
      createdAt: serverTimestamp(),
    });
  }

  batch.set(accessRef, {
    hash: phoneHash,
    isActive: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    showToast(`Saved ${norm.local10} to approved customers database.`, 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `allowedBuyers/${norm.digits}`);
  }
}

async function toggleAllowedBuyer(buyer) {
  const nextActive = !buyer.isActive;
  if (nextActive && state.blacklistedNumbers.some((b) => b.id === buyer.id && b.isActive)) {
    showToast('This number is blacklisted. Unblock it in Blacklisted Numbers first.', 'error');
    return;
  }
  const batch = writeBatch(db);
  batch.update(doc(db, 'allowedBuyers', buyer.id), {
    isActive: nextActive,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'buyerAccess', buyer.phoneHash), {
    hash: buyer.phoneHash,
    isActive: nextActive,
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
    showToast(nextActive ? 'Customer access activated.' : 'Customer access paused.', 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `allowedBuyers/${buyer.id}`);
  }
}

async function removeAllowedBuyer(buyer) {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'allowedBuyers', buyer.id));
  batch.delete(doc(db, 'buyerAccess', buyer.phoneHash));
  try {
    await batch.commit();
    showToast('Customer removed from approved list.', 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `allowedBuyers/${buyer.id}`);
  }
}

// ============================================================================
// Blacklisted Numbers CRUD (Stored in Firestore, Instant Revocation!)
// ============================================================================
async function addBlacklistedNumber(payload) {
  const norm = normalizePhone(payload.phone);
  if (!norm) throw new Error('Enter a valid 10-digit mobile number to blacklist.');
  if (norm.digits === LOCKED_ADMIN_MOBILE.digits) {
    throw new Error(`Admin mobile ${LOCKED_ADMIN_MOBILE.local10} cannot be blacklisted.`);
  }

  const phoneHash = await sha256Hex(norm.digits);
  const existingBl = state.blacklistedNumbers.find((b) => b.id === norm.digits);
  const existingBuyer = state.allowedBuyers.find((b) => b.id === norm.digits);

  const batch = writeBatch(db);
  const blRef = doc(db, 'blacklistedNumbers', norm.digits);
  const blAccessRef = doc(db, 'blacklistAccess', phoneHash);

  const fields = {
    labelName: String(payload.labelName || existingBuyer?.customerName || '').trim().slice(0, 120),
    reason: String(payload.reason || 'Blacklisted by Admin').trim().slice(0, 300),
    isActive: true,
    updatedAt: serverTimestamp(),
  };

  if (existingBl) {
    batch.update(blRef, fields);
  } else {
    batch.set(blRef, {
      id: norm.digits,
      phoneDigits: norm.digits,
      phoneE164: norm.e164,
      phoneHash,
      ...fields,
      blacklistedAt: serverTimestamp(),
    });
  }

  batch.set(blAccessRef, {
    hash: phoneHash,
    isBlacklisted: true,
    updatedAt: serverTimestamp(),
  });

  // Automatically pause access if this number was previously in allowedBuyers
  if (existingBuyer) {
    batch.update(doc(db, 'allowedBuyers', existingBuyer.id), {
      isActive: false,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'buyerAccess', existingBuyer.phoneHash), {
      hash: existingBuyer.phoneHash,
      isActive: false,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    showToast(`Blacklisted ${norm.local10} across all devices.`, 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `blacklistedNumbers/${norm.digits}`);
  }
}

async function toggleBlacklistedNumber(item) {
  const nextActive = !item.isActive;
  const batch = writeBatch(db);
  batch.update(doc(db, 'blacklistedNumbers', item.id), {
    isActive: nextActive,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'blacklistAccess', item.phoneHash), {
    hash: item.phoneHash,
    isBlacklisted: nextActive,
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
    showToast(nextActive ? 'Blacklist block re-enabled.' : 'Blacklist block paused.', 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `blacklistedNumbers/${item.id}`);
  }
}

async function removeBlacklistedNumber(item) {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'blacklistedNumbers', item.id));
  batch.delete(doc(db, 'blacklistAccess', item.phoneHash));
  try {
    await batch.commit();
    showToast(`Removed ${item.phoneE164} from blacklist.`, 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blacklistedNumbers/${item.id}`);
  }
}

function openBlacklistBuyerModal(buyer) {
  openModal({
    title: `Blacklist ${buyer.customerName}`,
    narrow: true,
    bodyHtml: `
      <form id="quick-blacklist-form" style="display:flex;flex-direction:column;gap:12px;">
        <p style="margin:0;color:var(--ink-secondary);font-size:13px;">
          Blacklisting <strong class="mono">${escapeHtml(buyer.phoneE164)}</strong> immediately revokes their catalog access and blocks future OTP logins.
        </p>
        <div class="field">
          <label class="field-label" for="qbl-reason">Reason</label>
          <input class="input" id="qbl-reason" maxlength="300" placeholder="e.g. Payment overdue / unauthorized sharing" />
        </div>
      </form>
    `,
    footHtml: `
      <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
      <button type="submit" form="quick-blacklist-form" class="btn btn-danger-solid">Blacklist Number</button>
    `,
    onMount: (root) => {
      root.querySelector('#quick-blacklist-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const reason = root.querySelector('#qbl-reason')?.value || 'Blacklisted by Admin';
        try {
          await addBlacklistedNumber({
            phone: buyer.phoneDigits,
            labelName: buyer.customerName,
            reason,
          });
          closeModal();
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Failed to blacklist number.', 'error');
        }
      });
    },
  });
}

// ============================================================================
// Admin Access Records, Orders Status, Stock Deduction & Settings
// ============================================================================
async function saveAdminAccessPerson(payload) {
  const fullName = String(payload.fullName || '').trim().slice(0, 120);
  if (!fullName) throw new Error('Full Name is required.');
  const id = generateId('adm');
  try {
    await setDoc(doc(db, 'adminAccessPeople', id), {
      id,
      fullName,
      personalPhone: String(payload.personalPhone || '').trim().slice(0, 30),
      designation: String(payload.designation || '').trim().slice(0, 100),
      email: String(payload.email || '').trim().slice(0, 140),
      city: String(payload.city || '').trim().slice(0, 100),
      address: String(payload.address || '').trim().slice(0, 260),
      idReference: String(payload.idReference || '').trim().slice(0, 80),
      notes: String(payload.notes || '').trim().slice(0, 300),
      isActive: true,
      grantedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    showToast(`Recorded Admin access info for ${fullName}.`, 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `adminAccessPeople/${id}`);
  }
}

async function toggleAdminAccessPerson(person) {
  try {
    await updateDoc(doc(db, 'adminAccessPeople', person.id), {
      isActive: !person.isActive,
      updatedAt: serverTimestamp(),
    });
    showToast('Updated Admin access record.', 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `adminAccessPeople/${person.id}`);
  }
}

async function deleteAdminAccessPerson(person) {
  if (person.id === 'adm_primary_owner') {
    showToast('Primary owner record cannot be deleted.', 'error');
    return;
  }
  try {
    await deleteDoc(doc(db, 'adminAccessPeople', person.id));
    showToast('Admin access record deleted.', 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `adminAccessPeople/${person.id}`);
  }
}

function exportAdminAccessCsv() {
  const headers = [
    'Full Name',
    'Personal Phone',
    'Designation',
    'Email',
    'City',
    'Address',
    'ID Reference',
    'Status',
    'Notes',
    'Granted At',
  ];
  const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = [
    headers.map(csvCell).join(','),
    ...state.adminAccessPeople.map((p) =>
      [
        p.fullName,
        p.personalPhone,
        p.designation,
        p.email,
        p.city,
        p.address,
        p.idReference,
        p.isActive ? 'Active' : 'Revoked',
        p.notes,
        formatDateTime(p.grantedAt),
      ]
        .map(csvCell)
        .join(',')
    ),
  ];
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, 'HIRA-Admin-Access-Records.csv');
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Exported Admin Access Records CSV.', 'success');
}

async function updateOrderStatus(orderId, status) {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
    showToast(`Order marked as ${status}.`, 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

async function deductStockForOrder(order) {
  if (order.stockDeducted) {
    showToast('Stock was already deducted for this order.');
    return;
  }
  const items = await loadOrderItems(order.id);
  const prodMap = new Map(state.products.map((p) => [p.id, p]));
  const batch = writeBatch(db);

  for (const item of items) {
    const prod = prodMap.get(item.productId);
    if (!prod) continue;
    const nextStock = Math.max(0, (Number(prod.stockQty) || 0) - (Number(item.quantity) || 0));
    batch.update(doc(db, 'products', prod.id), {
      stockQty: nextStock,
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(doc(db, 'orders', order.id), {
    stockDeducted: true,
    status: order.status === 'pending' ? 'confirmed' : order.status,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    showToast(`Deducted stock for Order ${order.orderNumber}.`, 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
  }
}

async function saveStorefrontSettings(payload) {
  const next = {
    shopName: String(payload.shopName || 'HIRA TRADING INC').trim().slice(0, 80) || 'HIRA TRADING INC',
    tagline: String(payload.tagline || '').trim().slice(0, 200),
    currencySymbol: String(payload.currencySymbol || '₹').trim().slice(0, 6) || '₹',
    dispatchNote: String(payload.dispatchNote || '').trim().slice(0, 160),
    contactPhone: String(payload.contactPhone || DEFAULT_CONTACT_PHONE).trim().slice(0, 30),
    location: String(payload.location || '').trim().slice(0, 120),
    requirePasscode: false,
    passcodeHash: 'none',
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'settings', 'storefront'), next);
    state.settings = sanitizeSettings(next);
    showToast('Store settings saved to database.', 'success');
    renderApp();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/storefront');
  }
}

async function changeAdminPin(currentPin, newPin, confirmPin) {
  if (!state.adminPinConfig) {
    throw new Error('Admin PIN record not configured yet.');
  }
  const cur = String(currentPin || '').trim();
  const next = String(newPin || '').trim();
  if (!/^\d{6}$/.test(next)) {
    throw new Error('New Security PIN must be exactly 6 digits.');
  }
  if (next !== String(confirmPin || '').trim()) {
    throw new Error('New PIN confirmation does not match.');
  }
  const curHash = await derivePinHash(
    cur,
    state.adminPinConfig.pinSalt,
    state.adminPinConfig.iterations || 100000
  );
  if (!constantTimeEqual(curHash, state.adminPinConfig.pinHash)) {
    throw new Error('Current 6-digit Security PIN is incorrect.');
  }

  const pinSalt = generateSaltHex(16);
  const iterations = 100000;
  const pinHash = await derivePinHash(next, pinSalt, iterations);
  try {
    await updateDoc(doc(db, 'settings', 'adminPin'), {
      pinHash,
      pinSalt,
      iterations,
      updatedAt: serverTimestamp(),
    });
    state.adminPinConfig = { pinHash, pinSalt, iterations };
    showToast('Admin Security PIN updated in database.', 'success');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'settings/adminPin');
  }
}

// ============================================================================
// Modal Helpers & Product Modals
// ============================================================================
function openModal({ title, bodyHtml, footHtml = '', wide = false, narrow = false, onMount = null }) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const sizeClass = wide ? 'modal-wide' : narrow ? 'modal-narrow' : '';
  root.innerHTML = `
    <div class="modal-box ${sizeClass}">
      <div class="modal-head">
        <h2>${escapeHtml(title)}</h2>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal aria-label="Close">✕</button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
      ${footHtml ? `<div class="modal-foot">${footHtml}</div>` : ''}
    </div>
  `;
  root.classList.remove('hidden');

  root.onclick = (e) => {
    if (e.target === root || e.target.closest('[data-close-modal]')) {
      closeModal();
    }
  };
  if (typeof onMount === 'function') {
    onMount(root);
  }
}

function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.classList.add('hidden');
  root.innerHTML = '';
}

function openConfirmModal(title, message, onConfirm) {
  openModal({
    title,
    narrow: true,
    bodyHtml: `<p style="margin:0;color:var(--ink-secondary);">${escapeHtml(message)}</p>`,
    footHtml: `
      <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
      <button type="button" class="btn btn-danger-solid" id="confirm-modal-ok">Confirm</button>
    `,
    onMount: () => {
      document.getElementById('confirm-modal-ok')?.addEventListener('click', async () => {
        closeModal();
        await onConfirm();
      });
    },
  });
}

function openProductDetailModal(productId) {
  const p = state.products.find((x) => x.id === productId);
  if (!p) return;
  const opts = Array.isArray(p.qtyOptions) && p.qtyOptions.length ? p.qtyOptions : [p.packSize || 6];
  let selectedQty = state.cardQtyChoice[p.id] || opts.find((q) => q <= p.stockQty) || opts[0];

  openModal({
    title: p.name,
    wide: true,
    bodyHtml: `
      <div class="detail-grid">
        <div>
          ${
            p.imageUrl
              ? `<img src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" class="detail-photo" />`
              : `<div class="detail-photo product-media-placeholder">No Garment Photo</div>`
          }
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div class="mono" style="font-size:12px;color:var(--ink-muted);">
            ${escapeHtml(p.sku)} · ${escapeHtml(p.categoryName)}
          </div>
          <div style="display:flex;align-items:baseline;gap:10px;">
            <span class="price-wholesale">${formatMoney(p.wholesalePrice)} <span class="price-unit">/ pc</span></span>
            ${p.mrp > 0 ? `<span class="price-mrp">MRP ${formatMoney(p.mrp)}</span>` : ''}
          </div>
          <p style="margin:0;color:var(--ink-secondary);font-size:13.5px;">${escapeHtml(p.description || 'Wholesale winter apparel lot.')}</p>
          <div style="border-top:1px solid var(--border-hairline);padding-top:10px;display:grid;gap:6px;font-size:13px;">
            <div><strong>Fabric:</strong> ${escapeHtml(p.fabric || '—')}</div>
            <div><strong>Size Range:</strong> ${escapeHtml(p.sizeRange || '—')}</div>
            <div><strong>Colors:</strong> ${escapeHtml((p.colors || []).join(', ') || 'Assorted')}</div>
            <div><strong>Pack Size:</strong> <span class="mono">${p.packSize} pcs</span> · <strong>Min Order:</strong> <span class="mono">${p.minOrderQty} pcs</span></div>
            ${
              p.showStockQty
                ? `<div><strong>Available Stock:</strong> <span class="mono ${p.stockQty <= 0 ? 'stock-out' : p.stockQty <= p.packSize * 3 ? 'stock-low' : 'stock-ok'}">${p.stockQty} pcs</span></div>`
                : ''
            }
          </div>
          <div class="qty-section" style="margin-top:4px;">
            <div class="qty-label"><span>Select Wholesale Quantity</span><span>pcs</span></div>
            <div class="qty-options-grid">
              ${opts
                .map(
                  (q) => `
                  <button type="button" class="qty-opt-btn ${q === selectedQty ? 'selected' : ''}" data-detail-qty="${q}" ${q > p.stockQty ? 'disabled' : ''}>
                    ${q}
                  </button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `,
    footHtml: `
      <button type="button" class="btn btn-secondary" data-close-modal>Close</button>
      <button type="button" class="btn btn-primary" id="detail-add-btn" ${p.stockQty <= 0 ? 'disabled' : ''}>
        ${p.stockQty <= 0 ? 'Out of Stock' : `Add ${selectedQty} pcs to Order Sheet`}
      </button>
    `,
    onMount: (root) => {
      const addBtn = root.querySelector('#detail-add-btn');
      root.querySelectorAll('[data-detail-qty]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedQty = Number(btn.dataset.detailQty);
          state.cardQtyChoice[p.id] = selectedQty;
          root.querySelectorAll('[data-detail-qty]').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
          if (addBtn) addBtn.textContent = `Add ${selectedQty} pcs to Order Sheet`;
        });
      });
      addBtn?.addEventListener('click', () => {
        addToOrderSheet(p.id, selectedQty);
        closeModal();
      });
    },
  });
}

function openProductFormModal(existing = null) {
  if (state.categories.length === 0) {
    showToast('Create at least one Category before adding products.', 'error');
    return;
  }
  let currentImageUrl = sanitizeImageUrl(existing?.imageUrl || STUDIO_IMAGES[0].url);

  openModal({
    title: existing ? `Edit Product — ${existing.sku}` : 'Add Wholesale Product',
    wide: true,
    bodyHtml: `
      <form id="product-editor-form" class="form-grid">
        <div class="field">
          <label class="field-label" for="pf-sku">SKU Code *</label>
          <input class="input mono" id="pf-sku" required maxlength="40" value="${escapeHtml(existing?.sku || '')}" placeholder="HTI-JKT-105" />
        </div>
        <div class="field">
          <label class="field-label" for="pf-cat">Category *</label>
          <select class="select" id="pf-cat" required>
            ${state.categories
              .map(
                (c) => `<option value="${escapeHtml(c.id)}" ${existing?.categoryId === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
              )
              .join('')}
          </select>
        </div>
        <div class="field span-2">
          <label class="field-label" for="pf-name">Product Name *</label>
          <input class="input" id="pf-name" required maxlength="140" value="${escapeHtml(existing?.name || '')}" placeholder="Diamond Quilted Bomber Jacket" />
        </div>
        <div class="field">
          <label class="field-label" for="pf-fabric">Fabric & GSM</label>
          <input class="input" id="pf-fabric" maxlength="120" value="${escapeHtml(existing?.fabric || '')}" placeholder="70% Wool / 30% Acrylic" />
        </div>
        <div class="field">
          <label class="field-label" for="pf-sizes">Size Range</label>
          <input class="input" id="pf-sizes" maxlength="80" value="${escapeHtml(existing?.sizeRange || 'M, L, XL, XXL')}" />
        </div>
        <div class="field span-2">
          <label class="field-label" for="pf-colors">Colors (comma-separated)</label>
          <input class="input" id="pf-colors" value="${escapeHtml((existing?.colors || ['Navy', 'Charcoal']).join(', '))}" />
        </div>
        <div class="field">
          <label class="field-label" for="pf-price">Wholesale Price (${escapeHtml(state.settings.currencySymbol)}) *</label>
          <input class="input mono" id="pf-price" type="number" min="1" required value="${existing?.wholesalePrice ?? 650}" />
        </div>
        <div class="field">
          <label class="field-label" for="pf-mrp">MRP (${escapeHtml(state.settings.currencySymbol)})</label>
          <input class="input mono" id="pf-mrp" type="number" min="0" value="${existing?.mrp ?? 1499}" />
        </div>
        <div class="field">
          <label class="field-label" for="pf-pack">Pack Size (pcs) *</label>
          <input class="input mono" id="pf-pack" type="number" min="1" max="500" required value="${existing?.packSize ?? 6}" />
        </div>
        <div class="field">
          <label class="field-label" for="pf-stock">Stock Quantity (pcs) *</label>
          <input class="input mono" id="pf-stock" type="number" min="0" max="1000000" required value="${existing?.stockQty ?? 120}" />
        </div>
        <div class="field span-2">
          <label class="field-label" for="pf-qtyopts">Viewer Selectable Quantities (comma-separated) *</label>
          <input class="input mono" id="pf-qtyopts" required value="${escapeHtml((existing?.qtyOptions || [6, 12, 24, 48]).join(', '))}" placeholder="6, 12, 24, 48" />
        </div>
        <div class="field span-2">
          <label class="field-label" for="pf-desc">Description</label>
          <textarea class="textarea" id="pf-desc" maxlength="600">${escapeHtml(existing?.description || '')}</textarea>
        </div>
        <div class="field span-2">
          <label class="field-label">Garment Photo (Upload or Pick Studio Photo)</label>
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:8px;">
            <img id="pf-img-preview" src="${escapeHtml(currentImageUrl)}" alt="Preview" style="width:88px;height:66px;object-fit:cover;border-radius:6px;border:1px solid var(--border-hairline);background:var(--bg-subtle);" />
            <div style="display:flex;flex-direction:column;gap:6px;">
              <input type="file" id="pf-file" accept="image/*" />
              <span class="field-hint">Auto-compresses cleanly for fast mobile loading and PNG Order Sheets.</span>
            </div>
          </div>
          <div class="studio-gallery">
            ${STUDIO_IMAGES.map(
              (st) => `
              <button type="button" class="studio-pick ${currentImageUrl === st.url ? 'selected' : ''}" data-studio-url="${escapeHtml(st.url)}" title="${escapeHtml(st.label)}">
                <img src="${escapeHtml(st.url)}" alt="${escapeHtml(st.label)}" />
              </button>`
            ).join('')}
          </div>
        </div>
        <div class="field">
          <label class="checkbox-row">
            <input type="checkbox" id="pf-show-stock" ${existing?.showStockQty !== false ? 'checked' : ''} />
            Show exact stock count to buyers
          </label>
        </div>
        <div class="field">
          <label class="checkbox-row">
            <input type="checkbox" id="pf-visible" ${existing?.isVisible !== false ? 'checked' : ''} />
            Visible in buyer catalog
          </label>
        </div>
      </form>
    `,
    footHtml: `
      <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
      <button type="submit" form="product-editor-form" class="btn btn-primary" id="pf-save-btn">
        ${existing ? 'Save Changes' : 'Add Product'}
      </button>
    `,
    onMount: (root) => {
      const preview = root.querySelector('#pf-img-preview');
      root.querySelectorAll('[data-studio-url]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentImageUrl = btn.dataset.studioUrl;
          preview.src = currentImageUrl;
          root.querySelectorAll('[data-studio-url]').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
        });
      });

      root.querySelector('#pf-file')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          currentImageUrl = await compressImageFile(file);
          preview.src = currentImageUrl;
          root.querySelectorAll('[data-studio-url]').forEach((b) => b.classList.remove('selected'));
          showToast('Photo compressed and ready.', 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Could not process image.', 'error');
        }
      });

      root.querySelector('#product-editor-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const saveBtn = root.querySelector('#pf-save-btn');
        saveBtn.disabled = true;
        try {
          await saveProduct(
            {
              sku: root.querySelector('#pf-sku').value,
              categoryId: root.querySelector('#pf-cat').value,
              name: root.querySelector('#pf-name').value,
              fabric: root.querySelector('#pf-fabric').value,
              sizeRange: root.querySelector('#pf-sizes').value,
              colors: root.querySelector('#pf-colors').value,
              wholesalePrice: root.querySelector('#pf-price').value,
              mrp: root.querySelector('#pf-mrp').value,
              packSize: root.querySelector('#pf-pack').value,
              minOrderQty: root.querySelector('#pf-pack').value,
              stockQty: root.querySelector('#pf-stock').value,
              qtyOptions: root.querySelector('#pf-qtyopts').value,
              description: root.querySelector('#pf-desc').value,
              showStockQty: root.querySelector('#pf-show-stock').checked,
              isVisible: root.querySelector('#pf-visible').checked,
              imageUrl: currentImageUrl,
            },
            existing?.id || null
          );
          closeModal();
        } catch (err) {
          saveBtn.disabled = false;
          showToast(err instanceof Error ? err.message : 'Failed to save product.', 'error');
        }
      });
    },
  });
}

// ============================================================================
// Slide-Over Wholesale Order Sheet Drawer
// ============================================================================
function openDrawer() {
  state.drawerOpen = true;
  document.getElementById('drawer-backdrop')?.classList.remove('hidden');
  document.getElementById('order-sheet-drawer')?.classList.remove('hidden');
  renderDrawer();
}

function closeDrawerDom() {
  document.getElementById('drawer-backdrop')?.classList.add('hidden');
  document.getElementById('order-sheet-drawer')?.classList.add('hidden');
}

function closeDrawer() {
  state.drawerOpen = false;
  closeDrawerDom();
}

function updateDrawerActionLinks() {
  const items = getHydratedCartItems();
  const waBtn = document.getElementById('drawer-whatsapp-link');
  if (waBtn && items.length > 0) {
    waBtn.href = buildWhatsAppOrderUrl(state.dispatchForm, items);
  }
}

function renderDrawer() {
  const drawer = document.getElementById('order-sheet-drawer');
  if (!drawer || !state.drawerOpen) return;

  const items = getHydratedCartItems();
  const totalPieces = items.reduce((s, i) => s + i.quantity, 0);
  const totalAmount = items.reduce((s, i) => s + i.lineTotal, 0);
  const waUrl = items.length > 0 ? buildWhatsAppOrderUrl(state.dispatchForm, items) : '#';
  const f = state.dispatchForm;

  drawer.innerHTML = `
    <div class="drawer-header">
      <div>
        <h2 class="drawer-title">Wholesale Order Sheet</h2>
        <p class="drawer-subtitle">${escapeHtml(state.settings.shopName)} · Mob: ${escapeHtml(state.settings.contactPhone)}</p>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        ${items.length ? `<button type="button" class="btn btn-ghost btn-sm" id="drawer-clear-btn">Clear</button>` : ''}
        <button type="button" class="btn btn-ghost btn-sm" id="drawer-close-btn" aria-label="Close">✕</button>
      </div>
    </div>

    <div class="drawer-body">
      ${
        items.length === 0
          ? `
            <div class="empty-state">
              <h3>Your Order Sheet is empty</h3>
              <p>Tap wholesale quantity tiers on any garment card to build your order sheet.</p>
              <button type="button" class="btn btn-primary" id="drawer-browse-btn">Browse Catalog</button>
            </div>
          `
          : `
            <div class="drawer-summary-box">
              <div>
                <div class="summary-metric-label">Styles</div>
                <div class="summary-metric-val">${items.length}</div>
              </div>
              <div>
                <div class="summary-metric-label">Total Pieces</div>
                <div class="summary-metric-val">${totalPieces}</div>
              </div>
              <div>
                <div class="summary-metric-label">Est. Total</div>
                <div class="summary-metric-val">${formatMoney(totalAmount)}</div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              ${items
                .map((it) => {
                  const qtyChoices = Array.from(
                    new Set([...(it.qtyOptions || [it.packSize || 6]), it.quantity])
                  ).sort((a, b) => a - b);
                  return `
                  <div class="sheet-item">
                    ${
                      it.imageUrl
                        ? `<img src="${escapeHtml(it.imageUrl)}" alt="${escapeHtml(it.productName)}" class="sheet-thumb" />`
                        : `<div class="sheet-thumb product-media-placeholder" style="font-size:10px;">IMG</div>`
                    }
                    <div class="sheet-item-info">
                      <div class="sheet-item-sku">${escapeHtml(it.sku)} · ${formatMoney(it.unitPrice)}/pc</div>
                      <div class="sheet-item-name">${escapeHtml(it.productName)}</div>
                      <div class="sheet-item-controls">
                        <label style="font-size:12px;color:var(--ink-muted);">Qty:</label>
                        <select class="select input-sm mono" style="width:98px;" data-cart-qty="${escapeHtml(it.productId)}">
                          ${qtyChoices
                            .map(
                              (q) => `<option value="${q}" ${q === it.quantity ? 'selected' : ''} ${q > it.stockQty ? 'disabled' : ''}>${q} pcs</option>`
                            )
                            .join('')}
                        </select>
                      </div>
                    </div>
                    <div class="sheet-item-total">
                      <span class="mono" style="font-weight:700;font-size:13.5px;">${formatMoney(it.lineTotal)}</span>
                      <button type="button" class="btn btn-ghost btn-sm" style="min-height:28px;padding:0 6px;color:var(--status-danger);" data-cart-remove="${escapeHtml(it.productId)}">Remove</button>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>

            <div style="border-top:1px solid var(--border-hairline);padding-top:14px;">
              <div style="font-family:var(--font-heading);font-weight:700;font-size:13.5px;margin-bottom:10px;">Buyer Dispatch Details</div>
              <div class="form-grid">
                <div class="field">
                  <label class="field-label" for="df-firm">Firm / Shop Name *</label>
                  <input class="input input-sm" id="df-firm" data-dispatch-field="firmName" value="${escapeHtml(f.firmName)}" placeholder="Your Shop Name" />
                </div>
                <div class="field">
                  <label class="field-label" for="df-buyer">Buyer Name *</label>
                  <input class="input input-sm" id="df-buyer" data-dispatch-field="buyerName" value="${escapeHtml(f.buyerName)}" placeholder="Contact Person" />
                </div>
                <div class="field">
                  <label class="field-label" for="df-phone">Mobile Number *</label>
                  <input class="input input-sm mono" id="df-phone" data-dispatch-field="phone" value="${escapeHtml(f.phone)}" placeholder="10-digit mobile" />
                </div>
                <div class="field">
                  <label class="field-label" for="df-city">City *</label>
                  <input class="input input-sm" id="df-city" data-dispatch-field="city" value="${escapeHtml(f.city)}" placeholder="Dispatch City" />
                </div>
                <div class="field">
                  <label class="field-label" for="df-gst">GST Number (optional)</label>
                  <input class="input input-sm mono" id="df-gst" data-dispatch-field="gstNumber" value="${escapeHtml(f.gstNumber)}" placeholder="GSTIN" />
                </div>
                <div class="field">
                  <label class="field-label" for="df-notes">Transport / Notes</label>
                  <input class="input input-sm" id="df-notes" data-dispatch-field="notes" value="${escapeHtml(f.notes)}" placeholder="Transport / remarks" />
                </div>
              </div>
            </div>
          `
      }
    </div>

    ${
      items.length > 0
        ? `
      <div class="drawer-footer">
        <button type="button" class="btn btn-primary btn-lg btn-block" id="drawer-place-order-btn">
          Place Wholesale Order (${formatMoney(totalAmount)})
        </button>
        <a id="drawer-whatsapp-link" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-block">
          Place Order on WhatsApp (${escapeHtml(state.settings.contactPhone)})
        </a>
        <div class="drawer-footer-row">
          <button type="button" class="btn btn-secondary btn-sm" id="drawer-png-btn">Order Sheet Image (PNG)</button>
          <button type="button" class="btn btn-secondary btn-sm" id="drawer-copy-btn">Copy Order Text</button>
        </div>
      </div>
    `
        : ''
    }
  `;

  drawer.querySelector('#drawer-close-btn')?.addEventListener('click', closeDrawer);
  drawer.querySelector('#drawer-browse-btn')?.addEventListener('click', closeDrawer);
  drawer.querySelector('#drawer-clear-btn')?.addEventListener('click', () => {
    openConfirmModal('Clear Order Sheet', 'Remove all items from your wholesale order sheet?', clearOrderSheet);
  });

  drawer.querySelectorAll('[data-cart-qty]').forEach((sel) => {
    sel.addEventListener('change', () => updateCartItemQty(sel.dataset.cartQty, Number(sel.value)));
  });

  drawer.querySelectorAll('[data-cart-remove]').forEach((btn) => {
    btn.addEventListener('click', () => removeCartItem(btn.dataset.cartRemove));
  });

  drawer.querySelectorAll('[data-dispatch-field]').forEach((inp) => {
    inp.addEventListener('input', () => {
      state.dispatchForm[inp.dataset.dispatchField] = inp.value;
      updateDrawerActionLinks();
    });
  });

  drawer.querySelector('#drawer-png-btn')?.addEventListener('click', () => {
    openOrderSheetImagePreview(state.dispatchForm, getHydratedCartItems());
  });

  drawer.querySelector('#drawer-copy-btn')?.addEventListener('click', async () => {
    const text = buildOrderSheetText(state.dispatchForm, getHydratedCartItems());
    try {
      await navigator.clipboard.writeText(text);
      showToast('Order Sheet text copied.', 'success');
    } catch {
      showToast('Use WhatsApp or PNG export to share your order.', 'error');
    }
  });

  drawer.querySelector('#drawer-place-order-btn')?.addEventListener('click', submitCustomerCartOrder);
}

// ============================================================================
// Renderers: Access Gate, Top Bar, Viewer Panel, Admin Panel
// ============================================================================
function renderAccessGate() {
  const isAdminTab = state.gateTab === 'admin';
  const ownerGoogleVerified = Boolean(
    state.firebaseUser?.emailVerified &&
      String(state.firebaseUser.email || '').toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase()
  );
  const needsPinSetup = ownerGoogleVerified && state.adminPinChecked && !state.adminPinConfig;

  return `
    <main class="gate-shell">
      <section class="gate-card">
        <div class="gate-header">
          <h1 class="gate-brand">${escapeHtml(state.settings.shopName)}</h1>
          <div class="gate-meta">
            <span class="mono">Mob: ${escapeHtml(state.settings.contactPhone)}</span>
            ${state.settings.tagline ? `<span>· ${escapeHtml(state.settings.tagline)}</span>` : ''}
          </div>
        </div>

        <div class="gate-tabs" role="tablist">
          <button type="button" class="gate-tab ${!isAdminTab ? 'active' : ''}" data-gate-tab="customer">
            Customer OTP Login
          </button>
          <button type="button" class="gate-tab ${isAdminTab ? 'active' : ''}" data-gate-tab="admin">
            Admin Login
          </button>
        </div>

        <div class="gate-body">
          ${state.gateError ? `<div class="alert alert-error">${escapeHtml(state.gateError)}</div>` : ''}
          ${state.gateInfo ? `<div class="alert alert-info">${escapeHtml(state.gateInfo)}</div>` : ''}

          ${
            !isAdminTab
              ? state.otpStep === 'customer_sent'
                ? `
                  <form id="customer-otp-verify-form" style="display:flex;flex-direction:column;gap:14px;">
                    <div class="field">
                      <label class="field-label" for="cust-otp-input">Enter 6-Digit SMS OTP sent to ${escapeHtml(state.otpTargetNorm?.e164 || '')}</label>
                      <input
                        id="cust-otp-input"
                        class="input mono otp-input"
                        type="text"
                        inputmode="numeric"
                        autocomplete="one-time-code"
                        maxlength="6"
                        pattern="[0-9]{6}"
                        required
                        placeholder="000000"
                      />
                      <span class="field-hint">Fresh SMS OTP is required each time you log in on mobile or laptop.</span>
                    </div>
                    <button type="submit" class="btn btn-primary btn-lg btn-block" ${state.gateBusy ? 'disabled' : ''}>
                      ${state.gateBusy ? 'Verifying OTP...' : 'Verify OTP & Enter Catalog'}
                    </button>
                    <button type="button" class="btn btn-ghost btn-sm btn-block" id="cust-otp-back-btn">
                      Change Mobile Number / Resend OTP
                    </button>
                  </form>
                `
                : `
                  <form id="customer-otp-request-form" style="display:flex;flex-direction:column;gap:14px;">
                    <div class="field">
                      <label class="field-label" for="cust-mobile-input">Approved 10-Digit Customer Mobile</label>
                      <input
                        id="cust-mobile-input"
                        class="input mono"
                        type="tel"
                        inputmode="numeric"
                        autocomplete="tel"
                        required
                        placeholder="Enter 10-digit mobile number"
                      />
                      <span class="field-hint">Only approved, non-blacklisted customers in the database receive an SMS OTP to log in.</span>
                    </div>
                    <button type="submit" class="btn btn-primary btn-lg btn-block" ${state.gateBusy ? 'disabled' : ''}>
                      ${state.gateBusy ? 'Checking Database & Sending OTP...' : 'Send SMS OTP'}
                    </button>
                  </form>
                `
              : `
                <div class="method-switch">
                  <button type="button" class="method-btn ${state.adminLoginMethod === 'otp' ? 'active' : ''}" data-admin-method="otp">
                    Admin Mobile OTP
                  </button>
                  <button type="button" class="method-btn ${state.adminLoginMethod === 'google_pin' ? 'active' : ''}" data-admin-method="google_pin">
                    Google + 6-Digit PIN
                  </button>
                </div>

                ${
                  state.adminLoginMethod === 'otp'
                    ? state.otpStep === 'admin_sent'
                      ? `
                        <form id="admin-otp-verify-form" style="display:flex;flex-direction:column;gap:12px;">
                          <div class="field">
                            <label class="field-label" for="adm-otp-input">6-Digit SMS OTP (${LOCKED_ADMIN_MOBILE.e164})</label>
                            <input
                              id="adm-otp-input"
                              class="input mono otp-input"
                              type="text"
                              inputmode="numeric"
                              autocomplete="one-time-code"
                              maxlength="6"
                              pattern="[0-9]{6}"
                              required
                              placeholder="000000"
                            />
                          </div>
                          <div class="field">
                            <label class="field-label" for="adm-otp-operator">Operator Name (optional)</label>
                            <input id="adm-otp-operator" class="input" maxlength="100" placeholder="Primary Admin" />
                          </div>
                          <button type="submit" class="btn btn-primary btn-lg btn-block" ${state.gateBusy ? 'disabled' : ''}>
                            ${state.gateBusy ? 'Verifying...' : 'Verify OTP & Unlock Admin'}
                          </button>
                          <button type="button" class="btn btn-ghost btn-sm btn-block" id="adm-otp-back-btn">
                            Back / Resend OTP
                          </button>
                        </form>
                      `
                      : `
                        <form id="admin-otp-request-form" style="display:flex;flex-direction:column;gap:13px;">
                          <div class="field">
                            <label class="field-label" for="adm-otp-mobile">Authorized Admin Mobile Number</label>
                            <input
                              id="adm-otp-mobile"
                              class="input mono"
                              type="tel"
                              inputmode="numeric"
                              required
                              placeholder="8722260556"
                            />
                            <span class="field-hint">Strictly locked to single Admin number <strong class="mono">${LOCKED_ADMIN_MOBILE.local10}</strong>.</span>
                          </div>
                          <button type="submit" class="btn btn-primary btn-lg btn-block" ${state.gateBusy ? 'disabled' : ''}>
                            ${state.gateBusy ? 'Sending Admin OTP...' : 'Send Admin SMS OTP'}
                          </button>
                        </form>
                      `
                    : `
                      <div class="gate-step-box">
                        <div class="gate-step-head">
                          <span>Step 1 · Owner Google Account</span>
                          <span style="font-weight:600;text-transform:none;letter-spacing:0;color:${ownerGoogleVerified ? 'var(--status-ok)' : 'var(--ink-muted)'};">
                            <span class="status-dot ${ownerGoogleVerified ? 'dot-ok' : 'dot-muted'}"></span>${ownerGoogleVerified ? 'Verified' : 'Required'}
                          </span>
                        </div>
                        ${
                          ownerGoogleVerified
                            ? `<div style="font-size:12.5px;color:var(--ink-secondary);">Signed in as <strong class="mono">${escapeHtml(state.firebaseUser.email)}</strong></div>`
                            : `
                              <button type="button" class="btn btn-secondary btn-block" id="admin-google-btn" ${state.gateBusy ? 'disabled' : ''}>
                                Sign in with Owner Google Account
                              </button>
                            `
                        }
                      </div>

                      <form id="admin-unlock-form" style="display:flex;flex-direction:column;gap:12px;">
                        <div class="field">
                          <label class="field-label" for="adm-mobile-input">Authorized Admin Mobile</label>
                          <input id="adm-mobile-input" class="input mono" type="tel" inputmode="numeric" required placeholder="8722260556" />
                        </div>
                        <div class="field">
                          <label class="field-label" for="adm-pin-input">
                            ${needsPinSetup ? 'Create Permanent 6-Digit Security PIN' : '6-Digit Security PIN'}
                          </label>
                          <input id="adm-pin-input" class="input mono" type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required placeholder="••••••" />
                        </div>
                        ${
                          needsPinSetup
                            ? `
                              <div class="field">
                                <label class="field-label" for="adm-pin-confirm">Confirm 6-Digit Security PIN</label>
                                <input id="adm-pin-confirm" class="input mono" type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required placeholder="••••••" />
                              </div>
                            `
                            : ''
                        }
                        <div class="field">
                          <label class="field-label" for="adm-operator-input">Operator Name</label>
                          <input id="adm-operator-input" class="input" maxlength="100" placeholder="Primary Admin" />
                        </div>
                        <button type="submit" class="btn btn-primary btn-lg btn-block" ${state.gateBusy || !ownerGoogleVerified ? 'disabled' : ''}>
                          ${state.gateBusy ? 'Unlocking...' : needsPinSetup ? 'Activate PIN & Open Admin Panel' : 'Unlock Admin Panel'}
                        </button>
                      </form>
                    `
                }
              `
          }
        </div>
      </section>
    </main>
  `;
}

function renderTopBar() {
  const isAdminUser = state.session?.role === 'admin' && isOwnerFirebaseUser();
  const inAdminMode = isAdminUser && state.portalMode === 'admin';
  const cartItems = getHydratedCartItems();
  const totalCartPcs = cartItems.reduce((s, i) => s + i.quantity, 0);

  return `
    <header class="topbar">
      <div class="topbar-left">
        ${
          inAdminMode
            ? `<button type="button" class="btn btn-secondary btn-sm mobile-menu-btn" id="toggle-sidebar-btn" aria-label="Menu">☰</button>`
            : ''
        }
        <div class="brand-lockup">
          <span class="brand-name">${escapeHtml(state.settings.shopName)}</span>
          <span class="brand-contact">Mob: ${escapeHtml(state.settings.contactPhone)}</span>
        </div>
      </div>

      ${
        !inAdminMode
          ? `
        <div class="topbar-center">
          <div class="search-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.3-4.3"></path>
            </svg>
            <input
              type="search"
              id="viewer-search-input"
              class="search-input"
              value="${escapeHtml(state.viewerSearch)}"
              placeholder="Search SKU, garment, fabric, color..."
            />
          </div>
        </div>
      `
          : `<div></div>`
      }

      <div class="topbar-right">
        ${
          inAdminMode
            ? `
          <button type="button" class="btn btn-primary btn-sm" id="topbar-take-order-btn">+ Take Order</button>
        `
            : `
          <button type="button" class="btn ${state.viewerView === 'orders' ? 'btn-primary' : 'btn-secondary'} btn-sm" id="nav-my-orders-btn">
            <span class="hide-xs">My </span>Orders${state.orders.length ? ` <span class="${state.viewerView === 'orders' ? 'count-tag' : 'count-tag-dark'}">${state.orders.length}</span>` : ''}
          </button>
          <button type="button" class="btn btn-primary btn-sm" id="open-sheet-btn">
            <span class="hide-xs">Order </span>Sheet${totalCartPcs ? ` <span class="count-tag">${totalCartPcs}</span>` : ''}
          </button>
        `
        }
        ${
          isAdminUser
            ? `
          <button type="button" class="btn btn-secondary btn-sm" id="switch-mode-btn">
            ${inAdminMode ? 'Catalog' : 'Admin'}
          </button>
        `
            : ''
        }
        <button type="button" class="btn btn-ghost btn-sm" id="sign-out-btn">Sign Out</button>
      </div>
    </header>

    ${
      !inAdminMode && state.viewerView === 'catalog'
        ? `
      <div class="mobile-search-bar">
        <div class="search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.3-4.3"></path>
          </svg>
          <input
            type="search"
            id="viewer-search-input-mobile"
            class="search-input"
            value="${escapeHtml(state.viewerSearch)}"
            placeholder="Search SKU, garment, fabric..."
          />
        </div>
      </div>
    `
        : ''
    }
  `;
}

function renderViewerCatalog() {
  const activeCategories = state.categories.filter((c) => c.isActive);
  const queryText = state.viewerSearch.trim().toLowerCase();

  const visibleProducts = state.products.filter((p) => {
    if (!p.isVisible) return false;
    if (state.selectedCategoryId !== 'all' && p.categoryId !== state.selectedCategoryId) return false;
    if (!queryText) return true;
    return [p.sku, p.name, p.categoryName, p.fabric, p.sizeRange, (p.colors || []).join(' ')]
      .join(' ')
      .toLowerCase()
      .includes(queryText);
  });

  const cartMap = new Map(state.cart.map((c) => [c.productId, c.quantity]));
  const hydratedCart = getHydratedCartItems();
  const totalCartPcs = hydratedCart.reduce((s, i) => s + i.quantity, 0);
  const totalCartAmt = hydratedCart.reduce((s, i) => s + i.lineTotal, 0);

  return `
    <main class="viewer-main">
      <div class="viewer-toolbar">
        <div class="category-strip" role="tablist">
          <button type="button" class="cat-tab ${state.selectedCategoryId === 'all' ? 'active' : ''}" data-cat-filter="all">
            All Styles
          </button>
          ${activeCategories
            .map(
              (c) => `
              <button type="button" class="cat-tab ${state.selectedCategoryId === c.id ? 'active' : ''}" data-cat-filter="${escapeHtml(c.id)}">
                ${escapeHtml(c.name)}
              </button>`
            )
            .join('')}
        </div>
        <div class="viewer-stats mono">${visibleProducts.length} style${visibleProducts.length === 1 ? '' : 's'}</div>
      </div>

      ${
        visibleProducts.length === 0
          ? `
        <div class="panel-card">
          <div class="empty-state">
            <h3>No garments match your view</h3>
            <p>${state.products.length === 0 ? 'Catalog is currently empty.' : 'Try clearing your search or selecting another category.'}</p>
            ${
              state.viewerSearch || state.selectedCategoryId !== 'all'
                ? `<button type="button" class="btn btn-secondary" id="reset-catalog-filter">Reset Filters</button>`
                : ''
            }
          </div>
        </div>
      `
          : `
        <div class="catalog-grid">
          ${visibleProducts
            .map((p) => {
              const opts = Array.isArray(p.qtyOptions) && p.qtyOptions.length ? p.qtyOptions : [p.packSize || 6];
              const inCartQty = cartMap.get(p.id);
              const chosenQty =
                state.cardQtyChoice[p.id] ||
                inCartQty ||
                opts.find((q) => q <= p.stockQty) ||
                opts[0];

              const stockClass =
                p.stockQty <= 0 ? 'stock-out' : p.stockQty <= (p.packSize || 6) * 3 ? 'stock-low' : 'stock-ok';
              const stockText =
                p.stockQty <= 0
                  ? 'Out of Stock'
                  : p.showStockQty
                  ? `Stock: ${p.stockQty} pcs`
                  : 'In Stock';

              return `
                <article class="product-card">
                  <div class="product-media" data-open-detail="${escapeHtml(p.id)}">
                    ${
                      p.imageUrl
                        ? `<img src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" loading="lazy" />`
                        : `<div class="product-media-placeholder">Garment Photo</div>`
                    }
                  </div>
                  <div class="product-body">
                    <div class="product-meta-line">
                      <span class="mono">${escapeHtml(p.sku)}</span>
                      <span>${escapeHtml(p.categoryName)}</span>
                    </div>
                    <h3 class="product-title" data-open-detail="${escapeHtml(p.id)}">${escapeHtml(p.name)}</h3>
                    <div class="product-spec-line">
                      ${escapeHtml(p.fabric || p.sizeRange || 'Wholesale Lot')}
                      ${p.sizeRange && p.fabric ? `<br/><span style="color:var(--ink-muted);">${escapeHtml(p.sizeRange)}</span>` : ''}
                    </div>
                    <div class="product-price-row">
                      <div>
                        <span class="price-wholesale">${formatMoney(p.wholesalePrice)}</span>
                        <span class="price-unit">/ pc</span>
                      </div>
                      <span class="stock-line mono ${stockClass}">${stockText}</span>
                    </div>
                    <div class="qty-section">
                      <div class="qty-label">
                        <span>Order Qty</span>
                        <span class="mono">Pack ${p.packSize || 6} pcs</span>
                      </div>
                      <div class="qty-options-grid">
                        ${opts
                          .slice(0, 8)
                          .map(
                            (q) => `
                            <button
                              type="button"
                              class="qty-opt-btn ${q === chosenQty ? 'selected' : ''}"
                              data-pick-qty="${escapeHtml(p.id)}"
                              data-qty-val="${q}"
                              ${q > p.stockQty ? 'disabled' : ''}
                            >${q}</button>`
                          )
                          .join('')}
                      </div>
                      <button
                        type="button"
                        class="btn ${inCartQty ? 'btn-secondary' : 'btn-primary'} btn-block"
                        data-add-sheet="${escapeHtml(p.id)}"
                        data-add-qty="${chosenQty}"
                        ${p.stockQty <= 0 ? 'disabled' : ''}
                      >
                        ${
                          p.stockQty <= 0
                            ? 'Out of Stock'
                            : inCartQty
                            ? `In Sheet (${inCartQty} pcs) · Update to ${chosenQty}`
                            : `Add ${chosenQty} pcs to Order Sheet`
                        }
                      </button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `
      }
    </main>

    <!-- Sticky Bottom Mobile Order Sheet Bar -->
    <div class="mobile-sheet-bar ${hydratedCart.length > 0 ? 'visible' : ''}" id="mobile-sheet-bar">
      <div class="mobile-sheet-meta">
        <span class="mobile-sheet-sub">${hydratedCart.length} style${hydratedCart.length === 1 ? '' : 's'} · ${totalCartPcs} pcs</span>
        <span class="mobile-sheet-total">${formatMoney(totalCartAmt)}</span>
      </div>
      <button type="button" class="btn btn-primary" id="mobile-open-sheet-btn">Review & Place Order →</button>
    </div>
  `;
}

function renderViewerOrders() {
  return `
    <main class="viewer-main">
      <div class="panel-head" style="padding:0 0 14px;border-bottom:1px solid var(--border-hairline);margin-bottom:16px;">
        <div>
          <h2 class="panel-title" style="font-size:18px;">My Wholesale Orders</h2>
          <p class="panel-desc">All orders saved to the database — download PNG Order Sheets or share on WhatsApp.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="back-to-catalog-btn">← Back to Catalog</button>
      </div>

      ${
        state.orders.length === 0
          ? `
        <div class="panel-card">
          <div class="empty-state">
            <h3>No orders placed yet</h3>
            <p>Add garments to your Order Sheet on mobile or laptop and tap Place Wholesale Order.</p>
            <button type="button" class="btn btn-primary" id="empty-browse-catalog-btn">Browse Catalog</button>
          </div>
        </div>
      `
          : `
        <div class="orders-list">
          ${state.orders.map((ord) => renderOrderCard(ord, false)).join('')}
        </div>
      `
      }
    </main>
  `;
}

function renderOrderCard(ord, isAdmin) {
  const items = state.orderItemsMap[ord.id] || null;
  const statusDot =
    ord.status === 'dispatched'
      ? 'dot-ok'
      : ord.status === 'cancelled'
      ? 'dot-danger'
      : ord.status === 'pending'
      ? 'dot-warn'
      : 'dot-ok';

  return `
    <article class="order-card" data-order-card="${escapeHtml(ord.id)}">
      <div class="order-card-head">
        <div>
          <span class="mono" style="font-weight:700;font-size:14px;">${escapeHtml(ord.orderNumber)}</span>
          <span style="margin:0 8px;color:var(--border-strong);">|</span>
          <span style="font-weight:600;text-transform:capitalize;"><span class="status-dot ${statusDot}"></span>${escapeHtml(ord.status)}</span>
          <span style="margin:0 8px;color:var(--border-strong);">|</span>
          <span style="font-size:12.5px;color:var(--ink-muted);">${formatDateTime(ord.createdAt)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="mono" style="font-weight:700;color:var(--accent-steel);">${ord.totalPieces} pcs · ${formatMoney(ord.totalAmount)}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-order-png="${escapeHtml(ord.id)}">PNG Sheet</button>
          <button type="button" class="btn btn-whatsapp btn-sm" data-order-wa="${escapeHtml(ord.id)}">WhatsApp</button>
        </div>
      </div>

      <div class="order-card-body">
        <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--ink-secondary);">
          <span><strong>Firm:</strong> ${escapeHtml(ord.firmName)}</span>
          <span><strong>Buyer:</strong> ${escapeHtml(ord.buyerName)}</span>
          <span><strong>Mob:</strong> <span class="mono">${escapeHtml(ord.phone)}</span></span>
          <span><strong>City:</strong> ${escapeHtml(ord.city)}</span>
          ${ord.gstNumber ? `<span><strong>GST:</strong> <span class="mono">${escapeHtml(ord.gstNumber)}</span></span>` : ''}
          ${ord.notes ? `<span><strong>Notes:</strong> ${escapeHtml(ord.notes)}</span>` : ''}
        </div>

        ${
          isAdmin
            ? `
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;background:var(--bg-canvas);border:1px solid var(--border-hairline);border-radius:var(--radius-sm);">
            <label style="font-size:12.5px;font-weight:600;">Status:</label>
            <select class="select input-sm" style="width:148px;" data-order-status="${escapeHtml(ord.id)}">
              ${['pending', 'confirmed', 'packed', 'dispatched', 'cancelled']
                .map((st) => `<option value="${st}" ${ord.status === st ? 'selected' : ''}>${st}</option>`)
                .join('')}
            </select>
            ${
              ord.stockDeducted
                ? `<span style="font-size:12.5px;font-weight:600;color:var(--status-ok);">✓ Stock Deducted</span>`
                : `<button type="button" class="btn btn-primary btn-sm" data-deduct-stock="${escapeHtml(ord.id)}">Deduct Stock</button>`
            }
          </div>
        `
            : ord.status === 'pending'
            ? `<div><button type="button" class="btn btn-danger btn-sm" data-cancel-order="${escapeHtml(ord.id)}">Cancel Pending Order</button></div>`
            : ''
        }

        ${
          items === null
            ? `<div><button type="button" class="btn btn-ghost btn-sm" data-load-items="${escapeHtml(ord.id)}">Show ${ord.itemCount} Garment Item${ord.itemCount === 1 ? '' : 's'} with Photos ▾</button></div>`
            : `
          <div class="table-scroll">
            <table class="order-items-table">
              <thead>
                <tr>
                  <th>Garment</th>
                  <th>SKU</th>
                  <th>Rate</th>
                  <th>Qty</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${items
                  .map((it) => {
                    const fallbackImg = state.products.find((p) => p.id === it.productId)?.imageUrl || '';
                    const img = sanitizeImageUrl(it.imageUrl || fallbackImg);
                    return `
                    <tr>
                      <td>
                        <div class="order-item-cell">
                          ${
                            img
                              ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(it.productName)}" class="order-mini-thumb" />`
                              : `<div class="order-mini-thumb product-media-placeholder" style="font-size:9px;">IMG</div>`
                          }
                          <div>
                            <div style="font-weight:600;">${escapeHtml(it.productName)}</div>
                            <div style="font-size:11.5px;color:var(--ink-muted);">${escapeHtml(it.categoryName)}</div>
                          </div>
                        </div>
                      </td>
                      <td class="mono">${escapeHtml(it.sku)}</td>
                      <td class="mono">${formatMoney(it.unitPrice)}</td>
                      <td class="mono">${it.quantity} pcs</td>
                      <td class="mono" style="font-weight:700;">${formatMoney(it.lineTotal)}</td>
                    </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        `
        }
      </div>
    </article>
  `;
}

// ============================================================================
// Admin Workspace Tabs (Mobile + Laptop Responsive)
// ============================================================================
function renderAdminLayout() {
  const totalSkus = state.products.length;
  const totalStock = state.products.reduce((s, p) => s + (Number(p.stockQty) || 0), 0);
  const pendingOrders = state.orders.filter((o) => o.status === 'pending').length;
  const activeBuyers = state.allowedBuyers.filter((b) => b.isActive).length;
  const activeBlacklist = state.blacklistedNumbers.filter((b) => b.isActive).length;

  const navItems = [
    { id: 'inventory', label: 'Inventory & Qty', count: totalSkus, danger: false },
    { id: 'categories', label: 'Categories', count: state.categories.length, danger: false },
    { id: 'orders', label: 'Orders', count: state.orders.length, danger: false },
    { id: 'buyers', label: 'Allowed Customers', count: activeBuyers, danger: false },
    { id: 'blacklist', label: 'Blacklisted Numbers', count: activeBlacklist, danger: true },
    { id: 'access', label: 'Admin Access & Logs', count: state.adminAccessPeople.length, danger: false },
    { id: 'settings', label: 'Store Settings', count: null, danger: false },
  ];

  return `
    <div class="admin-layout">
      <div id="admin-sidebar-backdrop" class="sidebar-backdrop ${state.mobileSidebarOpen ? 'open' : ''}"></div>
      <nav class="admin-sidebar ${state.mobileSidebarOpen ? 'open' : ''}" aria-label="Admin navigation">
        <div class="sidebar-section-title">Admin · ${LOCKED_ADMIN_MOBILE.local10}</div>
        ${navItems
          .map(
            (n) => `
          <button type="button" class="nav-item ${state.adminTab === n.id ? 'active' : ''}" data-admin-tab="${n.id}">
            <span>${n.label}</span>
            ${
              n.count !== null
                ? `<span class="${n.danger && n.count > 0 ? 'count-tag-danger' : 'count-tag-dark'}">${n.count}</span>`
                : ''
            }
          </button>`
          )
          .join('')}
      </nav>

      <main class="admin-content">
        <section class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Catalog Styles</div>
            <div class="kpi-value">${totalSkus}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Stock Pieces</div>
            <div class="kpi-value">${totalStock.toLocaleString('en-IN')}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Pending Orders</div>
            <div class="kpi-value">${pendingOrders}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Allowed Customers</div>
            <div class="kpi-value">${activeBuyers}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Blacklisted</div>
            <div class="kpi-value" style="color:${activeBlacklist > 0 ? 'var(--status-danger)' : 'var(--ink-primary)'};">${activeBlacklist}</div>
          </div>
        </section>

        ${renderAdminActiveTab()}
      </main>
    </div>
  `;
}

function renderAdminActiveTab() {
  switch (state.adminTab) {
    case 'inventory':
      return renderAdminInventoryTab();
    case 'categories':
      return renderAdminCategoriesTab();
    case 'orders':
      return renderAdminOrdersTab();
    case 'buyers':
      return renderAdminBuyersTab();
    case 'blacklist':
      return renderAdminBlacklistTab();
    case 'access':
      return renderAdminAccessTab();
    case 'settings':
      return renderAdminSettingsTab();
    default:
      return renderAdminInventoryTab();
  }
}

function renderAdminInventoryTab() {
  const q = state.adminProductSearch.trim().toLowerCase();
  const list = state.products.filter((p) => {
    if (state.adminProductCategory !== 'all' && p.categoryId !== state.adminProductCategory) return false;
    if (!q) return true;
    return `${p.sku} ${p.name} ${p.categoryName}`.toLowerCase().includes(q);
  });

  return `
    <section class="panel-card">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Inventory Stock & Viewer Selectable Quantities</h2>
          <p class="panel-desc">Update stock counts and selectable viewer quantity options from mobile or laptop.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${
            state.products.length === 0
              ? `<button type="button" class="btn btn-secondary btn-sm" id="seed-catalog-btn">Load Starter Catalog</button>`
              : ''
          }
          <button type="button" class="btn btn-primary btn-sm" id="add-product-btn">+ Add Product</button>
        </div>
      </div>

      <div style="padding:12px 16px;border-bottom:1px solid var(--border-hairline);display:flex;gap:10px;flex-wrap:wrap;">
        <input
          type="search"
          id="admin-prod-search"
          class="input input-sm"
          style="max-width:280px;"
          value="${escapeHtml(state.adminProductSearch)}"
          placeholder="Filter by SKU or product name..."
        />
        <select id="admin-prod-cat" class="select input-sm" style="max-width:210px;">
          <option value="all">All Categories</option>
          ${state.categories
            .map(
              (c) => `<option value="${escapeHtml(c.id)}" ${state.adminProductCategory === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
            )
            .join('')}
        </select>
      </div>

      ${
        list.length === 0
          ? `
        <div class="empty-state">
          <h3>No products in database yet</h3>
          <p>Load the 6 studio winter garments or add your own wholesale SKU.</p>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="empty-seed-catalog-btn">Load Starter Catalog</button>
            <button type="button" class="btn btn-secondary" id="empty-add-prod-btn">+ Add Product</button>
          </div>
        </div>
      `
          : `
        <div class="table-scroll">
          <table class="data-table responsive-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Rate</th>
                <th>Stock (pcs)</th>
                <th>Viewer Qty Options</th>
                <th>Visibility</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list
                .map(
                  (p) => `
                <tr>
                  <td data-label="Product" class="cell-block">
                    <div class="order-item-cell">
                      ${
                        p.imageUrl
                          ? `<img src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" class="order-mini-thumb" />`
                          : `<div class="order-mini-thumb product-media-placeholder" style="font-size:9px;">IMG</div>`
                      }
                      <div>
                        <div style="font-weight:700;">${escapeHtml(p.name)}</div>
                        <div class="mono" style="font-size:11.5px;color:var(--ink-muted);">${escapeHtml(p.sku)} · ${escapeHtml(p.categoryName)}</div>
                      </div>
                    </div>
                  </td>
                  <td data-label="Rate" class="mono" style="font-weight:600;">${formatMoney(p.wholesalePrice)}</td>
                  <td data-label="Stock">
                    <div class="inline-edit-group">
                      <input type="number" min="0" class="qty-inline-input" data-stock-input="${escapeHtml(p.id)}" value="${p.stockQty}" />
                      <button type="button" class="btn btn-secondary btn-sm" data-save-stock="${escapeHtml(p.id)}">Save</button>
                    </div>
                  </td>
                  <td data-label="Qty Options">
                    <div class="inline-edit-group">
                      <input type="text" class="qty-opts-inline-input" data-qtyopts-input="${escapeHtml(p.id)}" value="${escapeHtml((p.qtyOptions || []).join(', '))}" />
                      <button type="button" class="btn btn-secondary btn-sm" data-save-qtyopts="${escapeHtml(p.id)}">Sync</button>
                    </div>
                  </td>
                  <td data-label="Status">
                    <button type="button" class="btn btn-ghost btn-sm" data-toggle-vis="${escapeHtml(p.id)}">
                      <span class="status-dot ${p.isVisible ? 'dot-ok' : 'dot-muted'}"></span>${p.isVisible ? 'Visible' : 'Hidden'}
                    </button>
                  </td>
                  <td data-label="Actions">
                    <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                      <button type="button" class="btn btn-secondary btn-sm" data-edit-prod="${escapeHtml(p.id)}">Edit</button>
                      <button type="button" class="btn btn-danger btn-sm" data-del-prod="${escapeHtml(p.id)}">Delete</button>
                    </div>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `
      }
    </section>
  `;
}

function renderAdminCategoriesTab() {
  return `
    <section class="panel-card">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Product Categories</h2>
          <p class="panel-desc">Organize winter apparel categories stored in Firestore.</p>
        </div>
      </div>
      <div class="panel-body">
        <form id="add-category-form" class="form-grid" style="margin-bottom:20px;padding-bottom:18px;border-bottom:1px solid var(--border-hairline);">
          <div class="field">
            <label class="field-label" for="cat-name">Category Name *</label>
            <input class="input" id="cat-name" required maxlength="80" placeholder="e.g. Thermals" />
          </div>
          <div class="field">
            <label class="field-label" for="cat-order">Sort Order</label>
            <input class="input mono" id="cat-order" type="number" min="0" max="1000" value="${state.categories.length + 1}" />
          </div>
          <div class="field span-2">
            <label class="field-label" for="cat-desc">Short Description</label>
            <input class="input" id="cat-desc" maxlength="300" placeholder="Optional category summary" />
          </div>
          <div class="span-2">
            <button type="submit" class="btn btn-primary btn-sm">+ Add Category</button>
          </div>
        </form>

        <div class="table-scroll">
          <table class="data-table responsive-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Category</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${state.categories
                .map(
                  (c) => `
                <tr>
                  <td data-label="Order" class="mono">${c.sortOrder}</td>
                  <td data-label="Category" style="font-weight:700;">${escapeHtml(c.name)}</td>
                  <td data-label="Description" style="color:var(--ink-secondary);">${escapeHtml(c.description || '—')}</td>
                  <td data-label="Status">
                    <button type="button" class="btn btn-ghost btn-sm" data-toggle-cat="${escapeHtml(c.id)}">
                      <span class="status-dot ${c.isActive ? 'dot-ok' : 'dot-muted'}"></span>${c.isActive ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                  <td data-label="Actions">
                    <button type="button" class="btn btn-danger btn-sm" data-del-cat="${escapeHtml(c.id)}">Delete</button>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function renderAdminOrdersTab() {
  const filtered =
    state.adminOrderStatusFilter === 'all'
      ? state.orders
      : state.orders.filter((o) => o.status === state.adminOrderStatusFilter);

  return `
    <section class="panel-card">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Wholesale Orders (Mobile & Laptop)</h2>
          <p class="panel-desc">Take new orders directly or manage customer orders saved in Firestore.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-primary btn-sm" id="admin-take-order-btn">+ Take New Order</button>
          <select id="admin-order-filter" class="select input-sm" style="width:155px;">
            ${['all', 'pending', 'confirmed', 'packed', 'dispatched', 'cancelled']
              .map(
                (st) => `<option value="${st}" ${state.adminOrderStatusFilter === st ? 'selected' : ''}>${st === 'all' ? 'All Statuses' : st}</option>`
              )
              .join('')}
          </select>
        </div>
      </div>
      <div class="panel-body">
        ${
          filtered.length === 0
            ? `<div class="empty-state"><h3>No orders in this status</h3><p>Take an order now or wait for approved customers to place orders from mobile or laptop.</p></div>`
            : `<div class="orders-list">${filtered.map((ord) => renderOrderCard(ord, true)).join('')}</div>`
        }
      </div>
    </section>
  `;
}

function renderAdminBuyersTab() {
  return `
    <section class="panel-card">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Allowed Customers Database</h2>
          <p class="panel-desc">Only mobile numbers saved and active here can receive an SMS OTP to log in.</p>
        </div>
      </div>
      <div class="panel-body">
        <form id="add-buyer-form" class="form-grid" style="margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid var(--border-hairline);">
          <div class="field">
            <label class="field-label" for="by-phone">10-Digit Mobile Number *</label>
            <input class="input mono" id="by-phone" required placeholder="9876543210" />
          </div>
          <div class="field">
            <label class="field-label" for="by-name">Customer Name *</label>
            <input class="input" id="by-name" required maxlength="120" placeholder="Full Name" />
          </div>
          <div class="field">
            <label class="field-label" for="by-firm">Firm / Shop Name</label>
            <input class="input" id="by-firm" maxlength="140" placeholder="Business Name" />
          </div>
          <div class="field">
            <label class="field-label" for="by-city">City</label>
            <input class="input" id="by-city" maxlength="100" placeholder="City" />
          </div>
          <div class="field">
            <label class="field-label" for="by-email">Email</label>
            <input class="input" id="by-email" type="email" maxlength="140" placeholder="buyer@example.com" />
          </div>
          <div class="field">
            <label class="field-label" for="by-gst">GST Number</label>
            <input class="input mono" id="by-gst" maxlength="30" placeholder="Optional GSTIN" />
          </div>
          <div class="field span-2">
            <label class="field-label" for="by-address">Full Address</label>
            <input class="input" id="by-address" maxlength="260" placeholder="Shop address / market" />
          </div>
          <div class="field span-2">
            <label class="field-label" for="by-notes">Notes</label>
            <input class="input" id="by-notes" maxlength="300" placeholder="Credit terms / transport preference" />
          </div>
          <div class="span-2">
            <button type="submit" class="btn btn-primary btn-sm">+ Save Allowed Customer</button>
          </div>
        </form>

        ${
          state.allowedBuyers.length === 0
            ? `<div class="empty-state"><h3>No allowed customers in database yet</h3><p>Add a 10-digit customer mobile above to enable SMS OTP login for them.</p></div>`
            : `
          <div class="table-scroll">
            <table class="data-table responsive-table">
              <thead>
                <tr>
                  <th>Mobile</th>
                  <th>Customer & Firm</th>
                  <th>Location & GST</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${state.allowedBuyers
                  .map(
                    (b) => `
                  <tr>
                    <td data-label="Mobile" class="mono" style="font-weight:700;">${escapeHtml(b.phoneE164 || b.phoneDigits)}</td>
                    <td data-label="Customer" class="cell-block">
                      <div style="font-weight:700;">${escapeHtml(b.customerName)}</div>
                      <div style="font-size:12px;color:var(--ink-secondary);">${escapeHtml(b.firmName || '—')}${b.email ? ` · ${escapeHtml(b.email)}` : ''}</div>
                    </td>
                    <td data-label="Details" class="cell-block" style="font-size:12.5px;color:var(--ink-secondary);">
                      <div>${escapeHtml(b.city || '—')}${b.address ? ` — ${escapeHtml(b.address)}` : ''}</div>
                      ${b.gstNumber ? `<div class="mono" style="font-size:11.5px;">GST: ${escapeHtml(b.gstNumber)}</div>` : ''}
                      ${b.notes ? `<div style="font-size:11.5px;color:var(--ink-muted);">${escapeHtml(b.notes)}</div>` : ''}
                    </td>
                    <td data-label="Status">
                      <span class="status-dot ${b.isActive ? 'dot-ok' : 'dot-danger'}"></span>${b.isActive ? 'Allowed' : 'Paused'}
                    </td>
                    <td data-label="Actions">
                      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                        <button type="button" class="btn btn-secondary btn-sm" data-toggle-buyer="${escapeHtml(b.id)}">${b.isActive ? 'Pause' : 'Allow'}</button>
                        <button type="button" class="btn btn-danger btn-sm" data-blacklist-buyer="${escapeHtml(b.id)}">Blacklist</button>
                        <button type="button" class="btn btn-ghost btn-sm" data-del-buyer="${escapeHtml(b.id)}">Remove</button>
                      </div>
                    </td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `
        }
      </div>
    </section>
  `;
}

function renderAdminBlacklistTab() {
  return `
    <section class="panel-card">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Blacklisted Numbers Database</h2>
          <p class="panel-desc">Blacklisted mobile numbers are blocked immediately from OTP login, catalog access, and placing orders.</p>
        </div>
      </div>
      <div class="panel-body">
        <form id="add-blacklist-form" class="form-grid" style="margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid var(--border-hairline);">
          <div class="field">
            <label class="field-label" for="bl-phone">10-Digit Mobile to Blacklist *</label>
            <input class="input mono" id="bl-phone" required placeholder="9876543210" />
          </div>
          <div class="field">
            <label class="field-label" for="bl-name">Name / Shop Reference</label>
            <input class="input" id="bl-name" maxlength="120" placeholder="Optional customer / shop name" />
          </div>
          <div class="field span-2">
            <label class="field-label" for="bl-reason">Reason for Blacklisting</label>
            <input class="input" id="bl-reason" maxlength="300" placeholder="e.g. Payment default / unauthorized sharing" />
          </div>
          <div class="span-2">
            <button type="submit" class="btn btn-danger-solid btn-sm">+ Add to Blacklist</button>
          </div>
        </form>

        ${
          state.blacklistedNumbers.length === 0
            ? `<div class="empty-state"><h3>No blacklisted numbers</h3><p>Add any mobile number above (or tap Blacklist on any customer) to block them permanently.</p></div>`
            : `
          <div class="table-scroll">
            <table class="data-table responsive-table">
              <thead>
                <tr>
                  <th>Mobile</th>
                  <th>Name / Reference</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${state.blacklistedNumbers
                  .map(
                    (item) => `
                  <tr>
                    <td data-label="Mobile" class="mono" style="font-weight:700;color:var(--status-danger);">${escapeHtml(item.phoneE164 || item.phoneDigits)}</td>
                    <td data-label="Name" style="font-weight:600;">${escapeHtml(item.labelName || '—')}</td>
                    <td data-label="Reason" style="color:var(--ink-secondary);">${escapeHtml(item.reason || '—')}</td>
                    <td data-label="Status">
                      <span class="status-dot ${item.isActive ? 'dot-danger' : 'dot-muted'}"></span>${item.isActive ? 'Blocked' : 'Paused'}
                    </td>
                    <td data-label="Actions">
                      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                        <button type="button" class="btn btn-secondary btn-sm" data-toggle-bl="${escapeHtml(item.id)}">${item.isActive ? 'Pause Block' : 'Re-Block'}</button>
                        <button type="button" class="btn btn-danger btn-sm" data-del-bl="${escapeHtml(item.id)}">Unblock & Remove</button>
                      </div>
                    </td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `
        }
      </div>
    </section>
  `;
}

function renderAdminAccessTab() {
  return `
    <section class="panel-card">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Admin Access Records (Locked to +91 ${LOCKED_ADMIN_MOBILE.local10})</h2>
          <p class="panel-desc">Full records of authorized admin operators stored in Firestore.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="export-admin-csv-btn">Export CSV</button>
      </div>
      <div class="panel-body">
        <form id="add-admin-person-form" class="form-grid" style="margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid var(--border-hairline);">
          <div class="field">
            <label class="field-label" for="ap-name">Full Name *</label>
            <input class="input" id="ap-name" required maxlength="120" placeholder="Full legal name" />
          </div>
          <div class="field">
            <label class="field-label" for="ap-phone">Personal Phone</label>
            <input class="input mono" id="ap-phone" maxlength="30" placeholder="Personal mobile" />
          </div>
          <div class="field">
            <label class="field-label" for="ap-role">Designation / Role</label>
            <input class="input" id="ap-role" maxlength="100" placeholder="e.g. Store Manager" />
          </div>
          <div class="field">
            <label class="field-label" for="ap-email">Email</label>
            <input class="input" id="ap-email" type="email" maxlength="140" />
          </div>
          <div class="field">
            <label class="field-label" for="ap-city">City</label>
            <input class="input" id="ap-city" maxlength="100" />
          </div>
          <div class="field">
            <label class="field-label" for="ap-idref">ID Reference</label>
            <input class="input mono" id="ap-idref" maxlength="80" />
          </div>
          <div class="field span-2">
            <label class="field-label" for="ap-address">Address</label>
            <input class="input" id="ap-address" maxlength="260" />
          </div>
          <div class="field span-2">
            <label class="field-label" for="ap-notes">Access Notes</label>
            <input class="input" id="ap-notes" maxlength="300" />
          </div>
          <div class="span-2">
            <button type="submit" class="btn btn-primary btn-sm">+ Record Admin Access Person</button>
          </div>
        </form>

        <div class="table-scroll">
          <table class="data-table responsive-table">
            <thead>
              <tr>
                <th>Person</th>
                <th>Contact</th>
                <th>Location & ID</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${state.adminAccessPeople
                .map(
                  (p) => `
                <tr>
                  <td data-label="Person" class="cell-block">
                    <div style="font-weight:700;">${escapeHtml(p.fullName)}</div>
                    <div style="font-size:12px;color:var(--ink-secondary);">${escapeHtml(p.designation || '—')}</div>
                  </td>
                  <td data-label="Contact" style="font-size:12.5px;">
                    <div class="mono">${escapeHtml(p.personalPhone || '—')}</div>
                    <div style="color:var(--ink-muted);">${escapeHtml(p.email || '')}</div>
                  </td>
                  <td data-label="Location" style="font-size:12.5px;color:var(--ink-secondary);">
                    <div>${escapeHtml(p.city || '—')}${p.address ? ` · ${escapeHtml(p.address)}` : ''}</div>
                    ${p.idReference ? `<div class="mono" style="font-size:11.5px;">ID: ${escapeHtml(p.idReference)}</div>` : ''}
                  </td>
                  <td data-label="Status"><span class="status-dot ${p.isActive ? 'dot-ok' : 'dot-danger'}"></span>${p.isActive ? 'Active' : 'Revoked'}</td>
                  <td data-label="Actions">
                    <div style="display:flex;gap:6px;justify-content:flex-end;">
                      <button type="button" class="btn btn-secondary btn-sm" data-toggle-ap="${escapeHtml(p.id)}">${p.isActive ? 'Revoke' : 'Restore'}</button>
                      ${
                        p.id !== 'adm_primary_owner'
                          ? `<button type="button" class="btn btn-danger btn-sm" data-del-ap="${escapeHtml(p.id)}">Delete</button>`
                          : ''
                      }
                    </div>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="panel-card">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Admin Login Audit Trail</h2>
          <p class="panel-desc">Immutable log of Admin sign-in attempts saved in Firestore.</p>
        </div>
      </div>
      <div class="table-scroll">
        <table class="data-table responsive-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Operator</th>
              <th>Mobile</th>
              <th>Status</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            ${
              state.adminLoginLogs.length === 0
                ? `<tr><td colspan="5" style="text-align:center;color:var(--ink-muted);padding:24px;">No audit logs yet.</td></tr>`
                : state.adminLoginLogs
                    .map(
                      (log) => `
                  <tr>
                    <td data-label="Time" class="mono" style="font-size:12px;">${formatDateTime(log.loggedInAt)}</td>
                    <td data-label="Operator" style="font-weight:600;">${escapeHtml(log.operatorName)}</td>
                    <td data-label="Mobile" class="mono">${escapeHtml(log.mobile)}</td>
                    <td data-label="Status"><span class="status-dot ${log.status === 'success' ? 'dot-ok' : 'dot-danger'}"></span>${escapeHtml(log.status)}</td>
                    <td data-label="Reason" style="color:var(--ink-secondary);">${escapeHtml(log.reason)}</td>
                  </tr>`
                    )
                    .join('')
            }
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderAdminSettingsTab() {
  const s = state.settings;
  return `
    <section class="panel-card">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Storefront & WhatsApp Settings</h2>
          <p class="panel-desc">Saved in Firestore — controls header branding, WhatsApp number, and Order Sheet PNG header.</p>
        </div>
      </div>
      <div class="panel-body">
        <form id="store-settings-form" class="form-grid">
          <div class="field">
            <label class="field-label" for="st-shop">Shop Name *</label>
            <input class="input" id="st-shop" required maxlength="80" value="${escapeHtml(s.shopName)}" />
          </div>
          <div class="field">
            <label class="field-label" for="st-phone">Contact / WhatsApp Mobile *</label>
            <input class="input mono" id="st-phone" required maxlength="30" value="${escapeHtml(s.contactPhone)}" />
          </div>
          <div class="field">
            <label class="field-label" for="st-currency">Currency Symbol</label>
            <input class="input mono" id="st-currency" maxlength="6" value="${escapeHtml(s.currencySymbol)}" />
          </div>
          <div class="field">
            <label class="field-label" for="st-location">Optional Location</label>
            <input class="input" id="st-location" maxlength="120" value="${escapeHtml(s.location || '')}" placeholder="Leave blank to hide" />
          </div>
          <div class="field span-2">
            <label class="field-label" for="st-tagline">Tagline</label>
            <input class="input" id="st-tagline" maxlength="200" value="${escapeHtml(s.tagline || '')}" />
          </div>
          <div class="field span-2">
            <label class="field-label" for="st-dispatch">Dispatch Note</label>
            <input class="input" id="st-dispatch" maxlength="160" value="${escapeHtml(s.dispatchNote || '')}" />
          </div>
          <div class="span-2">
            <button type="submit" class="btn btn-primary btn-sm">Save Store Settings</button>
          </div>
        </form>
      </div>
    </section>

    <section class="panel-card">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Update 6-Digit Admin Security PIN</h2>
          <p class="panel-desc">Optional backup PIN when using Google + PIN admin login.</p>
        </div>
      </div>
      <div class="panel-body">
        <form id="change-pin-form" class="form-grid" style="max-width:560px;">
          <div class="field span-2">
            <label class="field-label" for="pin-cur">Current 6-Digit PIN *</label>
            <input class="input mono" id="pin-cur" type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required />
          </div>
          <div class="field">
            <label class="field-label" for="pin-new">New 6-Digit PIN *</label>
            <input class="input mono" id="pin-new" type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required />
          </div>
          <div class="field">
            <label class="field-label" for="pin-conf">Confirm New PIN *</label>
            <input class="input mono" id="pin-conf" type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required />
          </div>
          <div class="span-2">
            <button type="submit" class="btn btn-secondary btn-sm">Update Security PIN</button>
          </div>
        </form>
      </div>
    </section>
  `;
}

// ============================================================================
// Master Render & Event Wiring
// ============================================================================
function renderApp() {
  const root = document.getElementById('app-root');
  if (!root) return;

  const activeEl = document.activeElement;
  const activeId = activeEl?.id || '';
  const activePos = typeof activeEl?.selectionStart === 'number' ? activeEl.selectionStart : null;

  if (!state.booted) return;

  if (state.bootError) {
    root.innerHTML = `
      <main class="gate-shell">
        <div class="gate-card" style="padding:28px;">
          <h1 class="gate-brand" style="margin-bottom:8px;">Connection Error</h1>
          <div class="alert alert-error">${escapeHtml(state.bootError)}</div>
        </div>
      </main>
    `;
    return;
  }

  const hasValidSession =
    state.session &&
    ((state.session.role === 'customer' && Boolean(state.firebaseUser?.phoneNumber)) ||
      (state.session.role === 'admin' && isOwnerFirebaseUser()));

  if (!hasValidSession) {
    root.innerHTML = renderAccessGate();
    bindGateEvents(root);
    return;
  }

  const inAdminMode = state.session.role === 'admin' && state.portalMode === 'admin';
  root.innerHTML = `
    ${renderTopBar()}
    ${inAdminMode ? renderAdminLayout() : state.viewerView === 'orders' ? renderViewerOrders() : renderViewerCatalog()}
  `;

  bindPortalEvents(root);

  if (
    activeId &&
    (activeId === 'viewer-search-input' ||
      activeId === 'viewer-search-input-mobile' ||
      activeId === 'admin-prod-search')
  ) {
    const restored = document.getElementById(activeId);
    if (restored) {
      restored.focus();
      if (activePos !== null) {
        try {
          restored.setSelectionRange(activePos, activePos);
        } catch {
          // Ignore
        }
      }
    }
  }
}

function bindGateEvents(root) {
  root.querySelectorAll('[data-gate-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.gateTab = btn.dataset.gateTab;
      state.otpStep = 'idle';
      pendingConfirmationResult = null;
      state.gateError = '';
      state.gateInfo = '';
      renderApp();
    });
  });

  root.querySelectorAll('[data-admin-method]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.adminLoginMethod = btn.dataset.adminMethod;
      state.otpStep = 'idle';
      pendingConfirmationResult = null;
      state.gateError = '';
      state.gateInfo = '';
      renderApp();
    });
  });

  // Customer OTP flow
  root.querySelector('#customer-otp-request-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    requestCustomerOtp(root.querySelector('#cust-mobile-input')?.value || '');
  });

  root.querySelector('#customer-otp-verify-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    verifyCustomerOtp(root.querySelector('#cust-otp-input')?.value || '');
  });

  root.querySelector('#cust-otp-back-btn')?.addEventListener('click', () => {
    state.otpStep = 'idle';
    pendingConfirmationResult = null;
    state.gateError = '';
    state.gateInfo = '';
    renderApp();
  });

  // Admin OTP flow (8722260556)
  root.querySelector('#admin-otp-request-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    requestAdminOtp(root.querySelector('#adm-otp-mobile')?.value || '');
  });

  root.querySelector('#admin-otp-verify-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    verifyAdminOtp(
      root.querySelector('#adm-otp-input')?.value || '',
      root.querySelector('#adm-otp-operator')?.value || ''
    );
  });

  root.querySelector('#adm-otp-back-btn')?.addEventListener('click', () => {
    state.otpStep = 'idle';
    pendingConfirmationResult = null;
    state.gateError = '';
    state.gateInfo = '';
    renderApp();
  });

  // Admin Google + PIN flow
  root.querySelector('#admin-google-btn')?.addEventListener('click', handleAdminGoogleSignIn);

  root.querySelector('#admin-unlock-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    handleAdminPinUnlock({
      mobile: root.querySelector('#adm-mobile-input')?.value || '',
      pin: root.querySelector('#adm-pin-input')?.value || '',
      confirmPin: root.querySelector('#adm-pin-confirm')?.value || '',
      operatorName: root.querySelector('#adm-operator-input')?.value || '',
    });
  });
}

function bindPortalEvents(root) {
  root.querySelector('#toggle-sidebar-btn')?.addEventListener('click', () => {
    state.mobileSidebarOpen = !state.mobileSidebarOpen;
    renderApp();
  });
  root.querySelector('#admin-sidebar-backdrop')?.addEventListener('click', () => {
    state.mobileSidebarOpen = false;
    renderApp();
  });
  root.querySelector('#topbar-take-order-btn')?.addEventListener('click', openTakeOrderModal);
  root.querySelector('#open-sheet-btn')?.addEventListener('click', openDrawer);
  root.querySelector('#mobile-open-sheet-btn')?.addEventListener('click', openDrawer);
  root.querySelector('#sign-out-btn')?.addEventListener('click', handleSignOut);
  root.querySelector('#switch-mode-btn')?.addEventListener('click', () => {
    state.portalMode = state.portalMode === 'admin' ? 'viewer' : 'admin';
    state.mobileSidebarOpen = false;
    renderApp();
  });
  root.querySelector('#nav-my-orders-btn')?.addEventListener('click', () => {
    state.viewerView = state.viewerView === 'orders' ? 'catalog' : 'orders';
    renderApp();
  });
  root.querySelector('#back-to-catalog-btn')?.addEventListener('click', () => {
    state.viewerView = 'catalog';
    renderApp();
  });
  root.querySelector('#empty-browse-catalog-btn')?.addEventListener('click', () => {
    state.viewerView = 'catalog';
    renderApp();
  });

  // Desktop & Mobile search inputs
  const onSearchInput = (e) => {
    state.viewerSearch = e.target.value;
    renderApp();
  };
  root.querySelector('#viewer-search-input')?.addEventListener('input', onSearchInput);
  root.querySelector('#viewer-search-input-mobile')?.addEventListener('input', onSearchInput);

  root.querySelectorAll('[data-cat-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCategoryId = btn.dataset.catFilter;
      renderApp();
    });
  });
  root.querySelector('#reset-catalog-filter')?.addEventListener('click', () => {
    state.viewerSearch = '';
    state.selectedCategoryId = 'all';
    renderApp();
  });

  // Viewer product cards
  root.querySelectorAll('[data-open-detail]').forEach((el) => {
    el.addEventListener('click', () => openProductDetailModal(el.dataset.openDetail));
  });
  root.querySelectorAll('[data-pick-qty]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cardQtyChoice[btn.dataset.pickQty] = Number(btn.dataset.qtyVal);
      renderApp();
    });
  });
  root.querySelectorAll('[data-add-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToOrderSheet(btn.dataset.addSheet, Number(btn.dataset.addQty));
    });
  });

  // Order cards (Viewer & Admin)
  root.querySelectorAll('[data-load-items]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.textContent = 'Loading items...';
      try {
        await loadOrderItems(btn.dataset.loadItems);
        renderApp();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load order items.', 'error');
      }
    });
  });

  root.querySelectorAll('[data-order-png]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ord = state.orders.find((o) => o.id === btn.dataset.orderPng);
      if (!ord) return;
      try {
        const rawItems = await loadOrderItems(ord.id);
        const enriched = rawItems.map((it) => ({
          ...it,
          imageUrl: it.imageUrl || state.products.find((p) => p.id === it.productId)?.imageUrl || '',
        }));
        await openOrderSheetImagePreview(
          {
            orderNumber: ord.orderNumber,
            firmName: ord.firmName,
            buyerName: ord.buyerName,
            phone: ord.phone,
            city: ord.city,
            gstNumber: ord.gstNumber,
            notes: ord.notes,
            dateLabel: formatDateTime(ord.createdAt),
          },
          enriched
        );
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not render Order Sheet PNG.', 'error');
      }
    });
  });

  root.querySelectorAll('[data-order-wa]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ord = state.orders.find((o) => o.id === btn.dataset.orderWa);
      if (!ord) return;
      try {
        const rawItems = await loadOrderItems(ord.id);
        const isAdminMode = state.session?.role === 'admin' && state.portalMode === 'admin';
        const target = isAdminMode ? normalizePhone(ord.phone)?.digits || getWhatsAppDigits() : getWhatsAppDigits();
        const waUrl = buildWhatsAppOrderUrl(
          {
            orderNumber: ord.orderNumber,
            firmName: ord.firmName,
            buyerName: ord.buyerName,
            phone: ord.phone,
            city: ord.city,
            gstNumber: ord.gstNumber,
            notes: ord.notes,
          },
          rawItems,
          target
        );
        openModal({
          title: `WhatsApp Order — ${ord.orderNumber}`,
          narrow: true,
          bodyHtml: `<p style="margin:0;color:var(--ink-secondary);">Open WhatsApp with the complete itemized wholesale order summary for <strong>${escapeHtml(ord.firmName)}</strong>.</p>`,
          footHtml: `
            <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
            <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp" data-close-modal>Open WhatsApp</a>
          `,
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not prepare WhatsApp link.', 'error');
      }
    });
  });

  root.querySelectorAll('[data-cancel-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openConfirmModal('Cancel Order', 'Cancel this pending wholesale order?', () =>
        updateOrderStatus(btn.dataset.cancelOrder, 'cancelled')
      );
    });
  });

  root.querySelectorAll('[data-order-status]').forEach((sel) => {
    sel.addEventListener('change', () => updateOrderStatus(sel.dataset.orderStatus, sel.value));
  });

  root.querySelectorAll('[data-deduct-stock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ord = state.orders.find((o) => o.id === btn.dataset.deductStock);
      if (!ord) return;
      openConfirmModal(
        'Deduct Inventory Stock',
        `Subtract ${ord.totalPieces} pieces across ${ord.itemCount} styles for order ${ord.orderNumber}?`,
        () => deductStockForOrder(ord)
      );
    });
  });

  // Admin sidebar navigation
  root.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.adminTab = btn.dataset.adminTab;
      state.mobileSidebarOpen = false;
      renderApp();
    });
  });

  // Admin inventory actions
  root.querySelector('#seed-catalog-btn')?.addEventListener('click', seedStarterCatalog);
  root.querySelector('#empty-seed-catalog-btn')?.addEventListener('click', seedStarterCatalog);
  root.querySelector('#add-product-btn')?.addEventListener('click', () => openProductFormModal(null));
  root.querySelector('#empty-add-prod-btn')?.addEventListener('click', () => openProductFormModal(null));
  root.querySelector('#admin-prod-search')?.addEventListener('input', (e) => {
    state.adminProductSearch = e.target.value;
    renderApp();
  });
  root.querySelector('#admin-prod-cat')?.addEventListener('change', (e) => {
    state.adminProductCategory = e.target.value;
    renderApp();
  });

  root.querySelectorAll('[data-save-stock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.saveStock;
      const inp = root.querySelector(`[data-stock-input="${id}"]`);
      const nextStock = Math.max(0, Math.min(1000000, Math.floor(Number(inp?.value) || 0)));
      quickUpdateProduct(id, { stockQty: nextStock });
    });
  });

  root.querySelectorAll('[data-save-qtyopts]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.saveQtyopts;
      const prod = state.products.find((p) => p.id === id);
      const inp = root.querySelector(`[data-qtyopts-input="${id}"]`);
      const qtyOptions = parseQtyOptions(inp?.value || '', prod?.packSize || 6);
      quickUpdateProduct(id, { qtyOptions });
    });
  });

  root.querySelectorAll('[data-toggle-vis]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = state.products.find((p) => p.id === btn.dataset.toggleVis);
      if (prod) quickUpdateProduct(prod.id, { isVisible: !prod.isVisible });
    });
  });

  root.querySelectorAll('[data-edit-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = state.products.find((p) => p.id === btn.dataset.editProd);
      if (prod) openProductFormModal(prod);
    });
  });

  root.querySelectorAll('[data-del-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = state.products.find((p) => p.id === btn.dataset.delProd);
      if (!prod) return;
      openConfirmModal('Delete Product', `Permanently delete ${prod.name} (${prod.sku})?`, () =>
        deleteProduct(prod.id)
      );
    });
  });

  // Admin categories
  root.querySelector('#add-category-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await saveCategory({
        name: root.querySelector('#cat-name').value,
        sortOrder: root.querySelector('#cat-order').value,
        description: root.querySelector('#cat-desc').value,
      });
      e.target.reset();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create category.', 'error');
    }
  });

  root.querySelectorAll('[data-toggle-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = state.categories.find((c) => c.id === btn.dataset.toggleCat);
      if (cat) saveCategory({ ...cat, isActive: !cat.isActive }, cat.id);
    });
  });

  root.querySelectorAll('[data-del-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = state.categories.find((c) => c.id === btn.dataset.delCat);
      if (!cat) return;
      openConfirmModal('Delete Category', `Delete category "${cat.name}"?`, () => deleteCategory(cat.id));
    });
  });

  // Admin orders
  root.querySelector('#admin-take-order-btn')?.addEventListener('click', openTakeOrderModal);
  root.querySelector('#admin-order-filter')?.addEventListener('change', (e) => {
    state.adminOrderStatusFilter = e.target.value;
    renderApp();
  });

  // Admin allowed buyers
  root.querySelector('#add-buyer-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await saveAllowedBuyer({
        phone: root.querySelector('#by-phone').value,
        customerName: root.querySelector('#by-name').value,
        firmName: root.querySelector('#by-firm').value,
        city: root.querySelector('#by-city').value,
        email: root.querySelector('#by-email').value,
        gstNumber: root.querySelector('#by-gst').value,
        address: root.querySelector('#by-address').value,
        notes: root.querySelector('#by-notes').value,
      });
      e.target.reset();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save customer mobile.', 'error');
    }
  });

  root.querySelectorAll('[data-toggle-buyer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const b = state.allowedBuyers.find((x) => x.id === btn.dataset.toggleBuyer);
      if (b) toggleAllowedBuyer(b);
    });
  });

  root.querySelectorAll('[data-blacklist-buyer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const b = state.allowedBuyers.find((x) => x.id === btn.dataset.blacklistBuyer);
      if (b) openBlacklistBuyerModal(b);
    });
  });

  root.querySelectorAll('[data-del-buyer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const b = state.allowedBuyers.find((x) => x.id === btn.dataset.delBuyer);
      if (!b) return;
      openConfirmModal('Remove Allowed Customer', `Remove access for ${b.customerName} (${b.phoneE164})?`, () =>
        removeAllowedBuyer(b)
      );
    });
  });

  // Admin blacklisted numbers
  root.querySelector('#add-blacklist-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await addBlacklistedNumber({
        phone: root.querySelector('#bl-phone').value,
        labelName: root.querySelector('#bl-name').value,
        reason: root.querySelector('#bl-reason').value,
      });
      e.target.reset();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not blacklist number.', 'error');
    }
  });

  root.querySelectorAll('[data-toggle-bl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.blacklistedNumbers.find((x) => x.id === btn.dataset.toggleBl);
      if (item) toggleBlacklistedNumber(item);
    });
  });

  root.querySelectorAll('[data-del-bl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.blacklistedNumbers.find((x) => x.id === btn.dataset.delBl);
      if (!item) return;
      openConfirmModal('Remove from Blacklist', `Unblock and remove ${item.phoneE164} from Blacklisted Numbers?`, () =>
        removeBlacklistedNumber(item)
      );
    });
  });

  // Admin access records
  root.querySelector('#export-admin-csv-btn')?.addEventListener('click', exportAdminAccessCsv);
  root.querySelector('#add-admin-person-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await saveAdminAccessPerson({
        fullName: root.querySelector('#ap-name').value,
        personalPhone: root.querySelector('#ap-phone').value,
        designation: root.querySelector('#ap-role').value,
        email: root.querySelector('#ap-email').value,
        city: root.querySelector('#ap-city').value,
        idReference: root.querySelector('#ap-idref').value,
        address: root.querySelector('#ap-address').value,
        notes: root.querySelector('#ap-notes').value,
      });
      e.target.reset();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save admin access record.', 'error');
    }
  });

  root.querySelectorAll('[data-toggle-ap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = state.adminAccessPeople.find((x) => x.id === btn.dataset.toggleAp);
      if (p) toggleAdminAccessPerson(p);
    });
  });

  root.querySelectorAll('[data-del-ap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = state.adminAccessPeople.find((x) => x.id === btn.dataset.delAp);
      if (!p) return;
      openConfirmModal('Delete Record', `Remove admin access record for ${p.fullName}?`, () =>
        deleteAdminAccessPerson(p)
      );
    });
  });

  // Admin settings
  root.querySelector('#store-settings-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await saveStorefrontSettings({
        shopName: root.querySelector('#st-shop').value,
        contactPhone: root.querySelector('#st-phone').value,
        currencySymbol: root.querySelector('#st-currency').value,
        location: root.querySelector('#st-location').value,
        tagline: root.querySelector('#st-tagline').value,
        dispatchNote: root.querySelector('#st-dispatch').value,
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings.', 'error');
    }
  });

  root.querySelector('#change-pin-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await changeAdminPin(
        root.querySelector('#pin-cur').value,
        root.querySelector('#pin-new').value,
        root.querySelector('#pin-conf').value
      );
      e.target.reset();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update PIN.', 'error');
    }
  });
}

// ============================================================================
// Boot Sequence (Forces Fresh Customer OTP on Every New Visit!)
// ============================================================================
async function boot() {
  document.getElementById('drawer-backdrop')?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeDrawer();
    }
  });

  try {
    const res = await fetch('./firebase-applet-config.json', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Could not load firebase-applet-config.json.');
    }
    const cfg = await res.json();
    firebaseApp = initializeApp(cfg);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp, cfg.firestoreDatabaseId);

    // Boot connection check
    await testConnection();
    await loadPublicSettings();

    onAuthStateChanged(auth, async (user) => {
      // If a stale customer Phone Auth session somehow persisted, sign it out so OTP is required EVERY login
      if (user && user.phoneNumber && !state.session) {
        await signOut(auth);
        return;
      }

      state.firebaseUser = user;
      state.authReady = true;

      if (isOwnerFirebaseUser(user)) {
        await checkAdminPinDoc();
      } else {
        state.adminPinConfig = null;
        state.adminPinChecked = false;
      }

      state.booted = true;
      renderApp();
      if (state.drawerOpen) renderDrawer();
    });
  } catch (err) {
    state.booted = true;
    state.bootError = err instanceof Error ? err.message : 'Failed to initialize application.';
    renderApp();
  }
}

boot();
