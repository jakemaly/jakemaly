// The den: what makes the tech corner feel lived in and switched on.
// Animated screens in a 3Blue1Brown palette, a Lorenz attractor print, mini lights, a lamp, the fanless PC,
// a white rug, and the small things on the desk. Builders return a Group on y = 0, front toward local +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const Std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
function add(parent, geo, mat, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, cast = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
const rbox = (w, h, d, r = 0.004, seg = 2) => {
  const rr = Math.min(r, w / 2 - 0.0005, h / 2 - 0.0005, d / 2 - 0.0005);
  return rr > 0.0008 ? new RoundedBoxGeometry(w, h, d, seg, rr) : new THREE.BoxGeometry(w, h, d);
};
function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function canvasTex(w, h, draw, { srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// 3Blue1Brown-ish palette
export const B1B = {
  bg: '#0c0d10',
  blue: '#58c4dd',
  blueD: '#236b8e',
  teal: '#5cd0b3',
  yellow: '#f4d345',
  red: '#fc6255',
  grey: '#8a8f98',
  white: '#ece9e2',
};
const SERIF = '"Latin Modern Roman", "CMU Serif", "Times New Roman", Georgia, serif';
const MONO = '"Geist Mono", "JetBrains Mono", Menlo, monospace';

/* ---------------- Main monitor: a small network thinking, next-token style ---------------- */
const NET = (() => {
  const L = [5, 7, 7, 4];
  const R = rng(19);
  const W = [];
  for (let l = 0; l < L.length - 1; l++) {
    const m = [];
    for (let i = 0; i < L[l]; i++) {
      const row = [];
      for (let j = 0; j < L[l + 1]; j++) row.push((R() * 2 - 1) * (0.35 + R() * 0.65));
      m.push(row);
    }
    W.push(m);
  }
  const ph = L.map((n) => Array.from({ length: n }, () => R() * Math.PI * 2));
  return { L, W, ph };
})();
const TOKENS = ['think', 'build', 'learn', 'ship'];

export function paintNeuralNet(c, w, h, t) {
  const { L, W, ph } = NET;
  c.fillStyle = B1B.bg;
  c.fillRect(0, 0, w, h);
  const x0 = w * 0.13;
  const x1 = w * 0.7;
  const top = h * 0.13;
  const bot = h * 0.74;
  const pos = L.map((n, l) => {
    const x = x0 + ((x1 - x0) * l) / (L.length - 1);
    const sp = Math.min((bot - top) / Math.max(1, n - 1), h * 0.1);
    const yc = (top + bot) / 2;
    return Array.from({ length: n }, (_, j) => [x, yc + (j - (n - 1) / 2) * sp]);
  });
  // a wave of activity passes through the layers, over and over
  const front = ((t * 0.42) % 1.35) * L.length - 0.4;
  const act = L.map((n, l) => Array.from({ length: n }, (_, j) => {
    const base = 0.5 + 0.5 * Math.sin(t * 0.7 + ph[l][j]);
    const hit = Math.exp(-((front - l) ** 2) * 2.2);
    return Math.min(1, base * 0.55 + hit * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(ph[l][j] * 3))));
  }));
  // edges: blue for positive weights, red for negative; brighter while the wave crosses them
  c.lineCap = 'round';
  for (let l = 0; l < L.length - 1; l++) {
    const glow = Math.exp(-((front - (l + 0.5)) ** 2) * 2.4);
    for (let i = 0; i < L[l]; i++) {
      for (let j = 0; j < L[l + 1]; j++) {
        const wt = W[l][i][j];
        const a = 0.08 + Math.abs(wt) * (0.18 + 0.55 * glow * act[l][i]);
        c.strokeStyle = wt > 0 ? `rgba(88,196,221,${a.toFixed(3)})` : `rgba(252,98,85,${(a * 0.9).toFixed(3)})`;
        c.lineWidth = 0.6 + Math.abs(wt) * 1.6;
        c.beginPath();
        c.moveTo(pos[l][i][0], pos[l][i][1]);
        c.lineTo(pos[l + 1][j][0], pos[l + 1][j][1]);
        c.stroke();
      }
    }
  }
  // neurons: filled by their activation, like the video
  const r = Math.max(6, h * 0.032);
  pos.forEach((col, l) => col.forEach(([x, y], j) => {
    const v = Math.round(255 * act[l][j]);
    c.fillStyle = `rgb(${v},${v},${v})`;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = B1B.white;
    c.lineWidth = 1.4;
    c.stroke();
  }));
  // the output layer reads out a next-token guess: a softmax that settles as the wave arrives
  const out = act[L.length - 1];
  const ex = out.map((a) => Math.exp(a * 3.2));
  const sum = ex.reduce((a, b) => a + b, 0);
  const best = ex.indexOf(Math.max(...ex));
  pos[L.length - 1].forEach(([x, y], j) => {
    const p = ex[j] / sum;
    c.fillStyle = j === best ? B1B.yellow : B1B.grey;
    c.font = `italic ${Math.round(h * 0.05)}px ${SERIF}`;
    c.textBaseline = 'middle';
    c.fillText(TOKENS[j], x + r + w * 0.03, y);
    c.fillStyle = j === best ? 'rgba(244,211,69,0.85)' : 'rgba(138,143,152,0.5)';
    c.fillRect(x + r + w * 0.14, y - h * 0.012, p * w * 0.14, h * 0.024);
  });
  // the equation underneath
  c.fillStyle = B1B.white;
  c.font = `italic ${Math.round(h * 0.062)}px ${SERIF}`;
  c.textBaseline = 'alphabetic';
  c.fillText('a′ = σ( W a + b )', w * 0.13, h * 0.875);
  // a quiet progress bar: it reads as a video that's playing
  const u = (t / 90) % 1;
  c.fillStyle = 'rgba(236,233,226,0.16)';
  c.fillRect(w * 0.04, h * 0.955, w * 0.92, 2);
  c.fillStyle = B1B.blue;
  c.fillRect(w * 0.04, h * 0.955, w * 0.92 * u, 2);
  c.beginPath();
  c.arc(w * 0.04 + w * 0.92 * u, h * 0.955 + 1, 3.2, 0, Math.PI * 2);
  c.fill();
}

/* ---------------- Second monitor: a training run on the box ---------------- */
function noise1(x) {
  const i = Math.floor(x);
  const f = x - i;
  const h = (n) => {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  const u = f * f * (3 - 2 * f);
  return h(i) * (1 - u) + h(i + 1) * u;
}
export function paintTraining(c, w, h, t) {
  c.fillStyle = B1B.bg;
  c.fillRect(0, 0, w, h);
  const pad = w * 0.04;
  c.textBaseline = 'alphabetic';
  c.fillStyle = B1B.grey;
  c.font = `500 ${Math.round(h * 0.055)}px ${MONO}`;
  c.fillText('forwardpass', pad, h * 0.1);
  c.textAlign = 'right';
  const step = Math.floor(18400 + t * 3.2);
  c.fillText(`step ${step.toLocaleString('en-US')}`, w - pad, h * 0.1);
  c.textAlign = 'left';
  // reward climbing (yellow) and loss falling (blue), both streaming in from the right
  const gx = pad;
  const gw = w * 0.6;
  const gy = h * 0.17;
  const gh = h * 0.58;
  c.strokeStyle = 'rgba(138,143,152,0.25)';
  c.lineWidth = 1;
  for (let k = 0; k <= 3; k++) {
    const y = gy + (gh * k) / 3;
    c.beginPath();
    c.moveTo(gx, y);
    c.lineTo(gx + gw, y);
    c.stroke();
  }
  const N = 90;
  const curve = (col, f) => {
    c.strokeStyle = col;
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const v = f(u);
      const x = gx + u * gw;
      const y = gy + gh * (1 - v);
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke();
  };
  const s = t * 0.9;
  curve(B1B.yellow, (u) => 0.18 + 0.66 * (1 - Math.exp(-u * 2.6)) + (noise1(u * 40 + s) - 0.5) * 0.12);
  curve(B1B.blue, (u) => 0.12 + 0.7 * Math.exp(-u * 2.2) + (noise1(u * 38 + s + 50) - 0.5) * 0.08);
  c.font = `italic ${Math.round(h * 0.06)}px ${SERIF}`;
  c.fillStyle = B1B.yellow;
  c.fillText('reward', gx + 4, gy + gh * 0.12);
  c.fillStyle = B1B.blue;
  c.fillText('loss', gx + 4, gy + gh * 0.95);
  // an attention map: one head, the diagonal and a few long-range looks
  const ax = w * 0.7;
  const aw = w * 0.26;
  const n = 10;
  const cs = aw / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      const d = i - j;
      let a = Math.exp(-d * 0.9) * 0.8 + (noise1(i * 3.1 + j * 7.7 + Math.floor(t * 0.6)) > 0.78 ? 0.55 : 0);
      a = Math.min(1, a);
      c.fillStyle = `rgba(88,196,221,${(0.08 + a * 0.85).toFixed(3)})`;
      c.fillRect(ax + j * cs, gy + i * cs, cs - 1, cs - 1);
    }
  }
  c.fillStyle = B1B.grey;
  c.font = `500 ${Math.round(h * 0.045)}px ${MONO}`;
  c.fillText('attn', ax, gy + aw + h * 0.07);
  // the GPU at the bottom
  const util = 0.9 + 0.08 * Math.sin(t * 1.7) * Math.sin(t * 0.43);
  const by = h * 0.86;
  c.fillStyle = 'rgba(138,143,152,0.22)';
  c.fillRect(pad, by, w - pad * 2, h * 0.035);
  c.fillStyle = B1B.teal;
  c.fillRect(pad, by, (w - pad * 2) * util, h * 0.035);
  c.fillStyle = B1B.grey;
  c.font = `500 ${Math.round(h * 0.048)}px ${MONO}`;
  c.fillText(`RTX 3090  ${Math.round(util * 100)}%`, pad, by - h * 0.025);
  c.textAlign = 'right';
  c.fillText('22.4 / 24 GB', w - pad, by - h * 0.025);
  c.textAlign = 'left';
}

