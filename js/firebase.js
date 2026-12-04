// Firebase SDK v13.1.0 (App, Analytics, Auth, Firestore)
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-analytics.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";
import {
  getFirestore,
  deleteDoc,
  doc,
  setDoc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDjPTdoEJcWd7Y4zGkkfQmace3TXVWgNHg",
  authDomain: "tast-b91f3.firebaseapp.com",
  projectId: "tast-b91f3.firebasestorage.app".replace(".firebasestorage.app", "") === "tast-b91f3" ? "tast-b91f3" : "tast-b91f3",
  storageBucket: "tast-b91f3.firebasestorage.app",
  messagingSenderId: "129487182461",
  appId: "1:129487182461:web:8220dbc061305bf65a2f14",
  measurementId: "G-7X0N67D10R",
};

export const app = initializeApp(firebaseConfig);
let analytics = null;
try {
  analytics = getAnalytics(app);
} catch (e) {
  console.warn("Analytics skipped:", e.message);
}
export { analytics };
export const auth = getAuth(app);
export const db = getFirestore(app);

export async function registerCustomer({ fullName, phone, city, address, email, password }) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const profile = {
    uid: cred.user.uid,
    fullName,
    phone,
    city,
    address,
    email,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, "customers", cred.user.uid), profile);
  localStorage.setItem("superfit_customer", JSON.stringify({ ...profile, createdAt: Date.now() }));
  return profile;
}

export async function loginCustomer(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const snap = await getDoc(doc(db, "customers", cred.user.uid));
  const profile = snap.exists() ? snap.data() : { uid: cred.user.uid, email };
  localStorage.setItem("superfit_customer", JSON.stringify(profile));
  return profile;
}

export async function logoutCustomer() {
  await signOut(auth);
  localStorage.removeItem("superfit_customer");
}

export async function saveNewsletter(email) {
  await addDoc(collection(db, "newsletter"), {
    email,
    subscribedAt: serverTimestamp(),
  });
}

export async function saveOrder(items, extra = {}) {
  const user = auth.currentUser;
  const cached = JSON.parse(localStorage.getItem("superfit_customer") || "null");
  const orderNo = extra.id || ("SF-" + Date.now().toString(36).toUpperCase().slice(-6));
  const order = cleanObj({
    id: orderNo,
    uid: user ? user.uid : "guest",
    customerEmail: user ? user.email : (cached?.email || "guest"),
    items,
    status: "New",
    createdAtMs: Date.now(),
    ...extra,
    id: orderNo,
  });
  await setDoc(doc(db, "orders", orderNo), { ...order, createdAt: serverTimestamp() });
  return orderNo;
}
export async function syncCatalogSnapshot(products) {
  try {
    await setDoc(doc(db, "store_meta", "catalog_v1"), {
      count: products.length,
      items: products.slice(0, 30),
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (e) {
    console.warn("Catalog sync note:", e.message);
  }
}

export function watchAuth(cb) {
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      cb(null);
      return;
    }
    try {
      const snap = await getDoc(doc(db, "customers", user.uid));
      cb(snap.exists() ? snap.data() : { uid: user.uid, email: user.email });
    } catch {
      cb({ uid: user.uid, email: user.email });
    }
  });
}

// Expose bridge for classic app.js
window.SuperFitFirebase = {
  registerCustomer,
  loginCustomer,
  logoutCustomer,
  saveNewsletter,
  saveOrder,
  syncCatalogSnapshot,
  watchAuth,
};

