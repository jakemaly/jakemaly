// Keepsakes: real things from Jake's life, modelled for the room.
// The F!rosh handbook and the album covers are his own scans (media/room/); everything else is drawn here.
// Every builder returns a Group sitting on y = 0, centred on x/z, front facing local +z.
import * as THREE from 'three';

const loader = new THREE.TextureLoader();
function photo(src, onLoad) {
  const t = loader.load(src, onLoad);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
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

/* ---------------- The hardhat: yellow, cap style, U of T crest on the front ---------------- */
function drawCrest(c, cx, cy, s) {
  // a simplified U of T crest sticker: white-edged shield, blue field, white crown and book
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  const shield = () => {
    c.beginPath();
    c.moveTo(-26, -30);
    c.lineTo(26, -30);
    c.lineTo(26, 4);
    c.quadraticCurveTo(24, 26, 0, 36);
    c.quadraticCurveTo(-24, 26, -26, 4);
    c.closePath();
  };
  c.fillStyle = '#f4f4f0';
  c.save(); c.scale(1.18, 1.14); shield(); c.fill(); c.restore();
  c.fillStyle = '#1e3765';
  shield();
  c.fill();
  c.fillStyle = '#f4f4f0';
  // crown
  c.beginPath();
  c.moveTo(-12, -14); c.lineTo(-12, -24); c.lineTo(-6, -18); c.lineTo(0, -26); c.lineTo(6, -18); c.lineTo(12, -24); c.lineTo(12, -14);
  c.closePath();
  c.fill();
  // open book
  c.beginPath();
  c.moveTo(-16, -4); c.quadraticCurveTo(-8, -9, 0, -4); c.quadraticCurveTo(8, -9, 16, -4);
  c.lineTo(16, 8); c.quadraticCurveTo(8, 3, 0, 8); c.quadraticCurveTo(-8, 3, -16, 8);
  c.closePath();
  c.fill();
  c.fillStyle = '#1e3765';
  c.fillRect(-1, -4, 2, 12);
  // beaver-ish mound under the book
  c.fillStyle = '#f4f4f0';
  c.beginPath();
  c.ellipse(0, 20, 9, 5, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

export function buildHardhat() {
  const g = new THREE.Group();
  g.name = 'hardhat';
  // a cap-style hardhat (like the photo): a tall, slightly boxy dome, one raised ridge front to back,
  // a short peak at the front, accessory slots on the sides, the crest small on the front left
  const A = 0.132; // half-length, front (+z) to back
  const B = 0.108; // half-width
  const HD = 0.13; // crown height above the rim
  const NE = 2.5; // dome squareness (2 = an ellipsoid)
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const P = (th, ph, o = new THREE.Vector3(), nrm = null) => {
    const cp = Math.cos(ph);
    const sp = Math.sin(ph);
    const r = Math.pow(Math.max(0, cp), 2 / NE);
    let x = B * r * Math.sin(th);
    let y = HD * Math.pow(Math.max(0, sp), 2 / NE);
    let z = A * r * Math.cos(th);
    const n = new THREE.Vector3(x / (B * B), y / (HD * HD), z / (A * A)).normalize();
    // the ridge: raised where |x| is small, fading toward the rim; a shallow groove either side
    const lat = Math.abs(x);
    const up = smooth(0.12, 0.55, ph);
    const d = (0.0068 * (1 - smooth(0.012, 0.022, lat)) - 0.0016 * Math.exp(-(((lat - 0.032) / 0.006) ** 2))) * up;
    o.set(x, y, z).addScaledVector(n, d);
    if (nrm) nrm.copy(n);
    return o;
  };
  const NT = 96;
  const PHI = [0.05, 0.12, 0.22, 0.34, 0.48, 0.62, 0.76, 0.9, 1.04, 1.17, 1.29, 1.39, 1.47, 1.53, 1.5708];
  const LIP = 4;
  const rows = LIP + PHI.length;
  const pos = [];
  const uv = [];
  const tmp = new THREE.Vector3();
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i <= NT; i++) {
      const th = -Math.PI + (i / NT) * Math.PI * 2;
      const u = i / NT;
      if (j < LIP) {
        // the rolled lip all round, drawn out into a short peak at the front
        const peak = 0.052 * Math.pow(Math.max(0, Math.cos(th)), 2.4) + 0.004;
        const rx = B * Math.sin(th);
        const rz = A * Math.cos(th);
        const nx = Math.sin(th) / B;
        const nz = Math.cos(th) / A;
        const nl = Math.hypot(nx, nz);
        const prof = [[-0.004, 0.0], [peak + 0.006, -0.002 - peak * 0.12], [peak + 0.008, 0.004 - peak * 0.12], [0.004, 0.011]][j];
        pos.push(rx + (nx / nl) * prof[0], prof[1], rz + (nz / nl) * prof[0]);
        uv.push(u, (j / LIP) * 0.1);
      } else {
        const ph = PHI[j - LIP];
        P(th, ph, tmp);
        pos.push(tmp.x, tmp.y, tmp.z);
        uv.push(u, 0.1 + 0.9 * (ph / (Math.PI / 2)));
      }
    }
  }
  const idx = [];
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < NT; i++) {
      const a = j * (NT + 1) + i;
      const b = a + NT + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // the shell's paint, with the crest drawn where it lands on the shell (front left), corrected for stretch
  const TW = 1024;
  const TH = 512;
  const crestTh = -0.52;
  const crestPh = 0.4;
  const e = 0.002;
  const mU = P(crestTh + e, crestPh).distanceTo(P(crestTh - e, crestPh)) / (2 * e) * ((Math.PI * 2) / TW);
  const mV = P(crestTh, crestPh + e).distanceTo(P(crestTh, crestPh - e)) / (2 * e) * ((Math.PI / 2) / (0.9 * TH));
  const skin = canvas(TW, TH, (c, W, H) => {
    const grad = c.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#ffd726');
    grad.addColorStop(1, '#f0c20a');
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) {
      c.fillStyle = `rgba(120,90,0,${0.025 + Math.random() * 0.035})`;
      c.fillRect(Math.random() * W, 60 + Math.random() * 380, 6 + Math.random() * 24, 1.5);
    }
    const k = 0.04 / 72; // the crest is ~4 cm tall
    c.save();
    c.translate(((crestTh + Math.PI) / (Math.PI * 2)) * W, (1 - (0.1 + 0.9 * (crestPh / (Math.PI / 2)))) * H);
    c.scale(k / mU, k / mV);
    drawCrest(c, 0, 0, 1);
    c.restore();
  });
  const shellM = Std(0xffffff, { map: skin, roughness: 0.3, side: THREE.DoubleSide });
  const LIFT = 0.012;
  add(g, geo, shellM, { y: LIFT });
  // accessory slots, low on each side
  const slotM = Std(0xeebd08, { roughness: 0.34 });
  const nrm = new THREE.Vector3();
  [Math.PI / 2, -Math.PI / 2].forEach((th) => {
    const p = P(th, 0.13, new THREE.Vector3(), nrm);
    const s = add(g, new THREE.BoxGeometry(0.036, 0.016, 0.007), slotM, { x: p.x + nrm.x * 0.002, y: p.y + LIFT + nrm.y * 0.002, z: p.z + nrm.z * 0.002 });
    s.lookAt(s.position.clone().add(nrm));
  });
  // the suspension inside
  add(g, new THREE.TorusGeometry(B * 0.86, 0.005, 6, 40), Std(0x26262a, { roughness: 0.8 }), { y: LIFT + 0.03, rx: Math.PI / 2, sy: A / B, cast: false });
  return g;
}