/* ---------------- A Lorenz attractor print: thin lines that glow from blue to yellow ---------------- */
export function drawLorenz(c, w, h) {
  c.fillStyle = '#0d0e12';
  c.fillRect(0, 0, w, h);
  let x = 0.1;
  let y = 0;
  let z = 0;
  const sg = 10;
  const rh = 28;
  const bt = 8 / 3;
  const dt = 0.0045;
  const k = w / 58;
  const cx = w / 2;
  const cy = h * 0.74;
  c.globalCompositeOperation = 'lighter';
  c.lineWidth = Math.max(1, w / 420);
  const steps = 16000;
  const A = new THREE.Color(B1B.blueD);
  const Bc = new THREE.Color(B1B.blue);
  const Cc = new THREE.Color(B1B.yellow);
  const col = new THREE.Color();
  let px = cx;
  let py = cy;
  for (let i = 0; i < steps; i++) {
    const dx = sg * (y - x);
    const dy = x * (rh - z) - y;
    const dz = x * y - bt * z;
    x += dx * dt;
    y += dy * dt;
    z += dz * dt;
    const sx = cx + x * k;
    const sy = cy - (z - 4) * k * 0.98;
    if (i > 200 && i % 2 === 0) {
      const u = i / steps;
      if (u < 0.5) col.copy(A).lerp(Bc, u * 2);
      else col.copy(Bc).lerp(Cc, (u - 0.5) * 2);
      c.strokeStyle = `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.42)`;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(sx, sy);
      c.stroke();
      px = sx;
      py = sy;
    } else if (i <= 200) {
      px = sx;
      py = sy;
    }
  }
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = 'rgba(236,233,226,0.78)';
  c.textAlign = 'center';
  c.font = `italic ${Math.round(w * 0.05)}px ${SERIF}`;
  c.fillText('ẋ = σ(y − x)', w / 2, h * 0.84);
  c.fillText('ẏ = x(ρ − z) − y', w / 2, h * 0.89);
  c.fillText('ż = xy − βz', w / 2, h * 0.94);
  c.textAlign = 'left';
}

