// Super Fit Admin Dashboard - products, customers, coupons, subscribers, settings
import { register, state, $, $$, esc, num, money, fdate, fday, toast, openModal, closeModal, download, toCSV, waLink, render, ICON, FB, fail, ensureSeeded, buildCustomers, loadAll, lsGet, lsSet } from "./dashboard.js";
import { SITE_CONFIG } from "./config.js";
import { DEFAULT_CATALOG } from "./catalog.js";

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const SECTIONS = { arrivals: "New Arrivals (Winter 26)", winter25: "Winter 25", summer: "Summer" };
const CATS = () => [...new Set([...DEFAULT_CATALOG.map((p) => p.cat), ...state.products.map((p) => p.cat)])].filter(Boolean);

// ====================================================================
//  Products
// ====================================================================
const pf = { q: "", cat: "all", stock: "all" };

register("products", (el) => {
  const low = state.settings.lowStockLevel ?? 5;
  const list = state.products.filter((p) => {
    if (pf.cat !== "all" && p.cat !== pf.cat) return false;
    if (pf.stock === "out" && Number(p.stock) > 0) return false;
    if (pf.stock === "low" && !(Number(p.stock) > 0 && Number(p.stock) <= low)) return false;
    if (pf.stock === "hidden" && p.visible !== false) return false;
    if (pf.q && !`${p.title} ${p.cat}`.toLowerCase().includes(pf.q.toLowerCase())) return false;
    return true;
  });
  const stockValue = state.products.reduce((s, p) => s + num(p.price) * Number(p.stock || 0), 0);
  el.innerHTML = `
    <div class="grid g4" style="margin-bottom:18px">
      <div class="card kpi"><div class="lbl">Products</div><div class="val">${state.products.length}</div><div class="delta">${state.products.filter((p) => p.visible === false).length} hidden</div></div>
      <div class="card kpi"><div class="lbl">Units in stock</div><div class="val">${state.products.reduce((s, p) => s + Number(p.stock || 0), 0)}</div><div class="delta">Inventory value ${money(stockValue)}</div></div>
      <div class="card kpi"><div class="lbl">Low stock</div><div class="val" style="color:var(--warn)">${state.products.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= low).length}</div><div class="delta">&le; ${low} units</div></div>
      <div class="card kpi"><div class="lbl">Sold out</div><div class="val" style="color:var(--bad)">${state.products.filter((p) => Number(p.stock) <= 0).length}</div><div class="delta">Hidden "Add to cart"</div></div>
    </div>
    <div class="toolbar">
      <input class="search" id="pq" placeholder="Search products..." value="${esc(pf.q)}">
      <select id="pcat" class="inline"><option value="all">All categories</option>${CATS().map((c) => `<option ${pf.cat === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
      <select id="pstock" class="inline"><option value="all">All stock</option><option value="low">Low stock</option><option value="out">Sold out</option><option value="hidden">Hidden</option></select>
      <span class="grow"></span>
      <button class="btn" id="pbulk">% Bulk price</button><button class="btn" id="pexport">&#11015; CSV</button><button class="btn primary" id="padd">+ Add product</button>
    </div>
    <div class="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Section</th><th>Price</th><th>Stock</th><th>Visible</th><th></th></tr></thead><tbody>
    ${list.map((p) => `<tr>
      <td><div style="display:flex;gap:12px;align-items:center"><img class="thumb" src="${esc(p.img)}" onerror="this.style.opacity=.2"><div><strong>${esc(p.title)}</strong><div class="sub">${esc(p.id)}</div></div></div></td>
      <td><span class="tag">${esc(p.cat)}</span></td><td class="sub">${esc(SECTIONS[p.section] || p.section || "-")}</td>
      <td><input class="inline pprice" data-id="${esc(p.id)}" type="number" min="0" value="${num(p.price)}" style="width:96px">${p.reg ? `<div class="sub"><s>${money(p.reg)}</s></div>` : ""}</td>
      <td><input class="inline pstock" data-id="${esc(p.id)}" type="number" min="0" value="${Number(p.stock ?? 0)}" style="width:76px">${Number(p.stock) <= 0 ? ' <span class="tag bad">out</span>' : Number(p.stock) <= low ? ' <span class="tag warn">low</span>' : ""}</td>
      <td><label class="switch"><input type="checkbox" class="pvis" data-id="${esc(p.id)}" ${p.visible === false ? "" : "checked"}><span></span></label></td>
      <td><div class="row-actions"><button class="btn sm" data-edit="${esc(p.id)}">Edit</button><button class="btn sm" data-dup="${esc(p.id)}" title="Duplicate">&#10064;</button><button class="btn sm danger" data-del="${esc(p.id)}">&times;</button></div></td></tr>`).join("") || `<tr><td colspan="7"><div class="empty">No products found.</div></td></tr>`}
    </tbody></table></div>`;
  $("#pstock", el).value = pf.stock;
  $("#pq", el).addEventListener("input", (e) => { pf.q = e.target.value; const pos = e.target.selectionStart; render(); const i = $("#pq"); i.focus(); i.setSelectionRange(pos, pos); });
  $("#pcat", el).addEventListener("change", (e) => { pf.cat = e.target.value; render(); });
  $("#pstock", el).addEventListener("change", (e) => { pf.stock = e.target.value; render(); });
  $("#padd", el).addEventListener("click", () => productModal());
  $("#pbulk", el).addEventListener("click", bulkPriceModal);
  $("#pexport", el).addEventListener("click", () => download("superfit-products.csv", toCSV([["ID", "Title", "Category", "Section", "Price", "Compare price", "Stock", "Visible"], ...state.products.map((p) => [p.id, p.title, p.cat, p.section, p.price, p.reg, p.stock, p.visible !== false])])));
  const quick = async (id, patch, msg) => { const p = state.products.find((x) => x.id === id); try { Object.assign(p, patch); await ensureSeeded(); await FB.upsertProduct(p); toast(msg); render(); } catch (e) { fail(e, "Saving product"); } };
  $$(".pprice", el).forEach((i) => i.addEventListener("change", () => quick(i.dataset.id, { price: Number(i.value) }, "Price updated")));
  $$(".pstock", el).forEach((i) => i.addEventListener("change", () => quick(i.dataset.id, { stock: Math.max(0, Number(i.value)) }, "Stock updated")));
  $$(".pvis", el).forEach((i) => i.addEventListener("change", () => quick(i.dataset.id, { visible: i.checked }, i.checked ? "Product is now visible" : "Product hidden from store")));
  $$("[data-edit]", el).forEach((b) => b.addEventListener("click", () => productModal(b.dataset.edit)));
  $$("[data-dup]", el).forEach((b) => b.addEventListener("click", () => { const p = state.products.find((x) => x.id === b.dataset.dup); productModal(null, { ...p, title: p.title + " (copy)" }); }));
  $$("[data-del]", el).forEach((b) => b.addEventListener("click", async () => {
    const p = state.products.find((x) => x.id === b.dataset.del);
    if (!confirm(`Remove "${p.title}" from the store?`)) return;
    try { await ensureSeeded(); await FB.upsertProduct({ id: p.id, title: p.title, deleted: true, visible: false }); state.products = state.products.filter((x) => x.id !== p.id); toast("Product removed"); render(); } catch (e) { fail(e, "Deleting product"); }
  }));
});

function compress(file, maxW = 720, q = 0.72) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const sc = Math.min(1, maxW / img.width);
        const c = document.createElement("canvas"); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        let out = c.toDataURL("image/jpeg", q);
        if (out.length > 280000) out = c.toDataURL("image/jpeg", 0.56);
        resolve(out);
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

function productModal(id, preset) {
  const p = preset ? { ...preset } : id ? { ...state.products.find((x) => x.id === id) } : { title: "", cat: "BOXY TEE", section: "arrivals", price: "", reg: "", stock: 20, visible: true, desc: "Crafted in premium fabric with a relaxed fit, reinforced seams and clean finishing.", img: "", img2: "" };
  const isNew = !id;
  openModal(`
    <div class="modal-h"><h2>${isNew ? "Add product" : "Edit product"}</h2><button class="x" data-close>&times;</button></div>
    <form id="pForm"><div class="modal-b"><div class="form">
      <div class="field full"><label>Product name</label><input id="fTitle" required value="${esc(p.title)}" placeholder="Oversized Cream Tee"></div>
      <div class="field"><label>Category</label><input id="fCat" list="catList" required value="${esc(p.cat)}"><datalist id="catList">${CATS().map((c) => `<option value="${esc(c)}">`).join("")}</datalist></div>
      <div class="field"><label>Store section</label><select id="fSec">${Object.entries(SECTIONS).map(([k, v]) => `<option value="${k}" ${p.section === k ? "selected" : ""}>${v}</option>`).join("")}</select></div>
      <div class="field"><label>Price (${esc(state.settings.currency)})</label><input id="fPrice" type="number" min="0" step="1" required value="${esc(p.price)}"></div>
      <div class="field"><label>Old price / compare-at (optional)</label><input id="fReg" type="number" min="0" step="1" value="${p.reg || ""}"><span class="hint">Shows a strikethrough price and "Save X" badge.</span></div>
      <div class="field"><label>Stock quantity</label><input id="fStock" type="number" min="0" required value="${esc(p.stock ?? 0)}"></div>
      <div class="field"><label>Visibility</label><select id="fVis"><option value="1" ${p.visible !== false ? "selected" : ""}>Visible in store</option><option value="0" ${p.visible === false ? "selected" : ""}>Hidden</option></select></div>
      <div class="field full"><label>Description</label><textarea id="fDesc">${esc(p.desc || "")}</textarea></div>
      <div class="field"><label>Main image</label><div class="img-up"><img id="prev1" src="${esc(p.img)}"><div class="col"><input type="file" id="up1" accept="image/*"><input id="fImg" placeholder="or image path / URL" value="${esc(p.img && !p.img.startsWith("data:") ? p.img : "")}"></div></div></div>
      <div class="field"><label>Hover image (optional) / صورة إضافية عند الوقوف</label><div class="img-up"><img id="prev2" src="${esc(p.img2 || p.img)}"><div class="col"><input type="file" id="up2" accept="image/*"><div style="display:flex;gap:6px"><input id="fImg2" style="flex:1" placeholder="رابط أو مسار الصورة" value="${esc(p.img2 && !p.img2.startsWith("data:") ? p.img2 : "")}"><button type="button" class="btn sm danger" id="clrImg2">مسح</button></div></div></div></div>
    </div></div>
    <div class="modal-f"><button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn primary">${isNew ? "Add product" : "Save changes"}</button></div></form>`, { large: true });
  const data = { img: p.img || "", img2: p.img2 || "" };
  const bindImg = (n, key, pathInput) => {
    $("#up" + n).addEventListener("change", async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        data[key] = await compress(f);
        $("#prev" + n).src = data[key];
        $(pathInput).value = "";
        // When main image changes, wipe old hover image so the old photo never appears anywhere
        if (key === "img") {
          data.img2 = "";
          $("#prev2").src = data.img;
          $("#fImg2").value = "";
        }
        toast(`الصورة جاهزة (${Math.round(data[key].length / 1024)} KB)`, "info");
      } catch { toast("تعذر قراءة الصورة", "err"); }
    });
    $(pathInput).addEventListener("input", (e) => {
      data[key] = e.target.value.trim();
      $("#prev" + n).src = data[key];
      if (key === "img") {
        data.img2 = "";
        $("#prev2").src = data.img;
        $("#fImg2").value = "";
      }
    });
  };
  bindImg(1, "img", "#fImg"); bindImg(2, "img2", "#fImg2");
  $("#clrImg2")?.addEventListener("click", () => { data.img2 = ""; $("#fImg2").value = ""; $("#prev2").src = data.img || ""; toast("تم مسح الصورة الإضافية", "info"); });
  $("#pForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!data.img) return toast("Please add a main image", "err");
    const out = {
      ...(isNew ? {} : p), id: isNew ? `${slug($("#fTitle").value)}-${Date.now().toString(36)}` : p.id,
      title: $("#fTitle").value.trim(), cat: $("#fCat").value.trim().toUpperCase(), section: $("#fSec").value,
      price: Number($("#fPrice").value), reg: Number($("#fReg").value) || 0, stock: Math.max(0, Number($("#fStock").value)),
      visible: $("#fVis").value === "1", desc: $("#fDesc").value.trim(), img: data.img, img2: (data.img2 && data.img2 !== data.img) ? data.img2 : "", colors: p.colors || [], deleted: false,
    };
    if (out.reg && out.reg <= out.price) out.reg = 0;
    if ((out.img.length + out.img2.length) > 900000) return toast("Images are too large for one product. Use smaller images or paste an image path.", "err");
    try {
      await ensureSeeded(); const res = await FB.upsertProduct(out);
      const i = state.products.findIndex((x) => x.id === out.id);
      if (i >= 0) state.products[i] = out; else state.products.unshift(out);
      closeModal(); if (res?.synced) { toast(isNew ? "تمت إضافة المنتج وحفظ الصورة للجميع بنجاح ✓" : "تم تحديث الصورة والمنتج للجميع بنجاح ✓"); } else { toast("تحذير: اتحفظت على جهازك فقط! السبب: " + (res?.error || "صلاحيات Firestore"), "err"); } render();
    } catch (err) { fail(err, "Saving product"); }
  });
}

