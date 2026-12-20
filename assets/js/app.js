/* Gallery Mohamad Al Zarif: storefront.
   Arabic-first, hash routes (#home, #shop, #shop-<cat>, #p-<id>, #offers, #visit),
   an order list kept in this browser and sent to WhatsApp as one message.
   All content comes from window.MZ_DATA (assets/js/data.js), which the admin page edits. */
{
  const WA = "96170081511";
  const MAPS = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Total station Darb El Sim Maghdouche road Lebanon");
  const D = window.MZ_DATA || { cats: [], products: [], offers: [] };
  const CATS = D.cats, PRODUCTS = D.products.filter((p) => !p.hide), OFFERS = (D.offers || []).filter((o) => !o.hide);
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const TIKTOK = D.social && /^https:\/\/((www|vm|vt)\.)?tiktok\.com\//.test(D.social.tiktok || "") ? D.social.tiktok : "";   /* set from the admin page (Settings) */
  const TT_HANDLE = (TIKTOK.match(/@[A-Za-z0-9._]+/) || ["TikTok"])[0];
  const ACTIVE = CATS.filter((c) => PRODUCTS.some((p) => p.cat === c.id)); /* only categories that have pieces */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const img = (id, small) => "assets/products/" + (/\.(webp|jpe?g)$/i.test(id) ? (small ? id.replace(/(\.[a-z]+)$/i, "-s$1") : id) : id + (small ? "-s" : "") + ".webp");
  const wa = (text) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Language ---------- */
  const T = {
    skip: ["تخطّي", "Skip"], tour_k: ["جولة بالمعرض", "Showroom tour"], tour_t1: ["أهلا فيك بكاليري محمد ظريف", "Welcome to Gallery Mohamad Al Zarif"], tour_t2: ["قطع بتشوفها وبتجرّبها على الطبيعة", "Pieces you can see and try for real"], tour_t3: ["زورنا على طريق مغدوشة", "Visit us on the Maghdouche road"], tour_hint: ["مرّر لتكمّل الجولة", "Scroll to continue the tour"], tour_end: ["ادخل على المعرض", "Enter the gallery"], nav_home: ["الرئيسية", "Home"], nav_shop: ["الصالونات", "Salons"], nav_all: ["كل المنتجات", "All products"], nav_about: ["من نحن", "About us"], nav_visit: ["زورونا", "Visit us"], nav_contact: ["تواصل معنا", "Contact us"],
    all: ["كل المنتجات", "All products"],
    hero_k: ["معرض مفروشات · صالونات، غرف نوم وسفرة", "Furniture showroom · salons, bedrooms & dining"],
    hero_t: ["فخامة <em>بتليق ببيتك</em>", "Luxury that <em>suits your home</em>"],
    hero_d: ["قطع مختارة بعناية، معروضة بمعرضنا على طريق مغدوشة. تعا شوفها وجرّبها على الطبيعة.", "Hand-picked pieces on display at our showroom on the Maghdouche road. Come see them and try them for real."],
    explore: ["تصفّح المعرض", "Explore the gallery"], latest: ["وصل حديثًا", "New arrivals"],
    about_t: ["من نحن", "About us"],
    about_d: ["كاليري محمد ظريف، معرض مفروشات على طريق مغدوشة العام عند مفرق درب السيم. منختار صالونات وغرف نوم وسفرة بتصاميم عصرية وخامات مريحة، وكل قطعة معروضة بالمعرض لتشوفها وتجرّبها قبل ما تقرر.", "Gallery Mohamad Al Zarif is a furniture showroom on the Maghdouche main road, at the Darb El Sim junction. We pick salons, bedrooms and dining sets with modern designs and comfortable materials, and every piece is on our floor so you can see it and try it before you decide."],
    visit_cta: ["زورونا بالمعرض", "Visit the showroom"], inside: ["من داخل المعرض", "Inside the showroom"], by_room: ["أقسام المعرض", "Shop by room"], all_salons: ["كل الصالونات", "All salons"], all_items: ["كل المنتجات", "All products"],
    view_all: ["شوف كل الـ {n} {u}", "View all {n} pieces"],
    visit_title: ["زورونا بالمعرض", "Visit our showroom"], vb_d: ["كل القطع معروضة على الطبيعة", "Every piece is on display"],
    vb_place: ["مفرق درب السيم<br>طريق مغدوشة العام", "Darb El Sim junction<br>Maghdouche main road"], vb_near: ["قرب محطة توتال", "Near the Total station"],
    visit_text: ["كل القطع معروضة بالمعرض. تعا شوفها وجرّبها، وفريقنا بيساعدك تختار.", "Every piece is on our showroom floor. Come see it, try it, and our team will help you choose."],
    touch_t: ["تواصل معنا", "Get in touch"], f_name_ph: ["اسمك", "Your name"], f_subject: ["الموضوع", "Subject"], f_msg: ["رسالتك", "Your message"], send_msg: ["ابعت رسالتك على واتساب", "Send your message on WhatsApp"],
    touch_need: ["اكتب اسمك ورسالتك.", "Add your name and message."], touch_hello: ["مرحبا، رسالة من الموقع:", "Hello, a message from the website:"],
    lbl_address: ["العنوان", "Address"], lbl_phone: ["واتساب واتصال", "WhatsApp & calls"], lbl_follow: ["تابعنا", "Follow us"],
    address: ["مفرق درب السيم، طريق مغدوشة العام، قرب محطة توتال", "Darb El Sim junction, Maghdouche main road, near the Total station"],
    directions: ["الاتجاهات", "Get directions"], whatsapp: ["واتساب", "WhatsApp"], call: ["اتصال", "Call"],
    connect: ["تواصل معنا", "Connect with us"], quick: ["روابط سريعة", "Quick links"], rights: ["كل الحقوق محفوظة", "All rights reserved"],
    search_ph: ["فتّش عن قطعة أو كود…", "Search a piece or code…"], order_title: ["طلبي", "My order"],
    results: ["قطعة", "pieces"], no_results: ["ما لقينا شي. جرّب كلمة تانية أو اسألنا على واتساب.", "Nothing found. Try another word, or ask us on WhatsApp."],
    related: ["قد يعجبك أيضًا", "You may also like"], code: ["الكود", "Code"], category: ["القسم", "Category"], colour: ["اللون", "Colour"], qty: ["الكمية", "Quantity"],
    add: ["زيد على طلبي", "Add to my order"], added: ["انضافت على طلبك", "Added to your order"], ask_price: ["اسأل عن السعر", "Ask for the price"], order_wa: ["اطلب على واتساب", "Order on WhatsApp"],
    how_t: ["كيف بتطلب؟", "How to order"], how_d: ["زيد القطعة على طلبك، اكتب اسمك ورقمك، وابعت القائمة على واتساب. منرد عليك بالسعر والتفاصيل.", "Add the piece to your order, enter your name and number, and send the list on WhatsApp. We reply with the price and details."],
    visit_d: ["القطعة معروضة بالمعرض: مفرق درب السيم، طريق مغدوشة العام.", "This piece is on display at the showroom: Darb El Sim junction, Maghdouche main road."],
    empty: ["قائمة طلبك فاضية. تصفّح المعرض وزيد القطع اللي عجبتك.", "Your order list is empty. Browse and add the pieces you like."],
    shop_now: ["تسوّق الآن", "Shop now"], f_name: ["الاسم", "Name"], f_phone: ["رقم الهاتف", "Phone number"], f_area: ["المنطقة", "Area"], f_area_ph: ["صيدا، مغدوشة…", "Saida, Maghdouche…"], f_note: ["ملاحظة", "Note"], f_note_ph: ["لون، مقاس، أي سؤال…", "Colour, size, any question…"],
    send_order: ["ابعت الطلب على واتساب", "Send order on WhatsApp"], need_name: ["اكتب اسمك ورقمك لنرد عليك.", "Add your name and number so we can reply."], sent: ["انفتح واتساب والطلب جاهز. اضغط إرسال هناك.", "WhatsApp opened with your order. Press send there."],
    remove: ["شيل", "Remove"],
    nav_offers: ["عروض الأسبوع", "Weekly offers"], offers_t: ["عروض الأسبوع", "Weekly offers"], offers_lead: ["عروض خاصة لفترة محدودة. لحق حالك قبل ما تخلص الكمية.", "Special prices for a limited time. Grab them before they're gone."],
    offers_empty_t: ["ما في عروض هالأسبوع بعد", "No offers this week yet"], offers_empty_d: ["العروض الجديدة بتنزل هون كل أسبوع. تابعنا على إنستغرام لتعرف أول بأول.", "New offers land here every week. Follow us on Instagram to hear first."],
    follow_ig: ["تابعنا على إنستغرام", "Follow us on Instagram"], all_offers: ["كل العروض", "All offers"], order_offer: ["اطلب العرض على واتساب", "Order this offer on WhatsApp"], view_piece: ["شوف القطعة", "View the piece"],
    offer_hello: ["مرحبا، حابب اطلب هالعرض:", "Hello, I'd like this offer:"], offer_tag: ["عرض", "Offer"], o_photo: ["صورة", "Photo"], o_video: ["فيديو", "Video"],
    hello: ["مرحبا، حابب أطلب من كاليري محمد ظريف:", "Hello, I'd like to order from Gallery Mohamad Al Zarif:"], ask_hello: ["مرحبا، قديش سعر هالقطعة؟", "Hello, what's the price of this piece?"], hi: ["مرحبا، عندي سؤال عن المفروشات.", "Hello, I have a question about your furniture."]
  };
  let lang = document.documentElement.lang === "en" ? "en" : "ar";
  const t = (k) => (T[k] ? T[k][lang === "ar" ? 0 : 1] : k);
  const nm = (o) => (lang === "ar" ? o.ar : o.en);
  const catName = (id) => nm(CATS.find((c) => c.id === id) || { ar: "", en: "" });
  function applyLang() {
    const h = document.documentElement; h.lang = lang; h.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-t]").forEach((e) => { const v = t(e.dataset.t); if (v.includes("<")) e.innerHTML = v; else e.textContent = v; });
    $$("[data-t-ph]").forEach((e) => (e.placeholder = t(e.dataset.tPh)));
    $("[data-lang]").textContent = lang === "ar" ? "EN" : "عربي";
    $$("[data-wa]").forEach((a) => (a.href = wa(t("hi"))));
    $$("[data-maps]").forEach((a) => (a.href = MAPS));
    $$("[data-tiktok]").forEach((a) => { a.hidden = !TIKTOK; if (TIKTOK) { (a.tagName === "A" ? a : a.querySelector("a")).href = TIKTOK; const h = a.querySelector("[data-tt-handle]"); if (h) h.textContent = TT_HANDLE; const l = a.querySelector("[data-tt-label]"); if (l) l.textContent = TT_HANDLE === "TikTok" ? "TikTok" : "TikTok · " + TT_HANDLE; } });
    $("[data-year]").textContent = new Date().getFullYear();
  }
  $("[data-lang]").addEventListener("click", () => { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("mz-lang", lang); } catch (e) {} applyLang(); renderAll(); route(); sync(); });

  /* ---------- Intro ---------- */
  const root = document.documentElement;
  function endIntro() {
    if (!root.classList.contains("intro-on")) return;
    try { sessionStorage.setItem("mz-intro", "1"); } catch (e) {}
    const el = $(".intro"); el.classList.add("open");
    root.classList.add("ready");
    setTimeout(() => root.classList.remove("intro-on"), 1150);
  }
  if (root.classList.contains("intro-on")) {
    if (reduce) endIntro(); else setTimeout(endIntro, 2900);
    $("[data-skip]").addEventListener("click", endIntro);
    $(".intro").addEventListener("click", endIntro);
  }

  /* ---------- Showroom tour reel: one video per scroll ---------- */
  const TOUR = [
    { v: "tour-1", hd: true, t: "tour_t1", act: '<a class="pill gold" href="#shop" data-t="explore"></a>' },
    { v: "tour-2", hd: true, at: 3, t: "tour_t2", act: '<a class="pill line" data-wa target="_blank" rel="noopener" data-t="whatsapp"></a>' },
    { v: "tour-3", hd: false, at: 4, t: "tour_t3", act: '<a class="pill gold" data-maps target="_blank" rel="noopener" data-t="directions"></a>' }
  ];
  const big = matchMedia("(min-width: 821px)").matches && !(navigator.connection && navigator.connection.saveData);
  const track = $("[data-reel-track]"), reelEl = $("[data-reel]");
  track.innerHTML = TOUR.map((c, i) => '<article class="clip" data-clip="' + i + '"><div class="clip-bg" style="background-image:url(assets/media/' + c.v + '.jpg)"></div>' +
    '<div class="clip-frame"><video muted playsinline loop preload="none" poster="assets/media/' + c.v + '.jpg" data-src="assets/media/' + c.v + (c.hd ? (big ? "-1440" : "-1080") : "-720") + ".mp4" + (c.at ? "#t=" + c.at : "") + '"></video></div>' +
    '<div class="clip-copy"><p class="clip-n reveal-in"><b>0' + (i + 1) + "</b><span>/ 0" + TOUR.length + '</span></p><p class="clip-k reveal-in" data-t="tour_k"></p><h2 class="clip-t reveal-in" data-t="' + c.t + '"></h2><div class="clip-acts reveal-in">' + c.act + "</div></div></article>").join("");
  $("[data-reel-dots]").innerHTML = TOUR.map((_, i) => '<button type="button" aria-label="' + (i + 1) + '" data-clip-go="' + i + '"></button>').join("");
  const clips = $$(".clip", track), vids = clips.map((c) => $("video", c));
  let cur = 0, reelSeen = true, wheelLock = false;
  const load = (i) => { const v = vids[i]; if (v && !v.src) { v.src = v.dataset.src; v.load(); } };
  function sync() {
    clips.forEach((c, i) => c.classList.toggle("on", i === cur));
    $$("[data-clip-go]").forEach((d, i) => d.setAttribute("aria-current", String(i === cur)));
    $("[data-reel-hint]").textContent = t(cur < TOUR.length - 1 ? "tour_hint" : "tour_end");
    load(cur); load(cur + 1);
    vids.forEach((v, i) => { if (i === cur && reelSeen) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); });
  }
  const go = (i) => track.scrollTo({ top: Math.max(0, Math.min(TOUR.length - 1, i)) * track.clientHeight, behavior: reduce ? "auto" : "smooth" });
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { cur = +en.target.dataset.clip; sync(); } }), { root: track, threshold: 0.6 });
    clips.forEach((c) => cio.observe(c));
    new IntersectionObserver((es) => { reelSeen = es[0].isIntersecting; sync(); }, { threshold: 0.25 }).observe(reelEl);
  }
  /* a wheel notch moves exactly one video; past the last one the page scrolls on */
  track.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaY) < 4 || scrollY > 4) return;
    const dir = e.deltaY > 0 ? 1 : -1;
    if ((dir > 0 && cur === TOUR.length - 1) || (dir < 0 && cur === 0)) return;
    e.preventDefault(); if (wheelLock) return; wheelLock = true; go(cur + dir); setTimeout(() => (wheelLock = false), 850);
  }, { passive: false });
  document.addEventListener("click", (e) => {
    const d = e.target.closest("[data-clip-go]"); if (d) go(+d.dataset.clipGo);
    if (e.target.closest("[data-reel-next]")) { if (cur < TOUR.length - 1) go(cur + 1); else { const h = $("#hero"); scrollTo({ top: h.getBoundingClientRect().top + scrollY - topbarH(), behavior: "smooth" }); } }
  });
  const topbarH = () => $(".top").offsetHeight;

  /* ---------- Cards ---------- */
  const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.1 11.1a1 1 0 0 1-1 .9H7.1a1 1 0 0 1-1-.9L5 8Zm4 0V7a3 3 0 0 1 6 0v1M12 11.5v5M9.5 14h5"/></svg>';
  const waIco = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5l1.1-3.6A8 8 0 1 1 8.4 18.6Z"/><path d="M9.3 8.6c.3 2.7 2.4 4.8 5.1 5.4l1-1.2 1.9.8-.4 1.8c-4.4.2-8-3.4-8-7.8l1.8-.4.8 1.9Z"/></svg>';
  const link = (p) => location.origin + location.pathname + "#p-" + p.id; /* product page URL for WhatsApp messages */
  const askLink = (p) => wa(t("ask_hello") + "\n" + nm(p) + " · " + p.code + "\n" + link(p));
  function card(p) {
    const second = p.imgs[1] ? '<img class="alt" src="' + img(p.imgs[1], true) + '" alt="" loading="lazy">' : "";
    return '<article class="card"><a class="c-img" href="#p-' + p.id + '"><img src="' + img(p.imgs[0], true) + '" alt="' + esc(nm(p)) + '" loading="lazy">' + second + '<span class="c-code" dir="ltr">' + esc(p.code) + "</span>" + (p.vid ? '<span class="c-vid" aria-hidden="true">▶</span>' : "") + "</a>" +
      '<a class="c-body" href="#p-' + p.id + '"><span class="c-cat">' + esc(catName(p.cat)) + '</span><span class="c-name">' + esc(nm(p)) + "</span>" + (p.price ? '<span class="c-price" dir="ltr">' + esc(p.price) + "</span>" : "") + "</a>" +
      '<div class="c-acts"><a class="c-call" target="_blank" rel="noopener" href="' + askLink(p) + '">' + waIco + "<span>" + esc(p.price ? t("order_wa") : t("ask_price")) + '</span></a><button class="c-add" type="button" data-add="' + p.id + '" aria-label="' + esc(t("add")) + '">' + plus + "</button></div></article>";
  }
  function offerCard(o) {
    const p = o.pid && byId[o.pid];
    const pic = o.img ? img(o.img) : p ? img(p.imgs[0]) : "";
    const text = t("offer_hello") + "\n" + nm(o) + (o.price ? " · " + o.price : "") + (p ? "\n" + nm(p) + " · " + p.code + "\n" + link(p) : "");
    const vm = !!(o.vid && o.vmain);
    const vid = !o.vid ? "" : vm ? '<video playsinline controls preload="none" poster="assets/media/' + o.vid + '.jpg" src="assets/media/' + o.vid + '.mp4"></video>' :
      '<video playsinline controls preload="none" poster="assets/media/' + o.vid + '.jpg" data-src="assets/media/' + o.vid + '.mp4" hidden></video>' +
      '<div class="o-switch"><button type="button" data-om="pic" aria-pressed="true">' + esc(t("o_photo")) + '</button><button type="button" data-om="vid" aria-pressed="false">▶ ' + esc(t("o_video")) + "</button></div>";
    return '<article class="offer' + (o.vid ? " has-vid" : "") + (vm ? " vid-main" : "") + '"><div class="o-img">' + (pic && !vm ? '<img src="' + pic + '" alt="" loading="lazy">' : "") + vid + '<span class="o-tag">' + esc(t("offer_tag")) + "</span>" +
      (o.price ? '<span class="o-price" dir="ltr">' + (o.was ? "<s>" + esc(o.was) + "</s>" : "") + esc(o.price) + "</span>" : "") + "</div>" +
      '<div class="o-body"><h3>' + esc(nm(o)) + "</h3>" + ((lang === "ar" ? o.dar : o.den) ? "<p>" + esc(lang === "ar" ? o.dar : o.den) + "</p>" : "") +
      '<div class="o-acts"><a class="pill gold" target="_blank" rel="noopener" href="' + wa(text) + '">' + esc(t("order_offer")) + "</a>" + (p ? '<a class="more" href="#p-' + p.id + '">' + esc(t("view_piece")) + "</a>" : "") + "</div></div></article>";
  }

  /* offer cards with a video: switch between the photo and the video (a tap, so sound can play) */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-om]"); if (!b) return;
    const box = b.closest(".o-img"), v = $("video", box), im = $("img", box), showVid = b.dataset.om === "vid";
    $$("[data-om]", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    v.hidden = !showVid; if (im) im.hidden = showVid;
    if (showVid) { if (!v.src) v.src = v.dataset.src; const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  });

  /* ---------- Home + chrome ---------- */
  const shopLabel = () => (ACTIVE.length === 1 && ACTIVE[0].id === "sofas" ? t("nav_shop") : t("nav_all"));
  const SLIDES = (PRODUCTS.filter((p) => p.feat).length ? PRODUCTS.filter((p) => p.feat) : PRODUCTS).slice(0, 6);
  function renderAll() {
    $("[data-nav]").innerHTML = '<a href="#home" data-r="home">' + esc(t("nav_home")) + '</a><a href="#shop" data-r="shop">' + esc(shopLabel()) + '</a><a href="#offers" data-r="offers" class="hot">' + esc(t("nav_offers")) + '</a><a href="#about" data-r="about">' + esc(t("nav_about")) + '</a><a href="#visit" data-r="visit">' + esc(t("nav_contact")) + "</a>";
    $("[data-menu-list]").innerHTML = '<li><a href="#home">' + esc(t("nav_home")) + '</a></li><li><a href="#shop">' + esc(shopLabel()) + "</a></li>" + (ACTIVE.length > 1 ? ACTIVE.map((c) => '<li><a href="#shop-' + c.id + '">' + esc(nm(c)) + "</a></li>").join("") : "") + '<li><a href="#offers">' + esc(t("nav_offers")) + '</a></li><li><a href="#about">' + esc(t("nav_about")) + '</a></li><li><a href="#visit">' + esc(t("nav_contact")) + "</a></li>";
    $("[data-foot-links]").innerHTML = [["#visit", "nav_contact"], ["#shop", null], ["#about", "nav_about"], ["#offers", "nav_offers"], ["#visit", "visit_title"]].map(([h, k]) => '<li><a href="' + h + '">' + esc(k ? t(k) : shopLabel()) + "</a></li>").join("") +
      (ACTIVE.length > 1 ? ACTIVE.map((c) => '<li><a href="#shop-' + c.id + '">' + esc(nm(c)) + "</a></li>").join("") : "") + '<li><a data-wa target="_blank" rel="noopener" href="' + wa(t("hi")) + '">' + esc(t("whatsapp")) + "</a></li>" +
      (TIKTOK ? '<li><a target="_blank" rel="noopener" href="' + esc(TIKTOK) + '">TikTok</a></li>' : "");
    $("[data-slides]").innerHTML = SLIDES.map((p, i) => '<figure class="slide' + (i === si ? " on" : "") + '"><img src="' + img(p.imgs[0]) + '" alt="' + esc(nm(p)) + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '><figcaption><b>' + esc(nm(p)) + '</b><small dir="ltr">' + esc(p.code) + '</small></figcaption><a href="#p-' + p.id + '" aria-label="' + esc(nm(p)) + '"></a></figure>').join("");
    $("[data-dots]").innerHTML = SLIDES.map((_, i) => '<button type="button" aria-label="' + (i + 1) + '" data-dot="' + i + '" aria-current="' + (i === si) + '"></button>').join("");
    const fresh = PRODUCTS.filter((p) => p.fresh);
    $("[data-latest]").innerHTML = (fresh.length ? fresh : PRODUCTS).slice().reverse().slice(0, 10).map(card).join("");
    if (ACTIVE.length > 1) { /* one arch per room, showing its newest piece */
      $("[data-arches-title]").textContent = t("by_room");
      $("[data-arches]").innerHTML = ACTIVE.map((c) => { const inCat = PRODUCTS.filter((p) => p.cat === c.id); const p = inCat[inCat.length - 1];
        return '<a class="arch" href="#shop-' + c.id + '"><img src="' + img(p.imgs[0], true) + '" alt="" loading="lazy"><span>' + esc(nm(c)) + "</span></a>"; }).join("");
    } else {
      $("[data-arches-title]").textContent = t("inside");
      const arches = (PRODUCTS.filter((p) => p.cover).length >= 3 ? PRODUCTS.filter((p) => p.cover) : PRODUCTS).slice(-3);
      $("[data-arches]").innerHTML = arches.map((p) => '<a class="arch" href="#p-' + p.id + '"><img src="' + img(p.imgs[0], true) + '" alt="" loading="lazy"><span>' + esc(nm(p)) + "</span></a>").join("");
    }
    /* home grid: take turns between rooms so every room shows up */
    const pools = ACTIVE.map((c) => PRODUCTS.filter((p) => p.cat === c.id)), mix = [];
    for (let i = 0; mix.length < Math.min(8, PRODUCTS.length); i++) pools.forEach((pl) => { if (pl[i] && mix.length < 8) mix.push(pl[i]); });
    $("[data-home-grid]").innerHTML = mix.map(card).join("");
    $("[data-grid-title]").textContent = ACTIVE.length > 1 ? t("all_items") : t("all_salons");
    $("[data-view-all]").textContent = t("view_all").replace("{n}", PRODUCTS.length).replace("{u}", PRODUCTS.length > 10 ? "قطعة" : "قطع");
    const offerHtml = OFFERS.length ? OFFERS.map(offerCard).join("") : '<div class="offers-empty"><span class="oe-ico" aria-hidden="true">%</span><div><b>' + esc(t("offers_empty_t")) + "</b><p>" + esc(t("offers_empty_d")) + '</p></div><a class="pill line" href="https://instagram.com/gallery_mohd_alzarif" target="_blank" rel="noopener">' + esc(t("follow_ig")) + "</a></div>";
    $$("[data-offers]").forEach((box) => { box.innerHTML = offerHtml; box.classList.toggle("is-empty", !OFFERS.length); box.classList.toggle("one", OFFERS.length === 1); });
    renderOrder();
  }

  /* ---------- Hero slider ---------- */
  let si = 0, timer;
  function show(i) {
    si = (i + SLIDES.length) % SLIDES.length;
    $$(".slide").forEach((s, k) => s.classList.toggle("on", k === si));
    $$("[data-dot]").forEach((d, k) => d.setAttribute("aria-current", String(k === si)));
    clearInterval(timer); if (!reduce) timer = setInterval(() => show(si + 1), 6000);
  }
  document.addEventListener("click", (e) => {
    const d = e.target.closest("[data-dot]"), s = e.target.closest("[data-s]");
    if (d) show(+d.dataset.dot);
    if (s) show(si + (+s.dataset.s) * (lang === "ar" ? -1 : 1));
  });
  /* swipe on the arch */
  let sx = null;
  document.addEventListener("touchstart", (e) => { if (e.target.closest(".arch-frame")) sx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) show(si + (dx < 0 ? 1 : -1)); });

  /* ---------- Rail ---------- */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-rail]"); if (!b) return;
    const box = $("[data-rail-box]"), step = box.clientWidth * 0.75 * (+b.dataset.rail);
    box.scrollBy({ left: step, behavior: "smooth" });
  });

  /* ---------- Shop ---------- */
  let shopCat = "", query = "";
  function renderShop() {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => (!shopCat || p.cat === shopCat) && (!q || (p.ar + " " + p.en + " " + p.code).toLowerCase().includes(q)));
    const title = shopCat ? catName(shopCat) : shopLabel();
    $("[data-shop-title]").textContent = title; $("[data-shop-h]").textContent = q ? "“" + query.trim() + "”" : title;
    $("[data-chips]").innerHTML = ACTIVE.length > 1 ? '<a href="#shop" aria-current="' + !shopCat + '">' + esc(t("all")) + "</a>" + ACTIVE.map((c) => '<a href="#shop-' + c.id + '" aria-current="' + (shopCat === c.id) + '">' + esc(nm(c)) + "</a>").join("") : "";
    $("[data-result-count]").textContent = list.length + " " + t("results");
    $("[data-grid]").innerHTML = list.length ? list.map(card).join("") : '<p class="none">' + esc(t("no_results")) + "</p>";
  }
  const search = $("[data-search]");
  search.addEventListener("input", () => { query = search.value; renderShop(); });

  /* ---------- Product page ---------- */
  function renderProduct(p) {
    let shot = 0, colour = p.colors.length ? 0 : -1, qty = 1;
    $("[data-pcrumbs]").innerHTML = '<a href="#home">' + esc(t("nav_home")) + '</a><span>/</span><a href="#shop' + (ACTIVE.length > 1 ? "-" + p.cat : "") + '">' + esc(ACTIVE.length > 1 ? catName(p.cat) : shopLabel()) + "</a><span>/</span><span>" + esc(nm(p)) + "</span>";
    const box = $("[data-pdp]");
    const draw = () => {
      const msg = wa(t("ask_hello") + "\n" + nm(p) + " · " + p.code + (colour >= 0 ? " · " + nm(p.colors[colour]) : "") + "\n" + link(p));
      box.innerHTML =
        '<div class="pd-media"><div class="main-shot">' + (shot === "v" ? '<video src="assets/media/' + p.vid + '.mp4" poster="assets/media/' + p.vid + '.jpg" controls playsinline autoplay></video>' : '<img src="' + img(p.imgs[shot]) + '" alt="' + esc(nm(p)) + '">') + "</div>" +
        (p.imgs.length > 1 || p.vid ? '<div class="thumbs">' + p.imgs.map((m, i) => '<button type="button" data-shot="' + i + '" aria-pressed="' + (i === shot) + '"><img src="' + img(m, true) + '" alt=""></button>').join("") +
          (p.vid ? '<button type="button" class="t-vid" data-shot="v" aria-pressed="' + (shot === "v") + '" aria-label="' + esc(t("o_video")) + '"><img src="assets/media/' + p.vid + '.jpg" alt=""><span>▶</span></button>' : "") + "</div>" : "") + "</div>" +
        '<div class="pd-info"><p class="p-cat">' + esc(catName(p.cat)) + '</p><h1 class="p-name">' + esc(nm(p)) + '</h1><p class="p-code" dir="ltr">' + esc(t("code")) + " " + esc(p.code) + "</p>" +
        ((lang === "ar" ? p.dar : p.den) ? '<p class="p-desc">' + esc(lang === "ar" ? p.dar : p.den) + "</p>" : "") +
        (p.price ? '<p class="p-price" dir="ltr">' + esc(p.price) + "</p>" : "") +
        (p.colors.length ? '<p class="lbl">' + esc(t("colour")) + ": <b>" + esc(nm(p.colors[colour])) + '</b></p><div class="swatches">' + p.colors.map((c, i) => '<button type="button" class="sw" data-col="' + i + '" aria-pressed="' + (i === colour) + '">' + esc(nm(c)) + "</button>").join("") + "</div>" : "") +
        '<p class="lbl">' + esc(t("qty")) + '</p><div class="buy"><div class="stepper"><button type="button" data-q="-1" aria-label="-">−</button><span>' + qty + '</span><button type="button" data-q="1" aria-label="+">+</button></div><button class="pill gold" type="button" data-add-pdp>' + esc(t("add")) + "</button></div>" +
        '<div class="pd-call"><a class="pill" target="_blank" rel="noopener" href="' + msg + '">' + waIco + esc(p.price ? t("order_wa") : t("ask_price")) + "</a></div>" +
        '<details open><summary>' + esc(t("how_t")) + "</summary><p>" + esc(t("how_d")) + "</p></details>" +
        "<details><summary>" + esc(t("visit_title")) + "</summary><p>" + esc(t("visit_d")) + "</p></details>" +
        '<details><summary>' + esc(t("code")) + " & " + esc(t("category")) + '</summary><p><span dir="ltr">' + esc(p.code) + "</span> · " + esc(catName(p.cat)) + "</p></details></div>";
    };
    draw();
    box.onclick = (e) => {
      const s = e.target.closest("[data-shot]"), c = e.target.closest("[data-col]"), q = e.target.closest("[data-q]");
      if (s) { shot = s.dataset.shot === "v" ? "v" : +s.dataset.shot; draw(); }
      else if (c) { colour = +c.dataset.col; if (p.colors[colour].i != null && p.imgs[p.colors[colour].i]) shot = p.colors[colour].i; draw(); }
      else if (q) { qty = Math.max(1, Math.min(20, qty + +q.dataset.q)); draw(); }
      else if (e.target.closest("[data-add-pdp]")) addToOrder(p.id, colour, qty);
    };
    const rel = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id);
    const at = PRODUCTS.indexOf(p);
    $("[data-related]").innerHTML = rel.slice(at % Math.max(1, rel.length)).concat(rel).slice(0, 4).map(card).join("");
  }

  /* ---------- Order list → WhatsApp ---------- */
  let order = store.get("mz-order", []).filter((l) => byId[l.id]);
  const saveOrder = () => { store.set("mz-order", order); renderOrder(); };
  function addToOrder(id, colour = -1, qty = 1) {
    const hit = order.find((l) => l.id === id && l.c === colour);
    if (hit) hit.q = Math.min(20, hit.q + qty); else order.push({ id, c: colour, q: qty });
    saveOrder(); toast(t("added"));
    const b = $(".bag"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  }
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-add]"); if (a) addToOrder(a.dataset.add); });
  function orderText() {
    const F = $("[data-order-form]").elements;
    const lines = order.map((l, i) => { const p = byId[l.id]; return (i + 1) + ". " + nm(p) + " (" + p.code + ")" + (l.c >= 0 ? " · " + nm(p.colors[l.c]) : "") + " × " + l.q + "\n   " + link(p); });
    return [t("hello"), ""].concat(lines).concat(["", t("f_name") + ": " + F.name.value.trim(), t("f_phone") + ": " + F.phone.value.trim()])
      .concat(F.area.value.trim() ? [t("f_area") + ": " + F.area.value.trim()] : []).concat(F.note.value.trim() ? [t("f_note") + ": " + F.note.value.trim()] : []).join("\n");
  }
  function renderOrder() {
    const n = order.reduce((s, l) => s + l.q, 0);
    $("[data-count]").textContent = n; $(".bag").classList.toggle("has", n > 0);
    $("[data-lines]").innerHTML = order.map((l, i) => { const p = byId[l.id];
      return '<li><img src="' + img(p.imgs[0], true) + '" alt=""><div><b>' + esc(nm(p)) + '</b><small dir="ltr">' + esc(p.code) + "</small>" + (l.c >= 0 ? "<small>" + esc(nm(p.colors[l.c])) + "</small>" : "") +
        '<div class="stepper sm"><button type="button" data-lq="' + i + '" data-d="-1" aria-label="-">−</button><span>' + l.q + '</span><button type="button" data-lq="' + i + '" data-d="1" aria-label="+">+</button></div></div>' +
        '<button class="rm" type="button" data-rm="' + i + '">' + esc(t("remove")) + "</button></li>"; }).join("");
    $("[data-empty]").hidden = order.length > 0; $("[data-order-form]").hidden = order.length === 0;
    $("[data-send]").href = wa(orderText());
  }
  $("[data-lines]").addEventListener("click", (e) => {
    const q = e.target.closest("[data-lq]"), r = e.target.closest("[data-rm]");
    if (q) { const l = order[+q.dataset.lq]; l.q = Math.max(1, Math.min(20, l.q + +q.dataset.d)); saveOrder(); }
    if (r) { order.splice(+r.dataset.rm, 1); saveOrder(); }
  });
  $("[data-order-form]").addEventListener("input", () => ($("[data-send]").href = wa(orderText())));
  $("[data-send]").addEventListener("click", (e) => {
    const F = $("[data-order-form]").elements;
    if (!F.name.value.trim() || F.phone.value.replace(/\D/g, "").length < 7) { e.preventDefault(); $("[data-msg]").textContent = t("need_name"); (F.name.value.trim() ? F.phone : F.name).focus(); return; }
    $("[data-msg]").textContent = t("sent");
  });

  /* ---------- Contact form → WhatsApp ---------- */
  $("[data-touch]").addEventListener("submit", (e) => {
    e.preventDefault();
    const F = e.target.elements, m = $("[data-touch-msg]");
    if (!F.name.value.trim() || !F.msg.value.trim()) { m.textContent = t("touch_need"); (F.name.value.trim() ? F.msg : F.name).focus(); return; }
    const text = [t("touch_hello"), "", t("f_name") + ": " + F.name.value.trim()].concat(F.phone.value.trim() ? [t("f_phone") + ": " + F.phone.value.trim()] : [])
      .concat(F.subject.value.trim() ? [t("f_subject") + ": " + F.subject.value.trim()] : []).concat(["", F.msg.value.trim()]).join("\n");
    window.open(wa(text), "_blank", "noopener"); m.textContent = t("sent");
  });

  /* ---------- Drawers ---------- */
  const scrim = $(".scrim");
  function panel(el, open) {
    $$(".drawer, .menu").forEach((d) => { const on = open && d === el; d.classList.toggle("open", on); d.setAttribute("aria-hidden", String(!on)); });
    scrim.hidden = !open; document.body.classList.toggle("lock", open);
  }
  $("[data-open-order]").addEventListener("click", () => panel($(".drawer"), true));
  $("[data-menu]").addEventListener("click", () => panel($(".menu"), true));
  document.addEventListener("click", (e) => { if (e.target.closest("[data-close-all]") || e.target.closest(".menu a, .empty a")) panel(null, false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") panel(null, false); });

  let tt;
  function toast(msg) { const el = $(".toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 1800); }

  /* ---------- Scroll effects ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
  $$(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  const topbar = $(".top");
  addEventListener("scroll", () => topbar.classList.toggle("scrolled", scrollY > 8), { passive: true });

  /* ---------- Router ---------- */
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)) || "home";
    let view = "home", nav = "home";
    if (h === "shop" || h.startsWith("shop-")) { view = nav = "shop"; shopCat = h.startsWith("shop-") ? h.slice(5) : ""; query = ""; search.value = ""; renderShop(); }
    else if (h.startsWith("p-") && byId[h.slice(2)]) { view = "product"; nav = "shop"; renderProduct(byId[h.slice(2)]); }
    else if (h === "visit" || h === "offers") view = nav = h;
    else if (h === "about") nav = "about";
    $$(".view").forEach((v) => (v.hidden = v.dataset.view !== view));
    $$("[data-nav] a").forEach((a) => a.setAttribute("aria-current", String(a.dataset.r === nav)));
    document.title = (view === "product" ? nm(byId[h.slice(2)]) + " · " : view === "shop" ? (shopCat ? catName(shopCat) : shopLabel()) + " · " : view === "offers" ? t("offers_t") + " · " : view === "visit" ? t("visit_title") + " · " : "") + "Gallery Mohamad Al Zarif";
    if (h === "about") { const a = $("#about"); requestAnimationFrame(() => scrollTo({ top: a.getBoundingClientRect().top + scrollY - 92, behavior: "smooth" })); }
    else window.scrollTo(0, 0);
    if (view === "home") show(si);
  }
  addEventListener("hashchange", route);

  applyLang(); renderAll(); route(); sync();
}
