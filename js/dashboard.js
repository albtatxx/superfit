// Super Fit Admin Dashboard - core, overview, orders
import * as FB from "./firebase.js?v=4";
import { DEFAULT_CATALOG } from "./catalog.js";
import { SITE_CONFIG } from "./config.js";

// ====================================================================
//  Helpers
// ====================================================================
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const num = (s) => parseFloat(String(s ?? "0").replace(/[^0-9.\-]/g, "")) || 0;
export const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch { return d; } };
export const lsSet = (k, v) => localStorage.setItem(k, JSON.stringify(v));
export const STATUSES = ["New", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled", "Returned"];
const isAr = () => (window.SFPrefs ? window.SFPrefs.getLang() === "ar" : true);
const L = (ar, en) => (isAr() ? ar : en);
const ST_AR = { New: "جديد", Confirmed: "مؤكد", Processing: "قيد التجهيز", Shipped: "تم الشحن", Delivered: "تم التسليم", Cancelled: "ملغي", Returned: "مرتجع" };
const stLabel = (s) => (isAr() ? (ST_AR[s] || s) : s);

function applyDashChrome() {
  const ar = isAr();
  document.title = ar ? "سوبر فيت — لوحة التحكم" : "Super Fit — Admin Dashboard";
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set("gateTitle", ar ? "لوحة تحكم الإدارة" : "ADMIN DASHBOARD");
  set("gateSub", ar ? "سجّل الدخول لإدارة المتجر والطلبات والمنتجات." : "Sign in to manage orders, products and store settings.");
  set("gateUserLbl", ar ? "اسم المستخدم" : "Username");
  const uIn = document.getElementById("gUser"); if (uIn) uIn.placeholder = ar ? "اسم المستخدم" : "Username";
  set("gatePassLbl", ar ? "كلمة المرور" : "Password");
  set("gBtn", ar ? "تسجيل الدخول" : "Sign in");
  set("gateBack", ar ? "→ العودة للمتجر" : "← Back to store");
  set("sideSub", ar ? "لوحة تحكم سوبر فيت" : "Super Fit Admin Panel");
  set("logoutBtn", ar ? "تسجيل الخروج" : "Sign out");
  set("syncLbl", ar ? "تحديث" : "Sync");
  set("viewStoreBtn", ar ? "عرض المتجر ↗" : "View Store ↗");
}
window.addEventListener("sf:lang", () => { applyDashChrome(); if (state.user) render(); });
document.addEventListener("DOMContentLoaded", applyDashChrome);

const DEDUCT = ["Confirmed", "Processing", "Shipped", "Delivered"];
const ICON = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V11z"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 8M22 21c0-3-2-5-5-5.7"/></svg>',
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12l-8 8-9-9V3h8l9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2 0 0 0-2.5-1.5c-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2A2.5 2 0 0 1 9.5 15M12 6v1.5M12 16.5V18"/></svg>',
};

export const state = { user: null, orders: [], customers: [], products: [], coupons: [], newsletter: [], admins: [], settings: { ...SITE_CONFIG.DEFAULT_SETTINGS }, seeded: false, view: "overview", knownOrders: null };
const cur = () => state.settings.currency || "LE";
export const money = (n) => `${cur()} ${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fdate = (ms) => (ms ? new Date(ms).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-");
export const fday = (ms) => (ms ? new Date(ms).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-");

export function toast(msg, type = "ok") {
  const t = document.createElement("div");
  t.className = "toast " + (type === "ok" ? "" : type);
  t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), type === "err" ? 6000 : 3200);
}
const busy = (on) => $("#loader").classList.toggle("on", on);
function fail(e, what) {
  console.error(what, e);
  const m = String(e?.message || e);
  toast(`${what}: ${m}`, "err");
}

export function openModal(html, { large = false } = {}) {
  $("#modal").className = "modal" + (large ? " lg" : "");
  $("#modal").innerHTML = html;
  $("#modalBg").classList.add("on");
  $("#modal").querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
}
export function closeModal() { $("#modalBg").classList.remove("on"); $("#modal").innerHTML = ""; }
$("#modalBg").addEventListener("mousedown", (e) => { if (e.target.id === "modalBg") closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

export function download(name, text, type = "text/csv") {
  const blob = new Blob(["\ufeff" + text], { type: type + ";charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function toCSV(rows) {
  return rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
}
const waLink = (phone, text = "") => `https://wa.me/${String(phone || "").replace(/\D/g, "").replace(/^0/, "20")}${text ? "?text=" + encodeURIComponent(text) : ""}`;
export { waLink, ICON, DEDUCT };

// ====================================================================
//  Data loading
// ====================================================================
const localOrders = () => lsGet("superfit_dash_orders", []);

