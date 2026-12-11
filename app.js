"use strict";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const date = d => new Date(d).toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });

const minutes = p => `${Math.max(1, Math.round(p.body.join(" ").split(/\s+/).length / 180)).toLocaleString("fa-IR")} دقیقه مطالعه`;

const LINKS = {
  email: ["ایمیل", v => `mailto:${v}`],
  github: ["GitHub", v => v],
  telegram: ["تلگرام", v => v],
  linkedin: ["LinkedIn", v => v]
};
const contactLinks = () => Object.entries(ME.contacts).filter(([, v]) => v)
  .map(([k, v]) => `<a class="btn ghost" href="${esc(LINKS[k][1](v))}">${LINKS[k][0]}</a>`).join("")
  || '<p class="soon">راه‌های تماس <b>به‌زودی</b> اینجا اضافه می‌شوند.</p>';

const postItem = p => `
  <a class="post" href="post.html?slug=${encodeURIComponent(p.slug)}">
    <time datetime="${p.date}">${date(p.date)} · ${minutes(p)}</time>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.summary)}</p>
  </a>`;

/* ---------- هدر و فوتر مشترک ---------- */
document.body.insertAdjacentHTML("afterbegin", `
  <header class="header">
    <a class="brand" href="index.html">${esc(ME.name)}</a>
    <nav>
      <a href="index.html#work">کارها</a>
      <a href="blog.html"${["blog", "post"].includes(document.body.dataset.page) ? ' aria-current="page"' : ""}>وبلاگ</a>
      <a href="index.html#contact">تماس</a>
      <button id="theme" aria-label="تغییر تم">◐</button>
    </nav>
  </header>`);
document.body.insertAdjacentHTML("beforeend", `<footer>${esc(ME.nameEn)}</footer>`);

const store = (k, v) => {
  try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; }
};
const root = document.documentElement;
root.dataset.theme = store("theme") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
$("#theme").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  store("theme", root.dataset.theme);
});

/* ---------- صفحه‌ها ---------- */
const page = document.body.dataset.page;

if (page === "home") {
  document.title = `${ME.name} | ${ME.role}`;
  $("#name").textContent = ME.name;
  $("#role").textContent = ME.role;
  $("#intro").textContent = ME.intro;
  $("#about-text").innerHTML = ME.about.map(t => `<p>${esc(t)}</p>`).join("");
  const cards = (list, number) => list.map(([title, text], i) => `
    <article class="card reveal">
      ${number ? `<span class="num">${(i + 1).toLocaleString("fa-IR")}</span>` : ""}
      <h3>${esc(title)}</h3><p>${esc(text)}</p>
    </article>`).join("");
  $("#services").innerHTML = cards(ME.services);
  $("#steps").innerHTML = cards(ME.steps, true);
  $("#skills").innerHTML = ME.skills.map(([group, list]) => `
    <div class="skill-group reveal"><h3>${esc(group)}</h3>
      <ul class="tags">${list.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>`).join("");
  const words = ME.skills.flatMap(([, list]) => list).map(s => `<span>${esc(s)}</span>`).join("");
  $("#ticker").innerHTML = words.repeat(4);
  $("#projects").innerHTML = PROJECTS.map(p => `
    <a class="project reveal" href="${esc(p.page)}">
      <img src="${esc(p.image)}" alt="تصویر ${esc(p.title)}">
      <div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <ul class="tags">${p.tags.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
        <p class="links">دیدن جزئیات پروژه ←</p>
      </div>
    </a>`).join("");
  $("#latest").innerHTML = POSTS.slice(0, 3).map(postItem).join("");
  $("#links").innerHTML = contactLinks();
}

if (page === "blog") $("#posts").innerHTML = POSTS.map(postItem).join("");

if (page === "post") {
  const post = POSTS.find(p => p.slug === new URLSearchParams(location.search).get("slug"));
  if (post) {
    document.title = `${post.title} | ${ME.name}`;
    $("#article").innerHTML = `
      <time datetime="${post.date}">${date(post.date)} · ${minutes(post)}</time>
      <h1>${esc(post.title)}</h1>
      ${post.body.map(t => t.startsWith("## ") ? `<h2>${esc(t.slice(3))}</h2>` : `<p>${esc(t)}</p>`).join("")}`;
  } else {
    $("#article").innerHTML = "<h1>این نوشته پیدا نشد</h1>";
  }
}

/* ---------- ظاهر شدن نرم هنگام اسکرول ---------- */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach(el => { el.classList.add("wait"); io.observe(el); });
}

/* ---------- نوار پیشرفت مطالعه ---------- */
const bar = document.body.appendChild(Object.assign(document.createElement("div"), { className: "progress" }));
const progress = () => {
  const max = root.scrollHeight - innerHeight;
  bar.style.scale = `${max > 0 ? Math.min(1, scrollY / max) : 0} 1`;
};
addEventListener("scroll", progress, { passive: true });
progress();

/* ---------- نور دنبال‌کننده‌ی ماوس روی کارت‌ها ---------- */
addEventListener("pointermove", e => {
  const card = e.target.closest?.(".card, .skill-group, .facts p");
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--x", `${e.clientX - box.left}px`);
  card.style.setProperty("--y", `${e.clientY - box.top}px`);
}, { passive: true });

/* ---------- بزرگ کردن اسکرین‌شات‌ها ---------- */
const zoomable = document.querySelectorAll(".cover, .shot img");
if (zoomable.length) {
  const box = document.body.appendChild(Object.assign(document.createElement("dialog"), { className: "lightbox" }));
  box.innerHTML = '<button aria-label="بستن">×</button><img alt="">';
  box.addEventListener("click", () => box.close());
  zoomable.forEach(img => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    const open = () => {
      const big = box.querySelector("img");
      big.src = img.src;
      big.alt = img.alt;
      box.showModal();
    };
    img.addEventListener("click", open);
    img.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });
}
