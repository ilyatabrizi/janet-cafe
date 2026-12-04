const $ = (q) => document.querySelector(q),
  modal = $("dialog"),
  key = "janet-demo-v1";
let db = { lang: "fa", bag: [], orders: [], name: "", likes: [], notes: {} };
try {
  Object.assign(db, JSON.parse(localStorage.getItem(key)));
} catch {}
let slide = 0,
  cat = 0,
  expanded = false,
  timer,
  installEvent;
const fa = () => db.lang === "fa",
  t = (a, b) => (fa() ? a : b),
  n = (v) => v.toLocaleString(fa() ? "fa-IR" : "en-US"),
  money = (v) => n(v * 1000) + " " + t("تومان", "toman");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const I = (k) => icons[k],
  btn = (label, action, cl = "") =>
    `<button class="${cl}" onclick="${action}">${label}</button>`;
const icon = (k, label, action, cl = "") =>
  btn(I(k) + `<span class="sr">${label}</span>`, action, "round " + cl);
const products = [
  [
    "آیس لاته پسته",
    "Iced Pistachio Latte",
    195,
    "پسته، سس پسته، اسپرسو، شیر و بوبا",
    "Pistachio, pistachio sauce, espresso, milk & boba",
    "#edefdf",
  ],
  [
    "آیس کارامل",
    "Iced Caramel",
    165,
    "اسپرسو، شیر، سیروپ کارامل و بوبا",
    "Espresso, milk, caramel syrup & boba",
    "#f6eadd",
  ],
  [
    "آیس موکا",
    "Iced Mocha",
    175,
    "اسپرسو، شیر، شکلات و بوبا",
    "Espresso, milk, chocolate & boba",
    "#eee3de",
  ],
  [
    "آیس اوبه و نارگیل",
    "Iced Ube Coconut",
    185,
    "اوبه و نارگیل با بوبا",
    "Ube & coconut with boba",
    "#ede7f6",
  ],
  [
    "آیس فندق",
    "Iced Hazelnut",
    175,
    "قهوه سرد با طعم فندق و بوبا",
    "Hazelnut iced coffee with boba",
    "#f4ecdf",
  ],
  [
    "شکلات داغ مارشمالو",
    "Marshmallow Hot Chocolate",
    180,
    "شکلات داغ با مارشمالوی برشته، خامه و بیسکویت",
    "Hot chocolate, toasted marshmallow, cream & biscuit",
    "#fbe6c4",
  ],
];
const nameOf = (i) => t(...products[i]),
  price = (i) => products[i][2],
  desc = (i) => t(...products[i].slice(3));
const routes = ["home", "menu", "profile", "crm", "bag"],
  glyphs = [
    "house",
    "cup-soda",
    "user-round",
    "chart-no-axes-combined",
    "shopping-bag",
  ];
const page = () => Math.max(0, routes.indexOf(location.hash.slice(1)));
const title = (i) =>
  t(
    ["خانه", "منو", "پروفایل", "مدیریت", "سبد"][i],
    ["Home", "Menu", "Profile", "CRM", "Bag"][i],
  );
const status = (i) =>
  t(
    ["ثبت شده", "در حال آماده‌سازی", "آمادهٔ دریافت", "تحویل شده"][i],
    ["Received", "Preparing", "Ready for pickup", "Collected"][i],
  );
const count = (items) => items.reduce((a, b) => a + b.qty, 0);
const sum = (items) => items.reduce((a, b) => a + b.qty * price(b.i), 0);
const done = () => db.orders.filter((o) => o.step === 3).length;
const credit = () =>
  Math.floor(done() / 5) - db.orders.filter((o) => o.reward).length;
const loc = () => t("تبریز، ولیعصر", "Valiasr, Tabriz");
const demo = () =>
  t(
    "نسخهٔ نمایشی · قیمت‌ها و جوایز نمونه‌اند. سفارش و پرداخت واقعی انجام نمی‌شود.",
    "Demo · Sample prices and rewards. No real orders or payments.",
  );
