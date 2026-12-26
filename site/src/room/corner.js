// The tech corner and the walls around it: the desk setup (two monitors under a light bar, the Mac on a
// stand, a Ducky TKL, a white Model O, the phone on a stand, a proper chair), wheatpasted album posters,
// comics, a shield, floating shelves. Everything is procedural except the album art (media/room/).
// Every builder returns a Group sitting on y = 0, centred on x, front facing local +z.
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
export function rng(seed = 1) {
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
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/* ---------------- Ducky One Mecha TKL: aluminium case, 87 keys (one instanced mesh) ---------------- */
// 355 x 127 mm. Long axis on x, the space bar toward +z (the person typing).
export function buildDuckyTKL() {
  const g = new THREE.Group();
  g.name = 'ducky';
  const U = 0.01905;
  const alu = Std(0x8e9196, { roughness: 0.34, metalness: 0.72 });
  const plate = Std(0x2b2c30, { roughness: 0.6 });
  // the case: a low aluminium tray, a few degrees of typing angle
  const tilt = new THREE.Group();
  tilt.rotation.x = 0.045;
  g.add(tilt);
  add(tilt, rbox(0.357, 0.026, 0.128, 0.006, 3), alu, { y: 0.013 });
  add(tilt, new THREE.BoxGeometry(0.345, 0.002, 0.117), plate, { y: 0.0262, cast: false });

  // TKL layout: rows back (F row) to front, widths in units, null = gap
  const ROWS = [
    [1, -1, 1, 1, 1, 1, -0.5, 1, 1, 1, 1, -0.5, 1, 1, 1, 1, -0.25, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, -0.25, 1, 1, 1],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, -0.25, 1, 1, 1],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75, -1.25, 1],
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25, -0.25, 1, 1, 1],
  ];
  const keys = [];
  ROWS.forEach((row, r) => {
    let x = 0;
    const rowZ = (r === 0 ? -0.25 : 0) + r; // a small gap under the F row
    row.forEach((w, k) => {
      if (w < 0) { x += -w; return; }
      // colours: Ducky's grey modifiers, black alphas, a red Esc
      const mod = w !== 1 || (r === 0) || (k >= row.length - 3 && r <= 2) || (r === 5) || (r === 4 && k === row.length - 1);
      let col = mod ? 0x5b5d63 : 0x26272b;
      if (r === 0 && k === 0) col = 0xc23a30;
      if (r === 5 && w === 6.25) col = 0x26272b;
      if (r === 3 && w === 2.25) col = 0x5b5d63;
      keys.push({ x: x + w / 2, z: rowZ + 0.5, w, col, r });
      x += w;
    });
  });
  const keyGeo = new THREE.BoxGeometry(0.0168, 0.0085, 0.0168); // 12 triangles a key: at this size the taper reads, rounding doesn't
  // a little taper: the top of every cap is narrower than its skirt
  {
    const p = keyGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.82); p.setZ(i, p.getZ(i) * 0.8); }
    }
    keyGeo.computeVertexNormals();
  }
  const capMat = Std(0xffffff, { roughness: 0.66 });
  const inst = new THREE.InstancedMesh(keyGeo, capMat, keys.length);
  inst.castShadow = true;
  inst.receiveShadow = true;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const W = 18.25 * U;
  const D = 5.75 * U;
  const ROW_TILT = [-0.08, -0.04, 0, 0.03, 0.07, 0.1]; // sculpted rows
  keys.forEach((k, i) => {
    pos.set(-W / 2 + k.x * U, 0.031 + (k.r === 0 ? 0.0012 : 0) - k.r * 0.0002, -D / 2 + k.z * U - 0.002);
    q.setFromEuler(new THREE.Euler(ROW_TILT[k.r], 0, 0));
    sc.set((k.w * U - 0.0022) / 0.0168, 1, 1);
    m4.compose(pos, q, sc);
    inst.setMatrixAt(i, m4);
    inst.setColorAt(i, new THREE.Color(k.col));
  });
  inst.instanceMatrix.needsUpdate = true;
  inst.instanceColor.needsUpdate = true;
  tilt.add(inst);
  // the Ducky duck, a tiny badge at the front right of the case
  add(tilt, new THREE.BoxGeometry(0.012, 0.0006, 0.004), Std(0xd8a53a, { roughness: 0.4, metalness: 0.5 }), { x: 0.15, y: 0.0262, z: 0.0605, cast: false });
  return g;
}

