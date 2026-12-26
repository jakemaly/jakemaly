// Procedural high-resolution 2015 OS X Yosemite / El Capitan / Sierra / Glacier alpine wallpaper painter
// Painted ONCE per resize or theme switch onto a Retina canvas — zero per-frame repaints, 0% idle CPU.

const PALETTES = {
  yosemite: {
    label: 'Yosemite Dusk',
    sky: ['#161c34', '#2c3356', '#6d4b67', '#c26d68', '#f0a574', '#f7cf9a'],
    skyStops: [0, 0.22, 0.45, 0.66, 0.84, 1],
    sun: { x: 0.72, y: 0.44, r: 0.34, color: 'rgba(255, 198, 138, 0.36)' },
    stars: 0.45,
    farPeak: ['#332f4c', '#4e3f5b'],
    midPeak: ['#26233d', '#3e334d'],
    domeLight: '#d28a74',
    domeMid: '#6a5364',
    domeShadow: '#232036',
    ridgeFore: ['#181728', '#242138'],
    pine: '#10101c',
    mist: 'rgba(244, 178, 138, 0.16)',
    mistLow: 'rgba(214, 145, 136, 0.14)',
  },
  elcapitan: {
    label: 'El Capitan Night',
    sky: ['#070b18', '#111b36', '#1e2f56', '#3c486e', '#765f7a', '#a87d87'],
    skyStops: [0, 0.25, 0.5, 0.72, 0.88, 1],
    sun: { x: 0.28, y: 0.32, r: 0.32, color: 'rgba(148, 178, 255, 0.22)' },
    stars: 0.92,
    farPeak: ['#1c243d', '#2b3654'],
    midPeak: ['#141a2e', '#232b45'],
    domeLight: '#8994b8',
    domeMid: '#3d4766',
    domeShadow: '#121626',
    ridgeFore: ['#0b0e1a', '#161b2e'],
    pine: '#080a12',
    mist: 'rgba(130, 162, 224, 0.14)',
    mistLow: 'rgba(162, 134, 180, 0.12)',
  },
  sierra: {
    label: 'Sierra Dawn',
    sky: ['#1e2d4f', '#3d517a', '#8c6980', '#db8e85', '#f5be99', '#fce3be'],
    skyStops: [0, 0.24, 0.48, 0.7, 0.87, 1],
    sun: { x: 0.64, y: 0.48, r: 0.38, color: 'rgba(255, 214, 168, 0.44)' },
    stars: 0.2,
    farPeak: ['#544d6b', '#7a6378'],
    midPeak: ['#3c3a54', '#63536b'],
    domeLight: '#f0b69b',
    domeMid: '#8a707d',
    domeShadow: '#342f45',
    ridgeFore: ['#222033', '#36324a'],
    pine: '#161624',
    mist: 'rgba(255, 210, 175, 0.2)',
    mistLow: 'rgba(246, 175, 152, 0.16)',
  },
  glacier: {
    label: 'Glacier Silver',
    sky: ['#1b2a3b', '#334d66', '#617f99', '#9eb5c7', '#cfdbe4', '#e8eef2'],
    skyStops: [0, 0.25, 0.5, 0.72, 0.88, 1],
    sun: { x: 0.52, y: 0.36, r: 0.4, color: 'rgba(255, 255, 255, 0.32)' },
    stars: 0.08,
    farPeak: ['#4c6175', '#6e8499'],
    midPeak: ['#35485c', '#53687d'],
    domeLight: '#dde6ed',
    domeMid: '#7f95a8',
    domeShadow: '#2a394a',
    ridgeFore: ['#1d2936', '#2f3f52'],
    pine: '#131c26',
    mist: 'rgba(225, 238, 248, 0.24)',
    mistLow: 'rgba(180, 206, 224, 0.18)',
  },
};

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export class YosemiteWallpaper {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.theme = 'yosemite';
    this.resizeTimer = null;

    const rand = seededRandom(20151010);
    this.stars = Array.from({ length: 120 }, () => ({
      x: rand(),
      y: rand() * 0.56,
      r: 0.5 + rand() * 1.35,
      a: 0.25 + rand() * 0.75,
    }));

    this.pineSeeds = Array.from({ length: 130 }, (_, i) => ({
      x: i / 129 + (rand() - 0.5) * 0.012,
      h: 0.025 + rand() * 0.055,
      w: 0.006 + rand() * 0.008,
    }));

    this.resize();
    window.addEventListener('resize', () => {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => this.resize(), 80);
    });
  }

  setTheme(name) {
    if (!PALETTES[name]) return;
    this.theme = name;
    this.draw();
  }

  nextTheme() {
    const keys = Object.keys(PALETTES);
    const idx = keys.indexOf(this.theme);
    const next = keys[(idx + 1) % keys.length];
    this.setTheme(next);
    return next;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.parentElement?.getBoundingClientRect() || { width: window.innerWidth, height: window.innerHeight };
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(320, Math.round(rect.height));
    if (this.w === w && this.h === h && this.dpr === dpr) return;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  drawMountainLayer(pts, fillStyle) {
    const { ctx, w, h } = this;
    ctx.beginPath();
    ctx.moveTo(-20, h + 20);
    for (let i = 0; i < pts.length; i++) {
      ctx.lineTo(pts[i][0] * w, pts[i][1] * h);
    }
    ctx.lineTo(w + 20, h + 20);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  drawHalfDome(pal) {
    const { ctx, w, h } = this;
    const base = h * 0.86;
    const peakY = h * 0.30;
    const peakX = w * 0.56;

    ctx.beginPath();
    ctx.moveTo(w * 0.25, base);
    ctx.lineTo(w * 0.37, h * 0.57);
    ctx.lineTo(w * 0.445, h * 0.49);
    ctx.lineTo(w * 0.495, h * 0.35);
    ctx.lineTo(w * 0.515, h * 0.315);
    ctx.lineTo(peakX, peakY);
    ctx.lineTo(w * 0.625, h * 0.335);
    ctx.lineTo(w * 0.70, h * 0.46);
    ctx.lineTo(w * 0.82, h * 0.65);
    ctx.lineTo(w * 0.92, base);
    ctx.closePath();

    const domeGrad = ctx.createLinearGradient(w * 0.42, peakY, w * 0.72, h * 0.74);
    domeGrad.addColorStop(0, pal.domeShadow);
    domeGrad.addColorStop(0.55, pal.domeMid);
    domeGrad.addColorStop(1, pal.domeShadow);
    ctx.fillStyle = domeGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w * 0.515, h * 0.315);
    ctx.lineTo(peakX, peakY);
    ctx.lineTo(w * 0.625, h * 0.335);
    ctx.lineTo(w * 0.695, h * 0.455);
    ctx.lineTo(w * 0.785, h * 0.61);
    ctx.lineTo(w * 0.66, h * 0.62);
    ctx.lineTo(w * 0.595, h * 0.48);
    ctx.lineTo(w * 0.545, h * 0.42);
    ctx.closePath();

    const litGrad = ctx.createLinearGradient(w * 0.53, peakY, w * 0.76, h * 0.64);
    litGrad.addColorStop(0, pal.domeLight);
    litGrad.addColorStop(0.65, pal.domeMid);
    litGrad.addColorStop(1, 'rgba(30,24,42,0)');
    ctx.fillStyle = litGrad;
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 224, 198, 0.14)';
    ctx.lineWidth = 1;
    const veins = [
      [[0.52, 0.32], [0.515, 0.43], [0.49, 0.54]],
      [[0.56, 0.31], [0.575, 0.42], [0.61, 0.52]],
      [[0.61, 0.34], [0.645, 0.44], [0.69, 0.54]],
    ];
    for (const v of veins) {
      ctx.beginPath();
      v.forEach(([vx, vy], idx) => {
        if (idx === 0) ctx.moveTo(vx * w, vy * h);
        else ctx.lineTo(vx * w, vy * h);
      });
      ctx.stroke();
    }
    ctx.restore();
  }

  draw() {
    const { ctx, w, h } = this;
    const pal = PALETTES[this.theme] || PALETTES.yosemite;

    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.88);
    pal.sky.forEach((c, i) => sky.addColorStop(pal.skyStops[i], c));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const gx = pal.sun.x * w;
    const gy = pal.sun.y * h;
    const gr = Math.max(w, h) * pal.sun.r;
    const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    glow.addColorStop(0, pal.sun.color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    if (pal.stars > 0.05) {
      ctx.save();
      for (const s of this.stars) {
        const fade = Math.max(0, 1 - s.y / 0.55);
        ctx.fillStyle = `rgba(255, 250, 240, ${(s.a * fade * pal.stars).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.save();
    const cloudGrad = ctx.createLinearGradient(0, h * 0.14, w, h * 0.34);
    cloudGrad.addColorStop(0, 'rgba(255, 210, 185, 0)');
    cloudGrad.addColorStop(0.45, pal.mist);
    cloudGrad.addColorStop(0.75, pal.mistLow);
    cloudGrad.addColorStop(1, 'rgba(255, 210, 185, 0)');
    ctx.fillStyle = cloudGrad;
    ctx.beginPath();
    ctx.ellipse(w * 0.66, h * 0.25, w * 0.34, h * 0.026, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.32, h * 0.20, w * 0.24, h * 0.018, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const farG = ctx.createLinearGradient(0, h * 0.42, 0, h * 0.85);
    farG.addColorStop(0, pal.farPeak[1]);
    farG.addColorStop(1, pal.farPeak[0]);
    this.drawMountainLayer([
      [-0.05, 0.58], [0.08, 0.48], [0.19, 0.53], [0.31, 0.45],
      [0.43, 0.54], [0.58, 0.49], [0.74, 0.44], [0.87, 0.51], [1.05, 0.46],
    ], farG);

    const haze1 = ctx.createLinearGradient(0, h * 0.44, 0, h * 0.72);
    haze1.addColorStop(0, 'rgba(0,0,0,0)');
    haze1.addColorStop(0.5, pal.mist);
    haze1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = haze1;
    ctx.fillRect(0, h * 0.44, w, h * 0.3);

    this.drawHalfDome(pal);

    const midG = ctx.createLinearGradient(0, h * 0.55, 0, h);
    midG.addColorStop(0, pal.midPeak[1]);
    midG.addColorStop(1, pal.midPeak[0]);
    this.drawMountainLayer([
      [-0.05, 0.52], [0.06, 0.50], [0.16, 0.56], [0.28, 0.64],
      [0.41, 0.71], [0.54, 0.74], [0.68, 0.70], [0.82, 0.61], [0.94, 0.56], [1.05, 0.58],
    ], midG);

    const haze2 = ctx.createLinearGradient(0, h * 0.62, 0, h * 0.88);
    haze2.addColorStop(0, 'rgba(0,0,0,0)');
    haze2.addColorStop(0.45, pal.mistLow);
    haze2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = haze2;
    ctx.fillRect(0, h * 0.62, w, h * 0.28);

    const foreG = ctx.createLinearGradient(0, h * 0.72, 0, h);
    foreG.addColorStop(0, pal.ridgeFore[1]);
    foreG.addColorStop(1, pal.ridgeFore[0]);
    this.drawMountainLayer([
      [-0.05, 0.74], [0.11, 0.77], [0.24, 0.82], [0.39, 0.86],
      [0.54, 0.88], [0.70, 0.84], [0.86, 0.79], [1.05, 0.75],
    ], foreG);

    ctx.fillStyle = pal.pine;
    const treeBaseY = h + 12;
    for (const p of this.pineSeeds) {
      const tx = p.x * w;
      const dip = Math.sin(p.x * Math.PI) * 0.08;
      const topY = (0.81 + dip - p.h) * h;
      const halfW = p.w * w;
      ctx.beginPath();
      ctx.moveTo(tx, topY);
      ctx.lineTo(tx - halfW, treeBaseY);
      ctx.lineTo(tx + halfW, treeBaseY);
      ctx.closePath();
      ctx.fill();
    }

    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.35, w * 0.5, h * 0.5, Math.max(w, h) * 0.76);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(5, 8, 16, 0.28)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

export const WALLPAPER_THEMES = Object.entries(PALETTES).map(([id, p]) => ({
  id,
  label: p.label,
  swatch: p.sky[3],
}));