/* ---------------- Blue aluminium Skule water bottle ---------------- */
export function buildSkuleBottle() {
  const g = new THREE.Group();
  g.name = 'skule-bottle';
  const label = canvas(512, 256, (c, W, H) => {
    c.fillStyle = '#2440b8';
    c.fillRect(0, 0, W, H);
    // the label wraps 0.23 m of circumference onto 512 px but 0.17 m of height onto 256 px: widen the type to match
    c.save();
    c.translate(W / 2, H * 0.62);
    c.scale(1.5, 1);
    c.fillStyle = '#f3f4f8';
    c.font = 'bold 34px "Arial Black", Helvetica, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('SKULE', 0, 0);
    c.font = 'bold 10px Helvetica, Arial, sans-serif';
    c.fillText('TM', 64, -12);
    c.restore();
  });
  const blue = Std(0xffffff, { map: label, roughness: 0.28, metalness: 0.55 });
  const blueBare = Std(0x2440b8, { roughness: 0.28, metalness: 0.55 });
  const steel = Std(0xc9ccd2, { roughness: 0.25, metalness: 0.85 });
  const r = 0.036;
  // body (u = 0.5 faces +z because thetaStart = π)
  add(g, new THREE.CylinderGeometry(r, r, 0.17, 36, 1, false, Math.PI, Math.PI * 2), blue, { y: 0.085 });
  add(g, new THREE.CylinderGeometry(0.016, r, 0.045, 36), blueBare, { y: 0.1925 });
  add(g, new THREE.CylinderGeometry(0.017, 0.017, 0.022, 24), steel, { y: 0.226 });
  add(g, new THREE.TorusGeometry(0.014, 0.0035, 8, 20), steel, { y: 0.245, rz: Math.PI / 2 });
  return g;
}

