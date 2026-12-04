// Sticky header
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  header.classList.toggle('is-scrolled', window.scrollY > 36);
});

// Staggered Scroll Reveal
const revealEls = document.querySelectorAll('.reveal-item');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, idx) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = (idx % 4) * 70 + 'ms';
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });
revealEls.forEach((el) => observer.observe(el));

// Live countdown timer
let totalSeconds = (2 * 86400) + (14 * 3600) + (35 * 60) + 50;
setInterval(() => {
  if (totalSeconds <= 0) return;
  totalSeconds--;
  const pad = (n) => String(n).padStart(2, '0');
  document.getElementById('t-days').textContent = pad(Math.floor(totalSeconds / 86400));
  document.getElementById('t-hours').textContent = pad(Math.floor((totalSeconds % 86400) / 3600));
  document.getElementById('t-mins').textContent = pad(Math.floor((totalSeconds % 3600) / 60));
  document.getElementById('t-secs').textContent = pad(totalSeconds % 60);
}, 1000);

// Carousel buttons & progress bar
document.querySelectorAll('.arrow-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const track = document.getElementById(btn.dataset.target);
    if (!track) return;
    const isRtl = document.documentElement.dir === 'rtl';
    const dir = Number(btn.dataset.dir || 1) * (isRtl ? -1 : 1);
    track.scrollBy({ left: dir * Math.max(320, track.clientWidth * 0.75), behavior: 'smooth' });
  });
});

document.querySelectorAll('.product-track').forEach((track) => {
  const fill = track.parentElement.querySelector('.progress-fill');
  if (!fill) return;
  track.addEventListener('scroll', () => {
    const max = track.scrollWidth - track.clientWidth;
    const pct = max > 0 ? 35 + (Math.abs(track.scrollLeft) / max) * 65 : 100;
    fill.style.width = Math.min(100, pct) + '%';
  });
});

const T = (k, fb) => (window.SFPrefs ? window.SFPrefs.t(k, fb) : (fb || k));
const isAr = () => (window.SFPrefs ? window.SFPrefs.getLang() === 'ar' : true);

// Quick View Modal, Outfits & Cart
const cart = [];
const qvModal = document.getElementById('qvModal');
const infoModal = document.getElementById('infoModal');
let currentItem = null;

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.quick-view-btn');
  if (!btn) return;
  e.stopPropagation();
  currentItem = {
    pid: btn.closest('.product-card')?.dataset.pid || null,
    cat: btn.dataset.cat,
    desc: btn.dataset.desc,
    title: btn.dataset.title,
    price: btn.dataset.price,
    reg: btn.dataset.reg,
    img: btn.dataset.img
  };
  const soldOut = btn.closest('.product-card')?.classList.contains('is-soldout');
  document.getElementById('qvImg').src = currentItem.img;
  const catLabel = window.SFPrefs ? window.SFPrefs.translateCat(currentItem.cat) : currentItem.cat;
  document.getElementById('qvCat').textContent = (isAr() ? 'سوبر فيت • ' : 'SUPER FIT • ') + catLabel;
  document.getElementById('qvTitle').textContent = currentItem.title;
  const defEnDesc = 'Crafted in heavyweight luxury streetwear fabric with a relaxed boxy drape, reinforced seams, and clean tonal finishing.';
  document.getElementById('qvDesc').textContent = (isAr() && currentItem.desc === defEnDesc) ? 'خامة فاخرة ثقيلة بقصّة أوفرسايز مريحة، وخياطة متقنة وتفاصيل أنيقة تناسب الاستخدام اليومي.' : currentItem.desc;
  document.getElementById('qvPrices').innerHTML = currentItem.reg
    ? '<span class="price-sale">' + currentItem.price + '</span><span class="price-reg">' + currentItem.reg + '</span>'
    : '<span class="price-normal">' + currentItem.price + '</span>';
  const add = document.getElementById('qvAdd');
  add.disabled = !!soldOut;
  add.textContent = soldOut ? T('qv_soldout', 'Sold Out') : T('qv_add', 'Add to Cart');
  qvModal.classList.add('open');
});

document.querySelectorAll('.shop-outfit-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    cart.push({ title: btn.dataset.title + (isAr() ? ' (طقم كامل)' : ' (Full Outfit)'), price: btn.dataset.price, img: btn.dataset.img, size: isAr() ? 'طقم' : 'Set' });
    document.getElementById('cartCount').textContent = cart.length;
    btn.textContent = T('added_check', 'Added ✓');
    setTimeout(() => { btn.textContent = T('shop_full_look', 'Shop Full Look'); }, 1400);
  });
});

document.querySelectorAll('.size-btn').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.size-btn').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
  });
});