function toast(msg) {
  let el = $("aside");
  el.textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => (el.textContent = ""), 2200);
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    toast(t("ذخیره‌سازی در دسترس نیست", "Storage unavailable"));
  }
}
function go(i) {
  modal.close();
  expanded = false;
  location.hash = routes[i];
  render();
  scrollTo(0, 0);
}
onhashchange = () => {
  modal.close();
  expanded = false;
  render();
  scrollTo(0, 0);
};
function show(html) {
  expanded = false;
  island();
  modal.innerHTML =
    icon("x", t("بستن", "Close"), "modal.close()", "close") + html;
  modal.showModal();
  modal.scrollTop = 0;
}
modal.onclick = (e) => {
  if (e.target === modal) {
    let r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      modal.close();
  }
};
const ids = products.map((_, i) => i);
const signature =
  document.querySelector(".signature")?.outerHTML ?? "Powered by Alpha Agency";
const guest = () => esc(db.name) || t("مهمان ژانت", "Janet guest");
const usual = () => db.usual ?? db.orders[0]?.items[0].i ?? db.likes[0] ?? 0;
const pref = (i) => (i === 5 ? db.cream : db.ice) ?? 0;
const browse = () =>
  btn(t("دیدن منو", "Explore menu") + arrow(), "cat=0;go(1)", "outline");
