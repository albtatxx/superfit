// Super Fit storefront <-> dashboard real-time sync (Firestore + instant local cache)
import { fetchSettings, fetchCatalog, watchCatalog } from "./firebase.js?v=4";
import { DEFAULT_CATALOG } from "./catalog.js?v=4";
import { SITE_CONFIG } from "./config.js?v=4";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = (cur, n) => `${cur} ${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function applySettings(s) {
  if (!s) return;
  window.__SF.settings = { ...window.__SF.settings, ...s };
  document.title = `${s.storeName} \u2014 ${s.tagline || "Clothing Brand"}`;

  const def = SITE_CONFIG.DEFAULT_SETTINGS;
  const isCustom = (k) => s[k] && s[k] !== def[k];
  if (isCustom("announcement")) {
    const parts = s.announcement.split("|").map((x) => x.trim()).filter(Boolean);
    const track = document.querySelector(".announcement-bar .marquee-track");
    if (track && parts.length) {
      const one = parts.map((p) => `<span>${esc(p)}</span><span class="dot">\u2022</span>`).join("");
      track.innerHTML = one + one + one;
    }
  }
  const badge = document.querySelector(".hero-badge");
  if (badge && isCustom("heroBadge")) badge.textContent = s.heroBadge;
  const title = document.querySelector(".hero-title");
  if (title && isCustom("heroTitle")) {
    const p = s.heroTitle.split("|").map((x) => esc(x.trim()));
    title.innerHTML = `${p[0] || ""}<br><span class="accent">${p[1] || ""}</span><br>${p[2] || ""}`;
  }
  const desc = document.querySelector(".hero-desc");
  if (desc && isCustom("heroDesc")) desc.textContent = s.heroDesc;

  document.querySelectorAll('.footer-col a[href*="instagram"]').forEach((a) => s.instagram && (a.href = s.instagram));
  document.querySelectorAll('.footer-col a[href*="tiktok"]').forEach((a) => s.tiktok && (a.href = s.tiktok));

  const connect = [...document.querySelectorAll(".footer-col")].find((c) => {
    const h = c.querySelector("h4")?.textContent || "";
    return h === "Connect" || h === "تواصل معنا";
  })?.querySelector("ul");
  if (connect && !connect.dataset.contacts) {
    connect.dataset.contacts = "1";
    if (s.whatsapp) connect.insertAdjacentHTML("beforeend", `<li><a href="https://wa.me/${esc(String(s.whatsapp).replace(/\D/g, ""))}" target="_blank">WhatsApp</a></li>`);
    if (s.phone) connect.insertAdjacentHTML("beforeend", `<li><a href="tel:${esc(s.phone)}">${esc(s.phone)}</a></li>`);
    if (s.email) connect.insertAdjacentHTML("beforeend", `<li><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></li>`);
  }

  if (s.storeOpen === false && !document.getElementById("sfClosedBar")) {
    const bar = document.createElement("div");
    bar.id = "sfClosedBar";
    bar.style.cssText = "background:#7f1d1d;color:#fff;text-align:center;padding:10px 16px;font-weight:700;font-size:14px;position:sticky;top:0;z-index:999";
    bar.textContent = s.closedMessage || "المتجر مغلق حالياً.";
    document.body.prepend(bar);
  }
}

function buildCard(p, cur) {
  const sale = money(cur, p.price);
  const reg = p.reg && p.reg > p.price ? money(cur, p.reg) : "";
  const el = document.createElement("article");
  el.className = "product-card reveal-item is-visible";
  el.dataset.pid = p.id;
  el.innerHTML = `
    <div class="product-media">
      <span class="badge-save"></span>
      <img class="primary" src="${esc(p.img)}" alt="${esc(p.title)}">
      <img class="secondary" src="${esc(p.img2 || p.img)}" alt="${esc(p.title)}">
      <button class="quick-view-btn" data-cat="${esc(p.cat)}" data-desc="${esc(p.desc)}" data-title="${esc(p.title)}" data-price="${sale}" data-reg="${reg}" data-img="${esc(p.img)}">Quick View</button>
    </div>
    <div class="product-info">
      <span class="product-cat">${esc(p.cat)}</span>
      <h3 class="product-title">${esc(p.title)}</h3>
      <div class="product-prices"></div>
      <div class="swatches"></div>
    </div>`;
  return el;
}

function applyProduct(card, p, cur) {
  const sale = money(cur, p.price);
  const reg = p.reg && p.reg > p.price ? money(cur, p.reg) : "";
  const soldOut = Number(p.stock) <= 0;
  card.style.display = p.visible === false ? "none" : "";
  card.classList.toggle("is-soldout", soldOut);
  card.querySelector(".product-title").textContent = p.title;
  const catEl = card.querySelector(".product-cat");
  catEl.dataset.rawCat = p.cat;
  catEl.textContent = window.SFPrefs ? window.SFPrefs.translateCat(p.cat) : p.cat;
  card.querySelector(".product-prices").innerHTML = reg
    ? `<span class="price-sale">${sale}</span><span class="price-reg">${reg}</span>`
    : `<span class="price-sale">${sale}</span>`;

  // Completely replace primary image and remove old hover image if not explicitly set
  const pri = card.querySelector("img.primary");
  const sec = card.querySelector("img.secondary");
  if (p.img && pri) {
    pri.src = p.img;
    pri.alt = p.title;
  }
  if (sec) {
    if (p.img2 && p.img2 !== p.img) {
      sec.style.display = "";
      sec.src = p.img2;
      sec.alt = p.title;
    } else {
      sec.style.display = "none";
      sec.removeAttribute("src");
    }
  }

  const badge = card.querySelector(".badge-save");
  if (badge) {
    badge.textContent = soldOut ? "Sold Out" : (reg ? `Save ${money(cur, p.reg - p.price)}` : "");
    badge.style.display = badge.textContent ? "" : "none";
    badge.classList.toggle("badge-soldout", soldOut);
  }
  const qv = card.querySelector(".quick-view-btn");
  if (qv) Object.assign(qv.dataset, { cat: p.cat, desc: p.desc || qv.dataset.desc || "", title: p.title, price: sale, reg, img: p.img });
}

function addFilterPill(cat) {
  const wrap = document.getElementById("styleFilters");
  if (!wrap || [...wrap.children].some((b) => b.dataset.style === cat)) return;
  const b = document.createElement("button");
  b.className = "filter-pill";
  b.dataset.style = cat;
  b.textContent = window.SFPrefs ? window.SFPrefs.translateCat(cat) : (cat.charAt(0) + cat.slice(1).toLowerCase());
  b.addEventListener("click", () => {
    wrap.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
    b.classList.add("active");
    document.querySelectorAll(".product-card").forEach((card) => {
      const raw = card.querySelector(".product-cat")?.dataset.rawCat || card.querySelector(".product-cat")?.textContent.trim();
      card.classList.toggle("is-hidden", raw !== cat);
    });
  });
  wrap.appendChild(b);
}

function applyCatalog(catalog, cur) {
  if (!Array.isArray(catalog) || !catalog.length) return;
  catalog.forEach((p) => {
    if (p.deleted) {
      document.querySelector(`.product-card[data-pid="${CSS.escape(p.id)}"]`)?.style.setProperty("display", "none");
      return;
    }
    if (!p.title || !p.cat || !p.img || p.price == null) return;
    let card = document.querySelector(`.product-card[data-pid="${CSS.escape(p.id)}"]`);
    if (!card) {
      const track = document.getElementById(`track-${p.section || "arrivals"}`) || document.getElementById("track-arrivals");
      if (!track) return;
      card = buildCard(p, cur);
      track.prepend(card);
    }
    applyProduct(card, p, cur);
    addFilterPill(p.cat);
  });
  window.SFPrefs?.applyLang(window.SFPrefs.getLang());
}

async function init() {
  let cur = "LE";
  // 1. Apply cached catalog immediately (prevents flashing old images)
  try {
    const cached = JSON.parse(localStorage.getItem("superfit_dash_products") || "[]");
    if (cached.length) applyCatalog(cached, cur);
  } catch {}

  // 2. Fetch live settings & catalog from Firestore in parallel
  const [settings, catalog] = await Promise.all([
    fetchSettings().catch(() => null),
    fetchCatalog().catch(() => []),
  ]);
  if (settings) {
    applySettings(settings);
    cur = settings.currency || "LE";
  }
  if (catalog.length) applyCatalog(catalog, cur);

  // 3. Subscribe to real-time Firestore product updates (any edit in Dashboard appears live on all devices!)
  watchCatalog((liveList) => applyCatalog(liveList, cur));
}
init();