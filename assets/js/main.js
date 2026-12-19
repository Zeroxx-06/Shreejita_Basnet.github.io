/* ============================================================================
   MAIN — composition of the experience
   ----------------------------------------------------------------------------
   - Applies js/config.js everywhere (single source of truth).
   - Builds the 18-milestone timeline + the letters between them.
   - Scroll-triggered reveals (IntersectionObserver — no scroll hijacking).
   - Timeline & page progress, navigation, scroll-to-top.
   - Age-18 finale (golden butterflies), celebration confetti.
   - The last-letter modal, replay control, optional background music.
   ============================================================================ */

(function () {
  "use strict";

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function fill(str) {
    return String(str == null ? "" : str)
      .replace(/\{name\}/g, SITE.herName)
      .replace(/\{shortname\}/g, SITE.nameShort);
  }

  /* =====================================================================
     1. APPLY CONFIGURATION
  ===================================================================== */
  function applyConfig() {
    document.title = fill(SITE.siteTitle);

    $$("[data-cfg]").forEach(function (el) {
      const key = el.getAttribute("data-cfg");
      const map = {
        nameShort: SITE.nameShort,
        heroEyebrow: SITE.hero.eyebrow,
        heroSubtitle: SITE.hero.subtitle,
        heroDedication: fill(SITE.hero.dedication),
        scrollCue: SITE.hero.scrollCue,
        storyEyebrow: SITE.storyHead.eyebrow,
        storyTitle: SITE.storyHead.title,
        storySubtitle: SITE.storyHead.subtitle,
        finaleEyebrow: SITE.finale.eyebrow,
        finaleTitleTop: SITE.finale.titleTop,
        celebrationSubtitle: SITE.celebration.subtitle,
        replayButton: SITE.celebration.replayButton,
        letterButton: SITE.celebration.letterButton,
        finalLetterEyebrow: SITE.finalLetter.eyebrow,
        finalLetterTitle: SITE.finalLetter.title,
        footerLine1: fill(SITE.footer.line1),
        footerLine2: fill(SITE.footer.line2)
      };
      if (key in map) el.innerHTML = fill(map[key]);
    });

    $$("[data-cfg-html]").forEach(function (el) {
      const key = el.getAttribute("data-cfg-html");
      if (key === "finaleTitleMain") el.innerHTML = fill(SITE.finale.titleMain);
      if (key === "celebrationTitle") el.innerHTML = fill(SITE.celebration.title);
    });

    // Hero title lines
    const heroTitle = $("#hero-title");
    if (heroTitle) {
      heroTitle.innerHTML = SITE.hero.titleLines.map(function (line) {
        return '<span class="line reveal-seq">' + fill(line) + "</span>";
      }).join("");
    }

    // Finale lines
    const finaleLines = $("#finale-lines");
    if (finaleLines) {
      finaleLines.innerHTML = SITE.finale.lines.map(function (l) {
        return '<p class="finale-line reveal">' + fill(l) + "</p>";
      }).join("");
    }

    // Last-letter modal body
    const modalBody = $("#modal-body");
    if (modalBody) {
      modalBody.innerHTML = SITE.finalLetter.lines.map(function (l) {
        return l === "" ? '<p class="modal-gap"></p>' : '<p class="modal-line">' + fill(l) + "</p>";
      }).join("");
    }
    const sig = $("#modal-signature");
    if (sig) sig.textContent = fill(SITE.finalLetter.signature);
  }

  /* =====================================================================
     2. BUILD THE TIMELINE (18 milestones + letters)
  ===================================================================== */
  const letterIds = [];
  function buildTimeline() {
    const wrap = $("#timeline");
    if (!wrap) return;

    const lettersByAfter = {};
    SITE.letters.forEach(function (L) {
      (lettersByAfter[L.after] = lettersByAfter[L.after] || []).push(L);
    });

    let sideLeft = true; // first milestone starts left

    SITE.ages.forEach(function (a) {
      // ---- milestone ----
      const num = String(a.age).padStart(2, "0");
      const art = document.createElement("article");
      art.className = "milestone " + (sideLeft ? "m-left" : "m-right") + (a.age === 17 ? " m-pre-finale" : "");
      art.id = "age-" + a.age;

      let mediaHTML;
      if (a.photo) {
        const url = "assets/photos/" + a.photo;
        mediaHTML =
          '<figure class="photo-pair">' +
            '<div class="p-original reveal">' +
              '<img src="' + url + '" alt="' + (a.alt || "") + '" loading="lazy" decoding="async">' +
              "<figcaption>Original</figcaption>" +
            "</div>" +
            '<div class="p-pixel reveal">' +
              '<canvas class="pixel-canvas" aria-label="Pixel memory miniature of the photograph"></canvas>' +
              "<figcaption>Pixel memory</figcaption>" +
            "</div>" +
            '<figcaption class="pair-caption reveal">' +
              '<button class="p-toggle" aria-pressed="false"><span class="pt-label">View pixel memory</span></button>' +
            "</figcaption>" +
          "</figure>";
      } else {
        mediaHTML =
          '<figure class="motif-tile reveal">' +
            '<canvas class="motif-canvas" role="img" aria-label="A pixel-art memory illustration for age ' + a.age + '"></canvas>' +
            "<figcaption>Pixel memory · age " + num + "</figcaption>" +
          "</figure>";
      }

      art.innerHTML =
        '<div class="m-ghost" aria-hidden="true">' + num + "</div>" +
        '<div class="m-media">' + mediaHTML + "</div>" +
        '<div class="m-text reveal">' +
          '<div class="m-age"><span class="m-age-word">AGE</span><span class="m-num">' + num + "</span></div>" +
          '<h3 class="m-title">' + a.title + "</h3>" +
          '<p class="m-copy">' + a.text + "</p>" +
        "</div>";

      wrap.appendChild(art);
      sideLeft = !sideLeft;

      // Pixel engine
      if (a.photo) {
        const canvas = $(".pixel-canvas", art);
        PixelArt.attachPixelFromURL("assets/photos/" + a.photo, canvas, a.alt, a.age);
        const img = $(".p-original img", art);
        img.addEventListener("error", function () {
          // Photo missing at runtime — degrade to the motif tile gracefully
          const pair = $(".photo-pair", art);
          if (pair) pair.classList.add("photo-missing");
          const motif = document.createElement("figure");
          motif.className = "motif-tile reveal in-view";
          motif.innerHTML =
            '<canvas class="motif-canvas" role="img" aria-label="A pixel-art memory illustration for age ' + a.age + '"></canvas>' +
            "<figcaption>Pixel memory · age " + num + "</figcaption>";
          PixelArt.renderMotif($(".motif-canvas", motif), a.age);
          const media = $(".m-media", art);
          if (media) {
            media.innerHTML = "";
            media.appendChild(motif);
          }
        });
      } else {
        PixelArt.renderMotif($(".motif-canvas", art), a.age);
      }

      // ---- letters that follow this age ----
      const letters = lettersByAfter[a.age] || [];
      letters.forEach(function (L) {
        letterIds.push(L.id);
        const sec = document.createElement("section");
        sec.className = "letter letter--" + (L.variant || "ivory");
        sec.id = L.id;
        sec.innerHTML =
          '<div class="letter-inner">' +
            '<p class="eyebrow reveal">' + L.eyebrow + "</p>" +
            '<h3 class="letter-title reveal">' + L.title + "</h3>" +
            '<div class="letter-lines">' +
              L.lines.map(function (line, i) {
                return '<p class="letter-line reveal" style="transition-delay:' + (i * 90) + 'ms">' + line + "</p>";
              }).join("") +
            "</div>" +
            '<p class="letter-sign reveal">' + fill(L.signature) + "</p>" +
          "</div>";
        wrap.appendChild(sec);
      });
    });

    buildFinalePhoto();
  }

  /* Age-18 finale shows the best current photograph + its pixel memory */
  function buildFinalePhoto() {
    const holder = $("#finale-photo");
    if (!holder) return;
    const last = SITE.ages[SITE.ages.length - 1];
    if (!last || !last.photo) { holder.style.display = "none"; return; }

    const url = "assets/photos/" + last.photo;
    holder.innerHTML =
      '<figure class="photo-pair finale-pair">' +
        '<div class="p-original">' +
          '<img src="' + url + '" alt="' + (last.alt || "") + '" loading="lazy" decoding="async">' +
          "<figcaption>Original</figcaption>" +
        "</div>" +
        '<div class="p-pixel">' +
          '<canvas class="pixel-canvas" aria-label="Pixel memory miniature of the photograph"></canvas>' +
          "<figcaption>Pixel memory</figcaption>" +
        "</div>" +
      "</figure>";

    PixelArt.attachPixelFromURL(url, $(".pixel-canvas", holder), last.alt, 18);
    const img = $(".p-original img", holder);
    img.addEventListener("error", function () {
      holder.style.display = "none";
    });
  }

  /* Photo / pixel toggle */
  function bindToggles() {
    $$(".p-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const pair = btn.closest(".photo-pair");
        if (!pair) return;
        const on = pair.classList.toggle("pixel-mode");
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        const label = $(".pt-label", btn);
        if (label) label.textContent = on ? "View original photo" : "View pixel memory";
      });
    });
  }

  /* =====================================================================
     3. SCROLL REVEALS
  ===================================================================== */
  function initReveals() {
    const els = $$(".reveal, .reveal-seq");
    if (reduced.matches || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });

    // Butterfly moments at selected milestones
    const marks = $$(".milestone");
    const mio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const age = parseInt(entry.target.id.replace("age-", ""), 10);
        if ([4, 11, 17].indexOf(age) !== -1 && window.Butterflies) {
          window.Butterflies.burst(2);
        }
        mio.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    marks.forEach(function (m) { mio.observe(m); });

    // Golden butterflies during the age-18 finale
    const finale = $("#finale");
    if (finale && window.Butterflies) {
      const fio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          window.Butterflies.setGolden(entry.isIntersecting);
          if (entry.isIntersecting) window.Butterflies.burst(6);
        });
      }, { threshold: 0.3 });
      fio.observe(finale);
    }
  }

  /* =====================================================================
     4. PROGRESS + NAVIGATION
  ===================================================================== */
  function initProgress() {
    const fillEl = $("#timeline-fill");
    const bar = $("#progress-bar");
    const nav = $("#nav");
    const toTop = $("#to-top");
    const timeline = $("#timeline");
    let ticking = false;

    function update() {
      ticking = false;
      const y = window.scrollY || document.documentElement.scrollTop;
      const vh = window.innerHeight;
      const docH = document.documentElement.scrollHeight - vh;

      if (bar) bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, y / (docH || 1))) + ")";
      if (nav) nav.classList.toggle("scrolled", y > 40);
      if (toTop) toTop.classList.toggle("visible", y > 700);

      if (fillEl && timeline) {
        const r = timeline.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.55 - r.top) / (r.height || 1)));
        fillEl.style.transform = "scaleY(" + p + ")";
      }
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function initNav() {
    // Smooth scrolling for nav links (keeps native scrolling intact)
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        const id = a.getAttribute("href").slice(1);
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", "#" + id);
      });
    });

    const toTop = $("#to-top");
    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduced.matches ? "auto" : "smooth" });
      });
    }
  }

  /* =====================================================================
     5. THE LAST LETTER — modal
  ===================================================================== */
  function initModal() {
    const modal = $("#letter-modal");
    const openBtn = $("#last-letter-btn");
    const closeBtn = $("#modal-close");
    const backdrop = $("#modal-backdrop");
    if (!modal || !openBtn) return;
    let lastFocus = null;

    function open() {
      lastFocus = document.activeElement;
      modal.hidden = false;
      requestAnimationFrame(function () { modal.classList.add("open"); });
      document.body.classList.add("modal-lock");
      if (closeBtn) closeBtn.focus();
    }
    function close() {
      modal.classList.remove("open");
      document.body.classList.remove("modal-lock");
      setTimeout(function () { modal.hidden = true; }, 350);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    openBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (backdrop) backdrop.addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) close();
    });
  }

  /* =====================================================================
     6. REPLAY + CONFETTI + OPTIONAL MUSIC
  ===================================================================== */
  function initReplay() {
    const btn = $("#replay-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduced.matches ? "auto" : "smooth" });
      if (window.Butterflies) window.Butterflies.burst(4);
      // The intro video intentionally does NOT replay.
    });
  }

  function initConfetti() {
    const canvas = $("#confetti");
    const section = $("#birthday");
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    let running = false, rafId = 0, parts = [], stopAt = 0, startedOnce = false;
    const COLORS = ["#d9a94e", "#e3b45f", "#f4c9c4", "#e6d3ac", "#cbb8d9", "#fdf6e6"];

    function sizeCanvas() {
      const r = section.getBoundingClientRect();
      canvas.width = r.width;
      canvas.height = r.height;
    }

    function spawn(n) {
      for (let i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * canvas.width,
          y: -20 - Math.random() * canvas.height * 0.3,
          w: 5 + Math.random() * 6,
          h: 8 + Math.random() * 8,
          vy: 40 + Math.random() * 70,
          vx: -20 + Math.random() * 40,
          rot: Math.random() * Math.PI,
          vr: (-1 + Math.random() * 2) * 2.4,
          sway: Math.random() * Math.PI * 2,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          a: 0.9
        });
      }
    }

    function loop(t) {
      if (!running) return;
      rafId = requestAnimationFrame(loop);
      if (document.hidden) return;
      const dt = 1 / 60;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (performance.now() < stopAt && parts.length < 160) spawn(4);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.sway += dt * 2;
        p.x += (p.vx + Math.sin(p.sway) * 26) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y > canvas.height + 30) { parts.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.a;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (performance.now() > stopAt && parts.length === 0) {
        running = false;
        cancelAnimationFrame(rafId);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    function start() {
      if (startedOnce || reduced.matches) return;
      startedOnce = true;
      sizeCanvas();
      running = true;
      stopAt = performance.now() + 9000;
      spawn(80);
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener("resize", function () {
      if (!running) sizeCanvas();
    });

    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) start();
      });
    }, { threshold: 0.25 });
    io.observe(section);
  }

  function initSound() {
    const btn = $("#sound-toggle");
    if (!btn || !SITE.backgroundAudio) return; // stays hidden when no music configured
    const audio = new Audio();
    audio.src = SITE.backgroundAudio.replace(/#/g, "%23").replace(/ /g, "%20");
    audio.loop = true;
    audio.preload = "none";
    audio.volume = 0;
    let on = false, ramp = 0;

    function fade(target) {
      cancelAnimationFrame(ramp);
      const from = audio.volume;
      const t0 = performance.now();
      (function step(t) {
        const p = Math.min(1, (t - t0) / 900);
        audio.volume = Math.max(0, Math.min(1, from + (target - from) * p));
        if (p < 1) ramp = requestAnimationFrame(step);
      })(t0);
    }

    btn.hidden = false;
    btn.addEventListener("click", function () {
      on = !on;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("on", on);
      if (on) {
        const p = audio.play();
        if (p && p.catch) p.catch(function () { on = false; btn.classList.remove("on"); btn.setAttribute("aria-pressed", "false"); });
        fade(0.75);
      } else {
        fade(0);
      }
    });
  }

  /* =====================================================================
     BOOT
  ===================================================================== */
  document.addEventListener("DOMContentLoaded", function () {
    applyConfig();
    buildTimeline();
    bindToggles();
    initReveals();
    initProgress();
    initNav();
    initModal();
    initReplay();
    initConfetti();
    initSound();

    if (window.Butterflies) window.Butterflies.init();
  });
})();
