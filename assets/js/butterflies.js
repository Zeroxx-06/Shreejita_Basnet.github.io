/* ============================================================================
   BUTTERFLY SYSTEM
   ----------------------------------------------------------------------------
   Two fixed canvas layers (far background + near foreground).
   Butterflies are drawn procedurally: bezier wings that flap naturally,
   curved organic flight paths, glowing trails, depth, and scroll reaction.
   - Respects prefers-reduced-motion (system stays idle).
   - Pauses when the tab is hidden.
   - Caps counts on small screens to protect performance.
   ============================================================================ */

window.Butterflies = (function () {
  "use strict";

  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Warm, muted palette — champagne gold, blush, lavender, ivory pearl, peach */
  const PALETTE = [
    { wingA: "#f2d490", wingB: "#d9a94e", body: "#9a7434" }, // champagne gold
    { wingA: "#f4c9c4", wingB: "#dfa097", body: "#a9766d" }, // blush
    { wingA: "#d3c2e3", wingB: "#ab8fc6", body: "#7e6894" }, // lavender
    { wingA: "#f8efdd", wingB: "#e6d3ac", body: "#a68d5f" }, // ivory pearl
    { wingA: "#f6dcc4", wingB: "#e0ab84", body: "#a97f5c" }  // peach
  ];
  const GOLD_MODE = [
    { wingA: "#f7dfa4", wingB: "#d9a94e", body: "#8f6c2a" },
    { wingA: "#fbeec6", wingB: "#e3b45f", body: "#8f6c2a" },
    { wingA: "#f4cf9a", wingB: "#c9973f", body: "#7d5c22" }
  ];

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  const isMobile = function () { return window.innerWidth < 768; };

  /* ------------------------------------------------------------------ */
  class Butterfly {
    constructor(layer, opts) {
      this.layer = layer;
      this.reset(opts);
    }

    reset(opts) {
      const w = window.innerWidth, h = window.innerHeight;
      opts = opts || {};
      const isCrosser = !!opts.crosser;
      const golden = !!opts.golden;

      this.golden = golden;
      this.crosser = isCrosser;
      this.depth = this.layer.kind === "back" ? rand(0.15, 0.5) : rand(0.6, 1);
      const baseSize = this.layer.kind === "back" ? rand(9, 14) : rand(16, 30);
      this.size = baseSize * (0.85 + this.depth * 0.4) * (isCrosser ? 1.15 : 1);

      // Spawn just outside a random edge, or at a provided point (burst)
      if (opts.x !== undefined) {
        this.x = opts.x; this.y = opts.y;
      } else if (isCrosser) {
        this.x = Math.random() < 0.5 ? -60 : w + 60;
        this.y = rand(h * 0.12, h * 0.75);
      } else {
        const edge = (Math.random() * 4) | 0;
        if (edge === 0) { this.x = rand(0, w); this.y = -40; }
        else if (edge === 1) { this.x = w + 40; this.y = rand(0, h); }
        else if (edge === 2) { this.x = rand(0, w); this.y = h + 40; }
        else { this.x = -40; this.y = rand(0, h); }
      }

      const targetX = rand(w * 0.1, w * 0.9);
      const targetY = rand(h * 0.1, h * 0.8);
      const ang = Math.atan2(targetY - this.y, targetX - this.x);
      const speed = isCrosser ? rand(60, 90) : rand(14, 30) * (0.7 + this.depth * 0.6);
      this.vx = Math.cos(ang) * speed;
      this.vy = Math.sin(ang) * speed;

      this.flapSpeed = rand(9, 14) * (isCrosser ? 1.25 : 1);
      this.phase = rand(0, Math.PI * 2);
      this.wobFreq = rand(0.4, 1.1);
      this.wobAmp = rand(18, 40);
      this.wobPhase = rand(0, Math.PI * 2);
      this.t = 0;

      this.color = pick(golden ? GOLD_MODE : PALETTE);

      // Lifecycle — appear, wander, fade away naturally
      this.life = isCrosser ? rand(7, 11) : rand(9, 17);
      this.maxLife = this.life;
      this.alpha = 0;
      this.trail = [];
      this.trailTimer = 0;
      this.heading = ang;
    }

    update(dt, scrollDelta) {
      this.t += dt;
      // Organic steering — gentle curved flight
      const sway = Math.sin(this.t * this.wobFreq + this.wobPhase);
      const lift = Math.cos(this.t * this.wobFreq * 0.8 + this.wobPhase * 1.3);
      this.vx += sway * this.wobAmp * dt;
      this.vy += lift * this.wobAmp * 0.55 * dt - Math.sin(this.t * 2.2) * 6 * dt;

      // React to page scroll (parallax by depth)
      if (scrollDelta) {
        this.y += scrollDelta * (this.layer.kind === "back" ? 0.12 : 0.35);
      }

      // Integrate
      const sp = Math.hypot(this.vx, this.vy);
      const maxSp = this.crosser ? 95 : 46;
      if (sp > maxSp) { this.vx *= maxSp / sp; this.vy *= maxSp / sp; }
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Smooth heading
      const target = Math.atan2(this.vy, this.vx);
      let d = target - this.heading;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.heading += d * Math.min(1, dt * 6);

      // Wing flap (faster when flying fast)
      this.phase += this.flapSpeed * dt * (0.8 + sp / 90);

      // Lifecycle & fade
      this.life -= dt;
      const fadeIn = Math.min(1, (this.maxLife - this.life) / 1.6);
      const fadeOut = Math.min(1, Math.max(0, this.life / 1.8));
      this.alpha = Math.min(fadeIn, fadeOut) * (this.layer.kind === "back" ? 0.55 : 0.85);

      // Trail
      this.trailTimer += dt;
      if (this.trailTimer > 0.12 && this.alpha > 0.3) {
        this.trailTimer = 0;
        this.trail.push({ x: this.x, y: this.y, a: this.alpha, s: this.size * 0.16 });
        if (this.trail.length > 9) this.trail.shift();
      }
      for (const p of this.trail) p.a *= 0.94;

      // Respawn when dead or far outside
      const w = window.innerWidth, h = window.innerHeight;
      if (this.life <= 0 || this.x < -140 || this.x > w + 140 || this.y < -160 || this.y > h + 160) {
        this.reset({ crosser: false, golden: this.golden && Math.random() < 0.7 });
      }
    }

    draw(ctx) {
      if (this.alpha <= 0.01) return;
      const s = this.size;
      const flap = 0.28 + 0.72 * Math.abs(Math.sin(this.phase));

      // Glowing trail dots
      for (const p of this.trail) {
        if (p.a <= 0.02) continue;
        ctx.beginPath();
        ctx.fillStyle = this.layer.kind === "back"
          ? "rgba(214,183,120," + (p.a * 0.14).toFixed(3) + ")"
          : "rgba(226,196,130," + (p.a * 0.20).toFixed(3) + ")";
        ctx.arc(p.x, p.y, Math.max(0.6, p.s * p.a), 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft halo
      const halo = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, s * 1.5);
      halo.addColorStop(0, "rgba(240,214,150," + (0.10 * this.alpha).toFixed(3) + ")");
      halo.addColorStop(1, "rgba(240,214,150,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(this.x, this.y, s * 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.heading);
      ctx.globalAlpha = this.alpha;

      // Wings — two lobes per side, scaled by the flap factor
      const c = this.color;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(1, side * flap);
        const g = ctx.createLinearGradient(0, 0, s * 0.2, -s * 0.9);
        g.addColorStop(0, c.wingA);
        g.addColorStop(1, c.wingB);
        ctx.fillStyle = g;

        // Fore wing
        ctx.beginPath();
        ctx.moveTo(s * 0.06, 0);
        ctx.bezierCurveTo(s * 0.34, -s * 0.16, s * 0.52, -s * 0.62, s * 0.16, -s * 0.88);
        ctx.bezierCurveTo(s * -0.04, -s * 1.0, s * -0.22, -s * 0.6, s * -0.02, -s * 0.16);
        ctx.closePath();
        ctx.fill();
        // Hind wing
        ctx.beginPath();
        ctx.moveTo(s * -0.02, s * 0.02);
        ctx.bezierCurveTo(s * -0.10, -s * 0.4, s * -0.42, -s * 0.5, s * -0.5, -s * 0.22);
        ctx.bezierCurveTo(s * -0.56, -s * 0.02, s * -0.3, s * 0.08, s * -0.02, s * 0.06);
        ctx.closePath();
        ctx.fill();

        // Wing veins (subtle)
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = Math.max(0.5, s * 0.03);
        ctx.beginPath();
        ctx.moveTo(s * 0.02, -s * 0.06);
        ctx.quadraticCurveTo(s * 0.18, -s * 0.3, s * 0.14, -s * 0.72);
        ctx.stroke();
        ctx.restore();
      }

      // Body
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.42, s * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Antennae
      ctx.strokeStyle = c.body;
      ctx.lineWidth = Math.max(0.5, s * 0.035);
      ctx.beginPath();
      ctx.moveTo(s * 0.36, 0);
      ctx.quadraticCurveTo(s * 0.56, -s * 0.14, s * 0.62, -s * 0.2);
      ctx.moveTo(s * 0.36, 0);
      ctx.quadraticCurveTo(s * 0.56, s * 0.14, s * 0.62, s * 0.2);
      ctx.stroke();

      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------ */
  class Layer {
    constructor(kind, canvas) {
      this.kind = kind;
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.butterflies = [];
      this.dpr = 1;
      this.resize();
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(window.innerWidth * this.dpr);
      this.canvas.height = Math.round(window.innerHeight * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    targetCount() {
      if (this.kind === "back") return isMobile() ? 4 : 7;
      return isMobile() ? 2 : 4;
    }

    tick(dt, scrollDelta, golden) {
      // Maintain population
      while (this.butterflies.length < this.targetCount()) {
        this.butterflies.push(new Butterfly(this, { golden: golden && Math.random() < 0.8 }));
      }
      while (this.butterflies.length > this.targetCount() + 2) {
        this.butterflies.shift();
      }
      // Update + draw
      const ctx = this.ctx;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const b of this.butterflies) {
        b.golden = b.golden && golden ? true : b.golden && Math.random() < 0.995;
        b.update(dt, scrollDelta);
        b.draw(ctx);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  let back = null, front = null;
  let running = false, rafId = 0, lastT = 0;
  let golden = false;
  let lastScrollY = window.scrollY;
  let scrollDelta = 0;
  let crosserTimer = rand(6, 12);

  function loop(t) {
    if (!running) return;
    rafId = requestAnimationFrame(loop);
    if (document.hidden) { lastT = t; return; }
    const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
    lastT = t;

    const y = window.scrollY;
    scrollDelta = y - lastScrollY;
    lastScrollY = y;

    // Occasional fast crosser gliding across the page
    crosserTimer -= dt;
    if (crosserTimer <= 0) {
      crosserTimer = rand(7, 15);
      if (front) front.butterflies.push(new Butterfly(front, { crosser: true, golden }));
    }

    if (back) back.tick(dt, scrollDelta, golden);
    if (front) front.tick(dt, scrollDelta, golden);
  }

  function start() {
    if (running || reducedQuery.matches) return;
    running = true;
    lastT = performance.now();
    lastScrollY = window.scrollY;
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  function resize() {
    if (back) back.resize();
    if (front) front.resize();
  }

  return {
    init() {
      const b = document.getElementById("bfly-back");
      const f = document.getElementById("bfly-front");
      if (!b || !f) return;
      back = new Layer("back", b);
      front = new Layer("front", f);
      window.addEventListener("resize", resize);
      reducedQuery.addEventListener("change", function (e) {
        if (e.matches) stop(); else start();
      });
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden && running) lastT = performance.now();
      });
    },
    start,
    stop,
    setGolden(v) { golden = !!v; },
    isGolden() { return golden; },
    burst(n) {
      if (!front || reducedQuery.matches) return;
      for (let i = 0; i < (n || 5); i++) {
        setTimeout(function () {
          if (!running) start();
          front.butterflies.push(new Butterfly(front, { golden: true }));
        }, i * 260);
      }
    }
  };
})();
