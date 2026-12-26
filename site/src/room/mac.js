// The MacBook Air on the desk, opened up: a small El Capitan-era desktop that is the hub for the
// whole tech stack. Notes is open on stack.md, a Finder-style Stack window shows every tool with its
// real logo, Ghostty runs fastfetch (and `./context`, the easter egg game), and the menu bar's
// Tailscale menu lists the machines on the mesh.

import { STACK_SECTIONS, STACK_ITEMS, STACK_COUNT, findItem, aiDetails, logoTile, logoSvgString } from './stack-data.js?v=14';
import { STACK_SUMMARY } from '../mac2015/stack.js?v=14';
import { COMPUTE_MESH } from '../profile-data.js?v=14';
import { ME, PROJECTS, WORK } from '../../lib/content.js';
import { paintWallpaper, loadWallpaper } from './elcap.js?v=14';

const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- Small original glyphs (no Apple artwork) ---------------- */
const SVG = (body, size = 16, extra = '') =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${body}</svg>`;
const G = {
  wifi: SVG('<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.6 15.8a5 5 0 0 1 6.8 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none"/>', 15),
  battery: '<svg width="25" height="12" viewBox="0 0 25 12" aria-hidden="true"><rect x="0.6" y="0.6" width="21" height="10.8" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".7"/><rect x="2.3" y="2.3" width="17.6" height="7.4" rx="1.2" fill="currentColor"/><rect x="22.6" y="3.8" width="1.8" height="4.4" rx=".8" fill="currentColor" opacity=".6"/></svg>',
  search: SVG('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>', 14),
  list: SVG('<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".6" fill="currentColor"/><circle cx="4" cy="12" r=".6" fill="currentColor"/><circle cx="4" cy="18" r=".6" fill="currentColor"/>', 15),
  back: SVG('<path d="m15 5-7 7 7 7"/>', 13),
  fwd: SVG('<path d="m9 5 7 7-7 7"/>', 13),
  grid: SVG('<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>', 13),
  cols: SVG('<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M9.5 5v14M15 5v14"/>', 13),
  folder: SVG('<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>', 14),
  device: SVG('<rect x="3" y="5" width="18" height="11" rx="1.5"/><path d="M1.5 19h21"/>', 14),
  phone: SVG('<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>', 14),
  server: SVG('<rect x="4" y="3.5" width="16" height="7" rx="1.5"/><rect x="4" y="13.5" width="16" height="7" rx="1.5"/><path d="M8 7h.01M8 17h.01"/>', 14),
  cube: SVG('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>', 14),
  arrow: SVG('<path d="M7 17 17 7M9 7h8v8"/>', 12),
  apple: logoSvgString('apple', 14).replace('<path fill="#000000"', '<path fill="currentColor"'),
  tailscale: logoSvgString('tailscale', 14).replace(/fill="#[0-9A-Fa-f]+"/, 'fill="currentColor"'),
};

// Original dock icons for the "system" apps
const ICON = {
  finder: `<span class="di di-finder" aria-hidden="true"><svg viewBox="0 0 48 48"><defs><linearGradient id="dfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ec3ff"/><stop offset="1" stop-color="#2f7de1"/></linearGradient></defs><rect x="3" y="3" width="42" height="42" rx="10" fill="url(#dfg)"/><rect x="11" y="15" width="11" height="11" rx="2.5" fill="#fff" opacity=".95"/><rect x="26" y="15" width="11" height="11" rx="2.5" fill="#fff" opacity=".7"/><rect x="11" y="29" width="11" height="6" rx="2" fill="#fff" opacity=".7"/><rect x="26" y="29" width="11" height="6" rx="2" fill="#fff" opacity=".95"/></svg></span>`,
  notes: `<span class="di di-notes" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="5" y="3" width="38" height="42" rx="7" fill="#fffdf4"/><path d="M5 10a7 7 0 0 1 7-7h24a7 7 0 0 1 7 7v4H5z" fill="#f6cf48"/><path d="M11 22h26M11 28h26M11 34h18" stroke="#c9c2ae" stroke-width="1.6" stroke-linecap="round"/><rect x="5" y="3" width="38" height="42" rx="7" fill="none" stroke="rgba(0,0,0,.12)"/></svg></span>`,
  trash: `<span class="di di-trash" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M12 13h24l-2.2 29a3 3 0 0 1-3 2.8H17.2a3 3 0 0 1-3-2.8z" fill="rgba(255,255,255,.55)" stroke="rgba(60,60,70,.45)"/><path d="M19 18v22M24 18v22M29 18v22" stroke="rgba(60,60,70,.35)" stroke-width="1.4"/><rect x="10" y="9" width="28" height="5" rx="2" fill="rgba(255,255,255,.7)" stroke="rgba(60,60,70,.45)"/></svg></span>`,
  hd: `<span class="di di-hd" aria-hidden="true"><svg viewBox="0 0 48 48"><defs><linearGradient id="dhd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f6"/><stop offset="1" stop-color="#b9bcc4"/></linearGradient></defs><rect x="4" y="14" width="40" height="22" rx="3.5" fill="url(#dhd)" stroke="rgba(0,0,0,.25)"/><rect x="8" y="30" width="32" height="2" rx="1" fill="rgba(0,0,0,.18)"/><circle cx="38" cy="22" r="1.6" fill="#5ac26a"/></svg></span>`,
  doc: `<span class="di di-doc" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M11 4h19l9 9v31H11z" fill="#fff" stroke="rgba(0,0,0,.2)"/><path d="M30 4v9h9" fill="#eee" stroke="rgba(0,0,0,.2)"/><path d="M16 21h17M16 26h17M16 31h12" stroke="#b9b9c0" stroke-width="1.5" stroke-linecap="round"/><text x="25" y="41" font-size="6" text-anchor="middle" fill="#7d7d86" font-family="Helvetica, Arial, sans-serif">.md</text></svg></span>`,
  pdf: `<span class="di di-doc" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M11 4h19l9 9v31H11z" fill="#fff" stroke="rgba(0,0,0,.2)"/><path d="M30 4v9h9" fill="#eee" stroke="rgba(0,0,0,.2)"/><rect x="14" y="30" width="20" height="8" rx="2" fill="#e5483b"/><text x="24" y="36.2" font-size="6" text-anchor="middle" fill="#fff" font-weight="700" font-family="Helvetica, Arial, sans-serif">PDF</text><path d="M16 15h15M16 20h15M16 25h10" stroke="#b9b9c0" stroke-width="1.5" stroke-linecap="round"/></svg></span>`,
};