function bulkPriceModal() {
  openModal(`<div class="modal-h"><h2>Bulk price update</h2><button class="x" data-close>&times;</button></div>
    <form id="bForm"><div class="modal-b"><div class="form">
      <div class="field"><label>Apply to</label><select id="bCat"><option value="all">All products</option>${CATS().map((c) => `<option>${esc(c)}</option>`).join("")}</select></div>
      <div class="field"><label>Change by (%)</label><input id="bPct" type="number" step="1" required placeholder="-10 for 10% off, 15 for +15%"></div>
      <div class="field full"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="bReg"> Keep the old price as a strikethrough (sale mode)</label></div>
    </div></div><div class="modal-f"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary" type="submit">Apply</button></div></form>`);
  $("#bForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pct = Number($("#bPct").value), cat = $("#bCat").value, keep = $("#bReg").checked;
    const targets = state.products.filter((p) => cat === "all" || p.cat === cat);
    if (!confirm(`Change the price of ${targets.length} product(s) by ${pct}%?`)) return;
    try {
      await ensureSeeded();
      for (const p of targets) { const old = num(p.price); p.price = Math.max(0, Math.round(old * (1 + pct / 100))); if (keep && pct < 0) p.reg = old; await FB.upsertProduct(p); }
      closeModal(); toast(`${targets.length} prices updated`); render();
    } catch (err) { fail(err, "Bulk update"); }
  });
}