function club() {
  const stamps = done() % 5;
  return `<div class="pass"><div class="row"><small>JANET CLUB</small>${I("gift")}</div>
 <h3>${credit() ? t("هدیه‌ات آماده‌ست", "Your reward is ready") : t(n(5 - stamps) + " مهر تا هدیه", n(5 - stamps) + " stamps to go")}</h3>
 <div class="seals">${ids
   .slice(0, 5)
   .map(
     (j) =>
       `<b class="${j < stamps ? "ink" : ""}">${j < stamps ? '<img src="assets/logo.png" alt="✓">' : j === 4 ? I("gift") : n(j + 1)}</b>`,
   )
   .join("")}</div>
 <div>${credit() ? t("۵۰٬۰۰۰ تومان تخفیف خودکار در سبد", "50,000 toman off automatically at checkout") : t("هر ۵ دریافت حضوری، ۵۰٬۰۰۰ تومان تخفیف", "Collect 5 pickups for 50,000 toman off")}</div></div>`;
}
function quick() {
  const i = usual();
  return `<div class="quick" style="background:${products[i][5]}">${picture(i)}<div><small>${db.usual != null ? t("نوشیدنی همیشگی", "YOUR USUAL") : t("پیشنهاد ژانت", "JANET’S PICK")}</small><h3>${nameOf(i)}</h3><p>${option(i, pref(i))} · ${money(price(i))}</p>${btn(I("plus") + t("افزودن به سبد", "Add to bag"), "quickAdd(" + i + ")", "black")}</div></div>`;
}
function quickAdd(i) {
  merge({ i, v: pref(i), qty: 1 });
  save();
  go(4);
}
function selectField(id, label, values, selected) {
  return `<label>${label}<select id="${id}">${values.map((v, i) => `<option value="${i}" ${i === selected ? "selected" : ""}>${v}</option>`).join("")}</select></label>`;
}
function editProfile() {
  show(`<h2>${t("سلیقهٔ من", "My preferences")}</h2><form class="prefs" onsubmit="event.preventDefault();savePrefs()">${field()}${selectField("usual", t("نوشیدنی همیشگی", "Usual drink"), ids.map(nameOf), usual())}
 ${selectField(
   "ice",
   t("نوشیدنی‌های سرد", "Cold drinks"),
   [0, 1, 2].map((v) => option(0, v)),
   pref(0),
 )}
 ${selectField(
   "cream",
   nameOf(5),
   [0, 1].map((v) => option(5, v)),
   pref(5),
 )}
 <button class="black wide">${t("ذخیره", "Save preferences")}</button></form><p>${t("فقط در این مرورگر ذخیره می‌شود.", "Saved in this browser only.")}</p>`);
}
function savePrefs() {
  if (!rename()) return;
  for (const k of ["usual", "ice", "cream"]) db[k] = +$("#" + k).value;
  save();
  modal.close();
  render();
}
function profile() {
  const active = db.orders.filter((o) => o.step < 3);
  return `<div class="workspace"><div class="identity"><div class="avatar">${picture(usual())}</div><div class="grow"><h2>${guest()}</h2><span>${n(done())} ${t("دریافت", "pickups")} · ${n(db.likes.length)} ${t("علاقه‌مندی", "favorites")}</span></div>${btn(t("ویرایش", "Edit"), "editProfile()", "outline")}</div>
 ${active.length ? historyList(active) : ""}
 <div class="duo">${club()}<div class="favoriteDrink">${quick()}${btn((db.usual == null ? t("انتخاب نوشیدنی همیشگی", "Set your usual drink") : t("تغییر نوشیدنی و تنظیمات", "Change drink & preferences")) + arrow(), "editProfile()", "wide")}</div></div>
 <div class="row section"><h3>${db.likes.length ? t("علاقه‌مندی‌ها", "Favorites") : t("اولین علاقه‌مندی‌ات", "Pick your first favorite")}</h3>${btn(title(1) + arrow(), "cat=0;go(1)")}</div>
 ${grid(db.likes.length ? db.likes : [3, 1, 5, 2])}
 ${done() ? "<h3>" + t("سفارش‌های قبلی", "Previous pickups") + "</h3>" + historyList(db.orders.filter((o) => o.step === 3)) : ""}
 <div class="chips">${btn(I("download") + t("نصب ژانت", "Install Janet"), "install()", "outline")}${btn(I("map-pin") + loc(), "visit()", "outline")}</div></div>`;
}
function historyList(orders, staff = false) {
  return orders
    .map(
      (
        o,
      ) => `<div class="ticket"><div class="row"><b>#${n(o.id)} · ${esc(o.name)}</b><span class="badge s${o.step}">${status(o.step)}</span></div>
 <div class="line">${picture(o.items[0].i)}<div class="grow">${o.items.map((a) => n(a.qty) + " × " + nameOf(a.i)).join("، ")}<p>${new Date(o.date).toLocaleDateString(db.lang)} · ${money(total(o))}</p></div></div>
 <div class="row">${btn(I("receipt-text") + t("جزئیات", "Details"), "track(" + o.id + ")")}${staff && o.step < 3 ? btn(status(o.step + 1) + arrow(), "advance(" + o.id + ")", "black") : !staff && o.step === 3 ? btn(t("سفارش دوباره", "Order again"), "repeat(" + o.id + ")", "outline") : ""}</div></div>`,
    )
    .join("");
}
function menu() {
  return `<div class="menuhead"><small>JANET CAFÉ BISTRO</small><h2>${t("منوی ژانت", "The menu")}</h2>${btn(I("map-pin") + t("دریافت حضوری · ", "Pickup · ") + loc(), "visit()")}</div>
 <div class="chips filters">${[t("همه", "All"), t("سرد", "Iced"), t("گرم", "Hot"), t("موچی", "Mochi"), I("heart") + '<span class="sr">' + t("علاقه‌مندی", "Favorites") + "</span>"].map((s, i) => btn(s, "cat=" + i + ";render()", cat === i ? "black" : "")).join("")}</div>
 ${cat === 3 ? `<div class="empty"><h3>${t("موچی در کافه", "Mochi at the café")}</h3><p>${t("طعم‌های روز را از ژانت بپرسید.", "Ask Janet about today’s flavors.")}</p>${btn(loc() + arrow(), "visit()", "black")}</div>` : cat === 4 && !db.likes.length ? "<p>" + t("برای ذخیرهٔ نوشیدنی قلب را بزنید.", "Tap the heart on a drink to save it.") + "</p>" + browse() : grid([ids, ids.slice(0, 5), [5], [], db.likes][cat])}`;
}
function bag() {
  return `<div class="workspace"><div class="row"><h2>${t("سبد سفارش", "Your bag")} <sup>${n(count(db.bag))}</sup></h2>${btn(title(1) + arrow(), "cat=0;go(1)")}</div>
 ${!db.bag.length ? `<div class="duo"><div class="empty">${I("shopping-bag")}<h3>${t("سبدت خالیه", "Your bag is empty")}</h3>${browse()}</div>${quick()}</div>${historyList(db.orders.filter((o) => o.step < 3))}` : `<div class="duo checkout"><div>${lines(db.bag, true)}</div><form class="receipt" onsubmit="event.preventDefault();checkout()"><b>${I("map-pin")} ${t("دریافت حضوری", "Pickup")} · ${loc()}</b>${field()}${credit() > 0 ? "<p>" + t("هدیهٔ باشگاه", "Club reward") + " − " + money(50) + "</p>" : ""}<h3 class="row">${t("مجموع", "Total")} <b>${money(sum(db.bag) - (credit() > 0 ? 50 : 0))}</b></h3><button class="black wide">${t("ثبت سفارش نمایشی", "Place demo order")}</button><p>${demo()}</p></form></div>`}</div>`;
}
let queue = 0;
function crm() {
  const active = db.orders.filter((o) => o.step < 3),
    orders = queue ? db.orders.filter((o) => o.step === 3) : active;
  return `<div class="workspace"><h2>${t("مدیریت ژانت", "Janet CRM")}</h2><p>${t("دموی محلی بدون ورود · فقط اطلاعات آزمایشی", "Local demo without sign-in · Fictional data only")}</p>
 <div class="stats">${[
   [t("در صف", "In queue"), n(active.length)],
   [t("تحویل شده", "Collected"), n(done())],
   [t("فروش تحویل‌شده", "Collected sales"), money(guests()[0]?.[2] || 0)],
 ]
   .map(([k, v]) => `<div>${k}<strong>${v}</strong></div>`)
   .join("")}</div>
 <div class="duo checkout"><div><h3>${t("سفارش‌ها", "Orders")}</h3><div class="chips filters">${[t("فعال", "Active"), t("تحویل شده", "Collected")].map((v, j) => btn(v, "queue=" + j + ";render()", queue === j ? "black" : "")).join("")}</div>
 ${orders.length ? historyList(orders, true) : '<div class="empty">' + I("receipt-text") + "<p>" + t("سفارشی در این بخش نیست.", "No orders in this view.") + "</p>" + btn(t("ساخت سفارش آزمایشی", "Create demo order") + arrow(), "cat=0;go(1)", "outline") + "</div>"}</div>
 <div><h3>${t("مشتریان", "Customers")}</h3><input type="search" placeholder="${t("جستجوی نام", "Search by name")}" oninput="$('#customers').innerHTML=customers(this.value)"><div id="customers">${customers()}</div></div></div></div>`;
}

