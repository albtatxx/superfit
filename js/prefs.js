// Super Fit — Language (Arabic default <-> English) & Theme (Dark <-> Warm Beige Light)
(function () {
  const LANG_KEY = "superfit_lang";
  const THEME_KEY = "superfit_theme";

  const CAT_AR = {
    "OUTERWEAR": "جاكيتات ومعاطف",
    "HEAVYWEIGHT FLEECE": "هوديز وسويت شيرت",
    "KNITWEAR": "تريكو وبلوفرات",
    "BOXY TEE": "تيشيرتات أوفرسايز",
    "STREETWEAR": "ستريت وير",
  };

  const DICT = {
    ar: {
      // Announcement & Nav
      ann1: "كولكشن شتاء 26 متاح الآن",
      ann2: "ملابس ستريت وير فاخرة وإصدارات محدودة",
      ann3: "شحن لجميع محافظات مصر",
      ann4: "الدفع عند الاستلام",
      nav_home: "الرئيسية",
      nav_look: "تسوق الإطلالة",
      nav_w26: "شتاء 26",
      nav_w25: "شتاء 25",
      nav_summer: "الصيف",
      nav_logo: "الشعار",
      nav_dash: "لوحة التحكم",
      nav_login: "حسابي",
      nav_back: "العودة للمتجر",
      nav_store: "عرض المتجر",

      // Hero
      hero_badge: "سوبر فيت • كولكشن شتاء 26",
      hero_title: 'ارتدِ التاج.<br><span class="accent">سوبر فيت</span><br>كولكشن.',
      hero_desc: "تيشيرتات أوفرسايز، خامات شتوية ثقيلة وتصاميم عصرية مريحة تناسب كل يوم.",
      hero_cta1: "تسوق الكولكشن",
      hero_cta2: "تسوق الإطلالة",

      // Countdown
      cd_eyebrow: "سوبر فيت — عرض خاص",
      cd_title: "عرض الموسم المحدود",
      cd_sub: "أسعار خاصة على الجاكيتات والهوديز لفترة محدودة",
      cd_days: "أيام",
      cd_hours: "ساعات",
      cd_mins: "دقائق",
      cd_secs: "ثواني",

      // Shop the look
      sec_featured: "إطلالات مختارة",
      sec_look_title: "تسوق الإطلالة",
      all_pieces: "كل القطع",
      shop_full_look: "اطلب الطقم كامل",
      added_check: "تمت الإضافة ✓",
      look1_tag: "إطلالة 01 • ستريت كاجوال",
      look1_title: "جاكيت جلد بومبر وبنطلون كارجو",
      look1_p1: "• جاكيت جلد مطفي قصير",
      look1_p2: "• هودي أوفرسايز رمادي غامق",
      look1_p3: "• بنطلون كارجو واسع زيتوني",
      look2_tag: "إطلالة 02 • شتاء فاخر",
      look2_title: "سويت شيرت ثقيل ودنيم واسع",
      look2_p1: "• سويت شيرت مطرز فاخر",
      look2_p2: "• سويت شيرت راجلان ثقيل",
      look2_p3: "• جينز واسع أزرق داكن",
      look3_tag: "إطلالة 03 • أناقة مونوكروم",
      look3_title: "معطف صوف قصير وبنطلون واسع",
      look3_p1: "• معطف صوف بحزام (بني إسبريسو)",
      look3_p2: "• تيشيرت بوكسي خامة ثقيلة",
      look3_p3: "• بنطلون دنيم واسع داكن",

      // Men / Women
      tile_men: "رجالي",
      tile_women: "حريمي",

      // Sections & Filters
      eyebrow_w26: "شتاء 26",
      sec_arrivals: "وصل حديثاً",
      shop_drop: "تسوق الآن",
      filter_all: "كل الستايلات",
      filter_outer: "جاكيتات ومعاطف",
      filter_fleece: "هوديز وزيب أب",
      filter_knit: "تريكو وبلوفرات",
      filter_tee: "تيشيرتات أوفرسايز",
      sec_w25: "شتاء 25",
      sec_summer: "كولكشن الصيف",
      view_all: "عرض الكل",
      sec_pieces: "تسوق حسب القطعة",
      piece_jackets: "جاكيتات",
      piece_zipups: "زيب أب",
      piece_knitwear: "تريكو",
      piece_sweatshirts: "سويت شيرت",
      piece_sweatpants: "سويت بانتس",

      // Statement & Video
      stmt_eyebrow: "سوبر فيت",
      stmt_title: "مصمم للشتاء.",
      stmt_desc: "خامات أثقل. قصّات أدق. شتاء 26 بنفس ثقة وأناقة سوبر فيت المصممة للبرد.",
      video_desc: "سوبر فيت براند ملابس عصري يجمع بين القصّات النظيفة، الخامات الممتازة، والمقاس المثالي لكل يوم. كل قطعة مصممة لتمنحك إطلالة واثقة ومريحة.",

      // Trust
      trust1_t: "توصيل لجميع المحافظات",
      trust1_p: "شحن سريع وموثوق لكل أنحاء مصر.",
      trust2_t: "استبدال واسترجاع سهل",
      trust2_p: "سياسة واضحة ومرنة للاستبدال والاسترجاع.",
      trust3_t: "دليل المقاسات",
      trust3_p: "مقاسات دقيقة وموضحة لكل قطعة.",

      // Newsletter & Footer
      nl_title: "كن أول من يعلم.",
      nl_desc: "أحدث الإصدارات والعروض وإعادة التوفر مباشرة على بريدك.",
      nl_ph: "البريد الإلكتروني",
      nl_btn: "اشترك",
      nl_done: "تم الاشتراك ✓",
      ft_about: "سوبر فيت براند ملابس عصري يجمع بين الجودة العالية والتصميم الأنيق والمقاس المثالي.",
      ft_explore: "استكشف",
      ft_policies: "السياسات",
      ft_pol1: "سياسة الشحن",
      ft_pol2: "الاستبدال والاسترجاع",
      ft_pol3: "دليل المقاسات",
      ft_connect: "تواصل معنا",
      ft_nl: "النشرة البريدية",
      ft_copy: "© 2026 سوبر فيت (Super Fit). جميع الحقوق محفوظة.",

      // Quick View, Cart & Search
      qv_btn: "معاينة سريعة",
      qv_add: "أضف إلى السلة",
      qv_soldout: "نفد المخزون",
      save_prefix: "وفر",
      cart_title: "سلة التسوق",
      cart_empty: "سلة التسوق فارغة حالياً. اضغط على أي منتج لمعاينته وإضافته للسلة.",
      size_lbl: "المقاس",
      coupon_ph: "كود الخصم",
      coupon_apply: "تطبيق",
      coupon_ok: "تم تطبيق كود الخصم ✓",
      subtotal: "المجموع الفرعي",
      discount: "الخصم",
      shipping: "الشحن",
      free: "مجاني",
      total: "الإجمالي",
      cod_heading: "بيانات العميل والتوصيل (الدفع عند الاستلام):",
      ph_name: "الاسم بالكامل",
      ph_phone: "رقم الهاتف",
      ph_city: "المحافظة / المدينة",
      ph_email_opt: "البريد الإلكتروني (اختياري)",
      ph_address: "عنوان التوصيل بالتفصيل",
      ph_notes: "ملاحظات على الطلب (اختياري)",
      confirm_order: "تأكيد الطلب",
      placing_order: "جاري تسجيل طلبك...",
      order_confirmed_btn: "تم تأكيد الطلب ✓",
      order_confirmed_msg: "تم تأكيد طلبك بنجاح! رقم الطلب: {id}. سنتواصل معك قريباً لتأكيد التوصيل.",
      have_account: "لديك حساب؟ تسجيل الدخول ←",
      search_title: "ابحث عن منتج",
      search_ph: "اكتب اسم المنتج...",
      no_results: "لا توجد نتائج مطابقة.",

      // Login Page
      login_ann1: "بوابة عملاء سوبر فيت",
      login_ann2: "تسجيل دخول وحساب جديد",
      login_ann3: "تتبع طلباتك بسهولة",
      login_eyebrow: "سوبر فيت • بوابة العملاء",
      login_title: "حساب العميل",
      login_sub: "سجّل دخولك أو أنشئ حساباً جديداً لحفظ بيانات التوصيل ومتابعة طلباتك.",
      tab_login: "تسجيل الدخول",
      tab_register: "حساب جديد",
      lbl_email: "البريد الإلكتروني",
      lbl_password: "كلمة المرور",
      lbl_name: "الاسم بالكامل",
      lbl_phone: "رقم الهاتف",
      lbl_city: "المحافظة / المدينة",
      lbl_address: "العنوان بالتفصيل",
      lbl_new_pass: "كلمة المرور (6 أحرف على الأقل)",
      btn_signin: "تسجيل الدخول إلى سوبر فيت",
      btn_create_acc: "إنشاء حساب جديد",
      btn_continue: "متابعة التسوق",
      btn_signout: "تسجيل الخروج",

      // Logo Page
      logo_ann1: "الهوية البصرية لسوبر فيت",
      logo_ann2: "الشعار الرسمي ونظام الألوان",
      logo_ann3: "النسخة السوداء والبيج والذهبي",
      logo_eyebrow: "الهوية البصرية",
      logo_title: "شعار سوبر فيت الرسمي",
      logo_dl: "تحميل الشعار الأصلي",
      logo_tokens: "ألوان العلامة التجارية",
      logo_system: "نظام الألوان والشعار",
      sw_charcoal: "فحمي داكن (#141414)",
      sw_obsidian: "أسود أوبسيديان (#0B0B0B)",
      sw_cream: "بيج دافئ (#E4E1DA)",
      sw_gold: "ذهبي ملكي (#D4AF37)",

      // Theme & Lang buttons
      theme_to_light: "بيج فاتح",
      theme_to_dark: "داكن",
      lang_switch: "EN",
    },
    en: {
      ann1: "WINTER 26 DROP IS LIVE NOW",
      ann2: "LUXURY STREETWEAR & LIMITED OUTERS",
      ann3: "SHIPPING ACROSS EGYPT",
      ann4: "CASH ON DELIVERY",
      nav_home: "Home",
      nav_look: "Shop the Look",
      nav_w26: "Winter 26",
      nav_w25: "Winter 25",
      nav_summer: "Summer",
      nav_logo: "Brand Logo",
      nav_dash: "Dashboard",
      nav_login: "Login",
      nav_back: "Back to Store",
      nav_store: "View Store",

      hero_badge: "Super Fit • Winter 26 Campaign",
      hero_title: 'WEAR THE CROWN.<br><span class="accent">SUPER FIT</span><br>COLLECTION.',
      hero_desc: "Oversized tees, heavyweight fleece and clean everyday silhouettes crafted for modern city wear.",
      hero_cta1: "Shop the drop",
      hero_cta2: "Shop the Look",

      cd_eyebrow: "SUPER FIT — FEATURED DROP",
      cd_title: "SEASONAL ARCHIVE OFFER",
      cd_sub: "Limited-run outerwear & fleece pricing ends soon",
      cd_days: "DAYS",
      cd_hours: "HOURS",
      cd_mins: "MINUTES",
      cd_secs: "SECONDS",

      sec_featured: "FEATURED DROPS",
      sec_look_title: "Shop the Look",
      all_pieces: "All pieces",
      shop_full_look: "Shop Full Look",
      added_check: "Added ✓",
      look1_tag: "LOOK 01 • URBAN ARMOR",
      look1_title: "Leather Bomber & Washed Cargo",
      look1_p1: "• Cropped Matte Leather Bomber",
      look1_p2: "• Oversized Washed Charcoal Hoodie",
      look1_p3: "• Wide-Leg Olive Cargo Pants",
      look2_tag: "LOOK 02 • WINTER STREET LUXE",
      look2_title: "Heavyweight Fleece & Raw Denim",
      look2_p1: "• Narcissist Embroidered Crewneck",
      look2_p2: "• Creative Dept Raglan Sweatshirt",
      look2_p3: "• Relaxed Indigo Wide Denim",
      look3_tag: "LOOK 03 • ATELIER MONOCHROME",
      look3_title: "Cropped Wool Coat & Tailored Wide",
      look3_p1: "• Cinch Belted Wool Coat (Espresso)",
      look3_p2: "• Heavyweight Boxy Base Tee",
      look3_p3: "• Wide-Leg Dark Denim Trousers",

      tile_men: "MEN",
      tile_women: "WOMEN",

      eyebrow_w26: "WINTER 26",
      sec_arrivals: "New arrivals",
      shop_drop: "Shop the drop",
      filter_all: "All Styles",
      filter_outer: "Outerwear & Bombers",
      filter_fleece: "Oversized Hoodies & Zip-Ups",
      filter_knit: "Knitwear",
      filter_tee: "Boxy Tees",
      sec_w25: "Winter 25",
      sec_summer: "Summer Collection",
      view_all: "View all",
      sec_pieces: "Shop by piece",
      piece_jackets: "JACKETS",
      piece_zipups: "ZIP-UPS",
      piece_knitwear: "KNITWEAR",
      piece_sweatshirts: "SWEATSHIRTS",
      piece_sweatpants: "SWEATPANTS",

      stmt_eyebrow: "SUPER FIT",
      stmt_title: "BUILT FOR THE COLD.",
      stmt_desc: "Heavier fabrics. Sharper cuts. Winter 26 is the same confident Super Fit, built for the cold.",
      video_desc: "Super Fit is a premium clothing brand built around clean silhouettes, quality fabrics and a confident, everyday fit. Every piece is designed to make you feel like royalty - comfortable, bold and effortlessly stylish.",

      trust1_t: "Delivery across Egypt",
      trust1_p: "Shipping to every Governorate.",
      trust2_t: "Refund & exchange",
      trust2_p: "Clear return and exchange terms.",
      trust3_t: "Size guidance",
      trust3_p: "Detailed measurements on every piece.",

      nl_title: "Be first to know.",
      nl_desc: "Drops, restocks and offers, straight to your inbox.",
      nl_ph: "E-mail",
      nl_btn: "Subscribe",
      nl_done: "Subscribed ✓",
      ft_about: "Super Fit is a premium clothing brand: clean silhouettes, quality fabrics and a crown-worthy fit.",
      ft_explore: "Explore",
      ft_policies: "Policies",
      ft_pol1: "Shipping Policy",
      ft_pol2: "Refund & Exchange",
      ft_pol3: "Size Guidance",
      ft_connect: "Connect",
      ft_nl: "Newsletter",
      ft_copy: "© 2026, Super Fit. All rights reserved.",

      qv_btn: "Quick View",
      qv_add: "Add to Cart",
      qv_soldout: "Sold Out",
      save_prefix: "Save",
      cart_title: "Your Cart",
      cart_empty: "Your cart is empty. Hover any product and click Quick View to add items.",
      size_lbl: "Size",
      coupon_ph: "Discount code",
      coupon_apply: "Apply",
      coupon_ok: "Code applied ✓",
      subtotal: "Subtotal",
      discount: "Discount",
      shipping: "Shipping",
      free: "Free",
      total: "Total",
      cod_heading: "Customer & Delivery Details (Cash on Delivery):",
      ph_name: "Your Name",
      ph_phone: "Phone Number",
      ph_city: "Governorate / City",
      ph_email_opt: "Email (optional)",
      ph_address: "Delivery Address",
      ph_notes: "Order notes (optional)",
      confirm_order: "Confirm Order",
      placing_order: "Placing your order...",
      order_confirmed_btn: "Order Confirmed ✓",
      order_confirmed_msg: "Order confirmed! Your order number: {id}. We will call you soon to confirm delivery.",
      have_account: "Have an account? Sign In →",
      search_title: "Search Products",
      search_ph: "Type product name...",
      no_results: "No matching products found.",

      login_ann1: "SUPER FIT MEMBER PORTAL",
      login_ann2: "SIGN IN OR CREATE ACCOUNT",
      login_ann3: "TRACK YOUR ORDERS EASILY",
      login_eyebrow: "SUPER FIT • CLIENT PORTAL",
      login_title: "Member Access",
      login_sub: "Sign in or register your customer profile to sync orders and preferences with Firebase.",
      tab_login: "Sign In",
      tab_register: "New Customer",
      lbl_email: "Email Address",
      lbl_password: "Password",
      lbl_name: "Your Name",
      lbl_phone: "Phone Number",
      lbl_city: "Governorate / City",
      lbl_address: "Address",
      lbl_new_pass: "Password (min 6 chars)",
      btn_signin: "Sign In to Super Fit",
      btn_create_acc: "Create Account",
      btn_continue: "Continue Shopping",
      btn_signout: "Sign Out",

      logo_ann1: "SUPER FIT BRAND IDENTITY",
      logo_ann2: "OFFICIAL LOGO & DESIGN SYSTEM",
      logo_ann3: "BLACK, BEIGE & CROWN GOLD EDITION",
      logo_eyebrow: "BRAND IDENTITY",
      logo_title: "Super Fit Official Logo",
      logo_dl: "Download Original Logo",
      logo_tokens: "BRAND TOKENS",
      logo_system: "Color System & Emblem",
      sw_charcoal: "Charcoal (#141414)",
      sw_obsidian: "Obsidian (#0B0B0B)",
      sw_cream: "Warm Cream (#E4E1DA)",
      sw_gold: "Crown Gold (#D4AF37)",

      theme_to_light: "Beige",
      theme_to_dark: "Dark",
      lang_switch: "عربي",
    },
  };

  const SUN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const MOON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function getLang() { return localStorage.getItem(LANG_KEY) || "ar"; }
  function getTheme() { return localStorage.getItem(THEME_KEY) || "dark"; }

  function t(key, fallback) {
    const lang = getLang();
    return (DICT[lang] && DICT[lang][key]) || (DICT.en && DICT.en[key]) || fallback || key;
  }

  function translateCat(cat) {
    const c = String(cat || "").trim().toUpperCase();
    return getLang() === "ar" ? (CAT_AR[c] || cat) : cat;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      const isLight = theme === "light";
      btn.innerHTML = (isLight ? MOON_SVG : SUN_SVG) + `<span>${isLight ? t("theme_to_dark") : t("theme_to_light")}</span>`;
      btn.title = isLight ? t("theme_to_dark") : t("theme_to_light");
    });
  }

  function applyLang(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = t(el.dataset.i18n);
      if (val) el.textContent = val;
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const val = t(el.dataset.i18nHtml);
      if (val) el.innerHTML = val;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      const val = t(el.dataset.i18nPh);
      if (val) el.setAttribute("placeholder", val);
    });

    // Dynamic storefront cards
    document.querySelectorAll(".quick-view-btn").forEach((b) => {
      b.textContent = t("qv_btn");
    });
    document.querySelectorAll(".shop-outfit-btn").forEach((b) => {
      b.textContent = t("shop_full_look");
    });
    document.querySelectorAll(".product-card").forEach((card) => {
      const catEl = card.querySelector(".product-cat");
      if (catEl) {
        if (!catEl.dataset.rawCat) catEl.dataset.rawCat = catEl.textContent.trim();
        catEl.textContent = translateCat(catEl.dataset.rawCat);
      }
      const badge = card.querySelector(".badge-save");
      if (badge && badge.textContent.trim()) {
        if (badge.classList.contains("badge-soldout")) {
          badge.textContent = t("qv_soldout");
        } else {
          const m = badge.textContent.match(/([0-9,.]+)/);
          if (m) badge.textContent = lang === "ar" ? `وفر ${m[1]} ج.م` : `Save LE ${m[1]}`;
        }
      }
    });

    // Update toggle buttons
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.textContent = lang === "ar" ? "EN" : "عربي";
    });

    // Refresh theme button label for the new language
    applyTheme(getTheme());
    window.dispatchEvent(new CustomEvent("sf:lang", { detail: lang }));
  }

  function setLang(lang) {
    localStorage.setItem(LANG_KEY, lang);
    applyLang(lang);
  }
  function setTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
    applyTheme(theme);
    window.dispatchEvent(new CustomEvent("sf:theme", { detail: theme }));
  }
  function toggleLang() { setLang(getLang() === "ar" ? "en" : "ar"); }
  function toggleTheme() { setTheme(getTheme() === "light" ? "dark" : "light"); }

  // Apply immediately before first paint to prevent flicker
  document.documentElement.lang = getLang();
  document.documentElement.dir = getLang() === "ar" ? "rtl" : "ltr";
  document.documentElement.setAttribute("data-theme", getTheme());

  window.SFPrefs = { getLang, getTheme, setLang, setTheme, toggleLang, toggleTheme, t, translateCat, applyLang, applyTheme };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-lang-toggle]").forEach((b) => b.addEventListener("click", toggleLang));
    document.querySelectorAll("[data-theme-toggle]").forEach((b) => b.addEventListener("click", toggleTheme));
    applyLang(getLang());
    // Mobile side drawer
    const drawer = document.getElementById("mobileDrawer");
    const backdrop = document.getElementById("mobileDrawerBackdrop");
    const openDrawer = () => {
      if (!drawer) return;
      drawer.classList.add("open");
      backdrop?.classList.add("open");
      document.body.style.overflow = "hidden";
    };
    const closeDrawer = () => {
      if (!drawer) return;
      drawer.classList.remove("open");
      backdrop?.classList.remove("open");
      document.body.style.overflow = "";
    };
    document.querySelectorAll("[data-drawer-open]").forEach((b) => b.addEventListener("click", openDrawer));
    document.querySelectorAll("[data-drawer-close]").forEach((b) => b.addEventListener("click", closeDrawer));
    backdrop?.addEventListener("click", closeDrawer);
    drawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeDrawer));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
  });
})();