/* ---------------- Glorious Model O, white: the honeycomb shell ---------------- */
// 128 x 66 mm. The buttons point at -z (away from the person).
export function buildModelO() {
  const g = new THREE.Group();
  g.name = 'modelO';
  const L = 0.128;
  const Wd = 0.066;
  const H = 0.037;
  const shellTex = canvasTex(256, 512, (c, w, h) => {
    c.fillStyle = '#f3f3f0';
    c.fillRect(0, 0, w, h);
    // honeycomb over the back two thirds and the flanks; the buttons stay solid
    const R = 9;
    const dx = R * Math.sqrt(3);
    for (let row = 0, y = 0; y < h + R; row++, y += R * 1.5) {
      for (let x = (row % 2) * dx / 2; x < w + dx; x += dx) {
        const u = x / w - 0.5;
        const v = y / h;
        const onButtons = v < 0.36 && Math.abs(u) < 0.42;
        const onSpine = Math.abs(u) < 0.07 && v < 0.62;
        if (onButtons || onSpine || v > 0.97) continue;
        c.fillStyle = '#2a2b2f';
        c.beginPath();
        for (let a = 0; a < 6; a++) {
          const t = Math.PI / 6 + (a * Math.PI) / 3;
          const px = x + Math.cos(t) * (R - 2.4);
          const py = y + Math.sin(t) * (R - 2.4);
          if (a) c.lineTo(px, py); else c.moveTo(px, py);
        }
        c.closePath();
        c.fill();
      }
    }
    // the split between the two buttons
    c.fillStyle = '#c9c9c4';
    c.fillRect(w / 2 - 1.2, 0, 2.4, h * 0.36);
    c.fillRect(0, h * 0.36, w, 2);
  });
  // hemisphere body, hump toward the back, planar UVs from above
  const geo = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    let y = p.getY(i);
    let z = p.getZ(i);
    // narrower toward the front (the buttons), hump a little behind the middle
    const front = z < 0 ? 1 - 0.12 * -z : 1;
    x *= (Wd / 2) * front;
    y *= H * (1 - 0.18 * Math.max(0, -z));
    z = z * (L / 2) + y * 0.18;
    p.setXYZ(i, x, y, z);
    uv.setXY(i, x / Wd + 0.5, 1 - (z / L + 0.5));
  }
  geo.computeVertexNormals();
  add(g, geo, Std(0xffffff, { map: shellTex, roughness: 0.42 }), { y: 0.004 });
  // the base and its faint RGB ring
  add(g, new THREE.CylinderGeometry(1, 1, 0.004, 40), Std(0xe9e9e6, { roughness: 0.5 }), { y: 0.002, sx: Wd / 2, sz: L / 2 });
  const ring = new THREE.MeshBasicMaterial({ color: 0xb9c6ff, toneMapped: false, transparent: true, opacity: 0.55 });
  add(g, new THREE.TorusGeometry(1, 0.03, 6, 48), ring, { y: 0.004, rx: Math.PI / 2, sx: Wd / 2 + 0.0004, sy: L / 2 + 0.0004, sz: 0.06, cast: false });
  // scroll wheel
  add(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 16), Std(0x2a2b2f, { roughness: 0.7 }), { y: H * 0.88, z: -L * 0.24, rz: Math.PI / 2 });
  return g;
}

/* ---------------- Monitors ---------------- */
// panel w x h (the screen), on a slim stand. The screen faces +z. Returns { g, screen, panelY }.
export function buildMonitor({ w = 0.62, h = 0.36, tex, standH = 0.12, baseW = 0.24 } = {}) {
  const g = new THREE.Group();
  const black = Std(0x17181c, { roughness: 0.42 });
  const back = Std(0x2a2c31, { roughness: 0.5, metalness: 0.2 });
  const panelY = standH + h / 2 + 0.012;
  add(g, rbox(baseW, 0.012, 0.17, 0.005), back, { y: 0.006 });
  add(g, rbox(0.05, panelY, 0.022, 0.006), back, { y: panelY / 2, z: -0.055 });
  add(g, rbox(0.12, 0.12, 0.05, 0.01), back, { y: panelY, z: -0.04 });
  add(g, rbox(w + 0.016, h + 0.022, 0.018, 0.004), black, { y: panelY, z: 0 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  screen.position.set(0, panelY + 0.003, 0.0095);
  g.add(screen);
  return { g, screen, panelY, top: panelY + (h + 0.022) / 2 };
}

/* ---------------- Monitor light bar: clips on the top edge, lights the desk, not the screen ---------------- */
// length on x, the bar's front edge toward +z. Returns { g, glowMat }.
export function buildLightBar(len = 0.45) {
  const g = new THREE.Group();
  const body = Std(0x202226, { roughness: 0.35, metalness: 0.45 });
  add(g, new THREE.CylinderGeometry(0.011, 0.011, len, 20), body, { y: 0.022, z: 0.012, rz: Math.PI / 2 });
  // the clip over the monitor's top edge and its counterweight behind
  add(g, rbox(0.036, 0.024, 0.032, 0.004), body, { y: 0.012, z: -0.004 });
  add(g, rbox(0.03, 0.05, 0.014, 0.004), body, { y: -0.012, z: -0.022 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xfff3dc, toneMapped: false });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.02, 0.008), glowMat);
  strip.rotation.x = Math.PI / 2 + 0.5;
  strip.position.set(0, 0.0115, 0.017);
  strip.userData.noPick = true;
  g.add(strip);
  return { g, glowMat };
}