/* ---------------- The F!rosh Handbook 2T9 (a scan of the real cover) ---------------- */
export function buildHandbook(onLoad) {
  const g = new THREE.Group();
  g.name = 'frosh-handbook';
  const W = 0.165, D = 0.228, T = 0.011;
  const cover = Std(0xffffff, { map: photo('./media/room/frosh-handbook.webp', onLoad), roughness: 0.55 });
  const spine = Std(0x3a2e5c, { roughness: 0.6 });
  const pages = Std(0xf1ede4, { roughness: 0.95 });
  const back = Std(0x3a2e5c, { roughness: 0.6 });
  // box faces: +x, -x, +y (cover), -y, +z, -z. The spine is on the left (-x) of the cover.
  add(g, new THREE.BoxGeometry(W, T, D), [pages, spine, cover, back, pages, pages], { y: T / 2 });
  return g;
}

/* ---------------- 8 ball, for TrackOne ---------------- */
export function buildEightBall() {
  const g = new THREE.Group();
  g.name = 'eight-ball';
  const r = 0.029;
  const skin = canvas(512, 256, (c, W, H) => {
    c.fillStyle = '#0d0d10';
    c.fillRect(0, 0, W, H);
    // u = 0.25 is +z: the white circle and the 8 face front
    c.fillStyle = '#f6f4ee';
    c.beginPath();
    c.ellipse(W * 0.25, H * 0.5, 34, 34, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#0d0d10';
    c.font = 'bold 50px Helvetica, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('8', W * 0.25, H * 0.5 + 3);
  });
  add(g, new THREE.SphereGeometry(r, 40, 24), Std(0xffffff, { map: skin, roughness: 0.12 }), { y: r });
  return g;
}

/* ---------------- Nintendo Switch, neon Joy-Con, lying screen-up ---------------- */
export function buildSwitch() {
  const g = new THREE.Group();
  g.name = 'switch';
  const T = 0.014;
  const body = Std(0x2b2c30, { roughness: 0.45 });
  const screen = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.12, metalness: 0.2 });
  const red = Std(0xff4554, { roughness: 0.5 });
  const blue = Std(0x00b8e0, { roughness: 0.5 });
  const dark = Std(0x1b1b1e, { roughness: 0.6 });
  const rounded = (w, d, rad) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + rad, -d / 2);
    s.lineTo(w / 2 - rad, -d / 2);
    s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + rad);
    s.lineTo(w / 2, d / 2 - rad);
    s.quadraticCurveTo(w / 2, d / 2, w / 2 - rad, d / 2);
    s.lineTo(-w / 2 + rad, d / 2);
    s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - rad);
    s.lineTo(-w / 2, -d / 2 + rad);
    s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + rad, -d / 2);
    const geo = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2);
    return geo;
  };
  add(g, rounded(0.172, 0.102, 0.008), body, { y: 0.002 });
  add(g, new THREE.PlaneGeometry(0.15, 0.084), screen, { y: T + 0.0045, rx: -Math.PI / 2 });
  // Joy-Con: half-stadiums on either side
  const jc = (side, m) => {
    const w = 0.036, d = 0.102;
    const s = new THREE.Shape();
    const sx = side;
    s.moveTo(0, -d / 2);
    s.lineTo(sx * (w - 0.018), -d / 2);
    s.quadraticCurveTo(sx * w, -d / 2, sx * w, -d / 2 + 0.018);
    s.lineTo(sx * w, d / 2 - 0.018);
    s.quadraticCurveTo(sx * w, d / 2, sx * (w - 0.018), d / 2);
    s.lineTo(0, d / 2);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2);
    return add(g, geo, m, { x: side * 0.086, y: 0.002 });
  };
  jc(-1, blue);
  jc(1, red);
  const top = T + 0.0045;
  const stick = (x, z) => {
    add(g, new THREE.CylinderGeometry(0.0075, 0.0085, 0.006, 16), dark, { x, y: top + 0.002, z });
  };
  const btn = (x, z) => add(g, new THREE.CylinderGeometry(0.0035, 0.0035, 0.003, 10), dark, { x, y: top + 0.0005, z });
  stick(-0.104, -0.022);
  stick(0.104, 0.016);
  [[0, -0.008], [0.008, 0], [0, 0.008], [-0.008, 0]].forEach(([dx, dz]) => {
    btn(-0.104 + dx, 0.022 + dz);
    btn(0.104 + dx, -0.022 + dz);
  });
  return g;
}

