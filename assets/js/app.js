/* Gallery Mohamad Al Zarif: storefront engine.
   Arabic-first, hash routes (#home, #shop, #shop-<cat>, #p-<id>, #offers, #visit),
   an order list kept in this browser, sent to WhatsApp as one message. */
{
  const WA = "96170081511";
  const IG = "https://www.instagram.com/gallery_mohd_alzarif/";
  const MAPS = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Total station Darb El Sim Maghdouche road Lebanon");
  const CATS = window.MZ_CATS, PRODUCTS = window.MZ_PRODUCTS;
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const img = (id, small) => "assets/products/" + id + (small ? "-s" : "") + ".webp";
  const wa = (text) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);

  /* Real offers from the gallery's reels (prices as posted). */
  const REELS = [
    { img: "reel-wardrobe", price: "650$", ar: "خزانة خشب لاميكا ١٢ درفة", en: "12-door laminate wood wardrobe", tag_ar: "ويلا خربناها", tag_en: "Crazy price" },
    { img: "reel-bedroom", price: "550$", ar: "غرفة نوم خشب لاميكا تقشيط PVC", en: "Laminate wood bedroom, PVC finish", tag_ar: "لحق حالك", tag_en: "Grab it" },
    { img: "reel-sofa", price: "650$", ar: "لحق حالك واستفيد من العرض", en: "Grab it before it's gone", tag_ar: "عرض", tag_en: "Offer" },
    { img: "reel-festival", price: "", ar: "مهرجان الأسعار بالمعرض", en: "Price festival at the gallery", tag_ar: "مهرجان الأسعار", tag_en: "Price festival" }
  ];

  /* ---------- Language ---------- */
  const T = {
    nav_home: ["الرئيسية", "Home"], nav_shop: ["المعرض", "Shop"], nav_offers: ["العروض", "Offers"], nav_visit: ["زورونا", "Visit"],
    my_order: ["طلبي", "My order"], order_title: ["طلبي", "My order"],
    hero_eyebrow: ["معرض مفروشات · مغدوشة", "Furniture gallery · Maghdouche"],
    hero_title: ["فخامة تليق ببيتك، وأسعار تلحق حالك فيها.", "Luxury your home deserves, at prices worth rushing for."],
    hero_lead: ["غرف نوم، كنب وصالونات، سفرة وخزائن. تفرّج، اختار، وابعت طلبك على واتساب بكبسة زر.", "Bedrooms, sofas, dining and storage. Browse, pick, and send your order on WhatsApp in one tap."],
    hero_shop: ["تصفّح المعرض", "Browse the gallery"], hero_offers: ["عروض الأسبوع", "This week's offers"],
    fact_wa: ["واتساب واتصال", "WhatsApp & calls"], fact_place_full: ["درب السيم، طريق مغدوشة", "Darb El Sim, Maghdouche road"], fact_offers: ["عروض جديدة كل أسبوع", "New offers every week"], fact_place: ["درب السيم", "Darb El Sim"], fact_place2: ["طريق مغدوشة العام", "Maghdouche main road"],
    hero_cap: ["من داخل المعرض", "Inside the gallery"], showroom_alt: ["صالون معروض داخل غاليري محمد الظريف", "A salon on display inside Gallery Mohamad Al Zarif"],
    cats_eyebrow: ["الأقسام", "Collections"], cats_title: ["اختار القسم", "Pick a collection"],
    offers_eyebrow: ["مهرجان الأسعار", "Price festival"], offers_title: ["عروض الأسبوع", "This week's offers"], all_offers: ["كل العروض", "All offers"],
    offers_lead: ["لحق حالك! العروض من فيديوهات المعرض، والكمية محدودة.", "Grab them! Offers straight from our showroom videos, while stock lasts."],
    new_eyebrow: ["وصل حديثًا", "Just in"], new_title: ["مختارات من المعرض", "Picks from the gallery"], see_all: ["شوف الكل", "See all"],
    p1_t: ["شوفها بعينك", "See it for real"], p1_d: ["كل قطعة معروضة بالمعرض. تعا جرّبها قبل ما تقرر.", "Every piece is on our showroom floor. Come try it before you decide."],
    p2_t: ["أسعار واضحة", "Clear prices"], p2_d: ["عروض ومهرجانات أسعار على طول، والسعر بتعرفه من أول رسالة.", "Offers and price festivals all year, and you get the price in the first message."],
    p3_t: ["اطلب على واتساب", "Order on WhatsApp"], p3_d: ["جمّع طلبك من الموقع وابعته دفعة وحدة، ومنرد عليك فورًا.", "Build your list on the site, send it in one message, and we reply right away."],
    visit_eyebrow: ["زورونا", "Visit us"], visit_title: ["المعرض بانتظارك", "The gallery is waiting"],
    address: ["مفرق درب السيم، طريق مغدوشة العام، قرب محطة توتال", "Darb El Sim junction, Maghdouche main road, near the Total station"],
    directions: ["خذني على المعرض", "Take me there"], chat_wa: ["راسلنا على واتساب", "Chat on WhatsApp"],
    shop_eyebrow: ["المعرض", "The gallery"], shop_title: ["كل المفروشات", "All furniture"], search_ph: ["فتّش عن قطعة أو كود…", "Search a piece or code…"],
    all: ["الكل", "All"], results: ["قطعة", "pieces"], no_results: ["ما لقينا شي. جرّب كلمة تانية أو اسألنا على واتساب.", "Nothing found. Try another word, or ask us on WhatsApp."],
    back: ["رجوع للمعرض", "Back to the gallery"], related: ["قطع من نفس القسم", "More from this collection"],
    code: ["الكود", "Code"], colour: ["اللون", "Colour"], qty: ["الكمية", "Quantity"],
    add: ["زيد على طلبي", "Add to my order"], added: ["انضافت على طلبك", "Added to your order"], ask_price: ["اسأل عن السعر", "Ask for the price"],
    price_note: ["السعر حسب العرض الحالي. ابعتلنا ومنرد عليك بالسعر فورًا.", "Prices follow the current offer. Message us and we reply with the price right away."],
    view: ["شوف القطعة", "View piece"], watch: ["شوف الفيديو", "Watch the reel"],
    lbl_address: ["العنوان", "Address"], open_maps: ["افتح على الخريطة", "Open in Maps"], lbl_phone: ["واتساب واتصال", "WhatsApp & calls"], whatsapp: ["واتساب", "WhatsApp"], call: ["اتصال", "Call"], copy: ["نسخ", "Copy"], copied: ["انسخ الرقم", "Number copied"], lbl_follow: ["تابعنا", "Follow us"],
    empty: ["قائمة طلبك فاضية. تصفّح المعرض وزيد القطع اللي عجبتك.", "Your order list is empty. Browse the gallery and add what you like."],
    f_name: ["الاسم", "Name"], f_phone: ["رقم الهاتف", "Phone number"], f_area: ["المنطقة", "Area"], f_area_ph: ["صيدا، مغدوشة…", "Saida, Maghdouche…"], f_note: ["ملاحظة", "Note"], f_note_ph: ["لون، مقاس، أي سؤال…", "Colour, size, any question…"],
    send_order: ["ابعت الطلب على واتساب", "Send order on WhatsApp"], need_name: ["اكتب اسمك ورقمك لنرد عليك.", "Add your name and number so we can reply."], sent: ["انفتح واتساب والطلب جاهز. اضغط إرسال هناك.", "WhatsApp opened with your order. Press send there."],
    remove: ["شيل", "Remove"], demo_note: ["صور المنتجات للعرض التجريبي فقط", "Product photos are placeholders for this demo"],
    hello: ["مرحبا، حابب أطلب من غاليري محمد الظريف:", "Hello, I'd like to order from Gallery Mohamad Al Zarif:"], ask_hello: ["مرحبا، قديش سعر هالقطعة؟", "Hello, what's the price of this piece?"], hi: ["مرحبا، عندي سؤال عن المفروشات.", "Hello, I have a question about your furniture."],
    marquee: ["غرف نوم ◆ كنب وصالونات ◆ سفرة ◆ طاولات وسط ◆ وحدات تلفزيون ◆ كونسول ومرايا ◆ خزائن ◆ مهرجان الأسعار ◆", "Bedrooms ◆ Sofas & salons ◆ Dining ◆ Coffee tables ◆ TV units ◆ Consoles & mirrors ◆ Storage ◆ Price festival ◆"]
  };
  let lang = document.documentElement.lang === "en" ? "en" : "ar";
  const L = () => (lang === "ar" ? 0 : 1);
  const t = (k) => (T[k] ? T[k][L()] : k);
  const nm = (o) => (lang === "ar" ? o.ar : o.en);
  function applyLang() {
    const h = document.documentElement; h.lang = lang; h.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-t]").forEach((e) => (e.textContent = t(e.dataset.t)));
    $$("[data-t-ph]").forEach((e) => (e.placeholder = t(e.dataset.tPh)));
    $$("[data-t-alt]").forEach((e) => (e.alt = t(e.dataset.tAlt)));
    $("[data-lang]").textContent = lang === "ar" ? "EN" : "عربي";
    $("[data-marquee]").innerHTML = ("<span>" + esc(t("marquee")) + "</span>").repeat(4);
    $$("[data-wa]").forEach((a) => (a.href = wa(t("hi"))));
    $$("[data-maps]").forEach((a) => (a.href = MAPS));
    $("[data-year]").textContent = new Date().getFullYear();
  }
  $("[data-lang]").addEventListener("click", () => { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("mz-lang", lang); } catch (e) {} applyLang(); renderAll(); route(); });

  /* ---------- Cards ---------- */
  const catName = (id) => nm(CATS.find((c) => c.id === id) || { ar: "", en: "" });
  function card(p) {
    return '<article class="card reveal"><a class="card-link" href="#p-' + p.id + '">' +
      '<div class="tile"><img src="' + img(p.imgs[0], true) + '" alt="' + esc(nm(p)) + '" loading="lazy"></div>' +
      '<div class="c-meta"><div><h3 class="c-name">' + esc(nm(p)) + '</h3><p class="c-cat">' + esc(catName(p.cat)) + '</p></div><span class="c-code" dir="ltr">' + esc(p.code) + "</span></div></a>" +
      '<div class="c-actions"><button class="btn small gold" type="button" data-add="' + p.id + '">' + esc(t("add")) + '</button>' +
      '<a class="ask" target="_blank" rel="noopener" href="' + wa(t("ask_hello") + "\n" + nm(p) + " · " + p.code) + '">' + esc(t("ask_price")) + "</a></div></article>";
  }
  function reel(r) {
    return '<a class="reel reveal" href="' + IG + 'reels/" target="_blank" rel="noopener"><div class="r-media">' +
      '<img src="assets/media/' + r.img + '.webp" alt="" loading="lazy"><span class="r-shade"></span><span class="r-play" aria-hidden="true">▶</span>' +
      '<span class="r-tag">' + esc(lang === "ar" ? r.tag_ar : r.tag_en) + "</span>" +
      (r.price ? '<span class="r-price" dir="ltr">' + esc(r.price) + "</span>" : "") +
      '</div><span class="r-copy"><b>' + esc(nm(r)) + '</b><small>' + esc(t("watch")) + "</small></span></a>";
  }
  function renderAll() {
    $("[data-cats]").innerHTML = CATS.map((c) => {
      const p = PRODUCTS.find((x) => x.cat === c.id), n = PRODUCTS.filter((x) => x.cat === c.id).length;
      return '<a class="cat reveal" href="#shop-' + c.id + '" data-peek="' + img(p.imgs[0], true) + '"><span class="cat-thumb"><img src="' + img(p.imgs[0], true) + '" alt="" loading="lazy"></span><b>' + esc(nm(c)) + '</b><small>' + n + " " + esc(t("results")) + '</small><span class="arrow" aria-hidden="true">↗</span></a>';
    }).join("");
    $$("[data-reels]").forEach((box) => (box.innerHTML = (box.dataset.reels === "all" ? REELS : REELS.slice(0, 4)).map(reel).join("")));
    const pick = [["bedrooms", 1], ["sofas", 4], ["dining", 2], ["tv", 0], ["consoles", 1], ["tables", 3], ["storage", 0], ["sofas", 9]].map(([c, i]) => PRODUCTS.filter((p) => p.cat === c)[i]).filter(Boolean);
    $("[data-featured]").innerHTML = pick.map(card).join("");
    $("[data-chips]").innerHTML = [{ id: "", ar: t("all"), en: t("all") }].concat(CATS).map((c) => '<button class="chip" type="button" data-chip="' + c.id + '">' + esc(nm(c)) + "</button>").join("");
    renderOrder(); observe();
  }

  const peek = $(".cat-peek");
  $("[data-cats]").addEventListener("mousemove", (e) => {
    const a = e.target.closest("[data-peek]");
    if (!a) { peek.classList.remove("on"); return; }
    if (peek.getAttribute("src") !== a.dataset.peek) peek.src = a.dataset.peek;
    const r = $(".cats-band").getBoundingClientRect();
    peek.style.transform = "translate(" + (e.clientX - r.left + 30) + "px," + (e.clientY - r.top - 120) + "px)";
    peek.classList.add("on");
  });
  $("[data-cats]").addEventListener("mouseleave", () => peek.classList.remove("on"));

  /* ---------- Shop ---------- */
  let shopCat = "", query = "";
  function renderShop() {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => (!shopCat || p.cat === shopCat) && (!q || (p.ar + " " + p.en + " " + p.code).toLowerCase().includes(q)));
    $("[data-shop-title]").textContent = shopCat ? catName(shopCat) : t("shop_title");
    $$("[data-chip]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.chip === shopCat)));
    $("[data-result-count]").textContent = list.length + " " + t("results");
    $("[data-grid]").innerHTML = list.length ? list.map(card).join("") : '<p class="none">' + esc(t("no_results")) + "</p>";
    observe();
  }
  document.addEventListener("click", (e) => { const c = e.target.closest("[data-chip]"); if (c) location.hash = c.dataset.chip ? "shop-" + c.dataset.chip : "shop"; });
  $("[data-search]").addEventListener("input", (e) => { query = e.target.value; renderShop(); });

  /* ---------- Product page ---------- */
  function renderProduct(p) {
    let shot = 0, colour = p.colors.length ? 0 : -1, qty = 1;
    const box = $("[data-pdp]");
    const draw = () => {
      box.innerHTML =
        '<div class="pdp-media"><div class="tile hero-shot"><img src="' + img(p.imgs[shot]) + '" alt="' + esc(nm(p)) + '"></div>' +
        (p.imgs.length > 1 ? '<div class="thumbs">' + p.imgs.map((m, i) => '<button type="button" data-shot="' + i + '" aria-pressed="' + (i === shot) + '"><img src="' + img(m, true) + '" alt=""></button>').join("") + "</div>" : "") + "</div>" +
        '<div class="pdp-info"><p class="eyebrow">' + esc(catName(p.cat)) + '</p><h1 class="h1 pdp-name">' + esc(nm(p)) + "</h1>" +
        '<dl class="specs"><div><dt>' + esc(t("code")) + '</dt><dd dir="ltr">' + esc(p.code) + "</dd></div></dl>" +
        (p.colors.length ? '<p class="lbl">' + esc(t("colour")) + '</p><div class="swatches">' + p.colors.map((c, i) => '<button type="button" class="chip" data-col="' + i + '" aria-pressed="' + (i === colour) + '">' + esc(nm(c)) + "</button>").join("") + "</div>" : "") +
        '<p class="lbl">' + esc(t("qty")) + '</p><div class="stepper"><button type="button" data-q="-1" aria-label="-">−</button><span>' + qty + '</span><button type="button" data-q="1" aria-label="+">+</button></div>' +
        '<div class="pdp-actions"><button class="btn gold" type="button" data-add-pdp>' + esc(t("add")) + '</button><a class="btn ghost" target="_blank" rel="noopener" href="' + wa(t("ask_hello") + "\n" + nm(p) + " · " + p.code + (colour >= 0 ? " · " + nm(p.colors[colour]) : "")) + '">' + esc(t("ask_price")) + "</a></div>" +
        '<p class="note">' + esc(t("price_note")) + "</p></div>";
    };
    draw();
    box.onclick = (e) => {
      const s = e.target.closest("[data-shot]"), c = e.target.closest("[data-col]"), q = e.target.closest("[data-q]");
      if (s) { shot = +s.dataset.shot; draw(); }
      else if (c) { colour = +c.dataset.col; if (p.colors[colour].i != null && p.imgs[p.colors[colour].i]) shot = p.colors[colour].i; draw(); }
      else if (q) { qty = Math.max(1, Math.min(20, qty + +q.dataset.q)); draw(); }
      else if (e.target.closest("[data-add-pdp]")) addToOrder(p.id, colour, qty);
    };
    $("[data-related]").innerHTML = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4).map(card).join("");
    observe();
  }

  /* ---------- Order list → WhatsApp ---------- */
  let order = store.get("mz-order", []).filter((l) => byId[l.id]);
  const saveOrder = () => { store.set("mz-order", order); renderOrder(); };
  function addToOrder(id, colour = -1, qty = 1) {
    const hit = order.find((l) => l.id === id && l.c === colour);
    if (hit) hit.q = Math.min(20, hit.q + qty); else order.push({ id, c: colour, q: qty });
    saveOrder(); toast(t("added"));
    const b = $(".order-btn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  }
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-add]"); if (a) addToOrder(a.dataset.add); });
  function orderText() {
    const F = $("[data-order-form]").elements;
    const lines = order.map((l, i) => { const p = byId[l.id]; return (i + 1) + ". " + nm(p) + " (" + p.code + ")" + (l.c >= 0 ? " · " + nm(p.colors[l.c]) : "") + " × " + l.q; });
    return [t("hello"), ""].concat(lines).concat(["", t("f_name") + ": " + F.name.value.trim(), t("f_phone") + ": " + F.phone.value.trim()])
      .concat(F.area.value.trim() ? [t("f_area") + ": " + F.area.value.trim()] : []).concat(F.note.value.trim() ? [t("f_note") + ": " + F.note.value.trim()] : []).join("\n");
  }
  function renderOrder() {
    const n = order.reduce((s, l) => s + l.q, 0);
    $("[data-count]").textContent = n; $(".order-btn").classList.toggle("has", n > 0);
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
  const drawer = $(".drawer"), scrim = $(".scrim");
  function openOrder(open) {
    drawer.classList.toggle("open", open); drawer.setAttribute("aria-hidden", String(!open)); scrim.hidden = !open; document.body.classList.toggle("lock", open);
    if (open) setTimeout(() => $(".x", drawer).focus(), 50);
  }
  $("[data-open-order]").addEventListener("click", () => openOrder(true));
  $$("[data-close-order]").forEach((b) => b.addEventListener("click", () => openOrder(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") openOrder(false); });

  /* ---------- Small things ---------- */
  let tt;
  function toast(msg) { const el = $(".toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 1800); }
  document.addEventListener("click", (e) => { const c = e.target.closest("[data-copy]"); if (c) { try { navigator.clipboard.writeText(c.dataset.copy).then(() => toast(t("copied")), () => {}); } catch (err) {} } });
  let io;
  function observe() {
    if (!("IntersectionObserver" in window)) { $$(".reveal").forEach((x) => x.classList.add("in")); return; }
    io = io || new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -6% 0px" });
    $$(".reveal:not(.in)").forEach((x) => io.observe(x));
  }
  const top = $(".top");
  const fab = $(".fab");
  const onScroll = () => { top.classList.toggle("solid", scrollY > 30); fab.classList.toggle("show", scrollY > 650 || $('[data-view="home"]').hidden); };
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Router ---------- */
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)) || "home";
    let view = "home";
    if (h === "shop" || h.startsWith("shop-")) { view = "shop"; shopCat = h.startsWith("shop-") ? h.slice(5) : ""; renderShop(); }
    else if (h.startsWith("p-") && byId[h.slice(2)]) { view = "product"; renderProduct(byId[h.slice(2)]); }
    else if (h === "offers" || h === "visit") view = h;
    else if (h === "offers-home") view = "home";
    $$(".view").forEach((v) => (v.hidden = v.dataset.view !== view));
    $$("[data-nav]").forEach((a) => a.setAttribute("aria-current", a.dataset.nav === (view === "product" ? "shop" : view) ? "page" : "false"));
    top.classList.toggle("over-hero", view === "home");
    document.title = view === "home" ? "Gallery Mohamad Al Zarif" : (view === "product" ? nm(byId[h.slice(2)]) : $('[data-nav="' + view + '"]') ? $('[data-nav="' + view + '"]').textContent : "") + " · Al Zarif";
    if (scrim.hidden === false) openOrder(false);
    window.scrollTo(0, 0);
    observe(); onScroll();
  }
  addEventListener("hashchange", route);

  /* ---------- Intro ---------- */
  const intro = $(".intro");
  if (document.documentElement.classList.contains("show-intro")) {
    const done = () => { document.documentElement.classList.remove("show-intro"); try { sessionStorage.setItem("mz-intro", "1"); } catch (e) {} };
    intro.addEventListener("click", () => { intro.classList.add("open"); setTimeout(done, 700); });
    setTimeout(() => intro.classList.add("open"), 2000);
    setTimeout(done, 2900);
  }

  applyLang(); renderAll(); route();
}