// A soft pool of light for the desk under the bar: additive, drawn on the desk mat.
export function lightPoolTexture() {
  return canvasTex(256, 256, (c, w, h) => {
    const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,236,206,1)');
    gr.addColorStop(0.45, 'rgba(255,226,186,0.55)');
    gr.addColorStop(1, 'rgba(255,214,170,0)');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
  });
}

/* ---------------- Laptop stand: two aluminium sides and a tilted tray ---------------- */
// returns { g, top: { y, tilt } }: put the laptop at y with rotation.x = tilt
export function buildLaptopStand() {
  const g = new THREE.Group();
  const alu = Std(0xc8cacd, { roughness: 0.3, metalness: 0.7 });
  const tilt = 0.24;
  const y0 = 0.1;
  [-1, 1].forEach((s) => {
    const side = new THREE.Shape();
    side.moveTo(-0.11, 0);
    side.lineTo(0.11, 0);
    side.lineTo(0.1, 0.03);
    side.lineTo(-0.1, y0 + 0.055);
    side.lineTo(-0.115, y0 + 0.05);
    side.closePath();
    const geo = new THREE.ExtrudeGeometry(side, { depth: 0.006, bevelEnabled: false });
    geo.rotateY(Math.PI / 2);
    add(g, geo, alu, { x: s * 0.1 - 0.003 });
  });
  const tray = add(g, rbox(0.22, 0.005, 0.23, 0.002), alu, { y: y0 + 0.012, rx: tilt });
  tray.position.z = -0.005;
  // the lip that stops the laptop sliding off
  add(g, rbox(0.2, 0.012, 0.006, 0.002), alu, { y: 0.03, z: 0.112 });
  return { g, top: { y: y0 + 0.016, tilt } };
}

/* ---------------- Phone stand: a small weighted wedge, phone upright, screen to +z ---------------- */
export function buildPhoneStand() {
  const g = new THREE.Group();
  const m = Std(0xd9d6cf, { roughness: 0.45, metalness: 0.2 });
  add(g, rbox(0.08, 0.012, 0.08, 0.004), m, { y: 0.006 });
  const back = add(g, rbox(0.06, 0.11, 0.008, 0.003), m, { y: 0.062, z: -0.018, rx: -0.3 });
  back.castShadow = true;
  add(g, rbox(0.07, 0.014, 0.012, 0.003), m, { y: 0.018, z: 0.026 });
  return g;
}

/* ---------------- Office chair: mesh back, headrest, arms, five-star base ---------------- */
// the seat faces +z
export function buildChair() {
  const g = new THREE.Group();
  g.name = 'chair';
  const frame = Std(0x2c2e33, { roughness: 0.45, metalness: 0.35 });
  const fabric = Std(0xd8d1c4, { roughness: 0.95 });
  const meshMat = Std(0xcdc5b6, { roughness: 0.92 });
  // base
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const leg = add(g, rbox(0.3, 0.03, 0.04, 0.008), frame, { x: Math.cos(a) * 0.15, y: 0.06, z: Math.sin(a) * 0.15, ry: -a });
    leg.rotation.z = 0;
    add(g, new THREE.SphereGeometry(0.024, 10, 8), frame, { x: Math.cos(a) * 0.29, y: 0.026, z: Math.sin(a) * 0.29 });
  }
  add(g, new THREE.CylinderGeometry(0.028, 0.032, 0.36, 14), frame, { y: 0.25 });
  // seat
  add(g, rbox(0.5, 0.08, 0.5, 0.035, 3), fabric, { y: 0.47 });
  add(g, rbox(0.44, 0.03, 0.42, 0.01), frame, { y: 0.42 });
  // back: a curved mesh panel in a frame, leaning back a little
  const back = new THREE.Group();
  back.position.set(0, 0.52, -0.23);
  back.rotation.x = -0.14;
  g.add(back);
  const curve = new THREE.CylinderGeometry(0.62, 0.62, 0.46, 24, 1, true, Math.PI - 0.36, 0.72);
  add(back, curve, meshMat, { y: 0.3, z: 0.6, cast: true }).material.side = THREE.DoubleSide;
  [-1, 1].forEach((sd) => add(back, rbox(0.03, 0.5, 0.03, 0.01), frame, { x: sd * 0.225, y: 0.3, z: 0.03, ry: sd * -0.36 }));
  add(back, rbox(0.45, 0.03, 0.045, 0.012), frame, { y: 0.53, z: 0.02 });
  add(back, rbox(0.38, 0.06, 0.045, 0.02), fabric, { y: 0.13, z: 0.03 }); // lumbar
  // arms
  [-1, 1].forEach((s) => {
    add(g, rbox(0.03, 0.2, 0.04, 0.008), frame, { x: s * 0.25, y: 0.56, z: -0.04 });
    add(g, rbox(0.07, 0.025, 0.24, 0.01), fabric, { x: s * 0.255, y: 0.67, z: -0.01 });
  });
  return g;
}