const titleOf = (pid) => PROJECTS.find((p) => p.id === pid) || null;
const workOf = (wid) => WORK.find((w) => w.id === wid) || null;

function usedOnHtml(item) {
  const parts = [];
  (item.projects || []).forEach((pid) => {
    const p = titleOf(pid);
    if (!p) return;
    parts.push(p.href
      ? `<a href="${esc(p.href)}" target="_blank" rel="noopener">${esc(p.title)}</a>`
      : `<span>${esc(p.title)}</span>`);
  });
  (item.work || []).forEach((wid) => {
    const w = workOf(wid);
    if (w) parts.push(`<span>${esc(w.org)}</span>`);
  });
  return parts.join('');
}

/* ---------------- Notes: the open notepad ---------------- */
const NOTES = [
  {
    id: 'stack',
    title: 'stack.md',
    when: 'Today',
    preview: `${STACK_COUNT} tools, ${STACK_SECTIONS.length} sections`,
    body() {
      return `
        <h1>The stack</h1>
        <p class="nt-meta">${STACK_COUNT} tools across ${STACK_SECTIONS.length} sections. Same list as the Finder window.</p>
        ${STACK_SECTIONS.map((s) => `
          <h2>${esc(s.title)} <span>${s.items.length}</span></h2>
          <p>${esc(s.blurb)}</p>
          <div class="nt-chips">
            ${s.items.map((it) => `<button type="button" class="nt-chip" data-tool="${esc(it.id)}">${logoTile(it, 18, 'lg')}<span>${esc(it.name)}</span></button>`).join('')}
          </div>`).join('')}`;
    },
  },
  {
    id: 'flow',
    title: 'how I work',
    when: 'Yesterday',
    preview: 'Voice the spec, fan out agents…',
    body() {
      const step = (id, text) => {
        const it = findItem(id);
        return `<li>${it ? logoTile(it, 18, 'lg') : ''}<span>${text}</span></li>`;
      };
      return `
        <h1>How I work</h1>
        <p>${esc(STACK_SUMMARY.philosophy)}</p>
        <ol class="nt-flow">
          ${step('fluidvoice', '<b>Speak the spec.</b> FluidVoice turns architecture notes, constraints and edge cases into prompts in seconds.')}
          ${step('t3code', '<b>Fan out.</b> T3 Code runs parallel agents across isolated git worktrees: implementations, audits and reviews at once.')}
          ${step('claude', '<b>Go deep.</b> Claude carries the big refactors and the multi-file reasoning.')}
          ${step('codync', '<b>Leave it running.</b> Codync agents work through long jobs on the always-on 3090, with Qwen4 served locally.')}
          ${step('ghostty', '<b>Check in.</b> Ghostty over Tailscale, from the Air or from my phone.')}
        </ol>`;
    },
  },
  {
    id: 'rig',
    title: 'the rig',
    when: 'Dec 9',
    preview: `${COMPUTE_MESH.nodes.length} machines on Tailscale`,
    body() {
      return `
        <h1>The rig</h1>
        <p>${esc(COMPUTE_MESH.summary)}</p>
        <ul class="nt-rig">
          ${COMPUTE_MESH.nodes.map((n) => `<li><b>${esc(n.name)}</b><span>${esc(n.spec)}</span><em>${esc(n.role)}</em></li>`).join('')}
        </ul>`;
    },
  },
  {
    id: 'now',
    title: 'right now',
    when: 'Dec 1',
    preview: ME.focus.join(' · '),
    body() {
      return `
        <h1>Right now</h1>
        <p>${esc(ME.now)}</p>
        <h2>Working on</h2>
        <ul class="nt-plain">${ME.focus.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`;
    },
  },
];