function normOrder(o) {
  const items = (o.items || []).map((i) => ({ qty: 1, ...i }));
  const subtotal = o.subtotal ?? items.reduce((s, i) => s + num(i.price) * (i.qty || 1), 0);
  const total = o.total ?? o.totalNum ?? subtotal + (o.shipping || 0) - (o.discount || 0);
  return {
    ...o, items, subtotal, total,
    discount: o.discount || 0, shipping: o.shipping || 0,
    status: o.status || "New",
    createdAtMs: o.createdAtMs || FB.ms(o.createdAt) || (typeof o.createdAt === "number" ? o.createdAt : 0),
    customerName: o.customerName || o.fullName || "",
    customerEmail: o.customerEmail && o.customerEmail !== "guest" ? o.customerEmail : "",
    paymentMethod: o.paymentMethod || "Cash on Delivery",
  };
}

export async function loadAll(silent = false) {
  if (!silent) busy(true);
  try {
    const [orders, customers, catalog, coupons, news, settings, adminCreds] = await Promise.all([
      FB.fetchAllOrders().catch((e) => { fail(e, "Loading orders"); return []; }),
      FB.fetchAllCustomers().catch(() => []),
      FB.fetchCatalog().catch(() => []),
      FB.fetchCoupons().catch(() => []),
      FB.fetchNewsletterList().catch(() => []),
      FB.fetchSettings().catch(() => state.settings),
      FB.fetchAdminCreds().catch(() => SITE_CONFIG.DEFAULT_ADMIN),
    ]);
    // orders: merge remote + local-only, de-duplicate by id
    const map = new Map();
    orders.forEach((o) => map.set(o.id, normOrder(o)));
    localOrders().forEach((o) => { if (!map.has(o.id)) map.set(o.id, normOrder({ ...o, localOnly: true })); });
    state.orders = [...map.values()].sort((a, b) => b.createdAtMs - a.createdAtMs);
    state.customers = customers.map((c) => ({ ...c, createdAtMs: FB.ms(c.createdAt) || c.createdAtMs || 0, registered: true }));
    state.seeded = catalog.length > 0;
    const byId = new Map(catalog.map((p) => [p.id, p]));
    state.products = [...DEFAULT_CATALOG.filter((d) => !byId.has(d.id)).map((d) => ({ ...d })), ...catalog.filter((p) => !p.deleted && p.title && p.cat && p.img)];
    state.coupons = coupons;
    state.newsletter = news.map((n) => ({ ...n, subscribedAtMs: FB.ms(n.subscribedAt) }));
    state.settings = settings;
    state.adminCreds = adminCreds;
    // notify about brand-new orders
    const ids = new Set(state.orders.map((o) => o.id));
    if (state.knownOrders) {
      const fresh = state.orders.filter((o) => !state.knownOrders.has(o.id));
      if (fresh.length) { toast(`\uD83D\uDD14 ${fresh.length} new order${fresh.length > 1 ? "s" : ""} received!`, "info"); beep(); }
    }
    state.knownOrders = ids;
    render();
  } finally { if (!silent) busy(false); }
}
function beep() {
  try { const a = new (window.AudioContext || window.webkitAudioContext)(); const o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.value = 0.08; o.start(); o.stop(a.currentTime + 0.18); } catch {}
}

// derived customers (registered + guests from orders)
export function buildCustomers() {
  const map = new Map();
  const key = (x) => (x.phone || "").replace(/\D/g, "") || (x.email || "").toLowerCase() || x.id;
  state.customers.forEach((c) => map.set(key(c), { ...c, orders: [], spent: 0 }));
  state.orders.forEach((o) => {
    const k = key({ phone: o.phone, email: o.customerEmail, id: o.id });
    if (!map.has(k)) map.set(k, { id: "guest-" + k, fullName: o.customerName, phone: o.phone, email: o.customerEmail, city: o.city, address: o.address, createdAtMs: o.createdAtMs, registered: false, orders: [], spent: 0 });
    const c = map.get(k);
    c.orders.push(o);
    if (!["Cancelled", "Returned"].includes(o.status)) c.spent += o.total;
    if (!c.fullName) c.fullName = o.customerName;
  });
  return [...map.values()].sort((a, b) => b.spent - a.spent);
}

// ====================================================================
//  Navigation & rendering
// ====================================================================
const VIEWS = [
  { id: "overview", label: "Overview", ar: "نظرة عامة", icon: "home", title: "Overview", titleAr: "نظرة عامة" },
  { id: "orders", label: "Orders", ar: "الطلبات", icon: "bag", title: "Orders Management", titleAr: "إدارة الطلبات" },
  { id: "products", label: "Products", ar: "المنتجات", icon: "box", title: "Products & Inventory", titleAr: "المنتجات والمخزون" },
  { id: "customers", label: "Customers", ar: "العملاء", icon: "users", title: "Customers", titleAr: "العملاء" },
  { id: "coupons", label: "Coupons", ar: "الكوبونات", icon: "tag", title: "Discount Coupons", titleAr: "كوبونات الخصم" },
  { id: "newsletter", label: "Subscribers", ar: "المشتركين", icon: "mail", title: "Newsletter Subscribers", titleAr: "المشتركين في النشرة" },
  { id: "settings", label: "Settings", ar: "الإعدادات", icon: "cog", title: "Store Settings & Admins", titleAr: "إعدادات المتجر والأدمنز" },
];
export function register(id, fn) { (window.__sfRenderers = window.__sfRenderers || {})[id] = fn; }