/* ---------------- The rug: value noise for the pile and its grey markings ---------------- */
function vnoise(R, n) {
  const g = new Float32Array(n * n);
  for (let i = 0; i < g.length; i++) g[i] = R();
  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const at = (a, b) => g[(((b % n) + n) % n) * n + (((a % n) + n) % n)];
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
  };
}
export function makeWhiteRug(w = 1.7, l = 2.45, size = 600) {
  // A soft white pile rug with faded grey markings: broad washes broken into streaks along
  // the weave (a distressed print, not stone veins), a thin woven border, tufted grain.
  const R = rng(41);
  const nz = vnoise(R, 64);
  const nz2 = vnoise(rng(7), 64);
  const H = Math.round(size * l / w); // keep the pixels square on the rug
  const c = document.createElement('canvas');
  c.width = size;
  c.height = H;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, H);
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < size; x++) {
      const mx = (x / size) * w; // metres across
      const my = (y / H) * l;    // metres along
      // broad soft patches of grey
      const blot = nz(mx * 2.2 + 3, my * 2.2 + 9) * 0.65 + nz(mx * 5.1, my * 5.1) * 0.35;
      // ...broken into streaks along the weave: stretched hard along the rug's length
      const streak = nz2(mx * 3.2, my * 46) * 0.6 + nz2(mx * 9 + 5, my * 90) * 0.4;
      let grey = ss(0.44, 0.66, blot) * ss(0.26, 0.62, streak) * 1.0;
      // a faint all-over wash so it isn't paper white
      grey += ss(0.45, 0.9, nz(mx * 1.1 + 20, my * 1.1)) * 0.12;
      // a thin border band, also worn into streaks
      const e = Math.min(mx, my, w - mx, l - my);
      const band = ss(0.07, 0.078, e) * (1 - ss(0.098, 0.106, e));
      grey += band * (0.35 + 0.35 * ss(0.25, 0.6, streak));
      // the bound edge
      grey += (1 - ss(0.008, 0.02, e)) * 0.22;
      // tufts: small clumps plus per-fibre speckle
      const tuft = nz(mx * 160, my * 160) - 0.5;
      const fib = R() - 0.5;
      let g = 245 - grey * 84 + tuft * 18 + fib * 12;
      g = Math.max(150, Math.min(252, g));
      const i = (y * size + x) * 4;
      img.data[i] = g + 1;
      img.data[i + 1] = g;
      img.data[i + 2] = g - 3;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  // pile bump: tileable tufts (the noise grid wraps every 64 cells), repeated over the rug
  const bs = 256;
  const bc = document.createElement('canvas');
  bc.width = bc.height = bs;
  const bctx = bc.getContext('2d');
  const bimg = bctx.createImageData(bs, bs);
  const RB = rng(99);
  for (let y = 0; y < bs; y++) {
    for (let x = 0; x < bs; x++) {
      const u = (x / bs) * 64;
      const v = (y / bs) * 64;
      const clump = nz(u, v) * 0.6 + nz2(u * 2 % 64, v * 2 % 64) * 0.4;
      const bv = 70 + clump * 140 + (RB() - 0.5) * 70;
      const i = (y * bs + x) * 4;
      bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = Math.max(0, Math.min(255, bv));
      bimg.data[i + 3] = 255;
    }
  }
  bctx.putImageData(bimg, 0, 0);
  const bump = new THREE.CanvasTexture(bc);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(w / 0.16, l / 0.16); // one tile per 16 cm: tufts about 2.5 mm
  return { map, bump };
}

