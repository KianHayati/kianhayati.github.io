// منطق هر صفحه. نام صفحه از <body data-page="..."> خوانده می‌شود.
"use strict";

const CATS = ["بالاتنه", "پایین‌تنه", "کفش", "اکسسوری"];
const PAGES = {};

/* ---------- صفحه‌ی اصلی ---------- */
PAGES.home = () => {
  $("#heroArt").innerHTML = [3, 8, 10].map(id => `<div>${art(byId(id))}</div>`).join("");
  $("#marquee").innerHTML = ["ارسال رایگان بالای ۵ میلیون", "۱۴ روز مهلت تعویض", "دوخت ایران", "کالکشن زمستان"]
    .map(t => `<span>✦ ${t}</span>`).join("").repeat(6);

  $("#cats").innerHTML = [["بالاتنه", 4], ["پایین‌تنه", 6], ["کفش", 9], ["اکسسوری", 11]].map(([cat, id]) => `
    <a class="cat-tile" href="shop.html?cat=${cat}">
      ${art(byId(id))}
      <span>${cat}<small>${fa(PRODUCTS.filter(p => p.cat === cat).length)} محصول</small></span>
    </a>`).join("");

  // فهرست پرفروش‌ها دستی انتخاب شده است
  const rail = () => { $("#rail").innerHTML = [1, 6, 3, 8, 4, 2].map(byId).map(card).join(""); };

  const slots = ["بالاتنه", "پایین‌تنه", "کفش"].map(cat => ({ items: PRODUCTS.filter(p => p.cat === cat), i: 0 }));
  const item = s => s.items[s.i];
  const studio = () => {
    $("#board").innerHTML = slots.map((s, n) => { const p = item(s); return `
      <div class="slot">
        <figure>${art(p, colorOf(p))}<figcaption>${p.name}</figcaption></figure>
        <div class="slot-nav">
          <button class="round" data-slot="${n}" data-step="-1" aria-label="${p.cat} قبلی">→</button>
          <button class="round" data-slot="${n}" data-step="1" aria-label="${p.cat} بعدی">←</button>
        </div>
      </div>`; }).join("");
    $("#setTotal").textContent = money(slots.reduce((n, s) => n + item(s).price, 0));
  };

  document.addEventListener("click", e => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.scroll) $("#rail").scrollBy({ left: +t.dataset.scroll * $("#rail").clientWidth * 0.8 });
    else if (t.dataset.slot) {
      const s = slots[+t.dataset.slot];
      s.i = (s.i + +t.dataset.step + s.items.length) % s.items.length;
      studio();
    } else if (t.id === "addSet") {
      slots.map(item).forEach(p => {
        const wanted = p.cat === "کفش" ? "40" : "M";
        addToCart(p.id, colorOf(p), p.sizes.includes(wanted) ? wanted : p.sizes[0]);
      });
      toast("ست اضافه شد. سایزها را در سبد بررسی کن");
    }
  });
  document.addEventListener("view:change", () => { rail(); studio(); });
  rail();
  studio();
};

/* ---------- فروشگاه ---------- */
PAGES.shop = () => {
  const form = $("#filters");
  const max = Math.max(...PRODUCTS.map(p => p.price));
  const check = (name, value, label, extra = "") =>
    `<label class="check"><input type="checkbox" name="${name}" value="${value}"><span>${extra}${label}</span></label>`;
  const colorNames = [...new Set(PRODUCTS.flatMap(p => p.colors.map(c => COLOR_NAMES[c])))];
  const dot = name => `<i class="dot" style="background:${Object.keys(COLOR_NAMES).find(c => COLOR_NAMES[c] === name)}"></i>`;

  $("#fCat").innerHTML = CATS.map(c => check("cat", c, c)).join("");
  $("#fColor").innerHTML = colorNames.map(c => check("color", c, c, dot(c))).join("");
  $("#fSize").innerHTML = ["S", "M", "L", "XL", "38", "39", "40", "41", "42", "43"].map(s => check("size", s, s)).join("");
  form.price.max = max;
  form.price.value = max;

  const cat = params.get("cat");
  if (CATS.includes(cat)) $(`[name=cat][value="${cat}"]`, form).checked = true;
  if (matchMedia("(min-width: 901px)").matches) $("#filterBox").open = true;

  const norm = s => s.replaceAll("‌", " ").trim();
  const render = () => {
    const f = new FormData(form);
    const cats = f.getAll("cat"), colors = f.getAll("color"), sizes = f.getAll("size");
    const q = norm($("#search").value), sort = $("#sort").value;
    const list = PRODUCTS.filter(p =>
      (!cats.length || cats.includes(p.cat)) &&
      (!colors.length || p.colors.some(c => colors.includes(COLOR_NAMES[c]))) &&
      (!sizes.length || p.sizes.some(s => sizes.includes(s))) &&
      p.price <= +f.get("price") &&
      norm(p.name).includes(q));
    list.sort((a, b) => sort === "cheap" ? a.price - b.price : sort === "expensive" ? b.price - a.price : b.id - a.id);
    // وقتی رنگی فیلتر شده، کارت همان رنگ را نشان بده
    if (colors.length) list.forEach(p => {
      if (!colors.includes(COLOR_NAMES[colorOf(p)])) picked[p.id] = p.colors.find(c => colors.includes(COLOR_NAMES[c]));
    });
    $("#grid").innerHTML = list.map(card).join("");
    $("#empty").hidden = list.length > 0;
    $("#resultCount").textContent = `${fa(list.length)} محصول`;
    $("#priceOut").textContent = money(+f.get("price"));
  };

  form.addEventListener("input", render);
  form.addEventListener("reset", () => setTimeout(() => {
    form.price.value = max;
    $$("input[type=checkbox]", form).forEach(i => { i.checked = false; });
    Object.keys(picked).forEach(k => delete picked[k]);
    render();
  }));
  $("#search").addEventListener("input", render);
  $("#sort").addEventListener("change", render);
  document.addEventListener("view:change", () => {
    $("#grid").innerHTML = $$("#grid .card [data-wish]").map(b => card(byId(+b.dataset.wish))).join("");
  });
  render();
};

