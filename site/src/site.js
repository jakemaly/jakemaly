// jakemaly.me v12: live optimized 3D room + interactive zero-WebGL project demos.
import './ext.js';
import { click } from './keys.js';
import { mountForwardpass } from './forwardpass.js';

let resumeMod = null;
const loadResume = () => import('./resume-viewer.js').then((m) => (resumeMod = m));
const openResume = (...a) => loadResume().then((m) => m.openResume(...a));
const resumeOpen = () => !!resumeMod && resumeMod.isOpen();

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = new URLSearchParams(location.search);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const html = document.documentElement;

// The 3D room is no longer on the page; detached stand-ins keep the calls below harmless.
const stage = document.createElement('div');
const frame = document.createElement('div');
const nav = $('#nav');
const sheet = $('#sheet');
const chrome = document.createElement('div');

/* ================= Room bridge ================= */
const skipIntro = q.has('skip') || RM;
let roomReady = false;
let roomPaused = false;
let inside = false;

function toRoom(msg) {
  if (frame.contentWindow) frame.contentWindow.postMessage({ src: 'page', ...msg }, '*');
}

let revealed = false;
function reveal() {
  if (revealed) return;
  revealed = true;
  html.classList.remove('intro');
}
if (skipIntro) reveal();

let revealT = 0;
function revealAfter(ms) {
  clearTimeout(revealT);
  revealT = setTimeout(() => {
    if (!document.hidden) reveal();
    else addEventListener('visibilitychange', () => { if (!revealed) revealAfter(4500); }, { once: true });
  }, ms);
}
revealAfter(7000);
['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, () => {
  if (!revealed) { toRoom({ type: 'skip' }); reveal(); }
}, { once: true }));

addEventListener('message', (e) => {
  const m = e.data;
  if (!m || m.src !== 'room' || e.source !== frame.contentWindow) return;
  if (m.type === 'hello') {
    if (roomReady) return;
    roomReady = true;
    lastFrame = '';
    frameRoom();
    revealAfter(6000);
    toRoom({ type: 'mode', mode: inside ? 'inside' : 'preview' });
    if (location.hash === '#room') enterRoom();
    syncPause();
  } else if (m.type === 'phase') {
    reveal();
  } else if (m.type === 'goto') {
    exitRoom(m.section);
  } else if (m.type === 'exit') {
    exitRoom();
  } else if (m.type === 'enter') {
    enterRoom();
  } else if (m.type === 'resume') {
    openResume();
  } else if (m.type === 'time') {
    html.dataset.time = m.mode;
  }
});

/* ================= Entering and leaving the room ================= */
let lastFocus = null;
function enterRoom(at = null) {
  if (inside) return;
  inside = true;
  lastFocus = document.activeElement;
  resumeRoom();
  toRoom({ type: 'mode', mode: 'inside' });
  if (at) toRoom({ type: 'open', key: at });
  reveal();
  stage.style.transform = '';
  document.body.classList.add('inside');
  chrome.hidden = false;
  stage.setAttribute('aria-hidden', 'false');
  frame.tabIndex = 0;
  if (location.hash !== '#room') history.pushState({ room: 1 }, '', '#room');
  setTimeout(() => frame.focus(), 60);
}

function exitRoom(section = null, fromPop = false) {
  if (!inside) {
    if (section) goTo(section);
    return;
  }
  inside = false;
  document.body.classList.add('cut');
  setTimeout(() => document.body.classList.remove('cut'), 100);
  toRoom({ type: 'mode', mode: 'preview' });
  chrome.hidden = true;
  frame.tabIndex = -1;
  stage.setAttribute('aria-hidden', 'true');
  if (!fromPop && location.hash === '#room') history.replaceState(null, '', location.pathname + location.search);
  document.body.classList.remove('inside');
  onScroll();
  if (section) goTo(section);
  else if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'instant', block: 'start' }); // a key press lands, it doesn't drift
}

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && inside && !resumeOpen()) exitRoom();
});