/* ---------------- Ghostty: fastfetch ---------------- */
function fastfetch() {
  const host = 'jake@macbook-air';
  const pick = (sec) => (STACK_SECTIONS.find((s) => s.id === sec)?.items || []).map((i) => i.name);
  const rows = [
    ['OS', 'macOS'],
    ['Host', 'MacBook Air'],
    ['Shell', 'zsh'],
    ['Terminal', 'Ghostty'],
    ['Agents', pick('agents').slice(0, 4).join(', ')],
    ['Models', pick('models').join(', ')],
    ['Remote', 'forwardpass · RTX 3090 24 GB'],
    ['Mesh', `Tailscale · ${COMPUTE_MESH.nodes.length} nodes online`],
    ['Stack', `${STACK_COUNT} tools`],
    ['Focus', ME.focus.join(', ')],
  ];
  const art = [
    '      .--.      ',
    '     /    \\     ',
    '    | o  o |    ',
    '    |  __  |    ',
    '    |      |    ',
    '    |/\\/\\/\\|    ',
    '                ',
    '   jm · ai/rl   ',
  ];
  const right = [`<b class="ff-h">${host}</b>`, '<span class="ff-dim">' + '-'.repeat(host.length) + '</span>']
    .concat(rows.map(([k, v]) => `<b class="ff-k">${esc(k)}</b>: ${esc(v)}`));
  const lines = [];
  for (let i = 0; i < Math.max(art.length, right.length); i++) {
    lines.push(`<span class="ff-art">${esc(art[i] || ' '.repeat(16))}</span>  ${right[i] || ''}`);
  }
  lines.push('');
  lines.push(`<span class="ff-art">${' '.repeat(16)}</span>  ${['#ff5f57', '#febc2e', '#28c840', '#5ac8fa', '#5b6cf9', '#c084fc', '#e8e2d6'].map((c) => `<i class="ff-sw" style="background:${c}"></i>`).join('')}`);
  return lines.join('\n');
}

/* ---------------- ./context — the easter egg ---------------- */
function createContextGame(canvas, hud) {
  const ctx = canvas.getContext('2d');
  const COLS = 28;
  const ROWS = 17;
  const GLYPHS = ['{}', 'fn', 'λ', '∑', '=>', '<>', 'if', '[]', '::', '//', '&&', 'Q4'];
  const BEST_KEY = 'room:v5:context-best';
  let best = Number(localStorage.getItem(BEST_KEY) || 0);
  let snake;
  let dir;
  let queued;
  let token;
  let score;
  let state = 'idle'; // idle | run | over
  let raf = null;
  let last = 0;
  let acc = 0;
  let cell = 16;

  function size() {
    // layout size (not getBoundingClientRect, which the Mac's zoom-in transform distorts)
    const wrap = canvas.parentElement;
    const r = { width: wrap.clientWidth, height: wrap.clientHeight };
    if (!r.width || !r.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cell = Math.max(8, Math.floor(Math.min(r.width / COLS, r.height / ROWS)));
    canvas.width = Math.round(COLS * cell * dpr);
    canvas.height = Math.round(ROWS * cell * dpr);
    canvas.style.width = `${COLS * cell}px`;
    canvas.style.height = `${ROWS * cell}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function placeToken() {
    const free = [];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
      }
    }
    const p = free[Math.floor(Math.random() * free.length)];
    token = { ...p, g: GLYPHS[Math.floor(Math.random() * GLYPHS.length)] };
  }

  function reset() {
    snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
    dir = { x: 1, y: 0 };
    queued = [];
    score = 0;
    placeToken();
  }

  function setHud() {
    const msg = state === 'idle'
      ? 'press ↵ or tap to start · arrows / WASD / swipe'
      : state === 'over'
        ? `context overflow at ${score} tokens · ↵ to retry`
        : 'eat tokens · don’t hit the walls or yourself';
    hud.innerHTML = `<span>ctx <b>${score}</b> tok</span><span>${esc(msg)}</span><span>best <b>${best}</b></span>`;
  }

  function step() {
    if (queued.length) dir = queued.shift();
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    const hitWall = head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS;
    const hitSelf = snake.some((s, i) => i < snake.length - 1 && s.x === head.x && s.y === head.y);
    if (hitWall || hitSelf) {
      state = 'over';
      if (score > best) {
        best = score;
        try { localStorage.setItem(BEST_KEY, String(best)); } catch {}
      }
      stop();
      setHud();
      draw();
      return;
    }
    snake.unshift(head);
    if (head.x === token.x && head.y === token.y) {
      score++;
      placeToken();
      setHud();
    } else {
      snake.pop();
    }
  }

  function draw() {
    const W = COLS * cell;
    const H = ROWS * cell;
    ctx.fillStyle = '#15161b';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(232, 220, 196, 0.05)';
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) ctx.fillRect(x * cell + cell / 2 - 0.5, y * cell + cell / 2 - 0.5, 1, 1);
    }
    if (!snake) return;
    // token
    ctx.fillStyle = '#f2b880';
    ctx.font = `600 ${Math.round(cell * 0.62)}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(token.g, token.x * cell + cell / 2, token.y * cell + cell / 2 + 1);
    // agent
    snake.forEach((s, i) => {
      const k = 1 - i / Math.max(8, snake.length + 4);
      ctx.fillStyle = i === 0 ? '#f3ede2' : `rgba(232, 220, 196, ${0.35 + 0.55 * k})`;
      const pad = i === 0 ? 1 : 2;
      ctx.fillRect(s.x * cell + pad, s.y * cell + pad, cell - pad * 2, cell - pad * 2);
    });
    if (state !== 'run') {
      ctx.fillStyle = 'rgba(21, 22, 27, 0.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f3ede2';
      ctx.font = `600 ${Math.round(cell * 1.1)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillText(state === 'over' ? 'context overflow' : './context', W / 2, H / 2 - cell * 0.6);
      ctx.fillStyle = 'rgba(243, 237, 226, 0.6)';
      ctx.font = `400 ${Math.round(cell * 0.62)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillText(state === 'over' ? 'press ↵ to go again' : 'press ↵ to run the agent', W / 2, H / 2 + cell * 0.7);
    }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    const interval = Math.max(0.06, 0.13 - score * 0.0025);
    let stepped = false;
    while (acc >= interval && state === 'run') {
      acc -= interval;
      step();
      stepped = true;
    }
    if (stepped) draw();
  }

  function start() {
    reset();
    state = 'run';
    acc = 0;
    last = performance.now();
    setHud();
    draw();
    if (raf === null) raf = requestAnimationFrame(loop);
  }

  function stop() {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
  }

  function turn(nx, ny) {
    const lastDir = queued.length ? queued[queued.length - 1] : dir;
    if (nx === -lastDir.x && ny === -lastDir.y) return;
    if (nx === lastDir.x && ny === lastDir.y) return;
    if (queued.length < 3) queued.push({ x: nx, y: ny });
  }

  function key(e) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === 'Enter' || k === ' ') {
      if (state !== 'run') start();
      return true;
    }
    if (state !== 'run') return false;
    if (k === 'ArrowUp' || k === 'w') turn(0, -1);
    else if (k === 'ArrowDown' || k === 's') turn(0, 1);
    else if (k === 'ArrowLeft' || k === 'a') turn(-1, 0);
    else if (k === 'ArrowRight' || k === 'd') turn(1, 0);
    else return false;
    return true;
  }

  let tx = 0;
  let ty = 0;
  canvas.addEventListener('pointerdown', (e) => {
    tx = e.clientX;
    ty = e.clientY;
  });
  canvas.addEventListener('pointerup', (e) => {
    const dx = e.clientX - tx;
    const dy = e.clientY - ty;
    if (Math.hypot(dx, dy) < 18) {
      if (state !== 'run') start();
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0);
    else turn(0, Math.sign(dy));
  });

  if ('ResizeObserver' in window) new ResizeObserver(() => size()).observe(canvas.parentElement);

  reset();
  setHud();
  return {
    size,
    key,
    pause() {
      stop();
      if (state === 'run') {
        state = 'idle';
        setHud();
        draw();
      }
    },
    isRunning: () => state === 'run',
  };
}