/* ---------------- Captain America's shield, on the wall ---------------- */
// radius R, dish facing +z, back at z = 0
export function buildShield(R = 0.22) {
  const g = new THREE.Group();
  g.name = 'shield';
  const bands = canvasTex(4, 512, (c, w, h) => {
    // v runs from the centre (bottom of the canvas) to the rim (top)
    const stops = [[0, '#1f3f86'], [0.42, '#d9dde2'], [0.62, '#b8232b'], [0.8, '#e6e8ea'], [0.92, '#b8232b'], [1.01, '#b8232b']];
    for (let i = 0; i < stops.length - 1; i++) {
      c.fillStyle = stops[i][1];
      const y0 = h - stops[i + 1][0] * h;
      const y1 = h - stops[i][0] * h;
      c.fillRect(0, y0, w, y1 - y0);
    }
  });
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const r = (i / 40) * R;
    pts.push(new THREE.Vector2(r, 0.035 * (1 - (r / R) ** 2)));
  }
  const dish = new THREE.LatheGeometry(pts, 64);
  dish.rotateX(Math.PI / 2);
  add(g, dish, Std(0xffffff, { map: bands, roughness: 0.34, metalness: 0.35, side: THREE.DoubleSide }), { z: 0.004 });
  add(g, new THREE.TorusGeometry(R, 0.005, 8, 64), Std(0xa31f27, { roughness: 0.34, metalness: 0.4 }), { z: 0.004 });
  // the star
  const s = new THREE.Shape();
  const r1 = R * 0.38;
  const r2 = r1 * 0.4;
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? r2 : r1;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  add(g, new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 1 }), Std(0xeef0f2, { roughness: 0.3, metalness: 0.35 }), { z: 0.036 });
  return g;
}

/* ---------------- Comics: painted covers, halftone and all ---------------- */
const COMICS = {
  spider: { title: ['THE AMAZING', 'SPIDER-MAN'], bg: '#f2c230', dots: '#e0592f', band: '#c8202a', no: '129' },
  cap: { title: ['CAPTAIN', 'AMERICA'], bg: '#2d5aa8', dots: '#1d3f7d', band: '#c8202a', no: '100' },
  iron: { title: ['THE INVINCIBLE', 'IRON MAN'], bg: '#8f1d22', dots: '#6c1418', band: '#f2c230', no: '55' },
  xmen: { title: ['THE UNCANNY', 'X-MEN'], bg: '#3a2c6b', dots: '#271d4c', band: '#f2c230', no: '141' },
  hulk: { title: ['THE INCREDIBLE', 'HULK'], bg: '#6b3d8f', dots: '#4b2a66', band: '#3d9a3f', no: '181' },
  avengers: { title: ['THE', 'AVENGERS'], bg: '#e8e2d2', dots: '#c9c0aa', band: '#1f3f86', no: '4' },
};
export const COMIC_KINDS = Object.keys(COMICS);