/* ================= Framing: the room never sits under the copy ================= */
const heroIn = $('.hero-in');
function inkRect(el) {
  if (el.matches('.hero-cta')) {
    const rs = [...el.children].map((k) => k.getBoundingClientRect()).filter((r) => r.width);
    return { left: Math.min(...rs.map((r) => r.left)), right: Math.max(...rs.map((r) => r.right)) };
  }
  const r = document.createRange();
  r.selectNodeContents(el);
  const b = r.getBoundingClientRect();
  return b.width ? b : el.getBoundingClientRect();
}
// where the words end: the tagline's block spans are as wide as the column, not as their text
function wordsRight(el) {
  const r = document.createRange();
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let right = 0;
  while (walk.nextNode()) {
    r.selectNodeContents(walk.currentNode);
    for (const c of r.getClientRects()) right = Math.max(right, c.right);
  }
  return right;
}
let lastFrame = '';
function frameRoom() {
  const w = innerWidth;
  const h = innerHeight;
  const navH = nav.offsetHeight;
  const pad = parseFloat(getComputedStyle(heroIn).paddingLeft) || 24;
  const kids = () => [...heroIn.children];
  const side = () => {
    document.body.classList.remove('hero-stack');
    const textRight = Math.max(...kids().map((el) => inkRect(el).right));
    const colRight = heroIn.getBoundingClientRect().right - pad * 0.5;
    const left = textRight + 36;
    const right = Math.min(w - 12, colRight);
    // slide toward the words, a quarter of its own width at most, without changing the room's size
    const slide = Math.max(0, Math.min((right - left) * 0.26, left - Math.max(...kids().map(wordsRight)) - 64));
    return { left: left - slide, right: right - slide, top: navH + 16, bottom: h - 24 };
  };
  const above = () => {
    document.body.classList.add('hero-stack');
    const top = Math.min(...kids().map((el) => el.getBoundingClientRect().top)) + scrollY;
    return { left: Math.max(8, pad * 0.5), right: w - Math.max(8, pad * 0.5), top: navH + (h < 640 ? 12 : 8), bottom: top - (h < 700 ? 40 : 26) };
  };
  const W = (r) => r.right - r.left;
  const H = (r) => r.bottom - r.top;
  let rect;
  if (w <= 760) rect = above();
  else {
    const s = side();
    const colW = heroIn.getBoundingClientRect().width;
    const sideRoomy = W(s) >= Math.max(340, colW * 0.32) && W(s) / H(s) >= 0.45;
    if (sideRoomy) rect = s;
    else {
      const a = above();
      if (H(a) >= Math.max(170, h * 0.26) || W(s) < 200) rect = a;
      else rect = side();
    }
  }
  const key = JSON.stringify(rect);
  if (key === lastFrame) return;
  lastFrame = key;
  toRoom({ type: 'frame', rect });
}
let frameT = null;
const queueFrame = () => { clearTimeout(frameT); frameT = setTimeout(frameRoom, 60); };
document.fonts?.ready.then(queueFrame);

/* ================= Scroll: hard-pause room below fold ================= */
function pauseRoom() { if (!roomPaused) { roomPaused = true; toRoom({ type: 'pause' }); } }
function resumeRoom() { if (roomPaused) { roomPaused = false; toRoom({ type: 'resume' }); } }

let scrollHold = false, holdT = null;
function syncPause() {
  if (inside || document.hidden) return;
  if (scrollY >= innerHeight * 0.82 || scrollHold) pauseRoom();
  else resumeRoom();
}
function holdForScroll() {
  if (inside) return;
  scrollHold = true;
  clearTimeout(holdT);
  holdT = setTimeout(() => { scrollHold = false; syncPause(); }, 220);
}

const navLinks = $$('.nav-links a');
const sections = ['about', 'projects', 'experience', 'contact'].map((id) => document.getElementById(id));
let activeId = null;

let ticking = false;
function onScroll() {
  ticking = false;
  if (inside) return;
  const vh = innerHeight;
  const p = clamp(scrollY / vh);
  if (!RM) stage.style.transform = p > 0 ? `translate3d(0, ${(-p * 6).toFixed(2)}vh, 0)` : '';
  syncPause();

  const sheetTop = sheet.getBoundingClientRect().top;
  nav.classList.toggle('solid', scrollY > 4);

  let cur = null;
  for (const s of sections) if (s && s.getBoundingClientRect().top < vh * 0.42) cur = s.id;
  activeId = sheetTop > vh * 0.5 ? null : cur;
  navLinks.forEach((l) => l.classList.toggle('on', l.dataset.nav === activeId));
}
addEventListener('scroll', () => { holdForScroll(); if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', () => { onScroll(); queueFrame(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncPause(); });
onScroll();

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href').slice(1);
  if (!id) return;
  e.preventDefault();
  if (a.hasAttribute('data-contact')) return;
  if (id === 'top') scrollTo({ top: 0, behavior: 'instant' });
  else goTo(id);
}));