/* ---------------- A small table lamp: ceramic base, pleated linen shade that glows ---------------- */
// returns { g, shadeMat, bulbMat, lightPos }
export function buildTableLamp() {
  const g = new THREE.Group();
  g.name = 'tableLamp';
  const ceramic = Std(0xb9a58a, { roughness: 0.45 });
  const brass = Std(0xc59f5c, { roughness: 0.35, metalness: 0.65 });
  // a gourd-shaped base
  const prof = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    prof.push(new THREE.Vector2(0.018 + 0.042 * Math.sin(Math.PI * (0.12 + u * 0.8)) ** 1.2, u * 0.15));
  }
  add(g, new THREE.LatheGeometry(prof, 28), ceramic);
  add(g, new THREE.CylinderGeometry(0.004, 0.004, 0.08, 8), brass, { y: 0.19 });
  // pleated shade: a cone whose radius ripples around
  const shadeGeo = new THREE.CylinderGeometry(0.06, 0.095, 0.11, 64, 1, true);
  const p = shadeGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + 0.035 * Math.cos(a * 28);
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  shadeGeo.computeVertexNormals();
  const shadeMat = new THREE.MeshStandardMaterial({ color: 0xf1e6d2, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffb466, emissiveIntensity: 0.0 });
  const shade = add(g, shadeGeo, shadeMat, { y: 0.255 });
  shade.castShadow = false;
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0x8d877c, toneMapped: false });
  add(g, new THREE.SphereGeometry(0.018, 12, 10), bulbMat, { y: 0.235, cast: false });
  return { g, shadeMat, bulbMat, lightPos: new THREE.Vector3(0, 0.24, 0) };
}

