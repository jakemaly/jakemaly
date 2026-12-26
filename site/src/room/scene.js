import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GH, GH_START } from '../../lib/content.js';
import { STACK_SECTIONS, STACK_COUNT, logoSvgString, tileColors } from './stack-data.js?v=14';
import { LOGOS } from './logos.js?v=14';
import { paintWallpaper, loadWallpaper } from './elcap.js?v=14';
import {
  makeDuvet, makeDuvetTextures, makeLinenBump, makeKnitTextures, makePillowGeometry, makeRugTexture, makeFringeTexture,
  paintPoster, buildYoshi, buildCreeper, buildBook, buildPlant, buildBlinds,
  buildCandle, buildGlobeLamp, buildBookStack,
  buildXM4, buildCalculator, buildEngPad, buildPencil, buildToike, buildHuntMag,
} from './props.js';
import {
  buildHardhat, buildSkuleBottle, buildHandbook, buildEightBall, buildSwitch, buildQuestionBlock,
  buildCallingCard, buildPickaxe, buildAlbumFrame, buildSticker,
} from './keepsakes.js?v=15';
import {
  buildDuckyTKL, buildModelO, buildMonitor, buildLightBar, lightPoolTexture, buildPhoneStand,
  buildChair, buildPaste, drawPopPoster, buildShelf, buildPothos,
} from './corner.js?v=4';
import {
  paintNeuralNet, paintTraining, drawLorenz, makeWhiteRug, buildTableLamp, buildPCTower,
  buildSucculent, buildPenCup, buildCoaster, softGlowTexture, buildSteam,
} from './den.js?v=2';
import { createInspector } from './inspect.js?v=1';
import { optimizeRoomScene } from './optimize.js';
import { paintForwardpassScreen } from '../demos/forwardpass-bench.js';

// Photo of the real poster on the east wall, e.g. '../media/poster.jpg'. Empty = the painted stand-in.
const POSTER_PHOTO = '../media/poster-lowpoly.webp';

const BOOKS = [
  0x3d5a6c, 0xa7553f, 0xd4ad5a, 0x4f6b4a, 0x2f3136,
  0x8d8f94, 0xc9c1b2, 0x6b4f6e, 0x264152, 0xb7a386,
];

const TIME_PRESETS = {
  day: {
    sunColor: new THREE.Color(0xffd59c),
    sunIntensity: 3.0,
    sunPos: new THREE.Vector3(-12.5, 9.2, -2.4),
    hemiSky: new THREE.Color(0xfff1df),
    hemiGround: new THREE.Color(0x96755a),
    hemiIntensity: 1.22,
    fillColor: new THREE.Color(0xffefdc),
    fillIntensity: 0.8,
    lampIntensity: 0.9,
    bulbColor: new THREE.Color(0x45433f),
    beamOpacity: 0.135,
    beamColor: new THREE.Color(1.0, 0.86, 0.64),
    dustOpacity: 0.68,
    skyMode: 0.0, // 0 = day, 1 = golden, 2 = night
    exposure: 1.04,
    shadowOpacity: 0.14,
  },
  golden: {
    sunColor: new THREE.Color(0xffa458),
    sunIntensity: 3.55,
    sunPos: new THREE.Vector3(-14.5, 6.4, -3.2),
    hemiSky: new THREE.Color(0xffe0be),
    hemiGround: new THREE.Color(0x8e6244),
    hemiIntensity: 1.12,
    fillColor: new THREE.Color(0xffd7b0),
    fillIntensity: 0.72,
    lampIntensity: 1.4,
    bulbColor: new THREE.Color(0xffcb8a),
    beamOpacity: 0.185,
    beamColor: new THREE.Color(1.0, 0.68, 0.36),
    dustOpacity: 0.82,
    skyMode: 1.0,
    exposure: 1.02,
    shadowOpacity: 0.16,
  },
  night: {
    sunColor: new THREE.Color(0x8da9d8),
    sunIntensity: 0.42,
    sunPos: new THREE.Vector3(-11.5, 9.8, -2.2),
    hemiSky: new THREE.Color(0x526486),
    hemiGround: new THREE.Color(0x22252e),
    hemiIntensity: 0.46,
    fillColor: new THREE.Color(0x4a5b7c),
    fillIntensity: 0.34,
    lampIntensity: 4.8,
    bulbColor: new THREE.Color(0xffd296),
    beamOpacity: 0.032,
    beamColor: new THREE.Color(0.58, 0.72, 0.96),
    dustOpacity: 0.14,
    skyMode: 2.0,
    exposure: 0.96,
    shadowOpacity: 0.22,
  },
};

export const CAM_LIMITS = {
  elevMin: 0.32,
  elevMax: 1.08,
  zoomMin: 0.72,
  zoomMax: 3.6,
};

const DEG = Math.PI / 180;

export const VIEWS = {
  overview: {
    target: [-0.18, 0.90, 0.28],
    az: 38 * DEG,
    elev: 0.56,
    zoom: 1.02,
  },
  corner: {
    target: [1.1, 1.28, 1.62],
    az: -62 * DEG,
    elev: 0.4,
    zoom: 1.95,
  },
  desk: {
    target: [-0.08, 0.90, 0.22],
    az: -54 * DEG,
    elev: 0.50,
    zoom: 1.06,
  },
  bed: {
    target: [-0.30, 0.90, 0.04],
    az: 66 * DEG,
    elev: 0.52,
    zoom: 1.05,
  },
  closet: {
    target: [-0.36, 0.92, -0.62],
    az: 72 * DEG,
    elev: 0.5,
    zoom: 1.06,
  },
};

