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
  var quickNav = document.querySelector("[data-quicknav]");
  var quickNavLinks = quickNav
    ? Array.prototype.slice.call(quickNav.querySelectorAll('a[href^="#"]'))
    : [];
  var allNavLinks = navLinks.concat(quickNavLinks);
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.length > 1 ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function setActiveLink(id) {
    allNavLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (quickNav) {
      var activeQuick = quickNav.querySelector(".mobile-quicknav__link.is-active");
      if (activeQuick && activeQuick.scrollIntoView) {
        var navRect = quickNav.getBoundingClientRect();
        var linkRect = activeQuick.getBoundingClientRect();
        var outside = linkRect.left < navRect.left || linkRect.right > navRect.right;
        if (outside) {
          activeQuick.scrollIntoView({ block: "nearest", inline: "center", behavior: reduceMotion ? "auto" : "smooth" });
        }
      }
    }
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
      { rootMargin: "-35% 0px -50% 0px", threshold: [0, 0.25, 0.5, 1] }
    );

    sections.forEach(function (section) {
      activeObserver.observe(section);
    });
  } else if (sections.length) {
    var onScrollActive = function () {
      var current = sections[0].id;
      sections.forEach(function (section) {
        var rect = section.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.45 && rect.bottom >= window.innerHeight * 0.2) {
          current = section.id;
        }
      });
      setActiveLink(current);
    };
    window.addEventListener("scroll", onScrollActive, { passive: true });
    onScrollActive();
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
     6. Индикатор прогресса чтения и подсказка скролла (mobile UX)
     ------------------------------------------------------------------------ */

  var progressBar = document.querySelector("[data-scroll-progress-bar]");
  var scrollHint = document.querySelector("[data-scroll-hint]");
  var heroSection = document.querySelector(".hero");

  function updateScrollUi() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progressBar) {
      progressBar.style.transform = "scaleX(" + progress + ")";
    }

    if (scrollHint) {
      var hideAt = 80;
      if (heroSection) {
        var heroBottom = heroSection.getBoundingClientRect().bottom;
        hideAt = Math.max(60, window.innerHeight * 0.18);
        if (heroBottom < window.innerHeight - hideAt || window.scrollY > hideAt) {
          scrollHint.classList.add("is-hidden");
        } else {
          scrollHint.classList.remove("is-hidden");
        }
      } else {
        scrollHint.classList.toggle("is-hidden", window.scrollY > hideAt);
      }
    }
  }

  updateScrollUi();
  window.addEventListener("scroll", updateScrollUi, { passive: true });
  window.addEventListener("resize", updateScrollUi);
  window.addEventListener("load", updateScrollUi);

  if (scrollHint) {
    scrollHint.addEventListener("click", function (event) {
      var href = scrollHint.getAttribute("href");
      var target = href && href.charAt(0) === "#" ? document.querySelector(href) : null;
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Текущий год в подвале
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

  /* ------------------------------------------------------------------------
     8. Просмотрщик досок Miro: переключение и масштаб
     ------------------------------------------------------------------------ */
  var miroViewer = document.querySelector("[data-miro-viewer]");
  if (miroViewer) {
    var miroImage = miroViewer.querySelector("[data-miro-image]");
    var miroStage = miroViewer.querySelector("[data-miro-stage]");
    var miroTitle = miroViewer.querySelector("[data-miro-title]");
    var miroDesc = miroViewer.querySelector("[data-miro-desc]");
    var miroValue = miroViewer.querySelector("[data-miro-zoom-value]");
    var miroOriginal = miroViewer.querySelector("[data-miro-original]");
    var miroButtons = Array.prototype.slice.call(miroViewer.querySelectorAll("[data-miro-board]"));
    var miroSources = {};
    var zoomSteps = [100, 125, 150, 200, 250, 300];
    var zoomIndex = 0;

    miroButtons.forEach(function (button) {
      var id = button.getAttribute("data-miro-board");
      if (id && button.getAttribute("data-src")) miroSources[id] = button;
    });

    function setMiroZoom(index) {
      zoomIndex = Math.max(0, Math.min(zoomSteps.length - 1, index));
      if (miroImage) miroImage.style.width = zoomSteps[zoomIndex] + "%";
      if (miroValue) miroValue.textContent = zoomSteps[zoomIndex] + "%";
      if (miroStage) {
        miroStage.scrollTop = 0;
        miroStage.scrollLeft = 0;
      }
    }

    function setMiroBoard(id) {
      var source = miroSources[id];
      if (!source || !miroImage) return;

      miroImage.src = source.getAttribute("data-src");
      miroImage.alt = source.getAttribute("data-alt") || "";
      if (miroTitle) miroTitle.textContent = source.getAttribute("data-title") || "";
      if (miroDesc) miroDesc.textContent = source.getAttribute("data-desc") || "";
      if (miroOriginal) miroOriginal.href = source.getAttribute("data-src");

      miroButtons.forEach(function (button) {
        var active = button.getAttribute("data-miro-board") === id;
        button.classList.toggle("is-active", active);
        if (button.getAttribute("role") === "tab") {
          button.setAttribute("aria-selected", String(active));
        }
      });

      setMiroZoom(0);
    }

    miroButtons.forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        setMiroBoard(button.getAttribute("data-miro-board"));
      });
    });

    var zoomOut = miroViewer.querySelector("[data-miro-zoom-out]");
    var zoomIn = miroViewer.querySelector("[data-miro-zoom-in]");

    if (zoomOut) zoomOut.addEventListener("click", function () { setMiroZoom(zoomIndex - 1); });
    if (zoomIn) zoomIn.addEventListener("click", function () { setMiroZoom(zoomIndex + 1); });

    var initialBoard = window.location.hash.replace("#", "");
    if (initialBoard === "usm" || initialBoard === "cjm") {
      setMiroBoard(initialBoard);
    }

    setMiroZoom(0);
  }

  /* ------------------------------------------------------------------------
     9. Lo-Fi доска прототипа: масштаб
     ------------------------------------------------------------------------ */

  var lofiBoard = document.querySelector("[data-lofi-board]");
  if (lofiBoard) {
    var lofiStage = document.querySelector("[data-lofi-stage]");
    var lofiValue = document.querySelector("[data-lofi-zoom-value]");
    var lofiSteps = [100, 125, 150, 175, 200];
    var lofiIndex = 0;

    function setLofiZoom(index) {
      lofiIndex = Math.max(0, Math.min(lofiSteps.length - 1, index));
      lofiBoard.style.width = lofiSteps[lofiIndex] + "%";
      if (lofiValue) lofiValue.textContent = lofiSteps[lofiIndex] + "%";
      if (lofiStage) lofiStage.scrollTop = 0;
      if (lofiStage) lofiStage.scrollLeft = 0;
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-lofi-zoom-in]"), function (button) {
      button.addEventListener("click", function () { setLofiZoom(lofiIndex + 1); });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-lofi-zoom-out]"), function (button) {
      button.addEventListener("click", function () { setLofiZoom(lofiIndex - 1); });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-lofi-zoom-reset]"), function (button) {
      button.addEventListener("click", function () { setLofiZoom(0); });
    });

    setLofiZoom(0);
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