/* ---------------- The PC: a plain black case, glass side, no fans on show ---------------- */
// front toward +z. returns { g, glowMat, ledMat }
export function buildPCTower() {
  const g = new THREE.Group();
  g.name = 'pc';
  const body = Std(0x17181b, { roughness: 0.4, metalness: 0.25 });
  const front = Std(0x202227, { roughness: 0.55, metalness: 0.2 });
  const inside = Std(0x0c0d0f, { roughness: 0.7 });
  const W = 0.23;
  const H = 0.48;
  const D = 0.46;
  add(g, rbox(W, H, D, 0.01), body, { y: H / 2 + 0.02 });
  // four short feet
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => add(g, new THREE.CylinderGeometry(0.012, 0.014, 0.02, 10), front, { x: sx * (W / 2 - 0.03), y: 0.01, z: sz * (D / 2 - 0.05) }));
  // a flat front panel with a single slim light line down one edge
  add(g, rbox(W - 0.01, H - 0.02, 0.012, 0.004), front, { y: H / 2 + 0.02, z: D / 2 + 0.002 });
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xdfe9f2, toneMapped: false });
  const strip = add(g, new THREE.PlaneGeometry(0.004, H - 0.12), ledMat, { x: W / 2 - 0.026, y: H / 2 + 0.03, z: D / 2 + 0.0085, cast: false });
  strip.userData.noPick = true;
  add(g, new THREE.CylinderGeometry(0.007, 0.007, 0.004, 14), ledMat, { x: -W / 2 + 0.03, y: H - 0.01, z: D / 2 + 0.009, rx: Math.PI / 2, cast: false }).userData.noPick = true;
  // the glass side (-x): a dark interior with the 3090 lying across it, its edge lit
  add(g, new THREE.PlaneGeometry(D - 0.05, H - 0.06), inside, { x: -W / 2 + 0.03, y: H / 2 + 0.02, ry: -Math.PI / 2, cast: false });
  const gpu = add(g, rbox(0.05, 0.07, 0.31, 0.006), Std(0x2b2d32, { roughness: 0.35, metalness: 0.6 }), { x: -W / 2 + 0.06, y: 0.22, z: 0.03 });
  gpu.castShadow = false;
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xe8edf2, toneMapped: false });
  add(g, new THREE.PlaneGeometry(0.2, 0.008), glowMat, { x: -W / 2 + 0.0345, y: 0.24, z: 0.03, ry: -Math.PI / 2, cast: false }).userData.noPick = true;
  // the CPU cooler block and a couple of RAM sticks, all dark
  add(g, rbox(0.05, 0.07, 0.07, 0.006), Std(0x26282d, { roughness: 0.4, metalness: 0.5 }), { x: -W / 2 + 0.06, y: 0.38, z: -0.03 }).castShadow = false;
  [0, 1].forEach((k) => add(g, new THREE.BoxGeometry(0.03, 0.06, 0.006), Std(0x2f3237, { roughness: 0.5 }), { x: -W / 2 + 0.05, y: 0.39, z: 0.06 + k * 0.012, cast: false }));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.03, H - 0.04), new THREE.MeshStandardMaterial({ color: 0x15181d, transparent: true, opacity: 0.38, roughness: 0.08, metalness: 0.3 }));
  glass.rotation.y = -Math.PI / 2;
  glass.position.set(-W / 2 - 0.0015, H / 2 + 0.02, 0);
  g.add(glass);
  return { g, glowMat, ledMat, W, H, D };
}