// ====================================================================
//  Customers
// ====================================================================
let cq = "";
register("customers", (el) => {
  const all = buildCustomers();
  const list = all.filter((c) => !cq || `${c.fullName} ${c.phone} ${c.email} ${c.city}`.toLowerCase().includes(cq.toLowerCase()));
  el.innerHTML = `
    <div class="grid g3" style="margin-bottom:18px">
      <div class="card kpi"><div class="lbl">Total customers</div><div class="val">${all.length}</div><div class="delta">${all.filter((c) => c.registered).length} registered &bull; ${all.filter((c) => !c.registered).length} guests</div></div>
      <div class="card kpi"><div class="lbl">Repeat buyers</div><div class="val">${all.filter((c) => c.orders.length > 1).length}</div><div class="delta">more than one order</div></div>
      <div class="card kpi"><div class="lbl">Lifetime value (avg)</div><div class="val">${money(all.length ? all.reduce((s, c) => s + c.spent, 0) / all.length : 0)}</div><div class="delta">per customer</div></div>
    </div>
    <div class="toolbar"><input class="search" id="cq" placeholder="Search name, phone, email, city..." value="${esc(cq)}"><span class="grow"></span><button class="btn" id="cexport">&#11015; Export CSV</button></div>
    <div class="table-wrap"><table><thead><tr><th>Customer</th><th>Contact</th><th>City</th><th>Orders</th><th>Spent</th><th>Type</th><th></th></tr></thead><tbody>
    ${list.map((c, i) => `<tr><td><strong>${esc(c.fullName || "-")}</strong><div class="sub">${c.createdAtMs ? "Since " + fday(c.createdAtMs) : ""}</div></td>
      <td>${esc(c.phone || "-")}<div class="sub">${esc(c.email || "")}</div></td><td>${esc(c.city || "-")}</td><td>${c.orders.length}</td><td><strong>${money(c.spent)}</strong></td>
      <td><span class="tag ${c.registered ? "ok" : ""}">${c.registered ? "Registered" : "Guest"}</span></td>
      <td><div class="row-actions"><button class="btn sm" data-c="${i}">Details</button>${c.phone ? `<a class="btn sm" target="_blank" href="${waLink(c.phone)}">WhatsApp</a>` : ""}</div></td></tr>`).join("") || `<tr><td colspan="7"><div class="empty">لا يوجد عملاء بعد — يظهر العملاء هنا تلقائياً بمجرد إرسال أي طلب.</div></td></tr>`}
    </tbody></table></div>`;
  $("#cq", el).addEventListener("input", (e) => { cq = e.target.value; const pos = e.target.selectionStart; render(); const i = $("#cq"); i.focus(); i.setSelectionRange(pos, pos); });
  $("#cexport", el).addEventListener("click", () => download("superfit-customers.csv", toCSV([["Name", "Phone", "Email", "City", "Address", "Orders", "Spent", "Type"], ...list.map((c) => [c.fullName, c.phone, c.email, c.city, c.address, c.orders.length, c.spent, c.registered ? "Registered" : "Guest"])])));
  $$("[data-c]", el).forEach((b) => b.addEventListener("click", () => customerModal(list[Number(b.dataset.c)])));
});