import {
  getDocs,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

export async function fetchOrders() {
  try {
    const snap = await getDocs(collection(db, "orders"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("fetchOrders:", e.message);
    return [];
  }
}

export async function updateOrderStatus(orderId, status) {
  await updateDoc(doc(db, "orders", orderId), { status, updatedAt: serverTimestamp() });
}

export async function fetchCustomers() {
  try {
    const snap = await getDocs(collection(db, "customers"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("fetchCustomers:", e.message);
    return [];
  }
}

export async function fetchProducts() {
  try {
    const snap = await getDocs(collection(db, "products"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("fetchProducts:", e.message);
    return [];
  }
}

export async function saveProduct(product) {
  if (product.id && !product.id.startsWith("local-")) {
    await setDoc(doc(db, "products", product.id), { ...product, updatedAt: serverTimestamp() }, { merge: true });
    return product.id;
  }
  const ref = await addDoc(collection(db, "products"), { ...product, createdAt: serverTimestamp() });
  return ref.id;
}

export async function updateProductPrice(productId, price) {
  await setDoc(doc(db, "products", productId), { price, updatedAt: serverTimestamp() }, { merge: true });
}


// ===================================================================
//  Admin / store management API
// ===================================================================
import { SITE_CONFIG } from "./config.js";

export function cleanObj(o) {
  return JSON.parse(JSON.stringify(o, (k, v) => (v === undefined ? null : v)));
}
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch { return d; } };
const lsSet = (k, v) => localStorage.setItem(k, JSON.stringify(v));
export const ms = (t) => (t && t.toMillis ? t.toMillis() : (typeof t === "number" ? t : (t?.seconds ? t.seconds * 1000 : 0)));

async function listAll(col) {
  const snap = await getDocs(collection(db, col));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
}

// ---- Admin auth (username/password with local + Firestore sync) ----
const CREDS_KEY = "superfit_admin_creds";
const SESSION_KEY = "superfit_admin_session";

export async function fetchAdminCreds() {
  let remote = null;
  try {
    const s = await Promise.race([
      getDoc(doc(db, "settings", "admin_auth")),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 2500)),
    ]);
    if (s.exists()) remote = s.data();
  } catch {}
  const local = lsGet(CREDS_KEY, null);
  const creds = {
    username: (remote?.username || local?.username || SITE_CONFIG.DEFAULT_ADMIN.username).trim(),
    password: String(remote?.password ?? local?.password ?? SITE_CONFIG.DEFAULT_ADMIN.password),
  };
  lsSet(CREDS_KEY, creds);
  return creds;
}

export async function saveAdminCreds({ username, password }) {
  const creds = { username: String(username).trim(), password: String(password) };
  lsSet(CREDS_KEY, creds);
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: creds.username, at: Date.now() }));
  try {
    await setDoc(doc(db, "settings", "admin_auth"), cleanObj({ ...creds, updatedAt: Date.now() }), { merge: true });
  } catch {}
  return creds;
}

export async function adminLogin(username, password) {
  const creds = await fetchAdminCreds();
  if (String(username).trim().toLowerCase() === creds.username.toLowerCase() && String(password) === creds.password) {
    const sess = { username: creds.username, email: creds.username, at: Date.now() };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    return sess;
  }
  throw new Error("INVALID_CREDENTIALS");
}

export async function adminLogout() {
  sessionStorage.removeItem(SESSION_KEY);
  try { await signOut(auth); } catch {}
}

export function getAdminSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
}

// ---- Settings ----
export async function fetchSettings() {
  let remote = null;
  try { const s = await getDoc(doc(db, "settings", "store")); if (s.exists()) remote = s.data(); } catch {}
  return { ...SITE_CONFIG.DEFAULT_SETTINGS, ...lsGet("superfit_settings", {}), ...(remote || {}) };
}
export async function saveSettings(s) {
  lsSet("superfit_settings", s);
  try { await setDoc(doc(db, "settings", "store"), cleanObj({ ...s, updatedAt: Date.now() }), { merge: true }); } catch {}
}

