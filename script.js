/* ==========================================================================
   Портфолио · Дилафруз Григорьева
   Небольшой набор улучшений: мобильное меню, подсветка активного раздела,
   плавное появление блоков, копирование e-mail и текущий год в подвале.
   Всё написано без зависимостей и безопасно отключается, если элемента нет.
   ========================================================================== */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Шапка: тень и фон после прокрутки
     ------------------------------------------------------------------------ */

  var header = document.querySelector("[data-header]");

  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  if (header) {
    onScrollHeader();
    window.addEventListener("scroll", onScrollHeader, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. Мобильное меню
     ------------------------------------------------------------------------ */

  var navToggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");

  function closeNav() {
    if (!navToggle || !nav) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Открыть меню");
  }

  function openNav() {
    if (!navToggle || !nav) return;
    nav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Закрыть меню");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.contains("is-open");
      if (isOpen) {
        closeNav();
      } else {
        openNav();
      }
    });

    // Закрываем меню после перехода по ссылке.
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    // Закрытие по Esc.
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    // Клик вне меню тоже закрывает его.
    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });

    // При переходе на десктопную ширину меню не должно оставаться открытым.
    window.matchMedia("(min-width: 841px)").addEventListener("change", function (event) {
      if (event.matches) closeNav();
    });
  }

  /* ------------------------------------------------------------------------
     3. Подсветка активного раздела в меню
     ------------------------------------------------------------------------ */

  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]')) : [];
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.length > 1 ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function setActiveLink(id) {
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if (sections.length && "IntersectionObserver" in window) {
    var activeObserver = new IntersectionObserver(
      function (entries) {
        // Берём самый видимый раздел из тех, что сейчас пересекают область.
        var visible = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return b.intersectionRatio - a.intersectionRatio;
          });

        if (visible.length) {
          setActiveLink(visible[0].target.id);
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] }
    );

    sections.forEach(function (section) {
      activeObserver.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     4. Плавное появление блоков при прокрутке
     ------------------------------------------------------------------------ */

  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (revealItems.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
      );

      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Копирование e-mail и всплывающее уведомление
     ------------------------------------------------------------------------ */

  var toast = document.querySelector("[data-toast]");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  function fallbackCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-1000px";
    document.body.appendChild(field);
    field.select();

    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    document.body.removeChild(field);
    return copied;
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy-email]"), function (button) {
    button.addEventListener("click", function () {
      var email = button.getAttribute("data-copy-email") || "";
      if (!email) return;

      function done(ok) {
        showToast(ok ? "E-mail скопирован: " + email : "Не удалось скопировать. Адрес: " + email);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(
          function () {
            done(true);
          },
          function () {
            done(fallbackCopy(email));
          }
        );
      } else {
        done(fallbackCopy(email));
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Текущий год в подвале
     ------------------------------------------------------------------------ */

  Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function (node) {
    node.textContent = String(new Date().getFullYear());
  });
  var tabs = document.querySelectorAll("[data-tabs]");
  tabs.forEach(function (root) {
    var buttons = root.querySelectorAll("[data-tab]");
    var panels = root.querySelectorAll("[data-panel]");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var id = button.getAttribute("data-tab");
        buttons.forEach(function (b) {
          var active = b === button;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        panels.forEach(function (panel) {
          panel.classList.toggle("is-active", panel.getAttribute("data-panel") === id);
        });
        if (history.replaceState) history.replaceState(null, "", "#" + id);
      });
    });
  });

  var initialTab = window.location.hash.replace("#", "");
  if (initialTab) {
    var initialButton = document.querySelector('[data-tab="' + initialTab + '"]');
    if (initialButton) initialButton.click();
  }

  var lightbox = document.querySelector("[data-lightbox-root]");
  if (lightbox) {
    var image = lightbox.querySelector("img");
    document.querySelectorAll("[data-lightbox]").forEach(function (trigger) {
      trigger.addEventListener("click", function (event) {
        event.preventDefault();
        image.src = trigger.getAttribute("data-lightbox") || trigger.getAttribute("src");
        image.alt = trigger.getAttribute("alt") || "";
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
      });
    });
    var close = function () {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      image.removeAttribute("src");
    };
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox || event.target.closest("[data-lightbox-close]")) close();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && lightbox.classList.contains("is-open")) close();
    });
  }

  var filters = document.querySelectorAll("[data-filter-group]");
  filters.forEach(function (group) {
    var buttons = group.querySelectorAll("[data-filter]");
    var targetSelector = group.getAttribute("data-filter-group");
    var items = document.querySelectorAll(targetSelector + " [data-iter]");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var value = button.getAttribute("data-filter");
        buttons.forEach(function (b) { b.classList.toggle("is-active", b === button); });
        items.forEach(function (item) {
          var show = value === "all" || item.getAttribute("data-iter") === value;
          item.hidden = !show;
        });
      });
    });
  });

})();