function customerModal(c) {
  openModal(`<div class="modal-h"><h2>${esc(c.fullName || "Customer")}</h2><button class="x" data-close>&times;</button></div>
    <div class="modal-b"><dl class="kv"><dt>Phone</dt><dd>${esc(c.phone || "-")}</dd><dt>Email</dt><dd>${esc(c.email || "-")}</dd><dt>City</dt><dd>${esc(c.city || "-")}</dd><dt>Address</dt><dd>${esc(c.address || "-")}</dd>
    <dt>Orders</dt><dd>${c.orders.length}</dd><dt>Total spent</dt><dd><strong>${money(c.spent)}</strong></dd></dl>
    <h3 style="margin:20px 0 10px">Order history</h3>
    ${c.orders.map((o) => `<div class="list-row"><div class="grow"><strong>${esc(o.id)}</strong><span class="hint">${fdate(o.createdAtMs)} &bull; ${o.items.length} item(s)</span></div><b>${money(o.total)}</b><span class="pill s-${o.status}">${o.status}</span></div>`).join("") || '<div class="hint">No orders yet.</div>'}</div>
    <div class="modal-f">${c.registered ? '<button class="btn danger" id="cDel" style="margin-right:auto">Delete customer profile</button>' : ""}${c.phone ? `<a class="btn" target="_blank" href="${waLink(c.phone)}">WhatsApp</a>` : ""}<button class="btn primary" data-close>Close</button></div>`);
  $("#cDel")?.addEventListener("click", async () => {
    if (!confirm("Delete this customer profile? (Their orders are kept.)")) return;
    try { await FB.removeCustomer(c.id); state.customers = state.customers.filter((x) => x.id !== c.id); closeModal(); toast("Customer deleted"); render(); } catch (e) { fail(e, "Deleting customer"); }
  });
}