/* ---------------- A ? block ---------------- */
export function buildQuestionBlock(size = 0.15) {
  const g = new THREE.Group();
  g.name = 'question-block';
  const face = canvas(64, 64, (c, W) => {
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#f8b000';
    c.fillRect(0, 0, W, W);
    c.fillStyle = '#c86a00';
    c.fillRect(0, W - 4, W, 4);
    c.fillRect(W - 4, 0, 4, W);
    c.fillStyle = '#ffd860';
    c.fillRect(0, 0, W, 4);
    c.fillRect(0, 0, 4, W);
    // rivets
    c.fillStyle = '#7a3c00';
    [[8, 8], [52, 8], [8, 52], [52, 52]].forEach(([x, y]) => c.fillRect(x, y, 4, 4));
    // the ?: pixel glyph with a drop shadow
    const Q = ['.####.', '##..##', '....##', '...##.', '..##..', '..##..', '......', '..##..'];
    const px = 4;
    const ox = 20, oy = 14;
    const draw = (dx, dy, col) => {
      c.fillStyle = col;
      Q.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') c.fillRect(ox + x * px + dx, oy + y * px + dy, px, px); }));
    };
    draw(3, 3, '#7a3c00');
    draw(0, 0, '#fff8e8');
  });
  face.magFilter = THREE.NearestFilter;
  face.minFilter = THREE.NearestFilter;
  face.generateMipmaps = false;
  add(g, new THREE.BoxGeometry(size, size, size), Std(0xffffff, { map: face, roughness: 0.5 }), { y: size / 2 });
  return g;
}