function render() {
  document.documentElement.lang = db.lang;
  document.documentElement.dir = t("rtl", "ltr");
  $("header").innerHTML =
    `<a class="brand" href="#home" dir="ltr"><img src="assets/logo.png" alt="">JANET</a><div class="tools">${btn(I("map-pin") + "<span>" + loc() + "</span>", "visit()", "location")}${btn(t("EN", "فا"), "db.lang=t('en','fa');save();render()", "lang")}${icon("user-round", title(2), "go(2)")}${btn(I("shopping-bag") + " " + n(count(db.bag)), "go(4)", "bagbtn")}</div>`;
  $("main").innerHTML = [home, menu, profile, crm, bag][page()]();
  $("footer").innerHTML =
    `<div class="row">${btn(I("map-pin") + loc(), "visit()")}${btn(I(glyphs[3]) + t("مدیریت کافه", "Café CRM"), "go(3)")}</div><p>${demo()}</p>${signature}`;
  island();
}
function island() {
  let o = db.orders.find((o) => o.step < 3);
  $("nav").innerHTML = expanded
    ? `<div class="panel"><div class="dest">${routes
        .slice(0, 4)
        .map((_, i) =>
          btn(
            I(glyphs[i]) + title(i),
            "go(" + i + ")",
            page() === i ? "selected" : "",
          ),
        )
        .join(
          "",
        )}</div>${o ? btn(status(o.step), "track(" + o.id + ")", "wide") : ""}${btn(I("shopping-bag") + t("سبد سفارش", "Order bag") + " · " + n(count(db.bag)), "go(4)", "wide white")}</div>`
    : `<div class="pill">${btn((o ? '<i style="--progress:' + (o.step + 1) * 33.34 + '%"></i>' + status(o.step) : '<b class="dot"></b>' + title(page())) + I("chevron-up"), "expanded=true;island()")}${btn(I("shopping-bag") + n(count(db.bag)), "go(4)")}</div>`;
}
document.addEventListener("click", (e) => {
  if (expanded && !e.composedPath().includes($("nav"))) {
    expanded = false;
    island();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    expanded = false;
    island();
  }
});
const arrow = () => I(t("arrow-left", "arrow-right"));
function hero() {
  let i = slide;
  return `<div class="hero h${i}" dir="ltr"><img class="macro" src="assets/macro${i}.webp" alt=""><img class="drink" src="assets/hero${i}.webp" alt="${nameOf(i)}"><div class="copy"><small>ICED COFFEE SERIES</small><h1>${["Pistachio", "Iced", "Iced"][i]}<em>${["Latte", "Caramel", "Mocha"][i]}</em></h1><div dir="${t("rtl", "ltr")}"><p>${t(nameOf(i) + " با بوبا", "Espresso, milk & boba")}</p>${btn(t("سفارش نوشیدنی", "Order drink") + arrow(), "product(" + i + ")", "black")}</div></div><div class="controls">${icon("chevron-left", t("قبلی", "Previous"), "move(-1)")}0${i + 1} <span>/ 03</span>${icon("chevron-right", t("بعدی", "Next"), "move(1)")}</div></div>`;
}
function move(d) {
  slide = (slide + d + 3) % 3;
  $(".hero").outerHTML = hero();
}
let start;
document.addEventListener(
  "touchstart",
  (e) => {
    start = e.target.closest(".hero") ? e.touches[0].clientX : null;
  },
  { passive: true },
);
document.addEventListener("touchend", (e) => {
  let d = start - e.changedTouches[0].clientX;
  if (start != null && $(".hero") && Math.abs(d) > 60) move(Math.sign(d));
});
function home() {
  return (
    hero() +
    `<div class="shortcuts">${btn(I("cup-soda") + t("سفارش بیرون‌بر", "Pickup menu"), "cat=0;go(1)")}${db.usual == null ? btn(I("gift") + t("باشگاه ژانت", "Janet Club"), "go(2)") : btn(I("plus") + t("همیشگی من", "Add my usual"), "quickAdd(usual())")}</div>` +
    `<div class="row section"><h2>${t("منتخب ژانت", "Janet’s picks")}</h2>${btn(t("منوی کامل", "Full menu") + arrow(), "cat=0;go(1)")}</div>${grid([3, 1, 5, 0])}<div class="duo homeclub">${btn(club(), "go(2)", "passlink")}${quick()}</div>`
  );
}
function heart(i) {
  return icon(
    "heart",
    t("علاقه‌مندی", "Favorite") + " " + nameOf(i),
    "like(" + i + ",this)",
    "heart " + (db.likes.includes(i) ? "liked" : ""),
  );
}
function like(i, el) {
  db.likes = db.likes.includes(i)
    ? db.likes.filter((a) => a !== i)
    : [...db.likes, i];
  save();
  el.outerHTML = heart(i);
  if (page() === 2 || (page() === 1 && cat === 4)) render();
}
function picture(i, detail = false) {
  return `<div class="photo p${i}" style="background:${products[i][5]}"><img alt="" src="assets/${detail && i === 5 ? "hot" : i}.webp"></div>`;
}
function grid(ids) {
  return (
    '<div class="grid">' +
    ids
      .map(
        (i) =>
          `<article>${btn(picture(i) + "<strong>" + nameOf(i) + "</strong>", "product(" + i + ")", "tile")}${heart(i)}<div class="row"><span>${money(price(i))}</span>${icon("plus", t("سفارش", "Order") + " " + nameOf(i), "product(" + i + ")", "outline")}</div></article>`,
      )
      .join("") +
    "</div>"
  );
}