// ====================================================================
//  Coupons
// ====================================================================
register("coupons", (el) => {
  const now = Date.now();
  el.innerHTML = `
    <div class="toolbar"><span class="hint">Customers enter these codes in the cart to get a discount.</span><span class="grow"></span><button class="btn primary" id="cadd">+ New coupon</button></div>
    <div class="table-wrap"><table><thead><tr><th>Code</th><th>Discount</th><th>Min. order</th><th>Usage</th><th>Expires</th><th>Active</th><th></th></tr></thead><tbody>
    ${state.coupons.map((c) => `<tr><td><strong style="letter-spacing:.08em">${esc(c.code || c.id)}</strong></td>
      <td>${c.type === "percent" ? c.value + "%" : money(c.value)}</td><td>${c.minOrder ? money(c.minOrder) : "-"}</td>
      <td>${c.used || 0}${c.maxUses ? " / " + c.maxUses : ""}</td>
      <td>${c.expiresAt ? (c.expiresAt < now ? '<span class="tag bad">Expired</span> ' : "") + fday(c.expiresAt) : "Never"}</td>
      <td><label class="switch"><input type="checkbox" class="cact" data-id="${esc(c.id)}" ${c.active === false ? "" : "checked"}><span></span></label></td>
      <td><div class="row-actions"><button class="btn sm" data-ce="${esc(c.id)}">Edit</button><button class="btn sm danger" data-cd="${esc(c.id)}">&times;</button></div></td></tr>`).join("") || `<tr><td colspan="7"><div class="empty">No coupons yet. Create your first discount code.</div></td></tr>`}
    </tbody></table></div>`;
  $("#cadd", el).addEventListener("click", () => couponModal());
  $$("[data-ce]", el).forEach((b) => b.addEventListener("click", () => couponModal(b.dataset.ce)));
  $$(".cact", el).forEach((i) => i.addEventListener("change", async () => { const c = state.coupons.find((x) => x.id === i.dataset.id); c.active = i.checked; try { await FB.upsertCoupon(c); toast("Coupon updated"); } catch (e) { fail(e, "Updating coupon"); } }));
  $$("[data-cd]", el).forEach((b) => b.addEventListener("click", async () => { if (!confirm("Delete this coupon?")) return; try { await FB.removeCoupon(b.dataset.cd); state.coupons = state.coupons.filter((c) => c.id !== b.dataset.cd); toast("Coupon deleted"); render(); } catch (e) { fail(e, "Deleting coupon"); } }));
});

