// Soft furnishings and little things for the room: the rumpled bed, the rug, the poster,
// the plushies on the dresser, plants, blinds. Everything here is procedural (no image files).
import * as THREE from 'three';

/* ---------------- tiny helpers ---------------- */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function tex(w, h, draw, { srgb = true, repeat = null } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

const Std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o });

function mesh(geo, mat, parent, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, cast = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
const sphere = (r = 1, w = 18, h = 12) => new THREE.SphereGeometry(r, w, h);

/* ---------------- fabric textures ---------------- */
// Sage duvet with a fine woven stripe, like a washed cotton cover
export function makeDuvetTextures({ base = '#8e9f80', pin = null } = {}) {
  // pin: light grey + white pinstripe (fine lines, a woven ground); otherwise the old sage stripe
  const map = tex(256, 256, (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    if (pin) {
      for (let x = 0; x < w; x += 16) {
        c.fillStyle = pin;
        c.fillRect(x, 0, 3, h);
        c.fillStyle = 'rgba(150,156,164,0.18)';
        c.fillRect(x + 8, 0, 1, h);
      }
    } else {
      for (let x = 0; x < w; x += 8) {
        c.fillStyle = 'rgba(232,238,220,0.30)';
        c.fillRect(x, 0, 2, h);
        c.fillStyle = 'rgba(60,74,52,0.12)';
        c.fillRect(x + 4, 0, 1, h);
      }
    }
    const r = rng(7);
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : `rgba(30,34,40,${pin ? 0.025 : 0.06})`;
      c.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
    }
  }, { repeat: pin ? [4, 4] : [5, 6] });
  const bump = tex(256, 256, (c, w, h) => {
    c.fillStyle = '#808080';
    c.fillRect(0, 0, w, h);
    const step = pin ? 16 : 8;
    for (let x = 0; x < w; x += step) {
      c.fillStyle = '#b4b4b4';
      c.fillRect(x, 0, pin ? 3 : 2, h);
    }
    const r = rng(11);
    for (let i = 0; i < 3000; i++) {
      const v = 90 + r() * 80;
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.fillRect(r() * w, r() * h, 2, 1);
    }
  }, { srgb: false, repeat: pin ? [4, 4] : [5, 6] });
  return { map, bump };
}