const option = (i, v) =>
  i === 5
    ? t(["با خامه", "بدون خامه"][v], ["With cream", "No cream"][v])
    : t(
        ["یخ معمولی", "یخ کمتر", "بدون یخ"][v],
        ["Regular ice", "Light ice", "No ice"][v],
      );
function product(i) {
  show(
    `${picture(i, true)}<h2>${nameOf(i)}</h2><p>${desc(i)}</p><div class="chips">${(i === 5 ? [0, 1] : [0, 1, 2]).map((v) => `<label><input type="radio" name="opt" value="${v}" ${v === pref(i) ? "checked" : ""}>${option(i, v)}</label>`).join("")}</div>${btn(t("افزودن به سبد", "Add to bag") + " · " + money(price(i)), "add(" + i + ")", "wide black")}<p>${demo()}</p>`,
  );
}
function merge({ i, v, qty }) {
  let row = db.bag.find((a) => a.i === i && a.v === v);
  if (row) row.qty += qty;
  else db.bag.push({ i, v, qty });
}
function add(i) {
  merge({ i, v: +$("input[name=opt]:checked").value, qty: 1 });
  modal.close();
  save();
  render();
  toast(t("به سبد اضافه شد", "Added to bag"));
}

const wrap = (s) => "<section>" + s + "</section>";
function lines(items, edit = false) {
  return items
    .map(
      ({ i, qty, v }, j) =>
        `<div class="line">${picture(i)}<div class="grow"><strong>${nameOf(i)}</strong><p>${option(i, v)} · ${money(price(i) * qty)}</p></div><div class="counter">${edit ? icon("minus", t("کمتر", "Less"), "change(" + j + ",-1)") : "×"} ${n(qty)} ${edit ? icon("plus", t("بیشتر", "More"), "change(" + j + ",1)") : ""}</div></div>`,
    )
    .join("");
}
function change(j, d) {
  const nickname = $("#nickname").value;
  if (!(db.bag[j].qty += d)) db.bag.splice(j, 1);
  save();
  render();
  if ($("#nickname")) $("#nickname").value = nickname;
}
const field = () =>
  `<label>${t("نام مستعار", "Nickname")}<input id="nickname" maxlength="32" required value="${esc(db.name)}"></label>`;