document.getElementById('qvAdd').addEventListener('click', () => {
  if (!currentItem) return;
  const size = document.querySelector('.size-btn.active')?.textContent || 'M';
  cart.push({ ...currentItem, size });
  document.getElementById('cartCount').textContent = cart.length;
  qvModal.classList.remove('open');
});

document.getElementById('qvClose').addEventListener('click', () => qvModal.classList.remove('open'));
document.getElementById('infoClose').addEventListener('click', () => infoModal.classList.remove('open'));
[qvModal, infoModal].forEach(m => m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); }));

let activeCustomer = JSON.parse(localStorage.getItem('superfit_customer') || 'null');
window.addEventListener('load', () => {
  if (window.SuperFitFirebase?.watchAuth) {
    window.SuperFitFirebase.watchAuth((u) => {
      if (u) {
        activeCustomer = u;
        localStorage.setItem('superfit_customer', JSON.stringify(u));
      }
    });
  }
});

// ---------- Store settings, coupons & cart ----------
const SF = window.__SF = { settings: { shippingFee: 60, freeShippingOver: 2000, storeOpen: true, closedMessage: '' }, coupon: null };
const num = (s) => parseFloat(String(s || '0').replace(/[^0-9.]/g, '')) || 0;
const fmtMoney = (n) => (isAr() ? Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ج.م' : 'LE ' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function cartTotals() {
  const subtotal = cart.reduce((s, i) => s + num(i.price), 0);
  let discount = 0;
  if (SF.coupon) {
    discount = SF.coupon.type === 'percent' ? subtotal * Number(SF.coupon.value) / 100 : Number(SF.coupon.value);
    discount = Math.min(discount, subtotal);
  }
  const after = subtotal - discount;
  const free = SF.settings.freeShippingOver > 0 && after >= SF.settings.freeShippingOver;
  const shipping = cart.length === 0 || free ? 0 : Number(SF.settings.shippingFee || 0);
  return { subtotal, discount, shipping, total: after + shipping };
}

const fieldCss = 'padding:11px 14px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);font-family:inherit';