function couponModal(id) {
  const c = id ? state.coupons.find((x) => x.id === id) : { code: "", type: "percent", value: 10, minOrder: 0, maxUses: 0, active: true };
  const d = c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 10) : "";
  openModal(`<div class="modal-h"><h2>${id ? "Edit" : "New"} coupon</h2><button class="x" data-close>&times;</button></div>
    <form id="cpForm"><div class="modal-b"><div class="form">
      <div class="field"><label>Code</label><input id="kCode" required ${id ? "readonly" : ""} value="${esc(c.code || "")}" placeholder="SUPER10" style="text-transform:uppercase"></div>
      <div class="field"><label>Type</label><select id="kType"><option value="percent" ${c.type === "percent" ? "selected" : ""}>Percentage (%)</option><option value="fixed" ${c.type === "fixed" ? "selected" : ""}>Fixed amount</option></select></div>
      <div class="field"><label>Value</label><input id="kVal" type="number" min="1" required value="${c.value}"></div>
      <div class="field"><label>Minimum order (0 = none)</label><input id="kMin" type="number" min="0" value="${c.minOrder || 0}"></div>
      <div class="field"><label>Max uses (0 = unlimited)</label><input id="kMax" type="number" min="0" value="${c.maxUses || 0}"></div>
      <div class="field"><label>Expiry date (optional)</label><input id="kExp" type="date" value="${d}"></div>
    </div></div><div class="modal-f"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary" type="submit">Save coupon</button></div></form>`);
  $("#cpForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = $("#kCode").value.trim().toUpperCase();
    const out = { ...c, code, id: code, type: $("#kType").value, value: Number($("#kVal").value), minOrder: Number($("#kMin").value) || 0, maxUses: Number($("#kMax").value) || 0, expiresAt: $("#kExp").value ? new Date($("#kExp").value + "T23:59:59").getTime() : 0, active: c.active !== false, used: c.used || 0 };
    if (out.type === "percent" && out.value > 100) return toast("Percentage cannot exceed 100", "err");
    try { await FB.upsertCoupon(out); const i = state.coupons.findIndex((x) => x.id === code); if (i >= 0) state.coupons[i] = out; else state.coupons.unshift(out); closeModal(); toast("Coupon saved"); render(); } catch (err) { fail(err, "Saving coupon"); }
  });
}

// ====================================================================
//  Newsletter
// ====================================================================
register("newsletter", (el) => {
  const list = [...state.newsletter].sort((a, b) => (b.subscribedAtMs || 0) - (a.subscribedAtMs || 0));
  el.innerHTML = `
    <div class="toolbar"><span class="tag">${list.length} subscribers</span><span class="grow"></span><button class="btn" id="ncopy">Copy all emails</button><button class="btn" id="nexport">&#11015; Export CSV</button></div>
    <div class="table-wrap"><table><thead><tr><th>Email</th><th>Subscribed</th><th></th></tr></thead><tbody>
    ${list.map((n) => `<tr><td><strong>${esc(n.email)}</strong></td><td class="sub">${fdate(n.subscribedAtMs)}</td><td><div class="row-actions"><a class="btn sm" href="mailto:${esc(n.email)}">Email</a><button class="btn sm danger" data-nd="${esc(n.id)}">&times;</button></div></td></tr>`).join("") || `<tr><td colspan="3"><div class="empty">No subscribers yet.</div></td></tr>`}
    </tbody></table></div>`;
  $("#ncopy", el).addEventListener("click", async () => { await navigator.clipboard.writeText(list.map((n) => n.email).join(", ")); toast("Emails copied"); });
  $("#nexport", el).addEventListener("click", () => download("superfit-subscribers.csv", toCSV([["Email", "Subscribed"], ...list.map((n) => [n.email, fdate(n.subscribedAtMs)])])));
  $$("[data-nd]", el).forEach((b) => b.addEventListener("click", async () => { if (!confirm("Remove this subscriber?")) return; try { await FB.removeNewsletter(b.dataset.nd); state.newsletter = state.newsletter.filter((n) => n.id !== b.dataset.nd); toast("Subscriber removed"); render(); } catch (e) { fail(e, "Removing subscriber"); } }));
});