function halftone(c, w, h, color, step = 9, max = 3.4, fall = 'diag') {
  c.fillStyle = color;
  for (let y = 0; y < h + step; y += step) {
    for (let x = ((y / step) % 2) * (step / 2); x < w + step; x += step) {
      const t = fall === 'diag' ? (x / w + y / h) / 2 : y / h;
      const r = max * (0.25 + 0.75 * t);
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  }
}
function drawSpiderMask(c, cx, cy, s) {
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  c.fillStyle = '#c8202a';
  c.beginPath();
  c.ellipse(0, 0, 60, 76, 0, 0, Math.PI * 2);
  c.fill();
  c.save();
  c.clip();
  c.strokeStyle = '#1a1010';
  c.lineWidth = 2.2;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    c.beginPath();
    c.moveTo(0, 6);
    c.lineTo(Math.cos(a) * 120, 6 + Math.sin(a) * 120);
    c.stroke();
  }
  for (let k = 1; k < 8; k++) {
    c.beginPath();
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const a0 = ((i - 0.5) / 14) * Math.PI * 2;
      const r = k * 13;
      const x = Math.cos(a) * r;
      const y = 6 + Math.sin(a) * r;
      if (!i) c.moveTo(x, y);
      else c.quadraticCurveTo(Math.cos(a0) * r * 0.86, 6 + Math.sin(a0) * r * 0.86, x, y);
    }
    c.stroke();
  }
  c.restore();
  [-1, 1].forEach((sd) => {
    c.save();
    c.translate(sd * 25, -10);
    c.rotate(sd * 0.5);
    c.fillStyle = '#111';
    c.beginPath();
    c.ellipse(0, 0, 21, 29, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f6f4ee';
    c.beginPath();
    c.ellipse(sd * 1, 2, 15, 22, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });
  c.restore();
}
function drawShieldArt(c, cx, cy, R) {
  [[1, '#c8202a'], [0.8, '#f2f0ea'], [0.6, '#c8202a'], [0.42, '#1f3f86']].forEach(([k, col]) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(cx, cy, R * k, 0, Math.PI * 2);
    c.fill();
  });
  c.fillStyle = '#f2f0ea';
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? R * 0.16 : R * 0.4;
    c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  c.closePath();
  c.fill();
}
function drawIron(c, cx, cy, s) {
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  c.fillStyle = '#a3171d';
  c.beginPath();
  c.moveTo(-58, -40); c.quadraticCurveTo(0, -95, 58, -40); c.lineTo(52, 40); c.quadraticCurveTo(0, 92, -52, 40); c.closePath();
  c.fill();
  c.fillStyle = '#e8b84a';
  c.beginPath();
  c.moveTo(-40, -28); c.quadraticCurveTo(0, -52, 40, -28); c.lineTo(36, 30); c.lineTo(18, 62); c.lineTo(-18, 62); c.lineTo(-36, 30); c.closePath();
  c.fill();
  c.fillStyle = '#dff6ff';
  c.shadowColor = '#9fe6ff';
  c.shadowBlur = 14;
  [-1, 1].forEach((sd) => { c.beginPath(); c.moveTo(sd * 8, -6); c.lineTo(sd * 32, -10); c.lineTo(sd * 30, -2); c.lineTo(sd * 10, 2); c.closePath(); c.fill(); });
  c.shadowBlur = 0;
  c.fillStyle = '#7a1014';
  c.fillRect(-14, 34, 28, 3);
  c.restore();
}
function drawX(c, cx, cy, R) {
  c.fillStyle = '#111';
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f2c230';
  c.beginPath(); c.arc(cx, cy, R * 0.86, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c8202a';
  c.lineWidth = R * 0.34;
  c.lineCap = 'butt';
  c.beginPath(); c.moveTo(cx - R * 0.55, cy - R * 0.55); c.lineTo(cx + R * 0.55, cy + R * 0.55); c.moveTo(cx + R * 0.55, cy - R * 0.55); c.lineTo(cx - R * 0.55, cy + R * 0.55); c.stroke();
}
function drawFist(c, cx, cy, s) {
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  c.fillStyle = '#4fa43a';
  c.strokeStyle = '#1d3a16';
  c.lineWidth = 4;
  rr(c, -55, -40, 110, 85, 26); c.fill(); c.stroke();
  for (let i = 0; i < 4; i++) { rr(c, -52 + i * 26, -62, 26, 40, 12); c.fill(); c.stroke(); }
  rr(c, -70, -10, 34, 48, 14); c.fill(); c.stroke();
  // impact lines
  c.strokeStyle = '#f2c230';
  c.lineWidth = 5;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    c.beginPath(); c.moveTo(Math.cos(a) * 92, Math.sin(a) * 92); c.lineTo(Math.cos(a) * 118, Math.sin(a) * 118); c.stroke();
  }
  c.restore();
}
function drawA(c, cx, cy, s) {
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  c.strokeStyle = '#1f3f86';
  c.lineWidth = 12;
  c.beginPath(); c.arc(0, 4, 70, 0.9, Math.PI * 2 + 0.2); c.stroke();
  c.fillStyle = '#c8202a';
  c.beginPath(); c.moveTo(-8, -82); c.lineTo(16, -82); c.lineTo(62, 66); c.lineTo(38, 66); c.lineTo(28, 34); c.lineTo(-18, 34); c.lineTo(-30, 66); c.lineTo(-52, 66); c.closePath(); c.fill();
  c.fillStyle = '#e8e2d2';
  c.beginPath(); c.moveTo(4, -40); c.lineTo(20, 14); c.lineTo(-12, 14); c.closePath(); c.fill();
  // the arrow through the crossbar
  c.fillStyle = '#1f3f86';
  c.fillRect(-60, 20, 140, 8);
  c.beginPath(); c.moveTo(92, 24); c.lineTo(72, 10); c.lineTo(72, 38); c.closePath(); c.fill();
  c.restore();
}
export function comicCoverTexture(kind) {
  const k = COMICS[kind] || COMICS.spider;
  return canvasTex(256, 384, (c, w, h) => {
    c.fillStyle = k.bg;
    c.fillRect(0, 0, w, h);
    halftone(c, w, h, k.dots, 8, 3.2);
    // the masthead
    c.fillStyle = k.band;
    c.fillRect(0, 0, w, 78);
    c.fillStyle = '#f6f2e6';
    c.textAlign = 'left';
    c.font = 'italic 800 15px "Arial Black", Impact, Helvetica, sans-serif';
    c.fillText(k.title[0], 66, 24);
    c.font = '900 38px Impact, "Arial Black", Helvetica, sans-serif';
    c.lineWidth = 5;
    c.strokeStyle = '#111';
    const t = k.title[1];
    const tw = Math.min(w - 74, c.measureText(t).width);
    c.save();
    c.translate(66, 64);
    c.scale(tw / c.measureText(t).width, 1);
    c.strokeText(t, 0, 0);
    c.fillText(t, 0, 0);
    c.restore();
    // the corner box: issue number and price
    c.fillStyle = '#f6f2e6';
    c.fillRect(6, 6, 52, 66);
    c.fillStyle = '#111';
    c.textAlign = 'center';
    c.font = '700 11px Helvetica, Arial, sans-serif';
    c.fillText('No.', 32, 22);
    c.font = '900 22px Impact, Helvetica, sans-serif';
    c.fillText(k.no, 32, 46);
    c.font = '700 10px Helvetica, Arial, sans-serif';
    c.fillText('20¢', 32, 64);
    // the art
    const cx = w / 2;
    const cy = 220;
    if (kind === 'spider') drawSpiderMask(c, cx, cy, 1.2);
    else if (kind === 'cap') drawShieldArt(c, cx, cy, 88);
    else if (kind === 'iron') drawIron(c, cx, cy, 1.1);
    else if (kind === 'xmen') drawX(c, cx, cy, 84);
    else if (kind === 'hulk') drawFist(c, cx, cy, 0.9);
    else drawA(c, cx, cy, 1.05);
    // a caption box and a burst
    c.fillStyle = '#f6f2e6';
    c.fillRect(14, h - 54, w - 28, 38);
    c.strokeStyle = '#111';
    c.lineWidth = 2;
    c.strokeRect(14, h - 54, w - 28, 38);
    c.fillStyle = '#111';
    for (let i = 0; i < 2; i++) c.fillRect(24, h - 44 + i * 12, w - 48 - i * 60, 4);
  });
}
// a comic: a thin book, cover to +z
export function buildComic(kind) {
  const g = new THREE.Group();
  g.name = 'comic';
  const paper = Std(0xf1ece0, { roughness: 0.9 });
  const cover = Std(0xffffff, { map: comicCoverTexture(kind), roughness: 0.62 });
  add(g, new THREE.BoxGeometry(0.168, 0.258, 0.003), [paper, paper, paper, paper, cover, paper], { y: 0.129, z: 0.0015 });
  return g;
}