// Crinkled linen: used as a bump map on pillows and sheets
export function makeLinenBump() {
  return tex(256, 256, (c, w, h) => {
    c.fillStyle = '#808080';
    c.fillRect(0, 0, w, h);
    const r = rng(23);
    for (let i = 0; i < 70; i++) {
      c.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.10 + r() * 0.16})`;
      c.lineWidth = 1 + r() * 2.5;
      c.beginPath();
      let x = r() * w;
      let y = r() * h;
      c.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        x += (r() - 0.5) * 70;
        y += (r() - 0.5) * 40;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    for (let i = 0; i < 4000; i++) {
      const v = 100 + r() * 60;
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.fillRect(r() * w, r() * h, 1, 1);
    }
  }, { srgb: false, repeat: [2, 2] });
}

// Chunky knit for the throw at the foot of the bed
export function makeKnitTextures(base = '#d9cdb6') {
  const map = tex(128, 128, (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 16) {
        c.fillStyle = 'rgba(255,255,255,0.18)';
        c.beginPath();
        c.ellipse(x + 5, y + 8, 3.5, 7, -0.5, 0, Math.PI * 2);
        c.ellipse(x + 11, y + 8, 3.5, 7, 0.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = 'rgba(70,52,30,0.16)';
        c.fillRect(x + 7.5, y, 1, 16);
      }
    }
  }, { repeat: [3, 2] });
  return map;
}

/* ---------------- the rumpled duvet ----------------
   A draped sheet: a grid laid over the mattress top that rolls over the open edges and hangs
   down, with soft random folds. heightAt(x, z) gives the top surface, for placing things on it. */
export function makeDuvet({ x0, x1, z0, z1, top, drapeE = 0.26, drapeS = 0.26, drapeW = 0, seed = 3, floor = 0.03, onTop = null, R: edgeR = 0.05, rollR = 0.034, loft = 1, lift = 0.035 }) {
  const r = rng(seed);
  const waves = [];
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI;
    const f = 5 + r() * 11;
    waves.push({ dx: Math.cos(a) * f, dz: Math.sin(a) * f, p: r() * 6.28, amp: (0.006 + r() * 0.011) * (i < 3 ? 1.6 : 1) });
  }
  const lumps = [];
  for (let i = 0; i < 7; i++) {
    lumps.push({ x: x0 + r() * (x1 - x0), z: z0 + r() * (z1 - z0), s: (0.12 + r() * 0.2) * (loft > 1 ? 1.25 : 1), h: (0.02 + r() * 0.05) * loft });
  }
  // a long diagonal ridge, where someone just got up
  const ridge = { ax: x0 + (x1 - x0) * 0.25, az: z0 + 0.1, bx: x0 + (x1 - x0) * 0.75, bz: z1 - 0.2, h: 0.045, w: 0.09 };
  function bump(x, z) {
    let h = 0;
    for (const w of waves) h += Math.sin(x * w.dx + z * w.dz + w.p) * w.amp;
    for (const l of lumps) {
      const d2 = ((x - l.x) ** 2 + (z - l.z) ** 2) / (l.s * l.s);
      h += l.h * Math.exp(-d2);
    }
    const vx = ridge.bx - ridge.ax;
    const vz = ridge.bz - ridge.az;
    const t = THREE.MathUtils.clamp(((x - ridge.ax) * vx + (z - ridge.az) * vz) / (vx * vx + vz * vz), 0, 1);
    const px = ridge.ax + vx * t - x;
    const pz = ridge.az + vz * t - z;
    h += ridge.h * Math.exp(-(px * px + pz * pz) / (ridge.w * ridge.w)) * Math.sin(t * Math.PI);
    return h;
  }
  const R = edgeR;
  const arc = (Math.PI * R) / 2;
  function edge(e) {
    if (e <= 0) return [0, 0];
    if (e < arc) {
      const phi = e / R;
      return [R * Math.sin(phi), R * (1 - Math.cos(phi))];
    }
    return [R, R + (e - arc)];
  }
  // the top surface; a throw laid over the duvet follows the duvet (onTop) with gentler folds of its own
  function surf(x, z, k = 1) {
    if (onTop) return onTop(x, z) + 0.022 + bump(x, z) * 0.25 * k;
    return top + lift + bump(x, z) * k;
  }
  function heightAt(x, z) {
    return surf(x, z);
  }
  const NX = 64;
  const NZ = 72;
  const u0 = x0 - drapeW;
  const u1 = x1 + drapeE;
  const v0 = z0;
  const v1 = z1 + drapeS;
  const pos = new Float32Array((NX + 1) * (NZ + 1) * 3);
  const uv = new Float32Array((NX + 1) * (NZ + 1) * 2);
  let p = 0;
  let q = 0;
  for (let j = 0; j <= NZ; j++) {
    for (let i = 0; i <= NX; i++) {
      const u = u0 + ((u1 - u0) * i) / NX;
      const v = v0 + ((v1 - v0) * j) / NZ;
      const ex = Math.max(0, u - x1);
      const ew = Math.max(0, x0 - u);
      const ez = Math.max(0, v - z1);
      const cu = THREE.MathUtils.clamp(u, x0, x1);
      const cv = THREE.MathUtils.clamp(v, z0, z1);
      const [hx, dx] = edge(ex);
      const [hw, dw] = edge(ew);
      const [hz, dz] = edge(ez);
      const drop = Math.sqrt(dx * dx + dw * dw + dz * dz);
      // hanging folds: the free edge ripples
      const hang = Math.min(1, (ex + ez + ew) / 0.12);
      const ripple = Math.sin(v * 17 + u * 5) * 0.008 * hang;
      const ripple2 = Math.sin(u * 15 + v * 4) * 0.008 * hang;
      let x = cu + hx - hw + (ex > 0 ? ripple : 0);
      let z = cv + hz + (ez > 0 ? ripple2 : 0);
      // the top surface carries the folds; they fade out as the cloth turns down
      let y = surf(cu, cv, 1 - 0.6 * hang) - drop;
      y = Math.max(floor, y);
      // the cloth flares out a little at the bottom of the drop
      if (ex > arc) x += (ex - arc) * 0.12;
      if (ez > arc) z += (ez - arc) * 0.12;
      pos[p++] = x;
      pos[p++] = y;
      pos[p++] = z;
      uv[q++] = (u - u0) / 1.4;
      uv[q++] = (v - v0) / 1.4;
    }
  }
  const idx = [];
  for (let j = 0; j < NZ; j++) {
    for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i;
      const b = a + 1;
      const c = a + (NX + 1);
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the folded-back top edge, as a soft roll that follows the surface
  const rollPts = [];
  for (let i = 0; i <= 24; i++) {
    const u = u0 + ((u1 - u0) * i) / 24;
    const ex = Math.max(0, u - x1);
    const [hx, dx] = edge(ex);
    const cu = THREE.MathUtils.clamp(u, x0, x1);
    const y = Math.max(floor + 0.03, surf(cu, z0) - dx + 0.028);
    rollPts.push(new THREE.Vector3(cu + hx + (ex > arc ? (ex - arc) * 0.12 : 0) + 0.02, y - 0.034 + rollR, z0 + 0.012 + Math.sin(i * 1.3) * 0.008));
  }
  const roll = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rollPts), 48, rollR, 10, false);
  return { geometry: g, roll, heightAt };
}

/* ---------------- plush pillow (superellipsoid: square-ish, puffy middle, thin seams) ---------------- */
export function makePillowGeometry(a, b, c, seed = 1) {
  const g = new THREE.SphereGeometry(1, 36, 20);
  const p = g.attributes.position;
  const r = rng(seed);
  const wob = [r() * 6, r() * 6, 4 + r() * 4];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const X = Math.sign(x) * Math.pow(Math.abs(x), 0.42);
    const Z = Math.sign(z) * Math.pow(Math.abs(z), 0.42);
    const edgeK = Math.min(1, X ** 4 + Z ** 4);
    const Y = y * (1 - 0.72 * edgeK) * (1 + 0.06 * Math.sin(X * wob[2] + wob[0]) * Math.cos(Z * 3 + wob[1]));
    p.setXYZ(i, X * a, Y * b, Z * c);
  }
  g.computeVertexNormals();
  return g;
}

/* ---------------- traditional red rug ----------------
   Deep oxblood, a few big flat shapes, no noise: reads as a Persian-style rug without the busy detail. */
export function makeRugTexture() {
  const t = tex(384, 576, (c, W, H) => {
    const field = '#5e1517';
    const field2 = '#541315';
    const dark = '#33100f';
    const mid = '#6a1d1c';
    const cream = '#8a7658';
    const ochre = '#74572e';
    c.fillStyle = field;
    c.fillRect(0, 0, W, H);
    // gentle abrash: three broad bands, barely different
    c.fillStyle = field2;
    c.fillRect(0, H * 0.18, W, H * 0.12);
    c.fillRect(0, H * 0.66, W, H * 0.1);
    const diamond = (x, y, rx, ry, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x, y - ry);
      c.lineTo(x + rx, y);
      c.lineTo(x, y + ry);
      c.lineTo(x - rx, y);
      c.closePath();
      c.fill();
    };
    // borders: outer dark band, a thin cream guard, an inner dark band with stepped blocks
    const frame = (inset, wid, col) => {
      c.fillStyle = col;
      c.fillRect(inset, inset, W - inset * 2, wid);
      c.fillRect(inset, H - inset - wid, W - inset * 2, wid);
      c.fillRect(inset, inset, wid, H - inset * 2);
      c.fillRect(W - inset - wid, inset, wid, H - inset * 2);
    };
    frame(0, 14, '#3a1012');
    frame(14, 3, cream);
    frame(18, 44, dark);
    frame(62, 3, ochre);
    for (let x = 40; x < W - 30; x += 38) {
      diamond(x, 40, 9, 9, '#4a1516');
      diamond(x, H - 40, 9, 9, '#4a1516');
    }
    for (let y = 78; y < H - 60; y += 38) {
      diamond(40, y, 9, 9, '#4a1516');
      diamond(W - 40, y, 9, 9, '#4a1516');
    }
    // corner spandrels
    [[65, 65, 1, 1], [W - 65, 65, -1, 1], [65, H - 65, 1, -1], [W - 65, H - 65, -1, -1]].forEach(([x, y, sx, sy]) => {
      c.fillStyle = dark;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + sx * 70, y);
      c.lineTo(x, y + sy * 70);
      c.closePath();
      c.fill();
    });
    // three stacked medallions: dark outline, red body, small cream/ochre centre
    [[0.3, 62, 70], [0.5, 84, 96], [0.7, 62, 70]].forEach(([fy, rx, ry]) => {
      const y = H * fy;
      diamond(W / 2, y, rx, ry, dark);
      diamond(W / 2, y, rx - 12, ry - 13, mid);
      diamond(W / 2, y, rx * 0.42, ry * 0.42, dark);
      diamond(W / 2, y, 9, 9, ochre);
    });
    // a sparse lattice of small marks in the field
    for (let y = 100; y < H - 90; y += 52) {
      for (let x = 100; x < W - 90; x += 52) {
        if (Math.abs(x - W / 2) < 100) continue;
        diamond(x, y, 6, 6, '#4a1213');
      }
    }
  });
  return t;
}

export function makeFringeTexture() {
  return tex(256, 32, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let x = 1; x < w; x += 4) {
      c.strokeStyle = '#a8977a';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + ((x * 7) % 5) - 2, h * (0.8 + ((x * 13) % 20) / 100));
      c.stroke();
    }
  });
}

/* ---------------- poster: a painted impression of a gothic manga cover ----------------
   An original painting in the spirit of the user's poster (black ground, white stone arch,
   blonde figure in black, gold staff, red floor with candles). Not a copy of the artwork. */
export function paintPoster(c, W, H) {
  const r = rng(99);
  c.fillStyle = '#0c0b0d';
  c.fillRect(0, 0, W, H);
  // red floor and candles
  c.fillStyle = '#d7362b';
  c.fillRect(0, H * 0.8, W, H * 0.2);
  const cg = c.createLinearGradient(0, H * 0.74, 0, H * 0.82);
  cg.addColorStop(0, 'rgba(215,54,43,0)');
  cg.addColorStop(1, 'rgba(215,54,43,0.9)');
  c.fillStyle = cg;
  c.fillRect(0, H * 0.74, W, H * 0.08);
  const candle = (x, y, h) => {
    c.fillStyle = '#f4efe6';
    c.fillRect(x - 5, y - h, 10, h);
    c.fillStyle = '#ffd36b';
    c.beginPath();
    c.ellipse(x, y - h - 9, 4, 9, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,210,110,0.18)';
    c.beginPath();
    c.arc(x, y - h - 9, 18, 0, Math.PI * 2);
    c.fill();
  };
  [[30, 0.78, 60], [56, 0.80, 42], [W - 34, 0.77, 64], [W - 62, 0.8, 40], [W - 18, 0.81, 30], [14, 0.82, 34]].forEach(([x, f, h]) => candle(x, H * f, h));
  // white stone arch
  const ax = W * 0.18;
  const aw = W * 0.64;
  const ay = H * 0.08;
  const ah = H * 0.72;
  c.fillStyle = '#e9e6e1';
  c.beginPath();
  c.moveTo(ax, ay + ah);
  c.lineTo(ax, ay + aw * 0.5);
  c.arc(ax + aw / 2, ay + aw * 0.5, aw / 2, Math.PI, 0);
  c.lineTo(ax + aw, ay + ah);
  c.closePath();
  c.fill();
  for (let i = 0; i < 900; i++) {
    c.fillStyle = `rgba(110,110,120,${0.08 + r() * 0.14})`;
    c.fillRect(ax + r() * aw, ay + r() * ah, 2 + r() * 5, 1 + r() * 3);
  }
  // dark window inside the arch with a few stained-glass panes
  const ix = ax + aw * 0.16;
  const iw = aw * 0.68;
  const iy = ay + aw * 0.2;
  c.fillStyle = '#231a1c';
  c.beginPath();
  c.moveTo(ix, ay + ah);
  c.lineTo(ix, iy + iw * 0.5);
  c.arc(ix + iw / 2, iy + iw * 0.5, iw / 2, Math.PI, 0);
  c.lineTo(ix + iw, ay + ah);
  c.closePath();
  c.fill();
  const glass = ['#6d3a2e', '#3c4c63', '#7a6a32', '#58324a', '#2e5245'];
  for (let i = 0; i < 26; i++) {
    c.fillStyle = glass[i % glass.length];
    c.globalAlpha = 0.55;
    c.fillRect(ix + 8 + r() * (iw - 30), iy + iw * 0.3 + r() * (ah * 0.5), 10 + r() * 16, 14 + r() * 22);
  }
  c.globalAlpha = 1;
  // pale winged shape looming in the arch
  c.fillStyle = '#d9d7d2';
  c.beginPath();
  c.ellipse(W * 0.5, iy + iw * 0.42, iw * 0.13, iw * 0.11, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#d9d7d2';
  c.lineWidth = 7;
  c.lineCap = 'round';
  [[-1, 0.2], [1, 0.2], [-1, 0.55], [1, 0.5]].forEach(([s, k]) => {
    c.beginPath();
    c.moveTo(W * 0.5 + s * iw * 0.1, iy + iw * (0.5 + k * 0.3));
    c.quadraticCurveTo(W * 0.5 + s * iw * 0.45, iy + iw * (0.35 + k * 0.4), W * 0.5 + s * iw * 0.62, iy + iw * (0.9 + k * 0.5));
    c.stroke();
  });
  // white flame banner on the right
  c.fillStyle = '#f3f1ec';
  c.beginPath();
  c.moveTo(W * 0.74, H * 0.1);
  c.bezierCurveTo(W * 0.98, H * 0.18, W * 0.82, H * 0.34, W * 0.95, H * 0.46);
  c.bezierCurveTo(W * 0.86, H * 0.42, W * 0.8, H * 0.32, W * 0.78, H * 0.22);
  c.closePath();
  c.fill();
  c.fillStyle = '#efb63e';
  c.beginPath();
  c.moveTo(W * 0.77, H * 0.16);
  c.bezierCurveTo(W * 0.9, H * 0.24, W * 0.8, H * 0.34, W * 0.88, H * 0.42);
  c.lineTo(W * 0.8, H * 0.3);
  c.closePath();
  c.fill();
  // gold staff with a spiky sun head
  c.strokeStyle = '#d8a53a';
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(W * 0.3, H * 0.86);
  c.lineTo(W * 0.66, H * 0.14);
  c.stroke();
  c.fillStyle = '#f0c24c';
  c.save();
  c.translate(W * 0.67, H * 0.12);
  for (let k = 0; k < 14; k++) {
    c.rotate((Math.PI * 2) / 14);
    c.beginPath();
    c.moveTo(-6, 0);
    c.lineTo(0, -34);
    c.lineTo(6, 0);
    c.closePath();
    c.fill();
  }
  c.beginPath();
  c.arc(0, 0, 16, 0, Math.PI * 2);
  c.fill();
  c.restore();
  // the crouching figure: striped black jacket, pale face, blonde twin tails, platform boots
  const fx = W * 0.47;
  const fy = H * 0.52;
  c.fillStyle = '#26283a';
  c.beginPath();
  c.moveTo(fx - 70, fy + 20);
  c.quadraticCurveTo(fx - 85, fy + 140, fx - 40, fy + 190);
  c.lineTo(fx + 70, fy + 190);
  c.quadraticCurveTo(fx + 85, fy + 90, fx + 55, fy + 18);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(200,200,220,0.35)';
  c.lineWidth = 2;
  for (let x = fx - 70; x < fx + 80; x += 9) {
    c.beginPath();
    c.moveTo(x, fy + 24);
    c.lineTo(x - 6, fy + 186);
    c.stroke();
  }
  c.fillStyle = '#121216';
  c.fillRect(fx - 64, fy + 180, 48, 70);
  c.fillRect(fx + 14, fy + 180, 48, 70);
  c.fillRect(fx - 70, fy + 238, 60, 22);
  c.fillRect(fx + 8, fy + 238, 60, 22);
  // head + hair
  c.fillStyle = '#e8c34f';
  c.beginPath();
  c.ellipse(fx, fy - 18, 50, 54, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo(fx + 38, fy - 40);
  c.bezierCurveTo(fx + 90, fy - 50, fx + 96, fy + 10, fx + 74, fy + 60);
  c.bezierCurveTo(fx + 70, fy + 20, fx + 56, fy - 10, fx + 36, fy - 18);
  c.fill();
  c.beginPath();
  c.moveTo(fx - 38, fy - 40);
  c.bezierCurveTo(fx - 70, fy - 30, fx - 72, fy + 30, fx - 60, fy + 70);
  c.bezierCurveTo(fx - 54, fy + 20, fx - 48, fy - 6, fx - 34, fy - 16);
  c.fill();
  c.fillStyle = '#f3dccb';
  c.beginPath();
  c.ellipse(fx + 4, fy - 6, 30, 36, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#e8c34f';
  c.beginPath();
  c.ellipse(fx, fy - 38, 44, 20, 0, Math.PI, 0);
  c.fill();
  c.fillStyle = '#2b1e1a';
  c.fillRect(fx - 10, fy - 8, 9, 4);
  c.fillRect(fx + 10, fy - 8, 9, 4);
  // blue-grey creature peeking at lower left
  c.fillStyle = '#5c7a96';
  c.beginPath();
  c.ellipse(W * 0.22, H * 0.72, 46, 52, -0.3, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#f0ede6';
  c.beginPath();
  c.arc(W * 0.21, H * 0.71, 14, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#111';
  c.beginPath();
  c.arc(W * 0.21, H * 0.71, 6, 0, Math.PI * 2);
  c.fill();
  // print grain
  for (let i = 0; i < 5000; i++) {
    c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
    c.fillRect(r() * W, r() * H, 1, 1);
  }
}

/* ---------------- plushies & critters ---------------- */
// A red Yoshi plush, sitting up. Faces local +z.
export function buildYoshi() {
  const g = new THREE.Group();
  g.name = 'yoshi';
  const red = Std(0xd2392c, { roughness: 1 });
  const white = Std(0xf6f1e8, { roughness: 1 });
  const shoe = Std(0xe2862e, { roughness: 0.95 });
  const saddle = Std(0x9e1f19, { roughness: 0.9 });
  const black = Std(0x141416, { roughness: 0.5 });
  mesh(sphere(1, 20, 14), red, g, { y: 0.062, sx: 0.052, sy: 0.06, sz: 0.05 });
  mesh(sphere(1, 18, 12), white, g, { y: 0.058, z: 0.022, sx: 0.04, sy: 0.046, sz: 0.034 });
  // head
  mesh(sphere(1, 20, 14), red, g, { y: 0.15, z: 0.006, sx: 0.046, sy: 0.044, sz: 0.046 });
  mesh(sphere(1, 18, 12), red, g, { y: 0.142, z: 0.058, sx: 0.04, sy: 0.034, sz: 0.036 }); // big round snout
  mesh(sphere(1, 16, 10), white, g, { y: 0.118, z: 0.03, sx: 0.04, sy: 0.026, sz: 0.036 }); // cheeks / mouth
  [-1, 1].forEach((s) => {
    mesh(sphere(0.004, 8, 6), black, g, { x: s * 0.012, y: 0.152, z: 0.094, cast: false }); // nostrils
    mesh(sphere(1, 14, 10), white, g, { x: s * 0.017, y: 0.19, z: 0.03, sx: 0.016, sy: 0.026, sz: 0.016 }); // eyes
    mesh(sphere(1, 10, 8), black, g, { x: s * 0.016, y: 0.19, z: 0.044, sx: 0.008, sy: 0.013, sz: 0.006, cast: false });
    mesh(sphere(1, 12, 8), red, g, { x: s * 0.05, y: 0.08, z: 0.02, sx: 0.016, sy: 0.022, sz: 0.016 }); // arms
    mesh(sphere(1, 14, 10), shoe, g, { x: s * 0.03, y: 0.016, z: 0.046, sx: 0.024, sy: 0.018, sz: 0.034 }); // shoes
  });
  // back spikes, saddle, tail
  for (let k = 0; k < 3; k++) {
    mesh(new THREE.ConeGeometry(0.011, 0.024, 8), saddle, g, { y: 0.18 - k * 0.026, z: -0.04 + k * 0.002, rx: -1.2 - k * 0.2 });
  }
  mesh(sphere(1, 16, 10), saddle, g, { y: 0.09, z: -0.04, sx: 0.04, sy: 0.026, sz: 0.03 });
  mesh(new THREE.TorusGeometry(0.034, 0.006, 8, 20), white, g, { y: 0.092, z: -0.04, rx: Math.PI / 2 + 0.25, sx: 1.1 });
  mesh(new THREE.ConeGeometry(0.018, 0.05, 10), red, g, { y: 0.03, z: -0.06, rx: -2.1 });
  return g;
}

// Minecraft creeper: one cube with a face, four tiny legs. Faces local +z.
export function buildCreeper() {
  const g = new THREE.Group();
  g.name = 'creeper';
  const pal = ['#5fae45', '#4c9638', '#76c25a', '#3f7f2f', '#6bb84f', '#8ccf73'];
  const skin = tex(64, 64, (c) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = pal[(x * 5 + y * 3 + ((x * y) % 3)) % pal.length];
      c.fillRect(x * 8, y * 8, 8, 8);
    }
  });
  const face = tex(64, 64, (c) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = pal[(x * 5 + y * 3 + ((x * y) % 3)) % pal.length];
      c.fillRect(x * 8, y * 8, 8, 8);
    }
    c.fillStyle = '#121412';
    const px = (x, y) => c.fillRect(x * 8, y * 8, 8, 8);
    [[1, 2], [2, 2], [1, 3], [2, 3], [5, 2], [6, 2], [5, 3], [6, 3], [3, 4], [4, 4], [2, 5], [3, 5], [4, 5], [5, 5], [2, 6], [5, 6]].forEach(([x, y]) => px(x, y));
  });
  [skin, face].forEach((t) => { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; });
  const sm = Std(0xffffff, { map: skin, roughness: 0.85 });
  const fm = Std(0xffffff, { map: face, roughness: 0.85 });
  const S = 0.12;
  mesh(new THREE.BoxGeometry(S, S, S), [sm, sm, sm, sm, fm, sm], g, { y: 0.03 + S / 2 });
  const legM = Std(0x4c9638, { roughness: 0.9 });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    mesh(new THREE.BoxGeometry(0.036, 0.032, 0.036), legM, g, { x: sx * 0.03, y: 0.016, z: sz * 0.03 });
  });
  return g;
}

// Orange-and-white cat, curled into a loaf. Faces local +z.
export function buildCat() {
  const g = new THREE.Group();
  g.name = 'cat';
  const orange = Std(0xd9853b, { roughness: 1 });
  const white = Std(0xf4efe6, { roughness: 1 });
  const pink = Std(0xe8a59a, { roughness: 0.9 });
  const dark = Std(0x2a2420, { roughness: 0.5 });
  mesh(sphere(1, 22, 14), orange, g, { y: 0.05, sx: 0.075, sy: 0.055, sz: 0.11 });
  mesh(sphere(1, 18, 12), white, g, { y: 0.045, z: 0.06, sx: 0.06, sy: 0.044, sz: 0.06 });
  [-1, 1].forEach((s) => mesh(sphere(1, 12, 8), white, g, { x: s * 0.03, y: 0.014, z: 0.1, sx: 0.022, sy: 0.014, sz: 0.026 }));
  // tabby stripes
  for (let k = 0; k < 4; k++) {
    mesh(new THREE.TorusGeometry(0.068, 0.006, 6, 18, Math.PI), Std(0xb4652a, { roughness: 1 }), g, { y: 0.05, z: -0.06 + k * 0.03, ry: Math.PI / 2, rz: 0, sx: 1, sy: 0.8, cast: false });
  }
  const head = new THREE.Group();
  head.position.set(0, 0.1, 0.085);
  head.rotation.set(-0.1, 0.35, 0);
  g.add(head);
  mesh(sphere(1, 18, 12), orange, head, { sx: 0.045, sy: 0.04, sz: 0.042 });
  mesh(sphere(1, 14, 10), white, head, { y: -0.012, z: 0.026, sx: 0.028, sy: 0.022, sz: 0.022 });
  mesh(sphere(0.006, 8, 6), pink, head, { y: -0.002, z: 0.044, cast: false });
  [-1, 1].forEach((s) => {
    mesh(new THREE.ConeGeometry(0.016, 0.03, 4), orange, head, { x: s * 0.026, y: 0.038, z: -0.004, rz: -s * 0.35 });
    mesh(new THREE.BoxGeometry(0.014, 0.003, 0.002), dark, head, { x: s * 0.016, y: 0.008, z: 0.041, rz: s * 0.2, cast: false });
  });
  // tail wrapped round the side
  const tail = new THREE.TorusGeometry(0.075, 0.014, 8, 20, Math.PI * 1.1);
  mesh(tail, orange, g, { x: 0.02, y: 0.018, z: 0.0, rx: Math.PI / 2, rz: -0.6 });
  return g;
}

// Over-ear headphones lying on the duvet. Centered at origin.
export function buildHeadphones() {
  const g = new THREE.Group();
  g.name = 'headphones';
  const shell = Std(0xeeeae3, { roughness: 0.45 });
  const pad = Std(0xcfc8bc, { roughness: 1 });
  const metal = Std(0xb9b6b0, { roughness: 0.3, metalness: 0.6 });
  mesh(new THREE.TorusGeometry(0.078, 0.009, 10, 32, Math.PI), shell, g, { y: 0.012, rx: -Math.PI / 2 + 0.25 });
  mesh(new THREE.TorusGeometry(0.084, 0.0035, 6, 32, Math.PI), metal, g, { y: 0.02, rx: -Math.PI / 2 + 0.25, cast: false });
  [-1, 1].forEach((s) => {
    const cup = new THREE.Group();
    cup.position.set(s * 0.078, 0.022, 0.006);
    cup.rotation.set(0, 0, s * 1.25);
    g.add(cup);
    mesh(new THREE.CylinderGeometry(0.04, 0.042, 0.03, 24), shell, cup);
    mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 20), pad, cup, { y: -0.018 * s * 0 - 0.019 });
  });
  return g;
}

// An open paperback, face down. Centered at origin.
export function buildBook(color = 0x3b4a5c) {
  const g = new THREE.Group();
  g.name = 'book';
  const cover = Std(color, { roughness: 0.7 });
  const pages = Std(0xf1eadb, { roughness: 0.9 });
  [-1, 1].forEach((s) => {
    mesh(new THREE.BoxGeometry(0.11, 0.012, 0.17), pages, g, { x: s * 0.056, y: 0.008, rz: s * 0.14 });
    mesh(new THREE.BoxGeometry(0.114, 0.003, 0.174), cover, g, { x: s * 0.057, y: 0.017, rz: s * 0.14 });
  });
  return g;
}

/* ---------------- plants ---------------- */
function leafGeometry(len, wid) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(wid, len * 0.25, wid * 0.9, len * 0.75, 0, len);
  s.bezierCurveTo(-wid * 0.9, len * 0.75, -wid, len * 0.25, 0, 0);
  const g = new THREE.ShapeGeometry(s, 8);
  // cup the leaf a little
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    p.setZ(i, (x * x) / (wid * 2.2) - Math.sin((y / len) * Math.PI) * len * 0.06);
  }
  g.computeVertexNormals();
  return g;
}

export function buildPlant({ potR = 0.12, potH = 0.24, potColor = 0xd9d2c6, leaves = 14, leafLen = 0.24, leafWid = 0.08, height = 0.55, seed = 5, variegated = true } = {}) {
  const g = new THREE.Group();
  g.name = 'plant';
  const r = rng(seed);
  const pot = Std(potColor, { roughness: 0.75 });
  mesh(new THREE.CylinderGeometry(potR, potR * 0.82, potH, 24), pot, g, { y: potH / 2 });
  mesh(new THREE.CylinderGeometry(potR * 0.94, potR * 0.94, 0.01, 24), Std(0x4a3626, { roughness: 1 }), g, { y: potH - 0.012, cast: false });
  const greens = [0x4f7a3e, 0x5f8c48, 0x3f6a33, 0x6d9a4f];
  const light = Std(0xb9cf8f, { roughness: 0.8, side: THREE.DoubleSide });
  const stemM = Std(0x6b8a4a, { roughness: 0.9 });
  const geo = leafGeometry(leafLen, leafWid);
  const geoIn = leafGeometry(leafLen * 0.7, leafWid * 0.4);
  for (let i = 0; i < leaves; i++) {
    const a = (i / leaves) * Math.PI * 2 + r() * 0.5;
    const t = r();
    const stemH = potH + height * (0.25 + 0.75 * t);
    const reach = potR * 0.4 + leafLen * 0.3 * (1 - t);
    const sx = Math.cos(a) * reach;
    const sz = Math.sin(a) * reach;
    // stem
    const from = new THREE.Vector3(Math.cos(a) * potR * 0.3, potH - 0.01, Math.sin(a) * potR * 0.3);
    const to = new THREE.Vector3(sx, stemH, sz);
    const dir = to.clone().sub(from);
    const st = mesh(new THREE.CylinderGeometry(0.004, 0.006, dir.length(), 5), stemM, g, { cast: false });
    st.position.copy(from.clone().add(to).multiplyScalar(0.5));
    st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    // leaf: points outward and droops
    const holder = new THREE.Group();
    holder.position.copy(to);
    holder.rotation.y = -a + Math.PI / 2;
    g.add(holder);
    const lm = Std(greens[i % greens.length], { roughness: 0.75, side: THREE.DoubleSide });
    const leaf = mesh(geo, lm, holder, { rx: -0.6 - r() * 0.7 });
    if (variegated) {
      const v = mesh(geoIn, light, leaf, { z: 0.002, cast: false });
      v.position.y = leafLen * 0.08;
    }
  }
  return g;
}

/* ---------------- venetian blinds ----------------
   Built facing +z (the room side), width w, hanging from y=0 down by `drop`. */
export function buildBlinds(w, drop, { slat = 0.032, color = 0xf3efe6 } = {}) {
  const g = new THREE.Group();
  g.name = 'blinds';
  const m = Std(color, { roughness: 0.6 });
  mesh(new THREE.BoxGeometry(w + 0.02, 0.035, 0.05), m, g, { y: -0.018 });
  const n = Math.floor((drop - 0.05) / slat);
  const geo = new THREE.BoxGeometry(w, 0.004, 0.04);
  for (let i = 0; i < n; i++) {
    mesh(geo, m, g, { y: -0.05 - i * slat, rx: -0.5, cast: false });
  }
  mesh(new THREE.BoxGeometry(w + 0.01, 0.014, 0.045), m, g, { y: -0.05 - n * slat - 0.006 });
  const cord = Std(0xe6e0d4, { roughness: 0.8 });
  [-w * 0.3, w * 0.3].forEach((x) => mesh(new THREE.CylinderGeometry(0.0015, 0.0015, drop, 4), cord, g, { x, y: -drop / 2, z: 0.022, cast: false }));
  mesh(new THREE.CylinderGeometry(0.0018, 0.0018, drop * 0.7, 4), cord, g, { x: w * 0.46, y: -drop * 0.35 - 0.02, z: 0.03, cast: false });
  mesh(new THREE.CylinderGeometry(0.006, 0.004, 0.03, 8), cord, g, { x: w * 0.46, y: -drop * 0.7 - 0.04, z: 0.03, cast: false });
  return g;
}

/* ---------------- window-sill things ---------------- */
export function buildCandle() {
  const g = new THREE.Group();
  g.name = 'candle';
  mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 20), Std(0xf3ecdc, { roughness: 0.7 }), g, { y: 0.05 });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.024, 8), new THREE.MeshBasicMaterial({ color: 0xffcc6e, toneMapped: false }));
  flame.position.y = 0.115;
  g.add(flame);
  g.userData.flame = flame;
  return g;
}

export function buildGlobeLamp() {
  const g = new THREE.Group();
  g.name = 'globeLamp';
  mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.06, 18), Std(0x1c1c1e, { roughness: 0.35 }), g, { y: 0.03 });
  const glassMat = new THREE.MeshBasicMaterial({ color: 0x6d675c, transparent: true, opacity: 0.85 });
  const bulb = new THREE.Mesh(sphere(0.055, 20, 14), glassMat);
  bulb.position.y = 0.12;
  g.add(bulb);
  g.userData.bulbMat = glassMat;
  g.userData.bulbPos = new THREE.Vector3(0, 0.12, 0);
  return g;
}

export function buildBookStack(colors) {
  const g = new THREE.Group();
  let y = 0;
  colors.forEach((col, i) => {
    const h = 0.022 + (i % 2) * 0.008;
    mesh(new THREE.BoxGeometry(0.16 - i * 0.012, h, 0.11 - (i % 2) * 0.01), Std(col, { roughness: 0.7 }), g, { y: y + h / 2, ry: (i % 2 ? 0.1 : -0.08) });
    y += h;
  });
  return g;
}

/* ---------------- student things: XM4s, fx-991CW, engineering pad, pencil, frosh 2T5 pile ---------------- */
const rrect = (c, x, y, w, h, r) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
// a box whose top face carries a texture; the rest is plain
function topBox(w, h, d, topTex, side, parent, opts = {}) {
  const top = Std(0xffffff, { map: topTex, roughness: opts.roughness ?? 0.8 });
  return mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side], parent, opts);
}

// Sony WH-1000XM4 in black, lying folded flat on the duvet. Centered at origin.
export function buildXM4() {
  const g = new THREE.Group();
  g.name = 'xm4';
  const shell = Std(0x1b1b1d, { roughness: 0.55 });
  const pad = Std(0x0f0f10, { roughness: 0.95 });
  const band = Std(0x232325, { roughness: 0.7 });
  const slider = Std(0x3a3a3d, { roughness: 0.35, metalness: 0.5 });
  const bronze = Std(0xa8784a, { roughness: 0.35, metalness: 0.6 });
  // the headband: a soft, flattened arc
  mesh(new THREE.TorusGeometry(0.082, 0.012, 10, 36, Math.PI), band, g, { y: 0.014, rx: -Math.PI / 2, sy: 1, sz: 0.55 });
  [-1, 1].forEach((s) => {
    mesh(new THREE.BoxGeometry(0.008, 0.006, 0.03), slider, g, { x: s * 0.082, y: 0.014, z: 0.012 });
    const cup = new THREE.Group();
    cup.position.set(s * 0.08, 0.02, 0.05);
    g.add(cup);
    // oval cup, pad side down
    mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.026, 32), shell, cup, { sx: 0.86, sz: 1.14 });
    mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 28), pad, cup, { y: -0.017, sx: 0.86, sz: 1.14 });
    mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.002, 10), bronze, cup, { x: s * -0.012, y: 0.014, z: -0.03, cast: false });
  });
  return g;
}

// Casio fx-991CW. 77 x 166 mm, keys up. Long axis on local z.
export function buildCalculator() {
  const g = new THREE.Group();
  g.name = 'calculator';
  const face = tex(160, 344, (c, W, H) => {
    c.fillStyle = '#25272c';
    rrect(c, 0, 0, W, H, 14);
    c.fill();
    c.fillStyle = '#34373e';
    rrect(c, 6, 6, W - 12, 128, 10);
    c.fill();
    c.fillStyle = '#e9ecef';
    c.font = 'bold 12px Helvetica, Arial, sans-serif';
    c.fillText('CASIO', 14, 24);
    c.font = '10px Helvetica, Arial, sans-serif';
    c.fillStyle = '#c6cad1';
    c.fillText('fx-991CW', W - 62, 24);
    // the LCD
    c.fillStyle = '#c3cbbd';
    rrect(c, 14, 32, W - 28, 66, 4);
    c.fill();
    c.fillStyle = '#2b2f2a';
    c.font = '11px Menlo, monospace';
    c.fillText('∫(x²+1)dx', 22, 52);
    c.font = 'bold 16px Menlo, monospace';
    c.fillText('4.666666667', 28, 88);
    c.fillStyle = '#8d958a';
    c.fillRect(22, 58, W - 44, 1);
    // round navigation pad + its side keys
    c.fillStyle = '#c9ccd2';
    c.beginPath();
    c.arc(W / 2, 118, 13, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#34373e';
    c.beginPath();
    c.arc(W / 2, 118, 5, 0, Math.PI * 2);
    c.fill();
    [[24, 110], [24, 124], [W - 48, 110], [W - 48, 124]].forEach(([x, y]) => {
      c.fillStyle = '#4b4f58';
      rrect(c, x, y - 5, 24, 9, 3);
      c.fill();
    });
    // function keys: small, dark
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) {
      c.fillStyle = r === 0 && k === 0 ? '#3f7fbf' : '#4a4e57';
      rrect(c, 12 + k * 23, 146 + r * 20, 19, 12, 3);
      c.fill();
      c.fillStyle = 'rgba(235,238,242,0.75)';
      c.fillRect(17 + k * 23, 151 + r * 20, 9, 2);
    }
    // number pad: big, light
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) {
      const last = r === 3 && k === 4;
      c.fillStyle = last ? '#3f7fbf' : k >= 3 ? '#d3d6db' : '#eceef1';
      rrect(c, 12 + k * 28, 232 + r * 26, 24, 19, 4);
      c.fill();
      c.fillStyle = last ? '#fff' : '#3a3d44';
      c.fillRect(20 + k * 28, 240 + r * 26, 8, 2);
    }
  });
  const side = Std(0x1f2125, { roughness: 0.6 });
  topBox(0.077, 0.012, 0.166, face, side, g, { y: 0.006, roughness: 0.55 });
  return g;
}

// A pad of light blue UofT-style engineering paper, with some pencil work on the top sheet.
export function buildEngPad() {
  const g = new THREE.Group();
  g.name = 'engpad';
  const sheet = (seed, written) => tex(216, 280, (c, W, H) => {
    c.fillStyle = '#bdd9ef';
    c.fillRect(0, 0, W, H);
    // 5 mm grid, a darker line every 5 squares
    for (let x = 0; x <= W; x += 6) {
      c.fillStyle = x % 30 === 0 ? 'rgba(88,140,180,0.45)' : 'rgba(110,160,196,0.28)';
      c.fillRect(x, 22, 1, H - 22);
    }
    for (let y = 22; y <= H; y += 6) {
      c.fillStyle = (y - 22) % 30 === 0 ? 'rgba(88,140,180,0.45)' : 'rgba(110,160,196,0.28)';
      c.fillRect(0, y, W, 1);
    }
    // header strip: name / course / page boxes
    c.fillStyle = '#a6cbe6';
    c.fillRect(0, 0, W, 22);
    c.fillStyle = 'rgba(60,100,140,0.8)';
    c.fillRect(0, 21, W, 1);
    c.font = '7px Helvetica, Arial, sans-serif';
    c.fillText('NAME', 6, 9);
    c.fillText('COURSE', 92, 9);
    c.fillText('PAGE', 170, 9);
    [70, 150].forEach((x) => c.fillRect(x, 0, 1, 21));
    if (!written) return;
    const r = rng(seed);
    c.strokeStyle = 'rgba(52,54,60,0.85)';
    c.fillStyle = 'rgba(52,54,60,0.85)';
    c.lineWidth = 1.1;
    c.font = 'italic 10px "Bradley Hand", "Segoe Print", cursive';
    c.fillText('Q3  ΣFx = 0', 12, 42);
    c.fillText('T₁cosθ − T₂ = 0', 22, 58);
    c.fillText('T₁sinθ = mg', 22, 74);
    // a free-body diagram: block, arrows
    c.strokeRect(70, 96, 36, 26);
    const arrow = (x0, y0, x1, y1) => {
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      const a = Math.atan2(y1 - y0, x1 - x0);
      c.lineTo(x1 - 6 * Math.cos(a - 0.4), y1 - 6 * Math.sin(a - 0.4));
      c.moveTo(x1, y1);
      c.lineTo(x1 - 6 * Math.cos(a + 0.4), y1 - 6 * Math.sin(a + 0.4));
      c.stroke();
    };
    arrow(88, 96, 120, 72);
    arrow(70, 109, 40, 109);
    arrow(88, 122, 88, 150);
    c.fillText('mg', 92, 150);
    c.fillText('T₁', 122, 76);
    // more working, as wobbly lines
    for (let k = 0; k < 6; k++) {
      const y = 176 + k * 14;
      c.beginPath();
      let x = 14 + (k % 2) * 10;
      c.moveTo(x, y);
      const end = 120 + r() * 70;
      while (x < end) {
        x += 3 + r() * 4;
        c.lineTo(x, y + (r() - 0.5) * 4);
      }
      c.stroke();
    }
    c.fillText('θ = 36.9°', 120, 262);
    c.strokeRect(116, 252, 56, 14);
  });
  const edge = Std(0xdfe9ef, { roughness: 0.9 });
  const back = Std(0x9a8b74, { roughness: 0.95 });
  mesh(new THREE.BoxGeometry(0.216, 0.003, 0.28), back, g, { y: 0.0015 });
  topBox(0.216, 0.009, 0.28, sheet(5, true), edge, g, { y: 0.0075, roughness: 0.92 });
  // a loose finished sheet, half under the pad
  const loose = topBox(0.216, 0.0012, 0.28, sheet(9, true), edge, g, { x: 0.09, y: 0.0006, z: 0.06, ry: -0.42, roughness: 0.92 });
  loose.receiveShadow = true;
  return g;
}

// A yellow HB pencil. Long axis on local x, point at +x.
export function buildPencil() {
  const g = new THREE.Group();
  g.name = 'pencil';
  const L = 0.17;
  const R = 0.0042;
  mesh(new THREE.CylinderGeometry(R, R, L, 6), Std(0xe8b423, { roughness: 0.5 }), g, { rz: -Math.PI / 2, y: R });
  mesh(new THREE.ConeGeometry(R, 0.018, 6), Std(0xe2c497, { roughness: 0.8 }), g, { x: L / 2 + 0.009, y: R, rz: -Math.PI / 2 });
  mesh(new THREE.ConeGeometry(R * 0.35, 0.006, 8), Std(0x2b2b2e, { roughness: 0.4 }), g, { x: L / 2 + 0.0155, y: R, rz: -Math.PI / 2, cast: false });
  mesh(new THREE.CylinderGeometry(R * 1.05, R * 1.05, 0.012, 12), Std(0xb9b7ad, { roughness: 0.3, metalness: 0.6 }), g, { x: -L / 2 - 0.006, y: R, rz: -Math.PI / 2 });
  mesh(new THREE.CylinderGeometry(R, R, 0.01, 12), Std(0xe79a9b, { roughness: 0.9 }), g, { x: -L / 2 - 0.017, y: R, rz: -Math.PI / 2 });
  return g;
}

// F!rosh 2T5 hardhat: white, stickered up, a bit of purple dye. Brim peak toward local +z.
// A folded copy of the Toike Oike, F!rosh issue. Long axis on local z.
export function buildToike() {
  const g = new THREE.Group();
  g.name = 'toike';
  const front = tex(220, 160, (c, W, H) => {
    c.fillStyle = '#efebe2';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#1d1c1b';
    c.font = 'bold 30px Georgia, "Times New Roman", serif';
    c.textAlign = 'center';
    c.fillText('TOIKE OIKE', W / 2, 34);
    c.fillRect(10, 40, W - 20, 2);
    c.font = '8px Georgia, serif';
    c.fillText('F!ROSH ISSUE · 2T5 · ENGINEERING NEWS FOR THE MASSES', W / 2, 51);
    c.fillRect(10, 55, W - 20, 1);
    c.textAlign = 'left';
    c.font = 'bold 13px Georgia, serif';
    c.fillText('MYHAL STAIRS CLAIM', 10, 72);
    c.fillText('ANOTHER FROSH', 10, 86);
    // photo box + columns
    c.fillStyle = '#8d877c';
    c.fillRect(122, 62, 88, 58);
    c.fillStyle = '#5b2a86';
    c.fillRect(140, 80, 30, 30);
    const r = rng(41);
    c.fillStyle = 'rgba(40,40,40,0.55)';
    for (let col = 0; col < 2; col++) {
      for (let y = 96; y < H - 6; y += 5) c.fillRect(10 + col * 56, y, 48 - r() * 10, 2);
    }
    for (let y = 126; y < H - 6; y += 5) c.fillRect(122, y, 88 - r() * 14, 2);
  });
  const paper = Std(0xe9e4da, { roughness: 0.95 });
  topBox(0.22, 0.006, 0.16, front, paper, g, { y: 0.003, roughness: 0.95 });
  return g;
}

// The Skule Hunt 2T5 kit magazine: arcade-themed cover. Long axis on local z.
export function buildHuntMag() {
  const g = new THREE.Group();
  g.name = 'huntmag';
  const cover = tex(170, 230, (c, W, H) => {
    c.fillStyle = '#1a1631';
    c.fillRect(0, 0, W, H);
    // pixel frame
    const cols = ['#e8b423', '#5b2a86', '#38b6c9', '#e2483d'];
    for (let x = 0; x < W; x += 10) {
      c.fillStyle = cols[(x / 10) % 4];
      c.fillRect(x, 0, 8, 8);
      c.fillRect(x, H - 8, 8, 8);
    }
    c.fillStyle = '#f2ead9';
    c.font = 'bold 26px "Courier New", monospace';
    c.textAlign = 'center';
    c.fillText('SKULE', W / 2, 46);
    c.fillText('HUNT', W / 2, 74);
    c.fillStyle = '#e8b423';
    c.font = 'bold 46px "Courier New", monospace';
    c.fillText('2T5', W / 2, 126);
    c.fillStyle = '#38b6c9';
    c.font = 'bold 12px "Courier New", monospace';
    c.fillText('INSERT COIN', W / 2, 150);
    c.fillText('PLAYER 1 READY', W / 2, 166);
    // pixel joystick
    c.fillStyle = '#e2483d';
    c.fillRect(W / 2 - 8, 178, 16, 14);
    c.fillStyle = '#c9ccd2';
    c.fillRect(W / 2 - 2, 190, 4, 14);
    c.fillStyle = '#5b2a86';
    c.fillRect(W / 2 - 22, 202, 44, 10);
  });
  const paper = Std(0xf1ede4, { roughness: 0.85 });
  topBox(0.17, 0.005, 0.23, cover, paper, g, { y: 0.0025, roughness: 0.6 });
  return g;
}
