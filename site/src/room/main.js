import * as THREE from 'three';
import '../ext.js';
import { createRoomScene } from './scene.js?v=18';
import { AsciiRenderer } from './ascii.js';
import { createUI, TOUR, CORNER_KEYS } from './ui.js?v=14';
import { createMac } from './mac.js?v=14';
import { STACK_SECTIONS } from './stack-data.js?v=14';

const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(window.location.search);

/* ---------------- Embed: the room as the opening scene of the site ----------------
   ?embed puts the room inside index.html. The page talks to it with postMessage:
   page -> room: {type:'mode', mode:'preview'|'inside'}, {type:'pointer', x, y}, {type:'pause'|'resume'}, {type:'time', mode}
   room -> page: {type:'phase', phase}, {type:'goto', section}, {type:'exit'}, {type:'time', mode}, {type:'enter'}
   page -> room also: {type:'open', key} to land on a part of the room (e.g. 'corner') after stepping inside
   In the room, the "work" objects are portals: they hand off to a section of the page instead of opening a panel. */
const EMBED = params.has('embed');
// How I work (the tech corner, its stack, machines and GitHub strip) lives in the room itself
const PORTALS = {
  desk: 'projects',
  shelf: 'experience',
  board: 'about',
  door: 'contact',
};
const PORTAL_NAMES = { projects: 'Projects', experience: 'Experience', about: 'About', contact: 'Contact' };
// The small things keep a short note in the room instead of sending you away
const NOTES = {
  closet: { title: 'The closet', text: 'Nothing to see in here.' },
};
// The small things are picked up and turned over in your hands instead: a name, nothing more
const HELD = {
  hardhat: ['Hardhat', 'F!rosh · U of T Engineering'],
  handbook: ['F!rosh Handbook', '2T9'],
  papers: ['The Toike Oike', 'and the Skule Hunt magazine'],
  bottle: ['Skule bottle', 'F!rosh'],
  eightball: ['8 ball', 'TrackOne'],
  switch: ['Nintendo Switch', 'Neon Joy-Con'],
  qblock: ['? block', ''],
  callingcard: ['Calling card', 'Persona 5'],
  pickaxe: ['Diamond pickaxe', 'Minecraft'],
  yoshi: ['Red Yoshi', ''],
  minecraft: ['Grass block', 'Minecraft'],
  calc: ['Casio fx-991CW', ''],
  study: ['Engineering paper', ''],
};
const heldCaption = (id) => HELD[id] || null;
let embedMode = EMBED ? 'preview' : 'inside';
let swayBase = null;
function post(msg) {
  if (EMBED && window.parent !== window) window.parent.postMessage({ src: 'room', ...msg }, '*');
}
if (EMBED) document.body.classList.add('embed', 'preview');
// the Mac's Résumé.pdf opens the page's résumé popup, over the room
if (EMBED) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href$="resume.html"]');
    if (!a) return;
    e.preventDefault();
    post({ type: 'resume' });
  }, true);
}
const noteEl = document.createElement('div');
noteEl.className = 'room-note';
noteEl.setAttribute('role', 'dialog');
noteEl.setAttribute('aria-hidden', 'true');
document.body.appendChild(noteEl);
let noteOpen = null;

/* ---------------- Holding a keepsake: drag to turn it, click away or Esc to put it back ---------------- */
const holdEl = document.createElement('div');
holdEl.className = 'held';
holdEl.setAttribute('role', 'dialog');
holdEl.setAttribute('aria-hidden', 'true');
holdEl.innerHTML = '<div class="held-cap"><b></b><span></span></div><div class="held-hint">Drag to turn it · Esc to put it back</div><button type="button" class="held-x" aria-label="Put it back">Put it back</button>';
document.body.appendChild(holdEl);
let held = null;
function holdThing(id) {
  if (!room || !room.inspect(id)) return false;
  const cap = heldCaption(id) || [id, ''];
  holdEl.querySelector('b').textContent = cap[0];
  holdEl.querySelector('.held-cap span').textContent = cap[1];
  holdEl.setAttribute('aria-hidden', 'false');
  holdEl.classList.add('on');
  document.body.classList.add('holding');
  held = id;
  clearHover();
  sceneDirty = true;
  return true;
}
function putBack() {
  if (!held) return false;
  held = null;
  holdEl.classList.remove('on');
  document.body.classList.remove('holding');
  holdEl.setAttribute('aria-hidden', 'true');
  if (room) room.uninspect(() => { sceneDirty = true; });
  sceneDirty = true;
  return true;
}
{
  let hx = 0;
  let hy = 0;
  let travel = 0;
  let downOn = null;
  holdEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.held-x')) return;
    downOn = e.pointerId;
    hx = e.clientX;
    hy = e.clientY;
    travel = 0;
    try { holdEl.setPointerCapture(e.pointerId); } catch {}
  });
  holdEl.addEventListener('pointermove', (e) => {
    if (downOn !== e.pointerId || !room) return;
    const dx = e.clientX - hx;
    const dy = e.clientY - hy;
    hx = e.clientX;
    hy = e.clientY;
    travel += Math.hypot(dx, dy);
    room.inspectDrag(dx, dy);
    sceneDirty = true;
  });
  const end = (e) => {
    if (downOn !== e.pointerId) return;
    downOn = null;
    if (room) room.inspectRelease();
    // a click (not a drag) away from the object puts it back
    if (e.type === 'pointerup' && travel < 6) putBack();
  };
  holdEl.addEventListener('pointerup', end);
  holdEl.addEventListener('pointercancel', end);
  holdEl.querySelector('.held-x').addEventListener('click', () => putBack());
}

function showNote(id) {
  const n = NOTES[id];
  if (!n) return;
  noteOpen = id;
  noteEl.innerHTML = `<b>${n.title}</b><p>${n.text}</p><div class="rn-row"><button type="button" data-rn="about">More about me on the page</button><button type="button" data-rn="close" aria-label="Close note">Close</button></div>`;
  noteEl.setAttribute('aria-hidden', 'false');
  noteEl.classList.add('on');
}
function hideNote() {
  if (!noteOpen) return false;
  noteOpen = null;
  noteEl.classList.remove('on');
  noteEl.setAttribute('aria-hidden', 'true');
  return true;
}
noteEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rn]');
  if (!b) return;
  if (b.dataset.rn === 'about') post({ type: 'goto', section: 'about' });
  hideNote();
  if (room) room.goHome();
  sceneDirty = true;
});

const glCanvas = document.querySelector('#gl');
const fxCanvas = document.querySelector('#fx');
const tipEl = document.querySelector('#tip');

const TIME_ORDER = ['day', 'golden', 'night'];
const DEG = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

let room = null;
let webglOk = true;
let fallbackTime = 'day';

try {
  room = createRoomScene(glCanvas, { reducedMotion: RM });
} catch {
  webglOk = false;
}