/* ---------------- Wheatpasted posters: paper glued flat, a little wavy, edges worn ---------------- */
// w x h, facing +z, back at z = 0. src: an image URL, or draw(c, w, h). Returns the Group.
export function buildPaste({ src = null, draw = null, w = 0.4, h = 0.4, seed = 1, tape = true, onLoad } = {}) {
  const g = new THREE.Group();
  g.name = 'paste';
  const R = rng(seed);
  const PX = 512;
  const cw = PX;
  const ch = Math.round((PX * h) / w);
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  // a ragged outline, fixed per poster
  const edge = [];
  const N = 28;
  for (let i = 0; i < N * 4; i++) edge.push(R() * 5);
  const finish = () => {
    // paper: a warm tint, glue wrinkles, worn corners
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(246, 238, 222, 0.28)';
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 14; i++) {
      const x = R() * cw;
      const y = R() * ch;
      const len = 40 + R() * 160;
      const a = (R() - 0.5) * 0.7 + (R() > 0.5 ? Math.PI / 2 : 0);
      ctx.strokeStyle = `rgba(255,255,255,${0.05 + R() * 0.08})`;
      ctx.lineWidth = 1 + R() * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
      ctx.strokeStyle = `rgba(60,40,20,${0.05 + R() * 0.08})`;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.lineTo(x + 2 + Math.cos(a) * len, y + 2 + Math.sin(a) * len);
      ctx.stroke();
    }
    // grain
    const img = ctx.getImageData(0, 0, cw, ch);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (R() - 0.5) * 18;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
    // cut the ragged edge out (alpha)
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = '#000'; // the mask must be opaque: it keeps the poster's own alpha
    ctx.beginPath();
    const pts = [];
    for (let i = 0; i < N; i++) pts.push([(i / N) * cw, edge[i]]);
    for (let i = 0; i < N; i++) pts.push([cw - edge[N + i], (i / N) * ch]);
    for (let i = 0; i < N; i++) pts.push([cw - (i / N) * cw, ch - edge[2 * N + i]]);
    for (let i = 0; i < N; i++) pts.push([edge[3 * N + i], ch - (i / N) * ch]);
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    tex.needsUpdate = true;
    if (onLoad) onLoad();
  };
  if (draw) { draw(ctx, cw, ch); finish(); }
  else {
    ctx.fillStyle = '#ddd2c0';
    ctx.fillRect(0, 0, cw, ch);
    finish();
    if (src) {
      const im = new Image();
      im.onload = () => {
        const s = Math.max(cw / im.width, ch / im.height);
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(im, (cw - im.width * s) / 2, (ch - im.height * s) / 2, im.width * s, im.height * s);
        finish();
      };
      im.src = src;
    }
  }
  // the sheet: subdivided, with a few soft glue bubbles
  const geo = new THREE.PlaneGeometry(w, h, 16, 16);
  const p = geo.attributes.position;
  const bumps = Array.from({ length: 4 }, () => [(R() - 0.5) * w, (R() - 0.5) * h, 0.03 + R() * 0.06, 0.0012 + R() * 0.0018]);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    let z = 0;
    bumps.forEach(([bx, by, br, bh]) => { z += bh * Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / (br * br)); });
    // the bottom corners lift off the wall a touch
    const lift = Math.max(0, (Math.abs(x) / (w / 2) - 0.8) * 5) * Math.max(0, (-y / (h / 2) - 0.8) * 5);
    p.setZ(i, z + lift * 0.004);
  }
  geo.computeVertexNormals();
  const sheet = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  sheet.position.z = 0.002;
  sheet.receiveShadow = true;
  sheet.castShadow = false;
  g.add(sheet);
  if (tape) {
    const tapeMat = new THREE.MeshStandardMaterial({ color: 0xeee3c4, roughness: 0.85, transparent: true, opacity: 0.82 });
    [[-1, 1], [1, 1]].forEach(([sx, sy]) => {
      if (R() < 0.25) return;
      const t = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.02), tapeMat);
      t.position.set(sx * (w / 2 - 0.012), sy * (h / 2 - 0.004), 0.0035);
      t.rotation.z = sx * sy * (0.6 + R() * 0.3);
      g.add(t);
    });
  }
  return g;
}

