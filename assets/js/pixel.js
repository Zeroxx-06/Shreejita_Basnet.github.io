/* ============================================================================
   PIXEL MEMORY ENGINE
   ----------------------------------------------------------------------------
   1) photoToPixel(img, canvas)  — turns a real photograph into a tiny
      pixel-block miniature of ITSELF (downscale → colour quantize →
      nearest-neighbour upscale → subtle block grid). The original photo
      is never modified. Nothing leaves the browser.
   2) renderMotif(canvas, age) — generates a pixel-art motif (butterfly,
      star, flower, heart…) used as a beautiful visual for ages that do
      not have a photograph yet.
   ============================================================================ */

window.PixelArt = (function () {
  "use strict";

  /* ---------------------------- sprite shapes ---------------------------- */
  /* Each sprite is authored as its LEFT half (7 columns, incl. the centre
     column) and mirrored to 13 columns wide. Chars:
        o = primary   O = deep primary   s = secondary
        w = highlight   k = ink   '.' = transparent                        */

  const SPRITES = {
    star: [
      ".......",
      "...o...",
      "...o...",
      "...O...",
      "..ooO..",
      "...oOo.",
      "ooOwOoo",
      "...oOo.",
      "..ooO..",
      "...O...",
      "...o...",
      "...o...",
      "......."
    ],
    heart: [
      ".......",
      ".......",
      ".oo..o.",
      "ooooooo",
      "ooooooo",
      "ooooooo",
      "oOooooo",
      ".oooooo",
      ".ooooo.",
      "..oooO.",
      "...ooo.",
      "....oo.",
      "......."
    ],
    flower: [
      ".......",
      "....o..",
      "..o.o.o",
      ".oOOOOo",
      "ooOwOoo",
      ".oOOOOo",
      "..o.o.o",
      "...os..",
      "...s...",
      "..osos.",
      "...os..",
      "...s...",
      "......."
    ],
    sun: [
      ".......",
      "...s.s.",
      ".s.o.s.",
      "..oooo.",
      ".oOwOoo",
      ".oooooo",
      ".oOOOoo",
      "..oooo.",
      ".s.o.s.",
      "...s.s.",
      ".......",
      ".......",
      "......."
    ],
    moon: [
      ".......",
      "..oooo.",
      ".ooooo.",
      "ooooo..",
      "oOoo...",
      "ooo....",
      "ooo....",
      "ooo....",
      "oOoo...",
      "ooooo..",
      ".ooooo.",
      "..oooo.",
      "......."
    ],
    balloon: [
      ".......",
      "....o..",
      "..oooo.",
      ".oooooo",
      ".oOoooo",
      ".oooooo",
      ".ooooOo",
      "..oooo.",
      "...oO..",
      "....s..",
      "....s..",
      "...s...",
      "......."
    ],
    butterfly: [
      ".....o.",
      "..oo..k",
      ".ooooOk",
      ".ooooOk",
      "oooooOk",
      ".oooOok",
      "..oo.ok",
      "...o..k",
      "......k",
      "......k",
      ".....k.",
      "....o..",
      "......."
    ],
    gift: [
      ".......",
      "...sss.",
      "....s..",
      "......o",
      "ooooooo",
      ".oooooO",
      ".oooooO",
      ".oooooO",
      ".oooooO",
      ".oooooO",
      ".oooooO",
      ".......",
      "......."
    ],
    candle: [
      ".......",
      ".....wO",
      "......w",
      "....sss",
      "....ooo",
      "....oOo",
      "....ooo",
      "....oOo",
      "....ooo",
      "....oOo",
      "....ooo",
      "....ooo",
      "......."
    ]
  };

  const SHAPE_ORDER = ["star", "flower", "sun", "butterfly", "heart", "balloon",
                       "moon", "butterfly", "star", "heart", "flower", "gift",
                       "sun", "moon", "butterfly", "heart", "candle", "gift"];

  /* Per-age colour themes — primary / deep / secondary (warm & muted) */
  const THEMES = [
    { o: "#d9a94e", O: "#b8873a", s: "#e0ab84" }, // gold / peach
    { o: "#dfa097", O: "#c97771", s: "#d9a94e" }, // blush / gold
    { o: "#ab8fc6", O: "#8a72a8", s: "#dfa097" }, // lavender / blush
    { o: "#e0ab84", O: "#c18662", s: "#d9a94e" }, // peach / gold
    { o: "#e6d3ac", O: "#c9a45c", s: "#ab8fc6" }, // ivory / lavender
    { o: "#c9a45c", O: "#9a7434", s: "#f4c9c4" }  // deep gold / blush
  ];

  function mirror(half) {
    const out = [];
    for (const row of half) {
      const r = String(row).slice(0, 7);
      while (r.length < 7) r += ".";
      let full = r;
      for (let c = 5; c >= 0; c--) full += r[c];
      out.push(full);
    }
    while (out.length < 13) out.push(".......");
    return out.slice(0, 13);
  }

  /* ----------------------- photo → pixel miniature ----------------------- */
  function photoToPixel(img, canvas, opts) {
    opts = opts || {};
    const cols = opts.cols || 54;
    const aspect = (img.naturalHeight || img.height) / (img.naturalWidth || img.width);
    if (!isFinite(aspect) || aspect <= 0) return false;
    const rows = Math.max(10, Math.round(cols * aspect));

    // 1) Downscale with smoothing (averages colours inside each block)
    const tmp = document.createElement("canvas");
    tmp.width = cols; tmp.height = rows;
    const tctx = tmp.getContext("2d");
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(img, 0, 0, cols, rows);

    // 2) Quantize colours slightly — gives a clean "block art" feel
    const steps = opts.steps || 6;
    const q = 255 / (steps - 1);
    const id = tctx.getImageData(0, 0, cols, rows);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i]     = Math.min(255, Math.round(d[i]     / q) * q);
      d[i + 1] = Math.min(255, Math.round(d[i + 1] / q) * q);
      d[i + 2] = Math.min(255, Math.round(d[i + 2] / q) * q);
    }
    tctx.putImageData(id, 0, 0);

    // 3) Upscale with nearest-neighbour so blocks stay crisp
    const scale = 4;
    canvas.width = cols * scale;
    canvas.height = rows * scale;
    canvas.style.aspectRatio = cols + " / " + rows;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(tmp, 0, 0, cols, rows, 0, 0, canvas.width, canvas.height);

    // 4) Subtle block grid for the miniature aesthetic
    if (opts.grid !== false) {
      ctx.strokeStyle = "rgba(46, 42, 51, 0.10)";
      ctx.lineWidth = 1;
      for (let x = 1; x < cols; x++) {
        ctx.beginPath();
        ctx.moveTo(x * scale + 0.5, 0);
        ctx.lineTo(x * scale + 0.5, canvas.height);
        ctx.stroke();
      }
      for (let y = 1; y < rows; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * scale + 0.5);
        ctx.lineTo(canvas.width, y * scale + 0.5);
        ctx.stroke();
      }
    }
    return true;
  }

  /* --------------------- generative pixel-art motif ---------------------- */
  function renderMotif(canvas, age) {
    const name = SHAPE_ORDER[(Math.max(1, age) - 1) % SHAPE_ORDER.length];
    const theme = THEMES[(Math.max(1, age) - 1) % THEMES.length];
    const rows = mirror(SPRITES[name] || SPRITES.star);
    const scale = 6;
    const w = 13 * scale, h = 13 * scale;

    canvas.width = w;
    canvas.height = h;
    canvas.style.aspectRatio = "1 / 1";
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    const colors = {
      o: theme.o, O: theme.O, s: theme.s,
      w: "#fdf6e6", k: "#5a4f63", ".": null
    };

    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < 13; c++) {
        const col = colors[rows[r][c]];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(c * scale, r * scale, scale, scale);
      }
    }

    // Soft aura behind the motif
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(233, 213, 160, 0.35)");
    g.addColorStop(1, "rgba(233, 213, 160, 0)");
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    return true;
  }

  /* --------------------- attach pixel from a photo URL -------------------- */
  function attachPixelFromURL(url, canvas, altText, fallbackAge) {
    const img = new Image();
    img.onload = function () {
      try { photoToPixel(img, canvas); }
      catch (e) { renderMotif(canvas, fallbackAge || 1); }
    };
    img.onerror = function () {
      renderMotif(canvas, fallbackAge || 1);
    };
    img.alt = altText || "";
    img.src = url;
  }

  return { photoToPixel, renderMotif, attachPixelFromURL };
})();