const ascii = new AsciiRenderer(fxCanvas, '"JetBrains Mono", ui-monospace, "SF Mono", monospace');

let asciiOn = false;
let phase = webglOk ? 'ascii' : 'live'; // 'ascii' | 'wipe' | 'live'
let introStart = performance.now();
// The intro clock is held at zero for the first frames: fonts, the scene build and the
// first shader compile used to eat the whole ASCII intro before anything reached the screen
let introHoldFrames = 1;
// ...and it only runs while frames do: a tab loading in the background, a covered window or a long
// stall stops requestAnimationFrame, and the wall clock used to finish the intro unseen in that gap
let introLastFrame = 0;
const INTRO_STALL = 0.35; // a gap longer than this (s) is a stall, not a slow frame
let frozenT = webglOk && params.has('t') ? Math.max(0, Number(params.get('t')) || 0) : null;
let glitchStart = -1;
let glitchSeed = 1;
const GLITCH_DUR = 0.42;

const INTRO_ASCII_END = 0.72;
const INTRO_SHUDDER_END = 0.80;
const INTRO_TOTAL = 1.50;

let forceAsciiDirty = true;
let sceneDirty = true;
let rafId = null;

function drawFallbackBlueprint() {
  const ctx = fxCanvas.getContext('2d');
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const w = window.innerWidth;
  const h = window.innerHeight;
  fxCanvas.width = Math.max(1, Math.round(w * dpr));
  fxCanvas.height = Math.max(1, Math.round(h * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const isDark = fallbackTime === 'night' || asciiOn;
  const stroke = isDark ? 'rgba(241, 235, 225, 0.24)' : 'rgba(25, 24, 22, 0.18)';
  const fill = isDark ? 'rgba(241, 235, 225, 0.05)' : 'rgba(25, 24, 22, 0.035)';
  const labelCol = isDark ? 'rgba(241, 235, 225, 0.48)' : 'rgba(25, 24, 22, 0.42)';

  const mobile = w <= 760;
  const cx = mobile ? w * 0.5 : w * 0.69;
  const cy = mobile ? h * 0.28 : h * 0.5;
  const rw = mobile ? 148 : 220;
  const rh = mobile ? 240 : 360;
  const bayW = rw * 0.27;
  const bayH = rh * 0.48;
  const x0 = cx - rw / 2;
  const y0 = cy - rh / 2;

  ctx.strokeStyle = stroke;
  ctx.fillStyle = fill;
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x0 + rw, y0);
  ctx.lineTo(x0 + rw, y0 + rh);
  // the SW corner is cut on the diagonal
  ctx.lineTo(x0 + rw * 0.32, y0 + rh);
  ctx.lineTo(x0, y0 + rh * 0.85);
  ctx.lineTo(x0, y0 + rh * 0.72);
  ctx.lineTo(x0 - bayW, y0 + rh * 0.72);
  ctx.lineTo(x0 - bayW, y0 + rh * 0.72 - bayH);
  ctx.lineTo(x0, y0 + rh * 0.72 - bayH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const rect = (rx, ry, bw, bh, lbl) => {
    ctx.strokeRect(rx, ry, bw, bh);
    ctx.fillStyle = labelCol;
    ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, rx + bw / 2, ry + bh / 2 + 3.5);
    ctx.fillStyle = fill;
  };
  rect(x0 - bayW + 6, y0 + rh * 0.72 - bayH + 8, bayW + rw * 0.24, bayH - 16, 'bed');
  rect(x0 + 3, y0 + 3, rw * 0.21, rh * 0.23, 'closet');
  rect(x0 + rw * 0.66, y0 + rh * 0.28, rw * 0.30, rh * 0.28, 'dresser');
  rect(x0 + rw * 0.58, y0 + rh * 0.60, rw * 0.38, rh * 0.34, 'desk + 3090');
}

const mac = createMac({
  onClose() {
    // back out of the laptop into the tech corner
    if (room) {
      if (corner) room.setView('corner');
      else room.goHome();
      ui.syncView(room.getActiveView());
    }
    forceAsciiDirty = true;
    sceneDirty = true;
  },
});

/* ---------------- The tech corner: its own POV, with its own things to click ---------------- */
let corner = false;
const tagsEl = document.createElement('div');
tagsEl.className = 'tags';
tagsEl.setAttribute('aria-hidden', 'true');
document.body.appendChild(tagsEl);
let tagsFor = '';

function setCorner(on) {
  on = Boolean(on);
  if (on === corner) return;
  corner = on;
  if (room) {
    room.setCornerMode(on);
    if (!on) {
      room.setStackFocus(null, null);
      room.setHudHover(null);
    }
  }
  ui.syncCorner(on);
  clearHover();
  forceAsciiDirty = true;
  sceneDirty = true;
}

function enterCorner(immediate = false) {
  if (phase !== 'live' && frozenT === null) finishIntroNow();
  setCorner(true);
  if (ui.getCurrent()) ui.closePanel();
  if (room) {
    room.setStackFocus(null, null);
    room.setView('corner', immediate);
    ui.syncView('corner');
  }
  forceAsciiDirty = true;
  sceneDirty = true;
}

function exitCorner() {
  if (!corner) return;
  setCorner(false);
  if (ui.getCurrent()) ui.closePanel();
  if (room) {
    room.goHome();
    ui.syncView(room.getActiveView());
  }
}

function openStack(hoverId, asTour = false, immediate = false) {
  let section = null;
  let tool = null;
  if (hoverId && hoverId.startsWith('sec:')) section = hoverId.slice(4);
  if (hoverId && hoverId.startsWith('tile:')) {
    tool = hoverId.slice(5);
    section = STACK_SECTIONS.find((sec) => sec.items.some((i) => i.id === tool))?.id || null;
  }
  ui.openPanel('stack', asTour, { section, tool });
  if (room) {
    room.setStackFocus(section, tool);
    room.focusSpec(section ? room.sectionFocus(section) : room.HOT.stack, immediate);
    ui.syncView(null);
  }
}

let macTimer = null;
function openMac(immediate = false) {
  if (phase !== 'live') finishIntroNow();
  clearHover();
  setCorner(true);
  if (ui.getCurrent()) ui.closePanel();
  let origin = null;
  if (room) {
    room.focusKey('mac', immediate);
    const f = room.HOT.mac.focus;
    origin = room.getScreenPos(f[0], f[1], f[2]);
    ui.syncView(null);
  }
  forceAsciiDirty = true;
  sceneDirty = true;
  clearTimeout(macTimer);
  // let the camera start flying into the laptop, then the screen "comes up" from it
  macTimer = setTimeout(() => mac.open(origin), immediate || RM ? 0 : 240);
}

const ui = createUI({
  onSelect(key, asTour, hoverId) {
    handleSelect(key, asTour, hoverId);
  },
  onClose() {
    if (room) {
      room.setStackFocus(null, null);
      if (corner) {
        room.setView('corner');
        ui.syncView('corner');
      } else {
        room.goHome();
        ui.syncView(room.getActiveView());
      }
    }
    sceneDirty = true;
  },
  onExitCorner() {
    exitCorner();
  },
  onHudHover(id) {
    if (room) room.setHudHover(id);
    sceneDirty = true;
  },
  onHoverProject(proj) {
    if (room) room.setScreenProject(proj);
    forceAsciiDirty = true;
    sceneDirty = true;
  },
  onSetTime(mode) {
    setTime(mode);
  },
  onToggleAscii() {
    setAscii(!asciiOn);
  },
  onSetAscii(on) {
    setAscii(on);
  },
  onGlitch() {
    glitch();
  },
  onReplay() {
    replay();
  },
  onDownloadAscii(fmt) {
    downloadASCII(fmt);
  },
  onSetView(name) {
    setView(name);
  },
  onOrbitStep(deg) {
    if (!room) return;
    if (phase !== 'live') finishIntroNow();
    room.orbitBy(deg * DEG, 0);
    ui.syncView(null);
    forceAsciiDirty = true;
    sceneDirty = true;
  },
  onZoomStep(factor) {
    if (!room) return;
    if (phase !== 'live') finishIntroNow();
    room.setZoom(room.goal.zoom * factor);
    forceAsciiDirty = true;
    sceneDirty = true;
  },
});

function getCurrentTime() {
  return room ? room.getTime() : fallbackTime;
}

function setView(name, immediate = false) {
  if (!room) return false;
  if (phase !== 'live' && frozenT === null) finishIntroNow();
  if (name === 'corner') {
    enterCorner(immediate);
    return true;
  }
  if (corner) {
    setCorner(false);
    if (ui.getCurrent()) ui.closePanel();
  }
  const ok = room.setView(name, immediate);
  if (ok) {
    ui.syncView(name);
    forceAsciiDirty = true;
    sceneDirty = true;
  }
  return ok;
}

function orbit(azDeg, elevDeg, zoomVal, immediate = false) {
  if (!room) return;
  if (phase !== 'live' && frozenT === null) finishIntroNow();
  const azRad = typeof azDeg === 'number' ? azDeg * DEG : undefined;
  const elevRad = typeof elevDeg === 'number' ? elevDeg * DEG : undefined;
  room.setOrbit(azRad, elevRad, zoomVal, immediate);
  ui.syncView(null);
  forceAsciiDirty = true;
  sceneDirty = true;
}

function handleSelect(key, asTour = false, hoverId = null) {
  if (hoverId && room && room.canInspect(hoverId)) {
    if (phase !== 'live') finishIntroNow();
    hideNote();
    if (ui.getCurrent()) ui.closePanel();
    holdThing(hoverId);
    return;
  }
  if (EMBED) {
    if (hoverId && NOTES[hoverId]) {
      if (phase !== 'live') finishIntroNow();
      if (ui.getCurrent()) ui.closePanel();
      if (room) room.focusKey(key, false, hoverId);
      showNote(hoverId);
      forceAsciiDirty = true;
      sceneDirty = true;
      return;
    }
    if (PORTALS[key]) {
      hideNote();
      post({ type: 'goto', section: PORTALS[key] });
      return;
    }
  }
  hideNote();
  if (key === 'corner') {
    enterCorner();
    return;
  }
  if (key === 'mac') {
    openMac();
    return;
  }
  if (key === 'window') {
    const idx = TIME_ORDER.indexOf(getCurrentTime());
    setTime(TIME_ORDER[(idx + 1) % TIME_ORDER.length]);
    return;
  }
  if (key === 'apple') {
    setAscii(!asciiOn);
    return;
  }
  if (room && !room.HOT[key]) return;
  if (phase !== 'live') finishIntroNow();
  setCorner(CORNER_KEYS.has(key));
  if (key === 'stack') {
    openStack(hoverId, asTour);
    forceAsciiDirty = true;
    sceneDirty = true;
    return;
  }
  ui.openPanel(key, asTour);
  if (room) {
    room.focusKey(key, false, hoverId);
    ui.syncView(null);
  }
  forceAsciiDirty = true;
  sceneDirty = true;
}

function open(key, asTour = false) {
  handleSelect(key, asTour);
}

function close() {
  if (putBack()) return;
  if (hideNote()) {
    if (room && !corner) room.goHome();
    sceneDirty = true;
    return;
  }
  if (mac.isOpen()) {
    mac.close();
    return;
  }
  if (!ui.getCurrent() && corner) {
    exitCorner();
    return;
  }
  ui.closePanel();
  if (room && !corner) {
    room.goHome();
    ui.syncView(room.getActiveView());
  }
  forceAsciiDirty = true;
  sceneDirty = true;
}

function setTime(mode, immediate = false) {
  if (!TIME_ORDER.includes(mode)) return;
  fallbackTime = mode;
  if (room) room.setTime(mode, immediate);
  ui.syncTime(mode);
  post({ type: 'time', mode });
  if (!webglOk) drawFallbackBlueprint();
  forceAsciiDirty = true;
  sceneDirty = true;
}

function setAscii(on) {
  asciiOn = Boolean(on);
  ui.syncAscii(asciiOn);
  if (!webglOk) {
    drawFallbackBlueprint();
    return;
  }
  if (asciiOn) {
    if (phase !== 'live') finishIntroNow();
    forceAsciiDirty = true;
    sceneDirty = true;
  } else if (phase === 'live' && glitchStart < 0) {
    ascii.clear();
    sceneDirty = true;
  }
}

function glitch() {
  if (!webglOk) return;
  if (phase !== 'live') finishIntroNow();
  glitchStart = performance.now();
  glitchSeed = (Math.random() * 1e9) >>> 0;
  forceAsciiDirty = true;
  sceneDirty = true;
}

function finishIntroNow() {
  frozenT = null;
  phase = 'live';
  glCanvas.style.clipPath = '';
  glCanvas.style.zIndex = '';
  fxCanvas.style.opacity = '1';
  document.body.classList.add('ready');
  post({ type: 'phase', phase: 'live' });
  if (webglOk && !asciiOn) ascii.clear();
  if (!webglOk) drawFallbackBlueprint();
  forceAsciiDirty = true;
  sceneDirty = true;
}

function replay() {
  if (!webglOk) return;
  if (ui.getCurrent()) ui.closePanel();
  setAscii(false);
  room.goHome(true);
  ui.syncView('overview');
  frozenT = null;
  phase = RM ? 'live' : 'ascii';
  introStart = performance.now();
  introLastFrame = 0;
  document.body.classList.remove('ready');
  glCanvas.style.zIndex = '';
  glCanvas.style.clipPath = 'circle(0px at 50% 50%)';
  fxCanvas.style.opacity = '1';
  sceneDirty = true;
  if (RM) finishIntroNow();
}

function ensureAsciiFrame() {
  if (!webglOk || !room) return;
  room.placeCamera(Boolean(ui.getCurrent()));
  room.render();
  ascii.render(glCanvas, { fontSize: 9, bg: '#121316', fillBg: true });
}

function exportASCII(format = 'txt') {
  if (!webglOk) return '';
  if (!ascii.lastFrame || !asciiOn) {
    ensureAsciiFrame();
    if (!asciiOn && phase === 'live') {
      ascii.clear();
    }
  }
  if (format === 'svg') return ascii.exportSvg();
  if (format === 'png') return ascii.exportPngDataUrl();
  return ascii.exportTxt();
}

function downloadASCII(format = 'txt') {
  if (!webglOk) return;
  ensureAsciiFrame();
  const out = format === 'svg'
    ? ascii.exportSvg()
    : format === 'png'
      ? ascii.exportPngDataUrl()
      : ascii.exportTxt();
  if (!asciiOn && phase === 'live') ascii.clear();
  triggerDownload(out, format);
}

function triggerDownload(payload, format) {
  const a = document.createElement('a');
  if (format === 'png') {
    a.href = payload;
    a.download = 'jake-room-ascii.png';
    a.click();
    return;
  }
  const mime = format === 'svg' ? 'image/svg+xml;charset=utf-8' : 'text/plain;charset=utf-8';
  const blob = new Blob([payload], { type: mime });
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = `jake-room-ascii.${format}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------------- WebGL Context Lost Graceful Recovery ---------------- */
glCanvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  webglOk = false;
  stopLoop();
  finishIntroNow();
});

/* ---------------- Pointer Orbit, Pinch Zoom, Click-vs-Drag & Picking ---------------- */
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let pointerIn = false;
let hoveredHit = null; // { hot, hoverId, tip }
// In the site's hero the whole room is one target: hover outlines it, a click steps inside, a drag turns it
const isPreview = () => EMBED && embedMode === 'preview';
let overModel = false;
let outlineAmt = 0;
let previewHome = null;
const PREVIEW_SWING = 0.75;
// the hover raycast runs when the pointer moves (at most every 50ms), not every frame
let previewRayDirty = true;
let lastPreviewRay = 0;
// the sway's own clock: it holds while the pointer is on the room, so the room keeps still under it
let swayClock = 0;

const activePointers = new Map(); // pointerId -> { x, y }
let dragId = null;
let downX = 0;
let downY = 0;
let lastX = 0;
let lastY = 0;
let totalTravel = 0;
let isDragging = false;
let wasMultiTouch = false;
let pinchDist = 0;
let velAz = 0;
let velElev = 0;
let lastMoveTime = 0;

function updateMouseNDC(clientX, clientY) {
  mouse.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
  previewRayDirty = true;
  if (room && !isDragging && !isPreview()) {
    room.parGoal.set(mouse.x, mouse.y);
  }
  tipEl.style.left = `${clientX}px`;
  tipEl.style.top = `${clientY}px`;
}

function clearHover() {
  if (overModel) {
    overModel = false;
    glCanvas.classList.remove('pointing');
    sceneDirty = true;
  }
  if (!hoveredHit) return;
  hoveredHit = null;
  glCanvas.classList.remove('pointing');
  tipEl.classList.remove('on');
}

function formatTooltip(hit) {
  if (!hit) return '';
  if (hit.hot === 'apple') {
    return asciiOn ? 'Apple · Back to colour' : 'Apple · ASCII mode';
  }
  if (hit.hot === 'window') {
    const next = TIME_ORDER[(TIME_ORDER.indexOf(getCurrentTime()) + 1) % TIME_ORDER.length];
    return `Bay Window · Shift light → ${next}`;
  }
  const label = hit.tip || room?.HOT[hit.hot]?.label || '';
  const cap = heldCaption(hit.hoverId);
  if (cap) return cap[0];
  if (EMBED && PORTALS[hit.hot] && !NOTES[hit.hoverId]) {
    return `${label.split(' · ')[0]} → ${PORTAL_NAMES[PORTALS[hit.hot]]}`;
  }
  if (EMBED && NOTES[hit.hoverId]) return NOTES[hit.hoverId].title;
  return label;
}

function pickObject(force = false) {
  if (!room) return null;
  if (isPreview()) {
    let over = false;
    if ((pointerIn || force) && (!isDragging || force) && phase === 'live') {
      const now = performance.now();
      if (!force && !(previewRayDirty && now - lastPreviewRay > 50) && now - lastPreviewRay < 300) return null;
      previewRayDirty = false;
      lastPreviewRay = now;
      raycaster.setFromCamera(mouse, room.camera);
      over = room.overRoom(raycaster);
    }
    if (over !== overModel) {
      overModel = over;
      glCanvas.classList.toggle('pointing', over);
      sceneDirty = true;
    }
    return null;
  }
  if (isDragging && !force) {
    clearHover();
    return null;
  }
  let hit = null;
  if ((pointerIn || force) && phase === 'live' && !ui.isTuneOpen() && !mac.isOpen()) {
    raycaster.setFromCamera(mouse, room.camera);
    hit = room.pick(raycaster);
  }
  const prevKey = hoveredHit ? `${hoveredHit.hot}|${hoveredHit.hoverId}|${hoveredHit.tip}` : '';
  const nextKey = hit ? `${hit.hot}|${hit.hoverId}|${hit.tip}` : '';
  if (nextKey !== prevKey) {
    hoveredHit = hit;
    glCanvas.classList.toggle('pointing', Boolean(hit) && !isDragging);
    const label = formatTooltip(hit);
    tipEl.textContent = label;
    tipEl.classList.toggle('on', Boolean(label) && !isDragging);
    forceAsciiDirty = true;
    sceneDirty = true;
  }
  return hit;
}

function getPinchDistance() {
  const pts = [...activePointers.values()];
  if (pts.length < 2) return 0;
  return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
}

glCanvas.addEventListener('pointerdown', (e) => {
  if (!room) return;
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  if (ui.isTuneOpen()) ui.closeTune();

  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  try { glCanvas.setPointerCapture(e.pointerId); } catch {}

  if (activePointers.size === 1) {
    dragId = e.pointerId;
    downX = lastX = e.clientX;
    downY = lastY = e.clientY;
    totalTravel = 0;
    isDragging = false;
    wasMultiTouch = false;
    velAz = 0;
    velElev = 0;
    lastMoveTime = performance.now();
    pointerIn = true;
    updateMouseNDC(e.clientX, e.clientY);
  } else if (activePointers.size === 2) {
    wasMultiTouch = true;
    isDragging = true;
    pinchDist = getPinchDistance();
    clearHover();
    glCanvas.classList.add('grabbing');
  }
});

let lastInput = -1e9;   // the last pointer or key here: a still room answers it at once
['pointermove', 'pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, () => { lastInput = performance.now(); }, { passive: true, capture: true }));
glCanvas.addEventListener('pointermove', (e) => {
  if (!room) return;
  if (activePointers.has(e.pointerId)) {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }

  // Two-finger touch pinch zoom
  if (activePointers.size === 2) {
    const dist = getPinchDistance();
    if (pinchDist > 4 && dist > 4 && !isPreview()) {
      room.setZoom(room.goal.zoom * (dist / pinchDist));
      forceAsciiDirty = true;
      sceneDirty = true;
    }
    pinchDist = dist;
    return;
  }

  pointerIn = true;
  updateMouseNDC(e.clientX, e.clientY);

  if (dragId === e.pointerId && activePointers.size === 1) {
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    totalTravel = Math.max(totalTravel, Math.hypot(e.clientX - downX, e.clientY - downY));

    if (!isDragging && totalTravel >= 6) {
      isDragging = true;
      // the hero's slow sway stops for good once someone takes hold of the room
      if (isPreview()) swayBase = null;
      if (phase !== 'live' && frozenT === null) finishIntroNow();
      clearHover();
      glCanvas.classList.add('grabbing');
      ui.syncView(null);
    }

    if (isDragging) {
      const now = performance.now();
      const dtMs = Math.max(8, now - lastMoveTime);
      lastMoveTime = now;

      const dAz = -dx * 0.0072;
      const dElev = dy * 0.0052;
      room.orbitBy(dAz, dElev);
      clampPreviewOrbit();

      const scale = 16 / dtMs;
      velAz = velAz * 0.55 + dAz * scale * 0.45;
      velElev = velElev * 0.55 + dElev * scale * 0.45;
      forceAsciiDirty = true;
      sceneDirty = true;
    }
  } else {
    sceneDirty = true;
  }
});

// In the hero the room only swings so far either way, so it never turns into the copy beside it
function clampPreviewOrbit() {
  if (!isPreview() || previewHome === null || !room) return;
  room.goal.az = THREE.MathUtils.clamp(room.goal.az, previewHome - PREVIEW_SWING, previewHome + PREVIEW_SWING);
}

function onPointerEnd(e) {
  const wasTracked = activePointers.has(e.pointerId) && e.type !== 'pointercancel';
  activePointers.delete(e.pointerId);
  try { glCanvas.releasePointerCapture(e.pointerId); } catch {}

  if (activePointers.size < 2) {
    pinchDist = 0;
  }

  if (dragId === e.pointerId) {
    const wasClick = wasTracked && !wasMultiTouch && !isDragging && totalTravel < 6;
    const endedDrag = isDragging && !wasMultiTouch;

    dragId = null;
    isDragging = false;
    glCanvas.classList.remove('grabbing');

    if (endedDrag && room) {
      // Gentle damped inertial coast after releasing an orbit flick
      const coastAz = THREE.MathUtils.clamp(velAz * 4.5, -0.42, 0.42);
      const coastElev = THREE.MathUtils.clamp(velElev * 2.8, -0.14, 0.14);
      room.orbitBy(coastAz, coastElev);
      clampPreviewOrbit();
      forceAsciiDirty = true;
      sceneDirty = true;
    } else if (wasClick) {
      if (phase !== 'live' && frozenT === null) {
        finishIntroNow();
        return;
      }
      updateMouseNDC(e.clientX, e.clientY);
      if (isPreview()) {
        pointerIn = true;
        pickObject(true);
        if (overModel) {
          clearHover();
          post({ type: 'enter' });
        }
        return;
      }
      const hit = pickObject(true);
      if (hit) {
        handleSelect(hit.hot, false, hit.hoverId);
      } else if (ui.getCurrent()) {
        close();
      }
    }
  }

  if (activePointers.size === 0) {
    wasMultiTouch = false;
  }
}

glCanvas.addEventListener('pointerup', onPointerEnd);
glCanvas.addEventListener('pointercancel', onPointerEnd);

glCanvas.addEventListener('pointerleave', () => {
  if (isDragging) return;
  pointerIn = false;
  if (room) room.parGoal.set(0, 0);
  sceneDirty = true;
  clearHover();
});

// Mouse wheel & trackpad pinch zoom
glCanvas.addEventListener('wheel', (e) => {
  if (!room) return;
  // in the hero the wheel belongs to the page: let it scroll
  if (isPreview()) return;
  e.preventDefault();
  if (phase !== 'live' && frozenT === null) finishIntroNow();
  const sensitivity = e.ctrlKey ? 0.0085 : 0.0014;
  const factor = Math.exp(-e.deltaY * sensitivity);
  room.setZoom(room.goal.zoom * factor);
  forceAsciiDirty = true;
  sceneDirty = true;
}, { passive: false });

window.addEventListener('pointerdown', (e) => {
  if (phase !== 'live' && frozenT === null && e.target !== glCanvas) {
    finishIntroNow();
  }
});

/* ---------------- Smooth Keyboard Orbit + Shortcuts ---------------- */
const keysHeld = new Set();

window.addEventListener('keydown', (e) => {
  if (mac.isOpen()) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  if (e.key === 'Escape' && held) {
    putBack();
    return;
  }
  if (e.key === 'Escape') {
    if (EMBED && noteOpen) {
      close();
    } else if (EMBED && !ui.getCurrent() && !corner && embedMode === 'inside') {
      post({ type: 'exit' });
    } else if (ui.isTuneOpen()) {
      ui.closeTune();
    } else if (ui.getCurrent()) {
      close();
    } else if (corner) {
      exitCorner();
    } else if (phase !== 'live' && frozenT === null) {
      finishIntroNow();
    }
    return;
  }

  if (ui.getCurrent() && ui.isTouring()) {
    if (e.key === 'ArrowRight') {
      const i = TOUR.indexOf(ui.getCurrent());
      if (i >= 0 && i < TOUR.length - 1) open(TOUR[i + 1], true);
      else close();
      return;
    }
    if (e.key === 'ArrowLeft') {
      const i = TOUR.indexOf(ui.getCurrent());
      if (i > 0) open(TOUR[i - 1], true);
      return;
    }
  }

  const lower = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'q', 'e'].includes(lower)) {
    e.preventDefault();
    if (phase !== 'live' && frozenT === null) finishIntroNow();
    keysHeld.add(lower);
    ui.syncView(null);
    sceneDirty = true;
    return;
  }

  if (lower === '0') {
    if (ui.getCurrent() || corner) close();
    else setView('overview');
  } else if (lower === '+' || lower === '=') {
    if (room) {
      room.setZoom(room.goal.zoom * 1.14);
      forceAsciiDirty = true;
      sceneDirty = true;
    }
  } else if (lower === '-' || lower === '_') {
    if (room) {
      room.setZoom(room.goal.zoom / 1.14);
      forceAsciiDirty = true;
      sceneDirty = true;
    }
  } else if (lower === 'a') {
    setAscii(!asciiOn);
  } else if (lower === 'g') {
    glitch();
  }
});

window.addEventListener('keyup', (e) => {
  const lower = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  keysHeld.delete(lower);
});

window.addEventListener('blur', () => {
  keysHeld.clear();
  activePointers.clear();
  dragId = null;
  isDragging = false;
  glCanvas.classList.remove('grabbing');
});

/* ---------------- Resize & URL Init ---------------- */
function onResize() {
  if (room) {
    room.resize();
    ascii.resize(window.innerWidth, window.innerHeight);
  } else {
    drawFallbackBlueprint();
  }
  forceAsciiDirty = true;
  sceneDirty = true;
}
window.addEventListener('resize', onResize);
onResize();

const initTime = params.get('time');
if (initTime && TIME_ORDER.includes(initTime)) {
  setTime(initTime, true);
} else {
  setTime('day', true);
}

const shouldSkip = !webglOk || RM || params.has('skip') || params.has('open') || params.get('view') === 'ascii';
if (shouldSkip && frozenT === null) {
  finishIntroNow();
}

if (params.get('view') === 'ascii') {
  setAscii(true);
}

const initOpen = params.get('open');
if (initOpen === 'mac') {
  openMac(true);
} else if (initOpen === 'corner') {
  enterCorner(true);
} else if (initOpen && initOpen.startsWith('stack')) {
  // ?open=stack, ?open=stack:sec:models, ?open=stack:tile:claude
  setCorner(true);
  openStack(initOpen.includes(':') ? initOpen.slice(6) : null, false, true);
} else if (initOpen && (!room || room.HOT[initOpen])) {
  open(initOpen, false);
  if (room) {
    room.focusKey(initOpen, true);
  }
}

/* ---------------- Quality governor: a weak machine gets fewer pixels, not a slideshow ----------------
   Watches the real frame interval. Slower than 25 fps for over a second: drop the pixel ratio a step.
   Plenty of headroom for 5 s: step back up. The step is remembered for the next visit. */
const DPR0 = Math.min(1.5, window.devicePixelRatio || 1);
const Q_STEPS = [DPR0, 1, 0.75, 0.55].filter((v, i, a) => v <= DPR0 && a.indexOf(v) === i);
let qStep = 0;
try { qStep = Math.min(Q_STEPS.length - 1, Math.max(0, Number(localStorage.getItem('jm-room-q')) || 0)); } catch {}
let qEwma = 1 / 60, qSlow = 0, qFast = 0, qGrace = 1.5;
// No GPU at all (SwiftShader, llvmpipe, Microsoft Basic Render): every draw call runs on the CPU, and fewer
// pixels barely help. Then the room holds still and draws only when something changes.
let still = (() => {
  if (params.has('still')) return true;
  try {
    const gl = room && room.renderer.getContext();
    const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
    const name = gl ? String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : '';
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch { return false; }
})();
try { if (localStorage.getItem('jm-room-still') === '1') still = true; } catch {}
function applyQuality() {
  if (!room) return;
  room.renderer.setPixelRatio(Q_STEPS[qStep]);
  room.resize();
  sceneDirty = true;
  try { localStorage.setItem('jm-room-q', String(qStep)); } catch {}
}
function govern(dt) {
  if (phase !== 'live') return;                  // the intro is a one-off; judge the room itself
  if (still) return;                             // holding still: it only draws on demand, nothing to judge
  if (qGrace > 0) { qGrace -= dt; return; }      // after a start or resume, let it settle first
  qEwma += (dt - qEwma) * 0.12;
  if (qEwma > 0.04) { qSlow += dt; qFast = 0; } else if (qEwma < 0.018) { qFast += dt; qSlow = 0; } else { qSlow = 0; qFast = 0; }
  if (qSlow > 1.2 && qStep < Q_STEPS.length - 1) { qStep++; applyQuality(); qSlow = 0; qGrace = 1; qEwma = 1 / 30; }
  else if (qSlow > 1.2 && !still) {
    // already at the fewest pixels and still slow: hold still
    still = true; qSlow = 0;
    try { localStorage.setItem('jm-room-still', '1'); } catch {}
  }
  else if (qFast > 5 && qStep > 0) { qStep--; applyQuality(); qFast = 0; qGrace = 1; }
}
if (qStep) applyQuality();                       // start where the last visit ended up

/* ---------------- Main Loop: True Visibility Pause + Clean Idle Throttling ---------------- */
let lastTime = performance.now();
let lastRender = 0;
let lastAsciiRender = 0;

function startLoop() {
  if (!webglOk || !room || rafId !== null || document.hidden) return;
  lastTime = performance.now();
  qGrace = Math.max(qGrace, 0.6);
  rafId = requestAnimationFrame(tick);
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopLoop();
  } else {
    sceneDirty = true;
    startLoop();
  }
});

function tick(now) {
  rafId = null;
  if (document.hidden || !webglOk || !room) return;
  rafId = requestAnimationFrame(tick);

  const rawDt = Math.max(0.001, (now - lastTime) / 1000);
  const dt = Math.min(0.05, rawDt);
  lastTime = now;
  govern(Math.min(0.25, rawDt));

  // Apply smooth held keyboard orbit keys
  let keyOrbiting = false;
  if (keysHeld.size > 0) {
    const azSpeed = 1.65;
    const elevSpeed = 0.95;
    let dAz = 0;
    let dElev = 0;
    if (keysHeld.has('ArrowLeft') || keysHeld.has('q')) dAz += azSpeed * dt;
    if (keysHeld.has('ArrowRight') || keysHeld.has('e')) dAz -= azSpeed * dt;
    if (keysHeld.has('ArrowUp')) dElev += elevSpeed * dt;
    if (keysHeld.has('ArrowDown')) dElev -= elevSpeed * dt;
    if (dAz !== 0 || dElev !== 0) {
      room.orbitBy(dAz, dElev);
      keyOrbiting = true;
      forceAsciiDirty = true;
      sceneDirty = true;
    }
  }

  // In the page's hero the room breathes: a slow sway around the overview
  const swaying = EMBED && embedMode === 'preview' && phase === 'live' && !RM && !still && swayBase !== null && !overModel;
  if (swaying) {
    swayClock += dt;
    room.goal.az = swayBase + Math.sin(swayClock * 0.16) * 0.055;
  }

  // Smooth damped ease for target, azimuth, elevation, zoom & micro-parallax
  const camEase = RM ? 1.0 : 1 - Math.pow(0.0005, dt * 0.92);
  const prevZoom = room.view.zoom;
  const prevAz = room.view.az;
  const prevElev = room.view.elev;
  const distBefore = room.view.target.distanceTo(room.goal.target);

  room.view.target.lerp(room.goal.target, camEase);
  room.view.az += (room.goal.az - room.view.az) * camEase;
  room.view.elev += (room.goal.elev - room.view.elev) * camEase;
  room.view.zoom += (room.goal.zoom - room.view.zoom) * camEase;
  if (!RM) {
    room.par.lerp(room.parGoal, 1 - Math.pow(0.015, dt * 0.65));
  }

  // in the hero the walls stay as they are at the overview: turning the room there never drops or
  // raises a wall, so the shadows (baked only when walls settle) never go stale mid-drag
  const wallsMoving = room.updateWalls(dt, false, isPreview() && previewHome !== null ? previewHome : null);
  const hoverMoving = room.updateHover(dt, hoveredHit?.hoverId ?? null, ui.getCurrent());

  const cameraSettled =
    !isDragging &&
    !keyOrbiting &&
    !wallsMoving &&
    distBefore < 0.0008 &&
    Math.abs(room.goal.az - prevAz) < 0.0008 &&
    Math.abs(room.goal.elev - prevElev) < 0.0008 &&
    Math.abs(room.goal.zoom - prevZoom) < 0.0008 &&
    room.par.distanceTo(room.parGoal) < 0.002 &&
    !hoverMoving;

  // the hero's sway is a slow drift: it doesn't need 60 fps, so it idles like a settled camera
  const swaySettled =
    swaying && !isDragging && !keyOrbiting && !wallsMoving && distBefore < 0.0008 &&
    Math.abs(room.goal.elev - prevElev) < 0.0008 && Math.abs(room.goal.zoom - prevZoom) < 0.0008 &&
    room.par.distanceTo(room.parGoal) < 0.002 && !hoverMoving;

  const glitchActive = glitchStart >= 0 && (now - glitchStart) / 1000 < GLITCH_DUR;
  if (glitchStart >= 0 && !glitchActive) {
    glitchStart = -1;
    if (phase === 'live' && !asciiOn) ascii.clear();
    sceneDirty = true;
  }

  const holding = room.inspecting();
  if (holding) sceneDirty = true;
  // Under prefers-reduced-motion when settled, skip redundant WebGL redraws completely
  if ((RM || still) && phase === 'live' && cameraSettled && !glitchActive && !sceneDirty && !forceAsciiDirty) {
    pickObject();
    return;
  }
  // still: a texture arriving or a hover is picked up a few times a second, not every frame (each draw costs
  // hundreds of ms on the CPU, and the scene streams in pieces). A drag or arrow keys still draw every frame.
  if (still && phase === 'live' && !holding && !isDragging && !keyOrbiting && now - lastRender < (now - lastInput < 600 ? 120 : 1500)) return;

  // Idle throttle: 60fps when interacting/orbiting/transitioning, ~24fps when settled
  const idle = phase === 'live' && (cameraSettled || swaySettled) && !glitchActive && !forceAsciiDirty && !sceneDirty;
  const minInterval = idle ? (cameraSettled ? 42 : 40) : 0;
  if (minInterval > 0 && now - lastRender < minInterval) return;
  lastRender = now;
  sceneDirty = false;

  if (introHoldFrames > 0) {
    introHoldFrames--;
    if (phase !== 'live' && frozenT === null) introStart = now;
  }
  if (phase !== 'live' && frozenT === null) {
    // a slow machine still plays the intro in real time; only the stall itself is skipped
    if (introLastFrame && now - introLastFrame > INTRO_STALL * 1000) introStart += now - introLastFrame - 50;
    introLastFrame = now;
  }
  const s = frozenT !== null ? frozenT : (now - introStart) / 1000;
  const t = frozenT !== null ? frozenT : now / 1000;

  let ambScale = 1.0;
  if (phase !== 'live' || frozenT !== null) {
    if (s < INTRO_SHUDDER_END) {
      phase = 'ascii';
      ambScale = 0.78;
      document.body.classList.remove('ready');
      glCanvas.style.clipPath = 'circle(0px at 50% 50%)';
    } else if (s < INTRO_TOTAL) {
      phase = 'wipe';
      const k = (s - INTRO_SHUDDER_END) / (INTRO_TOTAL - INTRO_SHUDDER_END);
      ambScale = 0.78 + 0.22 * Math.min(1, k * 1.4);
    } else {
      if (frozenT === null) finishIntroNow();
      else {
        phase = 'live';
        glCanvas.style.clipPath = '';
        document.body.classList.add('ready');
      }
    }
  }

  room.stepLighting(dt, ambScale);
  if (room.placeCamera(Boolean(ui.getCurrent()))) sceneDirty = true;
  room.animate(t, dt, hoveredHit?.hot ?? null, ui.getCurrent());
  pickObject();
  {
    const want = isPreview() && overModel && !isDragging && !asciiOn ? 1 : 0;
    // a drag drops the outline at once: no mask passes while the room is turning
    const next = RM || isDragging ? want : outlineAmt + (want - outlineAmt) * Math.min(1, dt * 16);
    outlineAmt = Math.abs(want - next) < 0.01 ? want : next;
    if (outlineAmt !== want) sceneDirty = true;
    room.setOutline(outlineAmt, getCurrentTime() === 'night' ? 0xf3ede3 : 0x191816);
  }
  room.render();
  updateTags(distBefore < 0.01 && Math.abs(room.goal.zoom - room.view.zoom) < 0.02);

  if (phase === 'ascii') {
    glCanvas.style.zIndex = '';
    fxCanvas.style.opacity = '1';
    const isShudder = s >= INTRO_ASCII_END && s < INTRO_SHUDDER_END;
    const fs = s < 0.22 ? 18 : s < 0.46 ? 12 : 9;
    ascii.render(glCanvas, {
      fontSize: fs,
      bg: '#121316',
      fillBg: true,
      invert: isShudder,
      fade: Math.min(1, 0.55 + s * 2.2),
      shudder: isShudder ? 1.0 : 0,
      seed: isShudder ? 90210 : 1,
    });
  } else if (phase === 'wipe') {
    const k = Math.min(1, (s - INTRO_SHUDDER_END) / (INTRO_TOTAL - INTRO_SHUDDER_END));
    const ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const [wx, wy] = room.getWindowScreenPos();
    const radius = ease * Math.hypot(window.innerWidth, window.innerHeight) * 1.08;
    glCanvas.style.zIndex = '3';
    glCanvas.style.clipPath = `circle(${radius.toFixed(1)}px at ${wx.toFixed(1)}px ${wy.toFixed(1)}px)`;
    if (k > 0.25 && !document.body.classList.contains('ready')) {
      document.body.classList.add('ready');
      post({ type: 'phase', phase: 'wipe' });
    }

    if (!ascii.lastFrame || frozenT !== null) {
      ascii.render(glCanvas, { fontSize: 9, bg: '#121316', fillBg: true });
    }
    fxCanvas.style.opacity = '1';
  } else {
    glCanvas.style.zIndex = '';
    fxCanvas.style.opacity = '1';
    if (glitchActive) {
      const p = (now - glitchStart) / 1000 / GLITCH_DUR;
      if (asciiOn) {
        ascii.render(glCanvas, {
          fontSize: 9,
          bg: '#121316',
          fillBg: true,
          invert: p > 0.20 && p < 0.32,
          shudder: Math.sin(p * Math.PI),
          seed: glitchSeed + Math.floor(p * 12),
        });
      } else {
        ascii.renderGlitchBurst(glCanvas, p, glitchSeed + Math.floor(p * 14));
      }
      forceAsciiDirty = false;
    } else if (asciiOn) {
      const asciiInterval = (cameraSettled && !forceAsciiDirty) ? 100 : 42;
      if (forceAsciiDirty || now - lastAsciiRender >= asciiInterval) {
        ascii.render(glCanvas, { fontSize: 9, bg: '#121316', fillBg: true });
        lastAsciiRender = now;
        forceAsciiDirty = false;
      }
    } else {
      // plain 3D: nothing for the ASCII layer to catch up on (setAscii marks it again when it turns on).
      // Left set, it kept the loop from ever counting as idle, so the room drew every frame.
      forceAsciiDirty = false;
    }
  }
}

function updateTags(settled) {
  const opts = ui.getOpts();
  const sec = corner && ui.getCurrent() === 'stack' && !asciiOn && !mac.isOpen() ? opts.section : null;
  if (!sec || !room) {
    if (tagsFor) {
      tagsEl.classList.remove('on');
      tagsFor = '';
    }
    return;
  }
  const tags = room.getTileTags(sec);
  if (tagsFor !== sec) {
    tagsEl.innerHTML = tags.map((t) => `<span data-t="${t.id}">${t.name.replace(/[&<>"]/g, '')}</span>`).join('');
    tagsFor = sec;
  }
  const els = tagsEl.children;
  tags.forEach((t, i) => {
    const el = els[i];
    if (!el) return;
    // stagger every other tag so neighbouring names never collide
    el.style.transform = `translate(${t.x.toFixed(1)}px, ${(t.y + (i % 2 ? 20 : 0)).toFixed(1)}px) translateX(-50%)`;
    el.classList.toggle('sel', t.id === opts.tool);
  });
  tagsEl.classList.toggle('on', settled && tags.length > 0);
}

function setEmbedMode(mode) {
  if (!EMBED || (mode !== 'preview' && mode !== 'inside')) return;
  embedMode = mode;
  document.body.classList.toggle('preview', mode === 'preview');
  if (room) {
    room.setCentered(mode === 'inside');
    if (mode === 'inside' && room.getActiveView() === 'overview') room.setView('overview');
  }
  if (mode === 'preview') {
    putBack();
    hideNote();
    if (mac.isOpen()) mac.close();
    if (ui.getCurrent()) ui.closePanel();
    if (corner) setCorner(false);
    clearHover();
    if (room) {
      room.goHome();
      swayBase = previewHome = room.goal.az;
      room.parGoal.set(0, 0);
    }
  } else {
    if (phase !== 'live' && frozenT === null) finishIntroNow();
    if (room) {
      if (swayBase !== null) room.goal.az = swayBase;
      swayBase = null;
    }
  }
  forceAsciiDirty = true;
  sceneDirty = true;
}

if (EMBED) {
  window.addEventListener('message', (e) => {
    const m = e.data;
    if (!m || m.src !== 'page') return;
    if (m.type === 'mode') setEmbedMode(m.mode);
    else if (m.type === 'pointer' && room && embedMode === 'preview') {
      room.parGoal.set(Math.max(-1, Math.min(1, m.x)), Math.max(-1, Math.min(1, m.y)));
      sceneDirty = true;
    } else if (m.type === 'pause') stopLoop();
    else if (m.type === 'resume') {
      // a still room kept its last frame through the pause: nothing to redraw until something changes
      if (!still) sceneDirty = true;
      startLoop();
    } else if (m.type === 'time') setTime(m.mode);
    else if (m.type === 'skip' && phase !== 'live') finishIntroNow();
    else if (m.type === 'ping' && booted) post({ type: 'hello', webgl: webglOk, time: getCurrentTime() });
    else if (m.type === 'open' && embedMode === 'inside') {
      if (m.key === 'corner') enterCorner();
      else handleSelect(m.key);
    }
    else if (m.type === 'frame' && room) {
      room.setFrame(m.rect);
      if (embedMode === 'preview' && !ui.getCurrent()) {
        room.goHome(phase !== 'live');
        swayBase = previewHome = room.goal.az;
      }
      forceAsciiDirty = true;
      sceneDirty = true;
    }
  });
}

function boot() {
  // Start rendering immediately—never block the first ASCII frame on font loading.
  if (room) {
    room.setScreenProject(null);
    if (EMBED) swayBase = previewHome = room.goal.az;
    startLoop();
  } else {
    finishIntroNow();
  }
  booted = true;
  post({ type: 'hello', webgl: webglOk, time: getCurrentTime() });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      ascii.clearCache();
      forceAsciiDirty = true;
      sceneDirty = true;
    }).catch(() => {});
  }
}
let booted = false;
boot();

