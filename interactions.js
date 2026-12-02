/* ==========================================================================
   NEXORA — interactions.js
   Custom cursor, magnetic buttons, card tilt and hero pointer parallax.
   ========================================================================== */
(function () {
  "use strict";

  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktopWide = window.matchMedia("(min-width: 1025px)");
  var desktop = finePointer.matches && !reduceMotion.matches;

  if (!desktop) return;

  /* ---------- Custom cursor ---------- */
  var dot = document.querySelector(".cursor-dot");
  var ring = document.querySelector(".cursor-ring");

  if (dot && ring) {
    document.body.classList.add("has-cursor");

    var mouseX = window.innerWidth / 2;
    var mouseY = window.innerHeight / 2;
    var ringX = mouseX;
    var ringY = mouseY;

    window.addEventListener(
      "mousemove",
      function (e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
        document.body.classList.add("cursor-active");
        dot.style.transform = "translate3d(" + mouseX + "px," + mouseY + "px,0) translate(-50%,-50%)";
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", function () {
      document.body.classList.remove("cursor-active");
    });
    document.addEventListener("mouseenter", function () {
      document.body.classList.add("cursor-active");
    });

    // Eased outer ring
    (function ringLoop() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.transform = "translate3d(" + ringX + "px," + ringY + "px,0) translate(-50%,-50%)";
      window.requestAnimationFrame(ringLoop);
    })();

    var hoverTargets = document.querySelectorAll(
      "a, button, .work-card, .service-card, .tech-pill, .nav-link, input, textarea, select, .select-wrap"
    );

    hoverTargets.forEach(function (el) {
      el.addEventListener("mouseenter", function () { ring.classList.add("hover"); });
      el.addEventListener("mouseleave", function () { ring.classList.remove("hover"); });
    });
  }

  /* ---------- Magnetic buttons ---------- */
  var magneticEls = document.querySelectorAll(".magnetic");

  magneticEls.forEach(function (el) {
    var strength = 0.26;

    el.addEventListener("mousemove", function (e) {
      var rect = el.getBoundingClientRect();
      var x = e.clientX - rect.left - rect.width / 2;
      var y = e.clientY - rect.top - rect.height / 2;
      el.style.transition = "transform 0.12s ease-out";
      el.style.transform = "translate(" + x * strength + "px," + y * strength + "px)";
    });

    el.addEventListener("mouseleave", function () {
      el.style.transition = "transform 0.5s cubic-bezier(0.22,1,0.36,1)";
      el.style.transform = "translate(0,0)";
    });
  });

  /* ---------- Card tilt + spotlight ---------- */
  var tiltEls = document.querySelectorAll(".tilt");

  tiltEls.forEach(function (el) {
    el.addEventListener("mousemove", function (e) {
      var rect = el.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      var rotateX = (0.5 - py) * 6;
      var rotateY = (px - 0.5) * 7;

      el.style.transition = "transform 0.12s ease-out";
      el.style.transform =
        "perspective(1000px) rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) translateY(-3px)";
      el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    });

    el.addEventListener("mouseleave", function () {
      el.style.transition = "transform 0.55s cubic-bezier(0.22,1,0.36,1)";
      el.style.transform = "";
    });
  });

  /* ---------- Hero pointer parallax ----------
     Delayed until the GSAP entrance finishes so we don't fight its transforms. */
  var heroVisual = document.querySelector(".hero-visual");

  if (heroVisual && desktopWide.matches) {
    var layers = heroVisual.querySelectorAll("[data-depth]");
    var targetX = 0;
    var targetY = 0;
    var currentX = 0;
    var currentY = 0;
    var active = false;

    heroVisual.addEventListener(
      "mousemove",
      function (e) {
        var rect = heroVisual.getBoundingClientRect();
        targetX = (e.clientX - rect.left) / rect.width - 0.5;
        targetY = (e.clientY - rect.top) / rect.height - 0.5;
      },
      { passive: true }
    );

    heroVisual.addEventListener("mouseleave", function () {
      targetX = 0;
      targetY = 0;
    });

    function parallaxLoop() {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;

      layers.forEach(function (layer) {
        var depth = parseFloat(layer.getAttribute("data-depth")) || 10;
        layer.style.transform =
          "translate3d(" + (currentX * depth).toFixed(2) + "px," + (currentY * depth).toFixed(2) + "px,0)";
      });

      window.requestAnimationFrame(parallaxLoop);
    }

    window.setTimeout(function () {
      if (!active) {
        active = true;
        parallaxLoop();
      }
    }, 3400);
  }
})();