// ====================================================================
//  Settings, admins, backup
// ====================================================================
register("settings", (el) => {
  const s = state.settings;
  const ar = window.SFPrefs ? window.SFPrefs.getLang() === "ar" : true;
  const L = (a, e) => (ar ? a : e);
  const f = (id, label, val, type = "text", hint = "", cls = "") => `<div class="field ${cls}"><label for="${id}">${label}</label><input id="${id}" type="${type}" value="${esc(val ?? "")}">${hint ? `<span class="hint">${hint}</span>` : ""}</div>`;
  el.innerHTML = `
    <form id="sForm" class="grid g-2-1">
      <div class="grid">
        <div class="card"><h3>${L("حالة المتجر", "Store Status")}</h3>
          <div class="list-row"><div class="grow"><strong>${L("استقبال الطلبات الجديدة", "Accept New Orders")}</strong><span class="hint">${L("عند الإيقاف، يظهر شريط تنبيه ويتم إيقاف إتمام الطلبات مؤقتاً.", "When off, the store shows a banner and checkout is paused.")}</span></div><label class="switch"><input type="checkbox" id="sOpen" ${s.storeOpen === false ? "" : "checked"}><span></span></label></div>
          <div class="form" style="margin-top:14px">${f("sClosedMsg", L("رسالة إغلاق المتجر", "Closed Store Message"), s.closedMessage, "text", "", "full")}</div></div>
        <div class="card"><h3>${L("محتوى الواجهة الرئيسية", "Storefront Content")}</h3><div class="form">
          ${f("sName", L("اسم المتجر", "Store Name"), s.storeName)}${f("sTag", L("الوصف المختصر", "Tagline"), s.tagline)}
          ${f("sAnn", L("شريط الإعلانات العلوي", "Announcement Bar"), s.announcement, "text", L("افصل بين كل جملة والأخرى بعلامة |", "Separate messages with the | character"), "full")}
          ${f("sHBadge", L("شارة البانر الرئيسي", "Hero Badge"), s.heroBadge, "text", "", "full")}
          ${f("sHTitle", L("العنوان الرئيسي", "Hero Headline"), s.heroTitle, "text", L("3 سطور مفصولة بعلامة | (السطر الأوسط يظهر باللون الذهبي)", "3 lines separated by | (middle line is highlighted)"), "full")}
          <div class="field full"><label for="sHDesc">${L("وصف البانر الرئيسي", "Hero Description")}</label><textarea id="sHDesc">${esc(s.heroDesc)}</textarea></div></div></div>
        <div class="card"><h3>${L("الشحن والعملة والمخزون", "Shipping, Currency & Stock")}</h3><div class="form">
          ${f("sShip", L("مصاريف الشحن", "Shipping Fee"), s.shippingFee, "number")}${f("sFree", L("شحن مجاني للطلبات فوق (0 = غير مفعل)", "Free Shipping Over (0 = disabled)"), s.freeShippingOver, "number")}
          ${f("sCur", L("رمز العملة", "Currency Label"), s.currency)}${f("sLow", L("حد تنبيه انخفاض المخزون", "Low-Stock Alert Level"), s.lowStockLevel, "number")}</div></div>
        <div class="card"><h3>${L("بيانات التواصل والسوشيال ميديا", "Contact & Social Links")}</h3><div class="form">
          ${f("sPhone", L("رقم الهاتف", "Phone Number"), s.phone)}${f("sWa", L("رقم الواتساب", "WhatsApp Number"), s.whatsapp, "text", L("بكود الدولة، مثال: 201001234567", "With country code, e.g. 201001234567"))}
          ${f("sMail", L("البريد الإلكتروني للدعم", "Support Email"), s.email, "email")}${f("sIg", L("رابط إنستجرام", "Instagram URL"), s.instagram)}${f("sTt", L("رابط تيك توك", "TikTok URL"), s.tiktok)}</div></div>
        <div><button class="btn primary" type="submit" style="padding:12px 28px">${L("حفظ جميع الإعدادات", "Save All Settings")}</button></div>
      </div>
      <div class="grid" style="align-content:start">
        <div class="card"><h3>${L("بيانات دخول الإدارة", "Admin Credentials")}</h3>
          <div class="form" style="grid-template-columns:1fr">
            <div class="field"><label for="admUser">${L("اسم المستخدم", "Username")}</label><input id="admUser" type="text" value="${esc(state.adminCreds?.username || "admin")}" required></div>
            <div class="field"><label for="admPass">${L("كلمة المرور الجديدة", "New Password")}</label><input id="admPass" type="password" placeholder="${L("أدخل كلمة المرور الجديدة", "Enter new password")}"></div>
            <div class="field"><label for="admPass2">${L("تأكيد كلمة المرور", "Confirm Password")}</label><input id="admPass2" type="password" placeholder="${L("أعد كتابة كلمة المرور", "Confirm new password")}"></div>
            <div><button type="button" class="btn primary" id="saveCredsBtn" style="width:100%;justify-content:center">${L("حفظ بيانات الدخول", "Save Credentials")}</button></div>
          </div>
          <span class="hint" style="display:block;margin-top:10px">${L("يمكنك تغيير اسم المستخدم أو كلمة المرور في أي وقت من هنا.", "You can change the admin username or password here anytime.")}</span></div>
        <div class="card"><h3>${L("النسخ الاحتياطي والاستعادة", "Backup & Restore")}</h3>
          <p class="hint" style="margin-top:0">${L("تحميل نسخة احتياطية كاملة للمنتجات والكوبونات والإعدادات والطلبات، أو استعادتها من ملف.", "Download a full backup of products, coupons, settings and orders, or restore from a file.")}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="bk">&#11015; ${L("تحميل نسخة احتياطية", "Download Backup")}</button><label class="btn" style="cursor:pointer">&#11014; ${L("استعادة نسخة", "Restore")}<input type="file" id="rs" accept=".json" style="display:none"></label></div></div>
      </div>
    </form>`;
  $("#sForm", el).addEventListener("submit", async (e) => {
    e.preventDefault();
    const out = { ...state.settings, storeOpen: $("#sOpen").checked, closedMessage: $("#sClosedMsg").value, storeName: $("#sName").value, tagline: $("#sTag").value, announcement: $("#sAnn").value, heroBadge: $("#sHBadge").value, heroTitle: $("#sHTitle").value, heroDesc: $("#sHDesc").value,
      shippingFee: Number($("#sShip").value) || 0, freeShippingOver: Number($("#sFree").value) || 0, currency: $("#sCur").value || "LE", lowStockLevel: Number($("#sLow").value) || 0,
      phone: $("#sPhone").value, whatsapp: $("#sWa").value, email: $("#sMail").value, instagram: $("#sIg").value, tiktok: $("#sTt").value };
    try { await FB.saveSettings(out); state.settings = out; toast(L("تم حفظ الإعدادات بنجاح ✓", "Settings saved ✓")); render(); } catch (err) { fail(err, L("حفظ الإعدادات", "Saving settings")); }
  });
  $("#saveCredsBtn", el).addEventListener("click", async () => {
    const u = $("#admUser").value.trim();
    const p1 = $("#admPass").value;
    const p2 = $("#admPass2").value;
    if (!u) return toast(L("أدخل اسم المستخدم", "Enter username"), "err");
    if (p1 && p1 !== p2) return toast(L("كلمتا المرور غير متطابقتين", "Passwords do not match"), "err");
    if (p1 && p1.length < 4) return toast(L("كلمة المرور يجب أن تكون 4 أحرف على الأقل", "Password must be at least 4 characters"), "err");
    const nextPass = p1 || state.adminCreds?.password || SITE_CONFIG.DEFAULT_ADMIN.password;
    try {
      const saved = await FB.saveAdminCreds({ username: u, password: nextPass });
      state.adminCreds = saved;
      $("#whoAmI").textContent = saved.username;
      $("#admPass").value = "";
      $("#admPass2").value = "";
      toast(L("تم تحديث بيانات الدخول بنجاح ✓", "Credentials updated ✓"));
    } catch (err) { fail(err, L("حفظ بيانات الدخول", "Saving credentials")); }
  });
  $("#bk", el).addEventListener("click", () => download(`superfit-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ version: 1, exportedAt: Date.now(), settings: state.settings, products: state.products, coupons: state.coupons, orders: state.orders, newsletter: state.newsletter }, null, 2), "application/json"));
  $("#rs", el).addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const data = JSON.parse((await file.text()).replace(/^\ufeff/, ""));
      if (!confirm(L(`هل تريد استعادة ${data.products?.length || 0} منتج و ${data.coupons?.length || 0} كوبون والإعدادات من هذه النسخة؟`, `Restore ${data.products?.length || 0} products, ${data.coupons?.length || 0} coupons and settings from this backup?`))) return;
      for (const p of data.products || []) await FB.upsertProduct(p);
      for (const c of data.coupons || []) await FB.upsertCoupon(c);
      if (data.settings) await FB.saveSettings(data.settings);
      toast(L("تمت استعادة النسخة الاحتياطية بنجاح ✓", "Backup restored ✓")); await loadAll();
    } catch (err) { fail(err, L("استعادة النسخة", "Restore")); }
  });
});