function renderNav() {
  const newCount = state.orders.filter((o) => o.status === "New").length;
  $("#nav").innerHTML = `<div class="nav-sec">${L("القائمة الرئيسية", "Main")}</div>` + VIEWS.map((v) =>
    `<button data-view="${v.id}" class="${state.view === v.id ? "active" : ""}">${ICON[v.icon]}<span>${isAr() ? v.ar : v.label}</span>${v.id === "orders" ? `<span class="count ${newCount ? "on" : ""}">${newCount}</span>` : ""}</button>`).join("");
  $$("#nav button").forEach((b) => b.addEventListener("click", () => go(b.dataset.view)));
}
export function go(view) {
  state.view = view; location.hash = view; $("#sidebar").classList.remove("open"); render();
}
export function render() {
  renderNav();
  const v = VIEWS.find((x) => x.id === state.view) || VIEWS[0];
  $("#pageTitle").textContent = isAr() ? v.titleAr : v.title;
  $("#pageSub").textContent = isAr() ? `${state.orders.length} طلب \u2022 ${state.products.length} منتج \u2022 ${buildCustomers().length} عميل` : `${state.orders.length} orders \u2022 ${state.products.length} products \u2022 ${buildCustomers().length} customers`;
  $$(".view").forEach((s) => s.classList.toggle("on", s.id === "v-" + v.id));
  window.__sfRenderers[v.id]?.($("#v-" + v.id));
}

// ====================================================================
//  Overview
// ====================================================================
let period = 14;
const live = (o) => !["Cancelled", "Returned"].includes(o.status);
const STATUS_COLORS = { New: "#FBBF24", Confirmed: "#60A5FA", Processing: "#A78BFA", Shipped: "#D4AF37", Delivered: "#4ADE80", Cancelled: "#F87171", Returned: "#FB923C" };

