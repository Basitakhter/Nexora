/* ==========================================================================
   NEXORA — lab.js
   Service filtering, interactive studio (developer / graphics / AI) and FAQ.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function copyText(text, done) {
    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-9999px";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(area);
      done(ok);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        done(true);
      }).catch(fallback);
      return;
    }
    fallback();
  }

  /* ---------- Services filter ---------- */
  (function initServiceFilter() {
    var wrap = document.getElementById("serviceFilter");
    var grid = document.getElementById("servicesGrid");
    if (!wrap || !grid) return;

    var chips = Array.prototype.slice.call(wrap.querySelectorAll(".filter-chip"));
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".service-card"));
    var count = document.getElementById("serviceFilterCount");

    var labels = {
      all: "all",
      marketing: "marketing & SEO",
      development: "development",
      design: "design",
      ai: "AI & automation"
    };

    function applyFilter(filter) {
      var shown = 0;

      chips.forEach(function (chip) {
        var active = chip.getAttribute("data-filter") === filter;
        chip.classList.toggle("is-active", active);
        chip.setAttribute("aria-pressed", active ? "true" : "false");
      });

      cards.forEach(function (card) {
        var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
        var match = filter === "all" || tags.indexOf(filter) !== -1;

        card.classList.remove("is-filter-in");
        card.classList.toggle("is-filtered-out", !match);

        if (match) {
          shown += 1;
          if (!reduceMotion) {
            void card.offsetWidth;
            card.classList.add("is-filter-in");
            window.setTimeout(function () {
              card.classList.remove("is-filter-in");
            }, 480);
          }
        }
      });

      if (count) {
        count.textContent =
          filter === "all"
            ? "Showing all " + shown + " services"
            : "Showing " + shown + " " + (labels[filter] || "") + " services";
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        applyFilter(chip.getAttribute("data-filter") || "all");
      });
    });
  })();

  /* ---------- Studio tabs ---------- */
  (function initStudioTabs() {
    var tablist = document.querySelector(".studio-tabs");
    if (!tablist) return;

    var tabs = Array.prototype.slice.call(tablist.querySelectorAll(".studio-tab"));

    function activate(tab) {
      tabs.forEach(function (item) {
        var active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
        item.tabIndex = active ? 0 : -1;

        var panel = document.getElementById(item.getAttribute("aria-controls"));
        if (!panel) return;
        panel.classList.toggle("is-active", active);
        if (active) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "");
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activate(tab);
      });
    });

    tablist.addEventListener("keydown", function (e) {
      var index = tabs.indexOf(document.activeElement);
      if (index === -1) return;

      var next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(index + 1) % tabs.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];

      if (next) {
        e.preventDefault();
        next.focus();
        activate(next);
      }
    });
  })();

  /* ---------- Developer terminal ---------- */
  (function initTerminal() {
    var body = document.getElementById("terminalBody");
    var progress = document.getElementById("terminalProgress");
    var runBtn = document.getElementById("runBuild");
    if (!body || !runBtn) return;

    var lines = [
      { text: "$ npm run build", cls: "t-accent" },
      { text: "> nexora-studio@1.0.0 build", cls: "t-dim" },
      { text: "> vite build", cls: "t-dim" },
      { text: "", cls: "" },
      { text: "vite v5.2.0 building for production...", cls: "t-dim" },
      { text: "✓ 128 modules transformed.", cls: "t-ok" },
      { text: "dist/index.html                 2.14 kB | gzip:  0.92 kB", cls: "t-dim" },
      { text: "dist/assets/main-8f3c1a.css    18.62 kB | gzip:  4.31 kB", cls: "t-dim" },
      { text: "dist/assets/main-2b7e9d.js     64.18 kB | gzip: 20.05 kB", cls: "t-dim" },
      { text: "✓ built in 1.84s", cls: "t-ok" },
      { text: "", cls: "" },
      { text: "Lighthouse  100 Performance · 100 Accessibility", cls: "t-ok" },
      { text: "            100 Best Practices · 100 SEO", cls: "t-ok" },
      { text: "Deployed to preview — ready to hand over.", cls: "t-accent" }
    ];

    var running = false;

    function idle() {
      body.innerHTML = "";
      var a = document.createElement("span");
      a.className = "t-line t-dim";
      a.textContent = "// Ready when you are.";
      var b = document.createElement("span");
      b.className = "t-line t-dim";
      b.textContent = '// Press "Run the build" to watch a NEXORA handover.';
      body.appendChild(a);
      body.appendChild(b);
    }

    function setProgress(value) {
      if (progress) progress.style.width = value + "%";
    }

    function finish() {
      running = false;
      runBtn.disabled = false;
      runBtn.removeAttribute("aria-busy");
      setProgress(100);
    }

    function runBuild() {
      if (running) return;
      running = true;
      runBtn.disabled = true;
      runBtn.setAttribute("aria-busy", "true");
      body.innerHTML = "";
      setProgress(0);

      if (reduceMotion) {
        lines.forEach(function (line) {
          var row = document.createElement("span");
          row.className = "t-line " + line.cls;
          row.textContent = line.text || "\u00a0";
          body.appendChild(row);
        });
        finish();
        return;
      }

      var index = 0;

      function nextLine() {
        if (index >= lines.length) {
          finish();
          return;
        }

        var line = lines[index];
        var row = document.createElement("span");
        row.className = "t-line " + line.cls;
        body.appendChild(row);
        setProgress(Math.round((index / lines.length) * 100));
        index += 1;

        if (!line.text) {
          row.textContent = "\u00a0";
          window.setTimeout(nextLine, 110);
          return;
        }

        var textNode = document.createTextNode("");
        var caret = document.createElement("span");
        caret.className = "t-caret";
        row.appendChild(textNode);
        row.appendChild(caret);

        var char = 0;
        (function type() {
          if (char < line.text.length) {
            textNode.nodeValue += line.text.charAt(char);
            char += 1;
            window.setTimeout(type, 5);
          } else {
            if (caret.parentNode) caret.parentNode.removeChild(caret);
            window.setTimeout(nextLine, 70);
          }
        })();
      }

      nextLine();
    }

    idle();
    runBtn.addEventListener("click", runBuild);
  })();

  /* ---------- Graphics: palette generator ---------- */
  (function initPalette() {
    var preview = document.getElementById("palettePreview");
    var swatches = document.getElementById("paletteSwatches");
    var note = document.getElementById("paletteNote");
    var shuffle = document.getElementById("shufflePalette");
    var copyCss = document.getElementById("copyPalette");
    if (!preview || !swatches) return;

    var current = [];

    function rand(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function hslToHex(h, s, l) {
      h = ((h % 360) + 360) % 360;
      s /= 100;
      l /= 100;
      var c = (1 - Math.abs(2 * l - 1)) * s;
      var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      var m = l - c / 2;
      var r = 0;
      var g = 0;
      var b = 0;

      if (h < 60) { r = c; g = x; }
      else if (h < 120) { r = x; g = c; }
      else if (h < 180) { g = c; b = x; }
      else if (h < 240) { g = x; b = c; }
      else if (h < 300) { r = x; b = c; }
      else { r = c; b = x; }

      function toHex(v) {
        var out = Math.round((v + m) * 255).toString(16);
        return out.length === 1 ? "0" + out : out;
      }

      return ("#" + toHex(r) + toHex(g) + toHex(b)).toUpperCase();
    }

    function luminance(hex) {
      var r = parseInt(hex.slice(1, 3), 16) / 255;
      var g = parseInt(hex.slice(3, 5), 16) / 255;
      var b = parseInt(hex.slice(5, 7), 16) / 255;

      function channel(v) {
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      }

      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    }

    function inkFor(hex) {
      return luminance(hex) > 0.42 ? "#1F1C18" : "#FFF8F2";
    }

    function render(colors) {
      current = colors;
      preview.style.background =
        "linear-gradient(120deg, " + colors[0].hex + " 0%, " +
        colors[1].hex + " 48%, " + colors[2].hex + " 100%)";

      swatches.innerHTML = "";

      colors.forEach(function (color) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "palette-swatch";
        btn.style.background = color.hex;
        btn.style.color = inkFor(color.hex);
        btn.setAttribute("aria-label", "Copy " + color.role + " colour " + color.hex);

        var hex = document.createElement("span");
        hex.textContent = color.hex;
        var role = document.createElement("small");
        role.textContent = color.role;

        btn.appendChild(hex);
        btn.appendChild(role);

        btn.addEventListener("click", function () {
          copyText(color.hex, function (ok) {
            if (!note) return;
            note.textContent = ok
              ? "Copied " + color.hex + " — " + color.role
              : "Copy blocked. Hex: " + color.hex;
          });
        });

        swatches.appendChild(btn);
      });
    }

    function generate() {
      var base = rand(0, 359);
      var sat = rand(38, 60);
      var colors = [
        { role: "Primary", hex: hslToHex(base, sat, 42) },
        { role: "Secondary", hex: hslToHex(base + rand(22, 42), sat - 8, 50) },
        { role: "Accent", hex: hslToHex(base + rand(150, 210), Math.min(72, sat + 14), 48) },
        { role: "Ink", hex: hslToHex(base, 18, 16) },
        { role: "Paper", hex: hslToHex(base, 34, 94) }
      ];
      render(colors);
      if (note) note.textContent = "Fresh palette generated. Tap a swatch to copy its hex value.";
    }

    var starter = [
      { role: "Primary", hex: "#A9401F" },
      { role: "Secondary", hex: "#5E6B53" },
      { role: "Accent", hex: "#D98B5F" },
      { role: "Ink", hex: "#1F1C18" },
      { role: "Paper", hex: "#F6EDE1" }
    ];

    render(starter);

    if (shuffle) shuffle.addEventListener("click", generate);

    if (copyCss) {
      copyCss.addEventListener("click", function () {
        if (!current.length) return;
        var css = ":root {\n";
        current.forEach(function (color) {
          css += "  --palette-" + color.role.toLowerCase() + ": " + color.hex + ";\n";
        });
        css += "}";

        copyText(css, function (ok) {
          if (note) {
            note.textContent = ok
              ? "CSS variables copied to your clipboard."
              : "Copy blocked. Here are the tokens: " + current.map(function (c) { return c.hex; }).join(", ");
          }
        });
      });
    }
  })();

  /* ---------- AI concept generator ---------- */
  (function initConcept() {
    var industrySelect = document.getElementById("aiIndustry");
    var toneSelect = document.getElementById("aiTone");
    var button = document.getElementById("generateConcept");
    var copyBtn = document.getElementById("copyConcept");
    var eyebrow = document.getElementById("aiEyebrow");
    var headline = document.getElementById("aiHeadline");
    var body = document.getElementById("aiBody");
    var tags = document.getElementById("aiTags");
    var card = document.querySelector(".ai-card");
    if (!industrySelect || !toneSelect || !headline || !body) return;

    var tones = {
      calm: "Calm & clear",
      bold: "Bold & direct",
      warm: "Warm & human",
      premium: "Premium & quiet"
    };

    var industries = {
      fintech: {
        label: "Fintech",
        headlines: {
          calm: "Money, minus the noise.",
          bold: "Banking, without the friction.",
          warm: "Finance that feels human.",
          premium: "Quiet confidence, built in."
        },
        bodies: {
          calm: "A calmer fintech experience built around clarity, speed and trust—from the first screen to the last confirmation.",
          bold: "A decisive fintech product that puts the next action front and centre, with numbers you can read at a glance.",
          warm: "A fintech companion that speaks plainly, explains the why and treats every customer like a person, not a risk score.",
          premium: "A restrained fintech identity where precision, space and small details do the reassuring work."
        },
        tags: ["Clarity", "Trust", "Speed"]
      },
      health: {
        label: "Health & wellness",
        headlines: {
          calm: "A steadier way to feel better.",
          bold: "Health, without the guesswork.",
          warm: "Care that checks in, gently.",
          premium: "Wellness, quietly considered."
        },
        bodies: {
          calm: "A calm health companion with gentle nudges, clear language and a rhythm that fits real life.",
          bold: "A health product that turns intentions into actions with one obvious next step every day.",
          warm: "A wellness experience that feels supportive, not clinical—human words, human pace, human progress.",
          premium: "A considered wellness brand built on restraint, quality and details you feel more than see."
        },
        tags: ["Care", "Calm", "Habit"]
      },
      commerce: {
        label: "E-commerce",
        headlines: {
          calm: "Shopping that gets out of the way.",
          bold: "Buy faster. Come back sooner.",
          warm: "A shop that remembers you.",
          premium: "Fewer things. Chosen well."
        },
        bodies: {
          calm: "An editorial commerce experience with product pages that breathe and a checkout that steps aside.",
          bold: "A high-conviction storefront that makes the best product obvious and the path to buying effortless.",
          warm: "A retail experience that feels like a good shop assistant—helpful, calm and quick to understand you.",
          premium: "A curated commerce identity where fewer, better products carry the whole story."
        },
        tags: ["Browse", "Basket", "Repeat"]
      },
      saas: {
        label: "SaaS & software",
        headlines: {
          calm: "Clear work, fewer tabs.",
          bold: "Ship decisions, not dashboards.",
          warm: "Software that works with you.",
          premium: "Complex power, quietly held."
        },
        bodies: {
          calm: "A calmer product interface that surfaces the decisions that matter and hides the noise.",
          bold: "A software product built to move fast without losing the thread—loud where it counts, silent everywhere else.",
          warm: "A SaaS experience that talks like a colleague, explains its reasoning and earns trust screen by screen.",
          premium: "A precise software identity for teams who value clarity, craft and long-term confidence."
        },
        tags: ["Clarity", "Flow", "Insight"]
      },
      studio: {
        label: "Architecture & design",
        headlines: {
          calm: "Space that speaks softly.",
          bold: "Structure with a point of view.",
          warm: "Built around how people live.",
          premium: "Material, light and silence."
        },
        bodies: {
          calm: "A quiet studio identity built around material, contrast and light, with room for the work to speak.",
          bold: "A structural brand system with confidence in its lines, its language and the work it refuses to hide.",
          warm: "A design practice presented through the people, places and small rituals that make a project feel lived in.",
          premium: "An architecture brand where restraint, grain and proportion carry more weight than words."
        },
        tags: ["Material", "Light", "Form"]
      }
    };

    function currentCopy() {
      var industry = industries[industrySelect.value] || industries.fintech;
      var toneKey = tones[toneSelect.value] ? toneSelect.value : "calm";
      return {
        industry: industry,
        tone: toneKey,
        headline: industry.headlines[toneKey],
        body: industry.bodies[toneKey]
      };
    }

    function refresh() {
      var data = currentCopy();

      if (eyebrow) eyebrow.textContent = data.industry.label + " · " + tones[data.tone];
      headline.textContent = data.headline;
      body.textContent = data.body;

      if (tags) {
        tags.innerHTML = "";
        data.industry.tags.forEach(function (tag) {
          var span = document.createElement("span");
          span.textContent = tag;
          tags.appendChild(span);
        });
      }

      if (card && !reduceMotion) {
        card.classList.remove("is-refreshing");
        void card.offsetWidth;
        card.classList.add("is-refreshing");
      }
    }

    if (button) button.addEventListener("click", refresh);
    [industrySelect, toneSelect].forEach(function (select) {
      select.addEventListener("change", refresh);
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var data = currentCopy();
        copyText(data.headline + "\n\n" + data.body, function (ok) {
          copyBtn.setAttribute(
            "aria-label",
            ok ? "Concept copied to clipboard" : "Could not copy the concept"
          );
        });
      });
    }
  })();

  /* ---------- FAQ accordion (one open at a time) ---------- */
  (function initFaq() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
    if (!items.length) return;

    items.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      });
    });
  })();
})();
