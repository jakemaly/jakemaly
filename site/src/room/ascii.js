export const RAMP = [...' .:-=+*#%@'];

function seededRng(seed) {
  let x = (seed >>> 0) || 1;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

function toHex(r, g, b) {
  const h = (n) => Math.max(0, Math.min(255, n | 0)).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class AsciiRenderer {
  constructor(targetCanvas, monoFont = '"JetBrains Mono", ui-monospace, "SF Mono", monospace') {
    this.canvas = targetCanvas;
    this.ctx = targetCanvas.getContext('2d');
    this.mono = monoFont;

    this.sampleCanvas = document.createElement('canvas');
    this.sampleCtx = this.sampleCanvas.getContext('2d', { willReadFrequently: true });

    this.scratchCanvas = document.createElement('canvas');
    this.scratchCtx = this.scratchCanvas.getContext('2d');

    // Cached glyph atlas strips keyed by `${fs}|${dpr}|${hex}`
    this.atlasCache = new Map();
    this.metricsCache = new Map();
    this.lastFrame = null;
    this.dpr = Math.min(1.5, window.devicePixelRatio || 1);
  }

  resize(width, height) {
    this.dpr = Math.min(1.5, window.devicePixelRatio || 1);
    this.canvas.width = Math.max(1, Math.round(width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.clearCache();
  }

  clearCache() {
    this.atlasCache.clear();
    this.metricsCache.clear();
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width / this.dpr, this.canvas.height / this.dpr);
  }

  getMetrics(fs) {
    const key = `${fs}|${this.dpr}`;
    if (this.metricsCache.has(key)) return this.metricsCache.get(key);
    const ctx = this.ctx;
    ctx.save();
    ctx.font = `500 ${fs}px ${this.mono}`;
    const cw0 = Math.max(4, ctx.measureText('M').width);
    ctx.restore();
    const ch0 = Math.max(6, Math.round(fs * 1.24));
    const cw = Math.ceil(cw0 * this.dpr);
    const ch = Math.ceil(ch0 * this.dpr);
    const m = { cw0, ch0, cw, ch, fs };
    this.metricsCache.set(key, m);
    return m;
  }

  getAtlasStrip(metrics, hex) {
    const key = `${metrics.fs}|${this.dpr}|${hex}`;
    const hit = this.atlasCache.get(key);
    if (hit) return hit;

    // Keep cache compact (~140 colour strips max)
    if (this.atlasCache.size > 140) {
      const firstKey = this.atlasCache.keys().next().value;
      this.atlasCache.delete(firstKey);
    }

    const strip = document.createElement('canvas');
    strip.width = metrics.cw * RAMP.length;
    strip.height = metrics.ch;
    const x = strip.getContext('2d');
    x.font = `500 ${metrics.fs * this.dpr}px ${this.mono}`;
    x.textBaseline = 'top';
    x.fillStyle = hex;
    const yOff = (metrics.ch - metrics.fs * this.dpr) * 0.5;
    for (let i = 0; i < RAMP.length; i++) {
      x.fillText(RAMP[i], i * metrics.cw, yOff);
    }
    this.atlasCache.set(key, strip);
    return strip;
  }

  /* Quantize RGB into rich, crisp terminal colours (boosts darks slightly, preserves red apple / cyan screen / green leaves / warm gold) */
  quantizeColor(r, g, b, invert = false) {
    if (invert) {
      r = 255 - r;
      g = 255 - g;
      b = 255 - b;
    }
    // Crisp saturation + contrast lift so cyan terminal, red apple, green leaves, and warm oak pop cleanly on #121316
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const satBoost = 1.42;
    let rr = luma + (r - luma) * satBoost;
    let gg = luma + (g - luma) * satBoost;
    let bb = luma + (b - luma) * satBoost;

    // Gentle shadow lift while keeping architectural shading crisp
    const lift = 22;
    rr = Math.min(255, Math.max(0, rr * 0.96 + lift));
    gg = Math.min(255, Math.max(0, gg * 0.96 + lift));
    bb = Math.min(255, Math.max(0, bb * 0.96 + lift));

    // Quantize to 24-step buckets (high cache hit rate & vivid colour fidelity)
    const qr = Math.min(255, Math.round(rr / 24) * 24);
    const qg = Math.min(255, Math.round(gg / 24) * 24);
    const qb = Math.min(255, Math.round(bb / 24) * 24);
    return toHex(qr, qg, qb);
  }

  /* Render a full coloured ASCII frame from the WebGL canvas via fast 2D downsample */
  render(sourceCanvas, opts = {}) {
    const {
      fontSize = 10,
      bg = '#121316',
      fillBg = true,
      invert = false,
      alphaThreshold = 20,
      fade = 1,
      shudder = 0,
      seed = 1,
      ink = false, // the page's own colours: grey type on white, denser where the room is darker
    } = opts;

    const W = this.canvas.width / this.dpr;
    const H = this.canvas.height / this.dpr;
    const metrics = this.getMetrics(fontSize);
    const cols = Math.max(8, Math.floor(W / metrics.cw0));
    const rows = Math.max(6, Math.floor(H / metrics.ch0));

    if (this.sampleCanvas.width !== cols || this.sampleCanvas.height !== rows) {
      this.sampleCanvas.width = cols;
      this.sampleCanvas.height = rows;
    }

    // Hardware-accelerated downsample of the rendered WebGL frame (no readRenderTargetPixels stall!)
    const sctx = this.sampleCtx;
    sctx.clearRect(0, 0, cols, rows);
    sctx.imageSmoothingEnabled = true;
    sctx.drawImage(sourceCanvas, 0, 0, cols, rows);
    const data = sctx.getImageData(0, 0, cols, rows).data;

    const ctx = this.ctx;
    if (fillBg) {
      ctx.fillStyle = ink ? '#fff' : invert ? '#ece6da' : bg;
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.clearRect(0, 0, W, H);
    }

    const ox = (W - cols * metrics.cw0) * 0.5;
    const oy = (H - rows * metrics.ch0) * 0.5;
    const cells = new Array(cols * rows);
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = fade;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = (y * cols + x) * 4;
        const a = data[idx + 3];
        if (a < (ink ? 70 : alphaThreshold)) {
          cells[y * cols + x] = null;
          continue;
        }
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        // S-curve contrast stretch so walls, bed folds, desk edges & leaves carve crisp distinct glyphs
        const cLuma = Math.min(1, Math.max(0, (luma - 0.08) * 1.22));
        const v = ink ? 1 - cLuma * 0.85 : Math.pow(cLuma, 1.05);
        const gi = Math.max(1, Math.min(RAMP.length - 1, Math.round(0.6 + v * (RAMP.length - 1.6))));
        const grey = Math.round((17 + cLuma * 153) / 17) * 17;
        const hex = ink ? toHex(grey, grey, grey) : this.quantizeColor(r, g, b, invert);
        const strip = this.getAtlasStrip(metrics, hex);

        ctx.drawImage(
          strip,
          gi * metrics.cw, 0, metrics.cw, metrics.ch,
          ox + x * metrics.cw0, oy + y * metrics.ch0,
          metrics.cw0, metrics.ch0
        );
        cells[y * cols + x] = { ch: RAMP[gi], hex };
      }
    }
    ctx.globalAlpha = 1;

    // Optional crisp horizontal scanline shudder
    if (shudder > 0.01) {
      this.applyShudder(shudder, metrics.cw0, metrics.ch0, seed);
    }

    this.lastFrame = { cols, rows, cw: metrics.cw0, ch: metrics.ch0, bg, cells };
    return this.lastFrame;
  }

  /* Brief, tasteful scanline ASCII glitch burst overlaid on the live 3D room */
  renderGlitchBurst(sourceCanvas, progress, seed) {
    // progress: 0 -> 1 over ~420ms
    const W = this.canvas.width / this.dpr;
    const H = this.canvas.height / this.dpr;
    const rng = seededRng(seed);
    const metrics = this.getMetrics(10);
    const cols = Math.max(8, Math.floor(W / metrics.cw0));
    const rows = Math.max(6, Math.floor(H / metrics.ch0));

    if (this.sampleCanvas.width !== cols || this.sampleCanvas.height !== rows) {
      this.sampleCanvas.width = cols;
      this.sampleCanvas.height = rows;
    }

    const sctx = this.sampleCtx;
    sctx.clearRect(0, 0, cols, rows);
    sctx.drawImage(sourceCanvas, 0, 0, cols, rows);
    const data = sctx.getImageData(0, 0, cols, rows).data;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);
    const ox = (W - cols * metrics.cw0) * 0.5;
    const oy = (H - rows * metrics.ch0) * 0.5;

    // Envelope peaks fast then decays cleanly
    const env = Math.sin(Math.min(1, progress) * Math.PI);
    const invertFlash = progress > 0.18 && progress < 0.30;
    const bandCount = Math.max(2, Math.round(3 + env * 5));

    ctx.imageSmoothingEnabled = false;
    for (let b = 0; b < bandCount; b++) {
      const startRow = Math.floor(rng() * (rows - 2));
      const heightRows = 1 + Math.floor(rng() * Math.max(2, Math.round(rows * 0.10 * env)));
      const endRow = Math.min(rows, startRow + heightRows);
      const shiftCells = Math.round((rng() * 2 - 1) * (3 + env * 5));
      const bandBg = invertFlash ? 'rgba(236, 230, 218, 0.92)' : 'rgba(18, 19, 22, 0.90)';

      ctx.fillStyle = bandBg;
      ctx.fillRect(0, oy + startRow * metrics.ch0, W, (endRow - startRow) * metrics.ch0);

      for (let y = startRow; y < endRow; y++) {
        for (let x = 0; x < cols; x++) {
          const sx = Math.max(0, Math.min(cols - 1, x - shiftCells));
          const idx = (y * cols + sx) * 4;
          if (data[idx + 3] < 24) continue;
          const r = data[idx];
          const g = data[idx + 1];
          const bCol = data[idx + 2];
          const luma = (0.2126 * r + 0.7152 * g + 0.0722 * bCol) / 255;
          const gi = Math.max(1, Math.min(RAMP.length - 1, Math.round(0.8 + luma * (RAMP.length - 1.8))));
          const hex = this.quantizeColor(r, g, bCol, invertFlash);
          const strip = this.getAtlasStrip(metrics, hex);
          ctx.drawImage(
            strip,
            gi * metrics.cw, 0, metrics.cw, metrics.ch,
            ox + x * metrics.cw0, oy + y * metrics.ch0,
            metrics.cw0, metrics.ch0
          );
        }
      }
    }
  }

  applyShudder(amp, cw, ch, seed) {
    const ctx = this.ctx;
    const cv = this.canvas;
    const sc = this.scratchCanvas;
    if (sc.width !== cv.width || sc.height !== cv.height) {
      sc.width = cv.width;
      sc.height = cv.height;
    }
    this.scratchCtx.clearRect(0, 0, sc.width, sc.height);
    this.scratchCtx.drawImage(cv, 0, 0);

    const rng = seededRng(seed);
    const W = cv.width / this.dpr;
    const H = cv.height / this.dpr;
    const bands = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < bands; i++) {
      const bh = ch * (1 + Math.floor(rng() * 4));
      const y = Math.floor(rng() * (H / ch)) * ch;
      const dx = Math.round((rng() * 2 - 1) * 4 * amp) * cw;
      if (!dx) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y, W, bh);
      ctx.clip();
      ctx.clearRect(0, y, W, bh);
      ctx.drawImage(sc, 0, y * this.dpr, cv.width, bh * this.dpr, dx, y, W, bh);
      ctx.restore();
    }
  }

  /* ---------------- Cached On-Demand Exports (.txt / .svg / .png) ---------------- */
  exportTxt() {
    if (!this.lastFrame) return '';
    const { cols, rows, cells } = this.lastFrame;
    const lines = [];
    for (let y = 0; y < rows; y++) {
      let line = '';
      for (let x = 0; x < cols; x++) {
        const c = cells[y * cols + x];
        line += c ? c.ch : ' ';
      }
      lines.push(line.replace(/\s+$/, ''));
    }
    // Trim leading/trailing empty lines cleanly
    while (lines.length && !lines[0]) lines.shift();
    while (lines.length && !lines[lines.length - 1]) lines.pop();
    return lines.join('\n');
  }

  exportSvg() {
    if (!this.lastFrame) return '';
    const { cols, rows, cw, ch, bg, cells } = this.lastFrame;
    const pad = 16;
    const w = Math.ceil(cols * cw + pad * 2);
    const h = Math.ceil(rows * ch + pad * 2);
    const fs = Math.round(ch / 1.24);

    const out = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`,
      `<rect width="100%" height="100%" fill="${bg}"/>`,
      `<g font-family="JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace" font-size="${fs}" font-weight="500" xml:space="preserve">`,
    ];

    for (let y = 0; y < rows; y++) {
      let hasInk = false;
      const spans = [];
      let runHex = null;
      let runText = '';

      const flush = () => {
        if (!runText) return;
        if (runHex) {
          spans.push(`<tspan fill="${runHex}">${escapeXml(runText)}</tspan>`);
        } else {
          spans.push(escapeXml(runText));
        }
        runText = '';
      };

      for (let x = 0; x < cols; x++) {
        const c = cells[y * cols + x];
        const hex = c ? c.hex : null;
        const chChar = c ? c.ch : ' ';
        if (c) hasInk = true;
        if (hex !== runHex) {
          flush();
          runHex = hex;
        }
        runText += chChar;
      }
      flush();

      if (hasInk) {
        const yy = (pad + (y + 0.85) * ch).toFixed(1);
        out.push(`<text x="${pad}" y="${yy}">${spans.join('')}</text>`);
      }
    }

    out.push('</g></svg>');
    return out.join('\n');
  }

  exportPngDataUrl() {
    return this.canvas.toDataURL('image/png');
  }
}
