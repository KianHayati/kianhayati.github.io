// منطق مشترک: داده، سبد خرید، نمایش سریع و رویدادها. منطق هر صفحه در pages.js است.
"use strict";

const FREE_SHIPPING = 5000000;
const SHIPPING = { post: ["پست پیشتاز", 90000], courier: ["پیک (همان روز)", 150000] };
// کدهای تخفیف آزمایشی (درصد). در فروشگاه واقعی باید سمت سرور بررسی شود.
const COUPONS = { NAKH10: 10, WINTER20: 20 };

const COLOR_NAMES = {
  "#2f4bd8": "آبی", "#3d5a80": "آبی", "#22303f": "آبی", "#14130f": "مشکی", "#2b2b30": "مشکی",
  "#e8dcc4": "کرم", "#d9c7a3": "کرم", "#8a8266": "کرم", "#f2efe6": "سفید", "#ff4d1f": "نارنجی",
  "#c4552d": "نارنجی", "#56633a": "سبز", "#a8b5a0": "سبز", "#9b7653": "قهوه‌ای", "#6b4a32": "قهوه‌ای",
  "#7a2e3a": "قرمز", "#d98c9f": "صورتی"
};

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const fa = n => n.toLocaleString("fa-IR");
const money = n => `${fa(n)} تومان`;
const byId = id => PRODUCTS.find(p => p.id === id);
const params = new URLSearchParams(location.search);
// هر متنی که کاربر تایپ کرده قبل از رفتن داخل HTML باید از این رد شود
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// ارقام فارسی و عربی را به انگلیسی تبدیل می‌کند (برای شماره موبایل و کد پستی)
const latinDigits = s => s.replace(/[۰-۹٠-٩]/g, d => "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩".indexOf(d) % 10);

/* ---------- تصویرهای برداری ---------- */
const SHAPES = {
  tee: '<path d="M70 40Q100 62 130 40L178 66L162 108L142 99V205H58V99L38 108L22 66Z"/>',
  hoodie: '<path d="M70 55Q68 12 100 12T130 55L162 70L184 178L155 184L142 112V208H58V112L45 184L16 178L38 70Z"/><path class="d" d="M76 55Q100 92 124 55Q120 26 100 26T76 55M72 155H128L140 188H60Z"/>',
  jacket: '<path d="M72 34L100 50L128 34L164 54L186 180L156 186L142 105V200H58V105L44 186L14 180L36 54Z"/><path class="d" d="M97 50H103V200H97ZM68 140H88V147H68ZM112 140H132V147H112Z"/>',
  coat: '<path d="M72 18L100 34L128 18L162 38L184 170L156 176L141 90L152 228H48L59 90L44 176L16 170L38 38Z"/><path class="d" d="M72 18L100 98L128 18L100 34ZM56 128H144V140H56Z"/>',
  pants: '<path d="M60 20H140L158 222H116L100 84L84 222H42Z"/><path class="d" d="M60 20H140L141 34H59Z"/>',
  skirt: '<path d="M70 50H130L172 196Q100 218 28 196Z"/><path class="d" d="M69 50H131V64H69ZM84 64L68 204H73ZM100 64L98 208H103ZM116 64L132 204H127Z"/>',
  sneaker: '<path d="M22 112Q52 126 74 94L106 120Q134 142 176 148Q190 154 188 172H18Z"/><path class="d" d="M18 172H188Q188 190 170 190H30Q18 190 18 172ZM82 102L72 116L78 119L89 108ZM96 113L86 128L92 131L103 119Z"/>',
  boot: '<path d="M52 40H110L114 130Q168 142 178 166V188H46Z"/><path class="d" d="M46 188H178V204H46ZM52 40H110V54H52Z"/>',
  cap: '<path d="M40 142Q42 66 104 66T164 142Q104 128 40 142Z"/><path class="d" d="M40 142Q104 126 164 142Q192 150 196 172Q140 146 40 156ZM97 60H111V70H97Z"/>',
  bag: '<path d="M42 90H158L170 214H30Z"/><path d="M70 92V70Q70 38 100 38T130 70V92H119V70Q119 50 100 50T81 70V92Z"/><path class="d" d="M76 138H124V166H76Z"/>'
};

