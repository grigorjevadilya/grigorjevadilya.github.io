/* ==========================================================================
   Переделкино · интерактивный прототип
   Данные, сценарии, корзина, оформление заказа, чат
   ========================================================================== */

(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var shop = $("#shop");
  var scroller = $("#shopScroll");
  var toastEl = $("#toast");
  var modal = $("#modal");
  var modalCard = $("#modalCard");
  var processing = $("#processing");

  var state = {
    lang: "ru",
    screen: "home",
    category: "all",
    price: "all",
    sort: "popular",
    promo: false,
    method: "online",
    scenario: "ok",
    cart: { sofa: 1, kitchen: 1, table: 1 },
    draft: null,
    order: null,
    refunded: false,
    gatewayFailures: 0,
    chatSeeded: false,
    pendingRefund: false,
    smsTimer: null,
    smsSeconds: 0,
    toasts: null,
    procTimers: []
  };

  var PRODUCTS = [
    { id: "sofa", cat: "furniture", art: "790614956", ru: "Диван ECLECTIC - 1", en: "Sofa ECLECTIC - 1", price: 17000, icon: "i-sofa", tone: "sand" },
    { id: "bed", cat: "furniture", art: "542128037", ru: "Кровать loft -3", en: "Bed loft -3", price: 45600, icon: "i-bed", tone: "sage" },
    { id: "kitchen", cat: "furniture", art: "858748466", ru: "Кухонный гарнитур PROFI - medium", en: "Kitchen set PROFI - medium", price: 65000, icon: "i-kitchen", tone: "clay" },
    { id: "table", cat: "furniture", art: "333719653", ru: "Журнальный столик LOFT-005", en: "Coffee table LOFT-005", price: 18300, icon: "i-table", tone: "stone" },
    { id: "hanger", cat: "furniture", art: "814662077", ru: "Вешалка SCANDINAVIAN-1", en: "Hanger SCANDINAVIAN-1", price: 4000, icon: "i-hanger", tone: "wheat" },
    { id: "chair", cat: "furniture", art: "369790334", ru: "Стул LOFT-2", en: "Chair LOFT-2", price: 7000, icon: "i-chair", tone: "sage" },
    { id: "wardrobe", cat: "furniture", art: "1900790385", ru: "Шкаф «Авдотья»", en: "Wardrobe Avdotya", price: 293048, icon: "i-wardrobe", tone: "sand" },

    { id: "vase", cat: "decor", art: "221045781", ru: "Ваза Ceramica", en: "Vase Ceramica", price: 3400, icon: "i-vase", tone: "clay" },
    { id: "mirror", cat: "decor", art: "221045829", ru: "Зеркало Riva", en: "Mirror Riva", price: 8900, icon: "i-window", tone: "stone" },
    { id: "hook", cat: "decor", art: "221045903", ru: "Крючок Loft", en: "Hook Loft", price: 490, icon: "i-hanger", tone: "sage" },

    { id: "mixer", cat: "plumbing", art: "331207894", ru: "Смеситель Loft", en: "Mixer Loft", price: 9800, icon: "i-faucet", tone: "stone" },
    { id: "toilet", cat: "plumbing", art: "331208115", ru: "Унитаз Compact", en: "Toilet Compact", price: 14500, icon: "i-faucet", tone: "sage" },

    { id: "window", cat: "doors", art: "442019337", ru: "Окно Rehau Delight", en: "Window Rehau Delight", price: 32000, icon: "i-window", tone: "stone" },
    { id: "door", cat: "doors", art: "442019482", ru: "Дверь Nord Classic", en: "Door Nord Classic", price: 27500, icon: "i-window", tone: "wheat" },

    { id: "tile", cat: "building", art: "553104226", ru: "Плитка Marmo 60×60", en: "Tile Marmo 60×60", price: 1890, icon: "i-brick", tone: "stone" },
    { id: "paint", cat: "building", art: "553104318", ru: "Краска Matilda 2,5 л", en: "Paint Matilda 2.5 L", price: 4200, icon: "i-brick", tone: "clay" }
  ];

  var POPULAR = ["sofa", "kitchen", "table", "wardrobe"];

  var CATS = {
    all: { ru: "Каталог", en: "Catalog", subRu: "Все товары: мебель, декор, сантехника и материалы", subEn: "All products: furniture, decor, plumbing and materials" },
    furniture: { ru: "Мебель", en: "Furniture", subRu: "Диваны, кровати, кухни и предметы хранения", subEn: "Sofas, beds, kitchens and storage" },
    decor: { ru: "Декор", en: "Decor", subRu: "Вазы, зеркала и детали интерьера", subEn: "Vases, mirrors and interior details" },
    plumbing: { ru: "Сантехника", en: "Plumbing", subRu: "Смесители, унитазы и инженерная сантехника", subEn: "Mixers, toilets and plumbing" },
    doors: { ru: "Окна и двери", en: "Windows & doors", subRu: "Окна, двери и фурнитура", subEn: "Windows, doors and fittings" },
    building: { ru: "Стройматериалы", en: "Building materials", subRu: "Плитка, краска и отделочные материалы", subEn: "Tiles, paint and finishing materials" },
    sale: { ru: "Распродажа", en: "Sale", subRu: "Скидка 20% по промокоду FIRST на первый заказ", subEn: "20% off with promo code FIRST on your first order" }
  };

  var ADDRESSES = [
    "г. Москва, ул. Ленина, 12",
    "г. Москва, Кутузовский проспект, 45",
    "г. Москва, ул. Тверская, 8",
    "г. Химки, ул. Мира, 8",
    "г. Санкт-Петербург, Невский проспект, 24"
  ];

  var RU_TEXT = {};
  $$("[data-i18n]").forEach(function (el) { RU_TEXT[el.getAttribute("data-i18n")] = el.innerHTML; });

  var RU_PH = {};
  $$("[data-i18n-ph]").forEach(function (el) { RU_PH[el.getAttribute("data-i18n-ph")] = el.getAttribute("placeholder"); });

  var EN = {
    "shop.tagline": "Home improvement online store",
    "shop.lang": "Site language",
    "nav.contacts": "Contacts",
    "nav.cart": "Cart",
    "nav.home": "Home",
    "hero.eyebrow": "First order",
    "hero.title": "20% off",
    "hero.title2": "your first order",
    "hero.text": "The promo code works across the catalog: furniture, plumbing, decor and building materials. Delivery is free from 1000 ₽.",
    "hero.promo": "Promo code",
    "hero.copy": "Copy",
    "hero.visual": "first order",
    "sale.title": "Sale",
    "sale.text": "On sale today: toilets, heated towel rails, mixers",
    "sale.cta": "Browse the catalog",
    "cats.title": "Categories",
    "cats.sub": "Everything for home and renovation",
    "cats.all": "Full catalog",
    "cat.all": "All",
    "cat.decor": "Decor",
    "cat.decor.count": "Vases, mirrors, textiles",
    "cat.furniture": "Furniture",
    "cat.furniture.count": "Sofas, beds, kitchens",
    "cat.plumbing": "Plumbing",
    "cat.plumbing.count": "Mixers, toilets",
    "cat.doors": "Windows & doors",
    "cat.doors.count": "Windows, doors, fittings",
    "cat.building": "Building materials",
    "cat.building.count": "Tiles, paint, insulation",
    "cat.sale": "Sale",
    "cat.sale.count": "Up to 40% off",
    "pop.title": "Popular",
    "pop.sub": "Products customers choose most often",
    "pop.all": "See all",
    "chat.status": "chatbot",
    "chat.name": "Maria",
    "chat.title": "Maria · chatbot",
    "chat.role": "replies instantly",
    "chat.quick.status": "Order status",
    "chat.quick.delivery": "Delivery",
    "chat.quick.refund": "Refund",
    "chat.quick.operator": "Operator",
    "chat.placeholder": "Type your question",
    "catalog.reset": "Reset filters",
    "filters.cat": "Section",
    "filters.price": "Price",
    "price.all": "Any",
    "price.low": "under 20 000 ₽",
    "price.mid": "20 000–70 000 ₽",
    "price.high": "from 70 000 ₽",
    "sort.label": "Sort",
    "sort.popular": "Most popular",
    "sort.cheap": "Cheapest first",
    "sort.expensive": "Most expensive first",
    "empty.catalog.title": "Nothing found",
    "empty.catalog.text": "Try another section or price range.",
    "empty.catalog.cta": "Reset filters",
    "step.cart": "Cart",
    "step.pay": "Payment and delivery",
    "step.done": "Confirmation",
    "cart.clear": "Remove all",
    "cart.back": "Back to catalog",
    "cart.summary": "Your order",
    "cart.goods": "Products",
    "cart.discount": "FIRST discount",
    "cart.delivery": "Delivery",
    "cart.apply": "Apply",
    "cart.promoOn": "Promo code FIRST · −20%",
    "cart.total": "Total",
    "cart.checkout": "Go to payment",
    "empty.cart.title": "Your cart is empty",
    "empty.cart.text": "Pick products in the catalog — delivery is free from 1000 ₽.",
    "empty.cart.cta": "Go to catalog",
    "pay.title": "Payment method",
    "pay.sub": "Choose how you want to pay",
    "pay.online": "Online card payment or SBP",
    "pay.online.sub": "Secure payment gateway, confirmation right after stock reservation",
    "pay.online.badge": "Best",
    "pay.cash": "Cash on delivery",
    "pay.cash.sub": "Pay the courier after checking your order",
    "pay.continue": "Continue to details",
    "pay.secure": "Your data is protected. Payment is processed by the bank.",
    "common.back": "Back",
    "details.title": "Recipient details",
    "details.sub": "Where and to whom we deliver",
    "details.fio": "Recipient name <em>*</em>",
    "details.phone": "Contact phone <em>*</em>",
    "details.phone.hint": "We will send an SMS code to this number",
    "details.email": "Email",
    "details.email.hint": "We will send the receipt and tracking number",
    "details.address": "Delivery address <em>*</em>",
    "details.address.hint": "Start typing a city — we will suggest the address",
    "details.flat": "Apartment or office",
    "details.comment": "Courier note",
    "details.agree": "I agree to personal data processing and to receive an SMS with a confirmation code. <a href=\"#\" tabindex=\"-1\">Terms</a>",
    "details.submit": "Place the order",
    "details.call": "After checkout we will call you to agree on the delivery date and time. Usually it takes up to 15 minutes.",
    "sms.title": "Confirm your number",
    "sms.text": "A 4-digit code was sent to",
    "sms.demo": "SMS code",
    "sms.confirm": "Confirm the order",
    "sms.change": "Edit details",
    "success.title": "Order placed",
    "success.number": "Order number",
    "success.track": "Order tracking",
    "track.created": "Order created",
    "track.paid": "Payment confirmed",
    "track.reserved": "Item reserved",
    "track.reserved.sub": "Stock reservation completed automatically",
    "track.assembly": "Picking and packing",
    "track.assembly.sub": "We are assembling your order",
    "track.today": "today",
    "track.delivery": "Delivery",
    "track.delivery.sub": "The courier will call to agree on the time",
    "track.received": "Order received",
    "track.received.sub": "Check the items and sign the delivery note",
    "success.trackNo": "Tracking number",
    "success.copyTrack": "Copy",
    "success.info": "Order details",
    "success.recipient": "Recipient",
    "success.phone": "Phone",
    "success.address": "Address",
    "success.payment": "Payment",
    "success.total": "Order total",
    "success.deliveryLabel": "Delivery",
    "success.ask": "Ask Maria",
    "success.more": "Back to catalog",
    "success.support": "Support",
    "success.supportText": "Maria answers order status questions around the clock. Refunds take a couple of minutes in chat.",
    "success.refund": "Request a refund",
    "success.call": "Call support"
  };

  function L(ru, en) {
    return state.lang === "en" ? en : ru;
  }

  function fmt(value) {
    return Math.round(value).toLocaleString("ru-RU").replace(/\u00A0/g, " ") + " ₽";
  }

  function plural(n, forms) {
    var m10 = n % 10;
    var m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return forms[0];
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
    return forms[2];
  }

  function product(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function pName(p) {
    return state.lang === "en" ? p.en : p.ru;
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function cartEntries() {
    return Object.keys(state.cart).filter(function (id) {
      return state.cart[id] > 0 && product(id);
    }).map(function (id) {
      return { p: product(id), qty: state.cart[id] };
    });
  }

  function totals() {
    var goods = cartEntries().reduce(function (sum, it) { return sum + it.p.price * it.qty; }, 0);
    var discount = state.promo ? Math.round(goods * 0.2) : 0;
    var net = goods - discount;
    var delivery = net >= 1000 ? 0 : 490;
    return {
      goods: goods,
      discount: discount,
      net: net,
      delivery: delivery,
      total: net + delivery,
      count: cartEntries().reduce(function (sum, it) { return sum + it.qty; }, 0)
    };
  }

  function deliveryLabel(t) {
    if (!t.delivery) return L("Бесплатно", "Free");
    return fmt(t.delivery);
  }

  function deliveryNote(t) {
    if (!t.goods) return L("Доставка рассчитывается автоматически при оформлении.", "Delivery is calculated automatically at checkout.");
    if (!t.delivery) return L("Доставка бесплатна: заказ от 1000 ₽ включительно.", "Delivery is free: orders from 1000 ₽.");
    var diff = 1000 - t.net;
    return L(
      "До бесплатной доставки не хватает " + fmt(diff) + ".",
      "Add " + fmt(diff) + " more to get free delivery."
    );
  }

  function optionCount(n) {
    if (state.lang === "en") return n + " " + (n === 1 ? "item" : "items");
    return n + " " + plural(n, ["товар", "товара", "товаров"]);
  }

  /* ---------- Карточка товара ---------- */

  function productCard(p) {
    return '<article class="product">' +
      '<div class="product__art product__art--' + p.tone + '">' +
        '<svg class="icon" aria-hidden="true"><use href="#' + p.icon + '"></use></svg>' +
      '</div>' +
      '<div class="product__body">' +
        '<span class="product__art-no">' + L("Арт.", "Art.") + " " + p.art + '</span>' +
        '<h3 class="product__name">' + esc(pName(p)) + '</h3>' +
        '<div class="product__foot">' +
          '<span class="product__price">' + fmt(p.price) + '</span>' +
          '<button class="product__add" type="button" data-add="' + p.id + '">' + L("В корзину", "Add to cart") + '</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderHome() {
    var grid = $("#homeProducts");
    if (!grid) return;
    grid.innerHTML = POPULAR.map(function (id) { return productCard(product(id)); }).join("");
  }

  function catalogList() {
    var list = PRODUCTS.filter(function (p) {
      if (state.category === "all") return true;
      if (state.category === "sale") return ["toilet", "mixer", "vase", "hook"].indexOf(p.id) !== -1;
      return p.cat === state.category;
    });

    if (state.price === "low") list = list.filter(function (p) { return p.price < 20000; });
    if (state.price === "mid") list = list.filter(function (p) { return p.price >= 20000 && p.price <= 70000; });
    if (state.price === "high") list = list.filter(function (p) { return p.price > 70000; });

    if (state.sort === "cheap") list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "expensive") list.sort(function (a, b) { return b.price - a.price; });

    return list;
  }

  function renderCatalog() {
    var grid = $("#catalogGrid");
    if (!grid) return;
    var list = catalogList();
    var cat = CATS[state.category] || CATS.all;

    $("#catalogTitle").textContent = L(cat.ru, cat.en);
    $("#catalogCrumb").textContent = L(cat.ru, cat.en);
    $("#catalogSub").textContent = L(cat.subRu, cat.subEn);
    $("#catalogCount").textContent = optionCount(list.length);

    grid.innerHTML = list.map(productCard).join("");
    var empty = $("#catalogEmpty");
    if (empty) empty.classList.toggle("is-visible", list.length === 0);

    $$("#catFilters .chip").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-cat") === state.category);
    });
    $$("#priceFilters .chip").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-price") === state.price);
    });
    var sort = $("#sortSelect");
    if (sort) sort.value = state.sort;
  }

  /* ---------- Корзина ---------- */

  function renderCart() {
    var entries = cartEntries();
    var filled = $("#cartFilled");
    var empty = $("#cartEmpty");
    if (!filled || !empty) return;

    filled.hidden = entries.length === 0;
    empty.hidden = entries.length > 0;

    var list = $("#cartItems");
    if (list) {
      list.innerHTML = entries.map(function (it) {
        return '<div class="cart-item" data-row="' + it.p.id + '">' +
          '<div class="cart-item__art product__art--' + it.p.tone + '">' +
            '<svg class="icon" aria-hidden="true"><use href="#' + it.p.icon + '"></use></svg>' +
          '</div>' +
          '<div class="cart-item__body">' +
            '<span class="cart-item__art-no">' + L("Арт.", "Art.") + " " + it.p.art + '</span>' +
            '<div class="cart-item__name">' + esc(pName(it.p)) + '</div>' +
            '<div class="cart-item__controls">' +
              '<div class="qty">' +
                '<button type="button" data-qty="' + it.p.id + '" data-delta="-1" aria-label="' + L("Уменьшить количество", "Decrease quantity") + '">−</button>' +
                '<input type="text" value="' + it.qty + '" readonly aria-label="' + L("Количество", "Quantity") + '" />' +
                '<button type="button" data-qty="' + it.p.id + '" data-delta="1" aria-label="' + L("Увеличить количество", "Increase quantity") + '">+</button>' +
              '</div>' +
              '<button class="cart-item__remove" type="button" data-remove="' + it.p.id + '" aria-label="' + L("Удалить товар", "Remove item") + '">' +
                '<svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-item__price">' + fmt(it.p.price * it.qty) +
            '<small>' + fmt(it.p.price) + " " + L("за шт.", "each") + '</small>' +
          '</div>' +
        '</div>';
      }).join("");
    }

    renderTotals();
  }

  function renderTotals() {
    var t = totals();

    var goods = $("#sumGoods");
    if (goods) goods.textContent = fmt(t.goods);

    var row = $("#discountRow");
    if (row) row.hidden = !state.promo || !t.goods;
    var disc = $("#sumDiscount");
    if (disc) disc.textContent = "−" + fmt(t.discount);

    var delivery = $("#sumDelivery");
    if (delivery) delivery.textContent = deliveryLabel(t);

    var total = $("#sumTotal");
    if (total) total.textContent = fmt(t.total);

    var note = $("#deliveryNote");
    if (note) note.textContent = deliveryNote(t);

    var promoBox = $("#promoBox");
    var promoApplied = $("#promoApplied");
    if (promoBox) promoBox.hidden = state.promo;
    if (promoApplied) promoApplied.hidden = !state.promo;

    var miniTotal = $("#miniTotal");
    if (miniTotal) miniTotal.textContent = fmt(t.total);
    var miniDetails = $("#miniTotalDetails");
    if (miniDetails) miniDetails.textContent = fmt(t.total);

    var mini = $("#miniItems");
    var miniDetailsItems = $("#miniItemsDetails");
    var html = cartEntries().map(function (it) {
      return '<div class="order-mini__item"><span>' + esc(pName(it.p)) + ' × ' + it.qty + '</span><b>' + fmt(it.p.price * it.qty) + '</b></div>';
    }).join("") || '<div class="order-mini__item"><span>' + L("Корзина пуста", "Cart is empty") + '</span><b>—</b></div>';
    if (mini) mini.innerHTML = html;
    if (miniDetailsItems) miniDetailsItems.innerHTML = html;

    var callout = $("#deliveryCalloutText");
    if (callout) {
      callout.innerHTML = t.delivery
        ? L("<b>Доставка " + fmt(t.delivery) + "</b> — заказ меньше 1000 ₽. Добавьте товаров, чтобы доставка стала бесплатной.", "<b>Delivery " + fmt(t.delivery) + "</b> — orders under 1000 ₽. Add more to get free delivery.")
        : L("<b>Доставка бесплатно</b> — заказ от 1000 ₽ включительно. Стоимость доставки уже учтена в итоговой сумме.", "<b>Free delivery</b> — orders from 1000 ₽. The delivery cost is already included in the total.");
    }

    updateBadge(t.count);
  }

  function updateBadge(count) {
    var n = typeof count === "number" ? count : totals().count;
    $$("[data-cart-badge]").forEach(function (b) {
      b.textContent = n;
      b.hidden = n === 0;
    });
  }

  function renderAll() {
    renderHome();
    renderCatalog();
    renderCart();
  }

  /* ---------- Экраны и язык ---------- */

  var SCREENS = ["home", "catalog", "cart", "payment", "details", "sms", "success"];

  var URL_PARTS = {
    home: { ru: "главная", en: "home" },
    catalog: { ru: "каталог", en: "catalog" },
    cart: { ru: "корзина", en: "cart" },
    payment: { ru: "оплата и доставка", en: "payment and delivery" },
    details: { ru: "данные получателя", en: "recipient details" },
    sms: { ru: "подтверждение", en: "confirmation" },
    success: { ru: "заказ оформлен", en: "order placed" }
  };

  function updateBrowserUrl() {
    var el = $("#browserUrl");
    if (!el) return;
    var part = URL_PARTS[state.screen] || URL_PARTS.home;
    var tail = L(part.ru, part.en);
    if (state.screen === "catalog") {
      var cat = CATS[state.category] || CATS.all;
      tail += " / " + L(cat.ru, cat.en).toLowerCase();
    }
    el.innerHTML = "<strong>peredelkino.ru</strong> / " + esc(tail);
  }

  function showScreen(name, silent) {
    if (SCREENS.indexOf(name) < 0) name = "home";
    if (name === "success" && !state.order) ensureDemoOrder();
    state.screen = name;

    $$(".screen").forEach(function (section) {
      section.classList.toggle("is-active", section.getAttribute("data-screen") === name);
    });
    $$(".proto-screens button").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-goto") === name);
    });

    updateBrowserUrl();
    if (name === "cart" || name === "payment" || name === "details" || name === "sms") renderTotals();
    if (scroller) scroller.scrollTop = 0;

    if (!silent) {
      try {
        if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
      } catch (err) { /* локальный файл */ }
    }
    if (name === "sms") {
      var smsLabel = $("#smsPhone");
      if (smsLabel) smsLabel.textContent = state.draft ? state.draft.phone : "+7 (999) 123-45-67";
      updateSmsTimerText();
    }
    if (name === "details") {
      var fio = $("#fio");
      if (fio) setTimeout(function () { fio.focus(); }, 120);
    }
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang;

    $$("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var text = state.lang === "en" && EN[key] != null ? EN[key] : RU_TEXT[key];
      if (text != null) el.innerHTML = text;
    });
    $$("[data-i18n-ph]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-ph");
      var text = state.lang === "en" && EN[key] != null ? EN[key] : RU_PH[key];
      if (text != null) el.setAttribute("placeholder", text);
    });
    $$("[data-lang]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-lang") === state.lang);
    });

    renderAll();
    updateChosenMethod();

    if (state.order) updateOrderView();
    if (state.screen === "sms") updateSmsTimerText();
    if (state.screen === "success") updateSuccessSub();
    updateBrowserUrl();
  }

  function setLanguage(lang) {
    if (lang !== "ru" && lang !== "en") return;
    state.lang = lang;
    applyLanguage();
    toast(lang === "en" ? "Site language: English" : "Язык сайта: русский");
  }

  /* ---------- Модальные окна, тосты, обработка ---------- */

  function openModal(html, modifier) {
    if (!modal || !modalCard) return;
    state.lastFocus = document.activeElement;
    modalCard.innerHTML = html;
    modalCard.className = "modal__card" + (modifier ? " " + modifier : "");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    var focusable = modalCard.querySelector("button, [href], input, select, textarea");
    if (focusable) setTimeout(function () { focusable.focus(); }, 30);
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    modalCard.innerHTML = "";
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }

  function modalHeader(title, sub) {
    return '<div class="modal__head"><div><h2 id="modalTitle">' + title + "</h2>" +
      (sub ? "<p>" + sub + "</p>" : "") + "</div>" +
      '<button class="modal__close" type="button" data-close aria-label="' + L("Закрыть", "Close") + '">' +
      '<svg class="icon" aria-hidden="true"><use href="#i-close"></use></svg></button></div>';
  }

  function toast(html) {
    if (!toastEl) return;
    toastEl.innerHTML = html;
    toastEl.classList.add("is-visible");
    clearTimeout(state.toasts);
    state.toasts = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  function runProcessing(steps, done) {
    if (!processing) { if (done) done(); return; }
    state.procTimers.forEach(clearTimeout);
    state.procTimers = [];

    var title = $("#processingTitle");
    var text = $("#processingText");
    var dots = $$("#processing .processing__steps i");
    var index = 0;

    processing.classList.add("is-open");
    processing.setAttribute("aria-hidden", "false");

    function paint() {
      var step = steps[Math.min(index, steps.length - 1)];
      if (title) title.textContent = step.title;
      if (text) text.textContent = step.text;
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-done", i <= index);
      });
    }

    function next() {
      if (index >= steps.length) {
        state.procTimers.push(setTimeout(function () {
          processing.classList.remove("is-open");
          processing.setAttribute("aria-hidden", "true");
          if (done) done();
        }, 380));
        return;
      }
      paint();
      index += 1;
      state.procTimers.push(setTimeout(next, 780));
    }

    paint();
    index = 1;
    state.procTimers.push(setTimeout(next, 780));
  }

  /* ---------- Выбор способа оплаты ---------- */

  var METHOD_LABELS = {
    online: { ru: "Онлайн-оплата картой или СБП", en: "Online card payment or SBP" },
    cash: { ru: "Наличными при получении", en: "Cash on delivery" }
  };

  function updateChosenMethod() {
    var label = METHOD_LABELS[state.method] || METHOD_LABELS.online;
    var chosen = $("#chosenMethodText");
    if (chosen) chosen.textContent = L(label.ru, label.en);

    $$(".method").forEach(function (row) {
      var isOn = row.getAttribute("data-method") === state.method;
      row.classList.toggle("is-selected", isOn);
      var input = row.querySelector("input");
      if (input) input.checked = isOn;
    });

    var payError = $("#payError");
    if (payError) payError.hidden = true;
  }

  function selectMethod(method) {
    if (!METHOD_LABELS[method]) return;
    state.method = method;
    updateChosenMethod();
  }

  /* ---------- Заказ ---------- */

  var DEMO_ITEMS = [
    { id: "sofa", qty: 1 },
    { id: "kitchen", qty: 1 },
    { id: "table", qty: 1 }
  ];

  function randomNumber() {
    return String(10000 + Math.floor(Math.random() * 89999));
  }

  function orderItems() {
    return cartEntries().map(function (it) {
      return { id: it.p.id, qty: it.qty };
    });
  }

  function makeOrder(items, draft) {
    var goods = items.reduce(function (sum, it) {
      var p = product(it.id);
      return sum + (p ? p.price * it.qty : 0);
    }, 0);
    var discount = state.promo ? Math.round(goods * 0.2) : 0;
    var net = goods - discount;
    var delivery = net >= 1000 ? 0 : 490;
    var number = randomNumber();
    var address = draft ? draft.address : "г. Москва, ул. Ленина, 12";
    var flat = draft ? draft.flat : "24";
    return {
      number: number,
      track: "RU" + number + "127",
      items: items,
      goods: goods,
      discount: discount,
      delivery: delivery,
      total: net + delivery,
      method: state.method,
      recipient: draft ? draft.fio : "Иванова Мария Сергеевна",
      phone: draft ? draft.phone : "+7 (999) 123-45-67",
      email: draft ? draft.email : "m.ivanova@example.ru",
      address: address,
      flat: flat,
      addressFull: address + (flat ? L(", кв. ", ", apt. ") + flat : ""),
      comment: draft ? draft.comment : "",
      createdAt: new Date(),
      refunded: false,
      demo: !draft
    };
  }

  function ensureDemoOrder() {
    if (state.order) return;
    var items = cartEntries().length ? orderItems() : DEMO_ITEMS;
    state.order = makeOrder(items, null);
    state.order.demo = true;
    state.order.number = "8439";
    state.order.track = "RU843900127";
    updateOrderView();
  }

  function createOrder(draft) {
    var items = orderItems();
    if (!items.length) items = DEMO_ITEMS;
    state.order = makeOrder(items, draft);
    state.promo = false;
    state.gatewayFailures = 0;
    var promo = $("#promoInput");
    if (promo) promo.value = "";
    var promoError = $("#promoError");
    if (promoError) promoError.classList.remove("is-visible");
    state.cart = {};
    renderCart();
    updateOrderView();
  }

  function formatDate(value) {
    try {
      return new Intl.DateTimeFormat(state.lang === "en" ? "en-GB" : "ru-RU", {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit"
      }).format(value);
    } catch (err) {
      return value.toLocaleString();
    }
  }

  function updateSuccessSub() {
    var sub = $("#successSub");
    if (!sub || !state.order) return;
    var text;
    if (state.order.refunded) {
      text = state.order.method === "cash"
        ? L("Заказ отменён. Платить курьеру не нужно, товар вернётся на склад.", "The order is cancelled. Nothing to pay the courier; the items return to the warehouse.")
        : L("Возврат оформлен. Деньги вернутся на карту в течение 3 рабочих дней, номер возврата придёт в SMS.", "The refund is issued. The money will return to the card within 3 business days; the refund number will arrive by SMS.");
    } else if (state.order.method === "cash") {
      text = L(
        "Заказ принят. Оплата — курьеру при получении, товар зарезервирован на складе. Номер заказа и трек-номер отправили в SMS.",
        "The order is accepted. Pay the courier on delivery; the items are reserved in the warehouse. The order and tracking numbers were sent by SMS."
      );
    } else {
      text = L(
        "Оплата подтверждена, товар зарезервирован на складе. Номер заказа и трек-номер отправили в SMS.",
        "Payment is confirmed and the items are reserved in the warehouse. The order and tracking numbers were sent by SMS."
      );
    }
    sub.textContent = text;
  }

  function updateOrderView() {
    var order = state.order;
    if (!order) return;

    if (order.demo) {
      order.recipient = L("Иванова Мария Сергеевна", "Maria Ivanova");
      order.address = L("г. Москва, ул. Ленина, 12", "Moscow, Lenina St, 12");
      order.email = "m.ivanova@example.ru";
      order.addressFull = order.address + (order.flat ? L(", кв. ", ", apt. ") + order.flat : "");
    }

    var set = function (id, value) {
      var el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    set("orderNumber", "№ " + order.number);
    set("trackNumber", order.track);
    set("trackCreatedDate", formatDate(order.createdAt));
    set("orderRecipient", order.recipient);
    set("orderPhone", order.phone);
    set("orderAddress", order.addressFull);
    set("orderTotal", fmt(order.total));
    set("orderDelivery", order.delivery ? fmt(order.delivery) : L("Бесплатно", "Free"));

    var method = METHOD_LABELS[order.method] || METHOD_LABELS.online;
    set("orderPayment", L(method.ru, method.en));
    set("trackPaidText", order.method === "cash"
      ? L("Оплата курьеру при получении", "Cash to the courier")
      : L("Онлайн-оплата картой", "Online card payment"));

    var timeline = $$("#orderTimeline li");
    if (timeline.length >= 6) {
      timeline.forEach(function (li) { li.classList.remove("is-done", "is-current"); });
      timeline[0].classList.add("is-done");
      timeline[1].classList.add("is-done");
      if (order.method === "cash") {
        timeline[2].classList.add("is-current");
      } else {
        timeline[2].classList.add("is-done");
        timeline[3].classList.add("is-current");
      }
      var date = timeline[4].querySelector(".timeline__date");
      if (date) {
        date.textContent = L("15–17 января", "15–17 January");
      }
    }

    var refund = $("#refundStart");
    if (refund) {
      refund.disabled = !!order.refunded;
      refund.textContent = order.refunded
        ? L("Возврат оформлен", "Refund issued")
        : L("Оформить возврат", "Request a refund");
    }

    updateSuccessSub();
  }

  /* ---------- SMS ---------- */

  var SMS_CODE = "8439";

  function smsInputs() {
    return $$("#smsCode input");
  }

  function resetSmsInputs() {
    smsInputs().forEach(function (input) {
      input.value = "";
      input.classList.remove("is-invalid");
    });
    var box = $("#smsCode");
    if (box) box.classList.remove("is-error");
    var err = $("#smsError");
    if (err) err.classList.remove("is-visible");
  }

  function updateSmsTimerText() {
    var btn = $("#smsResend");
    if (!btn) return;
    if (state.smsSeconds > 0) {
      btn.disabled = true;
      btn.textContent = L(
        "Отправить код повторно (" + state.smsSeconds + " с)",
        "Resend the code (" + state.smsSeconds + " s)"
      );
    } else {
      btn.disabled = false;
      btn.textContent = L("Отправить код повторно", "Resend the code");
    }
  }

  function startSmsTimer() {
    if (state.smsTimer) clearInterval(state.smsTimer);
    state.smsSeconds = 60;
    updateSmsTimerText();
    state.smsTimer = setInterval(function () {
      state.smsSeconds -= 1;
      if (state.smsSeconds <= 0) {
        state.smsSeconds = 0;
        clearInterval(state.smsTimer);
        state.smsTimer = null;
      }
      updateSmsTimerText();
    }, 1000);
  }

  function stopSmsTimer() {
    if (state.smsTimer) clearInterval(state.smsTimer);
    state.smsTimer = null;
    state.smsSeconds = 0;
    updateSmsTimerText();
  }

  function showSmsError(text) {
    var err = $("#smsError");
    var box = $("#smsCode");
    if (err) {
      err.textContent = text;
      err.classList.add("is-visible");
    }
    if (box) box.classList.add("is-error");
  }

  function clearSmsError() {
    var err = $("#smsError");
    var box = $("#smsCode");
    if (err) err.classList.remove("is-visible");
    if (box) box.classList.remove("is-error");
  }

  function goToSms() {
    var phone = state.draft ? state.draft.phone : "+7 (999) 123-45-67";
    var label = $("#smsPhone");
    if (label) label.textContent = phone;
    resetSmsInputs();
    showScreen("sms");
    startSmsTimer();
    setTimeout(function () {
      var first = smsInputs()[0];
      if (first) first.focus();
    }, 160);
  }

  function confirmSms() {
    var code = smsInputs().map(function (input) { return input.value; }).join("");
    if (code.length < 4) {
      showSmsError(L("Введите четыре цифры из SMS.", "Enter the four digits from the SMS."));
      return;
    }
    if (code !== SMS_CODE) {
      showSmsError(L("Неверный код. Проверьте SMS и попробуйте снова.", "Wrong code. Check the SMS and try again."));
      smsInputs().forEach(function (input) { input.value = ""; });
      var first = smsInputs()[0];
      if (first) first.focus();
      return;
    }

    clearSmsError();

    if (state.scenario === "payfail" && state.method === "online" && state.gatewayFailures === 0) {
      openModal(
        modalHeader(
          L("Онлайн-оплата недоступна", "Online payment is unavailable"),
          L("Платёжный шлюз не отвечает", "The payment gateway is not responding")
        ) +
        '<div class="modal__body"><p>' +
        L("Сервер онлайн-оплаты недоступен. Выберите другой способ оплаты.", "The online payment server is unavailable. Choose another payment method.") +
        "</p></div>" +
        '<div class="modal__foot">' +
        '<button class="s-btn s-btn--ghost" type="button" data-pay-retry>' + L("Повторить оплату", "Retry payment") + "</button>" +
        '<button class="s-btn s-btn--primary" type="button" data-pay-switch>' + L("Выбрать другой способ", "Choose another method") + "</button>" +
        "</div>"
      );
      return;
    }

    var finalSteps = [
      { title: L("Резервируем товар", "Reserving the items"), text: L("Склад подтверждает наличие", "The warehouse confirms availability") },
      state.method === "cash"
        ? { title: L("Фиксируем оплату при получении", "Confirming cash on delivery"), text: L("Курьер примет оплату при доставке", "The courier will collect the payment") }
        : { title: L("Подтверждаем оплату", "Confirming the payment"), text: L("Банк подтверждает операцию", "The bank confirms the transaction") }
    ];

    stopSmsTimer();
    runProcessing(finalSteps, function () {
      createOrder(state.draft);
      showScreen("success");
      toast(L("Заказ оформлен. Номер и трек-номер отправили в SMS.", "Order placed. The order and tracking numbers were sent by SMS."));
    });
  }

  /* ---------- Валидация данных ---------- */

  function formatPhone(value) {
    var digits = String(value).replace(/\D/g, "");
    if (!digits) return "";
    if (digits.charAt(0) === "8") digits = "7" + digits.slice(1);
    if (digits.charAt(0) !== "7") digits = "7" + digits;
    digits = digits.slice(0, 11);
    var out = "+7";
    if (digits.length > 1) out += " (" + digits.slice(1, 4);
    if (digits.length >= 5) out += ") " + digits.slice(4, 7);
    if (digits.length >= 8) out += "-" + digits.slice(7, 9);
    if (digits.length >= 10) out += "-" + digits.slice(9, 11);
    return out;
  }

  function fieldError(name, on) {
    var input = document.getElementById(name);
    var error = document.querySelector('[data-error-for="' + name + '"]');
    if (input) input.classList.toggle("is-invalid", !!on);
    if (error) error.classList.toggle("is-visible", !!on);
  }

  function validateDetails() {
    var fio = $("#fio");
    var phone = $("#phone");
    var address = $("#address");
    var email = $("#email");
    var agree = $("#agree");

    var ok = true;
    var fioValue = fio ? fio.value.trim() : "";
    var fioOk = fioValue.length >= 5 && /\s/.test(fioValue);
    fieldError("fio", !fioOk);
    if (!fioOk) ok = false;

    var digits = phone ? phone.value.replace(/\D/g, "") : "";
    var phoneOk = digits.length === 11;
    fieldError("phone", !phoneOk);
    if (!phoneOk) ok = false;

    var addressOk = address ? address.value.trim().length >= 8 : false;
    fieldError("address", !addressOk);
    if (!addressOk) ok = false;

    var emailValue = email ? email.value.trim() : "";
    var emailOk = !emailValue || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailValue);
    fieldError("email", !emailOk);
    if (!emailOk) ok = false;

    if (!ok) {
      var firstBad = document.querySelector(".field input.is-invalid");
      if (firstBad) firstBad.focus();
      return false;
    }

    if (agree && !agree.checked) {
      toast(L("Подтвердите согласие на обработку данных.", "Please agree to personal data processing."));
      agree.focus();
      return false;
    }

    state.draft = {
      fio: fioValue,
      phone: phone.value,
      email: emailValue,
      address: address.value.trim(),
      flat: $("#flat") ? $("#flat").value.trim() : "",
      comment: $("#comment") ? $("#comment").value.trim() : ""
    };
    return true;
  }

  function outOfStockModal() {
    var entries = cartEntries();
    if (!entries.length) return;
    var target = entries.filter(function (it) { return it.p.id === "kitchen"; })[0] || entries[0];
    openModal(
      modalHeader(
        L("Товара нет на складе", "An item is out of stock"),
        L("Проверили остатки перед оформлением", "We checked the stock before checkout")
      ) +
      '<div class="modal__body"><p>' +
      L(
        "«" + pName(target.p) + "» закончился на складе. Остальные товары готовы к отправке.",
        pName(target.p) + " is out of stock. The other items are ready to ship."
      ) +
      "</p><p>" +
      L("Уберите товар из корзины или выберите аналог в каталоге.", "Remove the item from the cart or pick an alternative in the catalog.") +
      "</p></div>" +
      '<div class="modal__foot">' +
      '<button class="s-btn s-btn--ghost" type="button" data-close data-goto="catalog">' + L("В каталог", "To catalog") + "</button>" +
      '<button class="s-btn s-btn--primary" type="button" data-remove-stock="' + target.p.id + '">' + L("Убрать и продолжить", "Remove and continue") + "</button>" +
      "</div>"
    );
  }

  function removeStockItem(id) {
    delete state.cart[id];
    renderCart();
    closeModal();
    if (state.scenario === "outofstock") {
      state.scenario = "ok";
      var scenarioSelect = $("#scenario");
      if (scenarioSelect) scenarioSelect.value = "ok";
    }
    if (!cartEntries().length) {
      showScreen("cart");
      toast(L("Корзина пуста. Выберите другой товар.", "The cart is empty. Choose another item."));
      return;
    }
    toast(L("Товар убрали из корзины. Проверьте состав заказа.", "The item was removed. Check your order."));
  }

  /* ---------- Возврат ---------- */

  function startRefund() {
    if (!state.order) {
      toast(L("Сначала оформите заказ — возврат доступен по номеру заказа.", "Place an order first — refunds are available by order number."));
      return;
    }
    if (state.order.refunded) {
      var refundedText = state.order.method === "cash"
        ? L("Заказ отменён: платить курьеру не нужно, товар вернулся на склад.", "The order is cancelled: nothing to pay the courier and the items are back in the warehouse.")
        : L("Деньги вернутся на карту в течение 3 рабочих дней. Номер возврата придёт в SMS.", "The money will return to the card within 3 business days. The refund number will arrive by SMS.");
      openModal(
        modalHeader(L("Возврат уже оформлен", "Refund already issued"), "№ " + state.order.number) +
        '<div class="modal__body"><p>' + refundedText +
        "</p></div>" +
        '<div class="modal__foot"><button class="s-btn s-btn--primary" type="button" data-close>' + L("Понятно", "Got it") + "</button></div>"
      );
      return;
    }

    var order = state.order;
    var moneyLine = order.method === "cash"
      ? L("Отменим заказ: платить курьеру не нужно, товар вернётся на склад.", "We will cancel the order: nothing to pay the courier and the items return to the warehouse.")
      : L("Вернём " + fmt(order.total) + " на карту, которой вы оплатили заказ.", "We will return " + fmt(order.total) + " to the card you paid with.");
    openModal(
      modalHeader(
        L("Оформить возврат", "Request a refund"),
        L("Заказ № ", "Order ") + order.number
      ) +
      '<div class="modal__body"><p>' + moneyLine +
      "</p><p>" +
      L("Посылка ещё не отправлена? Возврат оформим сразу, доставку отменим.", "Has the parcel not shipped yet? We will issue the refund right away and cancel the delivery.") +
      "</p></div>" +
      '<div class="modal__foot">' +
      '<button class="s-btn s-btn--ghost" type="button" data-close>' + L("Отмена", "Cancel") + "</button>" +
      '<button class="s-btn s-btn--primary" type="button" data-refund-confirm>' + L("Оформить возврат", "Issue the refund") + "</button>" +
      "</div>"
    );
  }

  function confirmRefund() {
    if (!state.order) return;
    closeModal();
    runProcessing(
      [
        { title: L("Оформляем возврат", "Issuing the refund"), text: L("Проверяем заказ и платёж", "Checking the order and payment") },
        { title: L("Отправляем деньги", "Sending the money"), text: L("Банк обрабатывает возврат", "The bank is processing the refund") }
      ],
      function () {
        state.order.refunded = true;
        updateOrderView();
        var doneText = state.order.method === "cash"
          ? L("Заказ отменён. Платить курьеру не нужно, товар вернётся на склад.", "The order is cancelled. Nothing to pay the courier; the items return to the warehouse.")
          : L("Деньги вернутся на карту в течение 3 рабочих дней. Номер возврата ВЗ-" + state.order.number + " придёт в SMS.", "The money will return to the card within 3 business days. Refund number ВЗ-" + state.order.number + " will arrive by SMS.");
        openModal(
          modalHeader(L("Возврат оформлен", "Refund issued"), L("Заказ № ", "Order ") + state.order.number) +
          '<div class="modal__body"><p>' + doneText +
          "</p></div>" +
          '<div class="modal__foot"><button class="s-btn s-btn--primary" type="button" data-close>' + L("Понятно", "Got it") + "</button></div>"
        );
        toast(L("Возврат оформлен.", "Refund issued."));
      }
    );
  }

  /* ---------- Чат с Марией ---------- */

  function chatBodyEl() {
    return $("#chatBody");
  }

  function scrollChat() {
    var body = chatBodyEl();
    if (body) body.scrollTop = body.scrollHeight;
  }

  function chatPush(who, text) {
    var body = chatBodyEl();
    if (!body) return null;
    var msg = document.createElement("div");
    msg.className = "chat__msg chat__msg--" + who;
    msg.textContent = text;
    body.appendChild(msg);
    scrollChat();
    return msg;
  }

  function chatTyping() {
    var body = chatBodyEl();
    if (!body) return null;
    var typing = document.createElement("div");
    typing.className = "chat__typing";
    typing.setAttribute("aria-label", L("Мария печатает", "Maria is typing"));
    typing.innerHTML = "<i></i><i></i><i></i>";
    body.appendChild(typing);
    scrollChat();
    return typing;
  }

  function botSay(text, done) {
    var typing = chatTyping();
    setTimeout(function () {
      if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
      chatPush("bot", text);
      if (done) done();
    }, 620);
  }

  function chatAnswer(kind) {
    var order = state.order;
    if (kind === "status") {
      if (!order) {
        return L(
          "Пока заказа нет. Помогу выбрать мебель или оформить доставку — просто напишите, что ищете.",
          "There is no order yet. I can help you choose furniture or arrange delivery — just tell me what you need."
        );
      }
      if (order.refunded) {
        return L(
          "Заказ № " + order.number + ": возврат оформлен. Деньги вернутся на карту в течение 3 рабочих дней.",
          "Order " + order.number + ": the refund is issued. The money will return to the card within 3 business days."
        );
      }
      return L(
        "Заказ № " + order.number + " — сборка и комплектация. Трек-номер " + order.track + ". Доставка 15–17 января, курьер позвонит за час.",
        "Order " + order.number + " is being picked and packed. Tracking number " + order.track + ". Delivery on 15–17 January; the courier will call an hour before."
      );
    }
    if (kind === "delivery") {
      return L(
        "Доставка бесплатна от 1000 ₽ включительно. По Москве — 1–2 дня, в регионы — 3–7 дней. Курьер согласует время по телефону.",
        "Delivery is free from 1000 ₽. In Moscow it takes 1–2 days, in the regions 3–7 days. The courier will agree on the time by phone."
      );
    }
    if (kind === "payment") {
      return L(
        "Можно оплатить онлайн картой или СБП, либо наличными курьеру. Онлайн-платёж подтверждается сразу после резерва товара.",
        "You can pay online by card or SBP, or in cash to the courier. Online payment is confirmed right after the items are reserved."
      );
    }
    if (kind === "refund") {
      if (!order) {
        return L(
          "Возврат доступен по номеру заказа. Оформите заказ — и я сразу помогу с возвратом.",
          "Refunds are available by order number. Place an order and I will help with the refund right away."
        );
      }
      return L(
        "Оформлю возврат по заказу № " + order.number + " на сумму " + fmt(order.total) + ". Открываю форму — подтвердите, пожалуйста.",
        "I will issue a refund for order " + order.number + " for " + fmt(order.total) + ". Opening the form — please confirm."
      );
    }
    if (kind === "operator") {
      return L(
        "Передаю диалог оператору: ответит в течение 15 минут. Можно позвонить по телефону 8 (800) 000-00-00.",
        "I am passing the chat to an operator: they will reply within 15 minutes. You can also call 8 (800) 000-00-00."
      );
    }
    if (kind === "greeting") {
      return L(
        "Здравствуйте! Я Мария, чат-бот магазина. Подскажу по товарам, доставке, оплате и статусу заказа.",
        "Hello! I am Maria, the store chatbot. I can help with products, delivery, payment and order status."
      );
    }
    if (kind === "thanks") {
      return L("Рада помочь! Если появятся вопросы — я на связи.", "Glad to help! If you have more questions, I am here.");
    }
    return L(
      "Уточните, пожалуйста: статус заказа, доставка, оплата или возврат?",
      "Please specify: order status, delivery, payment or refund?"
    );
  }

  function handleQuick(kind) {
    var labels = {
      status: L("Статус заказа", "Order status"),
      delivery: L("Доставка", "Delivery"),
      refund: L("Возврат", "Refund"),
      operator: L("Оператор", "Operator")
    };
    if (labels[kind]) chatPush("user", labels[kind]);
    botSay(chatAnswer(kind), function () {
      if (kind === "refund" && state.order) startRefund();
    });
  }

  function sendChat() {
    var input = $("#chatInput");
    if (!input) return;
    var text = input.value.trim();
    if (!text) return;
    input.value = "";
    chatPush("user", text);

    var lower = text.toLowerCase();
    var kind = "fallback";
    if (/статус|заказ|трек|где|order|track|status/.test(lower)) kind = "status";
    else if (/возврат|деньг|refund|money/.test(lower)) kind = "refund";
    else if (/достав|курьер|срок|delivery|courier/.test(lower)) kind = "delivery";
    else if (/оплат|карт|налич|payment|pay/.test(lower)) kind = "payment";
    else if (/оператор|человек|менеджер|operator|human/.test(lower)) kind = "operator";
    else if (/привет|здрав|добр|hello|hi/.test(lower)) kind = "greeting";
    else if (/спасибо|thanks|thank/.test(lower)) kind = "thanks";

    botSay(chatAnswer(kind), function () {
      if (kind === "refund" && state.order) startRefund();
    });
  }

  function openChat() {
    var chat = $("#chat");
    var launcher = $("#chatLauncher");
    if (!chat) return;
    chat.classList.add("is-open");
    chat.setAttribute("aria-hidden", "false");
    if (launcher) launcher.setAttribute("aria-expanded", "true");

    if (!state.chatSeeded) {
      state.chatSeeded = true;
      chatPush("bot", L(
        "Здравствуйте! Меня зовут Мария. Как к вам обращаться и какой у вас вопрос?",
        "Hello! My name is Maria. What is your name and how can I help?"
      ));
      if (state.order) {
        botSay(L(
          "Вижу ваш заказ № " + state.order.number + ". Могу подсказать статус, доставку или оформить возврат.",
          "I can see your order " + state.order.number + ". I can help with status, delivery or a refund."
        ));
      }
    }
    setTimeout(function () {
      var input = $("#chatInput");
      if (input) input.focus();
    }, 140);
  }

  function closeChat() {
    var chat = $("#chat");
    var launcher = $("#chatLauncher");
    if (!chat) return;
    chat.classList.remove("is-open");
    chat.setAttribute("aria-hidden", "true");
    if (launcher) launcher.setAttribute("aria-expanded", "false");
  }

  /* ---------- Модальное окно контактов ---------- */

  function contactsModal() {
    openModal(
      modalHeader(L("Контакты", "Contacts"), L("Поддержка магазина", "Store support")) +
      '<div class="modal__body"><div class="contacts-list">' +
        '<a href="tel:88000000000"><svg class="icon" aria-hidden="true"><use href="#i-phone"></use></svg>' +
          '<span><span>' + L("Горячая линия", "Hotline") + '</span><strong>8 (800) 000-00-00</strong></span></a>' +
        '<a href="tel:0000000"><svg class="icon" aria-hidden="true"><use href="#i-phone"></use></svg>' +
          '<span><span>' + L("Городской телефон", "Local phone") + '</span><strong>000-00-00</strong></span></a>' +
        '<a href="mailto:support@peredelkino.ru"><svg class="icon" aria-hidden="true"><use href="#i-mail"></use></svg>' +
          '<span><span>' + L("Электронная почта", "Email") + '</span><strong>support@peredelkino.ru</strong></span></a>' +
      "</div><p style=\"margin:14px 0 0\">" +
      L("Ежедневно с 9:00 до 21:00. В чате Мария отвечает круглосуточно.", "Every day from 9:00 to 21:00. Maria answers in chat around the clock.") +
      "</p></div>" +
      '<div class="modal__foot"><button class="s-btn s-btn--primary" type="button" data-close>' + L("Понятно", "Got it") + "</button></div>"
    );
  }

  /* ---------- Действия ---------- */

  function addToCart(id) {
    if (!product(id)) return;
    state.cart[id] = (state.cart[id] || 0) + 1;
    renderCart();
    var p = product(id);
    toast(L("«" + pName(p) + "» в корзине", "“" + pName(p) + "” added to the cart"));
  }

  function changeQty(id, delta) {
    if (!state.cart[id]) return;
    state.cart[id] = Math.max(1, state.cart[id] + delta);
    renderCart();
  }

  function removeItem(id) {
    var p = product(id);
    delete state.cart[id];
    renderCart();
    if (p) toast(L("«" + pName(p) + "» удалили из корзины", "“" + pName(p) + "” removed from the cart"));
  }

  function applyPromo() {
    var input = $("#promoInput");
    var error = $("#promoError");
    if (!input) return;
    var code = input.value.trim().toUpperCase();
    if (code === "FIRST") {
      state.promo = true;
      if (error) error.classList.remove("is-visible");
      input.value = "";
      renderTotals();
      toast(L("Промокод FIRST применён: −20%", "Promo code FIRST applied: −20%"));
    } else {
      if (error) error.classList.add("is-visible");
    }
  }

  function removePromo() {
    state.promo = false;
    renderTotals();
    toast(L("Промокод убран", "Promo code removed"));
  }

  function resetCatalog() {
    state.category = "all";
    state.price = "all";
    state.sort = "popular";
    renderCatalog();
  }

  function setCategory(category) {
    state.category = CATEGORIES[category] ? category : "all";
    state.price = "all";
    renderCatalog();
    showScreen("catalog");
  }

  var CATEGORIES = { all: 1, furniture: 1, decor: 1, plumbing: 1, doors: 1, building: 1, sale: 1 };

  function copyText(text, message) {
    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); } catch (err) { /* без буфера обмена */ }
      document.body.removeChild(area);
      toast(message);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast(message);
      }).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ---------- Обработчики ---------- */

  function showAddressSuggestions() {
    var input = $("#address");
    var box = $("#addressSuggest");
    if (!input || !box) return;
    var query = input.value.trim().toLowerCase();
    if (query.length < 2) {
      box.hidden = true;
      return;
    }
    var found = ADDRESSES.filter(function (address) {
      return address.toLowerCase().indexOf(query) !== -1;
    }).slice(0, 4);

    state.suggestions = found;
    if (!found.length) {
      box.hidden = true;
      return;
    }

    box.innerHTML = found.map(function (address, index) {
      return '<button type="button" role="option" data-suggest="' + index + '">' + esc(address) + "</button>";
    }).join("");
    box.hidden = false;
  }

  function wireEvents() {
    var scenario = $("#scenario");
    if (scenario) {
      scenario.addEventListener("change", function () {
        state.scenario = scenario.value;
        state.gatewayFailures = 0;
        var names = {
          ok: L("Успешный заказ", "Successful order"),
          payfail: L("Сбой онлайн-оплаты", "Online payment failure"),
          outofstock: L("Нет товара на складе", "Item out of stock")
        };
        toast(L("Сценарий: ", "Scenario: ") + names[state.scenario]);
      });
    }

    var reset = $("#resetDemo");
    if (reset) {
      reset.addEventListener("click", function () {
        state.cart = { sofa: 1, kitchen: 1, table: 1 };
        state.promo = false;
        state.method = "online";
        state.scenario = "ok";
        state.gatewayFailures = 0;
        state.order = null;
        state.draft = null;
        state.suggestions = [];
        state.procTimers.forEach(clearTimeout);
        state.procTimers = [];
        stopSmsTimer();
        closeModal();
        closeChat();
        var processingEl = $("#processing");
        if (processingEl) processingEl.classList.remove("is-open");
        var promoInput = $("#promoInput");
        if (promoInput) promoInput.value = "";
        var promoError = $("#promoError");
        if (promoError) promoError.classList.remove("is-visible");
        var form = $("#detailsForm");
        if (form) form.reset();
        resetSmsInputs();
        var chatBody = $("#chatBody");
        if (chatBody) chatBody.innerHTML = "";
        state.chatSeeded = false;
        if (scenario) scenario.value = "ok";
        applyLanguage();
        updateChosenMethod();
        showScreen("home");
        toast(L("Прототип сброшен. Начните с главной.", "Prototype reset. Start from the home page."));
      });
    }

    var copyPromo = $("#copyPromo");
    if (copyPromo) {
      copyPromo.addEventListener("click", function () {
        copyText("FIRST", L("Промокод скопирован!", "Promo code copied!"));
      });
    }

    var promoApply = $("#promoApply");
    if (promoApply) promoApply.addEventListener("click", applyPromo);

    var promoInput = $("#promoInput");
    if (promoInput) {
      promoInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          applyPromo();
        }
      });
    }

    var promoRemove = $("#promoRemove");
    if (promoRemove) promoRemove.addEventListener("click", removePromo);

    var toPayment = $("#toPayment");
    if (toPayment) {
      toPayment.addEventListener("click", function () {
        if (!cartEntries().length) {
          toast(L("Корзина пуста. Выберите товары в каталоге.", "The cart is empty. Pick products in the catalog."));
          showScreen("catalog");
          return;
        }
        showScreen("payment");
      });
    }

    var toDetails = $("#toDetails");
    if (toDetails) {
      toDetails.addEventListener("click", function () {
        if (!cartEntries().length) {
          toast(L("Корзина пуста. Выберите товары в каталоге.", "The cart is empty. Pick products in the catalog."));
          showScreen("catalog");
          return;
        }
        showScreen("details");
      });
    }

    var clearCart = $("#clearCart");
    if (clearCart) {
      clearCart.addEventListener("click", function () {
        openModal(
          modalHeader(L("Удалить все товары?", "Remove all items?"), L("Корзина станет пустой", "The cart will be empty")) +
          '<div class="modal__body"><p>' +
          L("Товары можно снова добавить из каталога.", "You can add the items back from the catalog.") +
          "</p></div>" +
          '<div class="modal__foot">' +
          '<button class="s-btn s-btn--ghost" type="button" data-close>' + L("Отмена", "Cancel") + "</button>" +
          '<button class="s-btn s-btn--primary" type="button" data-clear-confirm>' + L("Удалить все", "Remove all") + "</button>" +
          "</div>"
        );
      });
    }

    var catalogReset = $("#catalogReset");
    if (catalogReset) catalogReset.addEventListener("click", resetCatalog);

    var emptyReset = $("#emptyReset");
    if (emptyReset) emptyReset.addEventListener("click", resetCatalog);

    var sort = $("#sortSelect");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        renderCatalog();
      });
    }

    var detailsForm = $("#detailsForm");
    if (detailsForm) {
      detailsForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!validateDetails()) return;
        if (state.scenario === "outofstock") {
          outOfStockModal();
          return;
        }
        runProcessing(
          [
            { title: L("Проверяем остатки на складе", "Checking the warehouse stock"), text: L("Это займёт пару секунд", "It will take a couple of seconds") },
            { title: L("Отправляем SMS с кодом", "Sending the SMS code"), text: L("Код придёт на номер " + state.draft.phone, "The code will arrive at " + state.draft.phone) }
          ],
          function () {
            goToSms();
            toast(L("Код отправлен в SMS.", "The code was sent by SMS."));
          }
        );
      });
    }

    var phone = $("#phone");
    if (phone) {
      phone.addEventListener("input", function () {
        phone.value = formatPhone(phone.value);
        fieldError("phone", false);
      });
    }

    ["fio", "address", "email"].forEach(function (id) {
      var input = document.getElementById(id);
      if (input) {
        input.addEventListener("input", function () {
          fieldError(id, false);
          if (id === "address") {
            fieldError("address", false);
            showAddressSuggestions();
          }
        });
      }
    });

    var address = $("#address");
    var suggest = $("#addressSuggest");
    if (address && suggest) {
      address.addEventListener("focus", showAddressSuggestions);
      address.addEventListener("blur", function () {
        setTimeout(function () { suggest.hidden = true; }, 140);
      });
      address.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          suggest.hidden = true;
          address.blur();
        }
      });
      suggest.addEventListener("mousedown", function (event) {
        event.preventDefault();
      });
      suggest.addEventListener("click", function (event) {
        var button = event.target.closest("[data-suggest]");
        if (!button) return;
        var index = Number(button.getAttribute("data-suggest"));
        var value = state.suggestions[index];
        if (value) {
          address.value = value;
          fieldError("address", false);
        }
        suggest.hidden = true;
        address.focus();
      });
    }

    var smsResend = $("#smsResend");
    if (smsResend) {
      smsResend.addEventListener("click", function () {
        if (state.smsSeconds > 0) return;
        resetSmsInputs();
        startSmsTimer();
        toast(L("Новый код отправлен в SMS.", "A new code was sent by SMS."));
        var first = smsInputs()[0];
        if (first) first.focus();
      });
    }

    var inputs = smsInputs();
    inputs.forEach(function (input, index) {
      input.addEventListener("input", function () {
        clearSmsError();
        var digits = input.value.replace(/\D/g, "");
        input.value = digits.slice(0, 1);
        if (input.value && index < inputs.length - 1) {
          inputs[index + 1].focus();
        }
      });
      input.addEventListener("keydown", function (event) {
        if (event.key === "Backspace" && !input.value && index > 0) {
          inputs[index - 1].value = "";
          inputs[index - 1].focus();
          event.preventDefault();
        }
        if (event.key === "ArrowLeft" && index > 0) {
          inputs[index - 1].focus();
          event.preventDefault();
        }
        if (event.key === "ArrowRight" && index < inputs.length - 1) {
          inputs[index + 1].focus();
          event.preventDefault();
        }
        if (event.key === "Enter") {
          event.preventDefault();
          confirmSms();
        }
      });
      input.addEventListener("paste", function (event) {
        var data = (event.clipboardData || window.clipboardData);
        var text = data ? data.getData("text").replace(/\D/g, "").slice(0, 4) : "";
        if (!text) return;
        event.preventDefault();
        inputs.forEach(function (item, i) { item.value = text[i] || ""; });
        var last = Math.min(text.length, 4) - 1;
        if (last >= 0) inputs[last].focus();
      });
    });

    var smsConfirm = $("#smsConfirm");
    if (smsConfirm) smsConfirm.addEventListener("click", confirmSms);

    var chatLauncher = $("#chatLauncher");
    if (chatLauncher) {
      chatLauncher.addEventListener("click", function () {
        var chat = $("#chat");
        if (chat && chat.classList.contains("is-open")) closeChat();
        else openChat();
      });
    }

    var chatClose = $("#chatClose");
    if (chatClose) chatClose.addEventListener("click", closeChat);

    var chatSend = $("#chatSend");
    if (chatSend) chatSend.addEventListener("click", sendChat);

    var chatInput = $("#chatInput");
    if (chatInput) {
      chatInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          sendChat();
        }
      });
    }

    var chatQuick = $("#chatQuick");
    if (chatQuick) {
      chatQuick.addEventListener("click", function (event) {
        var button = event.target.closest("[data-quick]");
        if (button) handleQuick(button.getAttribute("data-quick"));
      });
    }

    var successChat = $("#successChat");
    if (successChat) {
      successChat.addEventListener("click", function () {
        openChat();
        setTimeout(function () {
          handleQuick("status");
        }, 260);
      });
    }

    var refund = $("#refundStart");
    if (refund) refund.addEventListener("click", startRefund);

    var copyTrack = $("#copyTrack");
    if (copyTrack) {
      copyTrack.addEventListener("click", function () {
        if (!state.order) return;
        copyText(state.order.track, L("Трек-номер скопирован!", "Tracking number copied!"));
      });
    }

    var modalEl = $("#modal");
    if (modalEl) {
      modalEl.addEventListener("click", function (event) {
        if (event.target === modalEl) closeModal();
      });
    }

    document.addEventListener("click", function (event) {
      var close = event.target.closest("[data-close]");
      if (close) closeModal();

      var clearConfirm = event.target.closest("[data-clear-confirm]");
      if (clearConfirm) {
        state.cart = {};
        renderCart();
        closeModal();
        toast(L("Корзина пуста.", "The cart is empty."));
        return;
      }

      var removeStock = event.target.closest("[data-remove-stock]");
      if (removeStock) {
        removeStockItem(removeStock.getAttribute("data-remove-stock"));
        return;
      }

      var refundConfirm = event.target.closest("[data-refund-confirm]");
      if (refundConfirm) {
        confirmRefund();
        return;
      }

      var payRetry = event.target.closest("[data-pay-retry]");
      if (payRetry) {
        state.gatewayFailures = 1;
        closeModal();
        confirmSms();
        return;
      }

      var paySwitch = event.target.closest("[data-pay-switch]");
      if (paySwitch) {
        state.gatewayFailures = 1;
        closeModal();
        selectMethod("cash");
        showScreen("payment");
        toast(L("Выберите оплату наличными и продолжите оформление.", "Choose cash payment and continue checkout."));
        return;
      }

      var open = event.target.closest("[data-open]");
      if (open && open.getAttribute("data-open") === "contacts") {
        event.preventDefault();
        contactsModal();
        return;
      }

      var lang = event.target.closest("[data-lang]");
      if (lang) {
        event.preventDefault();
        setLanguage(lang.getAttribute("data-lang"));
        return;
      }

      var add = event.target.closest("[data-add]");
      if (add) {
        addToCart(add.getAttribute("data-add"));
        return;
      }

      var qty = event.target.closest("[data-qty]");
      if (qty) {
        changeQty(qty.getAttribute("data-qty"), Number(qty.getAttribute("data-delta")));
        return;
      }

      var remove = event.target.closest("[data-remove]");
      if (remove) {
        removeItem(remove.getAttribute("data-remove"));
        return;
      }

      var catChip = event.target.closest("[data-cat]");
      if (catChip) {
        state.category = catChip.getAttribute("data-cat");
        renderCatalog();
        return;
      }

      var priceChip = event.target.closest("[data-price]");
      if (priceChip) {
        state.price = priceChip.getAttribute("data-price");
        renderCatalog();
        return;
      }

      var filterCat = event.target.closest("[data-filter-cat]");
      if (filterCat) {
        event.preventDefault();
        setCategory(filterCat.getAttribute("data-filter-cat"));
        return;
      }

      var method = event.target.closest(".method");
      if (method) {
        selectMethod(method.getAttribute("data-method"));
        return;
      }

      var goto = event.target.closest("[data-goto]");
      if (goto) {
        event.preventDefault();
        if (modalEl && modalEl.classList.contains("is-open")) closeModal();
        closeChat();
        showScreen(goto.getAttribute("data-goto"));
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (modalEl && modalEl.classList.contains("is-open")) closeModal();
        else closeChat();
      }
    });

    window.addEventListener("hashchange", function () {
      var name = (location.hash || "").replace("#", "");
      if (SCREENS.indexOf(name) >= 0 && name !== state.screen) showScreen(name, true);
    });
  }

  /* ---------- Запуск ---------- */

  state.suggestions = [];
  state.cart = { sofa: 1, kitchen: 1, table: 1 };

  var initial = (location.hash || "").replace("#", "");
  if (SCREENS.indexOf(initial) < 0) initial = "home";
  if (initial === "success") ensureDemoOrder();

  wireEvents();
  applyLanguage();
  showScreen(initial, true);
  updateSmsTimerText();

})();