/* ---------------- A pop-art poster: Spider-Man, Ben-Day dots, a sound effect ---------------- */
export function drawPopPoster(c, w, h) {
  c.fillStyle = '#f2c230';
  c.fillRect(0, 0, w, h);
  halftone(c, w, h, '#e7792e', 14, 6.5, 'diag');
  // burst behind the head
  c.fillStyle = '#f6f2e6';
  c.beginPath();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? w * 0.34 : w * 0.5;
    c.lineTo(w / 2 + Math.cos(a) * r, h * 0.46 + Math.sin(a) * r);
  }
  c.closePath();
  c.fill();
  drawSpiderMask(c, w / 2, h * 0.46, w / 190);
  c.save();
  c.translate(w * 0.5, h * 0.88);
  c.rotate(-0.08);
  c.font = `900 ${Math.round(w * 0.2)}px Impact, "Arial Black", sans-serif`;
  c.textAlign = 'center';
  c.lineWidth = w * 0.03;
  c.strokeStyle = '#111';
  c.strokeText('THWIP!', 0, 0);
  c.fillStyle = '#c8202a';
  c.fillText('THWIP!', 0, 0);
  c.restore();
}

/* ---------------- Second monitor: a system monitor, the box's graphs ---------------- */
export function paintSysMon(c, w, h, t) {
  c.fillStyle = '#101317';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#1a1f26';
  c.fillRect(0, 0, w, 16);
  c.fillStyle = '#7aa2f7';
  c.font = '600 10px Menlo, monospace';
  c.fillText('forwardpass', 8, 11);
  c.fillStyle = '#5c6370';
  c.fillText('ssh · tailscale', w - 104, 11);
  const panel = (x, y, pw, ph, label, col, f) => {
    c.strokeStyle = '#2a313b';
    c.lineWidth = 1;
    c.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);
    c.fillStyle = '#8b93a1';
    c.font = '600 9px Menlo, monospace';
    c.fillText(label, x + 6, y + 12);
    c.strokeStyle = col;
    c.lineWidth = 1.6;
    c.beginPath();
    for (let i = 0; i <= 60; i++) {
      const v = f(i / 60);
      const px = x + 6 + (i / 60) * (pw - 12);
      const py = y + ph - 6 - v * (ph - 24);
      if (i) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.stroke();
    c.globalAlpha = 0.14;
    c.lineTo(x + pw - 6, y + ph - 6);
    c.lineTo(x + 6, y + ph - 6);
    c.fillStyle = col;
    c.fill();
    c.globalAlpha = 1;
  };
  const wave = (a, b, ph) => (u) => Math.max(0.03, Math.min(0.97, a + b * Math.sin((u * 7 + t * 0.9 + ph)) * Math.sin(u * 3.1 + t * 0.37 + ph * 2)));
  panel(8, 22, w - 16, (h - 34) * 0.42, 'GPU', '#9ece6a', wave(0.62, 0.3, 0));
  panel(8, 26 + (h - 34) * 0.42, (w - 20) / 2, (h - 34) * 0.58, 'VRAM', '#e0af68', (u) => 0.78 + 0.02 * Math.sin(u * 20 + t));
  panel(12 + (w - 20) / 2, 26 + (h - 34) * 0.42, (w - 20) / 2, (h - 34) * 0.58, 'CPU', '#7aa2f7', wave(0.3, 0.18, 1.3));
}