function art(p, color = p.colors[0]) {
  // عکس فقط برای رنگ اول است؛ رنگ‌های دیگر طرح برداری همان رنگ را نشان می‌دهند
  if (p.image && color === p.colors[0]) return `<img src="${p.image}" alt="${p.name}" loading="lazy">`;
  return `<svg viewBox="0 0 200 240" role="img" aria-label="${p.name}">
    <g fill="${color}" stroke="#80808066" stroke-width="1.5" stroke-linejoin="round">
    ${SHAPES[p.shape].replaceAll('class="d"', 'fill="#00000038" stroke="none"')}</g></svg>`;
}

/* ---------- وضعیت ---------- */
// localStorage ممکن است در دسترس نباشد، پس همیشه داخل try است
const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* بدون ذخیره ادامه بده */ }
};

let cart = load("nakh-cart", []).filter(l => byId(l.id));
let wish = load("nakh-wish", []);
let coupon = load("nakh-coupon", "");
let current = null; // محصولی که جزئیاتش باز است
let size = null;
const picked = {}; // رنگ انتخاب‌شده‌ی هر محصول
const colorOf = p => picked[p.id] ?? p.colors[0];

/* ---------- قطعه‌های رابط ---------- */
function swatches(p) {
  return `<div class="swatches">${p.colors.map(c =>
    `<button class="swatch" style="background:${c}" data-color="${c}" data-id="${p.id}"
      aria-label="${COLOR_NAMES[c] ?? "رنگ"}" aria-pressed="${c === colorOf(p)}"></button>`).join("")}</div>`;
}

function card(p) {
  const liked = wish.includes(p.id);
  return `
    <article class="card">
      <button class="media" data-open="${p.id}" aria-label="مشاهده‌ی سریع ${p.name}">${art(p, colorOf(p))}</button>
      ${p.tag ? `<span class="badge">${p.tag}</span>` : ""}
      <button class="heart" data-wish="${p.id}" aria-label="علاقه‌مندی" aria-pressed="${liked}">${icon("heart")}</button>
      <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <p class="price">${money(p.price)}</p>
      ${swatches(p)}
    </article>`;
}

function detailHTML(p, inPage) {
  const heading = inPage ? "h1" : "h3";
  const clothing = p.cat === "بالاتنه" || p.cat === "پایین‌تنه";
  return `
    <div class="modal-body">
      <div class="media">${art(p, colorOf(p))}</div>
      <div>
        <p class="eyebrow">${p.cat}</p>
        <${heading} class="title">${p.name}</${heading}>
        <p class="price">${money(p.price)}</p>
        <p class="desc">${p.desc ?? ""}</p>
        <p>رنگ: ${COLOR_NAMES[colorOf(p)] ?? ""}</p>${swatches(p)}
        <p>سایز</p>
        <div class="sizes">${p.sizes.map(s =>
          `<button class="size" data-size="${s}" aria-pressed="${s === size}">${s}</button>`).join("")}</div>
        ${clothing ? `
        <details>
          <summary>سایزم را نمی‌دانم</summary>
          <form class="inline-form" id="finder">
            <input name="h" type="number" min="140" max="210" placeholder="قد (cm)" aria-label="قد" required>
            <input name="w" type="number" min="40" max="140" placeholder="وزن (kg)" aria-label="وزن" required>
            <button class="btn small">پیشنهاد</button>
          </form>
          <small>پیشنهاد تقریبی است. <a class="more" href="size-guide.html">جدول سایز</a></small>
        </details>` : ""}
        <div class="buy">
          <button class="btn block" id="addOne">افزودن به سبد</button>
          <button class="btn ghost" data-wish="${p.id}" aria-pressed="${wish.includes(p.id)}">${wish.includes(p.id) ? "♥ ذخیره شد" : "♡ ذخیره"}</button>
        </div>
        ${inPage ? "" : `<a class="more" href="product.html?id=${p.id}">صفحه‌ی کامل محصول ←</a>`}
      </div>
    </div>`;
}

