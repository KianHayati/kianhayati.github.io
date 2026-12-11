// داده‌ی محصولات. image به عکس محلی محصول اشاره می‌کند.
// shape یکی از: tee, hoodie, jacket, coat, pants, skirt, sneaker, boot, cap, bag
const PRODUCTS = [
  { id: 1,  name: "هودی اورسایز ابر",    cat: "بالاتنه",   shape: "hoodie",  image: "images/p1.webp", price: 1890000, colors: ["#2f4bd8", "#14130f", "#e8dcc4"], tag: "پرفروش", sizes: ["S","M","L","XL"],
    desc: "هودی گشاد با کلاه و جیب کانگورویی. برای لایه‌پوشی روزهای سرد." },
  { id: 2,  name: "تیشرت پایه‌ی سنگین",  cat: "بالاتنه",   shape: "tee",     image: "images/p2.webp", price: 690000,  colors: ["#f2efe6", "#14130f", "#ff4d1f"], sizes: ["S","M","L","XL"],
    desc: "تیشرت یقه‌گرد با پارچه‌ی سنگین نخی. پایه‌ی هر ستی." },
  { id: 3,  name: "کاپشن کوهرنگ",        cat: "بالاتنه",   shape: "jacket",  image: "images/p3.webp", price: 3450000, colors: ["#56633a", "#14130f", "#c4552d"], tag: "جدید", sizes: ["M","L","XL"],
    desc: "کاپشن سبک پیراهنی با چهار جیب. بین پاییز و زمستان همراهت است." },
  { id: 4,  name: "پالتوی بلند شب",      cat: "بالاتنه",   shape: "coat",    image: "images/p4.webp", price: 4980000, colors: ["#9b7653", "#2b2b30"], tag: "جدید", sizes: ["S","M","L"],
    desc: "پالتوی بلند با خط‌های ساده و سه دکمه. رسمی، بدون خشکی." },
  { id: 5,  name: "شلوار کارگو دشت",     cat: "پایین‌تنه", shape: "pants",   image: "images/p5.webp", price: 1550000, colors: ["#8a8266", "#14130f"], sizes: ["M","L","XL"],
    desc: "شلوار کارگو با جیب‌های کناری و برش آزاد. برای روزهای پرتحرک." },
  { id: 6,  name: "جین راسته‌ی نیل",     cat: "پایین‌تنه", shape: "pants",   image: "images/p6.webp", price: 1720000, colors: ["#3d5a80", "#22303f"], tag: "پرفروش", sizes: ["S","M","L","XL"],
    desc: "جین راسته با رنگ نیلی تیره. با همه‌چیز می‌نشیند." },
  { id: 7,  name: "دامن پلیسه‌ی موج",    cat: "پایین‌تنه", shape: "skirt",   image: "images/p7.webp", price: 1280000, colors: ["#7a2e3a", "#14130f", "#d9c7a3"], sizes: ["S","M","L"],
    desc: "دامن میدی پلیسه که با هر قدم حرکت می‌کند." },
  { id: 8,  name: "کتانی گام",           cat: "کفش",       shape: "sneaker", image: "images/p8.webp", price: 2650000, colors: ["#f2efe6", "#ff4d1f", "#2f4bd8"], sizes: ["38","39","40","41","42","43"],
    desc: "کتانی ساده و کم‌ساق با زیره‌ی تخت. تمیز و همه‌کاره." },
  { id: 9,  name: "بوت خیابان",          cat: "کفش",       shape: "boot",    image: "images/p9.webp", price: 3200000, colors: ["#6b4a32", "#14130f"], sizes: ["40","41","42","43"],
    desc: "بوت بنددار با زیره‌ی آج‌دار برای پیاده‌روی در شهر." },
  { id: 10, name: "کلاه کپ نخ",          cat: "اکسسوری",   shape: "cap",     image: "images/p10.webp", price: 420000,  colors: ["#ff4d1f", "#14130f", "#2f4bd8"], sizes: ["تک‌سایز"],
    desc: "کلاه کپ با لبه‌ی خمیده و بند تنظیم. یک لکه‌ی رنگ برای ست‌های ساده." },
  { id: 11, name: "کیف کرباس روزانه",    cat: "اکسسوری",   shape: "bag",     image: "images/p11.webp", price: 580000,  colors: ["#d9c7a3", "#56633a"], sizes: ["تک‌سایز"],
    desc: "کیف کرباس جادار با دسته‌ی بلند. خرید، دانشگاه، سر کار." },
  { id: 12, name: "هودی کوتاه سپیده",    cat: "بالاتنه",   shape: "hoodie",  image: "images/p12.webp", price: 1640000, colors: ["#d98c9f", "#a8b5a0"], sizes: ["S","M"],
    desc: "هودی قدکوتاه با رنگ ملایم. کنار شلوار فاق‌بلند عالی است." }
];
