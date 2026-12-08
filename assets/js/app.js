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
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const img = (id, small) => "assets/products/" + (/\.(webp|jpe?g)$/i.test(id) ? (small ? id.replace(/(\.[a-z]+)$/i, "-s$1") : id) : id + (small ? "-s" : "") + ".webp");
  const wa = (text) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);

  /* ---------- Language ---------- */
  const T = {
    ann_order: ["اطلب على واتساب", "Order on WhatsApp"], ann_visit: ["زورونا: مفرق درب السيم، طريق مغدوشة العام", "Visit us: Darb El Sim junction, Maghdouche main road"],
    nav_home: ["الرئيسية", "Home"], nav_visit: ["زورونا", "Visit us"], all: ["كل المفروشات", "All furniture"],
    search_ph: ["فتّش عن قطعة أو كود…", "Search a piece or code…"], order_title: ["طلبي", "My order"],
    s1_k: ["من داخل المعرض", "Inside the gallery"], s1_t: ["صالونات بتحكي فخامة", "Salons that speak luxury"],
    s2_k: ["غرف النوم", "Bedrooms"], s2_t: ["نومة مرتاحة بأحلى تصميم", "Rest easy, in style"],
    s3_k: ["السفرة", "Dining"], s3_t: ["طاولة تجمع العيلة", "A table for the whole family"],
    shop_now: ["تسوّق الآن", "Shop now"], by_cat: ["تسوّق حسب القسم", "Shop by category"], popular: ["الأكثر طلبًا", "Most wanted"],
    see_all: ["شوف الكل", "View all"], new_in: ["وصل حديثًا", "New in"], promo1_t: ["غرف النوم", "Bedrooms"], promo2_t: ["طاولات السفرة", "Dining tables"], promo_cta: ["اكتشف المجموعة", "Discover the collection"],
    visit_title: ["زورونا بالمعرض", "Visit our showroom"], visit_text: ["كل القطع معروضة بالمعرض. تعا شوفها وجرّبها، وفريقنا بيساعدك تختار.", "Every piece is on our showroom floor. Come see it, try it, and our team will help you choose."],
    lbl_address: ["العنوان", "Address"], lbl_phone: ["واتساب واتصال", "WhatsApp & calls"], lbl_follow: ["تابعنا", "Follow us"],
    address: ["مفرق درب السيم، طريق مغدوشة العام، قرب محطة توتال", "Darb El Sim junction, Maghdouche main road, near the Total station"],
    directions: ["الاتجاهات", "Get directions"], chat_wa: ["راسلنا على واتساب", "Chat on WhatsApp"], whatsapp: ["واتساب", "WhatsApp"], call: ["اتصال", "Call"],
    u1_t: ["اطلب على واتساب", "Order on WhatsApp"], u1_d: ["جمّع قائمتك وابعتها برسالة وحدة", "Build your list and send it in one message"],
    u2_t: ["زور المعرض", "Visit the showroom"], u2_d: ["شوف القطع على الطبيعة قبل ما تقرر", "See the pieces for real before you decide"],
    u3_t: ["لكل البيت", "For every room"], u3_d: ["نوم، قعدة، سفرة وتخزين بمكان واحد", "Bedrooms, seating, dining and storage in one place"],
    categories: ["الأقسام", "Categories"], results: ["قطعة", "pieces"], no_results: ["ما لقينا شي. جرّب كلمة تانية أو اسألنا على واتساب.", "Nothing found. Try another word, or ask us on WhatsApp."],
    related: ["قد يعجبك أيضًا", "You may also like"], code: ["الكود", "Code"], category: ["القسم", "Category"], colour: ["اللون", "Colour"], qty: ["الكمية", "Quantity"],
    add: ["زيد على طلبي", "Add to my order"], added: ["انضافت على طلبك", "Added to your order"], ask_price: ["اسأل عن السعر", "Ask for the price"],
    how_t: ["كيف بتطلب؟", "How to order"], how_d: ["زيد القطعة على طلبك، اكتب اسمك ورقمك، وابعت القائمة على واتساب. منرد عليك بالسعر والتفاصيل.", "Add the piece to your order, enter your name and number, and send the list on WhatsApp. We reply with the price and details."],
    visit_d: ["القطعة معروضة بالمعرض: مفرق درب السيم، طريق مغدوشة العام.", "This piece is on display at the showroom: Darb El Sim junction, Maghdouche main road."],
    empty: ["قائمة طلبك فاضية. تصفّح المعرض وزيد القطع اللي عجبتك.", "Your order list is empty. Browse and add the pieces you like."],
    f_name: ["الاسم", "Name"], f_phone: ["رقم الهاتف", "Phone number"], f_area: ["المنطقة", "Area"], f_area_ph: ["صيدا، مغدوشة…", "Saida, Maghdouche…"], f_note: ["ملاحظة", "Note"], f_note_ph: ["لون، مقاس، أي سؤال…", "Colour, size, any question…"],
    send_order: ["ابعت الطلب على واتساب", "Send order on WhatsApp"], need_name: ["اكتب اسمك ورقمك لنرد عليك.", "Add your name and number so we can reply."], sent: ["انفتح واتساب والطلب جاهز. اضغط إرسال هناك.", "WhatsApp opened with your order. Press send there."],
    remove: ["شيل", "Remove"], f_about: ["غاليري محمد الظريف للمفروشات. غرف نوم، صالونات، سفرة وتخزين لكل البيت.", "Gallery Mohamad Al Zarif. Bedrooms, salons, dining and storage for every room."],
    f_help: ["مساعدة", "Help"], f_contact: ["تواصل معنا", "Contact"], demo_note: ["صور المنتجات للعرض التجريبي فقط", "Product photos are placeholders for this demo"],
    nav_offers: ["عروض الأسبوع", "Weekly offers"], offers_t: ["عروض الأسبوع", "Weekly offers"], offers_lead: ["عروض خاصة لفترة محدودة. لحق حالك قبل ما تخلص الكمية.", "Special prices for a limited time. Grab them before they're gone."],
    offers_empty_t: ["ما في عروض هالأسبوع بعد", "No offers this week yet"], offers_empty_d: ["العروض الجديدة بتنزل هون كل أسبوع. تابعنا على إنستغرام لتعرف أول بأول.", "New offers land here every week. Follow us on Instagram to hear first."],
    follow_ig: ["تابعنا على إنستغرام", "Follow us on Instagram"], all_offers: ["كل العروض", "All offers"], order_offer: ["اطلب العرض على واتساب", "Order this offer on WhatsApp"], view_piece: ["شوف القطعة", "View the piece"],
    offer_hello: ["مرحبا، حابب اطلب هالعرض:", "Hello, I'd like this offer:"], offer_tag: ["عرض", "Offer"], price: ["السعر", "Price"],
    hello: ["مرحبا، حابب أطلب من غاليري محمد الظريف:", "Hello, I'd like to order from Gallery Mohamad Al Zarif:"], ask_hello: ["مرحبا، قديش سعر هالقطعة؟", "Hello, what's the price of this piece?"], hi: ["مرحبا، عندي سؤال عن المفروشات.", "Hello, I have a question about your furniture."]
  };
  let lang = document.documentElement.lang === "en" ? "en" : "ar";
  const t = (k) => (T[k] ? T[k][lang === "ar" ? 0 : 1] : k);
  const nm = (o) => (lang === "ar" ? o.ar : o.en);
  const catName = (id) => nm(CATS.find((c) => c.id === id) || { ar: "", en: "" });
  function applyLang() {
    const h = document.documentElement; h.lang = lang; h.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-t]").forEach((e) => (e.textContent = t(e.dataset.t)));
    $$("[data-t-ph]").forEach((e) => (e.placeholder = t(e.dataset.tPh)));
    $("[data-lang]").textContent = lang === "ar" ? "EN" : "عربي";
    $$("[data-wa]").forEach((a) => (a.href = wa(t("hi"))));
    $$("[data-maps]").forEach((a) => (a.href = MAPS));
    $("[data-year]").textContent = new Date().getFullYear();
  }
  $("[data-lang]").addEventListener("click", () => { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("mz-lang", lang); } catch (e) {} applyLang(); renderAll(); route(); });

  /* ---------- Cards ---------- */
  const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  function card(p) {
    const second = p.imgs[1] ? '<img class="alt" src="' + img(p.imgs[1], true) + '" alt="" loading="lazy">' : "";
    return '<article class="card"><a class="c-img' + (p.cover ? " cover" : "") + '" href="#p-' + p.id + '"><img src="' + img(p.imgs[0], true) + '" alt="' + esc(nm(p)) + '" loading="lazy">' + second + "</a>" +
      '<button class="c-add" type="button" data-add="' + p.id + '" aria-label="' + esc(t("add")) + '">' + plus + "</button>" +
      '<a class="c-body" href="#p-' + p.id + '"><span class="c-cat">' + esc(catName(p.cat)) + '</span><span class="c-name">' + esc(nm(p)) + '</span><span class="c-code" dir="ltr">' + esc(p.code) + "</span></a>" +
      (p.price ? '<span class="c-price" dir="ltr">' + esc(p.price) + "</span>" : '<a class="c-ask" target="_blank" rel="noopener" href="' + wa(t("ask_hello") + "\n" + nm(p) + " · " + p.code) + '">' + esc(t("ask_price")) + "</a>") + "</article>";
  }
  function offerCard(o) {
    const p = o.pid && byId[o.pid];
    const pic = o.img ? img(o.img) : p ? img(p.imgs[0]) : "";
    const text = t("offer_hello") + "\n" + nm(o) + (o.price ? " · " + o.price : "") + (p ? "\n" + nm(p) + " · " + p.code : "");
    return '<article class="offer"><div class="o-img">' + (pic ? '<img src="' + pic + '" alt="" loading="lazy">' : "") + '<span class="o-tag">' + esc(t("offer_tag")) + "</span>" +
      (o.price ? '<span class="o-price" dir="ltr">' + (o.was ? "<s>" + esc(o.was) + "</s>" : "") + esc(o.price) + "</span>" : "") + "</div>" +
      '<div class="o-body"><h3>' + esc(nm(o)) + "</h3>" + ((lang === "ar" ? o.dar : o.den) ? "<p>" + esc(lang === "ar" ? o.dar : o.den) + "</p>" : "") +
      '<div class="o-acts"><a class="btn black" target="_blank" rel="noopener" href="' + wa(text) + '">' + esc(t("order_offer")) + "</a>" + (p ? '<a class="see-all" href="#p-' + p.id + '">' + esc(t("view_piece")) + "</a>" : "") + "</div></div></article>";
  }
  function renderAll() {
    const first = (c) => PRODUCTS.find((x) => x.cat === c.id);
    const count = (c) => PRODUCTS.filter((x) => x.cat === c.id).length;
    $("[data-catnav]").innerHTML = '<a href="#shop" data-c="">' + esc(t("all")) + "</a>" + '<a href="#offers" data-c="offers" class="nav-offers">' + esc(t("nav_offers")) + "</a>" + CATS.map((c) => '<a href="#shop-' + c.id + '" data-c="' + c.id + '">' + esc(nm(c)) + "</a>").join("") + '<a href="#visit" data-c="visit">' + esc(t("nav_visit")) + "</a>";
    $("[data-menu-list]").innerHTML = '<li><a href="#home">' + esc(t("nav_home")) + '</a></li><li><a href="#shop">' + esc(t("all")) + "</a></li><li><a href=\"#offers\">" + esc(t("nav_offers")) + "</a></li>" + CATS.map((c) => '<li><a href="#shop-' + c.id + '">' + esc(nm(c)) + "</a></li>").join("") + '<li><a href="#visit">' + esc(t("nav_visit")) + "</a></li>";
    $("[data-cats]").innerHTML = CATS.map((c) => '<a class="cat" href="#shop-' + c.id + '"><span class="cat-img"><img src="' + img(first(c).imgs[0], true) + '" alt="" loading="lazy"></span><b>' + esc(nm(c)) + "</b><small>" + count(c) + " " + esc(t("results")) + "</small></a>").join("");
    $("[data-side]").innerHTML = '<li><a href="#shop" data-c="">' + esc(t("all")) + "<span>" + PRODUCTS.length + "</span></a></li>" + CATS.map((c) => '<li><a href="#shop-' + c.id + '" data-c="' + c.id + '">' + esc(nm(c)) + "<span>" + count(c) + "</span></a></li>").join("");
    $("[data-foot-cats]").innerHTML = CATS.map((c) => '<li><a href="#shop-' + c.id + '">' + esc(nm(c)) + "</a></li>").join("");
    const pop = [["sofas", 0], ["bedrooms", 1], ["dining", 2], ["tv", 0], ["tables", 3], ["consoles", 1], ["storage", 0], ["sofas", 5], ["bedrooms", 4], ["dining", 5]];
    const feat = PRODUCTS.filter((p) => p.feat);
    $("[data-popular]").innerHTML = (feat.length ? feat : pop.map(([c, i]) => PRODUCTS.filter((p) => p.cat === c)[i]).filter(Boolean)).map(card).join("");
    const fresh = [["bedrooms", 6], ["sofas", 9], ["dining", 6], ["consoles", 6], ["tables", 6], ["storage", 6], ["tv", 4], ["sofas", 11]];
    const isNew = PRODUCTS.filter((p) => p.fresh);
    $("[data-featured]").innerHTML = (isNew.length ? isNew.slice(0, 8) : fresh.map(([c, i]) => PRODUCTS.filter((p) => p.cat === c)[i]).filter(Boolean)).map(card).join("");
    const offerHtml = OFFERS.length ? OFFERS.map(offerCard).join("") : '<div class="offers-empty"><span class="oe-ico" aria-hidden="true">%</span><div><b>' + esc(t("offers_empty_t")) + "</b><p>" + esc(t("offers_empty_d")) + '</p></div><a class="btn outline" href="https://instagram.com/gallery_mohd_alzarif" target="_blank" rel="noopener">' + esc(t("follow_ig")) + "</a></div>";
    $$("[data-offers]").forEach((box) => { box.innerHTML = offerHtml; box.classList.toggle("is-empty", !OFFERS.length); });
    renderOrder();
  }

  /* ---------- Hero slider ---------- */
  const slides = $$(".slide"); let si = 0, timer;
  $("[data-dots]").innerHTML = slides.map((_, i) => '<button type="button" aria-label="' + (i + 1) + '" data-dot="' + i + '"></button>').join("");
  function show(i) {
    si = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("on", k === si));
    $$("[data-dot]").forEach((d, k) => d.setAttribute("aria-current", String(k === si)));
    clearInterval(timer); timer = setInterval(() => show(si + 1), 6500);
  }
  $("[data-slider]").addEventListener("click", (e) => {
    const d = e.target.closest("[data-dot]"), s = e.target.closest("[data-s]");
    if (d) show(+d.dataset.dot);
    if (s) show(si + (+s.dataset.s));
  });
  show(0);

  /* ---------- Rail ---------- */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-rail]"); if (!b) return;
    const box = $("[data-rail-box]"), step = box.clientWidth * 0.8 * (+b.dataset.rail);
    box.scrollBy({ left: step, behavior: "smooth" });
  });

  /* ---------- Shop ---------- */
  let shopCat = "", query = "";
  function renderShop() {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => (!shopCat || p.cat === shopCat) && (!q || (p.ar + " " + p.en + " " + p.code).toLowerCase().includes(q)));
    const title = shopCat ? catName(shopCat) : t("all");
    $("[data-shop-title]").textContent = title; $("[data-shop-h]").textContent = q ? "“" + query.trim() + "”" : title;
    $$("[data-side] a").forEach((a) => a.setAttribute("aria-current", String(!q && a.dataset.c === shopCat)));
    $("[data-result-count]").textContent = list.length + " " + t("results");
    $("[data-grid]").innerHTML = list.length ? list.map(card).join("") : '<p class="none">' + esc(t("no_results")) + "</p>";
  }
  const top = $("[data-search-top]");
  top.addEventListener("input", () => { query = top.value; shopCat = ""; if (!location.hash.startsWith("#shop")) location.hash = "shop"; else renderShop(); });

  /* ---------- Product page ---------- */
  function renderProduct(p) {
    let shot = 0, colour = p.colors.length ? 0 : -1, qty = 1;
    $("[data-pcrumbs]").innerHTML = '<a href="#home">' + esc(t("nav_home")) + '</a><span>/</span><a href="#shop-' + p.cat + '">' + esc(catName(p.cat)) + "</a><span>/</span><span>" + esc(nm(p)) + "</span>";
    const box = $("[data-pdp]");
    const draw = () => {
      box.innerHTML =
        '<div class="pdp-media">' + (p.imgs.length > 1 ? '<div class="thumbs' + (p.cover ? " cover" : "") + '">' + p.imgs.map((m, i) => '<button type="button" data-shot="' + i + '" aria-pressed="' + (i === shot) + '"><img src="' + img(m, true) + '" alt=""></button>').join("") + "</div>" : "") +
        '<div class="main-shot' + (p.cover ? " cover" : "") + '"><img src="' + img(p.imgs[shot]) + '" alt="' + esc(nm(p)) + '"></div></div>' +
        '<div class="pdp-info"><p class="p-cat">' + esc(catName(p.cat)) + '</p><h1 class="p-name">' + esc(nm(p)) + '</h1><p class="p-code" dir="ltr">' + esc(t("code")) + " " + esc(p.code) + "</p>" +
        ((lang === "ar" ? p.dar : p.den) ? '<p class="p-desc">' + esc(lang === "ar" ? p.dar : p.den) + "</p>" : "") +
        '<p class="p-price"' + (p.price ? ' dir="ltr"' : "") + ">" + esc(p.price || t("ask_price")) + "</p>" +
        (p.colors.length ? '<p class="lbl">' + esc(t("colour")) + ": <b>" + esc(nm(p.colors[colour])) + '</b></p><div class="swatches">' + p.colors.map((c, i) => '<button type="button" class="sw" data-col="' + i + '" aria-pressed="' + (i === colour) + '">' + esc(nm(c)) + "</button>").join("") + "</div>" : "") +
        '<p class="lbl">' + esc(t("qty")) + '</p><div class="buy"><div class="stepper"><button type="button" data-q="-1" aria-label="-">−</button><span>' + qty + '</span><button type="button" data-q="1" aria-label="+">+</button></div><button class="btn black grow" type="button" data-add-pdp>' + esc(t("add")) + "</button></div>" +
        '<a class="btn outline wide" target="_blank" rel="noopener" href="' + wa(t("ask_hello") + "\n" + nm(p) + " · " + p.code + (colour >= 0 ? " · " + nm(p.colors[colour]) : "")) + '">' + esc(t("ask_price")) + "</a>" +
        '<details open><summary>' + esc(t("how_t")) + "</summary><p>" + esc(t("how_d")) + "</p></details>" +
        "<details><summary>" + esc(t("visit_title")) + "</summary><p>" + esc(t("visit_d")) + "</p></details>" +
        '<details><summary>' + esc(t("code")) + " & " + esc(t("category")) + '</summary><p><span dir="ltr">' + esc(p.code) + "</span> · " + esc(catName(p.cat)) + "</p></details></div>";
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
    const lines = order.map((l, i) => { const p = byId[l.id]; return (i + 1) + ". " + nm(p) + " (" + p.code + ")" + (l.c >= 0 ? " · " + nm(p.colors[l.c]) : "") + " × " + l.q; });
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

  /* ---------- Router ---------- */
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)) || "home";
    let view = "home";
    if (h === "shop" || h.startsWith("shop-")) { view = "shop"; const c = h.startsWith("shop-") ? h.slice(5) : ""; if (c) { query = ""; top.value = ""; } shopCat = c; renderShop(); }
    else if (h.startsWith("p-") && byId[h.slice(2)]) { view = "product"; renderProduct(byId[h.slice(2)]); }
    else if (h === "visit" || h === "offers") view = h;
    $$(".view").forEach((v) => (v.hidden = v.dataset.view !== view));
    const cur = view === "shop" ? shopCat : view === "product" ? byId[h.slice(2)].cat : view === "visit" || view === "offers" ? view : null;
    $$("[data-catnav] a").forEach((a) => a.setAttribute("aria-current", String(cur !== null && a.dataset.c === cur)));
    document.title = (view === "product" ? nm(byId[h.slice(2)]) + " · " : view === "shop" ? (shopCat ? catName(shopCat) : t("all")) + " · " : view === "offers" ? t("offers_t") + " · " : "") + "Gallery Mohamad Al Zarif";
    if (!(view === "shop" && query)) window.scrollTo(0, 0);
  }
  addEventListener("hashchange", route);

  applyLang(); renderAll(); route();
}