function renderQuick() {
  $("#quick").innerHTML = `<button class="close" data-close aria-label="بستن">×</button>${detailHTML(current)}`;
}

function setCurrent(p) {
  current = p;
  size = p && p.sizes.length === 1 ? p.sizes[0] : null;
}

function suggestSize(height, weight) {
  const score = weight + (height - 170) * 0.4;
  return score < 62 ? "S" : score < 75 ? "M" : score < 88 ? "L" : "XL";
}

/* ---------- سبد خرید ---------- */
function totals(method = "post") {
  const sub = cart.reduce((n, l) => n + l.qty * byId(l.id).price, 0);
  const percent = Object.hasOwn(COUPONS, coupon) ? COUPONS[coupon] : 0;
  const off = Math.round(sub * percent / 100);
  const free = method === "post" && sub >= FREE_SHIPPING;
  const ship = !sub || free ? 0 : SHIPPING[method][1];
  return { sub, percent, off, ship, total: sub - off + ship };
}

function totalsHTML(t) {
  return `
    <p><span>جمع کالاها</span><span>${money(t.sub)}</span></p>
    ${t.off ? `<p class="off"><span>تخفیف ${fa(t.percent)}٪</span><span>${money(t.off)} کسر شد</span></p>` : ""}
    <p><span>ارسال</span><span>${t.ship ? money(t.ship) : "رایگان"}</span></p>
    <p class="total"><span>مبلغ نهایی</span><span>${money(t.total)}</span></p>`;
}

const couponForm = percent => `
  <form class="inline-form" id="couponForm">
    <input name="code" placeholder="کد تخفیف" aria-label="کد تخفیف" value="${percent ? coupon : ""}">
    <button class="btn small ghost">اعمال</button>
  </form>`;

function addToCart(id, color, s) {
  const line = cart.find(l => l.id === id && l.color === color && l.size === s);
  if (line) line.qty++;
  else cart.push({ id, color, size: s, qty: 1 });
  renderCart();
}

function lineHTML(l, i, editable) {
  const p = byId(l.id);
  return `
    <div class="line">
      <div class="thumb">${art(p, l.color)}</div>
      <div><b>${p.name}</b><br><small>${COLOR_NAMES[l.color] ?? ""}، سایز ${l.size}</small><br><small>${money(p.price)}</small></div>
      ${editable ? `
      <div class="qty">
        <button data-qty="1" data-line="${i}" aria-label="بیشتر">+</button>
        <span>${fa(l.qty)}</span>
        <button data-qty="-1" data-line="${i}" aria-label="کمتر">−</button>
      </div>` : `<span>${fa(l.qty)} عدد</span>`}
    </div>`;
}

function renderCart() {
  save("nakh-cart", cart);
  const count = cart.reduce((n, l) => n + l.qty, 0);
  const t = totals();
  $("#cartCount").textContent = count ? fa(count) : "";
  $("#drawer").innerHTML = `
    <button class="close" data-close aria-label="بستن">×</button>
    <h3>سبد خرید</h3>
    ${cart.map((l, i) => lineHTML(l, i, true)).join("")}
    ${cart.length ? `
      <div class="summary">
        <small>${t.sub >= FREE_SHIPPING ? "ارسال پستی رایگان شد" : `${money(FREE_SHIPPING - t.sub)} تا ارسال رایگان`}</small>
        <div class="bar"><i style="width:${Math.min(100, t.sub / FREE_SHIPPING * 100)}%"></i></div>
        ${couponForm(t.percent)}
        ${totalsHTML(t)}
        <a class="btn block" href="checkout.html">ادامه و ثبت سفارش</a>
      </div>` : '<p>سبدت هنوز خالی است.</p><a class="btn block" href="shop.html">رفتن به فروشگاه</a>'}`;
  document.dispatchEvent(new Event("cart:change"));
}

