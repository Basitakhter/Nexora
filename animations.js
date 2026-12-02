/* ==========================================================================
   NEXORA — animations.js
   GSAP entrance + scroll animations, stat counters, process progress.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Stat counters (works with or without GSAP) ---------- */
  function initCounters() {
    var counters = document.querySelectorAll("[data-count]");
    if (!counters.length) return;

    function runCounter(el) {
      var target = parseFloat(el.getAttribute("data-count")) || 0;
      var suffix = el.getAttribute("data-suffix") || "";

      if (reduceMotion) {
        el.textContent = target + suffix;
        return;
      }

      var duration = 1600;
      var start = null;

      function step(now) {
        if (start === null) start = now;
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(counters, runCounter);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    Array.prototype.forEach.call(counters, function (el) { observer.observe(el); });
  }

  initCounters();

  /* ---------- GSAP ------------------------------------------------ */
  if (!window.gsap) return;

  gsap.registerPlugin(ScrollTrigger);

  if (reduceMotion) {
    // Respect the user's preference: leave everything in its final state.
    gsap.set("[data-reveal], [data-stagger] > *", { clearProps: "all" });
    return;
  }

  /* Hero entrance */
  var heroTitleLines = document.querySelectorAll(".hero-title .line > span");

  if (heroTitleLines.length) {
    var tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1 } });

    tl.from(".hero-eyebrow", { y: 20, autoAlpha: 0, duration: 0.7 })
      .from(heroTitleLines, { yPercent: 120, autoAlpha: 0, stagger: 0.12, duration: 1.1 }, "-=0.35")
      .from(".hero-sub", { y: 24, autoAlpha: 0, duration: 0.8 }, "-=0.72")
      .from(".hero-actions > *", { y: 18, autoAlpha: 0, stagger: 0.1, duration: 0.6 }, "-=0.55")
      .from(".hero-meta", { y: 18, autoAlpha: 0, duration: 0.6 }, "-=0.4")
      .from(".hero-photo-main", { y: 28, autoAlpha: 0, duration: 1.2, ease: "power2.out" }, "-=1.1")
      .from(".hero-photo-small, .hero-note, .hero-mini-card", { y: 20, autoAlpha: 0, stagger: 0.12, duration: 0.7 }, "-=0.8");
  }

  /* Generic reveals */
  gsap.utils.toArray("[data-reveal]").forEach(function (el) {
    gsap.from(el, {
      y: 42,
      autoAlpha: 0,
      duration: 0.95,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });

  /* Staggered groups */
  gsap.utils.toArray("[data-stagger]").forEach(function (group) {
    var items = Array.prototype.slice.call(group.children).filter(function (child) {
      return !child.classList.contains("process-line");
    });
    if (!items.length) return;

    gsap.from(items, {
      y: 38,
      autoAlpha: 0,
      duration: 0.85,
      stagger: 0.08,
      ease: "power3.out",
      scrollTrigger: { trigger: group, start: "top 86%", once: true }
    });
  });

  /* Ambient hero parallax on scroll */
  gsap.utils.toArray(".float-shape").forEach(function (shape, i) {
    gsap.to(shape, {
      yPercent: i % 2 === 0 ? -22 : 16,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
  });

  gsap.to(".hero-grid", {
    yPercent: 6,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });

  /* Process timeline progress */
  var processSteps = document.querySelector(".process-steps");
  var processProgress = document.querySelector(".process-progress");

  if (processSteps && processProgress) {
    var mm = gsap.matchMedia();

    mm.add("(min-width: 1025px)", function () {
      gsap.fromTo(
        processProgress,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: processSteps,
            start: "top 76%",
            end: "bottom 62%",
            scrub: 0.6
          }
        }
      );
    });

    mm.add("(max-width: 1024px)", function () {
      gsap.fromTo(
        processProgress,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: processSteps,
            start: "top 78%",
            end: "bottom 68%",
            scrub: 0.6
          }
        }
      );
    });
  }

  /* Marquees pause when page hidden to save cycles */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) gsap.globalTimeline.pause();
    else gsap.globalTimeline.resume();
  });
})();