function rename() {
  let value = $("#nickname").value.trim();
  if (!value) {
    $("#nickname").value = "";
    $("#nickname").reportValidity();
    return false;
  }
  db.name = value;
  save();
  return true;
}
function checkout() {
  if (!db.bag.length || !rename()) return;
  let id = 101 + db.orders.length;
  db.orders.unshift({
    id,
    name: db.name,
    items: db.bag,
    step: 0,
    date: Date.now(),
    reward: credit() > 0,
  });
  db.bag = [];
  save();
  render();
  track(id);
}
const total = (o) => sum(o.items) - (o.reward ? 50 : 0);
function track(id) {
  let o = db.orders.find((o) => o.id === id);
  show(
    `<h2>#${n(id)}</h2><p>${esc(o.name)} · ${loc()}</p><ol>${[0, 1, 2, 3].map((j) => `<li class="${j <= o.step ? "active" : ""}">${status(j)}</li>`).join("")}</ol>${lines(o.items)}${o.reward ? "<p>− " + money(50) + "</p>" : ""}<h3>${money(total(o))}</h3>${o.step < 3 ? btn(t("شبیه‌سازی مرحلهٔ بعد", "Simulate next step") + arrow(), "advance(" + id + ");track(" + id + ")", "wide black") : btn(t("سفارش دوباره", "Order again"), "repeat(" + id + ")", "black wide")}<p>${demo()}</p>`,
  );
}
function repeat(id) {
  db.orders.find((o) => o.id === id).items.forEach(merge);
  save();
  go(4);
}
function advance(id) {
  let o = db.orders.find((o) => o.id === id);
  if (o.step < 3) o.step++;
  save();
  render();
}