// ---- Products ----
export async function fetchCatalog() {
  let remote = null;
  try { remote = await listAll("products"); } catch (e) { console.warn("fetchCatalog remote:", e.message); }
  const local = lsGet("superfit_dash_products", []);
  if (remote && remote.length) {
    // Prefer Firestore live data so every device sees the latest images/prices immediately
    const map = new Map();
    remote.forEach((p) => map.set(p.id, p));
    local.forEach((p) => {
      if (!map.has(p.id) && p.localOnly) map.set(p.id, p);
    });
    const merged = [...map.values()];
    lsSet("superfit_dash_products", merged);
    return merged;
  }
  return local;
}
export function watchCatalog(cb) {
  try {
    return onSnapshot(collection(db, "products"), (snap) => {
      const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
      if (list.length) {
        lsSet("superfit_dash_products", list);
        cb(list);
      }
    }, (e) => console.warn("watchCatalog:", e.message));
  } catch (e) {
    console.warn("watchCatalog init:", e.message);
    return () => {};
  }
}
export async function upsertProduct(p) {
  const clean = cleanObj({ ...p, updatedAtMs: Date.now() });
  delete clean.localOnly;
  let synced = false;
  let error = "";
  try {
    // Full document write so old img2 / stale fields are completely overwritten
    await setDoc(doc(db, "products", clean.id), clean);
    synced = true;
  } catch (e) {
    error = e?.code || e?.message || String(e);
    console.warn("Firestore product sync failed:", error);
  }
  const local = lsGet("superfit_dash_products", []);
  const savedLocal = synced ? clean : { ...clean, localOnly: true };
  const i = local.findIndex((x) => x.id === clean.id);
  if (i >= 0) local[i] = savedLocal; else local.unshift(savedLocal);
  lsSet("superfit_dash_products", local);
  return { synced, error };
}
export async function removeProduct(id) {
  const local = lsGet("superfit_dash_products", []).filter((x) => x.id !== id);
  lsSet("superfit_dash_products", local);
  try { await deleteDoc(doc(db, "products", id)); } catch {}
}

// ---- Orders ----
export async function fetchAllOrders() { try { return await listAll("orders"); } catch { return []; } }
export async function patchOrder(id, patch) {
  try { await setDoc(doc(db, "orders", id), cleanObj({ ...patch, updatedAtMs: Date.now() }), { merge: true }); } catch {}
}
export async function removeOrder(id) {
  try { await deleteDoc(doc(db, "orders", id)); } catch {}
}

// ---- Customers / newsletter ----
export async function fetchAllCustomers() { try { return await listAll("customers"); } catch { return []; } }
export async function removeCustomer(id) { try { await deleteDoc(doc(db, "customers", id)); } catch {} }
export async function fetchNewsletterList() { try { return await listAll("newsletter"); } catch { return []; } }
export async function removeNewsletter(id) { try { await deleteDoc(doc(db, "newsletter", id)); } catch {} }

// ---- Coupons ----
export async function fetchCoupons() {
  let remote = [];
  try { remote = await listAll("coupons"); } catch {}
  const local = lsGet("superfit_coupons", []);
  const map = new Map();
  remote.forEach((c) => map.set(c.id || c.code, c));
  local.forEach((c) => map.set(c.id || c.code, c));
  return [...map.values()];
}
export async function upsertCoupon(c) {
  const code = c.code.toUpperCase().trim();
  const clean = cleanObj({ ...c, code, id: code });
  const local = lsGet("superfit_coupons", []);
  const i = local.findIndex((x) => (x.id || x.code) === code);
  if (i >= 0) local[i] = clean; else local.unshift(clean);
  lsSet("superfit_coupons", local);
  try { await setDoc(doc(db, "coupons", code), clean, { merge: true }); } catch {}
}
export async function removeCoupon(code) {
  lsSet("superfit_coupons", lsGet("superfit_coupons", []).filter((x) => (x.id || x.code) !== code));
  try { await deleteDoc(doc(db, "coupons", code)); } catch {}
}
export async function findCoupon(code) {
  const key = String(code).toUpperCase().trim();
  const local = lsGet("superfit_coupons", []).find((x) => (x.id || x.code) === key);
  if (local) return local;
  try {
    const s = await getDoc(doc(db, "coupons", key));
    return s.exists() ? { ...s.data(), id: s.id } : null;
  } catch { return null; }
}
export async function bumpCouponUse(code) {
  try {
    const c = await findCoupon(code);
    if (c) await upsertCoupon({ ...c, used: (c.used || 0) + 1 });
  } catch {}
}

// Extend the classic-script bridge
Object.assign(window.SuperFitFirebase, { fetchSettings, fetchCatalog, findCoupon, bumpCouponUse });