/* ---------------- Mini lights: warm beads on a thin wire, swagged along any path ---------------- */
// path: array of [x, y, z] hooks; swag: how far the wire droops between hooks.
// returns { g, bulbs, mat, curve, twinkle(t, level) }
export function buildFairyString(hooks, { n = 40, swag = 0.07, bead = 0.0085, seed = 3 } = {}) {
  const g = new THREE.Group();
  g.name = 'fairy';
  const pts = [];
  for (let h = 0; h < hooks.length - 1; h++) {
    const a = new THREE.Vector3(...hooks[h]);
    const b = new THREE.Vector3(...hooks[h + 1]);
    for (let i = 0; i < 20; i++) {
      const u = i / 20;
      const p = a.clone().lerp(b, u);
      p.y -= Math.sin(u * Math.PI) * swag;
      pts.push(p);
    }
  }
  pts.push(new THREE.Vector3(...hooks[hooks.length - 1]));
  const curve = new THREE.CatmullRomCurve3(pts);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.0016, 4, false), Std(0x3b3a36, { roughness: 0.6 }));
  wire.userData.noPick = true;
  wire.castShadow = false;
  g.add(wire);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(bead, 8, 6), mat, n);
  const m4 = new THREE.Matrix4();
  const R = rng(seed);
  const phase = [];
  for (let i = 0; i < n; i++) {
    const p = curve.getPointAt((i + 0.5) / n);
    m4.makeTranslation(p.x, p.y - bead, p.z);
    bulbs.setMatrixAt(i, m4);
    bulbs.setColorAt(i, new THREE.Color(1, 1, 1));
    phase.push([R() * Math.PI * 2, 0.6 + R() * 1.4]);
  }
  bulbs.userData.noPick = true;
  bulbs.castShadow = false;
  g.add(bulbs);
  const pos = [];
  for (let i = 0; i < n; i++) {
    const p = curve.getPointAt((i + 0.5) / n);
    pos.push([p.x, p.y - bead, p.z]);
  }
  const halo = buildHalos(pos);
  g.add(halo.points);
  const col = new THREE.Color();
  const off = new THREE.Color(0.95, 0.91, 0.83);
  const on = new THREE.Color(1.0, 0.74, 0.38);
  return {
    g,
    bulbs,
    mat,
    curve,
    halo,
    // level 0 = off (cream beads), 1 = fully lit; a slow, uneven twinkle on top
    twinkle(t, level) {
      for (let i = 0; i < n; i++) {
        const [p, f] = phase[i];
        const k = Math.min(1, level * (0.8 + 0.2 * Math.sin(t * f + p)));
        col.copy(off).lerp(on, k);
        bulbs.setColorAt(i, col);
      }
      bulbs.instanceColor.needsUpdate = true;
    },
  };
}

