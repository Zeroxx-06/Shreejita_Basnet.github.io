/* ============================================================================
   THE FOREVER BLOOM — cinematic birthday flower experience
   ----------------------------------------------------------------------------
   A bouquet grown 100% from code:
   - programmatic SVG lilies (6 curved petals, veins, spots, stamens),
     layered roses (rings of petals + spiral heart), emerald leaves,
     tapered florist wrap + white satin bow
   - 4-phase cinematic reveal (glow -> paper & leaves -> bloom -> camera)
   - 2-3 blue butterflies on smooth curved flight paths, flapping, one lands
   - canvas particle atmosphere (gold sparks, pink glows, petals, hearts)
   - idle breeze, hover / tap interactions, desktop pointer parallax
   - IntersectionObserver lifecycle: animations only run while on screen
   - prefers-reduced-motion: fully bloomed still scene, no motion
   Independent component: unique "bq-" classes, touches nothing else.
   ============================================================================ */

(function () {
  "use strict";

  /* ------------------------------------------------------------ helpers -- */
  const NS = "http://www.w3.org/2000/svg";
  const TAU = Math.PI * 2;
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
  const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)");

  function el(name, attrs, parent) {
    const n = document.createElementNS(NS, name);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(p) { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); }
  function eOutC(p) { p = clamp(p, 0, 1); return 1 - Math.pow(1 - p, 3); }
  function eOutBack(p) {
    p = clamp(p, 0, 1);
    const c = 1.55, q = p - 1;
    return 1 + q * q * ((c + 1) * q + c);
  }
  function eInOut(p) {
    p = clamp(p, 0, 1);
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }

  /* --------------------------------------------------------- copy/config -- */
  const DEFAULT_COPY = {
    eyebrow: "A GIFT THAT NEVER FADES",
    title: "THE FOREVER <em>BLOOM</em>",
    subtitle: "Every petal here was grown from pure code \u2014 a bouquet that will never wilt, made for a girl who never stops blooming.",
    hint: "touch the bouquet \u00b7 it blooms for you"
  };
  function fillCopy(str) {
    return String(str == null ? "" : str)
      .replace(/\{name\}/g, (window.SITE && SITE.herName) || "her")
      .replace(/\{shortname\}/g, (window.SITE && SITE.nameShort) || "her");
  }
  function applyCopy(root) {
    const cfg = (window.SITE && window.SITE.bloom) || DEFAULT_COPY;
    const map = {
      eyebrow: cfg.eyebrow || DEFAULT_COPY.eyebrow,
      title: cfg.title || DEFAULT_COPY.title,
      subtitle: cfg.subtitle || DEFAULT_COPY.subtitle,
      hint: cfg.hint || DEFAULT_COPY.hint
    };
    root.querySelectorAll("[data-bq-cfg]").forEach(function (node) {
      const key = node.getAttribute("data-bq-cfg");
      if (map[key] != null) node.innerHTML = fillCopy(map[key]);
    });
  }

  /* ============================================================== DEFS == */
  function buildDefs(svg) {
    const defs = el("defs", null, svg);

    function lin(id, stops, x1, y1, x2, y2) {
      const g = el("linearGradient", { id: id, x1: x1, y1: y1, x2: x2, y2: y2 }, defs);
      stops.forEach(function (s) {
        el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] == null ? 1 : s[2] }, g);
      });
    }
    function rad(id, stops) {
      const g = el("radialGradient", { id: id }, defs);
      stops.forEach(function (s) {
        el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] == null ? 1 : s[2] }, g);
      });
    }

    /* lily petals: deep rose base -> light pink -> white edge (tip) */
    lin("bq-lgA", [[0, "#fef6f8"], [0.16, "#fbd7e2"], [0.44, "#f3a9c4"], [0.74, "#e2739d"], [1, "#cf4d80"]], 0, 0, 0, 1);
    lin("bq-lgB", [[0, "#fef1f4"], [0.15, "#f9cede"], [0.45, "#efa0bd"], [0.75, "#dd6a95", 1], [1, "#c84577"]], 0, 0, 0, 1);
    lin("bq-lgC", [[0, "#fff7f2"], [0.18, "#fce0d8"], [0.46, "#f4b3bd"], [0.76, "#e67f9f"], [1, "#d15b82"]], 0, 0, 0, 1);

    /* rose petals: three shades, light edge -> deep base */
    lin("bq-rgDeep", [[0, "#f2a8c4"], [0.5, "#d8688f"], [1, "#b84570"]], 0, 0, 0, 1);
    lin("bq-rgMid", [[0, "#f9c3d6"], [0.5, "#e487a8"], [1, "#cc5f88"]], 0, 0, 0, 1);
    lin("bq-rgLight", [[0, "#fde3ec"], [0.5, "#f0a9c3"], [1, "#dc7fa0"]], 0, 0, 0, 1);

    /* leaves: emerald */
    lin("bq-lfA", [[0, "#5aa86e"], [0.5, "#2f7d4a"], [1, "#1c5c36"]], 0, 1, 0, 0);
    lin("bq-lfB", [[0, "#67b47a"], [0.5, "#38894f"], [1, "#216238"]], 0, 1, 0, 0);

    /* wrap paper */
    lin("bq-wrF", [[0, "#f9dde4"], [0.45, "#efc0cc"], [1, "#cf93a6"]], 0, 0, 1, 1);
    lin("bq-wrB", [[0, "#d9a3b3"], [1, "#a87488"]], 0, 0, 1, 1);

    /* satin bow */
    lin("bq-bw", [[0, "#ffffff"], [0.5, "#f6eef1"], [1, "#dcc9d0"]], 0, 0, 1, 1);
    lin("bq-bwTail", [[0, "#f8f1f4"], [1, "#d3bcc5"]], 0, 0, 0, 1);

    /* stamens */
    lin("bq-stam", [[0, "#f2b34c"], [1, "#c07b28"]], 0, 0, 0, 1);

    /* glows */
    rad("bq-glow", [[0, "#e9be8c", 0.34], [0.55, "#d9a94e", 0.12], [1, "#d9a94e", 0]]);
    rad("bq-ground", [[0, "#dfa097", 0.17], [1, "#dfa097", 0]]);
    rad("bq-sweepG", [[0, "#ffffff", 0.85], [1, "#ffffff", 0]]);

    /* butterfly wing: cyan -> blue -> deep blue */
    lin("bq-wing", [[0, "#bfeeff"], [0.45, "#6fa7f5"], [1, "#3c63c9"]], 0, 0, 1, 0);

    /* filters */
    const fGlow = el("filter", { id: "bq-bfGlow", x: "-60%", y: "-60%", width: "220%", height: "220%" }, defs);
    el("feDropShadow", { dx: 0, dy: 0, stdDeviation: 4, "flood-color": "#86c8ff", "flood-opacity": 0.75 }, fGlow);
  }

  /* ================================================== GEOMETRY BUILDERS = */
  function lilyPetalPath() {
    const w = rnd(14.5, 19), L = rnd(144, 156), bw = w * 0.72;
    return "M0 0 C " + (-bw) + " " + (-L * 0.16) + " " + (-w * 1.25) + " " + (-L * 0.42) + " " + (-w * 1.05) + " " + (-L * 0.68) +
      " C " + (-w * 0.88) + " " + (-L * 0.85) + " " + (-w * 0.45) + " " + (-L * 0.96) + " 0 " + (-L) +
      " C " + (w * 0.45) + " " + (-L * 0.96) + " " + (w * 0.88) + " " + (-L * 0.85) + " " + (w * 1.05) + " " + (-L * 0.68) +
      " C " + (w * 1.25) + " " + (-L * 0.42) + " " + bw + " " + (-L * 0.16) + " 0 0 Z";
  }

  function rosePetalPath() {
    const pw = rnd(25, 31), L = rnd(64, 74);
    return "M0 0 C " + (-pw) + " " + (-L * 0.08) + " " + (-pw * 1.3) + " " + (-L * 0.32) + " " + (-pw * 1.1) + " " + (-L * 0.62) +
      " C " + (-pw * 0.9) + " " + (-L * 0.87) + " " + (-pw * 0.38) + " " + (-L * 1.04) + " 0 " + (-L) +
      " C " + (pw * 0.38) + " " + (-L * 1.04) + " " + (pw * 0.9) + " " + (-L * 0.87) + " " + (pw * 1.1) + " " + (-L * 0.62) +
      " C " + (pw * 1.3) + " " + (-L * 0.32) + " " + pw + " " + (-L * 0.08) + " 0 0 Z";
  }

  function leafPath(len, w) {
    return "M0 0 C " + (-w) + " " + (-len * 0.28) + " " + (-w * 1.15) + " " + (-len * 0.55) + " " + (-w * 0.5) + " " + (-len * 0.82) +
      " C " + (-w * 0.18) + " " + (-len * 0.94) + " " + (w * 0.32) + " " + (-len * 0.97) + " " + (w * 0.72) + " " + (-len * 0.78) +
      " C " + (w * 1.15) + " " + (-len * 0.5) + " " + (w * 0.78) + " " + (-len * 0.2) + " 0 0 Z";
  }

  /* ============================================================== LILY == */
  function makeLily(flowers, R, cfg) {
    // cfg: {x, y, s, rot, delay, grad}
    const g = el("g", { transform: "translate(" + cfg.x + " " + cfg.y + ") rotate(" + cfg.rot + ") scale(" + cfg.s + ")", opacity: "0" }, flowers);
    const grad = cfg.grad || "bq-lgA";

    /* the flower itself appears (as a closed bud) just before blooming */
    R.push({
      kind: "show", delay: Math.max(0.1, cfg.delay - 0.08), dur: 0.12,
      set: function (k) { g.setAttribute("opacity", Math.min(1, k).toFixed(3)); }
    });

    const angles = [];
    const phase = rnd(0, 60);
    for (let i = 0; i < 6; i++) angles.push(-150 + i * 60 + phase + rnd(-7, 7));

    angles.forEach(function (a, i) {
      const pg = el("g", null, g);
      const petal = el("g", null, pg);
      const d = lilyPetalPath();
      el("path", { d: d, fill: "url(#" + grad + ")", stroke: "rgba(150,52,92,0.28)", "stroke-width": "1" }, petal);

      /* fine veins from the flower centre toward the tip */
      const veins = el("g", { stroke: "#e08cab", "stroke-width": "1.2", fill: "none", opacity: "0.45" }, petal);
      [-1, 0, 1].forEach(function (k) {
        el("path", { d: "M0 -6 C " + (k * 6) + " " + (-62) + " " + (k * 9) + " " + (-100) + " " + (k * 4.5) + " " + (-128) }, veins);
      });
      /* natural deep-pink spots */
      const spots = el("g", { fill: "#a93762", opacity: "0.5" }, petal);
      const nSpots = 4 + ((Math.random() * 3) | 0);
      for (let s = 0; s < nSpots; s++) {
        const sy = -rnd(45, 105), sx = rnd(-9, 9);
        el("ellipse", { cx: sx, cy: sy, rx: rnd(1.6, 3.4), ry: rnd(2.6, 4.6), transform: "rotate(" + rnd(-30, 30) + " " + sx + " " + sy + ")" }, spots);
      }
      /* soft highlight along one edge (breathes in idle) */
      el("path", {
        d: "M3.5 -12 C " + rnd(8, 12) + " " + (-46) + " " + rnd(8, 11) + " " + (-86) + " 3 " + (-120),
        stroke: "rgba(255,255,255,0.55)", "stroke-width": "3", fill: "none", "stroke-linecap": "round", class: "bq-shimmer"
      }, petal);

      const ang = a, jx = rnd(0.94, 1.06);
      R.push({
        kind: "lilyPetal", delay: cfg.delay + i * 0.07, dur: 0.85,
        set: function (k) {
          const sy = Math.min(1.1, 0.34 + 0.66 * k);
          petal.setAttribute("transform", "rotate(" + (ang * k).toFixed(2) + ") scale(" + jx + " " + sy.toFixed(3) + ")");
        }
      });
    });

    /* stamens + pistil (fade in once petals are opening) */
    const st = el("g", { opacity: "0" }, g);
    const stIn = el("g", null, st);
    for (let i = 0; i < 6; i++) {
      const a = (-140 + i * 52 + rnd(-10, 10)) * Math.PI / 180;
      const L = rnd(46, 64);
      const tx = Math.cos(a) * L * 0.72, ty = Math.sin(a) * L * 0.5 - 16;
      const mx = Math.cos(a) * L * 0.34, my = Math.sin(a) * L * 0.24 - 10;
      el("path", { d: "M0 -4 Q " + mx + " " + my + " " + tx + " " + ty, stroke: "#d8a34e", "stroke-width": "1.6", fill: "none" }, stIn);
      el("ellipse", {
        cx: tx, cy: ty, rx: 7, ry: 3.2,
        transform: "rotate(" + (a * 180 / Math.PI + 90) + " " + tx + " " + ty + ")",
        fill: "url(#bq-stam)", stroke: "#9c6420", "stroke-width": "0.8"
      }, stIn);
    }
    el("path", { d: "M0 2 C -2 -14 2 -26 0 -38", stroke: "#d8a34e", "stroke-width": "2", fill: "none" }, stIn);
    el("ellipse", { cx: 0, cy: -41, rx: 4.5, ry: 5.5, fill: "#cf6f94", stroke: "#8f3f63", "stroke-width": "1" }, stIn);

    R.push({
      kind: "stamens", delay: cfg.delay + 0.62, dur: 0.5,
      set: function (k) {
        st.setAttribute("opacity", k.toFixed(3));
        stIn.setAttribute("transform", "scale(" + (0.3 + 0.7 * k).toFixed(3) + ")");
      }
    });
  }

  /* ============================================================== ROSE == */
  function makeRose(flowers, R, cfg) {
    // cfg: {x, y, s, rot, delay, shades: [outer, mid, inner]}
    const g = el("g", { transform: "translate(" + cfg.x + " " + cfg.y + ") rotate(" + cfg.rot + ") scale(" + cfg.s + ")", opacity: "0" }, flowers);

    R.push({
      kind: "show", delay: Math.max(0.1, cfg.delay - 0.08), dur: 0.12,
      set: function (k) { g.setAttribute("opacity", Math.min(1, k).toFixed(3)); }
    });

    const rings = [
      { n: 7, fs: 1.10, grad: cfg.shades[0], ph: rnd(0, 50), shadow: true, dOff: 0.62 },
      { n: 5, fs: 0.80, grad: cfg.shades[1], ph: rnd(0, 70), shadow: true, dOff: 0.38 },
      { n: 3, fs: 0.52, grad: cfg.shades[2], ph: rnd(0, 110), shadow: false, dOff: 0.18 }
    ];
    rings.forEach(function (ring) {
      const rg = el("g", { opacity: "0" }, g);
      for (let i = 0; i < ring.n; i++) {
        const a = i * (360 / ring.n) + ring.ph + rnd(-9, 9);
        const d = rosePetalPath();
        const tf = "rotate(" + a.toFixed(1) + ") scale(" + rnd(0.9, 1.12).toFixed(2) + " 1)";
        if (ring.shadow) {
          el("path", { d: d, fill: "#7e2445", opacity: "0.30", transform: "translate(3.5 6) " + tf }, rg);
        }
        el("path", { d: d, fill: "url(#" + ring.grad + ")", transform: tf, stroke: "rgba(140,40,80,0.22)", "stroke-width": "0.8" }, rg);
      }
      R.push({
        kind: "roseRing", delay: cfg.delay + ring.dOff, dur: 0.6,
        set: function (k) {
          const e = eOutC(k);
          rg.setAttribute("opacity", k.toFixed(3));
          rg.setAttribute("transform", "rotate(" + ((1 - e) * -14).toFixed(2) + ") scale(" + (ring.fs * (0.55 + 0.45 * e)).toFixed(3) + ")");
        }
      });
    });

    /* spiral heart of the rose */
    const heart = el("g", { opacity: "0" }, g);
    el("circle", { cx: 0, cy: -14, r: 13, fill: "#b23a66" }, heart);
    el("path", {
      d: "M0 -14 c 7 -3 12 5 7 11 c -6 8 -18 3 -17 -8 c 1 -14 19 -18 28 -8 c 10 11 3 28 -12 30",
      fill: "none", stroke: "#f3b7cb", "stroke-width": "2.4", "stroke-linecap": "round"
    }, heart);
    R.push({
      kind: "roseHeart", delay: cfg.delay, dur: 0.55,
      set: function (k) {
        heart.setAttribute("opacity", k.toFixed(3));
        heart.setAttribute("transform", "scale(" + (0.4 + 0.6 * k).toFixed(3) + ")");
      }
    });
  }

  /* ============================================================== LEAF == */
  function makeLeaf(layer, R, cfg, trembleList) {
    // cfg: {x, y, dir, len, w, delay, grad}
    const g = el("g", { transform: "translate(" + cfg.x + " " + cfg.y + ") rotate(" + cfg.dir + ")" }, layer);
    const inner = el("g", { opacity: "0" }, g);
    el("path", { d: leafPath(cfg.len, cfg.w), fill: "url(#" + (cfg.grad || "bq-lfA") + ")", stroke: "rgba(18,58,34,0.4)", "stroke-width": "1" }, inner);
    el("path", {
      d: "M0 -3 C " + (cfg.w * 0.15) + " " + (-cfg.len * 0.35) + " " + (cfg.w * 0.1) + " " + (-cfg.len * 0.6) + " " + (cfg.w * 0.25) + " " + (-cfg.len * 0.85),
      stroke: "#9fd6ae", "stroke-width": "1.5", fill: "none", opacity: "0.55"
    }, inner);

    R.push({
      kind: "leaf", delay: cfg.delay, dur: 0.7,
      set: function (k) {
        const e = eOutBack(k);
        inner.setAttribute("opacity", Math.min(1, k * 1.8).toFixed(3));
        inner.setAttribute("transform", "rotate(" + (-16 * (1 - e)).toFixed(2) + ") scale(" + (0.4 + 0.6 * e).toFixed(3) + ")");
      }
    });
    if (trembleList) trembleList.push({ node: g, x: cfg.x, y: cfg.y, dir: cfg.dir, ph: rnd(0, TAU), amp: rnd(0.5, 1.1), spd: rnd(1.3, 2.1) });
  }

  /* ======================================================= WRAP + BOW == */
  function wrapTopPath(x0, x1, y) {
    return "M " + x0 + " " + y +
      " C " + (x0 + 52) + " " + (y - 8) + " " + (x0 + 92) + " " + (y - 4) + " " + (x0 + 132) + " " + (y - 6) +
      " C " + (x0 + 158) + " " + (y - 7) + " " + (x0 + 172) + " " + (y - 5) + " " + x1 + " " + y;
  }
  function wrapConePath(x0, x1, y, bx, by) {
    return wrapTopPath(x0, x1, y) +
      " C " + (x1 - 38) + " " + (y + 130) + " " + (bx + 66) + " " + (by - 108) + " " + bx + " " + by +
      " C " + (bx - 66) + " " + (by - 108) + " " + (x0 + 38) + " " + (y + 130) + " " + x0 + " " + y + " Z";
  }

  function makeWrap(scene, R) {
    const back = el("g", { opacity: "0" }, scene);
    el("path", {
      d: wrapConePath(318, 682, 512, 500, 884),
      fill: "url(#bq-wrB)", stroke: "rgba(120,72,88,0.35)", "stroke-width": "1.4",
      transform: "translate(500 884) rotate(2.4) translate(-500 -884) scale(1.05 1)"
    }, back);

    const front = el("g", { opacity: "0" }, scene);
    el("path", {
      d: wrapConePath(332, 668, 520, 500, 878),
      fill: "url(#bq-wrF)", stroke: "rgba(150,88,110,0.4)", "stroke-width": "1.6"
    }, front);

    /* fold creases converging to the bottom point */
    const folds = el("g", { opacity: "0" }, scene);
    [-118, -58, -6, 52, 112].forEach(function (dx, i) {
      el("path", {
        d: "M " + (500 + dx) + " " + (522 + Math.abs(dx) * 0.06) + " Q " + (500 + dx * 0.42) + " " + 700 + " 500 868",
        stroke: i % 2 ? "rgba(255,236,241,0.5)" : "rgba(158,92,112,0.3)",
        "stroke-width": i % 2 ? 1.6 : 2, fill: "none"
      }, folds);
    });
    /* gathered rim light along the top edge */
    el("path", { d: wrapTopPath(332, 668, 520), fill: "none", stroke: "rgba(255,240,244,0.85)", "stroke-width": "2.4" }, folds);

    R.push({
      kind: "wrapBack", delay: 0.9, dur: 0.75,
      set: function (k) {
        const e = eOutC(k);
        back.setAttribute("opacity", Math.min(1, k * 1.5).toFixed(3));
        back.setAttribute("transform", "translate(500 884) scale(" + (0.9 + 0.1 * e).toFixed(3) + " " + Math.max(0.001, e).toFixed(3) + ") translate(-500 -884)");
      }
    });
    R.push({
      kind: "wrapFront", delay: 1.15, dur: 0.85,
      set: function (k) {
        const e = eOutC(k);
        front.setAttribute("opacity", Math.min(1, k * 1.5).toFixed(3));
        front.setAttribute("transform", "translate(500 878) scale(" + (0.9 + 0.1 * e).toFixed(3) + " " + Math.max(0.001, e).toFixed(3) + ") translate(-500 -878)");
      }
    });
    R.push({
      kind: "folds", delay: 1.85, dur: 0.65,
      set: function (k) { folds.setAttribute("opacity", k.toFixed(3)); }
    });
    return { back: back, front: front };
  }

  function makeBow(scene, R) {
    const g = el("g", { transform: "translate(500 906)", opacity: "0" }, scene);
    const inner = el("g", null, g);
    const bowGrad = "url(#bq-bw)", stroke = "rgba(168,138,150,0.45)";

    function loopHalf(sign) {
      const hg = el("g", { transform: "scale(" + sign + " 1)" }, inner);
      el("path", {
        d: "M0 -2 C -14 -30 -58 -40 -76 -16 C -90 4 -58 26 -8 8 Z",
        fill: bowGrad, stroke: stroke, "stroke-width": "1.4"
      }, hg);
      el("ellipse", { cx: -40, cy: -8, rx: 24, ry: 10, transform: "rotate(-16 -40 -8)", fill: "rgba(186,152,164,0.5)" }, hg);
      el("path", { d: "M-6 -6 C -30 -22 -52 -22 -66 -10", stroke: "rgba(255,255,255,0.75)", "stroke-width": "1.6", fill: "none" }, hg);
    }
    loopHalf(1);
    loopHalf(-1);

    /* trailing tails with notched ends */
    function tailHalf(sign) {
      const tg = el("g", { transform: "scale(" + sign + " 1)" }, inner);
      el("path", {
        d: "M-6 8 C -18 40 -32 66 -28 98 L -13 86 L -3 102 C 1 68 -1 36 0 10 Z",
        fill: "url(#bq-bwTail)", stroke: stroke, "stroke-width": "1.2"
      }, tg);
      el("path", { d: "M-8 16 C -16 40 -22 58 -22 76", stroke: "rgba(255,255,255,0.6)", "stroke-width": "1.4", fill: "none" }, tg);
    }
    tailHalf(1);
    tailHalf(-1);

    /* centre knot */
    el("rect", { x: -16, y: -13, width: 32, height: 27, rx: 8, fill: bowGrad, stroke: stroke, "stroke-width": "1.4" }, inner);
    el("ellipse", { cx: -5, cy: -6, rx: 8, ry: 5, fill: "rgba(255,255,255,0.7)" }, inner);

    R.push({
      kind: "bow", delay: 3.35, dur: 0.6,
      set: function (k) {
        g.setAttribute("opacity", Math.min(1, k * 2).toFixed(3));
        inner.setAttribute("transform", "scale(" + Math.max(0.001, eOutBack(k)).toFixed(3) + ")");
      }
    });
  }

  /* ======================================================== BUTTERFLY == */
  function makeButterfly(layer, cfg) {
    const g = el("g", { class: "bq-bf" }, layer);
    const inner = el("g", { filter: "url(#bq-bfGlow)" }, g);

    function wing(sign) {
      const w = el("g", { transform: "scale(" + sign + " 1)" }, inner);
      el("path", {
        d: "M-2 -4 C -14 -26 -40 -42 -58 -36 C -74 -30 -76 -10 -62 2 C -48 13 -22 12 -2 2 Z",
        fill: "url(#bq-wing)", stroke: "rgba(160,220,255,0.9)", "stroke-width": "1"
      }, w);
      el("path", {
        d: "M-2 2 C -16 6 -34 14 -38 28 C -41 42 -28 50 -14 42 C -5 36 -1 20 -1 6 Z",
        fill: "url(#bq-wing)", opacity: "0.92", stroke: "rgba(160,220,255,0.8)", "stroke-width": "0.9"
      }, w);
      el("path", { d: "M-6 -6 C -24 -16 -44 -22 -58 -22", stroke: "rgba(225,244,255,0.55)", "stroke-width": "1", fill: "none" }, w);
      el("path", { d: "M-5 8 C -18 14 -28 22 -33 30", stroke: "rgba(225,244,255,0.5)", "stroke-width": "0.9", fill: "none" }, w);
      return w;
    }
    const wingL = wing(1);
    const wingR = wing(-1);

    el("ellipse", { cx: 0, cy: 0, rx: 3.2, ry: 11, fill: "#1d2440" }, inner);
    el("circle", { cx: 0, cy: -11.5, r: 3.1, fill: "#232c4e" }, inner);
    el("path", { d: "M-1 -13 C -5 -20 -10 -23 -14 -23", stroke: "#232c4e", "stroke-width": "1.1", fill: "none" }, inner);
    el("path", { d: "M1 -13 C 5 -20 10 -23 14 -23", stroke: "#232c4e", "stroke-width": "1.1", fill: "none" }, inner);
    el("circle", { cx: -14, cy: -23, r: 1.5, fill: "#8fd4ff" }, inner);
    el("circle", { cx: 14, cy: -23, r: 1.5, fill: "#8fd4ff" }, inner);

    return {
      node: inner, wingL: wingL, wingR: wingR, cfg: cfg,
      front: false, nextSwitch: rnd(5, 9), perchT: 0
    };
  }

  /* ======================================================= MAIN ENGINE == */
  function Bouquet(section) {
    this.section = section;
    this.stage = section.querySelector(".bq-stage");
    this.svgHost = section.querySelector(".bq-svg-wrap");
    this.canvas = section.querySelector(".bq-particles");
    this.R = [];               // reveal registry
    this.trembles = [];        // leaf tremble data
    this.bfs = [];             // butterflies
    this.fx = [];              // transient effects (tap rings)
    this.parts = [];           // particles
    this.state = "waiting";    // waiting -> revealing -> idle
    this.running = false;
    this.raf = 0;
    this.t0 = 0;
    this.revealDone = false;
    this.hoverBoost = false;
    this.parTarget = { x: 0, y: 0 };
    this.parCur = { x: 0, y: 0 };
    this.acc = 0;
    this.converged = false;
    this.flashDone = false;
    this.MOBILE = window.matchMedia("(max-width: 820px)").matches;
    this.REVEAL_TOTAL = 5.9;
    this.lastNow = 0;
  }

  Bouquet.prototype.build = function () {
    const svg = el("svg", {
      viewBox: "0 0 1000 1180",
      class: "bq-svg",
      role: "img",
      "aria-label": "A hand-drawn bouquet of pink lilies and roses in paper wrap with a white bow, surrounded by blue butterflies"
    }, this.svgHost);
    this.svg = svg;
    buildDefs(svg);

    const cam = el("g", { id: "bq-cam" }, svg);
    const par = el("g", { id: "bq-parallax" }, cam);
    const sway = el("g", { id: "bq-sway" }, par);
    this.cam = cam; this.par = par; this.sway = sway;

    /* ambient glow behind everything */
    this.glowWrap = el("g", { opacity: "0" }, sway);
    this.glow = el("g", null, this.glowWrap);
    el("ellipse", { cx: 500, cy: 430, rx: 340, ry: 310, fill: "url(#bq-glow)" }, this.glow);

    /* pool of light on the ground */
    this.groundG = el("g", { opacity: "0" }, sway);
    el("ellipse", { cx: 500, cy: 1012, rx: 265, ry: 30, fill: "url(#bq-ground)" }, this.groundG);

    /* light sweep for the final cinematic phase */
    this.sweep = el("g", { opacity: "0" }, sway);
    el("polygon", {
      points: "300,60 470,60 250,1120 80,1120", fill: "url(#bq-sweepG)"
    }, this.sweep);

    /* ---- layers in paint order ---- */
    const leavesBack = el("g", null, sway);
    const bfBack = el("g", { class: "bq-bf-back" }, sway);
    this.layerBack = bfBack;
    const wrapLayer = el("g", null, sway);
    const flowers = el("g", { class: "bq-flowers" }, sway);
    this.flowers = flowers;
    const leavesFront = el("g", null, sway);
    const wrapFrontLayer = el("g", null, sway);
    const bfFront = el("g", { class: "bq-bf-front" }, sway);
    this.layerFront = bfFront;

    /* glow, wrap and bow are registered on the reveal timeline */
    const R = this.R;

    /* back leaves radiating from the throat of the bouquet */
    const dirs = [-176, -153, -131, -111, -90, -70, -48, -26, -6, 12];
    dirs.forEach(function (deg, i) {
      const a = deg * Math.PI / 180;
      const len = rnd(150, 188) * (deg === -90 ? 1.05 : 1);
      makeLeaf(leavesBack, R, {
        x: 500 + Math.cos(a) * 26, y: 508 + Math.sin(a) * 26,
        dir: deg + 90 + rnd(-5, 5), len: len, w: rnd(14, 19),
        delay: 1.3 + i * 0.09, grad: i % 2 ? "bq-lfB" : "bq-lfA"
      }, this.trembles);
    }, this);

    const wrap = makeWrap(wrapLayer, R);
    this.wrapBackNode = wrap.back;
    this.wrapFrontNode = wrap.front;

    /* flowers: four lilies, three roses, each unique */
    makeLily(flowers, R, { x: 462, y: 208, s: 0.88, rot: -6, delay: 2.45, grad: "bq-lgB" });
    makeLily(flowers, R, { x: 712, y: 400, s: 0.8, rot: 38, delay: 2.75, grad: "bq-lgC" });
    makeLily(flowers, R, { x: 352, y: 320, s: 1.06, rot: -14, delay: 2.0, grad: "bq-lgA" });
    makeLily(flowers, R, { x: 648, y: 300, s: 1.0, rot: 12, delay: 2.3, grad: "bq-lgB" });
    makeRose(flowers, R, { x: 410, y: 300, s: 0.78, rot: 8, delay: 2.6, shades: ["bq-rgMid", "bq-rgDeep", "bq-rgMid"] });
    makeRose(flowers, R, { x: 590, y: 300, s: 0.72, rot: -12, delay: 2.9, shades: ["bq-rgDeep", "bq-rgMid", "bq-rgLight"] });
    makeRose(flowers, R, { x: 505, y: 385, s: 1.05, rot: 0, delay: 2.15, shades: ["bq-rgMid", "bq-rgLight", "bq-rgMid"] });

    /* front leaves peeking between flowers and paper */
    [-42, -18, 6, 152, 170].forEach(function (deg, i) {
      const a = deg * Math.PI / 180;
      makeLeaf(leavesFront, R, {
        x: 500 + Math.cos(a) * 30, y: 512 + Math.sin(a) * 30,
        dir: deg + 90 + rnd(-6, 6), len: rnd(95, 125), w: rnd(11, 15),
        delay: 2.1 + i * 0.08, grad: i % 2 ? "bq-lfA" : "bq-lfB"
      }, this.trembles);
    }, this);

    /* the front sheet of paper is painted after the front leaves */
    wrapLayer.parentNode.appendChild(wrapLayer);
    this.bowLayer = el("g", null, sway);
    makeBow(this.bowLayer, R);

    /* butterflies: three, all different */
    const bfCfgs = [
      { size: 0.72, speed: 0.34, ph: 0.0, orx: 235, ory: 150, os: 0.9, entry: [-90, 330] },
      { size: 0.6, speed: 0.42, ph: 2.1, orx: 180, ory: 190, os: 1.5, entry: [1090, 250], land: true },
      { size: 0.5, speed: 0.5, ph: 4.4, orx: 265, ory: 120, os: 2.3, entry: [-110, 520] }
    ];
    for (let i = 0; i < bfCfgs.length; i++) {
      const bf = makeButterfly(bfFront, bfCfgs[i]);
      bf.idx = i;
      this.bfs.push(bf);
      bf.node.setAttribute("opacity", "0");
    }

    /* ring overlay pool for tap effects */
    this.ringLayer = el("g", null, cam);

    /* every element starts frozen in its pre-reveal pose */
    this.R.forEach(function (item) { item.set(0); item.done = false; });

    /* butterflies hold still for reduced motion; everything fully bloomed */
    if (REDUCED.matches) {
      this.applyFinalPose();
      const spots = [[292, 218, 0.62, -14], [668, 238, 0.56, 10], [508, 122, 0.46, 4]];
      this.bfs.forEach(function (bf, i) {
        bf.node.setAttribute("opacity", "1");
        bf.node.setAttribute("transform", "translate(" + spots[i][0] + " " + spots[i][1] + ") rotate(" + spots[i][3] + ") scale(" + spots[i][2] + ")");
        bf.wingL.setAttribute("transform", "scale(1 1)");
        bf.wingR.setAttribute("transform", "scale(-1 1)");
      });
      this.state = "idle";
      return;
    }
    this.state = "waiting";
  };

  /* --------------------------------------------------- final (bloomed) -- */
  Bouquet.prototype.applyFinalPose = function () {
    this.R.forEach(function (item) { item.set(1); });
    this.glowWrap.setAttribute("opacity", "1");
    this.groundG.setAttribute("opacity", "1");
    this.sweep.setAttribute("opacity", "0");
    this.bfs.forEach(function (bf) {
      if (bf.node.getAttribute("opacity") !== "1") bf.node.setAttribute("opacity", "1");
    });
  };

  /* -------------------------------------------------- reveal timeline --- */
  Bouquet.prototype.applyReveal = function (t) {
    const R = this.R;
    for (let i = 0; i < R.length; i++) {
      const item = R[i];
      const p = (t - item.delay) / item.dur;
      if (p <= 0) continue;
      if (p >= 1) { if (!item.done) { item.set(1); item.done = true; } continue; }
      let e;
      if (item.kind === "lilyPetal" || item.kind === "bow" || item.kind === "leaf") e = eOutBack(p);
      else if (item.kind === "sweep") e = p;
      else e = eOutC(p);
      item.set(e);
    }

    /* glow breathes in during phase one */
    if (t < 1.3) {
      const k = smooth(t / 1.3);
      this.glowWrap.setAttribute("opacity", k.toFixed(3));
      this.glow.setAttribute("transform", "translate(500 430) scale(" + (0.55 + 0.45 * k).toFixed(3) + ") translate(-500 -430)");
      this.groundG.setAttribute("opacity", (k * 0.9).toFixed(3));
    } else if (!this.revealDone) {
      this.glowWrap.setAttribute("opacity", "1");
      this.glow.setAttribute("transform", "translate(500 430) scale(1) translate(-500 -430)");
      this.groundG.setAttribute("opacity", "0.9");
    }

    /* phase two: pink particles converge to the heart of the bouquet */
    if (!this.converged && t >= 1.15) { this.converged = true; this.spawnConverge(); }

    /* phase four: sparkle flash as the camera settles */
    if (!this.flashDone && t >= 4.45) { this.flashDone = true; this.spawnCenterFlash(); }
  };

  Bouquet.prototype.applyCamera = function (t) {
    /* phase four push-in, then a gentle permanent 1.02 with float + parallax */
    let s = 1.02, push = 1;
    if (t < 4.3) { s = 1; push = 0; }
    else if (t < 5.2) { push = eInOut((t - 4.3) / 0.9); s = 1 + 0.055 * push; }
    else if (t < 6.4) { s = 1.055 - 0.035 * smooth((t - 5.2) / 1.2); }

    const fy = this.revealDone ? Math.sin(t * 0.55) * 5 : 0;
    const sweepP = clamp((t - 4.3) / 1.2, 0, 1);
    if (sweepP > 0 && sweepP < 1 && !this.revealDone) {
      this.sweep.setAttribute("opacity", (Math.sin(Math.PI * sweepP) * 0.13).toFixed(3));
      this.sweep.setAttribute("transform", "translate(" + (-260 + 520 * sweepP).toFixed(1) + " 0)");
    } else if (this.revealDone) {
      this.sweep.setAttribute("opacity", "0");
    }

    /* parallax easing */
    const dt = this.dtFrame || 0.016;
    this.parCur.x += (this.parTarget.x - this.parCur.x) * Math.min(1, dt * 3);
    this.parCur.y += (this.parTarget.y - this.parCur.y) * Math.min(1, dt * 3);

    const px = this.parCur.x, py = this.parCur.y;
    this.cam.setAttribute("transform",
      "translate(0 " + fy.toFixed(2) + ") translate(" + px.toFixed(2) + " " + py.toFixed(2) + ")" +
      " translate(500 630) scale(" + s.toFixed(4) + ") translate(-500 -630)");

    /* whole-bouquet breeze sway around the wrap throat */
    const swayA = this.revealDone ? Math.sin(t * 0.62) * 0.55 + Math.sin(t * 0.23 + 1.7) * 0.2 : 0;
    this.sway.setAttribute("transform",
      "translate(500 760) rotate(" + swayA.toFixed(3) + ") translate(-500 -760)");
  };

  /* ------------------------------------------------------- butterflies -- */
  Bouquet.prototype.bfOrbitPos = function (bf, t) {
    const c = bf.cfg;
    const ang = t * c.speed * TAU * 0.16 + c.ph * 1.3;
    const rx = c.orx * (1 + 0.18 * Math.sin(t * 0.5 + c.ph));
    const ry = c.ry * (1 + 0.16 * Math.sin(t * 0.42 + c.ph * 2.1));
    const x = 500 + Math.cos(ang) * rx + Math.sin(t * 0.7 + c.os) * 20;
    const y = 400 + Math.sin(ang * 1.3) * ry + Math.sin(t * 0.9 + c.os * 2) * 14;
    return { x: x, y: y, ang: ang };
  };

  Bouquet.prototype.bfLandBlend = function (bf, t) {
    if (!bf.cfg.land) return 0;
    const cycle = 16, first = 9.5, hold = 3.2, ramp = 1.2;
    const lt = (t - first) % cycle;
    const inWindow = t >= first && lt < hold + ramp;
    if (!inWindow) return 0;
    if (lt < ramp) return smooth(lt / ramp);
    if (lt < hold) return 1;
    return 1 - smooth((lt - hold) / ramp);
  };

  Bouquet.prototype.updateButterflies = function (t, dt) {
    const bfs = this.bfs;
    for (let i = 0; i < bfs.length; i++) {
      const bf = bfs[i];
      if (t < 0.25 + i * 0.35) continue;

      const o = this.bfOrbitPos(bf, t);
      const e = smooth((t - 0.25 - i * 0.35) / 1.6);
      let x = bf.cfg.entry[0] + (o.x - bf.cfg.entry[0]) * e;
      let y = bf.cfg.entry[1] + (o.y - bf.cfg.entry[1]) * e;

      /* one butterfly lands on a petal now and then */
      const lb = this.bfLandBlend(bf, t);
      if (lb > 0) {
        const px = 475, py = 158;
        const bob = Math.sin(t * 2.2) * 2.5;
        x = x + (px - x) * lb;
        y = y + (py + bob - y) * lb;
      }

      /* heading from a short look-ahead, then softened */
      const o2 = this.bfOrbitPos(bf, t + 0.12);
      const dx = o2.x - o.x, dy = o2.y - o.y;
      let rot = Math.atan2(dy, dx) * 0.35 + Math.sin(t * 0.6 + bf.cfg.ph) * 6;
      if (lb > 0.5) rot = rot * (1 - lb) + (-8) * lb;

      const s = bf.cfg.size * (0.9 + 0.12 * Math.sin(o.ang * 2));

      /* layer switch: in front of, or behind, the bouquet */
      if (t > bf.nextSwitch) {
        const far = Math.abs(x - 500) > 165 || Math.abs(y - 430) > 155;
        if (far) {
          bf.front = !bf.front;
          const parent = bf.front ? this.layerFront : this.layerBack;
          if (bf.node.parentNode !== parent) parent.appendChild(bf.node);
        }
        bf.nextSwitch = t + rnd(6, 10);
      }

      bf.lx = x; bf.ly = y;

      bf.node.setAttribute("opacity", e.toFixed(3));
      bf.node.setAttribute("transform",
        "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + rot.toFixed(1) + ") scale(" + s.toFixed(3) + ")");

      /* continuous gentle flapping, slower while perched */
      const wEff = bf.cfg.speed * 14 * (1 - 0.72 * lb);
      const flap = Math.pow(0.5 + 0.5 * Math.sin(t * wEff + bf.cfg.ph * 3), 0.72);
      const f = 0.26 + 0.74 * flap;
      bf.wingL.setAttribute("transform", "scale(" + f.toFixed(3) + " 1)");
      bf.wingR.setAttribute("transform", "scale(" + (-f).toFixed(3) + " 1)");
    }
  };

  /* --------------------------------------------------------- particles -- */
  Bouquet.prototype.svgToCanvas = function (sx, sy) {
    const sr = this.svg.getBoundingClientRect();
    const cr = this.canvas.getBoundingClientRect();
    const sc = sr.width / 1000;
    return {
      x: sr.left - cr.left + sx * sc,
      y: sr.top - cr.top + sy * (sr.height / 1180),
      ok: true
    };
  };

  Bouquet.prototype.spawnAmbient = function () {
    const mobile = this.MOBILE;
    const W = this.cw, H = this.ch;
    const r = Math.random();
    let type = "spark";
    if (r > 0.92) type = "white";
    else if (r > 0.72) type = "glow";
    else if (r > 0.45) type = "petal";
    this.parts.push({
      mode: "ambient", type: type,
      x: rnd(0, W), y: rnd(H * 0.25, H + 30),
      vx: rnd(-6, 6), vy: rnd(-34, -13),
      s: type === "petal" ? rnd(4, 7.5) : type === "glow" ? rnd(5, 11) : rnd(1, 2.4),
      rot: rnd(0, TAU), vr: rnd(-0.9, 0.9),
      ph: rnd(0, TAU), sw: rnd(8, 22),
      life: 0, max: rnd(6, 11),
      a: type === "glow" ? rnd(0.14, 0.3) : rnd(0.35, 0.7)
    });
    if (!mobile && this.parts.length > 170) this.parts.shift();
    if (mobile && this.parts.length > 85) this.parts.shift();
  };

  Bouquet.prototype.spawnConverge = function () {
    const c = this.svgToCanvas(500, 420);
    const n = this.MOBILE ? 16 : 30;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), R = rnd(300, 430);
      const x = c.x + Math.cos(a) * R, y = c.y + Math.sin(a) * R * 0.7;
      const d = Math.max(20, Math.hypot(c.x - x, c.y - y));
      this.parts.push({
        mode: "converge", type: "glow",
        x: x, y: y,
        vx: (c.x - x) / d * rnd(240, 330),
        vy: (c.y - y) / d * rnd(240, 330),
        s: rnd(3, 7), life: 0, max: d / 280, a: 0.7, rot: 0, vr: 0, ph: 0, sw: 0
      });
    }
  };

  Bouquet.prototype.spawnCenterFlash = function () {
    const c = this.svgToCanvas(500, 400);
    const n = this.MOBILE ? 12 : 22;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), v = rnd(50, 190);
      this.parts.push({
        mode: "burst", type: "spark",
        x: c.x + rnd(-30, 30), y: c.y + rnd(-30, 30),
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30,
        s: rnd(1.2, 2.6), life: 0, max: rnd(0.7, 1.3), a: 0.9, rot: 0, vr: 0, ph: rnd(0, TAU), sw: 0
      });
    }
  };

  Bouquet.prototype.spawnTapBurst = function (cx, cy) {
    const mobile = this.MOBILE;
    const scal = mobile ? 0.6 : 1;
    const kinds = [
      { type: "petal", n: Math.round(12 * scal), sp: [50, 170] },
      { type: "heart", n: Math.round(9 * scal), sp: [40, 120] },
      { type: "spark", n: Math.round(16 * scal), sp: [70, 230] },
      { type: "glow", n: Math.round(6 * scal), sp: [30, 90] }
    ];
    for (let k = 0; k < kinds.length; k++) {
      const K = kinds[k];
      for (let i = 0; i < K.n; i++) {
        const a = rnd(0, TAU), v = rnd(K.sp[0], K.sp[1]);
        this.parts.push({
          mode: "burst", type: K.type,
          x: cx + rnd(-8, 8), y: cy + rnd(-8, 8),
          vx: Math.cos(a) * v, vy: Math.sin(a) * v - (K.type === "heart" ? 55 : 25),
          s: K.type === "petal" ? rnd(4, 8) : K.type === "heart" ? rnd(5, 9) : K.type === "glow" ? rnd(5, 10) : rnd(1.3, 2.8),
          rot: rnd(0, TAU), vr: rnd(-2, 2),
          ph: rnd(0, TAU), sw: rnd(6, 16),
          life: 0, max: K.type === "heart" ? rnd(1.8, 2.6) : rnd(0.9, 1.8),
          a: K.type === "glow" ? 0.4 : 0.85
        });
      }
    }
  };

  Bouquet.prototype.updateParticles = function (dt, t) {
    const ctx = this.ctx, W = this.cw, H = this.ch;
    ctx.clearRect(0, 0, W, H);

    /* ambient spawn rate */
    let rate = this.MOBILE ? 3.2 : 6.5;
    if (this.hoverBoost) rate += this.MOBILE ? 2 : 4.5;
    this.acc += rate * dt;
    while (this.acc >= 1) { this.spawnAmbient(); this.acc -= 1; }

    const centre = this.svgCentre || (this.svgCentre = this.svgToCanvas(500, 420));

    /* butterfly followers (they chase the real butterflies) */
    const followers = 2;
    for (let i = 0; i < followers; i++) {
      const bf = this.bfs[i];
      if (!bf || this.state === "waiting") continue;
      const key = "flw" + i;
      let p = this[key];
      const bx = (typeof bf.lx === "number") ? bf.lx : 500;
      const by = (typeof bf.ly === "number") ? bf.ly : 380;
      const tp = this.svgToCanvas(bx + Math.sin(t * 1.3 + i * 2.1) * 26, by + Math.cos(t * 1.6 + i * 1.4) * 22);
      if (!p) {
        p = { x: tp.x, y: tp.y, life: 0, max: 999, a: 0.5, s: 1.6, type: "spark", mode: "follow", ph: rnd(0, TAU) };
        this[key] = p;
        this.parts.push(p);
      }
      p.x += (tp.x - p.x) * Math.min(1, dt * 1.8);
      p.y += (tp.y - p.y) * Math.min(1, dt * 1.8);
    }

    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life += dt;
      let alpha = p.a;

      if (p.mode === "converge") {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (Math.hypot(centre.x - p.x, centre.y - p.y) < 14 || p.life > p.max) {
          this.parts.splice(i, 1); continue;
        }
        alpha = p.a * (1 - p.life / (p.max + 0.01) * 0.4);
        this.drawSprite(ctx, p, alpha);
        continue;
      }

      if (p.mode === "burst") {
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.vx *= (1 - dt * 1.6); p.vy *= (1 - dt * 1.6);
        if (p.type === "petal") p.vy += 42 * dt;
        if (p.type === "heart") p.vy -= 12 * dt;
        p.rot += (p.vr || 0) * dt;
        const f = p.life / p.max;
        if (f >= 1) { this.parts.splice(i, 1); continue; }
        alpha = p.a * (f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85);
        this.drawShape(ctx, p, alpha);
        continue;
      }

      if (p.mode === "follow") {
        alpha = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2.4 + p.ph));
        this.drawSprite(ctx, p, alpha);
        continue;
      }

      /* ambient drift */
      p.ph += dt * 1.4;
      p.x += (p.vx + Math.sin(p.ph) * p.sw * 0.35) * dt;
      p.y += p.vy * dt;
      if (p.type === "petal") { p.rot += p.vr * dt; p.vy = Math.min(p.vy + 2.4 * dt, -8); }
      const f = p.life / p.max;
      if (f >= 1 || p.y < -40) { this.parts.splice(i, 1); continue; }
      alpha = p.a * Math.min(1, f / 0.18) * (1 - Math.max(0, (f - 0.7) / 0.3));
      if (p.type === "spark") alpha *= 0.55 + 0.45 * Math.sin(t * 3.1 + p.ph * 4);
      this.drawShape(ctx, p, alpha);
    }
  };

  Bouquet.prototype.drawSprite = function (ctx, p, alpha) {
    const spr = p.type === "glow" ? this.sprPink : this.sprGold;
    const d = p.s * 6;
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.drawImage(spr, p.x - d / 2, p.y - d / 2, d, d);
    ctx.globalAlpha = 1;
  };

  Bouquet.prototype.drawShape = function (ctx, p, alpha) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    if (p.type === "petal") {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = "rgba(246,184,202,0.9)";
      ctx.strokeStyle = "rgba(214,120,146,0.6)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.s, p.s * 0.6, 0, 0, TAU);
      ctx.fill(); ctx.stroke();
    } else if (p.type === "heart") {
      ctx.translate(p.x, p.y);
      const s = p.s / 12;
      ctx.scale(s, s);
      ctx.fillStyle = "rgba(255,168,190,0.92)";
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.bezierCurveTo(-6, -3.4, -12, 2, 0, 12);
      ctx.bezierCurveTo(12, 2, 6, -3.4, 0, 3);
      ctx.fill();
    } else if (p.type === "glow" || p.type === "spark") {
      ctx.restore();
      this.drawSprite(ctx, p, alpha);
      return;
    } else {
      ctx.fillStyle = "rgba(255,251,240,0.9)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  /* ------------------------------------------------------------ effects -- */
  Bouquet.prototype.tapRing = function (sx, sy) {
    const c = el("circle", {
      cx: sx, cy: sy, r: 26, fill: "none",
      stroke: "rgba(255,214,228,0.85)", "stroke-width": "2.5"
    }, this.ringLayer);
    this.fx.push({
      t0: performance.now() / 1000, dur: 0.95, node: c,
      step: function (f) {
        c.setAttribute("r", (26 + 120 * eOutC(f)).toFixed(1));
        c.setAttribute("opacity", (0.9 * (1 - f)).toFixed(3));
      },
      end: function () { if (c.parentNode) c.parentNode.removeChild(c); }
    });
  };

  /* ------------------------------------------------------------- frame -- */
  Bouquet.prototype.frame = function (now) {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frameBound);
    const t = (now - this.t0) / 1000;
    const dt = this.lastNow ? Math.min(0.05, (now - this.lastNow) / 1000) : 0.016;
    this.lastNow = now;
    this.dtFrame = dt;

    if (!this.revealDone) {
      this.applyReveal(t);
      if (t >= this.REVEAL_TOTAL) {
        this.revealDone = true;
        this.state = "idle";
        this.applyReveal(this.REVEAL_TOTAL);
        this.R.forEach(function (item) { item.set(1); item.done = true; });
      }
    }
    this.applyCamera(t);
    this.updateButterflies(t, dt);
    this.updateParticles(dt, t);

    /* transient tap rings */
    for (let i = this.fx.length - 1; i >= 0; i--) {
      const f = this.fx[i];
      const p = (now / 1000 - f.t0) / f.dur;
      if (p >= 1) { f.end(); this.fx.splice(i, 1); }
      else f.step(p);
    }
  };

  Bouquet.prototype.start = function () {
    if (this.running || REDUCED.matches) return;
    this.running = true;
    this.lastNow = 0;
    if (!this.t0) this.t0 = performance.now();
    this.raf = requestAnimationFrame(this.frameBound);
  };
  Bouquet.prototype.stop = function () {
    if (!this.running) return;
    this.running = false;
    cancelAnimationFrame(this.raf);
  };

  /* --------------------------------------------------------------- io --- */
  Bouquet.prototype.init = function () {
    const self = this;
    this.frameBound = this.frame.bind(this);

    /* particle sprites */
    this.sprGold = makeSprite("233,190,120");
    this.sprPink = makeSprite("244,170,196");

    if (REDUCED.matches) {
      this.build();
      this.sizeCanvas();
      return;
    }
    this.build();
    this.sizeCanvas();

    /* ---- lifecycle: run only while the section is on screen ---- */
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (self.state === "waiting") { self.state = "revealing"; self.t0 = performance.now(); }
            if (self.state === "revealing" || self.state === "idle") self.start();
          } else if (self.state === "idle") {
            self.stop();
          }
        });
      }, { threshold: 0.12 });
      io.observe(this.section);
    } else {
      this.state = "revealing";
      this.t0 = performance.now();
      this.start();
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) self.stop();
      else if (self.state !== "waiting") self.start();
    });

    /* ---- interactions ---- */
    const stage = this.stage;
    if (FINE_POINTER.matches) {
      stage.classList.add("bq-hoverable");
      stage.addEventListener("pointerenter", function () {
        self.hoverBoost = true;
        self.section.classList.add("bq-lit");
      });
      stage.addEventListener("pointerleave", function () {
        self.hoverBoost = false;
        self.section.classList.remove("bq-lit");
        self.parTarget.x = 0; self.parTarget.y = 0;
      });
      stage.addEventListener("pointermove", function (e) {
        const r = stage.getBoundingClientRect();
        self.parTarget.x = ((e.clientX - r.left) / r.width * 2 - 1) * 9;
        self.parTarget.y = ((e.clientY - r.top) / r.height * 2 - 1) * 7;
      });
    }

    stage.addEventListener("click", function (e) {
      if (REDUCED.matches) return;
      const cr = self.canvas.getBoundingClientRect();
      const cx = e.clientX - cr.left, cy = e.clientY - cr.top;
      self.spawnTapBurst(cx, cy);
      const sr = self.svg.getBoundingClientRect();
      const sc = sr.width / 1000;
      self.tapRing((e.clientX - sr.left) / sc, (e.clientY - sr.top) / (sr.height / 1180));
    });

    /* ---- resize ---- */
    let rzT = 0;
    window.addEventListener("resize", function () {
      clearTimeout(rzT);
      rzT = setTimeout(function () {
        self.sizeCanvas();
        self.svgCentre = null;
      }, 160);
    });
  };

  Bouquet.prototype.sizeCanvas = function () {
    const c = this.canvas;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cw = c.offsetWidth;
    this.ch = c.offsetHeight;
    c.width = Math.max(1, Math.round(this.cw * dpr));
    c.height = Math.max(1, Math.round(this.ch * dpr));
    this.ctx = c.getContext("2d");
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.svgCentre = null;
  };

  function makeSprite(rgb) {
    const s = 64;
    const cv = document.createElement("canvas");
    cv.width = s; cv.height = s;
    const g = cv.getContext("2d");
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, "rgba(" + rgb + ",0.9)");
    gr.addColorStop(0.4, "rgba(" + rgb + ",0.35)");
    gr.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
    return cv;
  }

  /* -------------------------------------------------------------- boot -- */
  function boot() {
    const section = document.getElementById("bloom");
    if (!section || section.dataset.bqInit) return;
    section.dataset.bqInit = "1";
    applyCopy(section);
    const bq = new Bouquet(section);
    bq.init();
    window.Bouquet = bq;
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