/* ---------- محصول ---------- */
PAGES.product = () => {
  const p = byId(+params.get("id"));
  if (!p) {
    $("#product").innerHTML = '<p class="empty">این محصول پیدا نشد. <a class="more" href="shop.html">رفتن به فروشگاه</a></p>';
    $(".related-title").hidden = true;
    return;
  }
  setCurrent(p);
  document.title = `${p.name} | نَخ`;
  const render = () => { $("#product").innerHTML = detailHTML(p, true); };
  document.addEventListener("view:change", render);
  render();
  $("#related").innerHTML = CATS.filter(c => c !== p.cat).map(c => {
    const items = PRODUCTS.filter(x => x.cat === c);
    return card(items[p.id % items.length]);
  }).join("");
};

/* ---------- تسویه و ثبت سفارش ---------- */
PAGES.checkout = () => {
  const form = $("#orderForm");
  let done = false;
  const user = load("nakh-user", null);
  const address = load("nakh-address", {});
  const prefill = { name: user?.name, phone: user?.phone, ...address };
  Object.entries(prefill).forEach(([k, v]) => { if (form.elements[k] && v) form.elements[k].value = v; });

  const render = () => {
    if (done) return;
    $("#checkoutBox").hidden = !cart.length;
    $("#emptyCart").hidden = cart.length > 0;
    const t = totals(form.elements.method.value);
    $("#orderSummary").innerHTML = cart.map((l, i) => lineHTML(l, i, false)).join("") +
      couponForm(t.percent) + totalsHTML(t);
  };
  form.addEventListener("change", render);
  document.addEventListener("cart:change", render);

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!cart.length) return;
    ["phone", "postal"].forEach(n => { form.elements[n].value = latinDigits(form.elements[n].value.trim()); });
    if (!/^09\d{9}$/.test(form.elements.phone.value)) return toast("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود");
    if (!/^\d{10}$/.test(form.elements.postal.value)) return toast("کد پستی باید ۱۰ رقم باشد");

    const data = Object.fromEntries(new FormData(form));
    const t = totals(data.method);
    const order = {
      id: "NK-" + Date.now().toString().slice(-6),
      date: new Date().toISOString(),
      owner: user?.phone ?? data.phone,
      items: cart,
      total: t.total,
      method: SHIPPING[data.method][0],
      to: `${data.city}، ${data.address}`
    };
    save("nakh-orders", [order, ...load("nakh-orders", [])]);
    save("nakh-address", { city: data.city, address: data.address, postal: data.postal });
    done = true;
    cart = [];
    coupon = "";
    save("nakh-coupon", coupon);
    renderCart();
    $("#checkoutBox").hidden = true;
    $("#success").hidden = false;
    $("#orderId").textContent = order.id;
    scrollTo({ top: 0 });
  });
  render();
};

