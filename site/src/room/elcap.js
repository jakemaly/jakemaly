// An original painted take on El Capitan at dusk, for the little MacBook Air's desktop.
// Painted procedurally (no photos): a granite monolith catching last light above a pine valley.
// Deterministic, so the 3D screen texture and the open desktop match.

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The rock's silhouette in unit space (x 0..1 across the frame, y 0..1 down). Left foot, the
// sheer prow, the rounded summit, then a long shoulder easing down to the right.
const ROCK = [
  [0.10, 0.80], [0.135, 0.66], [0.16, 0.52], [0.18, 0.40], [0.197, 0.31], [0.212, 0.25],
  [0.228, 0.205], [0.25, 0.178], [0.285, 0.162], [0.33, 0.155], [0.38, 0.158], [0.43, 0.17],
  [0.47, 0.19], [0.5, 0.214], [0.53, 0.226], [0.57, 0.25], [0.62, 0.29], [0.68, 0.33],
  [0.75, 0.37], [0.82, 0.41], [0.9, 0.455], [1.04, 0.5], [1.04, 0.86], [0.08, 0.86],
];

function pathFrom(ctx, pts, w, h) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h)));
  ctx.closePath();
}

function rockTopAt(x) {
  for (let i = 0; i < ROCK.length - 3; i++) {
    const [x0, y0] = ROCK[i];
    const [x1, y1] = ROCK[i + 1];
    if (x >= x0 && x <= x1) return y0 + ((x - x0) / (x1 - x0 || 1)) * (y1 - y0);
  }
  return 0.45;
}

