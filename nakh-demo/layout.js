// هدر، فوتر و پنجره‌های مشترک همه‌ی صفحه‌ها. برای تغییر منو فقط همین فایل را ویرایش کن.
"use strict";

const NAV = [
  ["shop", "shop.html", "فروشگاه"],
  ["studio", "index.html#studio", "ست‌ساز"],
  ["size", "size-guide.html", "راهنمای سایز"],
  ["about", "about.html", "درباره‌ی ما"],
  ["contact", "contact.html", "تماس"]
];

const ICONS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',
  heart: '<path d="M12 20S3 14.5 3 8.8C3 4 9 2.8 12 7c3-4.2 9-3 9 1.8C21 14.5 12 20 12 20z"/>',
  bag: '<path d="M5 8h14l1 13H4zM9 10V7a3 3 0 0 1 6 0v3"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

(() => {
  const page = document.body.dataset.page;
  const link = ([key, href, label]) =>
    `<a href="${href}"${key === page ? ' aria-current="page"' : ""}>${label}</a>`;

  document.body.insertAdjacentHTML("afterbegin", `
    <header class="header">
      <button class="icon-btn menu-btn" id="menuBtn" aria-label="منو" aria-expanded="false" aria-controls="nav">${icon("menu")}</button>
      <a class="logo" href="index.html">نَخ<i>.</i></a>
      <nav class="nav" id="nav">${NAV.map(link).join("")}</nav>
      <div class="actions">
        <button class="icon-btn" id="themeBtn" aria-label="تغییر تم">${icon("theme")}</button>
        <a class="icon-btn" href="account.html" aria-label="حساب کاربری">${icon("user")}</a>
        <a class="icon-btn wish-link" href="account.html?tab=wish" aria-label="علاقه‌مندی‌ها">${icon("heart")}<b class="count" id="wishCount"></b></a>
        <button class="icon-btn" id="cartBtn" aria-label="سبد خرید">${icon("bag")}<b class="count" id="cartCount"></b></button>
      </div>
    </header>`);

  document.body.insertAdjacentHTML("beforeend", `
    <footer class="footer">
      <div>
        <span class="logo">نَخ<i>.</i></span>
        <p>لباس‌های ساده و رنگی که با هم ست می‌شوند.</p>
      </div>
      <nav aria-label="دسته‌بندی‌ها">
        <b>دسته‌بندی</b>
        ${["بالاتنه", "پایین‌تنه", "کفش", "اکسسوری"].map(c => `<a href="shop.html?cat=${c}">${c}</a>`).join("")}
      </nav>
      <nav aria-label="دسترسی سریع">
        <b>دسترسی سریع</b>
        ${NAV.map(link).join("")}
        <a href="account.html">حساب کاربری</a>
      </nav>
      <p class="legal">پروژه‌ی نمونه‌کار. برند، محصولات و قیمت‌ها خیالی هستند.</p>
    </footer>
    <button class="to-top" id="toTop" aria-label="بازگشت به بالا">↑</button>
    <dialog class="modal" id="quick" aria-label="جزئیات محصول"></dialog>
    <dialog class="drawer" id="drawer" aria-label="سبد خرید"></dialog>
    <div class="toast" id="toast" role="status"></div>`);
})();