/* ---------- حساب کاربری (نمایشی، بدون سرور) ---------- */
PAGES.account = () => {
  const box = $("#account");
  const TABS = { orders: "سفارش‌ها", wish: "علاقه‌مندی‌ها", address: "نشانی", profile: "مشخصات" };
  let tab = Object.hasOwn(TABS, params.get("tab")) ? params.get("tab") : "orders";

  const views = {
    orders(user) {
      const orders = load("nakh-orders", []).filter(o => o.owner === user.phone);
      if (!orders.length) return '<p class="empty">هنوز سفارشی نداری. <a class="more" href="shop.html">شروع خرید</a></p>';
      return orders.map(o => `
        <article class="panel order">
          <div class="order-head"><b dir="ltr">${esc(o.id)}</b><span>${new Date(o.date).toLocaleDateString("fa-IR")}</span><span class="status">ثبت شد (آزمایشی)</span></div>
          ${o.items.filter(l => byId(l.id)).map((l, i) => lineHTML(l, i, false)).join("")}
          <p>${esc(o.method)} به ${esc(o.to)}</p>
          <p><b>مبلغ: ${money(o.total)}</b></p>
        </article>`).join("");
    },
    wish() {
      const list = PRODUCTS.filter(p => wish.includes(p.id));
      return list.length ? `<div class="grid">${list.map(card).join("")}</div>`
        : '<p class="empty">چیزی ذخیره نکرده‌ای. روی قلب محصول‌ها بزن.</p>';
    },
    address() {
      const a = load("nakh-address", {});
      return `
        <form class="panel form" id="addressForm">
          <label>شهر<input name="city" value="${esc(a.city)}" required></label>
          <label>کد پستی<input name="postal" value="${esc(a.postal)}" inputmode="numeric" maxlength="10" required></label>
          <label class="wide">نشانی کامل<textarea name="address" rows="3" required>${esc(a.address)}</textarea></label>
          <button class="btn">ذخیره‌ی نشانی</button>
        </form>`;
    },
    profile(user) {
      return `
        <form class="panel form" id="profileForm">
          <label>نام<input name="name" value="${esc(user.name)}" required></label>
          <label>موبایل<input value="${esc(user.phone)}" disabled></label>
          <button class="btn">ذخیره</button>
          <button class="btn ghost" type="button" id="wipe">پاک کردن همه‌ی اطلاعات من</button>
        </form>`;
    }
  };

  const render = () => {
    const user = load("nakh-user", null);
    // علاقه‌مندی‌ها بدون ورود هم دیده می‌شوند
    if (!user && tab !== "wish") {
      box.innerHTML = `
        <form class="panel form login" id="loginForm">
          <h1>ورود به حساب</h1>
          <p class="note wide">ورود نمایشی است: رمز و پیامک ندارد و اطلاعات فقط در همین مرورگر می‌ماند.</p>
          <label class="wide">نام<input name="name" autocomplete="name" required></label>
          <label class="wide">موبایل<input name="phone" inputmode="numeric" maxlength="11" placeholder="09xxxxxxxxx" required></label>
          <button class="btn wide">ورود</button>
        </form>`;
      return;
    }
    box.innerHTML = `
      <div class="account-head">
        <h1>${user ? `سلام، ${esc(user.name)}` : "علاقه‌مندی‌ها"}</h1>
        ${user ? '<button class="btn ghost small" id="logout">خروج</button>' : '<a class="btn ghost small" href="account.html">ورود</a>'}
      </div>
      ${user ? `<div class="tabs">${Object.entries(TABS).map(([k, v]) =>
        `<button class="chip" data-tab="${k}" aria-pressed="${k === tab}">${v}</button>`).join("")}</div>` : ""}
      ${views[tab](user)}`;
  };

  document.addEventListener("click", e => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; render(); }
    else if (t.id === "logout") { save("nakh-user", null); tab = "orders"; render(); }
    else if (t.id === "wipe" && confirm("همه‌ی سفارش‌ها، نشانی و علاقه‌مندی‌ها پاک شود؟")) {
      ["nakh-user", "nakh-orders", "nakh-address", "nakh-wish", "nakh-cart", "nakh-coupon"]
        .forEach(k => { try { localStorage.removeItem(k); } catch { /* مهم نیست */ } });
      location.href = "index.html";
    }
  });

  box.addEventListener("submit", e => {
    e.preventDefault();
    const id = e.target.getAttribute("id");
    const data = Object.fromEntries(new FormData(e.target));
    if (id === "loginForm") {
      const phone = latinDigits(data.phone.trim());
      if (!/^09\d{9}$/.test(phone)) return toast("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود");
      save("nakh-user", { name: data.name.trim(), phone });
      render();
    } else if (id === "addressForm") {
      data.postal = latinDigits(data.postal.trim());
      if (!/^\d{10}$/.test(data.postal)) return toast("کد پستی باید ۱۰ رقم باشد");
      save("nakh-address", data);
      toast("نشانی ذخیره شد");
    } else if (id === "profileForm") {
      save("nakh-user", { ...load("nakh-user", {}), name: data.name.trim() });
      render();
      toast("ذخیره شد");
    }
  });

  document.addEventListener("view:change", render);
  render();
};

/* ---------- راهنمای سایز و تماس ---------- */
PAGES.size = () => {
  $("#sizeForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    $("#sizeResult").textContent = `سایز پیشنهادی: ${suggestSize(+f.get("h"), +f.get("w"))}`;
  });
};

PAGES.contact = () => {
  $("#contactForm").addEventListener("submit", e => {
    e.preventDefault();
    e.target.reset();
    toast("فرم آزمایشی است؛ پیامی ارسال نشد");
  });
};

PAGES[document.body.dataset.page]?.();

/* ---------- ورود نرم بخش‌ها و شمارنده ---------- */
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("visible");
    $$("[data-count]", en.target).forEach(el => {
      const end = +el.dataset.count, start = performance.now();
      const tick = now => {
        const k = Math.min(1, Math.max(0, (now - start) / 1200));
        el.textContent = fa(Math.round(end * k));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.unobserve(en.target);
  }), { threshold: 0.15 });
  $$(".reveal").forEach(el => io.observe(el));
}
