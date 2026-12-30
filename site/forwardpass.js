/* forwardpass: the 3090 drawn in characters from its photo. The fans turn.
   Only the fan cells are redrawn each frame. */

const RAMP = ' .:-=+*x#%@';
// fan centres and radii in the photo's own pixels
const FANS = [[183, 380, 160], [487, 332, 154], [787, 234, 144]];
const HUB = 0.36;
const BLADES = 7;
const FPS = 20;
// lower edge of the shroud in photo pixels: the bracket and connector below it read as noise in characters
const EDGE = [[0, 600], [55, 608], [225, 575], [500, 515], [700, 468], [997, 400]];
const below = (x, y) => {
  const i = EDGE.findIndex(([ex]) => ex >= x);
  if (i <= 0) return y > EDGE[0][1];
  const [x0, y0] = EDGE[i - 1], [x1, y1] = EDGE[i];
  return y > y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};

export function mountForwardpass(root = document) {
  const fig = root.querySelector('.fp-gpu');
  if (!fig) return;
  const img = fig.querySelector('img');
  const canvas = fig.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  let tone, W, H, cw, ch, atlas, gw, gh, fanCells = [];
  let visible = false, angle = 0;
  let frame = 0, last = 0;

  /* luminance (0..1) of every opaque pixel of the photo; -1 where it is cut out */
  function readPhoto() {
    const c = document.createElement('canvas');
    const w = c.width = img.naturalWidth;
    const h = c.height = img.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, w, h).data;
    const lum = new Float32Array(w * h).fill(-1);
    for (let i = 0; i < w * h; i++) {
      if (d[i * 4 + 3] < 160 || below(i % w, (i / w) | 0)) continue;
      lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
    }
    tone = { w, h, d: lum };
  }

  function sample(px, py) {
    const { w, h, d } = tone;
    const rx = cw * (w / W) / 3, ry = ch * (h / H) / 3;
    let sum = 0, hit = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const x = (px + i * rx) | 0, y = (py + j * ry) | 0;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const v = d[y * w + x];
      if (v >= 0) { sum += v; hit++; }
    }
    return hit > 4 ? sum / hit : -1;
  }

  /* One character. The photo is nearly all black, so it is not copied tone for
     tone: the shroud stays faint with its edges and lettering picked out, and
     each fan gets a clear rim, swept blades and a solid hub with the logo cut out. */
  function drawCell(cell) {
    const [col, row, px, py, fan, q, a, l] = cell;
    ctx.clearRect(col * gw, row * gh, gw, gh);
    let v, strong = 1;
    if (!fan) {
      const sx = cw * tone.w / W, sy = ch * tone.h / H;
      const near = [sample(px - sx, py), sample(px + sx, py), sample(px, py - sy), sample(px, py + sy)];
      const rim = near.some((n) => n < 0);
      const edge = near.reduce((m, n) => (n < 0 ? m : Math.max(m, Math.abs(n - l))), 0);
      v = rim ? 0.55 : Math.min(1, 0.14 + edge * 3.2);
      strong = rim || edge > 0.11 ? 1 : 0;
    } else if (q > 0.9) {
      v = 0.75;
    } else if (q > 0.82) {
      return;
    } else if (q < HUB) {
      v = l > 0.42 ? 0 : 0.95;
    } else {
      const s = (((a + angle + q * 2.4) * BLADES / (Math.PI * 2)) % 1 + 1) % 1;
      v = s < 0.62 ? 0.18 + s * 1.25 : 0;
    }
    const k = Math.min(RAMP.length - 1, Math.round(v * (RAMP.length - 1)));
    if (k) ctx.drawImage(atlas, k * gw, strong * gh, gw, gh, col * gw, row * gh, gw, gh);
  }

  function makeAtlas(dpr) {
    atlas = document.createElement('canvas');
    atlas.width = gw * RAMP.length;
    atlas.height = gh * 2;
    const x = atlas.getContext('2d');
    const css = getComputedStyle(fig);
    x.fillStyle = css.getPropertyValue('--ox').trim() || '#2443d6';
    x.font = `600 ${ch * 1.2 * dpr}px 'Geist', sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    // top row is the faint ink, bottom row the full accent
    for (const [row, alpha] of [[0, 0.45], [1, 1]]) {
      x.globalAlpha = alpha;
      x.save(); x.beginPath(); x.rect(0, row * gh, atlas.width, gh); x.clip();
      for (let i = 0; i < RAMP.length; i++) x.fillText(RAMP[i], (i + 0.5) * gw, (row + 0.5) * gh);
      x.restore();
    }
  }

  function draw() {
    W = fig.clientWidth; H = fig.clientHeight;
    if (!W || !H || !tone) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = Math.max(5.5, Math.min(8, W / 95));
    gw = Math.round(size * 0.8 * dpr); gh = Math.round(size * dpr);
    cw = gw / dpr; ch = gh / dpr;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const cols = Math.ceil(canvas.width / gw), rows = Math.ceil(canvas.height / gh);
    makeAtlas(dpr);

    const sx = tone.w / W, sy = tone.h / H;
    fanCells = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const px = (col + 0.5) * cw * sx, py = (row + 0.5) * ch * sy;
        const l = sample(px, py);
        if (l < 0) continue;
        let fan = null, q = 0, a = 0;
        for (const [x, y, r] of FANS) {
          const d = Math.hypot(px - x, py - y) / r;
          if (d < 1) { fan = true; q = d; a = Math.atan2(py - y, px - x); }
        }
        const cell = [col, row, px, py, fan, q, a, l];
        drawCell(cell);
        if (fan && q >= HUB && q <= 0.82) fanCells.push(cell);
      }
    }
  }

  function spin() {
    for (const cell of fanCells) drawCell(cell);
  }

  function tick(t) {
    frame = requestAnimationFrame(tick);
    if (t - last < 1000 / FPS) return;
    angle += Math.min(0.1, (t - last) / 1000) * 0.6;
    last = t;
    spin();
  }

  /* run the fans only while they can be seen */
  function run() {
    const awake = visible && !document.hidden && !still.matches;
    if (awake && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    if (!awake && frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  async function start() {
    await Promise.all([img.decode(), document.fonts?.ready]);
    readPhoto();
    draw();
    fig.classList.add('is-on');

    new ResizeObserver(() => { if (fig.clientWidth !== W) draw(); }).observe(fig);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.2 }).observe(fig);
    document.addEventListener('visibilitychange', run);
    still.addEventListener('change', run);
  }

  // the image is lazy: wait until it is near before reading it
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    img.loading = 'eager';
    start().catch(() => fig.classList.remove('is-on'));
  }, { rootMargin: '600px' });
  near.observe(fig);
}