/* ---------- ابزارهای عمومی ---------- */
let toastTimer;
const toastEl = $("#toast"); // مرجع ثابت، چون رندر دوباره‌ی دیالوگ می‌تواند آن را از صفحه بردارد
function toast(msg) {
  // وقتی دیالوگ باز است، پیام باید داخل همان دیالوگ باشد تا دیده شود
  ($("dialog[open]") ?? document.body).append(toastEl);
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function setMenu(open) {
  $(".header").classList.toggle("open", open);
  $("#menuBtn").setAttribute("aria-expanded", open);
  $("#menuBtn").innerHTML = icon(open ? "close" : "menu");
}

function updateWishCount() {
  $("#wishCount").textContent = wish.length ? fa(wish.length) : "";
}

/* ---------- رویدادهای مشترک ---------- */
document.addEventListener("click", e => {
  if (e.target.matches("dialog")) return e.target.close(); // کلیک روی پس‌زمینه
  if (!e.target.closest("#menuBtn")) setMenu(false);
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;

  if (t.id === "menuBtn") setMenu(!$(".header").classList.contains("open"));
  else if (t.id === "toTop") scrollTo({ top: 0 });
  else if ("close" in d) t.closest("dialog").close();
  else if (d.open) { setCurrent(byId(+d.open)); renderQuick(); $("#quick").showModal(); }
  else if (d.color) {
    picked[+d.id] = d.color;
    if ($("#quick").open) renderQuick();
    document.dispatchEvent(new Event("view:change"));
  }
  else if (d.wish) {
    const id = +d.wish;
    wish = wish.includes(id) ? wish.filter(x => x !== id) : [...wish, id];
    save("nakh-wish", wish);
    updateWishCount();
    if ($("#quick").open) renderQuick();
    document.dispatchEvent(new Event("view:change"));
  }
  else if (d.size) {
    size = d.size;
    $$(".size").forEach(b => b.setAttribute("aria-pressed", b === t));
  }
  else if (t.id === "addOne") {
    if (!size) return toast("اول سایز را انتخاب کن");
    addToCart(current.id, colorOf(current), size);
    $("#quick").close();
    toast("به سبد اضافه شد");
  }
  else if (d.qty) {
    const i = +d.line;
    cart[i].qty += +d.qty;
    if (cart[i].qty < 1) cart.splice(i, 1);
    renderCart();
  }
  else if (t.id === "cartBtn") $("#drawer").showModal();
  else if (t.id === "themeBtn") {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    save("nakh-theme", next);
  }
});

document.addEventListener("submit", e => {
  const id = e.target.getAttribute("id");
  if (id === "couponForm") {
    e.preventDefault();
    const code = new FormData(e.target).get("code").trim().toUpperCase();
    const ok = Object.hasOwn(COUPONS, code);
    coupon = ok ? code : "";
    save("nakh-coupon", coupon);
    renderCart();
    toast(ok ? "تخفیف اعمال شد" : "این کد معتبر نیست");
  } else if (id === "finder") {
    e.preventDefault();
    const f = new FormData(e.target);
    const s = suggestSize(+f.get("h"), +f.get("w"));
    if (!current.sizes.includes(s)) return toast(`سایز پیشنهادی ${s} است که موجود نیست`);
    size = s;
    $$(".size").forEach(b => b.setAttribute("aria-pressed", b.dataset.size === s));
    toast(`سایز پیشنهادی: ${s}`);
  }
});

const onScroll = () => {
  $(".header").classList.toggle("scrolled", scrollY > 10);
  $("#toTop").classList.toggle("show", scrollY > 700);
};
addEventListener("scroll", onScroll, { passive: true });
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
// برگشت با دکمه‌ی Back مرورگر نباید سبد قدیمی نشان دهد
addEventListener("pageshow", e => { if (e.persisted) location.reload(); });

document.documentElement.dataset.theme =
  load("nakh-theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
onScroll();
updateWishCount();
renderCart();