window.__room = {
  quality: () => ({ step: qStep, dpr: Q_STEPS[qStep], ewma: +(qEwma * 1000).toFixed(1), still }),
  renderInfo: () => (room ? {
    calls: room.renderer.info.render.calls,
    triangles: room.renderer.info.render.triangles,
    geometries: room.renderer.info.memory.geometries,
    textures: room.renderer.info.memory.textures,
  } : null),
  debug: params.has('debug') ? { room, THREE, ui } : undefined,
  open,
  select: handleSelect,
  close,
  orbit,
  setView,
  setTime,
  setAscii,
  glitch,
  exportASCII,
  replay,
  state() {
    const azDeg = room ? Math.round((((room.view.az * RAD2DEG) % 360) + 540) % 360 - 180) : 0;
    const elevDeg = room ? Math.round(room.view.elev * RAD2DEG) : 0;
    return {
      webgl: webglOk,
      phase,
      time: getCurrentTime(),
      ascii: asciiOn,
      open: mac.isOpen() ? 'mac' : ui.getCurrent(),
      corner,
      stack: ui.getCurrent() === 'stack' ? ui.getOpts() : null,
      hovered: hoveredHit ? hoveredHit.hoverId : null,
      font: document.body.dataset.font,
      touring: ui.isTouring(),
      activeView: room ? room.getActiveView() : null,
      azDeg,
      elevDeg,
      zoom: room ? Number(room.view.zoom.toFixed(2)) : 1,
      walls: room ? room.getWallState() : null,
      atlasCacheSize: ascii.atlasCache.size,
    };
  },
};