const guests = () => [
  ...(db.name
    ? [
        [
          db.name,
          done(),
          db.orders
            .filter((o) => o.step === 3)
            .reduce((a, o) => a + total(o), 0),
        ],
      ]
    : [null]),
  [t("سارا", "Sara"), 6, 1110],
  [t("آرمان", "Arman"), 3, 515],
];
function customers(query = "") {
  return (
    guests()
      .map((g, j) =>
        !g || !g[0].toLowerCase().includes(query.trim().toLowerCase())
          ? ""
          : btn(
              `<div><strong>${esc(g[0])}</strong> · ${j ? t("نمونه", "Sample") : t("این مرورگر", "This browser")}<p>${n(g[1])} ${t("دریافت", "pickups")} · ${money(g[2])}</p></div>${arrow()}`,
              "customer(" + j + ")",
              "line row wide",
            ),
      )
      .join("") || t("پیدا نشد", "No matches")
  );
}
function customer(j) {
  let g = guests()[j];
  show(
    `<h2>${esc(g[0])}</h2><p>${n(g[1])} ${t("دریافت", "pickups")} · ${money(g[2])}</p><label>${t("یادداشت نمونه", "Sample note")}<textarea id="note" maxlength="250">${esc(db.notes[j] || "")}</textarea></label>${btn(t("ذخیره", "Save"), "db.notes[" + j + "]=$('#note').value;save();modal.close()", "wide black")}${j ? "" : historyList(db.orders)}`,
  );
}

function visit() {
  show(
    `<h2>${t("کافه بیسترو ژانت", "Janet Café Bistro")}</h2><h3>${loc()}</h3><p>${t("موچی و بابل‌تی", "Mochi & bubble tea")} · Fresh & soft</p><a class="line" href="https://www.instagram.com/janetcafe.ir/" target="_blank" rel="noopener" dir="ltr">@janetcafe.ir ${I("arrow-up-right")}</a><a class="line" href="https://zil.ink/janetcafebistro" target="_blank" rel="noopener">${t("لینک‌های کافه", "Café links")} ${I("arrow-up-right")}</a>`,
  );
}
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
});
function install() {
  if (installEvent) {
    installEvent.prompt();
    installEvent = null;
  } else
    show(
      "<h3>" +
        t("نصب ژانت", "Install Janet") +
        "</h3><p>" +
        t(
          "در سافاری از اشتراک‌گذاری، افزودن به صفحهٔ اصلی را بزنید. در کروم از منو نصب برنامه را انتخاب کنید.",
          "In Safari choose Share → Add to Home Screen. In Chrome choose Install app from the menu.",
        ) +
        "</p>",
    );
}
addEventListener("storage", (e) => {
  if (e.key === key && e.newValue) {
    db = JSON.parse(e.newValue);
    modal.close();
    render();
  }
});
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");

const requested = new URLSearchParams(location.search).get("lang");
if (["en", "fa"].includes(requested)) {
  db.lang = requested;
  save();
  history.replaceState(null, "", location.pathname + location.hash);
  render();
}