function renderCart() {
  const body = document.getElementById('infoBody');
  document.getElementById('infoTitle').textContent = T('cart_title', 'Your Cart') + ' (' + cart.length + ')';
  if (cart.length === 0) {
    body.innerHTML = '<p style="color:var(--muted)">' + escHtml(T('cart_empty')) + '</p>';
    return;
  }
  const c = activeCustomer || {};
  const t = cartTotals();
  const itemsHtml = cart.map((i, idx) =>
    '<div style="display:flex;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)">' +
      '<img src="' + escHtml(i.img) + '" style="width:48px;height:60px;object-fit:cover;border-radius:8px">' +
      '<div style="flex:1"><strong>' + escHtml(i.title) + '</strong><div style="font-size:13px;color:var(--gold)">' + escHtml(T('size_lbl')) + ' ' + escHtml(i.size) + ' &bull; ' + escHtml(i.price) + '</div></div>' +
      '<button data-rm="' + idx + '" aria-label="Remove" style="background:none;border:1px solid var(--border);color:var(--muted);border-radius:50%;width:28px;height:28px">&times;</button>' +
    '</div>').join('');
  body.innerHTML = itemsHtml +
    '<div style="display:flex;gap:8px;margin-top:14px">' +
      '<input id="cpCode" placeholder="' + escHtml(T('coupon_ph')) + '" value="' + escHtml(SF.coupon?.code || '') + '" style="flex:1;' + fieldCss + '">' +
      '<button id="cpApply" type="button" class="btn-sm">' + escHtml(T('coupon_apply')) + '</button></div>' +
    '<div id="cpMsg" style="font-size:12px;margin-top:6px;color:var(--gold)"></div>' +
    '<div style="margin-top:12px;font-size:14px;display:grid;gap:4px">' +
      '<div style="display:flex;justify-content:space-between"><span>' + escHtml(T('subtotal')) + '</span><span>' + fmtMoney(t.subtotal) + '</span></div>' +
      (t.discount ? '<div style="display:flex;justify-content:space-between;color:#16a34a"><span>' + escHtml(T('discount')) + ' (' + escHtml(SF.coupon.code) + ')</span><span>- ' + fmtMoney(t.discount) + '</span></div>' : '') +
      '<div style="display:flex;justify-content:space-between"><span>' + escHtml(T('shipping')) + '</span><span>' + (t.shipping ? fmtMoney(t.shipping) : escHtml(T('free'))) + '</span></div>' +
      '<div style="display:flex;justify-content:space-between;font-weight:700;font-size:17px;border-top:1px solid var(--border);padding-top:8px;margin-top:4px"><span>' + escHtml(T('total')) + '</span><span>' + fmtMoney(t.total) + '</span></div>' +
    '</div>' +
    '<p style="margin:16px 0 10px;font-size:13px;color:var(--gold);font-weight:700;">' + escHtml(T('cod_heading')) + '</p>' +
    '<form id="checkoutForm" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
      '<input id="coName" type="text" placeholder="' + escHtml(T('ph_name')) + ' *" required minlength="2" value="' + escHtml(c.fullName) + '" style="' + fieldCss + '">' +
      '<input id="coPhone" type="tel" placeholder="' + escHtml(T('ph_phone')) + ' *" required minlength="10" value="' + escHtml(c.phone) + '" style="' + fieldCss + '">' +
      '<input id="coCity" type="text" placeholder="' + escHtml(T('ph_city')) + ' *" required minlength="2" value="' + escHtml(c.city) + '" style="grid-column:1/-1;' + fieldCss + '">' +
      '<input id="coAddress" type="text" placeholder="' + escHtml(T('ph_address')) + ' *" required minlength="5" value="' + escHtml(c.address) + '" style="grid-column:1/-1;' + fieldCss + '">' +
      '<input id="coNotes" type="text" placeholder="' + escHtml(T('ph_notes')) + '" style="grid-column:1/-1;' + fieldCss + '">' +
      '<button type="submit" class="btn-primary" style="grid-column:1/-1;width:100%;">' + escHtml(T('confirm_order')) + '</button>' +
    '</form>' +
    '<div id="orderMsg" style="margin-top:10px;font-size:13px;color:var(--gold);font-weight:700;"></div>';

  body.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => {
    cart.splice(Number(b.dataset.rm), 1);
    document.getElementById('cartCount').textContent = cart.length;
    renderCart();
  }));

  document.getElementById('cpApply').addEventListener('click', async () => {
    const code = document.getElementById('cpCode').value.trim().toUpperCase();
    const msg = document.getElementById('cpMsg');
    if (!code) { SF.coupon = null; renderCart(); return; }
    try {
      const cp = await window.SuperFitFirebase.findCoupon(code);
      const sub = cartTotals().subtotal;
      if (!cp || cp.active === false) throw new Error(isAr() ? 'كود الخصم غير صالح أو غير مفعل' : 'Invalid or inactive code');
      if (cp.expiresAt && Date.now() > cp.expiresAt) throw new Error(isAr() ? 'انتهت صلاحية هذا الكود' : 'This code has expired');
      if (cp.minOrder && sub < cp.minOrder) throw new Error((isAr() ? 'الحد الأدنى للطلب هو ' : 'Minimum order for this code is ') + fmtMoney(cp.minOrder));
      if (cp.maxUses && (cp.used || 0) >= cp.maxUses) throw new Error(isAr() ? 'تم الوصول للحد الأقصى لاستخدام هذا الكود' : 'This code has reached its usage limit');
      SF.coupon = cp;
      renderCart();
      document.getElementById('cpMsg').textContent = T('coupon_ok');
    } catch (err) {
      msg.style.color = '#dc2626';
      msg.textContent = err.message === 'Failed to fetch' ? (isAr() ? 'تعذر التحقق من الكود حالياً' : 'Could not verify the code right now') : err.message;
    }
  });

  document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById('orderMsg');
    const btn = e.target.querySelector('button[type="submit"]');
    if (SF.settings.storeOpen === false) { msgEl.style.color = '#dc2626'; msgEl.textContent = SF.settings.closedMessage || (isAr() ? 'المتجر مغلق حالياً.' : 'Store is currently closed.'); return; }
    btn.disabled = true;
    msgEl.style.color = 'var(--gold)';
    msgEl.textContent = T('placing_order');
    const profile = {
      fullName: document.getElementById('coName').value.trim(),
      phone: document.getElementById('coPhone').value.trim(),
      city: document.getElementById('coCity').value.trim(),
      address: document.getElementById('coAddress').value.trim(),
      email: '',
    };
    if (!profile.fullName || profile.phone.replace(/\D/g, '').length < 10 || !profile.city || !profile.address) {
      btn.disabled = false;
      msgEl.style.color = '#dc2626';
      msgEl.textContent = isAr() ? 'يرجى إدخال الاسم ورقم هاتف صحيح والمحافظة والعنوان بالتفصيل.' : 'Please enter your full name, a valid phone number, city, and full address.';
      return;
    }
    activeCustomer = { ...(activeCustomer || {}), ...profile };
    localStorage.setItem('superfit_customer', JSON.stringify(activeCustomer));

    const tt = cartTotals();
    const orderItems = cart.map((x) => ({ title: x.title, price: x.price, size: x.size, img: x.img, qty: 1, pid: x.pid || null }));
    const extra = {
      customerName: profile.fullName, customerEmail: profile.email || 'guest', phone: profile.phone, city: profile.city, address: profile.address,
      notes: document.getElementById('coNotes').value.trim(),
      subtotal: tt.subtotal, discount: tt.discount, shipping: tt.shipping, total: tt.total, totalNum: tt.total,
      coupon: SF.coupon ? SF.coupon.code : null, paymentMethod: 'Cash on Delivery',
    };
    let orderId = 'SF-' + Date.now().toString(36).toUpperCase().slice(-6);
    extra.id = orderId;
    let savedRemote = false;
    if (window.SuperFitFirebase?.saveOrder) {
      try {
        await Promise.race([
          window.SuperFitFirebase.saveOrder(orderItems, extra),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000)),
        ]);
        savedRemote = true;
        if (SF.coupon) window.SuperFitFirebase.bumpCouponUse(SF.coupon.code);
      } catch (err) {
        console.warn('Firebase order fallback to local:', err.message);
      }
    }
    const savedOrders = JSON.parse(localStorage.getItem('superfit_dash_orders') || '[]');
    savedOrders.unshift({ ...extra, items: orderItems, status: 'New', createdAtMs: Date.now(), createdAt: Date.now(), localOnly: !savedRemote });
    localStorage.setItem('superfit_dash_orders', JSON.stringify(savedOrders));

    msgEl.textContent = T('order_confirmed_msg').replace('{id}', orderId);
    cart.length = 0;
    SF.coupon = null;
    document.getElementById('cartCount').textContent = '0';
    btn.textContent = T('order_confirmed_btn');
  });
}