/* ---------------- A Persona 5 calling card ---------------- */
export function callingCardTexture() {
  return canvas(256, 384, (c, W, H) => {
    c.fillStyle = '#d01a20';
    c.fillRect(0, 0, W, H);
    // black shards
    c.fillStyle = '#111';
    [[0, 0, 120, 0, 0, 90], [W, H, W - 150, H, W, H - 110], [W, 40, W - 60, 0, W, 0], [0, H - 60, 60, H, 0, H]].forEach(([a, b, d, e, f, h]) => {
      c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineTo(f, h); c.closePath(); c.fill();
    });
    // top hat with a domino mask: the thieves' mark
    c.save();
    c.translate(W / 2, 92);
    c.fillStyle = '#111';
    c.fillRect(-34, -44, 68, 50);
    c.fillRect(-56, 4, 112, 12);
    c.fillStyle = '#f4f1ea';
    c.beginPath();
    c.ellipse(-16, -16, 13, 8, -0.2, 0, Math.PI * 2);
    c.ellipse(16, -16, 13, 8, 0.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#111';
    c.beginPath();
    c.ellipse(-16, -16, 5, 4, 0, 0, Math.PI * 2);
    c.ellipse(16, -16, 5, 4, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
    // ransom-note letters
    const word = (txt, y, size) => {
      let x = (W - txt.length * size * 0.74) / 2;
      [...txt].forEach((ch, i) => {
        if (ch === ' ') { x += size * 0.5; return; }
        const inv = i % 3 === 1;
        const fonts = ['Impact, sans-serif', 'Georgia, serif', '"Courier New", monospace', '"Arial Black", sans-serif'];
        c.save();
        c.translate(x + size * 0.36, y);
        c.rotate(((i * 37) % 9 - 4) * 0.04);
        c.fillStyle = inv ? '#111' : '#f4f1ea';
        c.fillRect(-size * 0.36, -size * 0.52, size * 0.72, size * 0.98);
        c.fillStyle = inv ? '#f4f1ea' : '#111';
        c.font = `bold ${size * 0.8}px ${fonts[i % fonts.length]}`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(ch, 0, 2);
        c.restore();
        x += size * 0.74;
      });
    };
    word('TAKE', 200, 38);
    word('YOUR', 250, 38);
    word('HEART', 300, 38);
  });
}
export function buildCallingCard() {
  const g = new THREE.Group();
  g.name = 'calling-card';
  add(g, new THREE.PlaneGeometry(0.1, 0.15), Std(0xffffff, { map: callingCardTexture(), roughness: 0.6, side: THREE.DoubleSide }), { y: 0.075, cast: false });
  return g;
}

/* ---------------- A diamond pickaxe, as voxels on a 16 × 16 grid ---------------- */
function pickaxeCells() {
  // the item sprite: a curved head (dark outline, light face, a bright streak) over a two-tone handle.
  // The head is symmetric about the handle's diagonal: draw the top arm, mirror it down the right side.
  const top = new Map();
  const put = (x, y, k) => top.set(`${x},${y}`, [x, y, k]);
  for (let x = 5; x <= 11; x++) put(x, 1, 'D');
  put(12, 2, 'D'); put(3, 2, 'D'); put(4, 2, 'D');
  for (let x = 5; x <= 11; x++) put(x, 2, x >= 6 && x <= 9 ? 'w' : 'd');
  put(2, 3, 'D'); put(3, 3, 'd'); put(4, 3, 'D');
  for (let x = 5; x <= 9; x++) put(x, 3, 'D');
  put(10, 3, 'd'); put(11, 3, 'd'); put(12, 3, 'd');
  put(3, 4, 'D'); put(10, 4, 'D'); put(11, 4, 'w');
  const cells = new Map(top);
  top.forEach(([x, y, k]) => {
    const key = `${15 - y},${15 - x}`;
    if (!cells.has(key)) cells.set(key, [15 - y, 15 - x, k]);
  });
  for (let x = 1; x <= 9; x++) {
    if (!cells.has(`${x},${15 - x}`)) cells.set(`${x},${15 - x}`, [x, 15 - x, 'S']);
    if (!cells.has(`${x},${14 - x}`)) cells.set(`${x},${14 - x}`, [x, 14 - x, 's']);
  }
  if (!cells.has('10,5')) cells.set('10,5', [10, 5, 'S']);
  return [...cells.values()];
}
export function buildPickaxe(px = 0.022) {
  const g = new THREE.Group();
  g.name = 'pickaxe';
  const cols = { D: 0x0f5c55, d: 0x2fd3bd, w: 0xa6f6ea, S: 0x4a3216, s: 0x8a6430 };
  const all = pickaxeCells();
  const geo = new THREE.BoxGeometry(px, px, px * 0.9);
  Object.entries(cols).forEach(([k, col]) => {
    const cells = all.filter((c) => c[2] === k);
    const im = new THREE.InstancedMesh(geo, Std(col, { roughness: 0.55 }), cells.length);
    const m = new THREE.Matrix4();
    cells.forEach(([x, y], i) => {
      m.makeTranslation((x - 7.5) * px, (15.5 - y) * px, 0);
      im.setMatrixAt(i, m);
    });
    im.castShadow = true;
    im.receiveShadow = true;
    g.add(im);
  });
  return g;
}

/* ---------------- Framed album covers ---------------- */
export function buildAlbumFrame(src, size = 0.3, onLoad) {
  const g = new THREE.Group();
  g.name = 'album';
  const frame = Std(0x1a1a1c, { roughness: 0.5 });
  add(g, new THREE.BoxGeometry(size, size, 0.02), frame, { y: size / 2, z: 0.01 });
  add(g, new THREE.PlaneGeometry(size - 0.03, size - 0.03), Std(0xffffff, { map: photo(src, onLoad), roughness: 0.45 }), { y: size / 2, z: 0.0205, cast: false });
  return g;
}

/* ---------------- The TMI logo, as a round sticker ---------------- */
export function buildSticker(src, d = 0.05, onLoad) {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(d / 2, 40),
    new THREE.MeshStandardMaterial({ map: photo(src, onLoad), roughness: 0.4, alphaTest: 0.4 })
  );
  m.userData.noPick = true;
  return m;
}