function shortestAngleTarget(current, target) {
  const twoPi = Math.PI * 2;
  const diff = ((((target - current + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;
  return current + diff;
}

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function createRoomScene(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'default',
  });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  // scanned keepsakes load after the first frame: refresh the shadows once they arrive
  const onKeepsakeTex = () => { renderer.shadowMap.needsUpdate = true; };

  const FRUST = 7.45;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);

  /* ---------------- Procedural Textures (fast, lightweight) ---------------- */
  const planksTex = canvasTex(512, 512, (ctx, w, h) => {
    const cols = 12;
    const cw = w / cols;
    for (let c = 0; c < cols; c++) {
      let py = -((c * 75) % 130);
      while (py < h) {
        const len = 125 + ((c * 39 + py * 11) % 105);
        const v = (c * 29 + py * 7) % 16;
        ctx.fillStyle = `hsl(${23 + v * 0.35}, ${25 + v * 0.35}%, ${37 - v * 0.5}%)`;
        ctx.fillRect(c * cw, py, cw, len);
        for (let k = 0; k < 6; k++) {
          ctx.strokeStyle = `rgba(40,22,10,${0.06 + (k % 3) * 0.03})`;
          ctx.beginPath();
          const xx = c * cw + 6 + (k * cw) / 6;
          ctx.moveTo(xx, py);
          ctx.bezierCurveTo(xx + 2.5, py + len * 0.35, xx - 2.5, py + len * 0.7, xx + 1, py + len);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(28,15,6,0.42)';
        ctx.fillRect(c * cw, py, cw, 2);
        py += len;
      }
      ctx.fillStyle = 'rgba(28,15,6,0.4)';
      ctx.fillRect(c * cw, 0, 2, h);
    }
  });
  planksTex.wrapS = planksTex.wrapT = THREE.RepeatWrapping;
  planksTex.repeat.set(1.15, 1.8); // 1.65 over the old 5.12 m, stretched to keep the boards the same size

  const plasterTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f2eadc';
    ctx.fillRect(0, 0, w, h);
    const id = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < id.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 5;
      id.data[i] += n;
      id.data[i + 1] += n;
      id.data[i + 2] += n;
    }
    ctx.putImageData(id, 0, 0);
  });

  const duvetTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f4f0e8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#9aaec2';
    for (let i = 0; i < w; i += 16) ctx.fillRect(i, 0, 4.5, h);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let j = 0; j < h; j += 12) ctx.fillRect(0, j, w, 1);
  });
  duvetTex.wrapS = duvetTex.wrapT = THREE.RepeatWrapping;
  duvetTex.repeat.set(2.5, 3);

  const corkTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#bc9264';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = `rgba(${92 + Math.random() * 68}, ${64 + Math.random() * 38}, 34, 0.32)`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  });

  const grassTopTex = canvasTex(64, 64, (ctx) => {
    const pal = ['#5f9540', '#6ca44a', '#538637', '#78af52'];
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        ctx.fillStyle = pal[(x * 7 + y * 13) % pal.length];
        ctx.fillRect(x * 8, y * 8, 8, 8);
      }
    }
  });
  grassTopTex.magFilter = THREE.NearestFilter;

  const grassSideTex = canvasTex(64, 64, (ctx) => {
    const dirt = ['#7b593c', '#6e4e34', '#866344', '#63462e'];
    const green = ['#5f9540', '#6ca44a', '#538637'];
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const edge = y < 2 || (y === 2 && (x * 5 + 3) % 3 === 0);
        ctx.fillStyle = edge ? green[(x + y) % green.length] : dirt[(x * 11 + y * 7) % dirt.length];
        ctx.fillRect(x * 8, y * 8, 8, 8);
      }
    }
  });
  grassSideTex.magFilter = THREE.NearestFilter;

  // Soft maquette floor contact shadow (pure radial falloff — NO grass, NO path!)
  const shadowTex = canvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.08, w / 2, h / 2, w * 0.5);
    g.addColorStop(0, 'rgba(34, 24, 14, 0.85)');
    g.addColorStop(0.55, 'rgba(34, 24, 14, 0.35)');
    g.addColorStop(1, 'rgba(34, 24, 14, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, false);

  // The main monitor: live acacia Hardcore agent replay, or the project you're pointing at
  const SCREEN = document.createElement('canvas');
  SCREEN.width = 320;
  SCREEN.height = 180;
  const sx = SCREEN.getContext('2d');
  const screenTex = new THREE.CanvasTexture(SCREEN);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.magFilter = THREE.NearestFilter;
  screenTex.minFilter = THREE.LinearFilter;
  let screenProject = null;
  // the main monitor plays real Acacia footage
  const reel = document.createElement('video');
  Object.assign(reel, { muted: true, loop: true, playsInline: true, preload: 'auto', src: './media/acacia-reel.mp4' });
  const reelStill = new Image();
  reelStill.onload = () => drawScreen();
  reelStill.src = './writing/media/hero.jpg';

  function drawScreen(t = 0) {
    const ctx = sx;
    const w = SCREEN.width;
    const h = SCREEN.height;
    if (screenProject) {
      ctx.fillStyle = '#0c0d10';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#58c4dd';
      ctx.font = '500 12px "Geist Mono", "JetBrains Mono", monospace';
      ctx.fillText(`> open ${screenProject.id}`, 18, 46);
      ctx.fillStyle = '#ece9e2';
      ctx.font = '600 32px "Geist", system-ui, sans-serif';
      ctx.fillText(screenProject.title, 18, 92);
      ctx.fillStyle = '#8a8f98';
      ctx.font = '400 12px "Geist Mono", "JetBrains Mono", monospace';
      ctx.fillText(screenProject.kind, 18, 118);
      ctx.fillStyle = '#f4d345';
      ctx.fillRect(18, 132, 28, 3);
    } else {
      if (!reducedMotion && reel.paused) reel.play().catch(() => {});
      const shot = reel.readyState >= 2 ? reel : reelStill;
      if (shot === reel || reelStill.complete) ctx.drawImage(shot, 0, 0, w, h);
    }
    screenTex.needsUpdate = true;
  }

  // Real 370-day GitHub commits wall strip
  const calTex = canvasTex(860, 340, (ctx, w, h) => {
    ctx.fillStyle = '#fbf7ef';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#191816';
    ctx.font = '600 40px "Geist", system-ui, sans-serif';
    ctx.fillText('GitHub commits', 38, 68);
    const total = GH.reduce((a, b) => a + b, 0);
    ctx.fillStyle = '#716b62';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${total.toLocaleString()} / yr`, w - 38, 66);
    ctx.textAlign = 'left';

    const start = new Date(GH_START + 'T00:00:00');
    const off = start.getDay();
    const cs = 14.5;
    GH.forEach((v, i) => {
      const k = i + off;
      const col = Math.floor(k / 7);
      const row = k % 7;
      const a = v ? Math.min(1, 0.24 + Math.log(1 + v) / Math.log(160)) : 0;
      ctx.fillStyle = v ? `rgba(184, 57, 44, ${a.toFixed(2)})` : '#ebe4d6';
      ctx.fillRect(38 + col * cs, 114 + row * cs, cs - 2.6, cs - 2.6);
    });

    ctx.fillStyle = '#8b8479';
    ctx.font = '400 18px "JetBrains Mono", monospace';
    ['Dec', 'Mar', 'Jun', 'Sep', 'Dec'].forEach((m, i) => {
      ctx.fillText(m, 38 + i * 13 * cs, 260);
    });
  });


  /* ---------------- Materials ---------------- */
  const M = (color, opts = {}) => new THREE.MeshStandardMaterial({
    color,
    roughness: 0.82,
    metalness: 0.0,
    ...opts,
  });

  const mat = {
    floor: M(0xffffff, { map: planksTex, roughness: 0.56 }),
    slabEdge: M(0x7e5f45, { roughness: 0.78 }),
    wall: M(0xffffff, { map: plasterTex, roughness: 0.94 }),
    wallCut: M(0xe6dccb, { roughness: 0.92 }),
    trim: M(0xf8f3ea, { roughness: 0.72 }),
    closet: M(0xf2ebe0, { roughness: 0.76 }),
    brass: M(0xc59f5c, { roughness: 0.35, metalness: 0.65 }),
    oak: M(0xd6be99, { roughness: 0.6 }),
    walnut: M(0x6d4b34, { roughness: 0.56 }),
    steel: M(0x282b30, { roughness: 0.44, metalness: 0.35 }),
    dark: M(0x1d2026, { roughness: 0.38 }),
    cream: M(0xf2ece1, { roughness: 0.78 }),
    rug: M(0xd4c5ae, { roughness: 1.0 }),
    rugRing: M(0xbca98e, { roughness: 0.95 }),
    duvet: M(0xffffff, { map: duvetTex, roughness: 0.9 }),
    throwBlanket: M(0xc59e78, { roughness: 0.92 }),
    pillow: M(0xfbf7f0, { roughness: 0.88 }),
    cork: M(0xffffff, { map: corkTex, roughness: 0.98 }),
    coffee: M(0x2d1a11, { roughness: 0.2 }),
    glass: new THREE.MeshStandardMaterial({
      color: 0x161a22,
      transparent: true,
      opacity: 0.44,
      roughness: 0.1,
      metalness: 0.25,
    }),
    winGlass: new THREE.MeshStandardMaterial({
      color: 0xdff0ff,
      transparent: true,
      opacity: 0.16,
      roughness: 0.06,
      metalness: 0.12,
      depthWrite: false,
    }),
    ghost: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
    hitProxy: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  };

  function box(w, h, d, m, x, y, z, parent = scene, r = 0.016, cast = true) {
    const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
    const g = rr > 0.002 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function cyl(rt, rb, h, m, x, y, z, parent = scene, seg = 24, cast = true) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  const group = (name, parent = scene) => {
    const g = new THREE.Group();
    g.name = name;
    parent.add(g);
    return g;
  };

  /* ---------------- 16' × 9'7" Architectural Shell with 360° Dynamic Wall Auto-Cutaway ----------------
     North = -Z (-2.44), South = +Z (+2.89)  [length 5.33m: the south end was pushed out 0.45 m for the tech corner]
     West  = -X (-1.46), East  = +X (+1.46)  [width  2.92m]
     Protruding West Bay: x = -2.25..-1.46, z = -1.25..+1.10
  ---------------------------------------------------------------------------------------------------- */
  const WH = 2.74;
  const WT = 0.14;
  const CURB = 0.22;
  const UPPER_H = WH - CURB;
  const BAY = { xOut: -2.25, xIn: -1.46, z0: -1.25, z1: 1.10, y0: 0.58, y1: 2.38 };
  const BAY_TOP = BAY.y1 + 0.08; // the bay is lower than the room: its walls stop just above the windows
  const EXT = 0.45; // how much longer the room is than it was: the south end moved out for a roomier tech corner
  const SZ = 2.44 + EXT; // the south wall's inner face

  /* The SW corner of the room is a diagonal wall, from the west wall (z = 1.72) to the south wall
     (x = -0.52): the floor plan is a pentagon. These describe its inner face. */
  const CH = { ax: -1.46, az: 1.72 + EXT, bx: -0.52, bz: SZ };
  const CH_T = new THREE.Vector2(CH.bx - CH.ax, CH.bz - CH.az).normalize(); // along the face, toward the south wall
  const CH_N = new THREE.Vector2(CH_T.y, -CH_T.x); // the face's normal, into the room
  const CH_MID = new THREE.Vector2((CH.ax + CH.bx) / 2, (CH.az + CH.bz) / 2);
  const CH_LEN = Math.hypot(CH.bx - CH.ax, CH.bz - CH.az);
  const CH_ROT = Math.atan2(CH_N.x, CH_N.y); // rotation.y that turns local +z to the face normal
  // Where the diagonal wall's center line meets the west (x = -1.53) and south (z = 2.51) wall center lines
  const CH_OFF = WT / 2;
  const chLine = (off) => {
    const px = CH.ax - CH_N.x * off;
    const pz = CH.az - CH_N.y * off;
    const tw = (-1.53 - px) / CH_T.x;
    const ts = (SZ + 0.07 - pz) / CH_T.y;
    return { w: [px + CH_T.x * tw, pz + CH_T.y * tw], s: [px + CH_T.x * ts, pz + CH_T.y * ts] };
  };
  const CH_C = chLine(CH_OFF);
  const CH_WALL = {
    x: (CH_C.w[0] + CH_C.s[0]) / 2,
    z: (CH_C.w[1] + CH_C.s[1]) / 2,
    len: Math.hypot(CH_C.s[0] - CH_C.w[0], CH_C.s[1] - CH_C.w[1]) + WT,
  };

  // Floating maquette soft shadow underneath (upper floor — NO lawn, NO path!)
  const shadowPlaneMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 7.2 + EXT), shadowPlaneMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(-0.28, -0.34, 0.04 + EXT / 2);
  scene.add(shadowPlane);

  // Main floor slab + protruding bay floor slab
  // Pentagon floor slab (the SW corner is cut on the diagonal), UVs laid out like a 3.16 x 5.12 box top
  function slab(pad, y0, h, m) {
    const X = 1.58 + pad;
    const ZN = 2.56 + pad;
    const ZS = 2.56 + EXT + pad;
    const o = chLine(WT + pad);
    const sh = new THREE.Shape();
    [[-X, -ZN], [X, -ZN], [X, ZS], [o.s[0], ZS], [-X, o.w[1]]].forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    const pa = g.attributes.position;
    const uv = new Float32Array(pa.count * 2);
    for (let i = 0; i < pa.count; i++) {
      uv[i * 2] = (pa.getX(i) + 1.58) / 3.16;
      uv[i * 2 + 1] = 1 - (pa.getZ(i) + 2.56) / (5.12 + EXT);
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, m);
    mesh.position.y = y0;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }
  slab(0, -0.24, 0.24, mat.floor);
  box(0.84, 0.24, 2.48, mat.floor, -1.86, -0.12, -0.075, scene, 0.025);
  slab(0.01, -0.245, 0.04, mat.slabEdge);
  box(0.85, 0.04, 2.50, mat.slabEdge, -1.86, -0.225, -0.075, scene, 0.01);

  // Permanent low architectural section curbs (height = 0.22m) around ALL 4 sides + bay
  // Always remain crisp when any wall cuts away!
  box(3.20, CURB, WT, mat.wallCut, 0.0, CURB / 2, -2.51, scene, 0.008, false); // North curb
  box(1.60 - CH_C.s[0] + 0.07, CURB, WT, mat.wallCut, (1.60 + CH_C.s[0] - 0.07) / 2, CURB / 2, SZ + 0.07, scene, 0.008, false);  // South curb
  box(WT, CURB, 4.90 + EXT, mat.wallCut, 1.53, CURB / 2, EXT / 2, scene, 0.008, false);  // East curb
  box(WT, CURB, 1.24, mat.wallCut, -1.53, CURB / 2, -1.87, scene, 0.008, false); // West-N curb
  box(WT, CURB, CH_C.w[1] - 1.04 + 0.07, mat.wallCut, -1.53, CURB / 2, (CH_C.w[1] + 1.04 + 0.07) / 2, scene, 0.008, false);  // West-S curb
  box(CH_WALL.len, CURB, WT, mat.wallCut, CH_WALL.x, CURB / 2, CH_WALL.z, scene, 0.008, false).rotation.y = CH_ROT; // diagonal curb
  // Bay lower curb (y = 0..0.22)
  box(0.12, CURB, 2.48, mat.wallCut, BAY.xOut, CURB / 2, -0.075, scene, 0.008, false);
  box(0.82, CURB, 0.12, mat.wallCut, -1.86, CURB / 2, BAY.z0, scene, 0.008, false);
  box(0.82, CURB, 0.12, mat.wallCut, -1.86, CURB / 2, BAY.z1, scene, 0.008, false);

  // Permanent interior baseboards (below CURB height so they look clean in both standing & cutaway states)
  box(2.94, 0.11, 0.03, mat.trim, 0, 0.055, -2.43, scene, 0.005, false);
  box(1.97, 0.11, 0.03, mat.trim, 0.465, 0.055, SZ - 0.01, scene, 0.005, false);
  box(0.03, 0.11, 4.86 + EXT, mat.trim, 1.45, 0.055, EXT / 2, scene, 0.005, false);
  box(0.03, 0.11, 1.22, mat.trim, -1.45, 0.055, -1.84, scene, 0.005, false);
  box(0.03, 0.11, 0.62, mat.trim, -1.45, 0.055, 1.41, scene, 0.005, false);

  // Static invisible shadow-caster shell (identical trick to ceiling lid) so dappled bay-window
  // sunlight stays 100% authentic & zero-cost even when dynamic walls cut away during 360° orbit!
  const shadowShell = group('shadowShell');
  const addShadowPanel = (w, h, d, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat.ghost);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = false;
    shadowShell.add(m);
  };
  addShadowPanel(4.2, 0.08, 5.4 + EXT, -0.35, WH + 0.05, EXT / 2);          // Ceiling shadow lid
  addShadowPanel(3.20, WH, WT, 0.0, WH / 2, -2.51);             // North wall shadow
  addShadowPanel(WT, WH, 1.26, -1.53, WH / 2, -1.88);           // West-N wall shadow
  addShadowPanel(WT, WH, CH_C.w[1] - 1.04, -1.53, WH / 2, (CH_C.w[1] + 1.04) / 2); // West-S wall shadow
  addShadowPanel(WT, WH - BAY.y1, 2.35, -1.53, (WH + BAY.y1) / 2, -0.0725);        // wall above the bay opening
  addShadowPanel(0.92, 0.05, 2.48, -1.86, BAY_TOP, -0.075);                         // bay ceiling
  {
    const m = new THREE.Mesh(new THREE.BoxGeometry(CH_WALL.len, WH, WT), mat.ghost);
    m.position.set(CH_WALL.x, WH / 2, CH_WALL.z);
    m.rotation.y = CH_ROT;
    m.castShadow = true;
    shadowShell.add(m);
  }
  addShadowPanel(0.12, BAY.y0, 2.48, BAY.xOut, BAY.y0 / 2, -0.075); // Bay lower knee shadow
  addShadowPanel(0.13, BAY_TOP, 0.13, BAY.xOut, BAY_TOP / 2, BAY.z0); // Bay corner post N
  addShadowPanel(0.13, BAY_TOP, 0.13, BAY.xOut, BAY_TOP / 2, BAY.z1); // Bay corner post S

  /* ---------------- Dynamic Upper Wall Groups (each pivoted at y = CURB!) ---------------- */
  const wallNorth = group('wallNorth');
  wallNorth.position.y = CURB;
  box(3.196, UPPER_H, WT - 0.002, mat.wall, 0.0, UPPER_H / 2, -2.51, wallNorth, 0.01, false);

  const wallEast = group('wallEast');
  wallEast.position.y = CURB;
  box(WT - 0.004, UPPER_H, 5.14 + EXT, mat.wall, 1.53, UPPER_H / 2, EXT / 2, wallEast, 0.01, false);

  /* ---------------- East wall poster (north of the dresser) ----------------
     A painted stand-in. To show a photo of the real poster, set POSTER_PHOTO (top of file). */
  const poster = group('poster', wallEast);
  {
    const PW = 0.68;
    const PH = 1.02;
    const pz = -1.62;
    const py = 1.62 - CURB;
    box(0.02, PH + 0.04, PW + 0.04, M(0x16161a, { roughness: 0.5 }), 1.452, py, pz, poster, 0.004);
    const pc = document.createElement('canvas');
    pc.width = 512;
    pc.height = 768;
    paintPoster(pc.getContext('2d'), pc.width, pc.height);
    const ptex = new THREE.CanvasTexture(pc);
    ptex.colorSpace = THREE.SRGBColorSpace;
    ptex.anisotropy = 8;
    const pmat = M(0xffffff, { map: ptex, roughness: 0.42 });
    const art = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), pmat);
    art.rotation.y = -Math.PI / 2;
    art.position.set(1.44, py, pz);
    art.receiveShadow = true;
    poster.add(art);
    if (POSTER_PHOTO) {
      new THREE.TextureLoader().load(POSTER_PHOTO, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        pmat.map = t;
        pmat.needsUpdate = true;
        renderer.shadowMap.needsUpdate = true;
      });
    }
  }

  const wallSouth = group('wallSouth');
  wallSouth.position.y = CURB;
  // South wall: a tall window centred on the wall between the diagonal and the east wall, blinds half up
  const SWIN = { x0: CH.bx + (1.46 - CH.bx) / 2 - 0.56, x1: CH.bx + (1.46 - CH.bx) / 2 + 0.56, y0: 1.36, y1: 2.34 };
  {
    const sWinY0 = SWIN.y0 - CURB;
    const sWinY1 = SWIN.y1 - CURB;
    const sWinH = sWinY1 - sWinY0;
    const sWinCY = (sWinY0 + sWinY1) / 2;
    const cx = (SWIN.x0 + SWIN.x1) / 2;
    const ww = SWIN.x1 - SWIN.x0;
    // left & right full-height pieces
    const lx0 = CH_C.s[0] - 0.04;
    box(SWIN.x0 - lx0, UPPER_H, WT - 0.002, mat.wall, (lx0 + SWIN.x0) / 2, UPPER_H / 2, SZ + 0.07, wallSouth, 0.005, false);
    box(1.60 - SWIN.x1, UPPER_H, WT - 0.002, mat.wall, (SWIN.x1 + 1.60) / 2, UPPER_H / 2, SZ + 0.07, wallSouth, 0.005, false);
    // below & above
    box(ww, sWinY0, WT - 0.002, mat.wall, cx, sWinY0 / 2, SZ + 0.07, wallSouth, 0.004, false);
    box(ww, UPPER_H - sWinY1, WT - 0.002, mat.wall, cx, sWinY1 + (UPPER_H - sWinY1) / 2, SZ + 0.07, wallSouth, 0.004, false);
    // casing, a deep sill, two mullions and a transom
    box(ww + 0.1, 0.045, 0.2, mat.trim, cx, sWinY0 + 0.012, SZ + 0.03, wallSouth, 0.008, false);
    box(ww + 0.08, 0.05, 0.05, mat.trim, cx, sWinY1 + 0.01, SZ, wallSouth, 0.006, false);
    [-1, 1].forEach((sd) => box(0.05, sWinH + 0.04, 0.05, mat.trim, cx + sd * (ww / 2 + 0.01), sWinCY, SZ, wallSouth, 0.006, false));
    [-1, 1].forEach((sd) => box(0.034, sWinH, 0.04, mat.trim, cx + sd * ww / 6, sWinCY, SZ + 0.07, wallSouth, 0.005, false));
    box(ww, 0.03, 0.04, mat.trim, cx, sWinY1 - 0.3, SZ + 0.07, wallSouth, 0.005, false);
    const sGlass = new THREE.Mesh(new THREE.BoxGeometry(ww - 0.02, sWinH - 0.02, 0.012), mat.winGlass);
    sGlass.position.set(cx, sWinCY, SZ + 0.07);
    wallSouth.add(sGlass);
    const blinds = buildBlinds(ww + 0.02, sWinH * 0.34);
    blinds.rotation.y = Math.PI;
    blinds.position.set(cx, sWinY1 - 0.02, SZ - 0.015);
    wallSouth.add(blinds);
    wallSouth.userData.sWin = { cx, cy: sWinCY, w: ww, h: sWinH };
  }

  /* ---------------- SW corner: solid wall in a triangle (a chamfered corner) ----------------
     The room's SW corner is cut on the diagonal from the west wall (z = 1.72) to the south wall
     (x = -0.52). Low part is a permanent curb like the other walls; the rest cuts away on its own. */
  const wallSW = group('wallSW');
  wallSW.position.y = CURB;
  box(CH_WALL.len, UPPER_H, WT - 0.002, mat.wall, CH_WALL.x, UPPER_H / 2, CH_WALL.z, wallSW, 0.01, false).rotation.y = CH_ROT;
  {
    const bb = box(CH_LEN, 0.11, 0.03, mat.trim, CH_MID.x + CH_N.x * 0.015, 0.055, CH_MID.y + CH_N.y * 0.015, scene, 0.005, false);
    bb.rotation.y = CH_ROT;
  }

  // West Upper Wall + Bay Window Structure (pivoted at y = CURB)
  const wallWest = group('wallWest');
  wallWest.position.y = CURB;
  // West wall north & south segments above curb
  box(WT - 0.004, UPPER_H, 1.33, mat.wall, -1.53, UPPER_H / 2, -1.91, wallWest, 0.01, false);
  box(WT - 0.004, UPPER_H, CH_C.w[1] - 1.04 + 0.04, mat.wall, -1.53, UPPER_H / 2, (CH_C.w[1] + 1.04 + 0.04) / 2, wallWest, 0.01, false);
  // Bay upper knee wall (y = CURB..BAY.y0)
  const bayKneeH = BAY.y0 - CURB;
  box(0.12, bayKneeH, 2.48, mat.wall, BAY.xOut, bayKneeH / 2, -0.075, wallWest, 0.008, false);
  box(0.82, bayKneeH, 0.12, mat.wall, -1.86, bayKneeH / 2, BAY.z0, wallWest, 0.008, false);
  box(0.82, bayKneeH, 0.12, mat.wall, -1.86, bayKneeH / 2, BAY.z1, wallWest, 0.008, false);
  // Bay: the main wall continues above the opening; the bay itself stops at a slim header over its windows
  box(WT - 0.004, UPPER_H - (BAY.y1 - CURB), 2.35, mat.wall, -1.53, (UPPER_H + BAY.y1 - CURB) / 2, -0.0725, wallWest, 0.006, false);
  box(0.12, BAY_TOP - BAY.y1, 2.48, mat.wall, BAY.xOut, (BAY.y1 + BAY_TOP) / 2 - CURB, -0.075, wallWest, 0.006, false);
  box(0.82, BAY_TOP - BAY.y1, 0.12, mat.wall, -1.86, (BAY.y1 + BAY_TOP) / 2 - CURB, BAY.z0, wallWest, 0.006, false);
  box(0.82, BAY_TOP - BAY.y1, 0.12, mat.wall, -1.86, (BAY.y1 + BAY_TOP) / 2 - CURB, BAY.z1, wallWest, 0.006, false);
  box(0.13, BAY_TOP - CURB, 0.13, mat.wall, BAY.xOut, (BAY_TOP - CURB) / 2, BAY.z0, wallWest, 0.01, false);
  box(0.13, BAY_TOP - CURB, 0.13, mat.wall, BAY.xOut, (BAY_TOP - CURB) / 2, BAY.z1, wallWest, 0.01, false);

  /* ---------------- West Bay Window + Upper-Floor Sky + Treetop Leaves ---------------- */
  const win = group('window', wallWest);
  {
    const winH = BAY.y1 - BAY.y0;
    const winCY = (BAY.y0 + BAY.y1) / 2 - CURB;
    const bayLen = BAY.z1 - BAY.z0;
    const bayCZ = (BAY.z0 + BAY.z1) / 2;

    // Window sills & top headers
    box(0.22, 0.05, bayLen + 0.04, mat.trim, BAY.xOut + 0.05, BAY.y0 - CURB + 0.01, bayCZ, win, 0.01, false);
    box(0.14, 0.05, bayLen, mat.trim, BAY.xOut + 0.02, BAY.y1 - CURB - 0.01, bayCZ, win, 0.01, false);
    box(0.76, 0.05, 0.18, mat.trim, -1.86, BAY.y0 - CURB + 0.01, BAY.z0 + 0.04, win, 0.01, false);
    box(0.76, 0.05, 0.18, mat.trim, -1.86, BAY.y0 - CURB + 0.01, BAY.z1 - 0.04, win, 0.01, false);

    // 3-pane vertical mullions + mid horizontal muntin
    [-0.46, 0.31].forEach((mz) => {
      box(0.055, winH, 0.05, mat.trim, BAY.xOut + 0.02, winCY, mz, win, 0.008, true);
    });
    box(0.04, 0.04, bayLen - 0.12, mat.trim, BAY.xOut + 0.02, winCY + 0.18, bayCZ, win, 0.006, true);
    // Side flank mullions
    box(0.04, winH, 0.04, mat.trim, -1.86, winCY, BAY.z0 + 0.02, win, 0.006, false);
    box(0.04, winH, 0.04, mat.trim, -1.86, winCY, BAY.z1 - 0.02, win, 0.006, false);
    box(0.68, 0.035, 0.035, mat.trim, -1.86, winCY + 0.18, BAY.z0 + 0.02, win, 0.006, false);
    box(0.68, 0.035, 0.035, mat.trim, -1.86, winCY + 0.18, BAY.z1 - 0.02, win, 0.006, false);

    // Subtle glass planes
    const westGlass = new THREE.Mesh(new THREE.PlaneGeometry(bayLen - 0.14, winH - 0.06), mat.winGlass);
    westGlass.rotation.y = Math.PI / 2;
    westGlass.position.set(BAY.xOut + 0.01, winCY, bayCZ);
    win.add(westGlass);

    const northGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.66, winH - 0.06), mat.winGlass);
    northGlass.position.set(-1.86, winCY, BAY.z0 + 0.01);
    win.add(northGlass);

    const southGlassBay = new THREE.Mesh(new THREE.PlaneGeometry(0.66, winH - 0.06), mat.winGlass);
    southGlassBay.rotation.y = Math.PI;
    southGlassBay.position.set(-1.86, winCY, BAY.z1 - 0.01);
    win.add(southGlassBay);
  }

  // Luminous Upper-Floor Sky Gradient visible directly through the West bay panes
  const skyUniforms = { uMode: { value: 0.0 } };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uMode;
      varying vec2 vUv;
      void main() {
        vec3 dayCol = mix(vec3(1.0, 0.90, 0.74), vec3(0.60, 0.78, 0.94), smoothstep(0.08, 0.95, vUv.y));
        vec3 goldCol = mix(vec3(1.0, 0.67, 0.42), vec3(0.55, 0.60, 0.78), smoothstep(0.05, 0.95, vUv.y));
        vec3 nightCol = mix(vec3(0.11, 0.14, 0.24), vec3(0.03, 0.04, 0.09), vUv.y);

        vec3 col = mix(dayCol, goldCol, clamp(uMode, 0.0, 1.0));
        col = mix(col, nightCol, clamp(uMode - 1.0, 0.0, 1.0));

        float nightAmt = clamp(uMode - 1.0, 0.0, 1.0);
        float star = step(0.9965, fract(sin(dot(floor(vUv * 120.0), vec2(12.9898, 78.233))) * 43758.5453));
        col += vec3(0.95, 0.94, 0.88) * star * nightAmt * 0.85;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.28, 1.80), skyMat);
  skyPlane.rotation.y = Math.PI / 2;
  skyPlane.position.set(BAY.xOut - 0.10, (BAY.y0 + BAY.y1) / 2 - CURB, (BAY.z0 + BAY.z1) / 2);
  win.add(skyPlane);

  const northSkyPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.80), skyMat);
  northSkyPlane.position.set(-1.86, (BAY.y0 + BAY.y1) / 2 - CURB, BAY.z0 - 0.09);
  win.add(northSkyPlane);

  const southSkyPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.80), skyMat);
  southSkyPlane.rotation.y = Math.PI;
  southSkyPlane.position.set(-1.86, (BAY.y0 + BAY.y1) / 2 - CURB, BAY.z1 + 0.09);
  win.add(southSkyPlane);

  /* ---------------- Fairy lights along the bay's header: a warm string, swagged between hooks ---------------- */
  const fairyMat = new THREE.MeshBasicMaterial({ color: 0xf2e6cf, toneMapped: false });
  {
    const hooks = [
      [BAY.xOut + 0.07, BAY.z0 + 0.06], [BAY.xOut + 0.07, -0.46], [BAY.xOut + 0.07, 0.31], [BAY.xOut + 0.07, BAY.z1 - 0.06],
    ];
    const yTop = BAY.y1 - CURB - 0.035;
    const pts = [];
    for (let h = 0; h < hooks.length - 1; h++) {
      const [x, za] = hooks[h];
      const zb = hooks[h + 1][1];
      for (let i = 0; i < 24; i++) {
        const u = i / 24;
        pts.push(new THREE.Vector3(x, yTop - Math.sin(u * Math.PI) * 0.075, za + (zb - za) * u));
      }
    }
    pts.push(new THREE.Vector3(hooks[3][0], yTop, hooks[3][1]));
    const curve = new THREE.CatmullRomCurve3(pts);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.0018, 4, false), M(0x3b3a36, { roughness: 0.6 }));
    wire.userData.noPick = true;
    wire.castShadow = false;
    win.add(wire);
    const N = 46;
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0085, 8, 6), fairyMat, N);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < N; i++) {
      const p = curve.getPointAt((i + 0.5) / N);
      m4.makeTranslation(p.x + 0.004, p.y - 0.009, p.z);
      bulbs.setMatrixAt(i, m4);
    }
    bulbs.userData.noPick = true;
    bulbs.castShadow = false;
    win.add(bulbs);
  }

  // (No trees outside: just sky through the bay.)
  const foliage = { group: new THREE.Group(), update() {} };

  /* ---------------- The bed fills the bay, sill side to sill side: pillow-top, pinstripe, lots of pillows ----------------
     The bay's inner faces: x -2.19 (window wall), z -1.19 (north side) .. +1.04 (south side). */
  const BED = { x0: -2.18, x1: -0.74, z0: -1.18, z1: 1.03 };
  const MAT_TOP = 0.405;
  const bed = group('bed');
  const linenBump = makeLinenBump();
  const sheetMat = M(0xf6f4ef, { roughness: 0.95, bumpMap: linenBump, bumpScale: 0.6 });
  const duvetTx = makeDuvetTextures({ base: '#f6f5f2', pin: '#aeb3ba' });
  duvetTx.map.repeat.set(3, 3);
  duvetTx.bump.repeat.set(3, 3);
  const duvetMat = M(0xffffff, { map: duvetTx.map, bumpMap: duvetTx.bump, bumpScale: 0.6, roughness: 0.97, side: THREE.DoubleSide });
  const pinTx = makeDuvetTextures({ base: '#f6f5f2', pin: '#aeb3ba' });
  pinTx.map.repeat.set(2, 2);
  pinTx.bump.repeat.set(2, 2);
  const pillowMat = M(0xffffff, { map: pinTx.map, roughness: 0.96, bumpMap: linenBump, bumpScale: 0.9 });
  const pillowWhite = M(0xf7f5f0, { roughness: 0.96, bumpMap: linenBump, bumpScale: 0.9 });
  const knitMat = M(0xffffff, { map: makeKnitTextures('#cfccc6'), roughness: 1, side: THREE.DoubleSide });
  // a big, lofty duvet: deep folds, a thick rounded edge, hanging to the floor on the room side
  const duvet = makeDuvet({ x0: BED.x0 + 0.02, x1: BED.x1, z0: -0.5, z1: BED.z1 - 0.07, top: MAT_TOP, drapeE: 0.44, drapeS: 0.05, seed: 4, floor: 0.02, R: 0.085, rollR: 0.058, loft: 1.55, lift: 0.05 });
  {
    const bcx = (BED.x0 + BED.x1) / 2;
    const bcz = (BED.z0 + BED.z1) / 2;
    const bw = BED.x1 - BED.x0;
    const bl = BED.z1 - BED.z0;
    box(bw - 0.08, 0.12, bl - 0.08, mat.oak, bcx, 0.072, bcz, bed, 0.012);
    box(bw, 0.2, bl, sheetMat, bcx, 0.132 + 0.1, bcz, bed, 0.05);
    // pillow-top topper, puffy edges
    box(bw - 0.01, 0.075, bl - 0.01, sheetMat, bcx, 0.332 + 0.0375, bcz, bed, 0.035);
    const dm = new THREE.Mesh(duvet.geometry, duvetMat);
    dm.castShadow = true;
    dm.receiveShadow = true;
    bed.add(dm);
    const roll = new THREE.Mesh(duvet.roll, duvetMat);
    roll.castShadow = true;
    roll.receiveShadow = true;
    bed.add(roll);
    // chunky grey knit throw, slumped over the foot and off the side
    const throwG = makeDuvet({ x0: -2.1, x1: -0.86, z0: 0.42, z1: 0.86, top: MAT_TOP, drapeE: 0.22, drapeS: 0.0, seed: 12, onTop: duvet.heightAt, rollR: 0.03, R: 0.05 });
    const th = new THREE.Mesh(throwG.geometry, knitMat);
    th.castShadow = true;
    th.receiveShadow = true;
    bed.add(th);
    const thRoll = new THREE.Mesh(throwG.roll, knitMat);
    thRoll.castShadow = true;
    bed.add(thRoll);
    const pillow = (geo, m, x, y, z, rx, ry, rz = 0) => {
      const pm = new THREE.Mesh(geo, m);
      pm.position.set(x, y, z);
      pm.rotation.set(rx, ry, rz);
      pm.castShadow = true;
      pm.receiveShadow = true;
      bed.add(pm);
      return pm;
    };
    // back row: two big square euro pillows propped against the north side of the bay
    pillow(makePillowGeometry(0.29, 0.1, 0.25, 31), pillowWhite, -1.82, MAT_TOP + 0.17, -1.02, 0.92, 0.04, 0.03);
    pillow(makePillowGeometry(0.29, 0.1, 0.25, 32), pillowWhite, -1.14, MAT_TOP + 0.17, -1.02, 0.88, -0.05, -0.04);
    // middle row: two pinstripe sleeping pillows, leaning
    pillow(makePillowGeometry(0.32, 0.085, 0.2, 2), pillowMat, -1.8, MAT_TOP + 0.13, -0.84, 0.62, 0.06, 0.02);
    pillow(makePillowGeometry(0.32, 0.085, 0.2, 9), pillowMat, -1.13, MAT_TOP + 0.13, -0.84, 0.6, -0.08, -0.02);
    // front: two flat pillows and a rust lumbar
    pillow(makePillowGeometry(0.3, 0.075, 0.19, 17), pillowMat, -1.83, MAT_TOP + 0.075, -0.62, 0.08, 0.1, 0.02);
    pillow(makePillowGeometry(0.3, 0.075, 0.19, 18), pillowMat, -1.12, MAT_TOP + 0.075, -0.64, 0.06, -0.12, -0.02);
    pillow(makePillowGeometry(0.17, 0.045, 0.12, 13), M(0xa4593a, { roughness: 1, bumpMap: linenBump, bumpScale: 0.8 }), -1.46, MAT_TOP + 0.15, -0.6, 0.7, 0.16, 0.05);
  }
  // things on the bed: the study pile (engineering pad, pencil, fx-991CW) and the XM4s
  const restY = (x, z, r = 0.1) => Math.max(...[[0, 0], [r, r], [-r, r], [r, -r], [-r, -r]].map(([dx, dz]) => duvet.heightAt(x + dx, z + dz))) - 0.012;
  const headphones = group('headphones', bed);
  {
    const hp = buildXM4();
    hp.position.set(-1.66, restY(-1.66, -0.3, 0.08) + 0.004, -0.3);
    hp.rotation.y = 0.5;
    headphones.add(hp);
  }
  /* ---------------- Two floating shelves over the dresser (east wall): books, the Nintendo things, a jar of lights ----------------
     Things sit in tight groups, touching and leaning, the way they end up on a real shelf. Every keepsake is its own group. */
  const SH = { x: 1.46, z0: -0.96, z1: 0.06, lowY: 1.32, highY: 1.7, d: 0.22 };
  const shelves = group('shelves', wallEast);
  {
    const oak = M(0xcfb48c, { roughness: 0.58 });
    [SH.lowY, SH.highY].forEach((y) => {
      const sh = buildShelf(SH.z1 - SH.z0, SH.d, oak);
      sh.position.set(SH.x, y - CURB, (SH.z0 + SH.z1) / 2);
      shelves.add(sh);
    });
  }
  // warm LED strips under the front edge of each shelf: they come on with the lamps
  const shelfLedMat = new THREE.MeshBasicMaterial({ color: 0x3a3630, toneMapped: false });
  [SH.lowY, SH.highY].forEach((y) => {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, SH.z1 - SH.z0 - 0.06), shelfLedMat);
    led.position.set(SH.x - SH.d + 0.012, y - CURB - 0.036, (SH.z0 + SH.z1) / 2);
    led.userData.noPick = true;
    shelves.add(led);
  });
  // place a keepsake on a shelf: z along the shelf, x out from the wall, facing the room (-x)
  const onShelf = (name, obj, y, z, x = 1.35, ry = 0) => {
    const g = group(name, wallEast);
    g.position.set(x, y - CURB, z);
    g.rotation.y = -Math.PI / 2 + ry;
    g.add(obj);
    return g;
  };
  // high shelf: a run of books from the left end, the last one leaning; the ? block on two lying flat; the pothos
  {
    let bz = SH.z0 + 0.03;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const bw = 0.03 + ((i * 19) % 4) * 0.007;
      const bh = 0.2 + ((i * 29) % 5) * 0.02;
      const bd = 0.17 - ((i * 13) % 3) * 0.012;
      const last = i === n - 1;
      const bk = box(bd, bh, bw, M(BOOKS[i % BOOKS.length], { roughness: 0.72 }), SH.x - 0.02 - bd / 2, SH.highY - CURB + bh / 2, bz + bw / 2, shelves, 0.005);
      if (last) {
        bk.rotation.x = 0.24;
        bk.position.z += 0.03;
        bk.position.y -= 0.004;
      }
      bz += bw + 0.002;
    }
    const flat = buildBookStack([0x2f3136, 0xc9c1b2]);
    flat.position.set(SH.x - 0.11, SH.highY - CURB, -0.4);
    flat.rotation.y = Math.PI / 2 + 0.05;
    shelves.add(flat);
  }
  const qblock = onShelf('qblock', buildQuestionBlock(0.12), SH.highY + 0.052, -0.4, 1.35, 0.1);
  {
    const pothos = buildPothos(11);
    onShelf('pothos', pothos, SH.highY, -0.08, 1.38);
  }
  // low shelf: the Switch on its kickstand, the 8 ball on a ring in front of it
  const nswitch = (() => {
    const g = new THREE.Group();
    const sw = buildSwitch();
    const stand = new THREE.Group();
    stand.rotation.x = Math.PI / 2 - 0.3; // on its kickstand, screen to the room
    stand.add(sw);
    stand.position.set(0, 0.06, 0.01);
    g.add(stand);
    return onShelf('switch', g, SH.lowY, -0.78, 1.39);
  })();
  const eightBall = (() => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 24), M(0x2b2d31, { roughness: 0.5 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.007;
    g.add(ring);
    const b = buildEightBall();
    b.position.y = 0.004;
    b.rotation.order = 'YXZ';
    b.rotation.set(-0.3, 0, 0);
    g.add(b);
    return onShelf('eightball', g, SH.lowY, -0.6, 1.3);
  })();
  /* ---------------- The F!rosh pile on the dresser top: the handbook against the wall, the hardhat on the papers, the bottle ---------------- */
  const DR_Y = 0.8325; // the dresser's top surface
  const onDresser = (name, obj, x, z, ry = 0) => {
    const g = group(name);
    g.position.set(x, DR_Y, z);
    g.rotation.y = -Math.PI / 2 + ry;
    g.add(obj);
    return g;
  };
  const handbookG = (() => {
    const hb = buildHandbook(onKeepsakeTex);
    const stand = new THREE.Group();
    stand.rotation.x = Math.PI / 2 - 0.14; // cover toward the room, leaning back on the wall
    stand.add(hb);
    const g = onDresser('handbook', stand, 1.41, -0.86, 0.04);
    stand.position.set(0, 0.114, -0.012);
    return g;
  })();
  const papersG = (() => {
    const g = new THREE.Group();
    const t = buildToike();
    g.add(t);
    const m = buildHuntMag();
    m.position.set(0.02, 0.006, 0.01);
    m.rotation.y = Math.PI / 2 - 0.12;
    g.add(m);
    return onDresser('papers', g, 1.23, -0.78, -0.2);
  })();
  // the hardhat sits on the papers, peak toward the room and the desk
  const hardhatG = onDresser('hardhat', buildHardhat(), 1.22, -0.76, -0.55);
  hardhatG.position.y += 0.011;
  const bottleG = onDresser('bottle', buildSkuleBottle(), 1.36, -0.56, 0.5);

  /* ---------------- Keepsakes: TrackOne 8 ball, a Switch, a ? block, Persona 5 calling cards, a diamond pickaxe ---------------- */
  // a diamond pickaxe hung on the west wall, south of the bay
  const pickaxe = group('pickaxe', wallWest);
  {
    const pk = buildPickaxe(0.021);
    pk.position.set(-1.448, 1.36 - CURB, 1.42);
    pk.rotation.set(0, Math.PI / 2, 0);
    pickaxe.add(pk);
  }

  /* ---------------- Bay window sill: plants, a candle, books, a globe lamp ---------------- */
  const sill = group('sill', wallWest);
  const sillY = BAY.y0 - CURB + 0.035;
  const sillX = -2.185;
  const globeLamp = buildGlobeLamp();
  globeLamp.position.set(sillX, sillY, -0.98);
  sill.add(globeLamp);
  {
    const p1 = buildPlant({ potR: 0.05, potH: 0.08, potColor: 0xe6e0d4, leaves: 9, leafLen: 0.1, leafWid: 0.035, height: 0.12, seed: 3 });
    p1.position.set(sillX, sillY, -0.6);
    sill.add(p1);
    const c1 = buildCandle();
    c1.position.set(sillX + 0.01, sillY, -0.34);
    sill.add(c1);
    const bs = buildBookStack([0x8a3b2c, 0xd9cdb3, 0x2d3d52]);
    bs.position.set(sillX, sillY, 0.18);
    bs.rotation.y = Math.PI / 2;
    sill.add(bs);
    const p2 = buildPlant({ potR: 0.045, potH: 0.07, potColor: 0x2b2b2d, leaves: 8, leafLen: 0.09, leafWid: 0.04, height: 0.1, seed: 8, variegated: false });
    p2.position.set(sillX, sillY, 0.52);
    sill.add(p2);
    const p3 = buildPlant({ potR: 0.045, potH: 0.07, potColor: 0x2b2b2d, leaves: 7, leafLen: 0.085, leafWid: 0.04, height: 0.09, seed: 15, variegated: false });
    p3.position.set(sillX, sillY, 0.66);
    sill.add(p3);
    const c2 = buildCandle();
    c2.scale.set(0.8, 1.4, 0.8);
    c2.position.set(sillX + 0.01, sillY, 0.86);
    sill.add(c2);
  }
  const sillFlames = [];
  sill.traverse((o) => { if (o.userData.flame) sillFlames.push(o.userData.flame); });

  // Persona 5 calling card propped against the bay glass, on the sill
  const sillCard = group('callingcard', wallWest);
  {
    const lean = new THREE.Group();
    lean.position.set(sillX + 0.035, sillY, -0.08);
    lean.rotation.z = 0.16;
    const card = buildCallingCard();
    card.rotation.y = Math.PI / 2;
    lean.add(card);
    sillCard.add(lean);
  }

  // a big leafy plant in a terracotta pot, in the gap between the dresser and the desk
  const cornerPlant = buildPlant({ potR: 0.12, potH: 0.26, potColor: 0xb8673f, leaves: 16, leafLen: 0.28, leafWid: 0.1, height: 0.72, seed: 33, variegated: false });
  cornerPlant.position.set(1.3, 0, 0.5);
  scene.add(cornerPlant);

  // Tall plant on the floor between the bed and the corner
  const floorPlant = buildPlant({ potR: 0.13, potH: 0.27, potColor: 0xd8d0c2, leaves: 16, leafLen: 0.27, leafWid: 0.095, height: 0.62, seed: 21 });
  floorPlant.position.set(-1.2, 0, 1.47);
  scene.add(floorPlant);

  /* ---------------- Closet: against the west wall north of the bed, doors facing east ---------------- */
  const CL = { x: -1.15, z: -1.845, w: 1.15, d: 0.62 };
  const closetBase = group('closetBase');
  {
    const cb = new THREE.Group();
    cb.position.set(CL.x, 0, CL.z);
    cb.rotation.y = Math.PI / 2;
    closetBase.add(cb);
    box(CL.w, CURB, CL.d, mat.closet, 0, CURB / 2, 0, cb, 0.012);
  }
  const closet = group('closet', wallWest);
  {
    const cl = new THREE.Group();
    cl.position.set(CL.x, 0, CL.z);
    cl.rotation.y = Math.PI / 2;
    closet.add(cl);
    const cH = 2.34 - CURB;
    box(CL.w, cH, CL.d, mat.closet, 0, cH / 2, 0, cl, 0.015);
    [-1, 1].forEach((sd) => {
      box(0.55, 2.18 - CURB, 0.03, mat.trim, sd * 0.29, (2.18 - CURB) / 2, CL.d / 2 + 0.015, cl, 0.01);
      box(0.4, 0.92, 0.014, mat.closet, sd * 0.29, 1.62 - CURB, CL.d / 2 + 0.032, cl, 0.005);
      box(0.4, 0.82, 0.014, mat.closet, sd * 0.29, 0.68 - CURB, CL.d / 2 + 0.032, cl, 0.005);
      cyl(0.014, 0.014, 0.12, mat.brass, sd * 0.07, 1.14 - CURB, CL.d / 2 + 0.05, cl);
    });
    box(CL.w + 0.04, 0.06, CL.d + 0.03, mat.trim, 0, 2.36 - CURB, 0.01, cl, 0.01);
  }

  /* ---------------- Bedroom door: wide, dark-stained double doors on the north wall ---------------- */
  const door = group('door', wallNorth);
  const doorBase = group('doorBase');
  const DOOR = { x0: -0.36, x1: 1.26 };
  {
    const dcx = (DOOR.x0 + DOOR.x1) / 2;
    const dw = DOOR.x1 - DOOR.x0;
    const dH = 2.2 - CURB;
    const wood = M(0x4b2f1d, { roughness: 0.5 });
    const panel = M(0x5c3a24, { roughness: 0.42 });
    const frame = M(0x3b2416, { roughness: 0.55 });
    box(dw + 0.14, 0.07, 0.06, frame, dcx, dH + 0.035, -2.42, door, 0.01);
    box(0.07, dH, 0.06, frame, DOOR.x0 - 0.035, dH / 2, -2.42, door, 0.01);
    box(0.07, dH, 0.06, frame, DOOR.x1 + 0.035, dH / 2, -2.42, door, 0.01);
    const leafW = (dw - 0.008) / 2;
    const leafH = dH - 0.01;
    [-1, 1].forEach((sd) => {
      const lx = dcx + sd * (leafW / 2 + 0.004);
      box(leafW, leafH, 0.045, wood, lx, leafH / 2, -2.41, door, 0.008);
      box(leafW - 0.2, 0.86, 0.016, panel, lx, 1.55 - CURB, -2.384, door, 0.006);
      box(leafW - 0.2, 0.62, 0.016, panel, lx, 0.62 - CURB, -2.384, door, 0.006);
      const knob = cyl(0.02, 0.02, 0.05, mat.brass, dcx + sd * 0.07, 1.04 - CURB, -2.365, door);
      knob.rotation.x = Math.PI / 2;
      box(leafW, CURB + 0.004, 0.045, wood, lx, CURB / 2, -2.41, doorBase, 0.004);
      box(leafW - 0.2, 0.012, 0.016, panel, lx, CURB - 0.06, -2.384, doorBase, 0.003);
    });
    box(0.07, CURB, 0.06, frame, DOOR.x0 - 0.035, CURB / 2, -2.42, doorBase, 0.004);
    box(0.07, CURB, 0.06, frame, DOOR.x1 + 0.035, CURB / 2, -2.42, doorBase, 0.004);
  }

  /* ---------------- Over the desk: album covers wheatpasted in a block, a Lorenz attractor print, a pop-art Spider-Man ---------------- */
  const albums = group('albums', wallEast);
  [
    ['./media/room/cover-saturday-night-wrist.webp', 1.34, 2.19, 0.035],
    ['./media/room/cover-weekend-rockstar.webp', 1.8, 2.15, -0.03],
    ['./media/room/cover-paranoid.webp', 1.31, 1.72, -0.02],
    ['./media/room/cover-january-29th-2026.webp', 1.77, 1.69, 0.025],
  ].forEach(([src, z, y, rz], i) => {
    const p = buildPaste({ src, w: 0.42, h: 0.42, seed: 11 + i * 7, onLoad: onKeepsakeTex });
    p.position.set(1.457 - i * 0.0006, y - CURB, z);
    p.rotation.set(0, -Math.PI / 2, rz);
    albums.add(p);
  });
  const lorenz = group('lorenz', wallEast);
  {
    const p = buildPaste({ draw: drawLorenz, w: 0.44, h: 0.62, seed: 23 });
    p.position.set(1.455, 1.9 - CURB, 2.4);
    p.rotation.set(0, -Math.PI / 2, 0.02);
    lorenz.add(p);
  }
  const popPoster = group('popposter', wallEast);
  {
    const p = buildPaste({ draw: drawPopPoster, w: 0.3, h: 0.44, seed: 5 });
    p.position.set(1.456, 1.86 - CURB, 0.82);
    p.rotation.set(0, -Math.PI / 2, -0.03);
    popPoster.add(p);
  }


  /* ---------------- On the diagonal SW wall: GitHub strip + corkboard ----------------
     Built as if on a flat wall (local +x out of the wall, local z along it), then turned onto the diagonal. */
  function chamferMount(name) {
    const g = group(name, wallSW);
    const m = new THREE.Group();
    m.position.set(CH_MID.x, 0, CH_MID.y);
    m.rotation.y = CH_ROT - Math.PI / 2;
    g.add(m);
    return [g, m];
  }
  const [calendar, calM] = chamferMount('calendar');
  {
    box(0.03, 0.48, 1.1, mat.oak, 0.02, 1.98 - CURB, 0, calM, 0.008);
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 0.41),
      M(0xffffff, { map: calTex, roughness: 0.9 })
    );
    p.rotation.y = Math.PI / 2;
    p.position.set(0.038, 1.98 - CURB, 0);
    p.receiveShadow = true;
    calM.add(p);
  }

  const [board, boardM] = chamferMount('board');
  {
    box(0.035, 0.72, 1.04, mat.oak, 0.02, 1.18 - CURB, 0, boardM, 0.008);
    box(0.02, 0.66, 0.98, mat.cork, 0.032, 1.18 - CURB, 0, boardM, 0.004);
    const texLoader = new THREE.TextureLoader();
    const addPhoto = (src, w, h, z, y, rot) => {
      const tex = texLoader.load(src);
      tex.colorSpace = THREE.SRGBColorSpace;
      const f = box(0.008, h + 0.05, w + 0.05, mat.pillow, 0.048, y - CURB, z, boardM, 0.002);
      f.rotation.x = rot;
      const img = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(0xffffff, { map: tex, roughness: 0.65 }));
      img.rotation.y = Math.PI / 2;
      img.position.set(0.005, 0, 0);
      f.add(img);
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), M(0xb8392c, { roughness: 0.4 }));
      pin.position.set(0.012, h / 2 - 0.006, 0);
      f.add(pin);
    };
    addPhoto('../media/garden.webp', 0.30, 0.24, -0.28, 1.28, 0.06);
    addPhoto('../media/dessert.webp', 0.24, 0.30, 0.02, 1.22, -0.05);
    addPhoto('../media/rings.webp', 0.27, 0.22, 0.30, 1.12, 0.05);
    const card = buildCallingCard();
    card.position.set(0.05, 0.94 - CURB, -0.38);
    card.rotation.set(0, Math.PI / 2, 0.12);
    boardM.add(card);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), M(0x1d1d1f, { roughness: 0.4 }));
    pin.position.set(0.062, 0.94 - CURB + 0.135, -0.39);
    boardM.add(pin);
  }

  /* ---------------- East-middle white dresser (x: +0.96..+1.44, z: -1.05..+0.35) ---------------- */
  const shelf = group('shelf');
  {
    const paint = M(0xf4f0e8, { roughness: 0.62 });
    const front = M(0xeee8dd, { roughness: 0.58 });
    const topM = M(0xf8f5ef, { roughness: 0.5 });
    box(0.48, 0.74, 1.38, paint, 1.2, 0.43, -0.35, shelf, 0.02);
    [[-0.18, -0.6], [-0.18, 0.6], [0.18, -0.6], [0.18, 0.6]].forEach(([dx, dz]) => {
      cyl(0.024, 0.016, 0.08, paint, 1.2 + dx, 0.04, -0.35 + dz, shelf, 10);
    });
    [0.22, 0.44, 0.66].forEach((yy) => {
      box(0.02, 0.18, 1.26, front, 0.955, yy, -0.35, shelf, 0.006);
      [-0.32, 0.32].forEach((dz) => cyl(0.014, 0.014, 0.02, mat.brass, 0.94, yy, -0.35 + dz, shelf, 12).rotation.z = Math.PI / 2);
    });
    box(0.51, 0.035, 1.42, topM, 1.2, 0.815, -0.35, shelf, 0.01);
  }

  // Red Yoshi plush, sitting up beside the F!rosh pile and looking into the room
  const yoshi = buildYoshi();
  yoshi.position.set(1.25, 0.833, -0.32);
  yoshi.rotation.y = -0.7;
  shelf.add(yoshi);

  // Minecraft: the grass block against the wall, the creeper standing at its corner
  const mcBlock = group('minecraft', shelf);
  {
    const topMat = M(0xffffff, { map: grassTopTex, roughness: 0.88 });
    const sideMat = M(0xffffff, { map: grassSideTex, roughness: 0.88 });
    const dirtMat = M(0x6f4f34, { roughness: 0.92 });
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.16, 0.16),
      [sideMat, sideMat, topMat, dirtMat, sideMat, sideMat]
    );
    cube.position.set(1.32, 0.913, -0.1);
    cube.rotation.y = 0.22;
    cube.castShadow = true;
    cube.receiveShadow = true;
    mcBlock.add(cube);
    const creeper = buildCreeper();
    creeper.position.set(1.16, 0.833, -0.06);
    creeper.rotation.y = -1.1;
    mcBlock.add(creeper);
  }

  // a small lamp at the desk end of the dresser: pleated linen shade, warm all evening
  const tableLamp = buildTableLamp();
  tableLamp.g.position.set(1.3, 0.833, 0.2);
  shelf.add(tableLamp.g);

  /* ---------------- The desk: two monitors under a light bar, the Mac open on the left, Ducky + Model O ----------------
     Against the east wall, x 0.68..1.44, z 0.66..2.66 (2 m: the room got longer for it). You sit at x ~0.3 facing east (+x). */
  const DESK_Y = 0.7775;
  const DK = { x0: 0.68, x1: 1.44, z0: 0.66, z1: 2.66 };
  const DKC = { x: (DK.x0 + DK.x1) / 2, z: (DK.z0 + DK.z1) / 2, w: DK.x1 - DK.x0, l: DK.z1 - DK.z0 };
  const desk = group('desk');
  {
    const top = M(0xc29a6c, { roughness: 0.5 });
    box(DKC.w, 0.04, DKC.l, top, DKC.x, 0.7575, DKC.z, desk, 0.012);
    box(DKC.w, 0.012, DKC.l, M(0x8f6e4b, { roughness: 0.6 }), DKC.x, 0.731, DKC.z, desk, 0.004);
    const leg = M(0x1e2024, { roughness: 0.42, metalness: 0.4 });
    [[DK.x0 + 0.06, DK.z0 + 0.06], [DK.x1 - 0.06, DK.z0 + 0.06], [DK.x0 + 0.06, DK.z1 - 0.06], [DK.x1 - 0.06, DK.z1 - 0.06]].forEach(([lx, lz]) => box(0.05, 0.725, 0.05, leg, lx, 0.3625, lz, desk, 0.008));
    box(DKC.w - 0.14, 0.035, 0.035, leg, DKC.x, 0.7, DK.z0 + 0.06, desk, 0.006);
    box(DKC.w - 0.14, 0.035, 0.035, leg, DKC.x, 0.7, DK.z1 - 0.06, desk, 0.006);
    // a cable tray under the back edge: nothing dangles
    box(0.1, 0.05, 1.5, leg, DK.x1 - 0.08, 0.67, DKC.z, desk, 0.006);
  }
  // the desk mat under the keyboard and mouse
  {
    const matTex = canvasTex(64, 256, (c, w, h) => {
      c.fillStyle = '#26282c';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(255,255,255,0.06)';
      c.lineWidth = 2;
      c.strokeRect(2, 2, w - 4, h - 4);
    });
    const dm = box(0.36, 0.004, 0.96, M(0xffffff, { map: matTex, roughness: 0.96 }), 0.92, DESK_Y + 0.002, 1.7, desk, 0.0015, false);
    dm.receiveShadow = true;
  }

  // the main monitor, square to the desk, facing the chair
  const MON1 = { x: 1.25, z: 1.6 };
  const monitorG = group('monitor', desk);
  monitorG.position.set(MON1.x, DESK_Y, MON1.z);
  monitorG.rotation.y = -Math.PI / 2;
  const mon1 = buildMonitor({ w: 0.68, h: 0.383, tex: screenTex, standH: 0.11 });
  monitorG.add(mon1.g);
  const screenMesh = mon1.screen;
  // the second monitor, on the right, turned in toward the chair: real forwardpass llama-bench curve
  const SYSMON = document.createElement('canvas');
  SYSMON.width = 448;
  SYSMON.height = 256;
  const sysTex = new THREE.CanvasTexture(SYSMON);
  sysTex.colorSpace = THREE.SRGBColorSpace;
  sysTex.anisotropy = 4;
  paintForwardpassScreen(SYSMON.getContext('2d'), SYSMON.width, SYSMON.height);
  const monitor2G = group('monitor2', desk);
  monitor2G.position.set(1.19, DESK_Y, 2.3);
  monitor2G.rotation.y = -Math.PI / 2 - 0.5;
  const mon2 = buildMonitor({ w: 0.54, h: 0.31, tex: sysTex, standH: 0.13, baseW: 0.2 });
  monitor2G.add(mon2.g);
  // a cool wash on the wall behind the screens (bias light): it shows after dark
  const biasMat = new THREE.MeshBasicMaterial({ map: softGlowTexture(110, 190, 230), transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  [[MON1.z, 1.15, 1.25, 0.8], [2.36, 1.12, 0.9, 0.65]].forEach(([z, y, w, h]) => {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), biasMat);
    b.rotation.y = -Math.PI / 2;
    b.position.set(1.452, y, z);
    b.userData.noPick = true;
    b.renderOrder = 2;
    desk.add(b);
  });

  // the screens' own light on the desk in front of them, cool, after dark
  const spillMat = new THREE.MeshBasicMaterial({ map: softGlowTexture(96, 170, 235), transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  {
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.5), spillMat);
    sp.rotation.x = -Math.PI / 2;
    sp.position.set(1.02, DESK_Y + 0.007, 1.85);
    sp.userData.noPick = true;
    sp.renderOrder = 2;
    desk.add(sp);
  }

  // the light bar on the main monitor, and the pool of light it throws on the desk
  const bar = buildLightBar(0.5);
  bar.g.position.set(0, mon1.top, 0);
  monitorG.add(bar.g);
  const barGlow = bar.glowMat;
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 1.1),
    new THREE.MeshBasicMaterial({ map: lightPoolTexture(), transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0.98, DESK_Y + 0.006, MON1.z);
  pool.userData.noPick = true;
  pool.renderOrder = 2;
  desk.add(pool);

  // Ducky One Mecha TKL and the white Model O
  const kb = group('keyboard', desk);
  {
    const k = buildDuckyTKL();
    k.rotation.y = -Math.PI / 2; // space bar toward the chair
    kb.add(k);
    kb.position.set(0.93, DESK_Y + 0.004, 1.58);
  }
  const mouse = group('mouse', desk);
  {
    const m = buildModelO();
    m.rotation.y = -Math.PI / 2 + 0.08; // buttons toward the wall
    mouse.add(m);
    mouse.position.set(0.94, DESK_Y + 0.004, 1.95);
  }

  // Coffee mug on a cork coaster, still steaming
  const mug = group('mug', desk);
  const MUG = { x: 0.85, z: 2.24 };
  {
    const co = buildCoaster();
    co.position.set(MUG.x, DESK_Y, MUG.z);
    mug.add(co);
    const y0 = DESK_Y + 0.005;
    cyl(0.04, 0.037, 0.095, mat.cream, MUG.x, y0 + 0.0475, MUG.z, mug, 18);
    cyl(0.034, 0.034, 0.004, mat.coffee, MUG.x, y0 + 0.087, MUG.z, mug, 18);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 8, 16, Math.PI), mat.cream);
    handle.position.set(MUG.x, y0 + 0.05, MUG.z + 0.04);
    handle.rotation.set(0, Math.PI / 2, -Math.PI / 2);
    handle.castShadow = true;
    mug.add(handle);
  }
  const steam = buildSteam(4);
  steam.g.position.set(MUG.x, DESK_Y + 0.1, MUG.z);
  scene.add(steam.g);

  // the study pile, squared up at the desk's front-left: engineering pad, pencil, fx-991CW beside it
  const study = group('study', desk);
  {
    const pad = buildEngPad();
    pad.position.set(0.84, DESK_Y, 0.9);
    pad.rotation.y = -Math.PI / 2 + 0.08;
    study.add(pad);
    const pencil = buildPencil();
    pencil.position.set(0.8, DESK_Y + 0.011, 0.86);
    pencil.rotation.y = 0.5;
    study.add(pencil);
  }
  const calcG = group('calc', desk);
  {
    const calc = buildCalculator();
    calc.position.set(0.86, DESK_Y + 0.011, 1.12);
    calc.rotation.y = -Math.PI / 2 + 0.16;
    calcG.add(calc);
  }
  // the back corners: a pen cup on the left, a succulent on the right
  {
    const pc = buildPenCup();
    pc.position.set(1.36, DESK_Y, 0.74);
    desk.add(pc);
    const bs = buildBookStack([0x3d5a6c, 0xd9cdb3, 0xa7553f]);
    bs.position.set(1.33, DESK_Y, 2.55);
    bs.rotation.y = Math.PI / 2 + 0.12;
    desk.add(bs);
    const su = buildSucculent(4);
    su.position.set(1.33, DESK_Y + 0.078, 2.55);
    desk.add(su);
  }

  /* ---------------- Logo atlas: every stack tile + shelf label, rasterized once ---------------- */
  const ATLAS = document.createElement('canvas');
  ATLAS.width = 2048;
  ATLAS.height = 1024;
  const atlasCtx = ATLAS.getContext('2d');
  const atlasTex = new THREE.CanvasTexture(ATLAS);
  atlasTex.colorSpace = THREE.SRGBColorSpace;
  atlasTex.anisotropy = 8;
  const CELL = 160;
  const TILE_PX = 144;
  const tileRects = {};
  const labelRects = {};
  const logoImages = {};
  const pendingLogos = [];
  function roundRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function loadLogo(key) {
    if (logoImages[key]) return logoImages[key];
    const img = new Image();
    const p = new Promise((res) => {
      img.onload = () => res(img);
      img.onerror = () => res(null);
    });
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvgString(key, 96))}`;
    logoImages[key] = p;
    return p;
  }
  {
    const c = atlasCtx;
    let i = 0;
    STACK_SECTIONS.forEach((sec) => {
      sec.items.forEach((it) => {
        const x = (i % 12) * CELL + 8;
        const y = Math.floor(i / 12) * CELL + 8;
        tileRects[it.id] = [x, y, TILE_PX, TILE_PX];
        const { bg, fg } = tileColors(it);
        c.fillStyle = bg;
        roundRectPath(c, x, y, TILE_PX, TILE_PX, 30);
        c.fill();
        c.strokeStyle = 'rgba(0,0,0,0.10)';
        c.lineWidth = 2;
        c.stroke();
        if (it.mono) {
          c.fillStyle = fg;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.font = `600 ${it.mono.text.length > 2 ? 42 : 60}px "JetBrains Mono", ui-monospace, monospace`;
          c.fillText(it.mono.text, x + TILE_PX / 2, y + TILE_PX / 2 + 3);
        } else {
          pendingLogos.push(loadLogo(it.logo).then((img) => {
            if (img) c.drawImage(img, x + 24, y + 24, 96, 96);
          }));
        }
        i++;
      });
    });
    // shelf labels: label-maker strips
    STACK_SECTIONS.forEach((sec, k) => {
      const x = (k % 5) * 400 + 8;
      const y = 680;
      labelRects[sec.id] = [x, y, 384, 128];
      c.fillStyle = '#f2ead9';
      roundRectPath(c, x, y, 384, 128, 14);
      c.fill();
      c.fillStyle = '#1f1d1a';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.font = '600 60px "JetBrains Mono", ui-monospace, monospace';
      c.fillText(sec.label.toUpperCase(), x + 26, y + 66);
      c.textAlign = 'right';
      c.fillStyle = '#8b8172';
      c.font = '500 40px "JetBrains Mono", ui-monospace, monospace';
      c.fillText(String(sec.items.length).padStart(2, '0'), x + 384 - 24, y + 68);
    });
    Promise.all(pendingLogos).then(() => {
      atlasTex.needsUpdate = true;
      if (macScreenReady) macScreenReady();
    });
  }
  function atlasPlane(w, h, rect) {
    const g = new THREE.PlaneGeometry(w, h);
    const uv = g.attributes.uv;
    const [rx, ry, rw, rh] = rect;
    for (let k = 0; k < uv.count; k++) {
      const u = uv.getX(k);
      const v = uv.getY(k);
      uv.setXY(k, (rx + u * rw) / ATLAS.width, 1 - (ry + rh) / ATLAS.height + (v * rh) / ATLAS.height);
    }
    uv.needsUpdate = true;
    return g;
  }
  const atlasMat = new THREE.MeshStandardMaterial({ map: atlasTex, alphaTest: 0.5, roughness: 0.55, metalness: 0 });

  /* ---------------- MacBook Air — the stack hub, its desktop painted like the real one opens ---------------- */
  const MAC_SCREEN = document.createElement('canvas');
  MAC_SCREEN.width = 640;
  MAC_SCREEN.height = 400;
  let macScreenReady = null;
  const macScreenTex = new THREE.CanvasTexture(MAC_SCREEN);
  macScreenTex.colorSpace = THREE.SRGBColorSpace;
  macScreenTex.anisotropy = 4;
  {
    const c = MAC_SCREEN.getContext('2d');
    const w = MAC_SCREEN.width;
    const h = MAC_SCREEN.height;
    const paint = () => {
      paintWallpaper(c, w, h, { detail: 0.55 });
      // menu bar
      c.fillStyle = 'rgba(238, 238, 240, 0.9)';
      c.fillRect(0, 0, w, 14);
      c.fillStyle = 'rgba(30, 30, 34, 0.8)';
      c.font = '600 9px -apple-system, "Helvetica Neue", sans-serif';
      c.textBaseline = 'middle';
      c.fillText('Notes', 22, 7.5);
      c.font = '400 9px -apple-system, "Helvetica Neue", sans-serif';
      c.fillText('File   Edit   Format   View   Window', 56, 7.5);
      c.fillText('Sun 4:29 PM', w - 70, 7.5);
      // Finder "Stack" window, behind
      const win = (x, y, ww, hh, bar, body) => {
        c.fillStyle = 'rgba(0,0,0,0.25)';
        c.fillRect(x + 3, y + 5, ww, hh);
        c.fillStyle = body;
        c.fillRect(x, y, ww, hh);
        c.fillStyle = bar;
        c.fillRect(x, y, ww, 13);
        ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
          c.fillStyle = col;
          c.beginPath();
          c.arc(x + 8 + i * 10, y + 6.5, 3, 0, Math.PI * 2);
          c.fill();
        });
      };
      win(16, 26, 380, 262, '#dcdcdc', '#ffffff');
      c.fillStyle = '#e6e6ea';
      c.fillRect(16, 39, 74, 249);
      // a grid of real logo tiles inside the Finder window
      let n = 0;
      for (const it of STACK_SECTIONS.flatMap((s) => s.items)) {
        if (n >= 24) break;
        const r = tileRects[it.id];
        const gx = 100 + (n % 6) * 48;
        const gy = 48 + Math.floor(n / 6) * 58;
        c.drawImage(ATLAS, r[0], r[1], r[2], r[3], gx, gy, 30, 30);
        c.fillStyle = '#9b9ba2';
        c.fillRect(gx + 2, gy + 35, 26, 3);
        n++;
      }
      // Notes, in front: the open notepad
      win(226, 66, 300, 240, '#e6e2d6', '#fffdf6');
      c.fillStyle = '#f7f3e6';
      c.fillRect(226, 79, 70, 227);
      c.fillStyle = '#fbe39b';
      c.fillRect(226, 79, 70, 22);
      c.fillStyle = '#2a2721';
      c.font = '700 13px -apple-system, "Helvetica Neue", sans-serif';
      c.fillText('The stack', 306, 98);
      c.fillStyle = 'rgba(42,39,33,0.35)';
      for (let k = 0; k < 9; k++) c.fillRect(306, 114 + k * 19, 120 + ((k * 37) % 80), 3);
      // Ghostty, bottom right
      win(420, 214, 196, 112, '#2a2e37', '#1f2229');
      c.fillStyle = '#7aa2f7';
      for (let k = 0; k < 6; k++) c.fillRect(430, 236 + k * 13, 18, 3);
      c.fillStyle = '#d9d4ca';
      for (let k = 0; k < 6; k++) c.fillRect(456, 236 + k * 13, 40 + ((k * 23) % 60), 3);
      // dock
      c.fillStyle = 'rgba(236, 236, 240, 0.55)';
      c.fillRect(178, 366, 284, 32);
      const dockIds = ['ghostty', 't3code', 'claude', 'chatgpt', 'huggingface', 'github'];
      c.fillStyle = '#4a9dff';
      c.fillRect(186, 370, 24, 24);
      c.fillStyle = '#f6cf48';
      c.fillRect(216, 370, 24, 24);
      dockIds.forEach((id, i) => {
        const r = tileRects[id];
        if (r) c.drawImage(ATLAS, r[0], r[1], r[2], r[3], 246 + i * 30, 370, 24, 24);
      });
      macScreenTex.needsUpdate = true;
    };
    paint();
    macScreenReady = paint;
    loadWallpaper().then((img) => { if (img) paint(); });
  }

  // The Apple-logo glow on the back of the lid (logo from logos.js)
  const lidLogoTex = canvasTex(128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const d = LOGOS.apple ? /d="([^"]+)"/.exec(LOGOS.apple.body) : null;
    if (d) {
      c.translate(w / 2 - 48, h / 2 - 50);
      c.scale(4, 4);
      c.fillStyle = '#ffffff';
      c.fill(new Path2D(d[1]));
    }
  });

  // the Mac sits open on the desk, left of the main monitor, turned toward the chair
  const MAC_AT = { x: 1.12, z: 1.0, yaw: -0.92 };
  const macbook = group('macbook', desk);
  macbook.position.set(MAC_AT.x, DESK_Y, MAC_AT.z);
  macbook.scale.setScalar(0.92);
  macbook.rotation.set(0, MAC_AT.yaw, 0);
  const macLid = new THREE.Group();
  {
    const alu = M(0xd3d5d8, { roughness: 0.3, metalness: 0.66 });
    const aluDark = M(0xb7babe, { roughness: 0.38, metalness: 0.55 });
    const keysMat = M(0x1b1c1f, { roughness: 0.72 });
    const glassMat = M(0x08080a, { roughness: 0.18, metalness: 0.1 });
    // The Air's wedge: 17 mm at the hinge tapering to 4 mm at the front edge
    const baseGeo = new THREE.BoxGeometry(0.30, 0.017, 0.21, 1, 1, 1);
    const bp = baseGeo.attributes.position;
    for (let k = 0; k < bp.count; k++) {
      if (bp.getY(k) > 0 && bp.getZ(k) > 0) bp.setY(k, -0.0045);
    }
    baseGeo.computeVertexNormals();
    const base = new THREE.Mesh(baseGeo, alu);
    base.position.y = 0.0085;
    base.castShadow = true;
    base.receiveShadow = true;
    macbook.add(base);
    const slope = Math.atan(0.013 / 0.21);
    const kbd = box(0.25, 0.0012, 0.09, keysMat, 0, 0.0132, -0.036, macbook, 0.0004, false);
    kbd.rotation.x = slope;
    const pad = box(0.11, 0.0008, 0.068, aluDark, 0, 0.0071, 0.062, macbook, 0.0003, false);
    pad.rotation.x = slope;
    // the lid, hinged at the back edge and opened ~108°
    macLid.position.set(0, 0.017, -0.103);
    macLid.rotation.x = -0.32;
    macbook.add(macLid);
    box(0.30, 0.205, 0.006, alu, 0, 0.1025, -0.003, macLid, 0.004);
    // black glass inset inside the silver bezel (the 2015 Air's wide aluminium surround)
    box(0.268, 0.170, 0.0012, glassMat, 0, 0.112, 0.0003, macLid, 0.0005, false);
    const macScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.256, 0.160),
      new THREE.MeshBasicMaterial({ map: macScreenTex, toneMapped: false })
    );
    macScreen.position.set(0, 0.112, 0.0011);
    macLid.add(macScreen);
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.06, 0.0075),
      new THREE.MeshBasicMaterial({
        map: canvasTex(256, 32, (c, w, h) => {
          c.fillStyle = '#d3d5d8';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#6d7076';
          c.font = '500 22px -apple-system, "Helvetica Neue", Arial, sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('MacBook Air', w / 2, h / 2 + 1);
        }),
      })
    );
    label.position.set(0, 0.0135, 0.0002);
    macLid.add(label);
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.034, 0.034),
      new THREE.MeshBasicMaterial({ map: lidLogoTex, transparent: true, toneMapped: false, color: 0xfffaf0 })
    );
    glow.rotation.y = Math.PI;
    glow.position.set(0, 0.11, -0.0062);
    glow.userData.noPick = true;
    macLid.add(glow);
  }

  /* ---------------- iPhone on the desk: the pocket end of the Tailscale mesh ---------------- */
  const phone = group('phone', desk);
  phone.position.set(1.05, DESK_Y, 2.56);
  phone.rotation.y = -2.2;
  phone.add(buildPhoneStand());
  const phoneTex = canvasTex(160, 320, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1d3a66');
    g.addColorStop(0.6, '#c6a6a2');
    g.addColorStop(1, '#2b3034');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffffff';
    c.textAlign = 'center';
    c.font = '300 46px -apple-system, "Helvetica Neue", sans-serif';
    c.fillText('4:29', w / 2, 74);
    c.font = '500 12px -apple-system, "Helvetica Neue", sans-serif';
    c.fillText('Sunday, December 13', w / 2, 94);
    // a notification card
    c.fillStyle = 'rgba(245, 245, 247, 0.82)';
    roundRectPath(c, 10, 128, w - 20, 62, 10);
    c.fill();
    c.fillStyle = '#1d1d1f';
    c.textAlign = 'left';
    c.font = '600 11px -apple-system, "Helvetica Neue", sans-serif';
    c.fillText('Tailscale', 22, 148);
    c.font = '400 11px -apple-system, "Helvetica Neue", sans-serif';
    c.fillText('forwardpass is online', 22, 165);
    c.fillText('4 devices connected', 22, 180);
  });
  {
    // portrait, leaning back on the stand
    const up = new THREE.Group();
    up.position.set(0, 0.086, 0.004);
    up.rotation.x = -0.3;
    phone.add(up);
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.071, 0.142, 0.0075, 2, 0.0034), M(0x2b2d31, { roughness: 0.35, metalness: 0.5 }));
    body.castShadow = true;
    body.receiveShadow = true;
    up.add(body);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.128), new THREE.MeshBasicMaterial({ map: phoneTex, toneMapped: false }));
    scr.position.set(0, 0, 0.0039);
    up.add(scr);
  }

  // (The stack wall is gone; the stack lives in the MacBook and the stack panel. These stay empty.)
  const tileGroups = {};
  const sectionParts = {};
  const sectionRows = {};

  /* ---------------- Tailscale mesh: live links between the machines (tech corner only) ---------------- */
  const meshLinks = (() => {
    const g = group('meshLinks');
    g.visible = false;
    const uniforms = { uTime: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color(0x3f6fe0) } };
    const linkMat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform float uTime; uniform float uOpacity; uniform vec3 uColor; varying vec2 vUv; void main(){ float d = step(0.45, fract(vUv.x * 26.0 - uTime * 1.6)); gl_FragColor = vec4(uColor, uOpacity * (0.35 + 0.65 * d)); }',
    });
    const NODES = {
      pc: new THREE.Vector3(0.88, 0.5, 0.95),
      mac: new THREE.Vector3(1.18, 0.98, 0.96),
      phone: new THREE.Vector3(1.04, 0.92, 2.55),
      vm: new THREE.Vector3(0.74, 1.6, 0.62),
    };
    // [from, to, lift, push out past the desk edge (x)] — the PC sits under the desk now
    const PAIRS = [['pc', 'mac', 0.22, -0.3], ['pc', 'phone', 0.32, -0.42], ['mac', 'phone', 0.3, -0.36], ['pc', 'vm', 0.1, -0.2]];
    const curves = [];
    const packets = [];
    const packetMat = new THREE.MeshBasicMaterial({ color: 0x3f6fe0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    PAIRS.forEach(([a, b, lift, push], k) => {
      const A = NODES[a];
      const B = NODES[b];
      const mid = A.clone().add(B).multiplyScalar(0.5);
      mid.y += lift;
      mid.x += push;
      const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
      curves.push(curve);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.0032, 6, false), linkMat);
      tube.userData.noPick = true;
      tube.renderOrder = 3;
      g.add(tube);
      const pk = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), packetMat);
      pk.userData = { noPick: true, curve: k, phase: k * 0.27 };
      pk.renderOrder = 4;
      g.add(pk);
      packets.push(pk);
    });
    // node glints
    Object.values(NODES).forEach((p) => {
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), packetMat);
      n.position.copy(p);
      n.userData.noPick = true;
      g.add(n);
    });
    // the Linux VM: a small wireframe sandbox floating over the tower
    const vm = group('vm', g);
    vm.position.copy(NODES.vm);
    const vmBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.1, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0.55, roughness: 0.3, emissive: 0x1d3a7a, emissiveIntensity: 0.35 })
    );
    vm.add(vmBox);
    const vmEdges = new THREE.LineSegments(new THREE.EdgesGeometry(vmBox.geometry), new THREE.LineBasicMaterial({ color: 0x3f6fe0 }));
    vmEdges.userData.noPick = true;
    vm.add(vmEdges);
    let fade = 0;
    let target = 0;
    let hi = 0;
    return {
      group: g,
      vm,
      setVisible(on) { target = on ? 1 : 0; },
      setHighlight(on) { hi = on ? 1 : 0; },
      update(t, dt) {
        fade += (target - fade) * Math.min(1, dt * 5);
        if (Math.abs(target - fade) < 0.002) fade = target;
        g.visible = fade > 0.01;
        if (!g.visible) return false;
        const o = fade * (0.55 + 0.45 * hi);
        uniforms.uTime.value = t;
        uniforms.uOpacity.value = o;
        packetMat.opacity = fade;
        packets.forEach((pk) => {
          const u = (t * 0.32 + pk.userData.phase) % 1;
          pk.position.copy(curves[pk.userData.curve].getPointAt(u));
        });
        vm.rotation.y = t * 0.6;
        vm.position.y = NODES.vm.y + Math.sin(t * 1.4) * 0.012;
        return fade !== target;
      },
    };
  })();

  // The chair, pulled in to the desk, facing east
  const chair = group('chair');
  chair.add(buildChair());
  chair.position.set(0.3, 0, 1.64);
  chair.rotation.y = Math.PI / 2 - 0.42;

  /* ---------------- RTX 3090 PC ("forwardpass"): a plain case under the desk's left end, front to the room,
     the glass side toward the corner. No fans on show. ---------------- */
  const server = group('server');
  server.position.set(1.12, 0.0, 0.95);
  server.rotation.y = -Math.PI / 2;
  const pcBody = buildPCTower();
  pcBody.g.scale.x = -1; // the glass side on the south face, where the room can see it
  server.add(pcBody.g);
  // a U of T TMI sticker on the front panel
  {
    const tmi = buildSticker('./media/room/tmi-logo.webp', 0.08, onKeepsakeTex);
    tmi.position.set(0.035, 0.16, pcBody.D / 2 + 0.0095);
    server.add(tmi);
  }

  /* ---------------- White pile rug with faded grey markings, half under the bed ---------------- */
  const RUG = { x: -0.66, z: 0.12, w: 1.7, l: 2.45 };
  {
    const rt = makeWhiteRug(RUG.w, RUG.l);
    // fabric, not stone: fully rough, a soft sheen at grazing angles, deep tufted bump
    const top = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, map: rt.map, bumpMap: rt.bump, bumpScale: 2.2, roughness: 1, metalness: 0,
      sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.75,
    });
    // a thick, soft-edged slab: the rounded sides read as pile, not a hard tile
    const rug = new THREE.Mesh(new RoundedBoxGeometry(RUG.w, 0.026, RUG.l, 3, 0.012), top);
    rug.geometry.clearGroups();
    rug.position.set(RUG.x, 0.013, RUG.z);
    rug.receiveShadow = true;
    scene.add(rug);
  }

  /* ---------------- Real 3D glTF Red Apple on the Desk (ASCII trigger!) ---------------- */
  const APPLE = [0.86, 0.86, 2.47];
  const appleG = group('apple', desk);
  const pickables = [];

  new GLTFLoader().load(
    './media/room/apple/food_apple_01.gltf',
    (gltf) => {
      const m = gltf.scene;
      const b = new THREE.Box3().setFromObject(m);
      const s = b.getSize(new THREE.Vector3());
      const c = b.getCenter(new THREE.Vector3());
      m.position.sub(c);
      const scale = 0.155 / Math.max(s.x, s.y, s.z);
      const wrap = new THREE.Group();
      wrap.add(m);
      wrap.scale.setScalar(scale);
      wrap.position.set(APPLE[0], DESK_Y + (s.y * scale) / 2, APPLE[2]);
      appleG.add(wrap);
      m.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          o.userData.hot = 'apple';
          o.userData.hoverId = 'apple';
          o.userData.tip = 'Apple · ASCII mode';
          o.userData.priority = 3;
          if (o.material && o.material.isMeshStandardMaterial) {
            o.material = o.material.clone();
            o.material.userData.base = o.material.emissive.clone();
          }
          pickables.push(o);
        }
      });
      solidsDirty = true;
      renderer.shadowMap.needsUpdate = true;
    },
    undefined,
    () => {
      const fb = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 16, 12),
        M(0xb8392c, { roughness: 0.35 })
      );
      fb.position.set(APPLE[0], DESK_Y + 0.06, APPLE[2]);
      fb.castShadow = true;
      fb.userData.hot = 'apple';
      fb.userData.hoverId = 'apple';
      fb.userData.tip = 'Apple · ASCII mode';
      fb.userData.priority = 3;
      fb.material.userData.base = fb.material.emissive.clone();
      appleG.add(fb);
      pickables.push(fb);
      solidsDirty = true;
      renderer.shadowMap.needsUpdate = true;
    }
  );

  /* ---------------- Lighting (Single 1024×1024 shadow map, baked on demand!) ---------------- */
  const hemi = new THREE.HemisphereLight(0xfff6e9, 0xa6896b, 1.38);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffdfa8, 3.15);
  sun.position.copy(TIME_PRESETS.day.sunPos);
  sun.target.position.set(0.1, 0.2, 0.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4.8, right: 4.8, top: 4.8, bottom: -4.8, near: 2, far: 26 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.022;
  sun.shadow.radius = 3.5;
  scene.add(sun, sun.target);

  const fill = new THREE.DirectionalLight(0xfff5e8, 0.95);
  fill.position.set(5, 8, 8);
  scene.add(fill);

  // The light bar's light: down onto the desk (no shadows, no extra pass)
  const lampLight = new THREE.PointLight(0xffe2bd, 0.0, 2.4, 1.5);
  lampLight.position.set(1.12, 1.3, 1.6);
  scene.add(lampLight);
  // The globe lamp on the bay sill: a second warm pool over the bed in the evening
  const sillLight = new THREE.PointLight(0xffc27a, 0.0, 2.6, 1.8);
  // the shelf strips' glow, washing down the east wall over the dresser
  const shelfLight = new THREE.PointLight(0xffb46a, 0.0, 2.7, 1.5);
  shelfLight.position.set(1.28, 1.12, 0.16);
  scene.add(shelfLight);
  sillLight.position.set(-2.1, 0.74, -0.98);
  scene.add(sillLight);

  /* ---------------- Volumetric Sunbeam + Floating Dust Motes ---------------- */
  const beam = (() => {
    const sunDir = TIME_PRESETS.day.sunPos.clone().normalize();
    const corners = [
      new THREE.Vector3(BAY.xOut + 0.08, BAY.y0 + 0.06, BAY.z0 + 0.14),
      new THREE.Vector3(BAY.xOut + 0.08, BAY.y0 + 0.06, BAY.z1 - 0.14),
      new THREE.Vector3(BAY.xOut + 0.08, BAY.y1 - 0.06, BAY.z1 - 0.14),
      new THREE.Vector3(BAY.xOut + 0.08, BAY.y1 - 0.06, BAY.z0 + 0.14),
    ];
    const floorPts = corners.map((p) => {
      const k = p.y / sunDir.y;
      return new THREE.Vector3(
        Math.min(1.42, p.x - sunDir.x * k),
        0.02,
        THREE.MathUtils.clamp(p.z - sunDir.z * k, -2.35, SZ - 0.09)
      );
    });

    const pos = [];
    const fade = [];
    const addQuad = (a, b, c, d, fa, fb) => {
      pos.push(...a.toArray(), ...b.toArray(), ...c.toArray(), ...a.toArray(), ...c.toArray(), ...d.toArray());
      fade.push(fa, fa, fb, fa, fb, fb);
    };
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      addQuad(corners[i], corners[j], floorPts[j], floorPts[i], 1, 0);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('fade', new THREE.Float32BufferAttribute(fade, 1));
    const uniforms = {
      uO: { value: 0.135 },
      uCol: { value: new THREE.Color(1.0, 0.86, 0.64) },
    };
    const beamMat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
      vertexShader: `
        attribute float fade;
        varying float vF;
        void main() {
          vF = fade;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uO;
        uniform vec3 uCol;
        varying float vF;
        void main() {
          gl_FragColor = vec4(uCol * uO * (0.22 + 0.78 * vF), 1.0);
        }
      `,
    });
    const beamMesh = new THREE.Mesh(geo, beamMat);
    scene.add(beamMesh);

    const N = 120;
    const dp = new Float32Array(N * 3);
    const seeds = [];
    for (let i = 0; i < N; i++) {
      seeds.push([Math.random(), Math.random(), Math.random(), Math.random() * Math.PI * 2]);
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dm = new THREE.PointsMaterial({
      color: 0xfff0d4,
      size: 2.1,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPts = new THREE.Points(dg, dm);
    scene.add(dustPts);

    const tmp0 = new THREE.Vector3();
    const tmp1 = new THREE.Vector3();
    const tmpW = new THREE.Vector3();
    const tmpF = new THREE.Vector3();

    return {
      uniforms,
      dm,
      beamMesh,
      dustPts,
      update(t) {
        for (let i = 0; i < N; i++) {
          const [a, b, tt, ph] = seeds[i];
          const s = (tt + t * 0.011) % 1;
          tmp0.copy(corners[0]).lerp(corners[1], a);
          tmp1.copy(corners[3]).lerp(corners[2], a);
          tmpW.copy(tmp0).lerp(tmp1, b);
          const k = tmpW.y / sunDir.y;
          tmpF.set(
            Math.min(1.42, tmpW.x - sunDir.x * k),
            0.03,
            THREE.MathUtils.clamp(tmpW.z - sunDir.z * k, -2.35, SZ - 0.09)
          );
          tmpW.lerp(tmpF, s);
          dp[i * 3] = tmpW.x + Math.sin(t * 0.42 + ph) * 0.04;
          dp[i * 3 + 1] = tmpW.y + Math.sin(t * 0.31 + ph * 1.9) * 0.03;
          dp[i * 3 + 2] = tmpW.z + Math.cos(t * 0.36 + ph) * 0.04;
        }
        dg.attributes.position.needsUpdate = true;
      },
    };
  })();

  /* ---------------- Hotspots, Ideal Focus Angles & Generous Proxy Hitboxes ---------------- */
  const HOT = {
    corner: {
      label: 'Tech corner · Stack & machines',
      obj: desk,
      focus: VIEWS.corner.target,
      az: VIEWS.corner.az,
      elev: VIEWS.corner.elev,
      zoom: VIEWS.corner.zoom,
    },
    desk: {
      label: 'Monitor · Projects',
      obj: monitorG,
      focus: [1.24, 1.08, 1.6],
      az: -82 * DEG,
      elev: 0.4,
      zoom: 2.2,
    },
    server: {
      label: 'PC · RTX 3090 · forwardpass',
      obj: server,
      focus: [1.0, 0.42, 1.02],
      az: -70 * DEG,
      elev: 0.34,
      zoom: 2.3,
    },
    stack: {
      label: `Stack · ${STACK_COUNT} tools`,
      obj: macbook,
      focus: [1.12, 0.92, 1.0],
      az: -54 * DEG,
      elev: 0.44,
      zoom: 2.5,
    },
    mesh: {
      label: 'iPhone · Tailscale mesh',
      obj: phone,
      focus: [1.0, 1.0, 1.9],
      az: -56 * DEG,
      elev: 0.52,
      zoom: 1.85,
    },
    shelf: {
      label: 'Engineering paper & fx-991CW · Experience',
      obj: study,
      focus: [0.86, 0.8, 0.96],
      az: -62 * DEG,
      elev: 0.62,
      zoom: 2.6,
    },
    calendar: {
      label: 'Wall Strip · GitHub',
      obj: calendar,
      focus: [CH_MID.x + CH_N.x * 0.12, 1.8, CH_MID.y + CH_N.y * 0.12],
      az: CH_ROT - 8 * DEG,
      elev: 0.42,
      zoom: 1.66,
    },
    board: {
      label: 'Corkboard · About me',
      obj: board,
      focus: [CH_MID.x + CH_N.x * 0.14, 1.1, CH_MID.y + CH_N.y * 0.14],
      az: CH_ROT - 8 * DEG,
      elev: 0.46,
      zoom: 1.5,
    },
    music: {
      label: 'Sony XM4s · Music & Interests',
      obj: headphones,
      focus: [-1.55, 0.52, -0.22],
      az: 56 * DEG,
      elev: 0.6,
      zoom: 1.9,
    },
    door: {
      label: 'Door · Contact',
      obj: door,
      focus: [0.45, 1.1, -2.14],
      az: 12 * DEG,
      elev: 0.44,
      zoom: 1.42,
    },
    window: {
      label: 'Bay Window · Shift light',
      obj: win,
      focus: [-1.85, 1.35, -0.08],
      az: 64 * DEG,
      elev: 0.48,
      zoom: 1.36,
    },
    mac: {
      label: 'MacBook Air · Notes, stack & a game',
      obj: macbook,
      focus: [1.12, 0.9, 1.0],
      az: -54 * DEG,
      elev: 0.42,
      zoom: 3.0,
    },
    apple: {
      label: 'Apple · ASCII mode',
      obj: appleG,
      focus: [APPLE[0], 0.84, APPLE[2]],
      az: -50 * DEG,
      elev: 0.50,
      zoom: 1.72,
    },
  };

  // Camera framing for the thing actually clicked (bed / closet / Minecraft block open "About me",
  // but the camera should still fly to the object you clicked, not across the room to the corkboard).
  const SHELF_VIEW = { focus: [1.3, 1.5, -0.45], az: -66 * DEG, elev: 0.36, zoom: 2.0 };
  const PILE_VIEW = { focus: [1.24, 0.98, -0.72], az: -64 * DEG, elev: 0.5, zoom: 2.4 };
  const FOCUS = {
    bed: { focus: [-1.46, 0.5, -0.08], az: 58 * DEG, elev: 0.58, zoom: 1.4 },
    hardhat: PILE_VIEW,
    handbook: PILE_VIEW,
    papers: PILE_VIEW,
    bottle: PILE_VIEW,
    eightball: SHELF_VIEW,
    switch: SHELF_VIEW,
    qblock: SHELF_VIEW,
    calc: { focus: [0.87, 0.8, 1.1], az: -62 * DEG, elev: 0.62, zoom: 2.8 },
    callingcard: { focus: [-2.12, 0.7, -0.08], az: 70 * DEG, elev: 0.4, zoom: 2.8 },
    pickaxe: { focus: [-1.44, 1.36, 1.42], az: 95 * DEG, elev: 0.36, zoom: 2.4 },
    closet: { focus: [-0.9, 1.12, -1.85], az: 84 * DEG, elev: 0.46, zoom: 1.5 },
    minecraft: { focus: [1.24, 0.95, -0.08], az: -62 * DEG, elev: 0.5, zoom: 2.2 },
    yoshi: { focus: [1.22, 0.95, -0.32], az: -58 * DEG, elev: 0.5, zoom: 2.2 },
    vm: { focus: [0.98, 1.3, 1.1], az: -52 * DEG, elev: 0.5, zoom: 1.9 },
  };

  // Hover glow targets, keyed by hoverId
  const HOVER_GROUPS = {
    corner: [desk, chair, server, phone],
    monitor: [monitorG, monitor2G, kb, mouse],
    server: [server],
    mac: [macbook],
    phone: [phone],
    vm: [meshLinks.vm],
    calendar: [calendar],
    board: [board],
    music: [headphones, albums],
    hardhat: [hardhatG],
    handbook: [handbookG],
    papers: [papersG],
    bottle: [bottleG],
    calc: [calcG],
    door: [door, doorBase],
    window: [],
    apple: [appleG],
    bed: [bed],
    closet: [closet, closetBase],
    minecraft: [mcBlock],
    yoshi: [yoshi],
    study: [study],
    eightball: [eightBall],
    switch: [nswitch],
    qblock: [qblock],
    callingcard: [sillCard],
    pickaxe: [pickaxe],
  };
  // An open panel keeps its object softly lit
  const OPEN_GLOW = { shelf: 'study', desk: 'monitor', server: 'server', mesh: 'phone', calendar: 'calendar', board: 'board', music: 'music', door: 'door' };

  function tagGroup(root, hot, hoverId, tip, priority = 1) {
    root.traverse((o) => {
      if (o.isMesh && !o.userData.isProxy) {
        o.userData.hot = hot;
        o.userData.hoverId = hoverId;
        o.userData.tip = tip;
        o.userData.priority = priority;
      }
    });
  }
  // Everything in the tech corner: from the room it's one target; inside the corner, its parts are
  function markCorner(root) {
    root.traverse((o) => {
      if (o.isMesh) o.userData.corner = true;
    });
  }

  [desk, chair, server, meshLinks.vm].forEach(markCorner);
  [study, calcG].forEach((g) => g.traverse((o) => { if (o.isMesh) o.userData.corner = false; }));
  tagGroup(desk, null, null, '', 0);
  tagGroup(chair, null, null, '', 0);
  tagGroup(monitorG, 'desk', 'monitor', 'Monitor · Projects', 2);
  tagGroup(monitor2G, 'desk', 'monitor', 'Monitor · Projects', 2);
  tagGroup(kb, 'desk', 'monitor', 'Monitor · Projects', 2);
  tagGroup(mouse, 'desk', 'monitor', 'Monitor · Projects', 2);
  tagGroup(macbook, 'mac', 'mac', 'MacBook Air · Notes, stack & a game', 3);
  tagGroup(phone, 'mesh', 'phone', 'iPhone · Tailscale mesh', 3);
  tagGroup(meshLinks.vm, 'mesh', 'vm', 'Linux VM · Tailscale mesh', 3);
  tagGroup(server, 'server', 'server', 'PC · RTX 3090 · forwardpass', 2);
  // the apple stays its own easter egg, from the room and from inside the corner
  appleG.traverse((o) => { if (o.isMesh) o.userData.corner = false; });
  tagGroup(appleG, 'apple', 'apple', 'Apple · ASCII mode', 3);

  tagGroup(mcBlock, 'board', 'minecraft', 'Minecraft · About me', 3);
  tagGroup(calendar, 'calendar', 'calendar', 'Wall Strip · GitHub', 2);
  tagGroup(board, 'board', 'board', 'Corkboard · About me', 2);

  tagGroup(door, 'door', 'door', 'Door · Contact', 1);
  tagGroup(doorBase, 'door', 'door', 'Door · Contact', 1);
  tagGroup(win, 'window', 'window', 'Bay Window · Shift light', 1);
  tagGroup(bed, 'board', 'bed', 'Bed · About me', 1);
  tagGroup(headphones, 'music', 'music', 'Sony XM4s · Music & Interests', 3);
  tagGroup(study, 'board', 'study', 'Engineering paper', 3);
  tagGroup(calcG, 'board', 'calc', 'Casio fx-991CW', 3);
  tagGroup(hardhatG, 'board', 'hardhat', 'F!rosh hardhat', 3);
  tagGroup(handbookG, 'board', 'handbook', 'F!rosh Handbook 2T9', 3);
  tagGroup(papersG, 'board', 'papers', 'Toike Oike & Skule Hunt', 3);
  tagGroup(bottleG, 'board', 'bottle', 'Skule bottle', 3);
  tagGroup(albums, 'music', 'music', 'Album covers · Music & Interests', 2);
  tagGroup(eightBall, 'board', 'eightball', 'TrackOne 8 ball', 3);
  tagGroup(nswitch, 'board', 'switch', 'Nintendo Switch', 3);
  tagGroup(qblock, 'board', 'qblock', '? block', 3);
  tagGroup(sillCard, 'board', 'callingcard', 'Calling card · About me', 3);
  tagGroup(pickaxe, 'board', 'pickaxe', 'Diamond pickaxe · About me', 3);
  tagGroup(yoshi, 'board', 'yoshi', 'Red Yoshi plush · About me', 3);
  tagGroup(sill, 'window', 'window', 'Bay Window · Shift light', 1);
  tagGroup(closet, 'board', 'closet', 'Closet · About me', 1);
  tagGroup(closetBase, 'board', 'closet', 'Closet · About me', 1);
  // Treetops sit outside the bay glass: never a target, never an occluder
  foliage.group.traverse((o) => { o.userData.noPick = true; });

  // Small-prop assist hitboxes. These ONLY help when the prop is not hidden behind something
  // (see pick()): big furniture is picked from its real, rendered geometry.
  const proxies = [];
  function addProxy(parent, w, h, d, x, y, z, { hot, hoverId, tip, priority = 3, rotY = 0, corner = false }) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat.hitProxy);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData = { isProxy: true, hot, hoverId, tip, priority, corner };
    parent.add(mesh);
    proxies.push(mesh);
    return mesh;
  }

  addProxy(appleG, 0.2, 0.2, 0.2, APPLE[0], 0.86, APPLE[2], {
    hot: 'apple', hoverId: 'apple', tip: 'Apple · ASCII mode',
  });
  addProxy(mcBlock, 0.26, 0.22, 0.3, 1.25, 0.93, -0.08, {
    hot: 'board', hoverId: 'minecraft', tip: 'Minecraft · About me',
  });
  addProxy(yoshi, 0.18, 0.24, 0.18, 0, 0.11, 0.0, {
    hot: 'board', hoverId: 'yoshi', tip: 'Red Yoshi plush · About me',
  });
  addProxy(headphones, 0.26, 0.1, 0.26, -1.66, 0.52, -0.26, {
    hot: 'music', hoverId: 'music', tip: 'Sony XM4s · Music & Interests',
  });
  addProxy(study, 0.24, 0.06, 0.3, 0.84, DESK_Y + 0.02, 0.9, { hot: 'board', hoverId: 'study', tip: 'Engineering paper' });
  addProxy(calcG, 0.12, 0.05, 0.2, 0.86, DESK_Y + 0.02, 1.12, { hot: 'board', hoverId: 'calc', tip: 'Casio fx-991CW' });
  addProxy(eightBall, 0.1, 0.11, 0.1, 0, 0.05, 0, { hot: 'board', hoverId: 'eightball', tip: 'TrackOne 8 ball' });
  addProxy(nswitch, 0.26, 0.14, 0.08, 0, 0.07, 0, { hot: 'board', hoverId: 'switch', tip: 'Nintendo Switch' });
  addProxy(qblock, 0.15, 0.15, 0.15, 0, 0.07, 0, { hot: 'board', hoverId: 'qblock', tip: '? block' });
  addProxy(hardhatG, 0.28, 0.15, 0.3, 0, 0.07, 0, { hot: 'board', hoverId: 'hardhat', tip: 'F!rosh hardhat' });
  addProxy(handbookG, 0.2, 0.26, 0.06, 0, 0.12, 0, { hot: 'board', hoverId: 'handbook', tip: 'F!rosh Handbook 2T9' });
  addProxy(papersG, 0.26, 0.05, 0.3, 0, 0.02, 0, { hot: 'board', hoverId: 'papers', tip: 'Toike Oike & Skule Hunt' });
  addProxy(bottleG, 0.1, 0.26, 0.1, 0, 0.12, 0, { hot: 'board', hoverId: 'bottle', tip: 'Skule bottle' });
  // the pickaxe is instanced voxels (not raycast): give it a box
  addProxy(pickaxe, 0.05, 0.34, 0.34, -1.44, 1.36 - CURB + 0.17, 1.42, { hot: 'board', hoverId: 'pickaxe', tip: 'Diamond pickaxe · About me' });
  addProxy(sillCard, 0.06, 0.18, 0.14, -2.13, 0.69 - CURB, -0.08, {
    hot: 'board', hoverId: 'callingcard', tip: 'Calling card · About me',
  });
  addProxy(macbook, 0.34, 0.24, 0.27, 0, 0.1, -0.01, {
    hot: 'mac', hoverId: 'mac', tip: 'MacBook Air · Notes, stack & a game', corner: true,
  });
  addProxy(phone, 0.17, 0.05, 0.1, 0, 0.02, 0, {
    hot: 'mesh', hoverId: 'phone', tip: 'iPhone · Tailscale mesh', corner: true,
  });

  // Clone standard materials on interactive meshes for smooth warm hover emissive glow
  scene.traverse((o) => {
    if (o.isMesh && (o.userData.hot || o.userData.corner) && !o.userData.isProxy) {
      if (o.userData.hot !== 'window' && o.material) {
        if (Array.isArray(o.material)) {
          o.material = o.material.map((m) => {
            if (m && m.isMeshStandardMaterial) {
              const c = m.clone();
              c.userData.base = c.emissive.clone();
              return c;
            }
            return m;
          });
        } else if (o.material.isMeshStandardMaterial) {
          o.material = o.material.clone();
          o.material.userData.base = o.material.emissive.clone();
        }
      }
    }
  });

  /* ---------------- Inspect: the objects you can pick up, built fresh, and the angle that shows them best ---------------- */
  const inspector = createInspector(renderer);
  const grassBlock = () => {
    const topMat = M(0xffffff, { map: grassTopTex, roughness: 0.88 });
    const sideMat = M(0xffffff, { map: grassSideTex, roughness: 0.88 });
    const dirtMat = M(0x6f4f34, { roughness: 0.92 });
    return new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), [sideMat, sideMat, topMat, dirtMat, sideMat, sideMat]);
  };
  const UP = [0.32, 0, 0]; // things that stand up: tipped a little toward you
  const FLAT = [1.05, 0, 0]; // things that lie flat: turned to face you
  const INSPECT_BUILD = {
    hardhat: () => [buildHardhat(), [0.3, 0.6, 0]],
    handbook: () => [buildHandbook(onKeepsakeTex), FLAT],
    papers: () => { const g = new THREE.Group(); g.add(buildToike()); const m = buildHuntMag(); m.position.set(0.05, 0.014, 0.03); m.rotation.y = -0.3; g.add(m); return [g, FLAT]; },
    bottle: () => [buildSkuleBottle(), UP],
    eightball: () => [buildEightBall(), [0.2, 0, 0]],
    switch: () => [buildSwitch(), FLAT],
    qblock: () => [buildQuestionBlock(0.15), [0.42, 0.6, 0]],
    callingcard: () => [buildCallingCard(), [0.1, 0, 0]],
    pickaxe: () => [buildPickaxe(0.021), [0, 0, 0]],
    yoshi: () => [buildYoshi(), UP],
    minecraft: () => [grassBlock(), [0.42, 0.6, 0]],
    calc: () => [buildCalculator(), FLAT],
    study: () => { const g = new THREE.Group(); g.add(buildEngPad()); const p = buildPencil(); p.position.set(-0.02, 0.011, -0.02); p.rotation.y = 0.5; g.add(p); return [g, FLAT]; },
  };

  /* ---------------- Occlusion-Correct Raycast Picking ----------------
     1. Raycast every *rendered, opaque* mesh (walls, floor, chair, rug…): the first hit is
        exactly what is under the cursor, so nothing behind it can steal the click.
     2. If that surface belongs to an interactive object, that's the pick.
     3. Small props (apple, Minecraft block, mug, MacBook) also get a slightly larger
        box, accepted only when the box sits in front of the visible surface. */
  const solids = [];
  let solidsDirty = true;
  function rebuildSolids() {
    solids.length = 0;
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.isProxy || o.userData.noPick) return;
      if (o === shadowPlane || o === beam.beamMesh) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!m || m.colorWrite === false || m.blending === THREE.AdditiveBlending) return;
      if (m.transparent && m.opacity < 0.5 && !o.userData.hot) return;
      solids.push(o);
    });
    solidsDirty = false;
  }

  function isRendered(obj) {
    for (let cur = obj; cur; cur = cur.parent) {
      if (!cur.visible) return false;
    }
    return true;
  }

  // Wall-mounted objects shrink with their wall during cutaway; don't offer them when squashed
  function isPickableVisible(obj) {
    for (let cur = obj; cur; cur = cur.parent) {
      if (!cur.visible) return false;
      if (cur.scale && cur.scale.y < 0.35) return false;
    }
    return true;
  }

  // From the room, the whole tech corner is one target; once inside it, its parts are.
  let cornerMode = false;
  const CORNER = { hot: 'corner', hoverId: 'corner', tip: HOT.corner.label, priority: 2 };
  function targetOf(o) {
    const u = o.userData;
    if (u.corner && !cornerMode) return CORNER;
    if (!u.hot) return null;
    return { hot: u.hot, hoverId: u.hoverId || u.hot, tip: u.tip || HOT[u.hot]?.label || '', priority: u.priority || 1 };
  }

  function pick(raycaster) {
    if (solidsDirty) rebuildSolids();
    let surface = null;
    const hits = raycaster.intersectObjects(solids, false);
    for (let i = 0; i < hits.length; i++) {
      if (isRendered(hits[i].object)) {
        surface = hits[i];
        break;
      }
    }

    let best = null;
    let bestPrio = 0;
    if (surface && isPickableVisible(surface.object)) {
      best = targetOf(surface.object);
      bestPrio = best ? best.priority : 0;
    }

    const limit = surface ? surface.distance + 0.02 : Infinity;
    const ph = raycaster.intersectObjects(proxies, false);
    for (let i = 0; i < ph.length; i++) {
      const h = ph[i];
      if (h.distance > limit) break;
      if (!isPickableVisible(h.object)) continue;
      if (cornerMode && h.object.userData.hoverId === 'mac') continue;
      const t = targetOf(h.object);
      if (t && t.priority > bestPrio) {
        best = t;
        bestPrio = t.priority;
      }
    }
    return best ? { hot: best.hot, hoverId: best.hoverId, tip: best.tip } : null;
  }

  /* ---------------- Dynamic 4-Wall Auto-Cutaway (Sims / Monument Valley Style!) ---------------- */
  const wallState = {
    north: 1.0,
    south: 0.0,
    east: 0.0,
    west: 1.0,
    sw: 0.0,
  };

  function applyWallFactors() {
    const apply = (grp, val) => {
      const vis = val > 0.015;
      grp.visible = vis;
      if (vis) grp.scale.y = Math.max(0.001, val);
    };
    apply(wallNorth, wallState.north);
    apply(wallSouth, wallState.south);
    apply(wallEast, wallState.east);
    apply(wallWest, wallState.west);
    apply(wallSW, wallState.sw);

    // Smoothly fade sunbeam & dust motes when the West bay wall cuts away
    const wf = wallState.west;
    beam.beamMesh.visible = wf > 0.04;
    beam.dustPts.visible = wf > 0.04;
    beam.uniforms.uO.value = curLight.beamOpacity * wf;
    beam.dm.opacity = curLight.dustOpacity * wf;
  }

  function updateWalls(dt, immediate = false, lockAz = null) {
    const az = lockAz ?? view.az;
    const hx = Math.sin(az);
    const hz = Math.cos(az);
    // Outward horizontal normals: N=(0,-1), S=(0,+1), E=(+1,0), W=(-1,0)
    // Dot > 0.08 => wall sits between camera and interior => smoothly drop into low curb!
    const targets = {
      north: (-hz > 0.08) ? 0.0 : 1.0,
      south: (hz > 0.08) ? 0.0 : 1.0,
      east: (hx > 0.08) ? 0.0 : 1.0,
      west: (-hx > 0.08) ? 0.0 : 1.0,
      // the diagonal SW corner: outward normal is -CH_N
      sw: (-CH_N.x * hx - CH_N.y * hz > 0.08) ? 0.0 : 1.0,
    };

    const k = immediate || reducedMotion ? 1.0 : 1 - Math.pow(0.0004, dt);
    let moving = false;
    for (const side of ['north', 'south', 'east', 'west', 'sw']) {
      const prev = wallState[side];
      const next = prev + (targets[side] - prev) * k;
      const snapped = Math.abs(targets[side] - next) < 0.002 ? targets[side] : next;
      if (Math.abs(snapped - prev) > 0.0005) moving = true;
      wallState[side] = snapped;
    }
    applyWallFactors();
    // Walls and wall-mounted things cast shadows: rebake a few times a second while a wall is
    // moving (so its shadow follows it down) and once more when it settles
    const nowMs = performance.now();
    if ((wallsWereMoving && !moving) || (moving && nowMs - lastWallBake > 100)) {
      renderer.shadowMap.needsUpdate = true;
      lastWallBake = nowMs;
    }
    wallsWereMoving = moving;
    return moving;
  }
  let wallsWereMoving = false;
  let lastWallBake = 0;

  /* ---------------- Time-of-Day Smooth Lighting & On-Demand Shadow Rebake ---------------- */
  let targetTime = 'day';
  let activePreset = TIME_PRESETS.day;
  const curLight = {
    sunColor: activePreset.sunColor.clone(),
    sunIntensity: activePreset.sunIntensity,
    hemiSky: activePreset.hemiSky.clone(),
    hemiGround: activePreset.hemiGround.clone(),
    hemiIntensity: activePreset.hemiIntensity,
    fillColor: activePreset.fillColor.clone(),
    fillIntensity: activePreset.fillIntensity,
    lampIntensity: activePreset.lampIntensity,
    bulbColor: activePreset.bulbColor.clone(),
    beamOpacity: activePreset.beamOpacity,
    beamColor: activePreset.beamColor.clone(),
    dustOpacity: activePreset.dustOpacity,
    skyMode: activePreset.skyMode,
    exposure: activePreset.exposure,
    shadowOpacity: activePreset.shadowOpacity,
  };

  function setTime(mode, immediate = false) {
    if (!TIME_PRESETS[mode]) return;
    targetTime = mode;
    activePreset = TIME_PRESETS[mode];
    sun.position.copy(activePreset.sunPos);
    renderer.shadowMap.needsUpdate = true;

    if (immediate) {
      curLight.sunColor.copy(activePreset.sunColor);
      curLight.sunIntensity = activePreset.sunIntensity;
      curLight.hemiSky.copy(activePreset.hemiSky);
      curLight.hemiGround.copy(activePreset.hemiGround);
      curLight.hemiIntensity = activePreset.hemiIntensity;
      curLight.fillColor.copy(activePreset.fillColor);
      curLight.fillIntensity = activePreset.fillIntensity;
      curLight.lampIntensity = activePreset.lampIntensity;
      curLight.bulbColor.copy(activePreset.bulbColor);
      curLight.beamOpacity = activePreset.beamOpacity;
      curLight.beamColor.copy(activePreset.beamColor);
      curLight.dustOpacity = activePreset.dustOpacity;
      curLight.skyMode = activePreset.skyMode;
      curLight.exposure = activePreset.exposure;
      curLight.shadowOpacity = activePreset.shadowOpacity;
      applyLighting(1.0);
    }
  }

  function applyLighting(ambientScale = 1.0) {
    sun.color.copy(curLight.sunColor);
    sun.intensity = curLight.sunIntensity;
    hemi.color.copy(curLight.hemiSky);
    hemi.groundColor.copy(curLight.hemiGround);
    hemi.intensity = curLight.hemiIntensity * ambientScale;
    fill.color.copy(curLight.fillColor);
    fill.intensity = curLight.fillIntensity * ambientScale;
    // the bar is on all day; it just matters more after dark
    lampLight.intensity = 0.55 + curLight.lampIntensity * 0.75;
    barGlow.color.setRGB(1.0, 0.95, 0.86).multiplyScalar(0.75 + Math.min(1, curLight.lampIntensity / 4.8) * 0.45);
    pool.material.opacity = 0.16 + Math.min(1, curLight.lampIntensity / 4.8) * 0.34;
    sillLight.intensity = curLight.lampIntensity * 0.42;
    {
      const k = Math.min(1, curLight.lampIntensity / 4.8);
      // the dresser lamp: a soft glow by day, the room's warm pool after dark
      shelfLight.intensity = 0.35 + curLight.lampIntensity * 0.42;
      tableLamp.shadeMat.emissiveIntensity = 0.25 + k * 0.95;
      tableLamp.bulbMat.color.setRGB(0.9 + 0.9 * k, 0.75 + 0.55 * k, 0.55 + 0.2 * k);
      shelfLedMat.color.setRGB(0.23 + 0.77 * k, 0.21 + 0.62 * k, 0.19 + 0.36 * k);
      biasMat.opacity = 0.03 + k * 0.55;
      spillMat.opacity = k * 0.3;
      // the fairy lights: little cream beads by day, warm points after dark
      const f = Math.min(1, curLight.lampIntensity / 1.4);
      fairyMat.color.setRGB(0.95 + 0.6 * f, 0.9 + 0.38 * f, 0.81 + 0.0 * f);
    }
    globeLamp.userData.bulbMat.color.copy(curLight.bulbColor);
    const candlesLit = curLight.lampIntensity > 1.0;
    sillFlames.forEach((f) => { f.visible = candlesLit; });
    beam.uniforms.uO.value = curLight.beamOpacity * wallState.west;
    beam.uniforms.uCol.value.copy(curLight.beamColor);
    beam.dm.opacity = curLight.dustOpacity * wallState.west;
    skyUniforms.uMode.value = curLight.skyMode;
    renderer.toneMappingExposure = curLight.exposure;
    shadowPlaneMat.opacity = curLight.shadowOpacity;
  }

  function stepLighting(dt, ambientScale = 1.0) {
    const k = 1 - Math.pow(0.015, dt);
    curLight.sunColor.lerp(activePreset.sunColor, k);
    curLight.sunIntensity += (activePreset.sunIntensity - curLight.sunIntensity) * k;
    curLight.hemiSky.lerp(activePreset.hemiSky, k);
    curLight.hemiGround.lerp(activePreset.hemiGround, k);
    curLight.hemiIntensity += (activePreset.hemiIntensity - curLight.hemiIntensity) * k;
    curLight.fillColor.lerp(activePreset.fillColor, k);
    curLight.fillIntensity += (activePreset.fillIntensity - curLight.fillIntensity) * k;
    curLight.lampIntensity += (activePreset.lampIntensity - curLight.lampIntensity) * k;
    curLight.bulbColor.lerp(activePreset.bulbColor, k);
    curLight.beamOpacity += (activePreset.beamOpacity - curLight.beamOpacity) * k;
    curLight.beamColor.lerp(activePreset.beamColor, k);
    curLight.dustOpacity += (activePreset.dustOpacity - curLight.dustOpacity) * k;
    curLight.skyMode += (activePreset.skyMode - curLight.skyMode) * k;
    curLight.exposure += (activePreset.exposure - curLight.exposure) * k;
    curLight.shadowOpacity += (activePreset.shadowOpacity - curLight.shadowOpacity) * k;
    applyLighting(ambientScale);
  }

  /* ---------------- 360° Smooth Free-Orbit + Tilt + Zoom Camera ---------------- */
  const view = {
    target: new THREE.Vector3(...VIEWS.overview.target),
    az: VIEWS.overview.az,
    elev: VIEWS.overview.elev,
    zoom: VIEWS.overview.zoom,
  };
  const goal = {
    target: view.target.clone(),
    az: view.az,
    elev: view.elev,
    zoom: view.zoom,
  };
  const par = new THREE.Vector2();
  const parGoal = new THREE.Vector2();
  const camRight = new THREE.Vector3();
  const camUp = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();
  let activeViewName = 'overview';

  function isMobile() {
    return window.innerWidth <= 760;
  }

  function setZoom(z) {
    goal.zoom = THREE.MathUtils.clamp(z, CAM_LIMITS.zoomMin, CAM_LIMITS.zoomMax);
  }

  function setOrbit(azRad, elevRad, zoomVal, immediate = false) {
    if (typeof azRad === 'number' && !Number.isNaN(azRad)) {
      goal.az = shortestAngleTarget(goal.az, azRad);
    }
    if (typeof elevRad === 'number' && !Number.isNaN(elevRad)) {
      goal.elev = THREE.MathUtils.clamp(elevRad, CAM_LIMITS.elevMin, CAM_LIMITS.elevMax);
    }
    if (typeof zoomVal === 'number' && !Number.isNaN(zoomVal)) {
      goal.zoom = THREE.MathUtils.clamp(zoomVal, CAM_LIMITS.zoomMin, CAM_LIMITS.zoomMax);
    }
    activeViewName = null;
    if (immediate) {
      view.az = goal.az;
      view.elev = goal.elev;
      view.zoom = goal.zoom;
      updateWalls(0.016, true);
    }
  }

  function orbitBy(dAz, dElev) {
    goal.az += dAz;
    goal.elev = THREE.MathUtils.clamp(goal.elev + dElev, CAM_LIMITS.elevMin, CAM_LIMITS.elevMax);
    activeViewName = null;
  }

  function setView(name, immediate = false) {
    const preset = VIEWS[name];
    if (!preset) return false;
    goal.target.set(...preset.target);
    goal.az = shortestAngleTarget(goal.az, preset.az);
    goal.elev = THREE.MathUtils.clamp(preset.elev, CAM_LIMITS.elevMin, CAM_LIMITS.elevMax);
    goal.zoom = name === 'overview' && fit && !centered ? fit.zoom : THREE.MathUtils.clamp(preset.zoom, CAM_LIMITS.zoomMin, CAM_LIMITS.zoomMax);
    activeViewName = name;
    if (immediate) {
      view.target.copy(goal.target);
      view.az = goal.az;
      view.elev = goal.elev;
      view.zoom = goal.zoom;
      updateWalls(0.016, true);
    }
    return true;
  }

  function goHome(immediate = false) {
    setView('overview', immediate);
  }

  function focusKey(key, immediate = false, hoverId = null) {
    const h = (hoverId && FOCUS[hoverId]) || HOT[key];
    if (!h) return;
    goal.target.set(...h.focus);
    if (typeof h.az === 'number') goal.az = shortestAngleTarget(goal.az, h.az);
    if (typeof h.elev === 'number') goal.elev = THREE.MathUtils.clamp(h.elev, CAM_LIMITS.elevMin, CAM_LIMITS.elevMax);
    goal.zoom = THREE.MathUtils.clamp(h.zoom, CAM_LIMITS.zoomMin, CAM_LIMITS.zoomMax);
    activeViewName = null;
    if (immediate) {
      view.target.copy(goal.target);
      view.az = goal.az;
      view.elev = goal.elev;
      view.zoom = goal.zoom;
      updateWalls(0.016, true);
    }
  }

  function focusSpec(h, immediate = false) {
    goal.target.set(...h.focus);
    if (typeof h.az === 'number') goal.az = shortestAngleTarget(goal.az, h.az);
    if (typeof h.elev === 'number') goal.elev = THREE.MathUtils.clamp(h.elev, CAM_LIMITS.elevMin, CAM_LIMITS.elevMax);
    goal.zoom = THREE.MathUtils.clamp(h.zoom, CAM_LIMITS.zoomMin, CAM_LIMITS.zoomMax);
    activeViewName = null;
    if (immediate) {
      view.target.copy(goal.target);
      view.az = goal.az;
      view.elev = goal.elev;
      view.zoom = goal.zoom;
      updateWalls(0.016, true);
    }
  }

  // Camera on one shelf of the stack wall, square-on so the logos read
  function sectionFocus(id) {
    const row = sectionRows[id];
    if (!row) return HOT.stack;
    return { focus: [1.42, row.y, row.z], az: -82 * DEG, elev: 0.34, zoom: isMobile() ? 2.1 : 3.3 };
  }

  function setCornerMode(on) {
    cornerMode = Boolean(on);
    meshLinks.setVisible(cornerMode);
  }

  function setStackFocus(section = null, tool = null) {
    stackFocus.section = section;
    stackFocus.tool = tool;
  }

  function setHudHover(id) {
    stackFocus.hud = id || null;
  }

  // Screen positions of one shelf's tiles, for crisp DOM name tags under the 3D logos
  const tagVec = new THREE.Vector3();
  function getTileTags(section) {
    const out = [];
    for (const [id, t] of Object.entries(tileGroups)) {
      if (t.section !== section) continue;
      t.group.getWorldPosition(tagVec);
      tagVec.y -= 0.066;
      tagVec.project(camera);
      out.push({
        id,
        name: t.name,
        x: ((tagVec.x + 1) / 2) * window.innerWidth,
        y: ((1 - tagVec.y) / 2) * window.innerHeight,
      });
    }
    return out;
  }

  // Embedded in the site, the page's copy sits on the left of the hero; inside the room there is no copy, so centre it
  let centered = false;
  // The page can hand over a "frame": the screen rect (CSS px) the room must fit inside, clear of the page's copy.
  // computeFit() projects the room's bounds from the overview camera and finds the zoom + shift that fit it there.
  let frame = null;
  let fit = null;
  const fitBox = new THREE.Box3();
  const fitTmp = new THREE.Box3();
  const fitCam = new THREE.OrthographicCamera();
  const fitV = new THREE.Vector3();
  function roomBounds() {
    fitBox.makeEmpty();
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (!o.isMesh || !o.visible || o === shadowPlane || o.userData.isProxy) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (m && m.transparent && (m.opacity < 0.9 || m.depthWrite === false)) return;
      if (!o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      fitTmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      if (fitTmp.isEmpty() || fitTmp.getSize(fitV).length() > 30) return;
      fitBox.union(fitTmp);
    });
    return fitBox;
  }
  function computeFit() {
    if (!frame) { fit = null; return; }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / h;
    const pre = VIEWS.overview;
    const baseFrust = isMobile() ? FRUST * Math.max(1.38, Math.min(1.75, 0.72 / Math.max(0.42, aspect))) : FRUST;
    const hh = baseFrust / 2;
    fitCam.left = -hh * aspect; fitCam.right = hh * aspect; fitCam.top = hh; fitCam.bottom = -hh;
    fitCam.near = 0.1; fitCam.far = 100;
    fitCam.updateProjectionMatrix();
    const tgt = new THREE.Vector3(...pre.target);
    const cosE = Math.cos(pre.elev);
    const dir = new THREE.Vector3(cosE * Math.sin(pre.az), Math.sin(pre.elev), cosE * Math.cos(pre.az)).normalize();
    fitCam.position.copy(tgt).addScaledVector(dir, 26);
    fitCam.lookAt(tgt);
    fitCam.updateMatrixWorld();
    const b = roomBounds();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      fitV.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(fitCam);
      const px = ((fitV.x + 1) / 2) * w;
      const py = ((1 - fitV.y) / 2) * h;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    // the bounding box of a box seen at an angle is generous: the visible silhouette fills ~92% of it
    const bw = (x1 - x0) * 0.94;
    const bh = (y1 - y0) * 0.94;
    const cxr = (x0 + x1) / 2 - w / 2;
    const cyr = (y0 + y1) / 2 - h / 2;
    const fw = Math.max(40, frame.right - frame.left);
    const fh = Math.max(40, frame.bottom - frame.top);
    const zoom = THREE.MathUtils.clamp(Math.min(fw / bw, fh / bh), 0.25, 1.3);
    const fcx = (frame.left + frame.right) / 2;
    const fcy = (frame.top + frame.bottom) / 2;
    fit = { zoom, shiftX: w / 2 + cxr * zoom - fcx, shiftY: fcy - h / 2 - cyr * zoom };
  }
  function setFrame(rect) {
    frame = rect && rect.right > rect.left && rect.bottom > rect.top ? rect : null;
    computeFit();
    if (fit && activeViewName === 'overview') goal.zoom = fit.zoom;
    return fit;
  }
  let shiftXs = null;
  let shiftYs = null;
  let lastPlaceT = 0;
  function setCentered(v) {
    centered = Boolean(v);
  }

  function placeCamera(hasOpenPanel) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / h;
    // Adaptive base frustum on narrow mobile portrait so zoom=1.0 frames the full room cleanly!
    const baseFrust = isMobile() ? FRUST * Math.max(1.38, Math.min(1.75, 0.72 / Math.max(0.42, aspect))) : FRUST;
    const hh = baseFrust / 2 / view.zoom;
    camera.left = -hh * aspect;
    camera.right = hh * aspect;
    camera.top = hh;
    camera.bottom = -hh;
    camera.updateProjectionMatrix();

    const effAz = view.az + par.x * 0.007;
    const effElev = THREE.MathUtils.clamp(view.elev + par.y * 0.005, CAM_LIMITS.elevMin - 0.04, CAM_LIMITS.elevMax + 0.04);
    const cosE = Math.cos(effElev);
    tmpDir.set(cosE * Math.sin(effAz), Math.sin(effElev), cosE * Math.cos(effAz)).normalize();

    camera.position.copy(view.target).addScaledVector(tmpDir, 26);
    camera.lookAt(view.target);
    camera.updateMatrixWorld();

    // Gently track warm fill light with camera azimuth so all 360° angles stay warmly sculpted
    fill.position.set(tmpDir.x * 9 + 1.5, Math.max(5.5, tmpDir.y * 10 + 3.0), tmpDir.z * 9 + 1.5);

    camRight.setFromMatrixColumn(camera.matrixWorld, 0);
    camUp.setFromMatrixColumn(camera.matrixWorld, 1);
    const upp = (2 * hh) / h;

    let shiftX = 0;
    let shiftY = 0;
    if (fit && !centered && !cornerMode && !hasOpenPanel) {
      shiftX = fit.shiftX;
      shiftY = fit.shiftY;
    } else if (isMobile()) {
      // in the tech corner the menu chips sit up top: keep the stack wall below them
      shiftY = hasOpenPanel ? -h * 0.30 : cornerMode ? -h * 0.02 : centered ? -h * 0.03 : -h * 0.16;
    } else if (hasOpenPanel) {
      shiftX = Math.min(480, w - 28) * 0.5;
    } else {
      // Left 38% is pure open cream space — keep room cleanly in right 62%
      shiftX = centered && !cornerMode ? 0 : -Math.min(w * 0.205, 305);
    }
    // ease between framings instead of jumping
    // by time, not by frame: a 10 fps machine settles as fast as a 60 fps one (and stops redrawing as soon)
    const tNow = performance.now();
    const k = 1 - Math.pow(0.86, Math.min(15, Math.max(0.25, lastPlaceT ? (tNow - lastPlaceT) / 16.67 : 1)));
    lastPlaceT = tNow;
    if (shiftXs === null) { shiftXs = shiftX; shiftYs = shiftY; }
    shiftXs += (shiftX - shiftXs) * k;
    shiftYs += (shiftY - shiftYs) * k;
    if (Math.abs(shiftX - shiftXs) < 0.5) shiftXs = shiftX;
    if (Math.abs(shiftY - shiftYs) < 0.5) shiftYs = shiftY;
    const shifting = shiftX !== shiftXs || shiftY !== shiftYs;
    shiftX = shiftXs;
    shiftY = shiftYs;

    camera.position.addScaledVector(camRight, shiftX * upp).addScaledVector(camUp, shiftY * upp);
    // Picking runs before render(): the raycaster must see the shifted camera, not last frame's.
    camera.updateMatrixWorld();
    return shifting;
  }

  /* ---------------- Warm Hover Highlight Glow ---------------- */
  const warmGlow = new THREE.Color();
  function applyLiftToObj(root, amt) {
    warmGlow.setRGB(amt * 1.18, amt * 0.92, amt * 0.62);
    root.traverse((o) => {
      if (!o.isMesh || !o.material || o.userData.isProxy) return;
      if (Array.isArray(o.material)) {
        for (const m of o.material) {
          if (m && m.userData && m.userData.base) {
            m.emissive.copy(m.userData.base).add(warmGlow);
          }
        }
      } else if (o.material.userData && o.material.userData.base) {
        o.material.emissive.copy(o.material.userData.base).add(warmGlow);
      }
    });
  }

  const lift = {};
  const stackFocus = { section: null, tool: null, hud: null };
  function updateHover(dt, hoveredId, currentKey) {
    let moving = false;
    const openId = OPEN_GLOW[currentKey] || null;
    const hoverId = hoveredId || stackFocus.hud;
    const hoverSec = hoverId && hoverId.startsWith('sec:') ? hoverId.slice(4) : null;
    for (const [id, obj] of Object.entries(HOVER_GROUPS)) {
      const isHovered = id === hoverId;
      let isOpen = id === openId;
      if (id.startsWith('tile:')) {
        const tid = id.slice(5);
        const sec = tileGroups[tid].section;
        isOpen = tid === stackFocus.tool || ((sec === stackFocus.section || sec === hoverSec) && currentKey === 'stack') || sec === hoverSec;
      } else if (id.startsWith('sec:')) {
        isOpen = currentKey === 'stack' && id.slice(4) === stackFocus.section;
      }
      const target = isHovered ? 1.0 : isOpen ? 0.42 : 0.0;
      const prev = lift[id] ?? 0;
      const next = prev + (target - prev) * Math.min(1, dt * 11);
      if (Math.abs(next - prev) > 0.001) moving = true;
      lift[id] = next;
      for (const root of obj) applyLiftToObj(root, next * 0.085);
      if (id.startsWith('tile:')) {
        // tiles slide off the pegboard toward you
        const g = obj[0];
        g.position.x = g.userData.home.x - next * 0.022;
        g.scale.setScalar(1 + next * 0.07);
      }
    }
    meshLinks.setHighlight(hoverId === 'phone' || hoverId === 'vm' || currentKey === 'mesh' || currentKey === 'server');
    return moving;
  }

  /* ---------------- Window Screen Anchor (for Dawn Sunlight Reveal) ---------------- */
  const winAnchor = new THREE.Vector3(BAY.xOut + 0.05, (BAY.y0 + BAY.y1) / 2, (BAY.z0 + BAY.z1) / 2);
  const tmpProj = new THREE.Vector3();
  function getScreenPos(x, y, z) {
    tmpProj.set(x, y, z).project(camera);
    return [((tmpProj.x + 1) / 2) * window.innerWidth, ((1 - tmpProj.y) / 2) * window.innerHeight];
  }

  function getWindowScreenPos() {
    const p = winAnchor.clone().project(camera);
    return [((p.x + 1) / 2) * window.innerWidth, ((1 - p.y) / 2) * window.innerHeight];
  }

  /* ---------------- Resize & Initial Bake ---------------- */
  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  /* ---------------- Hover outline around the whole model (the site's hero) ----------------
     The room's solid meshes are drawn white into a mask; a full-screen pass then paints a thin
     ring just outside the mask's edge, on top of the normal render. Only runs while it's visible. */
  function overRoom(raycaster) {
    if (solidsDirty) rebuildSolids();
    const hits = raycaster.intersectObjects(solids, false);
    for (let i = 0; i < hits.length; i++) if (isRendered(hits[i].object)) return true;
    return false;
  }
  let outlineAmt = 0;
  let outlineRT = null;
  const maskMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const ringMat = new THREE.ShaderMaterial({
    uniforms: {
      tMask: { value: null },
      texel: { value: new THREE.Vector2() },
      radius: { value: 2 },
      color: { value: new THREE.Color(0x1f1d1a) },
      opacity: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D tMask; uniform vec2 texel; uniform float radius; uniform vec3 color; uniform float opacity;
      varying vec2 vUv;
      void main() {
        float c = texture2D(tMask, vUv).a;
        float m = 0.0;
        for (int i = 0; i < 12; i++) {
          float a = float(i) * 0.5235988;
          vec2 o = vec2(cos(a), sin(a)) * texel * radius;
          m = max(m, texture2D(tMask, vUv + o).a);
        }
        float edge = clamp(m - c, 0.0, 1.0);
        gl_FragColor = vec4(color, edge * opacity);
      }`,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const ringScene = new THREE.Scene();
  ringScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), ringMat));
  const ringCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const maskHidden = [];
  const maskSize = new THREE.Vector2();
  const maskKey = new Float32Array(16 + 16 + 5 + 2);
  const maskKeyNow = new Float32Array(maskKey.length);
  let maskValid = false;
  function maskChanged(size) {
    camera.updateMatrixWorld();
    maskKeyNow.set(camera.matrixWorld.elements, 0);
    maskKeyNow.set(camera.projectionMatrix.elements, 16);
    maskKeyNow[32] = wallState.north; maskKeyNow[33] = wallState.south;
    maskKeyNow[34] = wallState.east; maskKeyNow[35] = wallState.west; maskKeyNow[36] = wallState.sw;
    maskKeyNow[37] = size.x; maskKeyNow[38] = size.y;
    let changed = !maskValid;
    for (let i = 0; i < maskKey.length && !changed; i++) if (Math.abs(maskKey[i] - maskKeyNow[i]) > 1e-5) changed = true;
    if (changed) { maskKey.set(maskKeyNow); maskValid = true; }
    return changed;
  }
  function renderOutline() {
    const size = renderer.getDrawingBufferSize(maskSize);
    // the mask is drawn without MSAA, and only when the camera, the walls or the canvas size
    // changed since the last one (in the hero the room holds still while it's hovered)
    const mw = size.x, mh = size.y;
    if (!outlineRT) outlineRT = new THREE.WebGLRenderTarget(mw, mh);
    else if (outlineRT.width !== mw || outlineRT.height !== mh) { outlineRT.setSize(mw, mh); maskValid = false; }
    if (solidsDirty) { rebuildSolids(); maskValid = false; }
    if (maskChanged(size)) drawMask();
    const pr = renderer.getPixelRatio();
    ringMat.uniforms.tMask.value = outlineRT.texture;
    ringMat.uniforms.texel.value.set(1 / size.x, 1 / size.y);
    ringMat.uniforms.radius.value = 2 * pr;
    ringMat.uniforms.opacity.value = outlineAmt;
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    renderer.render(ringScene, ringCam);
    renderer.autoClear = auto;
  }

  function drawMask() {
    const keep = new Set(solids);
    maskHidden.length = 0;
    scene.traverse((o) => {
      if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.visible) return;
      if (keep.has(o) || (o.isInstancedMesh && !o.material.transparent)) return;
      o.visible = false;
      maskHidden.push(o);
    });
    const prevTarget = renderer.getRenderTarget();
    const prevClear = renderer.getClearAlpha();
    // the shadow map is left alone here: the mask has no lighting, and a shadow pass
    // from this render would bake with half the room hidden
    const prevShadowUpdate = renderer.shadowMap.autoUpdate;
    const prevNeeds = renderer.shadowMap.needsUpdate;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = false;
    scene.overrideMaterial = maskMat;
    renderer.setRenderTarget(outlineRT);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    renderer.shadowMap.autoUpdate = prevShadowUpdate;
    renderer.shadowMap.needsUpdate = prevNeeds;
    for (const o of maskHidden) o.visible = true;
    renderer.setRenderTarget(prevTarget);
    renderer.setClearColor(0x000000, prevClear);
  }

  // Collapse static untextured meshes per container/hover-group (~520 -> ~240 draw calls)
  const hoverRoots = Object.values(HOVER_GROUPS).flat().filter((o) => o && o.isObject3D);
  const tileSkip = Object.values(tileGroups).map((t) => t.g).filter(Boolean);
  optimizeRoomScene(scene, {
    containers: [wallNorth, wallSouth, wallEast, wallWest, wallSW, ...hoverRoots],
    skipObjects: [appleG, foliage.group, pcBody.g, ...tileSkip],
  });
  solidsDirty = true;

  goHome(true);
  drawScreen(0);
  beam.update(0);
  renderer.shadowMap.needsUpdate = true;

  return {
    renderer,
    scene,
    camera,
    HOT,
    VIEWS,
    CAM_LIMITS,
    pickables,
    view,
    goal,
    par,
    parGoal,
    setCentered,
    setFrame,
    pick,
    goHome,
    setView,
    setOrbit,
    orbitBy,
    setZoom,
    focusKey,
    placeCamera,
    updateWalls,
    getWallState: () => ({ ...wallState }),
    getActiveView: () => activeViewName,
    resize,
    setTime,
    getTime: () => targetTime,
    stepLighting,
    updateHover,
    getWindowScreenPos,
    getScreenPos,
    focusSpec,
    sectionFocus,
    setCornerMode,
    isCornerMode: () => cornerMode,
    setStackFocus,
    setHudHover,
    getTileTags,
    setScreenProject(proj) {
      screenProject = proj;
      drawScreen(performance.now() / 1000);
    },
    animate(t, dt, hoveredHot, currentKey) {
      meshLinks.update(reducedMotion ? 0 : t, reducedMotion ? 1 : dt);
      if (!reducedMotion) {
        foliage.update(t);
        if (wallState.west > 0.04) beam.update(t);
        steam.update(t);
        pcBody.glowMat.color.setRGB(0.75 + 0.2 * Math.sin(t * 1.3), 0.82 + 0.15 * Math.sin(t * 1.3), 0.9);
      }
      // the main monitor runs acacia: smooth up close, gentle from across the room; secondary monitor is static real data
      const scrHz = reducedMotion ? 0.5 : cornerMode ? 10 : 3;
      if (!screenProject && Math.floor(t * scrHz) !== Math.floor((t - dt) * scrHz)) {
        drawScreen(t);
      }
      inspector.update(Math.min(0.05, dt));
    },
    overRoom,
    setOutline(a, hex) {
      outlineAmt = a;
      if (hex != null) ringMat.uniforms.color.value.set(hex);
    },
    render() {
      renderer.render(scene, camera);
      if (outlineAmt > 0.01) renderOutline();
      inspector.render();
    },
    // pick a keepsake up and turn it over (see inspect.js); false if there's nothing to pick up
    inspect(id) {
      const b = INSPECT_BUILD[id];
      if (!b) return false;
      const [obj, pose] = b(id);
      inspector.setTheme(targetTime === 'night');
      inspector.open(obj, pose);
      return true;
    },
    canInspect: (id) => Boolean(id && INSPECT_BUILD[id]),
    uninspect(done) { inspector.close(done); },
    inspectDrag(dx, dy) { inspector.drag(dx, dy); },
    inspectRelease() { inspector.release(); },
    inspecting: () => inspector.active,
    setInspectFrame(r) { inspector.setFrame(r); },
  };
}