export function paintElCapitan(ctx, w, h, { detail = 1 } = {}) {
  const r = rng(20151001);
  ctx.save();

  // Sky: deep blue overhead into a warm, hazy horizon
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75);
  sky.addColorStop(0, '#1d3a66');
  sky.addColorStop(0.38, '#4f73a3');
  sky.addColorStop(0.68, '#c6a6a2');
  sky.addColorStop(1, '#f0c79c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Thin high clouds catching pink light
  for (let i = 0; i < 9 * detail; i++) {
    const cx = r() * w;
    const cy = h * (0.05 + r() * 0.22);
    const cw = w * (0.12 + r() * 0.22);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cw * 0.5);
    g.addColorStop(0, `rgba(255, 214, 205, ${0.18 + r() * 0.16})`);
    g.addColorStop(1, 'rgba(255, 214, 205, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.16 + r() * 0.1);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = g;
    ctx.fillRect(cx - cw, cy - cw, cw * 2, cw * 2);
    ctx.restore();
  }

  // Distant ridge on the right, cool and hazy
  ctx.fillStyle = '#8b8fab';
  ctx.beginPath();
  ctx.moveTo(-2, h);
  for (let x = 0; x <= 1.01; x += 0.015) {
    ctx.lineTo(x * w, h * (0.6 - Math.sin(x * 7.0 + 1.2) * 0.03 - Math.sin(x * 23.0) * 0.008 + r() * 0.004));
  }
  ctx.lineTo(w + 2, h);
  ctx.closePath();
  ctx.fill();

  // The monolith: alpenglow on the face, cool shadow on the shoulder
  pathFrom(ctx, ROCK, w, h);
  const face = ctx.createLinearGradient(w * 0.1, 0, w * 0.95, 0);
  face.addColorStop(0, '#d9a383');
  face.addColorStop(0.08, '#f1c9a3');
  face.addColorStop(0.3, '#e9bb98');
  face.addColorStop(0.4, '#cf9f88');
  face.addColorStop(0.47, '#8e7f93');
  face.addColorStop(1, '#5f6481');
  ctx.fillStyle = face;
  ctx.fill();

  ctx.save();
  pathFrom(ctx, ROCK, w, h);
  ctx.clip();
  // vertical granite streaks and cracks
  const streaks = Math.round(220 * detail);
  for (let i = 0; i < streaks; i++) {
    const x = r();
    const top = rockTopAt(x);
    const len = 0.08 + r() * 0.42;
    const y0 = top + r() * 0.05;
    const dark = r() < 0.62;
    ctx.strokeStyle = dark ? `rgba(70, 48, 52, ${0.05 + r() * 0.12})` : `rgba(255, 228, 200, ${0.05 + r() * 0.12})`;
    ctx.lineWidth = Math.max(0.6, (0.5 + r() * 2.2) * (w / 1400));
    ctx.beginPath();
    ctx.moveTo(x * w, y0 * h);
    let px = x;
    for (let k = 1; k <= 6; k++) {
      px += (r() - 0.5) * 0.004;
      ctx.lineTo(px * w, (y0 + (len * k) / 6) * h);
    }
    ctx.stroke();
  }
  // the prow's sunlit edge
  const prow = ctx.createLinearGradient(w * 0.12, 0, w * 0.26, 0);
  prow.addColorStop(0, 'rgba(255, 220, 180, 0)');
  prow.addColorStop(0.7, 'rgba(255, 220, 180, 0.28)');
  prow.addColorStop(1, 'rgba(255, 220, 180, 0)');
  ctx.fillStyle = prow;
  ctx.fillRect(w * 0.08, 0, w * 0.2, h);
  // valley haze climbing the base of the wall
  const haze = ctx.createLinearGradient(0, h * 0.45, 0, h * 0.82);
  haze.addColorStop(0, 'rgba(206, 186, 196, 0)');
  haze.addColorStop(1, 'rgba(206, 186, 196, 0.55)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, h * 0.4, w, h * 0.5);
  ctx.restore();

  // Rim light along the summit
  ctx.strokeStyle = 'rgba(255, 236, 214, 0.55)';
  ctx.lineWidth = Math.max(1, w / 900);
  ctx.beginPath();
  for (let i = 3; i < 14; i++) {
    const [x, y] = ROCK[i];
    if (i === 3) ctx.moveTo(x * w, y * h);
    else ctx.lineTo(x * w, y * h);
  }
  ctx.stroke();

  // Talus apron at the foot of the wall
  ctx.fillStyle = 'rgba(176, 160, 166, 0.85)';
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.82);
  for (let x = 0.06; x <= 1.02; x += 0.02) ctx.lineTo(x * w, h * (0.74 + Math.sin(x * 13) * 0.012 + r() * 0.01));
  ctx.lineTo(w, h * 0.86);
  ctx.lineTo(w * 0.06, h * 0.86);
  ctx.closePath();
  ctx.fill();

  // Pine forest: three bands of conifers, each band a single ragged silhouette
  const forest = (count, base, hMin, hMax, top, bottom) => {
    const g = ctx.createLinearGradient(0, h * (base - hMax), 0, h);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const x = (i / count) * w * 1.06 - w * 0.03 + (r() - 0.5) * (w / count) * 1.6;
      const th = h * (hMin + r() * (hMax - hMin));
      const tw = th * (0.26 + r() * 0.12);
      const by = h * base + r() * h * 0.012;
      ctx.moveTo(x, by - th);
      ctx.lineTo(x + tw / 2, by + 1);
      ctx.lineTo(x - tw / 2, by + 1);
      ctx.closePath();
    }
    ctx.rect(0, h * base, w, h * (1 - base));
    ctx.fill();
  };
  forest(Math.round(170 * detail), 0.8, 0.035, 0.07, '#4e575c', '#353d41');
  forest(Math.round(130 * detail), 0.86, 0.06, 0.12, '#323b3f', '#22292c');
  forest(Math.round(80 * detail), 0.95, 0.1, 0.22, '#1d2528', '#111618');

  // A soft vignette, like a real wallpaper
  const vig = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.3, w / 2, h * 0.45, Math.max(w, h) * 0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10, 14, 28, 0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/* ---------------- The real wallpaper photo ----------------
   The desktop uses this photo once it has loaded; until then (or if it fails) it shows the painting above. */
export const WALLPAPER_SRC = '../media/elcap-wallpaper.webp';
let wallImg = null;
let wallPromise = null;
export function loadWallpaper() {
  if (!wallPromise) {
    wallPromise = new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { wallImg = img; resolve(img); };
      img.onerror = () => resolve(null);
      img.src = WALLPAPER_SRC;
    });
  }
  return wallPromise;
}
// Cover-fit the photo into w×h (centered), or fall back to the painting.
export function paintWallpaper(ctx, w, h, opts = {}) {
  if (!wallImg) {
    paintElCapitan(ctx, w, h, opts);
    return false;
  }
  const s = Math.max(w / wallImg.naturalWidth, h / wallImg.naturalHeight);
  const dw = wallImg.naturalWidth * s;
  const dh = wallImg.naturalHeight * s;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(wallImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return true;
}