/* ---------------- Glow halos: one soft additive point per light, as if the lens caught it ---------------- */
let haloTex = null;
export function buildHalos(positions, color = 0xffb35c) {
  if (!haloTex) haloTex = softGlowTexture(255, 255, 255);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions.flat(), 3));
  const mat = new THREE.PointsMaterial({
    map: haloTex, color, size: 10, sizeAttenuation: false, transparent: true, opacity: 0.4,
    depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const points = new THREE.Points(geo, mat);
  points.userData.noPick = true;
  points.renderOrder = 3;
  return { points, mat };
}

/* ---------------- Desk things: a succulent, a pen cup, a coaster, a notebook ---------------- */
export function buildSucculent(seed = 4) {
  const g = new THREE.Group();
  g.name = 'succulent';
  const R = rng(seed);
  add(g, new THREE.CylinderGeometry(0.038, 0.03, 0.055, 22), Std(0xe9e4da, { roughness: 0.55 }), { y: 0.0275 });
  add(g, new THREE.CylinderGeometry(0.034, 0.034, 0.004, 22), Std(0x4b3a2a, { roughness: 1 }), { y: 0.053 });
  const leaf = Std(0x7fa07a, { roughness: 0.6 });
  const leafD = Std(0x5f8461, { roughness: 0.6 });
  for (let ring = 0; ring < 3; ring++) {
    const count = 5 + ring * 2;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + ring * 0.4 + R() * 0.2;
      const len = 0.03 - ring * 0.006;
      const m = add(g, new THREE.SphereGeometry(1, 8, 6), ring % 2 ? leafD : leaf, {
        x: Math.cos(a) * (0.012 + ring * 0.004),
        y: 0.062 + ring * 0.006,
        z: Math.sin(a) * (0.012 + ring * 0.004),
        sx: 0.009, sy: 0.006, sz: len,
        ry: -a + Math.PI / 2,
        rx: -0.5 + ring * 0.3,
      });
      m.castShadow = false;
    }
  }
  return g;
}
export function buildPenCup() {
  const g = new THREE.Group();
  g.name = 'pencup';
  add(g, new THREE.CylinderGeometry(0.032, 0.03, 0.095, 20, 1, true), Std(0x2e3135, { roughness: 0.5, side: THREE.DoubleSide }), { y: 0.0475 });
  add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.004, 20), Std(0x2e3135, { roughness: 0.5 }), { y: 0.002 });
  const cols = [0x1b1c20, 0xd6c3a0, 0x27458a, 0x1b1c20];
  cols.forEach((col, i) => {
    const a = (i / cols.length) * Math.PI * 2;
    add(g, new THREE.CylinderGeometry(0.0045, 0.0045, 0.15, 8), Std(col, { roughness: 0.5 }), {
      x: Math.cos(a) * 0.012, y: 0.08, z: Math.sin(a) * 0.012, rx: Math.sin(a) * 0.16, rz: -Math.cos(a) * 0.16, cast: false,
    });
  });
  return g;
}
export function buildCoaster() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.005, 28), Std(0xa88a66, { roughness: 0.9 }), { y: 0.0025, cast: false });
  return g;
}
export function buildNotebook() {
  const g = new THREE.Group();
  g.name = 'notebook';
  add(g, rbox(0.15, 0.014, 0.21, 0.004), Std(0x2b2c30, { roughness: 0.7 }), { y: 0.007 });
  add(g, new THREE.BoxGeometry(0.004, 0.0145, 0.2), Std(0xb8392c, { roughness: 0.6 }), { x: 0.05, y: 0.0072, cast: false });
  return g;
}

/* ---------------- Steam over the mug, and a soft glow texture for screens and bias light ---------------- */
export function softGlowTexture(r = 255, gC = 255, b = 255) {
  return canvasTex(128, 128, (c, w, h) => {
    const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, `rgba(${r},${gC},${b},1)`);
    gr.addColorStop(0.5, `rgba(${r},${gC},${b},0.38)`);
    gr.addColorStop(1, `rgba(${r},${gC},${b},0)`);
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
  });
}
export function buildSteam(n = 4) {
  const g = new THREE.Group();
  g.name = 'steam';
  const tex = softGlowTexture(255, 255, 255);
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, color: 0xffffff });
    const s = new THREE.Sprite(m);
    s.userData = { noPick: true, ph: i / n };
    s.scale.setScalar(0.04);
    g.add(s);
    puffs.push(s);
  }
  return {
    g,
    update(t, k = 1) {
      puffs.forEach((s, i) => {
        const u = (t * 0.22 + s.userData.ph) % 1;
        s.position.set(Math.sin(t * 0.9 + i * 2.1) * 0.012 * u, u * 0.14, Math.cos(t * 0.7 + i) * 0.01 * u);
        s.scale.setScalar(0.03 + u * 0.06);
        s.material.opacity = k * 0.22 * Math.sin(u * Math.PI) ** 1.4;
      });
    },
  };
}