/* ================= Project videos play while on screen ================= */
if (!RM) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) e.target.play().catch(() => {});
    else e.target.pause();
  }), { threshold: 0.25 });
  $$('[data-reel]').forEach((v) => io.observe(v));
}

const fp = $('#p-forwardpass');
if (fp) mountForwardpass(fp);

/* ================= Tutor: the app's front page plays one session ================= */
const app = $('.app');
if (app && !RM) {
  const hi = $('.app-hi', app), box = $('.app-in', app), send = $('.app-send', app);
  const lines = $$('.app-line', app);
  const texts = lines.map((l) => l.lastElementChild.textContent);
  const hint = box.textContent;
  let seen = false;
  const wait = async (ms) => {
    await new Promise((r) => setTimeout(r, ms));
    while (!seen) await new Promise((r) => setTimeout(r, 300)); // hold while off screen
  };
  const rest = () => { box.textContent = hint; box.className = 'app-in empty'; };
  const play = async () => {
    for (;;) {
      lines.forEach((l) => { l.hidden = true; });
      hi.hidden = false;
      rest();
      await wait(900);
      for (let i = 0; i < lines.length; i++) {
        const out = lines[i].lastElementChild;
        if (lines[i].classList.contains('bot')) { // the reply streams in, word by word
          out.textContent = '';
          lines[i].hidden = false;
          for (const w of texts[i].split(' ')) { out.textContent += `${w} `; await wait(55); }
          await wait(1800); // long enough to try the question yourself
        } else { // the student types it into the box and presses send
          box.className = 'app-in typing';
          box.textContent = '';
          for (const ch of texts[i]) { box.textContent += ch; await wait(24); }
          await wait(250);
          send.classList.add('down');
          await wait(110);
          send.classList.remove('down');
          hi.hidden = true;
          lines[i].hidden = false;
          rest();
          await wait(450);
        }
      }
      await wait(6000);
    }
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.4 }).observe(app);
  play();
}

/* ================= Keys: the buttons that show a letter answer to it ================= */
addEventListener('keydown', (e) => {
  if (inside || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, textarea, [contenteditable]') || $('dialog[open]') || resumeOpen()) return;
  const k = e.key.toLowerCase();
  const b = /^[a-z]$/.test(k) && $(`[data-key="${k}"]`);
  if (!b) return;
  e.preventDefault();
  b.classList.add('down');
  click();
  setTimeout(() => { b.classList.remove('down'); click(0.45); b.click(); }, 90);
});

window.__site = {
  enterRoom,
  exitRoom,
  state: () => ({ inside, roomReady, roomPaused, revealed, time: html.dataset.time, active: activeId }),
};

toRoom({ type: 'ping' });
(window.requestIdleCallback || ((f) => setTimeout(f, 3500)))(() => setTimeout(loadResume, 2500), { timeout: 7000 });

/* ================= Résumé modal ================= */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href="./resume.html"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  openResume();
});
if (location.hash === '#resume') openResume();
addEventListener('popstate', () => { if (location.hash === '#resume' && !resumeOpen()) openResume(); });

/* ================= Contact modal ================= */
{
  const dlg = $('#contact-dlg');
  let logos = false;
  function openContact() {
    if (!dlg || dlg.open) return;
    if (!logos) {
      logos = true;
      import('./room/stack-data.js').then(({ logoTile }) => {
        $$('[data-logo]', dlg).forEach((el) => {
          el.innerHTML = logoTile({ id: el.dataset.logo, logo: el.dataset.logo, name: '' }, 40);
        });
      }).catch(() => {});
    }
    dlg.showModal();
  }
  $$('[data-contact]').forEach((b) => b.addEventListener('click', openContact));
  if (dlg) {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.closest('[data-close]')) { dlg.close(); return; }
      if (e.target.closest('a[href="./resume.html"]')) dlg.close();
      const copy = e.target.closest('[data-copy]');
      if (copy) {
        const done = () => { copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy'; }, 1600); };
        const fallback = () => {
          const t = document.createElement('textarea');
          t.value = copy.dataset.copy; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
          dlg.append(t); t.select();
          try { if (document.execCommand('copy')) done(); } catch {}
          t.remove();
        };
        if (navigator.clipboard) navigator.clipboard.writeText(copy.dataset.copy).then(done, fallback);
        else fallback();
      }
    });
  }
  if (location.hash === '#contact-me') openContact();
  window.__contact = { open: openContact, close: () => dlg && dlg.close() };
}