register("overview", (el) => {
  const now = Date.now(), DAY = 86400000;
  const inRange = (o, from, to) => o.createdAtMs >= from && o.createdAtMs < to;
  const cur_ = state.orders.filter((o) => inRange(o, now - period * DAY, now + DAY));
  const prev = state.orders.filter((o) => inRange(o, now - 2 * period * DAY, now - period * DAY));
  const rev = (list) => list.filter(live).reduce((s, o) => s + o.total, 0);
  const revNow = rev(cur_), revPrev = rev(prev);
  const delta = (a, b) => (b ? (((a - b) / b) * 100).toFixed(0) : a ? 100 : 0);
  const dTag = (a, b) => { const d = delta(a, b); return `<b class="${d >= 0 ? "up" : "down"}">${d >= 0 ? "\u25B2" : "\u25BC"} ${Math.abs(d)}%</b> vs previous ${period}d`; };
  const aov = cur_.filter(live).length ? revNow / cur_.filter(live).length : 0;
  const pending = state.orders.filter((o) => o.status === "New").length;
  const low = state.products.filter((p) => Number(p.stock) <= (state.settings.lowStockLevel ?? 5));
  const custs = buildCustomers();

  // daily bars
  const days = [];
  for (let i = period - 1; i >= 0; i--) { const d = new Date(now - i * DAY); d.setHours(0, 0, 0, 0); days.push(d.getTime()); }
  const series = days.map((d) => ({ d, v: state.orders.filter((o) => live(o) && o.createdAtMs >= d && o.createdAtMs < d + DAY).reduce((s, o) => s + o.total, 0) }));
  const max = Math.max(...series.map((s) => s.v), 1);
  const bars = series.map((s) => `<div class="bar"><div class="b" style="height:${Math.max(2, (s.v / max) * 100)}%" data-tip="${esc(money(s.v))}"></div><span>${new Date(s.d).getDate()}</span></div>`).join("");

  // status donut
  const counts = STATUSES.map((s) => ({ s, n: state.orders.filter((o) => o.status === s).length })).filter((x) => x.n);
  const totalN = counts.reduce((a, b) => a + b.n, 0) || 1;
  let acc = 0; const R = 54, C = 2 * Math.PI * R;
  const arcs = counts.map((x) => { const len = (x.n / totalN) * C; const el_ = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${STATUS_COLORS[x.s]}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-acc}" transform="rotate(-90 70 70)"/>`; acc += len; return el_; }).join("");

  // top products
  const tp = new Map();
  state.orders.filter(live).forEach((o) => o.items.forEach((i) => { const k = i.title; const e = tp.get(k) || { title: k, img: i.img, qty: 0, rev: 0 }; e.qty += i.qty || 1; e.rev += num(i.price) * (i.qty || 1); tp.set(k, e); }));
  const top = [...tp.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
  const topMax = top[0]?.qty || 1;

  // top cities
  const cities = new Map(); state.orders.filter(live).forEach((o) => cities.set(o.city || "Unknown", (cities.get(o.city || "Unknown") || 0) + 1));
  const topCities = [...cities.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  el.innerHTML = `
    <div class="toolbar"><div class="grow"><strong style="font-size:15px">Welcome back &#128081;</strong> <span class="hint">Here is what is happening in your store.</span></div>
      <select id="period" class="inline"><option value="7">Last 7 days</option><option value="14">Last 14 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></div>
    <div class="grid g4">
      <div class="card kpi"><div class="ico">${ICON.money}</div><div class="lbl">Revenue</div><div class="val">${money(revNow)}</div><div class="delta">${dTag(revNow, revPrev)}</div></div>
      <div class="card kpi"><div class="ico">${ICON.bag}</div><div class="lbl">Orders</div><div class="val">${cur_.length}</div><div class="delta">${dTag(cur_.length, prev.length)}</div></div>
      <div class="card kpi"><div class="ico">${ICON.tag}</div><div class="lbl">Avg. order value</div><div class="val">${money(aov)}</div><div class="delta">${pending} order(s) awaiting confirmation</div></div>
      <div class="card kpi"><div class="ico">${ICON.users}</div><div class="lbl">Customers</div><div class="val">${custs.length}</div><div class="delta">${state.newsletter.length} newsletter subscribers</div></div>
    </div>
    <div class="grid g-2-1 mt">
      <div class="card"><h3>Revenue &mdash; last ${period} days <span class="tools"><span class="tag">${money(revNow)}</span></span></h3><div class="bars">${bars}</div></div>
      <div class="card"><h3>Orders by status</h3>
        <div class="donut-wrap"><svg width="140" height="140" viewBox="0 0 140 140">${arcs || '<circle r="54" cx="70" cy="70" fill="none" stroke="#26262A" stroke-width="22"/>'}<text x="70" y="68" text-anchor="middle" fill="#F3EFE7" font-size="26" font-weight="700">${state.orders.length}</text><text x="70" y="86" text-anchor="middle" fill="#9A978F" font-size="11">ORDERS</text></svg>
        <div class="legend">${counts.map((x) => `<div><i style="background:${STATUS_COLORS[x.s]}"></i>${x.s}<b>${x.n}</b></div>`).join("") || '<span class="hint">No orders yet</span>'}</div></div></div>
    </div>
    <div class="grid g3 mt">
      <div class="card"><h3>Recent orders <span class="tools"><button class="btn sm" data-go="orders">View all</button></span></h3>
        ${state.orders.slice(0, 6).map((o) => `<div class="list-row"><div class="grow"><strong>${esc(o.id)} &bull; ${esc(o.customerName || "Guest")}</strong><span class="hint">${fdate(o.createdAtMs)}</span></div><div style="text-align:right"><b>${money(o.total)}</b><br><span class="pill s-${o.status}">${o.status}</span></div></div>`).join("") || '<div class="empty">No orders yet</div>'}</div>
      <div class="card"><h3>Best sellers</h3>
        ${top.map((p) => `<div class="list-row"><img class="thumb" style="width:36px;height:46px" src="${esc(p.img || "")}" onerror="this.style.visibility='hidden'"><div class="grow"><strong>${esc(p.title)}</strong><span class="hint">${p.qty} sold &bull; ${money(p.rev)}</span><div class="progress"><i style="width:${(p.qty / topMax) * 100}%"></i></div></div></div>`).join("") || '<div class="empty">No sales yet</div>'}</div>
      <div class="card"><h3>Stock alerts <span class="tools"><button class="btn sm" data-go="products">Manage</button></span></h3>
        ${low.slice(0, 6).map((p) => `<div class="list-row"><img class="thumb" style="width:36px;height:46px" src="${esc(p.img || "")}"><div class="grow"><strong>${esc(p.title)}</strong><span class="hint">${esc(p.cat)}</span></div><span class="tag ${Number(p.stock) <= 0 ? "bad" : "warn"}">${Number(p.stock) <= 0 ? "Sold out" : p.stock + " left"}</span></div>`).join("") || '<div class="empty">All products are well stocked &#10003;</div>'}
        <h3 style="margin-top:18px">Top cities</h3>
        ${topCities.map(([c, n]) => `<div class="list-row"><div class="grow"><strong>${esc(c)}</strong></div><b>${n}</b></div>`).join("") || '<span class="hint">No data</span>'}</div>
    </div>`;
  $("#period", el).value = String(period);
  $("#period", el).addEventListener("change", (e) => { period = Number(e.target.value); render(); });
  $$("[data-go]", el).forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));
});

// ====================================================================
//  Orders
// ====================================================================
const ofilter = { q: "", status: "all", range: "all" };
const selected = new Set();

function filteredOrders() {
  const now = Date.now(), DAY = 86400000;
  const q = ofilter.q.toLowerCase().trim();
  return state.orders.filter((o) => {
    if (ofilter.status !== "all" && o.status !== ofilter.status) return false;
    if (ofilter.range === "today" && o.createdAtMs < new Date().setHours(0, 0, 0, 0)) return false;
    if (["7", "30"].includes(ofilter.range) && o.createdAtMs < now - Number(ofilter.range) * DAY) return false;
    if (q && !`${o.id} ${o.customerName} ${o.phone} ${o.customerEmail} ${o.city} ${o.items.map((i) => i.title).join(" ")}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

register("orders", (el) => {
  const list = filteredOrders();
  const sumLive = list.filter(live).reduce((s, o) => s + o.total, 0);
  const tabs = ["all", ...STATUSES].map((s) => `<button class="btn sm ${ofilter.status === s ? "primary" : ""}" data-st="${s}">${s === "all" ? "All" : s} <span style="opacity:.6">${s === "all" ? state.orders.length : state.orders.filter((o) => o.status === s).length}</span></button>`).join("");
  el.innerHTML = `
    <div class="toolbar" style="flex-wrap:wrap">${tabs}</div>
    <div class="toolbar">
      <input class="search" id="oq" placeholder="Search order #, customer, phone, city, product..." value="${esc(ofilter.q)}">
      <select id="orange" class="inline"><option value="all">All time</option><option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select>
      <span class="grow"></span>
      <span class="tag">${list.length} orders &bull; ${money(sumLive)}</span>
      <button class="btn" id="oexport">&#11015; Export CSV</button>
    </div>
    <div class="bulkbar ${selected.size ? "on" : ""}" id="obulk"><span>${selected.size} selected</span>
      <select id="obulkSt"><option value="">Change status to...</option>${STATUSES.map((s) => `<option>${s}</option>`).join("")}</select>
      <button class="btn sm" id="obulkApply">Apply</button><button class="btn sm danger" id="obulkDel">Delete</button><button class="btn sm" id="obulkClear">Clear</button></div>
    <div class="table-wrap"><table><thead><tr><th style="width:34px"><input type="checkbox" id="oall"></th><th>Order / الطلب</th><th>Customer &amp; Phone / العميل والهاتف</th><th>Address / العنوان</th><th>Items / المنتجات</th><th>Total / الإجمالي</th><th>Status / الحالة</th><th></th></tr></thead><tbody>
      ${list.map((o) => `<tr data-id="${esc(o.id)}">
        <td><input type="checkbox" class="osel" data-id="${esc(o.id)}" ${selected.has(o.id) ? "checked" : ""}></td>
        <td><strong>${esc(o.id)}</strong><div class="sub">${fdate(o.createdAtMs)}</div></td>
        <td><strong>${esc(o.customerName || "-")}</strong><div class="sub">${o.phone ? `<a href="tel:${esc(o.phone)}" style="color:var(--gold);font-weight:700">${esc(o.phone)}</a> &nbsp;<a class="tag ok" target="_blank" href="${waLink(o.phone, `مرحباً ${o.customerName || ""}، معك سوبر فيت بخصوص طلبك رقم ${o.id}.`)}">WhatsApp</a>` : "-"}</div></td>
        <td><strong>${esc(o.city || "-")}</strong><div class="sub">${esc(o.address || "-")}${o.notes ? `<br><span style="color:var(--gold)">${esc(o.notes)}</span>` : ""}</div></td>
        <td>${o.items.slice(0, 3).map((i) => `<img class="thumb" style="width:30px;height:38px;display:inline-block;margin-right:3px" src="${esc(i.img || "")}" title="${esc(i.title)}" onerror="this.style.display='none'">`).join("")}<div class="sub">${o.items.map((i) => `${esc(i.title)} (${esc(i.size || "-")})`).slice(0, 2).join("، ")}${o.items.length > 2 ? ` +${o.items.length - 2}` : ""}</div></td>
        <td><strong>${money(o.total)}</strong>${o.discount ? `<div class="sub">- ${money(o.discount)} ${esc(o.coupon || "")}</div>` : ""}<div class="sub">${esc(o.paymentMethod)}</div></td>
        <td><select class="inline ost" data-id="${esc(o.id)}">${STATUSES.map((s) => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></td>
        <td><div class="row-actions"><button class="btn sm" data-view="${esc(o.id)}">View</button><button class="btn sm" data-print="${esc(o.id)}" title="Print invoice">&#128424;</button><button class="btn sm danger" data-del="${esc(o.id)}">&times;</button></div></td></tr>`).join("") || `<tr><td colspan="8"><div class="empty">No orders match your filters.</div></td></tr>`}
    </tbody></table></div>`;
  $("#orange", el).value = ofilter.range;
  $$("[data-st]", el).forEach((b) => b.addEventListener("click", () => { ofilter.status = b.dataset.st; selected.clear(); render(); }));
  $("#oq", el).addEventListener("input", (e) => { ofilter.q = e.target.value; const pos = e.target.selectionStart; render(); const i = $("#oq"); i.focus(); i.setSelectionRange(pos, pos); });
  $("#orange", el).addEventListener("change", (e) => { ofilter.range = e.target.value; render(); });
  $("#oexport", el).addEventListener("click", () => exportOrders(list));
  $("#oall", el).addEventListener("change", (e) => { list.forEach((o) => (e.target.checked ? selected.add(o.id) : selected.delete(o.id))); render(); });
  $$(".osel", el).forEach((c) => c.addEventListener("change", () => { c.checked ? selected.add(c.dataset.id) : selected.delete(c.dataset.id); render(); }));
  $$(".ost", el).forEach((s) => s.addEventListener("change", () => setStatus(s.dataset.id, s.value)));
  $$("[data-view]", el).forEach((b) => b.addEventListener("click", () => orderModal(b.dataset.view)));
  $$("[data-print]", el).forEach((b) => b.addEventListener("click", () => printInvoice(b.dataset.print)));
  $$("[data-del]", el).forEach((b) => b.addEventListener("click", () => deleteOrders([b.dataset.del])));
  $("#obulkClear", el).addEventListener("click", () => { selected.clear(); render(); });
  $("#obulkApply", el).addEventListener("click", async () => { const st = $("#obulkSt").value; if (!st) return toast("Choose a status first", "err"); for (const id of [...selected]) await setStatus(id, st, true); selected.clear(); toast("Status updated for selected orders"); render(); });
  $("#obulkDel", el).addEventListener("click", () => deleteOrders([...selected]));
});

function exportOrders(list) {
  const rows = [["Order", "Date", "Customer", "Phone", "Email", "City", "Address", "Items", "Subtotal", "Discount", "Coupon", "Shipping", "Total", "Payment", "Status", "Notes"]];
  list.forEach((o) => rows.push([o.id, fdate(o.createdAtMs), o.customerName, o.phone, o.customerEmail, o.city, o.address, o.items.map((i) => `${i.title} (${i.size || "-"}) x${i.qty || 1}`).join(" | "), o.subtotal, o.discount, o.coupon || "", o.shipping, o.total, o.paymentMethod, o.status, o.notes || ""]));
  download(`superfit-orders-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows));
}

async function persistOrder(o, patch) {
  Object.assign(o, patch);
  const locals = localOrders();
  const i = locals.findIndex((x) => x.id === o.id);
  if (i >= 0) { locals[i] = { ...locals[i], ...patch }; lsSet("superfit_dash_orders", locals); }
  if (!o.localOnly) await FB.patchOrder(o.id, patch);
  else {
    // try to promote a local order to the cloud
    try { await FB.patchOrder(o.id, { ...o, localOnly: undefined, ...patch }); o.localOnly = false; } catch {}
  }
}

async function adjustStock(order, wasDeducted, willDeduct) {
  if (wasDeducted === willDeduct) return;
  const dir = willDeduct ? -1 : 1;
  for (const it of order.items) {
    const p = state.products.find((x) => (it.pid && x.id === it.pid) || x.title === it.title.replace(/ \(Full Outfit\)$/, ""));
    if (!p) continue;
    p.stock = Math.max(0, Number(p.stock || 0) + dir * (it.qty || 1));
    try { await ensureSeeded(); await FB.upsertProduct(p); } catch (e) { console.warn("stock sync", e); }
  }
}

export async function setStatus(id, status, silent = false) {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.status === status) return;
  try {
    const was = DEDUCT.includes(o.status), will = DEDUCT.includes(status);
    const base = o.history && o.history.length ? o.history : [{ status: "New", at: o.createdAtMs }];
    const history = [...base, { status, at: Date.now(), by: state.user?.email || "admin" }];
    await persistOrder(o, { status, history, stockDeducted: will });
    await adjustStock(o, was, will);
    if (!silent) { toast(`Order ${id} marked as ${status}`); render(); }
  } catch (e) { fail(e, "Updating order"); render(); }
}

async function deleteOrders(ids) {
  if (!ids.length || !confirm(`Delete ${ids.length} order(s) permanently? This cannot be undone.`)) return;
  try {
    for (const id of ids) {
      const o = state.orders.find((x) => x.id === id);
      if (o && !o.localOnly) await FB.removeOrder(id).catch((e) => { throw e; });
      lsSet("superfit_dash_orders", localOrders().filter((x) => x.id !== id));
    }
    state.orders = state.orders.filter((o) => !ids.includes(o.id));
    ids.forEach((id) => selected.delete(id));
    toast("Order(s) deleted"); render(); closeModal();
  } catch (e) { fail(e, "Deleting order"); }
}

function orderModal(id) {
  const o = state.orders.find((x) => x.id === id);
  if (!o) return;
  const hist = (o.history && o.history.length ? o.history : [{ status: "New", at: o.createdAtMs }]);
  openModal(`
    <div class="modal-h"><h2>Order ${esc(o.id)} <span class="pill s-${o.status}" style="margin-left:8px">${o.status}</span></h2><button class="x" data-close>&times;</button></div>
    <div class="modal-b">
      <div class="grid g2">
        <div class="card" style="background:var(--panel-2)"><h3>Customer</h3>
          <dl class="kv"><dt>Name</dt><dd><strong>${esc(o.customerName || "Guest")}</strong></dd>
          <dt>Phone</dt><dd>${o.phone ? `<a href="tel:${esc(o.phone)}" style="color:var(--cream)">${esc(o.phone)}</a> &nbsp;<a class="tag ok" target="_blank" href="${waLink(o.phone, `Hello ${o.customerName || ""}, this is Super Fit about your order ${o.id}.`)}">WhatsApp</a>` : "-"}</dd>
          <dt>Email</dt><dd>${esc(o.customerEmail || "-")}</dd><dt>City</dt><dd>${esc(o.city || "-")}</dd><dt>Address</dt><dd>${esc(o.address || "-")}</dd>
          <dt>Placed</dt><dd>${fdate(o.createdAtMs)}</dd><dt>Payment</dt><dd>${esc(o.paymentMethod)}</dd>${o.notes ? `<dt>Customer note</dt><dd>${esc(o.notes)}</dd>` : ""}</dl></div>
        <div class="card" style="background:var(--panel-2)"><h3>Order status</h3>
          <div class="steps">${STATUSES.map((s) => `<button class="btn sm ${o.status === s ? "primary" : ""}" data-set="${s}">${s}</button>`).join("")}</div>
          <h3 style="margin-top:18px">Timeline</h3>
          <div class="timeline">${hist.map((h) => `<div><strong>${esc(h.status)}</strong><small>${fdate(h.at)}${h.by ? " &bull; " + esc(h.by) : ""}</small></div>`).join("")}</div></div>
      </div>
      <div class="table-wrap mt"><table style="min-width:0"><thead><tr><th>Item</th><th>Size</th><th>Qty</th><th style="text-align:right">Price</th></tr></thead><tbody>
        ${o.items.map((i) => `<tr><td><div style="display:flex;gap:12px;align-items:center"><img class="thumb" src="${esc(i.img || "")}"><strong>${esc(i.title)}</strong></div></td><td>${esc(i.size || "-")}</td><td>${i.qty || 1}</td><td style="text-align:right">${esc(i.price)}</td></tr>`).join("")}
      </tbody></table></div>
      <div style="display:flex;justify-content:flex-end;margin-top:14px"><dl class="kv" style="grid-template-columns:140px 130px;text-align:right">
        <dt>Subtotal</dt><dd>${money(o.subtotal)}</dd>${o.discount ? `<dt>Discount ${o.coupon ? "(" + esc(o.coupon) + ")" : ""}</dt><dd style="color:var(--ok)">- ${money(o.discount)}</dd>` : ""}
        <dt>Shipping</dt><dd>${o.shipping ? money(o.shipping) : "Free"}</dd><dt><strong>Total</strong></dt><dd><strong style="font-size:18px">${money(o.total)}</strong></dd></dl></div>
      <div class="field mt"><label>Internal admin notes (not visible to the customer)</label><textarea id="adminNote" placeholder="e.g. Customer asked to deliver after 5 PM">${esc(o.adminNote || "")}</textarea></div>
    </div>
    <div class="modal-f"><button class="btn danger" id="mDel" style="margin-right:auto">Delete order</button><button class="btn" id="mPrint">&#128424; Print invoice</button><button class="btn primary" id="mSave">Save notes</button></div>`, { large: true });
  $$("[data-set]", $("#modal")).forEach((b) => b.addEventListener("click", async () => { await setStatus(o.id, b.dataset.set, true); orderModal(o.id); render(); toast(`Order ${o.id} marked as ${b.dataset.set}`); }));
  $("#mSave").addEventListener("click", async () => { try { await persistOrder(o, { adminNote: $("#adminNote").value }); toast("Notes saved"); } catch (e) { fail(e, "Saving notes"); } });
  $("#mPrint").addEventListener("click", () => printInvoice(o.id));
  $("#mDel").addEventListener("click", () => deleteOrders([o.id]));
}

function printInvoice(id) {
  const o = state.orders.find((x) => x.id === id);
  if (!o) return;
  const w = window.open("", "_blank", "width=820,height=900");
  const origin = location.href.replace(/[^/]*$/, "");
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${esc(o.id)}</title><style>
    body{font-family:Segoe UI,Arial,sans-serif;color:#111;margin:40px}.top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111;padding-bottom:18px}
    img.l{height:70px}h1{margin:0;font-size:26px;letter-spacing:.1em}table{width:100%;border-collapse:collapse;margin-top:26px}th,td{padding:10px;border-bottom:1px solid #ddd;text-align:left;font-size:14px}th{background:#f3f0e9;text-transform:uppercase;font-size:11px;letter-spacing:.08em}
    .tot{margin-left:auto;margin-top:18px;width:280px}.tot div{display:flex;justify-content:space-between;padding:5px 0}.tot .g{font-size:18px;font-weight:700;border-top:2px solid #111;margin-top:6px;padding-top:10px}
    .meta{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:22px;font-size:14px;line-height:1.7}.foot{margin-top:50px;text-align:center;color:#666;font-size:12px}</style></head><body>
    <div class="top"><img class="l" src="${origin}images/superfit-wordmark.png"><div style="text-align:right"><h1>INVOICE</h1><div>#${esc(o.id)}<br>${fday(o.createdAtMs)}</div></div></div>
    <div class="meta"><div><strong>Bill / Ship to</strong><br>${esc(o.customerName || "Guest")}<br>${esc(o.phone || "")}<br>${esc(o.city || "")}<br>${esc(o.address || "")}</div><div style="text-align:right"><strong>Payment</strong><br>${esc(o.paymentMethod)}<br><strong>Status</strong><br>${esc(o.status)}</div></div>
    <table><thead><tr><th>Item</th><th>Size</th><th>Qty</th><th>Price</th></tr></thead><tbody>${o.items.map((i) => `<tr><td>${esc(i.title)}</td><td>${esc(i.size || "-")}</td><td>${i.qty || 1}</td><td>${esc(i.price)}</td></tr>`).join("")}</tbody></table>
    <div class="tot"><div><span>Subtotal</span><span>${money(o.subtotal)}</span></div>${o.discount ? `<div><span>Discount</span><span>- ${money(o.discount)}</span></div>` : ""}<div><span>Shipping</span><span>${o.shipping ? money(o.shipping) : "Free"}</span></div><div class="g"><span>Total</span><span>${money(o.total)}</span></div></div>
    <div class="foot">Thank you for shopping with Super Fit &#128081;${state.settings.phone ? " &bull; " + esc(state.settings.phone) : ""}</div>
    <script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>`);
  w.document.close();
}

// ====================================================================
//  Shared: seed catalog
// ====================================================================
export async function ensureSeeded() {
  return; // defaults are merged on load; tombstones handle deletion
  if (state.seeded) return;
  for (const d of DEFAULT_CATALOG) {
    const p = state.products.find((x) => x.id === d.id) || d;
    await FB.upsertProduct(p);
  }
  state.seeded = true;
}
export { FB, fail, busy };

// ====================================================================
//  Boot (auth)
// ====================================================================
import "./dashboard-views.js?v=4";

const gateErr = (m) => ($("#gateErr").textContent = m);
let poll;

async function enterDashboard(sess) {
  state.user = sess;
  $("#whoAmI").textContent = sess.username;
  $("#gate").style.display = "none";
  $("#app").classList.add("on");
  state.view = VIEWS.some((v) => v.id === location.hash.slice(1)) ? location.hash.slice(1) : "overview";
  await loadAll();
  clearInterval(poll);
  poll = setInterval(() => loadAll(true), 45000);
}

function exitDashboard() {
  clearInterval(poll);
  state.user = null;
  $("#app").classList.remove("on");
  $("#gate").style.display = "grid";
  $("#gPass").value = "";
}

$("#gateForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  gateErr("");
  $("#gBtn").disabled = true;
  $("#gBtn").textContent = L("جاري الدخول...", "Signing in...");
  try {
    const sess = await FB.adminLogin($("#gUser").value.trim(), $("#gPass").value);
    await enterDashboard(sess);
  } catch (err) {
    gateErr(L("اسم المستخدم أو كلمة المرور غير صحيحة.", "Invalid username or password."));
  } finally {
    $("#gBtn").disabled = false;
    $("#gBtn").textContent = L("تسجيل الدخول", "Sign in");
  }
});

$("#logoutBtn").addEventListener("click", async () => {
  await FB.adminLogout();
  exitDashboard();
});
$("#refreshBtn").addEventListener("click", async () => {
  await loadAll();
  toast(L("تم تحديث البيانات", "Data synced"), "info");
});
$("#burger").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

// Restore active session if already signed in
const existing = FB.getAdminSession();
if (existing) enterDashboard(existing);
else exitDashboard();