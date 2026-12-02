/* ==========================================================================
   NEXORA — main.js
   Navigation, scroll UI, form validation and project modal.
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var scrollBehavior = function () { return reduceMotion.matches ? "auto" : "smooth"; };

  /* ---------- Icons ---------- */
  function initIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }
  initIcons();

  /* ---------- Header, progress, back-to-top, scrollspy ---------- */
  var header = $("#siteHeader");
  var progressBar = $("#scrollProgress");
  var backToTop = $("#backToTop");
  var navLinks = $$(".nav-menu .nav-link");
  var spySections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      if (!id || id.charAt(0) !== "#") return null;
      var el = document.querySelector(id);
      return el ? { link: link, el: el, id: id.slice(1) } : null;
    })
    .filter(Boolean);

  var ticking = false;

  function updateScrollUI() {
    var y = window.pageYOffset || document.documentElement.scrollTop;

    if (header) header.classList.toggle("scrolled", y > 24);

    if (progressBar) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      progressBar.style.transform = "scaleX(" + ratio + ")";
    }

    if (backToTop) backToTop.classList.toggle("show", y > 600);

    var current = spySections.length ? spySections[0].id : "";
    spySections.forEach(function (item) {
      if (item.el.getBoundingClientRect().top <= 150) current = item.id;
    });
    spySections.forEach(function (item) {
      var isActive = item.id === current;
      item.link.classList.toggle("active", isActive);
      if (isActive) item.link.setAttribute("aria-current", "location");
      else item.link.removeAttribute("aria-current");
    });

    ticking = false;
  }

  function requestScrollUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  updateScrollUI();

  /* ---------- Back to top ---------- */
  function scrollTop() {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  }
  if (backToTop) backToTop.addEventListener("click", scrollTop);
  var footerTopBtn = $("#footerTopBtn");
  if (footerTopBtn) footerTopBtn.addEventListener("click", scrollTop);

  /* ---------- Year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile navigation ---------- */
  var navToggle = $("#navToggle");
  var navMenu = $("#navMenu");

  function openMenu() {
    document.body.classList.add("nav-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "true");
      navToggle.setAttribute("aria-label", "Close menu");
    }
  }

  function closeMenu() {
    document.body.classList.remove("nav-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    }
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      if (document.body.classList.contains("nav-open")) closeMenu();
      else openMenu();
    });
  }

  if (navMenu) {
    $$("a", navMenu).forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("nav-open")) closeMenu();
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 1024 && document.body.classList.contains("nav-open")) closeMenu();
  });

  /* ---------- Contact form (frontend demo validation) ---------- */
  var form = $("#contactForm");
  if (form) {
    var success = $("#formSuccess");
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function getFieldError(field) {
      var value = (field.value || "").trim();
      if (field.required && !value) {
        return field.name === "details"
          ? "Please share a little about your project."
          : "This field is required.";
      }
      if (field.name === "email" && value && !emailRe.test(value)) {
        return "Enter a valid email address.";
      }
      if (field.name === "details" && value.length > 0 && value.length < 10) {
        return "A few more details would help (10+ characters).";
      }
      return "";
    }

    function setFieldError(field, message) {
      var wrap = field.closest(".field");
      if (!wrap) return;
      var error = wrap.querySelector(".field-error");
      wrap.classList.toggle("invalid", Boolean(message));
      field.setAttribute("aria-invalid", message ? "true" : "false");
      if (error) error.textContent = message;
    }

    var fields = $$("input, textarea, select", form);

    fields.forEach(function (field) {
      field.addEventListener("blur", function () {
        setFieldError(field, getFieldError(field));
      });
      field.addEventListener("input", function () {
        var wrap = field.closest(".field");
        if (wrap && wrap.classList.contains("invalid")) {
          setFieldError(field, getFieldError(field));
        }
      });
      field.addEventListener("change", function () {
        setFieldError(field, getFieldError(field));
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;

      fields.forEach(function (field) {
        var message = getFieldError(field);
        setFieldError(field, message);
        if (message && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        if (success) success.hidden = true;
        firstInvalid.focus({ preventScroll: true });
        var wrap = firstInvalid.closest(".field");
        if (wrap) {
          wrap.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
        }
        return;
      }

      form.reset();
      fields.forEach(function (field) { setFieldError(field, ""); });

      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
      }
    });
  }

  /* ---------- Project modal ---------- */
  var modal = $("#projectModal");
  if (modal) {
    var modalArt = $("#projectModalArt");
    var modalTitle = $("#projectModalTitle");
    var modalCat = $("#projectModalCat");
    var modalDesc = $("#projectModalDesc");
    var lastFocused = null;

    function setModalOpen(isOpen) {
      modal.classList.toggle("open", isOpen);
      modal.setAttribute("aria-hidden", isOpen ? "false" : "true");
      document.body.classList.toggle("modal-open", isOpen);
    }

    function openModal(card) {
      lastFocused = document.activeElement;
      var art = card.querySelector(".work-art");

      if (modalArt) {
        modalArt.innerHTML = "";
        if (art) modalArt.appendChild(art.cloneNode(true));
      }
      if (modalCat) modalCat.textContent = card.getAttribute("data-category") || "Concept";
      if (modalTitle) modalTitle.textContent = card.getAttribute("data-title") || "Concept project";
      if (modalDesc) modalDesc.textContent = card.getAttribute("data-desc") || "";

      setModalOpen(true);
      var closeBtn = modal.querySelector(".project-modal-close");
      if (closeBtn) window.setTimeout(function () { closeBtn.focus(); }, 60);
    }

    function closeModal() {
      if (!modal.classList.contains("open")) return;
      setModalOpen(false);
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus({ preventScroll: true });
      }
    }

    $$(".work-link").forEach(function (btn) {
      var card = btn.closest(".work-card");
      var title = card && card.getAttribute("data-title");
      if (title) btn.setAttribute("aria-label", "View " + title + " concept");
      btn.addEventListener("click", function () {
        if (card) openModal(card);
      });
    });

    $$("[data-modal-close]", modal).forEach(function (el) {
      el.addEventListener("click", closeModal);
    });

    function trapFocus(e) {
      var focusables = $$(
        'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])',
        modal
      ).filter(function (el) { return el.offsetParent !== null; });

      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", function (e) {
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "Tab") trapFocus(e);
    });
  }
})();