/* ---------------- Floating shelf: an oak board, hidden brackets ---------------- */
// length on z (it goes on the east wall), depth on x toward -x. Top surface at y = 0.
export function buildShelf(len = 1.1, depth = 0.2, mat) {
  const g = new THREE.Group();
  add(g, rbox(depth, 0.034, len, 0.006), mat || Std(0xcfb48c, { roughness: 0.6 }), { x: -depth / 2, y: -0.017 });
  return g;
}

/* ---------------- A trailing pothos for the top shelf ---------------- */
export function buildPothos(seed = 7) {
  const g = new THREE.Group();
  g.name = 'pothos';
  const R = rng(seed);
  add(g, new THREE.CylinderGeometry(0.055, 0.045, 0.09, 18), Std(0xe9e3d8, { roughness: 0.7 }), { y: 0.045 });
  add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.006, 18), Std(0x3b2b1f, { roughness: 1 }), { y: 0.087, cast: false });
  const leafGeo = new THREE.SphereGeometry(1, 8, 6);
  leafGeo.scale(0.022, 0.004, 0.03);
  const leafA = Std(0x3f7a3a, { roughness: 0.7 });
  const leafB = Std(0x6a9e4a, { roughness: 0.7 });
  // a crown, then a few vines spilling over the front edge (+z) and down
  for (let i = 0; i < 14; i++) {
    const a = R() * Math.PI * 2;
    const r = R() * 0.05;
    add(g, leafGeo, R() > 0.4 ? leafA : leafB, { x: Math.cos(a) * r, y: 0.1 + R() * 0.04, z: Math.sin(a) * r, rx: (R() - 0.5) * 0.8, ry: a, rz: (R() - 0.5) * 0.6 });
  }
  for (let v = 0; v < 3; v++) {
    const vx = (v - 1) * 0.035;
    const n = 6 + Math.floor(R() * 4);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const y = 0.09 - t * 0.34;
      const z = 0.06 + Math.min(0.06, t * 0.25);
      add(g, leafGeo, i % 2 ? leafA : leafB, { x: vx + Math.sin(i * 1.7 + v) * 0.012, y, z, rx: 1.1 + (R() - 0.5) * 0.5, ry: (R() - 0.5) * 1.2 });
    }
  }
  return g;
}