/* ---------------- The MacBook Air ---------------- */
const MENUS = {
  notes: ['Notes', ['File', 'Edit', 'Format', 'View', 'Window', 'Help']],
  stack: ['Finder', ['File', 'Edit', 'View', 'Go', 'Window', 'Help']],
  term: ['Ghostty', ['Shell', 'Edit', 'View', 'Window', 'Help']],
};
const DOCK_TOOLS = ['t3code', 'claude', 'chatgpt', 'huggingface'];

export function createMac({ onClose } = {}) {
  const stage = document.createElement('div');
  stage.className = 'mac-stage';
  stage.id = 'mac';
  stage.hidden = true;

  const sideSections = STACK_SECTIONS.map((s) => `<button type="button" data-section="${s.id}">${G.folder}<span>${esc(s.label)}</span><em>${s.items.length}</em></button>`).join('');
  const meshNodes = COMPUTE_MESH.nodes;
  const nodeGlyph = (n) => (n.id === 'iphone' ? G.phone : n.id === 'linux-vm' ? G.cube : n.id === 'linux-box' ? G.server : G.device);
  const hostOf = (n) => ({ 'linux-box': 'forwardpass', 'macbook-air': 'macbook-air', iphone: 'iphone', 'linux-vm': 'sandbox-vm' }[n.id] || n.id);

  stage.innerHTML = `
    <div class="mac-machine" role="dialog" aria-modal="true" aria-label="MacBook Air: the tech stack">
      <div class="mac-lid">
        <i class="mac-cam" aria-hidden="true"></i>
        <div class="mac-screen">
          <canvas class="mac-wall" aria-hidden="true"></canvas>
          <div class="mm-menubar">
            <span class="mm-apple">${G.apple}</span>
            <b class="mm-app">Notes</b>
            <span class="mm-menus"></span>
            <span class="mm-spacer"></span>
            <button type="button" class="mm-status mm-ts" aria-haspopup="true" aria-expanded="false" title="Tailscale">${G.tailscale}</button>
            <span class="mm-status">${G.wifi}</span>
            <span class="mm-status mm-batt">${G.battery}</span>
            <span class="mm-status mm-clock"></span>
            <span class="mm-status">${G.search}</span>
            <span class="mm-status">${G.list}</span>
          </div>
          <div class="mm-tsmenu" role="menu" hidden>
            <div class="ts-h"><b>Tailscale</b><span>Connected</span></div>
            <div class="ts-sub">This device: <b>macbook-air</b></div>
            <div class="ts-sep"></div>
            <div class="ts-lbl">Network devices</div>
            ${meshNodes.map((n) => `
              <div class="ts-row" role="menuitem">
                <i class="ts-dot"></i>${nodeGlyph(n)}
                <span><b>${esc(hostOf(n))}</b><em>${esc(n.spec)}</em></span>
              </div>`).join('')}
            <div class="ts-sep"></div>
            <div class="ts-note">${esc(COMPUTE_MESH.summary)}</div>
          </div>

          <div class="mm-icons" aria-label="Desktop">
            <button type="button" class="dk-icon" data-dkopen="stack">${ICON.hd}<span>Macintosh HD</span></button>
            <button type="button" class="dk-icon" data-note="stack">${ICON.doc}<span>stack.md</span></button>
            <a class="dk-icon" href="./resume.html" target="_top">${ICON.pdf}<span>Résumé.pdf</span></a>
          </div>

          <div class="mm-desktop">
            <section class="mw mw-finder" data-win="stack" aria-label="Stack (Finder)">
              <header class="mw-title mw-tool">
                <span class="mw-lights"><button type="button" class="l-close" data-close-win="stack" aria-label="Close"></button><button type="button" class="l-min" data-min-win="stack" aria-label="Minimize"></button><button type="button" class="l-max" data-max-win="stack" aria-label="Zoom"></button></span>
                <span class="mw-nav"><i>${G.back}</i><i>${G.fwd}</i></span>
                <span class="mw-views"><i class="on">${G.grid}</i><i>${G.list}</i><i>${G.cols}</i></span>
                <span class="mw-name">Stack</span>
                <label class="mw-search">${G.search}<input type="search" placeholder="Search" aria-label="Search the stack" spellcheck="false"></label>
              </header>
              <div class="mw-body fd">
                <nav class="fd-side" aria-label="Stack sections">
                  <div class="fd-h">Favourites</div>
                  <button type="button" data-section="all">${G.grid}<span>All tools</span><em>${STACK_COUNT}</em></button>
                  ${sideSections}
                  <div class="fd-h">Shared</div>
                  <button type="button" data-section="mesh">${G.tailscale}<span>Tailscale</span><em>${meshNodes.length}</em></button>
                </nav>
                <div class="fd-main" tabindex="-1"></div>
                <aside class="fd-prev" aria-live="polite"></aside>
              </div>
              <footer class="fd-status"></footer>
            </section>

            <section class="mw mw-term" data-win="term" aria-label="Ghostty">
              <header class="mw-title">
                <span class="mw-lights"><button type="button" class="l-close" data-close-win="term" aria-label="Close"></button><button type="button" class="l-min" data-min-win="term" aria-label="Minimize"></button><button type="button" class="l-max" data-max-win="term" aria-label="Zoom"></button></span>
                <span class="mw-tabs" role="tablist">
                  <button type="button" role="tab" data-tab="zsh" class="on">~ zsh</button>
                  <button type="button" role="tab" data-tab="game">./context</button>
                </span>
              </header>
              <div class="mw-body tm">
                <div class="tm-pane" data-pane="zsh">
                  <pre class="tm-tty"><span class="tm-p">jake@macbook-air</span> ~ % fastfetch
${fastfetch()}

<span class="tm-p">jake@macbook-air</span> ~ % <span class="tm-hint">./context</span><i class="tm-cur"></i>
<span class="ff-dim">  ↵ to run it: a tiny game about context windows</span></pre>
                </div>
                <div class="tm-pane" data-pane="game" hidden>
                  <div class="mm-game-wrap"><canvas class="mm-game" aria-label="context: a small game. Press Enter to start, arrow keys to steer."></canvas></div>
                  <div class="mm-hud"></div>
                </div>
              </div>
            </section>

            <section class="mw mw-notes" data-win="notes" aria-label="Notes">
              <header class="mw-title">
                <span class="mw-lights"><button type="button" class="l-close" data-close-win="notes" aria-label="Close"></button><button type="button" class="l-min" data-min-win="notes" aria-label="Minimize"></button><button type="button" class="l-max" data-max-win="notes" aria-label="Zoom"></button></span>
                <span class="mw-name">Notes</span>
              </header>
              <div class="mw-body nt">
                <nav class="nt-list" aria-label="Notes">
                  ${NOTES.map((n) => `<button type="button" data-note="${n.id}"><b>${esc(n.title)}</b><span><em>${esc(n.when)}</em> ${esc(n.preview)}</span></button>`).join('')}
                </nav>
                <article class="nt-body" tabindex="-1"></article>
              </div>
            </section>
          </div>

          <nav class="mm-dock" aria-label="Dock">
            <button type="button" data-dock="stack" aria-label="Finder: the stack">${ICON.finder}<i></i></button>
            <button type="button" data-dock="notes" aria-label="Notes">${ICON.notes}<i></i></button>
            <button type="button" data-dock="term" aria-label="Ghostty">${logoTile(findItem('ghostty'), 46, 'lg di-logo')}<i></i></button>
            ${DOCK_TOOLS.map((id) => `<button type="button" data-dock-tool="${id}" aria-label="${esc(findItem(id).name)}">${logoTile(findItem(id), 46, 'lg di-logo')}<i></i></button>`).join('')}
            <a class="no-arrow" href="https://github.com/jakemaly" target="_blank" rel="noopener" aria-label="GitHub">${logoTile(findItem('github'), 46, 'lg di-logo')}<i></i></a>
            <span class="dock-sep" aria-hidden="true"></span>
            <span class="dock-trash" aria-hidden="true">${ICON.trash}</span>
          </nav>
        </div>
        <span class="mac-label" aria-hidden="true">MacBook Air</span>
      </div>
      <div class="mac-base" aria-hidden="true"><i></i></div>
      <button type="button" class="mac-exit">← back to the tech corner <kbd>esc</kbd></button>
    </div>`;
  document.body.appendChild(stage);

  const $ = (s) => stage.querySelector(s);
  const machine = $('.mac-machine');
  const screen = $('.mac-screen');
  const wallCanvas = $('.mac-wall');
  const fdMain = $('.fd-main');
  const fdPrev = $('.fd-prev');
  const fdStatus = $('.fd-status');
  const searchInput = $('.mw-search input');
  const ntBody = $('.nt-body');
  const clock = $('.mm-clock');
  const appName = $('.mm-app');
  const menus = $('.mm-menus');
  const tsBtn = $('.mm-ts');
  const tsMenu = $('.mm-tsmenu');
  const wins = {
    stack: $('[data-win="stack"]'),
    term: $('[data-win="term"]'),
    notes: $('[data-win="notes"]'),
  };
  const game = createContextGame($('.mm-game'), $('.mm-hud'));

  let open = false;
  let section = 'all';
  let tool = 't3code';
  let query = '';
  let note = 'stack';
  let tab = 'zsh';
  let front = 'notes';
  let z = 5;
  let clockTimer = null;
  let lastFocus = null;
  let wallSize = '';

  /* ----- wallpaper ----- */
  function paintWall() {
    const w = screen.clientWidth;
    const h = screen.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const key = `${w}x${h}@${dpr}`;
    if (key === wallSize) return;
    wallSize = key;
    wallCanvas.width = Math.round(w * dpr);
    wallCanvas.height = Math.round(h * dpr);
    const ctx = wallCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintWallpaper(ctx, w, h, { detail: w < 600 ? 0.6 : 1 });
  }
  // repaint with the photo as soon as it arrives
  loadWallpaper().then((img) => { if (img) { wallSize = ''; paintWall(); } });

  /* ----- Finder: the stack ----- */
  function visibleItems() {
    let items = section === 'all' || section === 'mesh' ? STACK_ITEMS : STACK_ITEMS.filter((i) => i.section === section);
    if (query) {
      const q = query.toLowerCase();
      items = STACK_ITEMS.filter((i) => `${i.name} ${i.note || ''} ${i.section}`.toLowerCase().includes(q));
    }
    return items;
  }

  function renderFinder() {
    stage.querySelectorAll('.fd-side [data-section]').forEach((b) => b.classList.toggle('on', !query && b.dataset.section === section));
    if (section === 'mesh' && !query) {
      fdMain.innerHTML = `
        <div class="fd-mesh">
          ${meshNodes.map((n) => `
            <div class="fd-node${n.primary ? ' is-primary' : ''}">
              <span class="fd-node-ic">${nodeGlyph(n)}</span>
              <b>${esc(hostOf(n))}</b>
              <span>${esc(n.name)}</span>
              <em>${esc(n.spec)}</em>
              <p>${esc(n.role)}</p>
            </div>`).join('')}
        </div>`;
      fdPrev.innerHTML = `<div class="fp-head">${logoTile(findItem('tailscale'), 44, 'lg')}<div><b>Tailscale</b><span>${meshNodes.length} devices, one private network</span></div></div><p>${esc(COMPUTE_MESH.summary)}</p>`;
      fdStatus.textContent = `${meshNodes.length} devices · all online`;
      return;
    }
    const items = visibleItems();
    const groups = query || section !== 'all'
      ? [{ id: 'x', title: '', items }]
      : STACK_SECTIONS.map((s) => ({ id: s.id, title: s.title, items: s.items.map((it) => ({ ...it, section: s.id })) }));
    fdMain.innerHTML = groups.map((g) => `
      ${g.title ? `<div class="fd-group">${esc(g.title)}</div>` : ''}
      <div class="fd-grid">
        ${g.items.map((it) => `
          <button type="button" class="fd-item${it.id === tool ? ' on' : ''}" data-tool="${esc(it.id)}">
            ${logoTile(it, 50, 'lg')}
            <span>${esc(it.name)}</span>
          </button>`).join('')}
      </div>`).join('') || '<p class="fd-empty">No matches.</p>';
    renderPreview();
    fdStatus.textContent = query
      ? `${items.length} of ${STACK_COUNT} match “${query}”`
      : `${items.length} items · ${STACK_COUNT} tools in the stack`;
  }

  function renderPreview() {
    const it = findItem(tool);
    if (!it) {
      fdPrev.innerHTML = '';
      return;
    }
    const sec = STACK_SECTIONS.find((s) => s.items.some((x) => x.id === it.id));
    const a = aiDetails(it);
    const used = usedOnHtml(it);
    fdPrev.innerHTML = `
      <div class="fp-head">${logoTile(it, 56, 'lg')}<div><b>${esc(it.name)}</b><span>${esc(sec ? sec.title : '')}${a && a.plan ? ` · ${esc(a.plan)}` : ''}</span></div></div>
      <p>${esc(a ? a.role : it.note)}</p>
      ${a && a.impact ? `<p class="fp-muted">${esc(a.impact)}</p>` : ''}
      ${used ? `<div class="fp-used"><span>Used on</span>${used}</div>` : ''}
      ${it.href ? `<a class="fp-link no-arrow" href="${esc(it.href)}" target="_blank" rel="noopener">Open ${esc(it.name)} ${G.arrow}</a>` : ''}`;
  }

  /* ----- Notes ----- */
  function renderNote() {
    const n = NOTES.find((x) => x.id === note) || NOTES[0];
    stage.querySelectorAll('.nt-list [data-note]').forEach((b) => b.classList.toggle('on', b.dataset.note === n.id));
    ntBody.innerHTML = `<div class="nt-date">${new Date().toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</div>${n.body()}`;
    ntBody.scrollTop = 0;
  }

  /* ----- Ghostty ----- */
  function setTab(id) {
    tab = id;
    stage.querySelectorAll('[data-tab]').forEach((b) => {
      b.classList.toggle('on', b.dataset.tab === id);
      b.setAttribute('aria-selected', String(b.dataset.tab === id));
    });
    stage.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== id; });
    if (id === 'game') requestAnimationFrame(() => game.size());
    else game.pause();
  }

  /* ----- windows ----- */
  function syncDock() {
    stage.querySelectorAll('[data-dock]').forEach((b) => b.classList.toggle('running', !wins[b.dataset.dock].hidden));
  }

  function focusWin(id) {
    if (!wins[id] || wins[id].hidden) return;
    // key focus follows the front window (so the game gets the arrows, not the Finder's search box)
    const ae = document.activeElement;
    const owner = ae && ae.closest ? ae.closest('.mw') : null;
    if (owner && owner !== wins[id]) wins[id].focus({ preventScroll: true });
    front = id;
    Object.entries(wins).forEach(([k, w]) => w.classList.toggle('front', k === id));
    wins[id].style.zIndex = String(++z);
    const [name, items] = MENUS[id];
    appName.textContent = name;
    menus.innerHTML = items.map((m) => `<span>${m}</span>`).join('');
    if (id !== 'term') game.pause();
    syncDock();
  }

  function showWin(id) {
    if (!wins[id]) return;
    wins[id].hidden = false;
    wins[id].classList.remove('minimized');
    focusWin(id);
    if (id === 'term' && tab === 'game') requestAnimationFrame(() => game.size());
  }

  function hideWin(id) {
    wins[id].hidden = true;
    if (id === 'term') game.pause();
    const other = Object.keys(wins).filter((k) => !wins[k].hidden).sort((a, b) => Number(wins[b].style.zIndex || 0) - Number(wins[a].style.zIndex || 0))[0];
    if (other) focusWin(other);
    syncDock();
  }

  function selectTool(id, { reveal = true } = {}) {
    const it = findItem(id);
    if (!it) return;
    tool = id;
    if (reveal) {
      query = '';
      searchInput.value = '';
      if (section !== 'all' && section !== it.section) section = it.section;
      if (section === 'mesh') section = it.section;
    }
    renderFinder();
    showWin('stack');
    requestAnimationFrame(() => {
      const el = fdMain.querySelector(`[data-tool="${CSS.escape(id)}"]`);
      if (el) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function toggleTs(force) {
    const on = force !== undefined ? force : tsMenu.hidden;
    tsMenu.hidden = !on;
    tsBtn.setAttribute('aria-expanded', String(on));
    tsBtn.classList.toggle('on', on);
  }

  stage.addEventListener('click', (e) => {
    const t = e.target;
    if (t === stage) {
      close();
      return;
    }
    if (!t.closest('.mm-tsmenu') && !t.closest('.mm-ts')) toggleTs(false);
    if (t.closest('.mm-ts')) {
      toggleTs();
      return;
    }
    const sec = t.closest('[data-section]');
    if (sec) {
      section = sec.dataset.section;
      query = '';
      searchInput.value = '';
      const first = section === 'all' || section === 'mesh' ? null : STACK_ITEMS.find((i) => i.section === section);
      if (first && !STACK_ITEMS.some((i) => i.id === tool && i.section === section)) tool = first.id;
      renderFinder();
      fdMain.scrollTop = 0;
      return;
    }
    const toolBtn = t.closest('[data-tool]');
    if (toolBtn) {
      const fromNotes = Boolean(toolBtn.closest('.nt-body'));
      selectTool(toolBtn.dataset.tool, { reveal: fromNotes });
      return;
    }
    const nb = t.closest('[data-note]');
    if (nb) {
      note = nb.dataset.note;
      renderNote();
      showWin('notes');
      return;
    }
    const tb = t.closest('[data-tab]');
    if (tb) {
      setTab(tb.dataset.tab);
      return;
    }
    const dock = t.closest('[data-dock]');
    if (dock) {
      const id = dock.dataset.dock;
      if (!wins[id].hidden && front === id) {
        wins[id].classList.add('bounce');
        setTimeout(() => wins[id].classList.remove('bounce'), 400);
      }
      showWin(id);
      return;
    }
    const dt = t.closest('[data-dock-tool]');
    if (dt) {
      selectTool(dt.dataset.dockTool);
      return;
    }
    const dko = t.closest('[data-dkopen]');
    if (dko) {
      showWin(dko.dataset.dkopen);
      return;
    }
    const cw = t.closest('[data-close-win]');
    if (cw) {
      hideWin(cw.dataset.closeWin);
      return;
    }
    const mw = t.closest('[data-min-win]');
    if (mw) {
      hideWin(mw.dataset.minWin);
      return;
    }
    const xw = t.closest('[data-max-win]');
    if (xw) {
      const w = wins[xw.dataset.maxWin];
      w.classList.toggle('maxed');
      focusWin(xw.dataset.maxWin);
      if (xw.dataset.maxWin === 'term' && tab === 'game') requestAnimationFrame(() => game.size());
      return;
    }
    if (t.closest('.mac-exit')) close();
  });

  searchInput.addEventListener('input', () => {
    query = searchInput.value.trim();
    renderFinder();
  });

  Object.entries(wins).forEach(([id, w]) => {
    w.addEventListener('pointerdown', () => {
      if (front !== id) focusWin(id);
    });
  });

  // Drag windows by their title bars (desktop sizes only)
  stage.querySelectorAll('.mw-title').forEach((bar) => {
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, input, label') || window.innerWidth <= 760) return;
      const w = bar.parentElement;
      if (w.classList.contains('maxed')) return;
      const desk = w.parentElement.getBoundingClientRect();
      const r = w.getBoundingClientRect();
      const ox = e.clientX - r.left;
      const oy = e.clientY - r.top;
      bar.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const x = Math.min(desk.width - 80, Math.max(-r.width + 80, ev.clientX - desk.left - ox));
        const y = Math.min(desk.height - 30, Math.max(0, ev.clientY - desk.top - oy));
        w.style.left = `${x}px`;
        w.style.top = `${y}px`;
        w.style.right = 'auto';
        w.style.bottom = 'auto';
      };
      const up = () => {
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
        bar.removeEventListener('pointercancel', up);
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
      bar.addEventListener('pointercancel', up);
    });
  });

  function tick() {
    const d = new Date();
    clock.textContent = `${d.toLocaleDateString([], { weekday: 'short' })} ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  }

  function onKey(e) {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      // this Escape is the Mac's: the room must not also treat it as "leave the corner"
      e.stopImmediatePropagation();
      if (!tsMenu.hidden) {
        toggleTs(false);
        return;
      }
      close();
      return;
    }
    if (e.target === searchInput) return;
    if (front === 'term' && !wins.term.hidden) {
      if (tab === 'zsh' && e.key === 'Enter') {
        e.preventDefault();
        setTab('game');
        requestAnimationFrame(() => game.key(e));
        return;
      }
      if (tab === 'game' && game.key(e)) e.preventDefault();
    }
  }
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', () => {
    if (!open) return;
    paintWall();
    if (!wins.term.hidden && tab === 'game') game.size();
  });

  function openMac(origin, opts = {}) {
    if (open) return;
    open = true;
    lastFocus = document.activeElement;
    renderFinder();
    renderNote();
    if (origin) {
      stage.style.setProperty('--ox', `${Math.round(origin[0])}px`);
      stage.style.setProperty('--oy', `${Math.round(origin[1])}px`);
    }
    stage.hidden = false;
    document.body.classList.add('mac-open');
    requestAnimationFrame(() => stage.classList.add('on'));
    paintWall();
    // measure again once the zoom-in transform has settled
    setTimeout(() => {
      if (!open) return;
      paintWall();
      if (!wins.term.hidden && tab === 'game') game.size();
    }, RM ? 30 : 460);
    if (opts.tool) selectTool(opts.tool);
    else if (opts.win) showWin(opts.win);
    else focusWin(wins[front] && !wins[front].hidden ? front : 'notes');
    tick();
    clockTimer = setInterval(tick, 20000);
    setTimeout(() => {
      const target = front === 'stack' ? fdMain.querySelector('.fd-item.on') : front === 'notes' ? stage.querySelector('.nt-list .on') : stage.querySelector('[data-tab].on');
      (target || machine).focus({ preventScroll: true });
    }, RM ? 0 : 380);
  }

  function close() {
    if (!open) return;
    open = false;
    game.pause();
    toggleTs(false);
    clearInterval(clockTimer);
    stage.classList.remove('on');
    document.body.classList.remove('mac-open');
    setTimeout(() => {
      if (!open) stage.hidden = true;
    }, RM ? 0 : 320);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    if (onClose) onClose();
  }

  machine.tabIndex = -1;
  Object.values(wins).forEach((w) => { w.tabIndex = -1; });
  focusWin('notes');

  return {
    open: openMac,
    close,
    isOpen: () => open,
    showWin,
    selectTool,
    el: stage,
    screen,
    machine,
  };
}