document.getElementById('openCart').addEventListener('click', () => {
  renderCart();
  infoModal.classList.add('open');
});

document.getElementById('openSearch').addEventListener('click', () => {
  document.getElementById('infoTitle').textContent = T('search_title', 'Search Products');
  document.getElementById('infoBody').innerHTML = '<input id="sInput" type="text" placeholder="' + escHtml(T('search_ph')) + '" style="width:100%;padding:12px 16px;border-radius:999px;border:1px solid var(--border);background:var(--bg);color:var(--text);margin-bottom:12px;font-family:inherit"><div id="sRes" style="max-height:260px;overflow:auto"></div>';
  infoModal.classList.add('open');
  const all = [...document.querySelectorAll('.product-card')].map(c => ({
    title: c.querySelector('.product-title')?.textContent || '',
    img: c.querySelector('img.primary')?.src || '',
    price: c.querySelector('.product-prices')?.textContent || ''
  }));
  document.getElementById('sInput').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    const hits = all.filter(x => x.title.toLowerCase().includes(q)).slice(0, 6);
    document.getElementById('sRes').innerHTML = hits.length
      ? hits.map(h => '<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)"><img src="' + escHtml(h.img) + '" style="width:40px;height:50px;object-fit:cover;border-radius:6px"><div><strong>' + escHtml(h.title) + '</strong><div style="font-size:12px;color:var(--gold)">' + escHtml(h.price) + '</div></div></div>').join('')
      : '<p style="color:var(--muted);font-size:13px">' + escHtml(T('no_results')) + '</p>';
  });
});

// Style Filter Pills ("All Styles", "OUTERWEAR", etc.)
document.querySelectorAll('#styleFilters .filter-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('#styleFilters .filter-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    const style = pill.dataset.style;
    document.querySelectorAll('.product-card').forEach((card) => {
      const catEl = card.querySelector('.product-cat');
      const cat = (catEl?.dataset.rawCat || catEl?.textContent || '').trim();
      card.classList.toggle('is-hidden', style !== 'ALL' && cat !== style);
    });
  });
});

// Firebase Sync: Catalog, Orders & Newsletter
window.addEventListener('load', () => {
  if (!window.SuperFitFirebase) return;
  const catalog = [...document.querySelectorAll('.product-card')].map(c => ({
    cat: (c.querySelector('.product-cat')?.dataset.rawCat || c.querySelector('.product-cat')?.textContent || '').trim(),
    title: c.querySelector('.product-title')?.textContent.trim() || '',
    price: c.querySelector('.product-prices')?.textContent.trim() || '',
    img: c.querySelector('img.primary')?.getAttribute('src') || ''
  }));
  window.SuperFitFirebase.syncCatalogSnapshot(catalog);

  document.querySelectorAll('.newsletter-form').forEach((form) => {
    form.addEventListener('submit', async () => {
      const btn = form.querySelector('button');
      if (btn && btn.dataset.i18n === 'nl_btn') btn.textContent = T('nl_done', 'Subscribed ✓');
      const email = form.querySelector('input[type="email"]')?.value.trim();
      if (email) {
        try { await window.SuperFitFirebase.saveNewsletter(email); } catch {}
      }
    });
  });
});
