// Jake's 2015 MacBook Pro (OS X 10.10 Yosemite) — AI-Native Portfolio Desktop
// Orchestrates snappy 1.4s lid-open wake + fast password unlock, Yosemite spring-reveal,
// Window Manager, Menu Bar, Dock, Editorial Safari Showcase, AI Stack Inspector, Ghostty,
// Games & Me (+ 8x8 Voxel Canvas), 3-Column Finder + Quick Look, Notes, Preview, Activity Monitor, & Spotlight.

import { ME, WORK, PROJECTS } from '../../lib/content.js';
import { Tune } from '../../lib/tune.js';
import { YosemiteWallpaper, WALLPAPER_THEMES } from './wallpaper.js';
import { DOCK_ICONS, DESKTOP_FILE_ICONS } from './icons.js';
import {
  PREVIEW_ITEMS,
  FINDER_SECTIONS,
  GH_STATS,
  findFinderItem,
  loadNotesStore,
  saveNotesStore,
  renderFinder,
  renderQuickLookContent,
  renderNotes,
  renderPreview,
  renderActivityMonitor,
  renderPlainResume,
  escHtml,
} from './apps.js';
import {
  getRouteMeta,
  resolveSafariInput,
  getUrlSuggestions,
  renderSafariPage,
  renderHoverPreviewCard,
} from './safari.js';
import { AI_STACK, renderAIStackApp } from './stack.js';
import { VOXEL_PALETTE, VOXEL_PRESETS, renderGamesMeApp } from './games.js';
import { MacTerminal } from './terminal.js';

const TYPE_PAIRINGS = [
  {
    id: 'inter-jb',
    label: 'Inter + JetBrains',
    fonts: ['Inter:wght@300;400;500;600', 'JetBrains+Mono:wght@400;500'],
    vars: {
      '--f-display': '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
      '--f-body': '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
      '--f-mono': '"JetBrains Mono", ui-monospace, Menlo, monospace',
    },
  },
  {
    id: 'geist',
    label: 'Geist + Geist Mono',
    fonts: ['Geist:wght@300;400;500;600', 'Geist+Mono:wght@400;500'],
    vars: {
      '--f-display': '"Geist", -apple-system, sans-serif',
      '--f-body': '"Geist", -apple-system, sans-serif',
      '--f-mono': '"Geist Mono", ui-monospace, Menlo, monospace',
    },
  },
  {
    id: 'newsreader',
    label: 'Newsreader + Inter',
    fonts: ['Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400', 'Inter:wght@400;500;600', 'JetBrains+Mono:wght@400;500'],
    vars: {
      '--f-display': '"Newsreader", Georgia, serif',
      '--f-body': '"Inter", -apple-system, sans-serif',
      '--f-mono': '"JetBrains Mono", ui-monospace, Menlo, monospace',
    },
  },
  {
    id: 'system-menlo',
    label: 'SF / System + Menlo',
    fonts: [],
    vars: {
      '--f-display': '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif',
      '--f-body': '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif',
      '--f-mono': 'Menlo, Monaco, ui-monospace, monospace',
    },
  },
];

const APP_META = {
  safari: { title: 'Safari', w: 980, h: 748, x: 96, y: 34, minW: 460, minH: 360 },
  stack: { title: 'AI Stack', w: 880, h: 668, x: 148, y: 46, minW: 540, minH: 400 },
  ghostty: { title: 'Ghostty', w: 580, h: 396, x: 740, y: 330, minW: 380, minH: 260 },
  games: { title: 'Games & Me', w: 800, h: 560, x: 186, y: 78, minW: 520, minH: 380 },
  finder: { title: 'Finder', w: 780, h: 486, x: 184, y: 92, minW: 520, minH: 340 },
  notes: { title: 'Notes', w: 660, h: 450, x: 260, y: 118, minW: 440, minH: 310 },
  preview: { title: 'Preview', w: 800, h: 560, x: 210, y: 74, minW: 460, minH: 350 },
  activity: { title: 'Activity Monitor', w: 680, h: 490, x: 310, y: 102, minW: 460, minH: 360 },
};

let tabSeq = 1;
function makeTab(route = 'home') {
  return {
    id: `tab-${tabSeq++}`,
    route,
    history: [route],
    histIdx: 0,
  };
}

const initialTab = makeTab('home');

const state = {
  locked: true,
  sleeping: false,
  plainMode: false,
  spotlightOpen: false,
  quickLookItem: null,
  activeApp: 'safari',
  safariTheme: 'light', // light | graphite
  workFilter: 'all',
  sfStackFilter: 'all',
  expandedWork: { tutor: true },
  stackFilter: 'all',
  stackSelected: 'ghostty',
  stackView: 'tools', // tools | mesh
  gamesSection: 'minecraft',
  nowSpinning: 0,
  voxelCells: [...VOXEL_PRESETS.grass.cells],
  voxelColor: VOXEL_PALETTE[0].color,
  voxelBlocksPlaced: 0,
  tabs: [initialTab],
  activeTabId: initialTab.id,
  finderSection: 'jake',
  finderSelected: 'readme',
  notes: loadNotesStore(),
  notesActive: 'origin',
  previewItem: 'resume',
  previewZoom: 1,
  activityProc: 'seppia',
  zCounter: 30,
  windows: {},
  torontoTime: '',
  torontoShort: '',
};

// DOM references
const desktopStageEl = document.getElementById('desktop-stage');
const windowsLayerEl = document.getElementById('windows-layer');
const desktopIconsEl = document.getElementById('desktop-icons');
const dockEl = document.getElementById('dock-tray');
const menuActiveAppEl = document.getElementById('mb-active-app');
const menuClockEl = document.getElementById('mb-clock');
const lockClockEl = document.getElementById('lock-clock');
const lockScreenEl = document.getElementById('lock-screen');
const wakeVeilEl = document.getElementById('wake-veil');
const lockAvatarEl = document.getElementById('lock-avatar');
const lockFormEl = document.getElementById('lock-form');
const lockPassEl = document.getElementById('lock-pass-input');
const lockSubmitBtnEl = document.getElementById('lock-submit-btn');
const lockHintEl = document.getElementById('lock-hint');
const sleepCurtainEl = document.getElementById('sleep-curtain');
const deskCtxEl = document.getElementById('desktop-context');
const qlOverlayEl = document.getElementById('quicklook-overlay');
const qlTitleEl = document.getElementById('ql-title');
const qlBodyEl = document.getElementById('ql-body');
const qlOpenBtnEl = document.getElementById('ql-open-app');
const spotlightEl = document.getElementById('spotlight-overlay');
const spotlightInputEl = document.getElementById('spotlight-input');
const spotlightListEl = document.getElementById('spotlight-list');
const spotlightPreviewEl = document.getElementById('spotlight-preview');
const notifStackEl = document.getElementById('notif-stack');
const plainLayerEl = document.getElementById('plain-layer');
const aboutModalEl = document.getElementById('about-mac-modal');

const wallpaper = new YosemiteWallpaper(document.getElementById('wallpaper-canvas'));
let tune = null;
let ghosttyInstance = null;
let lockRaf = null;
let fpsHistory = Array.from({ length: 44 }, () => 60);

// --- Time helpers (Toronto / America/Toronto) ---
function updateClocks() {
  const now = new Date();
  let barStr = '';
  let fullStr = '';
  try {
    barStr = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'America/Toronto',
    }).format(now).replace(',', '');
    fullStr = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
      timeZone: 'America/Toronto',
    }).format(now);
  } catch {
    barStr = now.toTimeString().slice(0, 5);
    fullStr = barStr;
  }
  state.torontoShort = barStr;
  state.torontoTime = fullStr;
  if (menuClockEl) menuClockEl.textContent = barStr;
  if (lockClockEl) lockClockEl.textContent = barStr;
  document.querySelectorAll('[data-toronto-time]').forEach(el => {
    el.textContent = `Toronto · ${fullStr}`;
  });
}

// --- Notifications (2015 OS X Yosemite banner) ---
function showNotification(title, body, { action = null, duration = 4800 } = {}) {
  if (!notifStackEl) return;
  const el = document.createElement('div');
  el.className = 'os-notif';
  el.innerHTML = `
    <div class="os-notif-copy">
      <div class="os-notif-title">${escHtml(title)}</div>
      <div class="os-notif-body">${escHtml(body)}</div>
    </div>
    <button type="button" class="os-notif-close" aria-label="Dismiss">×</button>
  `;
  const remove = () => {
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 220);
  };
  el.querySelector('.os-notif-close').addEventListener('click', (e) => {
    e.stopPropagation();
    remove();
  });
  if (action) {
    el.classList.add('clickable');
    el.addEventListener('click', () => {
      action();
      remove();
    });
  }
  notifStackEl.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  if (duration > 0) setTimeout(remove, duration);
}

// --- Desktop Icons ---
function buildDesktopIcons() {
  const icons = [
    { id: 'readme', label: 'README.md', svg: DESKTOP_FILE_ICONS.md, act: () => navigate('home') },
    { id: 'stack', label: 'AI Stack', svg: DESKTOP_FILE_ICONS.stack, act: () => openApp('stack') },
    { id: 'games', label: 'Games & Me', svg: DESKTOP_FILE_ICONS.games, act: () => openApp('games') },
    { id: 'projects', label: 'Projects', svg: DESKTOP_FILE_ICONS.folder, act: () => { openApp('finder'); setFinderSection('projects'); } },
    { id: 'resume', label: 'Resume.pdf', svg: DESKTOP_FILE_ICONS.pdf, act: () => openPreview('resume') },
  ];
  desktopIconsEl.innerHTML = icons.map(ic => `
    <button type="button" class="desk-icon" data-desk-id="${ic.id}">
      <span class="desk-icon-art">${ic.svg}</span>
      <span class="desk-icon-lbl">${escHtml(ic.label)}</span>
    </button>
  `).join('');

  desktopIconsEl.querySelectorAll('.desk-icon').forEach((btn, idx) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      desktopIconsEl.querySelectorAll('.desk-icon').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      icons[idx].act();
    });
  });

  desktopStageEl.addEventListener('click', (e) => {
    if (e.target === desktopStageEl || e.target.id === 'wallpaper-canvas') {
      desktopIconsEl.querySelectorAll('.desk-icon').forEach(b => b.classList.remove('selected'));
      closeAllMenus();
      closeDesktopContext();
    }
  });

  // Authentic Yosemite Desktop Right-Click Context Menu
  desktopStageEl.addEventListener('contextmenu', (e) => {
    if (state.locked || state.plainMode) return;
    if (e.target.closest('.os-win, .menubar, .dock-wrap, .spotlight-overlay, .ql-overlay')) return;
    e.preventDefault();
    closeAllMenus();
    const rect = desktopStageEl.getBoundingClientRect();
    const menuW = 204;
    const menuH = 220;
    const x = Math.min(Math.max(8, e.clientX - rect.left), rect.width - menuW - 8);
    const y = Math.min(Math.max(28, e.clientY - rect.top), rect.height - menuH - 72);
    deskCtxEl.style.left = `${x}px`;
    deskCtxEl.style.top = `${y}px`;
    deskCtxEl.classList.add('open');
    deskCtxEl.setAttribute('aria-hidden', 'false');
  });
}

function closeDesktopContext() {
  deskCtxEl.classList.remove('open');
  deskCtxEl.setAttribute('aria-hidden', 'true');
}

// --- Dock with authentic 2015 magnification ---
const DOCK_ITEMS = [
  { id: 'finder', label: 'Finder', icon: DOCK_ICONS.finder, app: 'finder' },
  { id: 'safari', label: 'Safari', icon: DOCK_ICONS.safari, app: 'safari' },
  { id: 'stack', label: `AI Stack (${AI_STACK.length})`, icon: DOCK_ICONS.stack, app: 'stack' },
  { id: 'ghostty', label: 'Ghostty', icon: DOCK_ICONS.ghostty, app: 'ghostty' },
  { id: 'games', label: 'Games & Me', icon: DOCK_ICONS.games, app: 'games' },
  { id: 'notes', label: 'Notes', icon: DOCK_ICONS.notes, app: 'notes' },
  { id: 'preview', label: 'Preview', icon: DOCK_ICONS.preview, app: 'preview' },
  { id: 'activity', label: 'Activity Monitor', icon: DOCK_ICONS.activity, app: 'activity' },
  { sep: true },
  { id: 'projects-stack', label: 'Flagship Builds', icon: DOCK_ICONS.projects, action: () => navigate('work') },
];

function buildDock() {
  dockEl.innerHTML = DOCK_ITEMS.map(item => {
    if (item.sep) return `<span class="dock-sep" aria-hidden="true"></span>`;
    return `
      <button type="button" class="dock-item" data-dock-id="${item.id}" ${item.app ? `data-dock-app="${item.app}"` : ''} aria-label="${escHtml(item.label)}">
        <span class="dock-tip">${escHtml(item.label)}</span>
        <span class="dock-ico">${item.icon}</span>
        <span class="dock-dot" aria-hidden="true"></span>
      </button>
    `;
  }).join('');

  dockEl.querySelectorAll('.dock-item').forEach(btn => {
    const def = DOCK_ITEMS.find(d => d.id === btn.dataset.dockId);
    btn.addEventListener('click', () => {
      btn.classList.remove('bouncing');
      void btn.offsetWidth;
      btn.classList.add('bouncing');
      if (def.action) {
        def.action();
      } else if (def.app) {
        openApp(def.app);
      }
    });
  });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    dockEl.addEventListener('pointermove', (e) => {
      if (window.innerWidth <= 768) return;
      const items = dockEl.querySelectorAll('.dock-item');
      items.forEach(item => {
        const rect = item.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const dist = Math.abs(e.clientX - cx);
        const maxDist = 115;
        const scale = dist < maxDist ? 1 + 0.42 * Math.cos((dist / maxDist) * (Math.PI / 2)) : 1;
        const lift = (scale - 1) * 26;
        item.style.setProperty('--dk-scale', scale.toFixed(3));
        item.style.setProperty('--dk-lift', `${lift.toFixed(1)}px`);
      });
    });
    dockEl.addEventListener('pointerleave', () => {
      dockEl.querySelectorAll('.dock-item').forEach(item => {
        item.style.setProperty('--dk-scale', '1');
        item.style.setProperty('--dk-lift', '0px');
      });
    });
  }
}

function syncDockIndicators() {
  dockEl.querySelectorAll('.dock-item[data-dock-app]').forEach(btn => {
    const id = btn.dataset.dockApp;
    const w = state.windows[id];
    btn.classList.toggle('running', !!(w && w.open));
    btn.classList.toggle('focused', !!(w && w.open && !w.minimized && state.activeApp === id));
  });
}

// --- Window Manager ---
function normalizeAppId(appId) {
  if (appId === 'terminal') return 'ghostty';
  return appId;
}

function createWindow(appId) {
  const meta = APP_META[appId];
  const stageW = desktopStageEl.clientWidth || window.innerWidth;
  const stageH = desktopStageEl.clientHeight || window.innerHeight;
  const w = Math.min(meta.w, Math.max(320, stageW - 36));
  const h = Math.min(meta.h, Math.max(300, stageH - 110));

  let x;
  let y;
  if (appId === 'safari') {
    x = Math.max(16, Math.min(Math.round((stageW - w) * 0.28), stageW - w - 120));
    y = Math.max(34, Math.min(meta.y, stageH - h - 84));
  } else if (appId === 'ghostty') {
    x = Math.max(16, Math.min(stageW - w - 114, Math.round(stageW * 0.52)));
    y = Math.max(46, Math.min(stageH - h - 84, Math.round(stageH * 0.44)));
  } else {
    x = Math.max(12, Math.min(meta.x, stageW - w - 16));
    y = Math.max(34, Math.min(meta.y, stageH - h - 84));
  }

  const win = document.createElement('section');
  win.className = `os-win win-${appId}`;
  win.dataset.app = appId;
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', meta.title);
  win.style.left = `${x}px`;
  win.style.top = `${y}px`;
  win.style.width = `${w}px`;
  win.style.height = `${h}px`;

  if (appId === 'safari') {
    win.innerHTML = `
      <header class="win-chrome safari-chrome" data-drag-handle>
        <div class="traffic-lights">
          <button type="button" class="tl tl-close" data-win-act="close" aria-label="Close Safari"><span>×</span></button>
          <button type="button" class="tl tl-min" data-win-act="min" aria-label="Minimize Safari"><span>−</span></button>
          <button type="button" class="tl tl-max" data-win-act="max" aria-label="Zoom Safari"><span>+</span></button>
        </div>
        <div class="sf-nav-btns">
          <button type="button" class="sf-tb-btn" data-sf-nav="back" aria-label="Back">‹</button>
          <button type="button" class="sf-tb-btn" data-sf-nav="fwd" aria-label="Forward">›</button>
        </div>
        <button type="button" class="sf-tb-btn sf-side-btn" data-action="open-finder" title="Open Finder" aria-label="Open Finder">◧</button>
        <form class="sf-url-form" autocomplete="off">
          <div class="sf-url-pill">
            <span class="sf-lock" aria-hidden="true">🔒</span>
            <input type="text" class="sf-url-input" data-sf-url-in value="jakemaly.me" placeholder="Search or enter website name" spellcheck="false" autocomplete="off" aria-label="Address and search bar" />
            <button type="button" class="sf-reload" data-sf-reload aria-label="Reload page">↻</button>
            <span class="sf-progress" data-sf-progress aria-hidden="true"></span>
          </div>
          <div class="sf-url-suggest" data-sf-suggest role="listbox" aria-hidden="true"></div>
        </form>
        <div class="sf-right-btns">
          <button type="button" class="sf-tb-btn" data-action="plain-mode" title="Plain Résumé View" aria-label="Plain Résumé View">⇪</button>
          <button type="button" class="sf-tb-btn" data-sf-newtab title="New Tab (Favorites)" aria-label="New Tab">＋</button>
        </div>
      </header>
      <div class="sf-tabbar" role="tablist" aria-label="Safari tabs"></div>
      <div class="win-body safari-body" data-win-body></div>
      <div class="win-resize" data-resize-handle aria-hidden="true"></div>
    `;
  } else {
    const rightMeta = appId === 'ghostty'
      ? 'metal · zsh'
      : appId === 'stack'
        ? `${AI_STACK.length} tools · mesh`
        : appId === 'games'
          ? 'music · games · media'
          : '';
    win.innerHTML = `
      <header class="win-chrome ${appId === 'ghostty' ? 'ghostty-chrome' : ''}" data-drag-handle>
        <div class="traffic-lights">
          <button type="button" class="tl tl-close" data-win-act="close" aria-label="Close ${meta.title}"><span>×</span></button>
          <button type="button" class="tl tl-min" data-win-act="min" aria-label="Minimize ${meta.title}"><span>−</span></button>
          <button type="button" class="tl tl-max" data-win-act="max" aria-label="Zoom ${meta.title}"><span>+</span></button>
        </div>
        <div class="win-title">${escHtml(appId === 'ghostty' ? 'jake@mbp ~ ghostty' : meta.title)}</div>
        <div class="win-right-meta">${escHtml(rightMeta)}</div>
      </header>
      <div class="win-body" data-win-body></div>
      <div class="win-resize" data-resize-handle aria-hidden="true"></div>
    `;
  }

  windowsLayerEl.appendChild(win);

  const wState = {
    id: appId,
    el: win,
    open: false,
    minimized: false,
    maximized: false,
    rect: { x, y, w, h },
    savedRect: null,
  };
  state.windows[appId] = wState;

  win.addEventListener('pointerdown', () => focusApp(appId));

  win.querySelectorAll('[data-win-act]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const act = btn.dataset.winAct;
      if (act === 'close') closeApp(appId);
      if (act === 'min') minimizeApp(appId);
      if (act === 'max') toggleMaximizeApp(appId);
    });
  });

  // Dragging by titlebar
  const dragHandle = win.querySelector('[data-drag-handle]');
  dragHandle.addEventListener('pointerdown', (e) => {
    if (window.innerWidth <= 768) return;
    if (e.target.closest('button, input, .sf-url-form')) return;
    if (wState.maximized) return;
    e.preventDefault();
    focusApp(appId);
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = wState.rect.x;
    const origY = wState.rect.y;
    win.classList.add('dragging');

    const onMove = (ev) => {
      const nx = Math.max(-wState.rect.w + 120, Math.min(origX + (ev.clientX - startX), (desktopStageEl.clientWidth || window.innerWidth) - 80));
      const ny = Math.max(24, Math.min(origY + (ev.clientY - startY), (desktopStageEl.clientHeight || window.innerHeight) - 70));
      wState.rect.x = nx;
      wState.rect.y = ny;
      win.style.left = `${nx}px`;
      win.style.top = `${ny}px`;
    };
    const onUp = () => {
      win.classList.remove('dragging');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  dragHandle.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, input, .sf-url-form')) return;
    toggleMaximizeApp(appId);
  });

  // Resize handle
  const resizeHandle = win.querySelector('[data-resize-handle]');
  resizeHandle.addEventListener('pointerdown', (e) => {
    if (window.innerWidth <= 768) return;
    e.preventDefault();
    e.stopPropagation();
    focusApp(appId);
    wState.maximized = false;
    win.classList.remove('maximized');
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = wState.rect.w;
    const origH = wState.rect.h;

    const onMove = (ev) => {
      const nw = Math.max(meta.minW, Math.min(origW + (ev.clientX - startX), (desktopStageEl.clientWidth || window.innerWidth) - wState.rect.x - 8));
      const nh = Math.max(meta.minH, Math.min(origH + (ev.clientY - startY), (desktopStageEl.clientHeight || window.innerHeight) - wState.rect.y - 68));
      wState.rect.w = nw;
      wState.rect.h = nh;
      win.style.width = `${nw}px`;
      win.style.height = `${nh}px`;
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  if (appId === 'safari') {
    wireSafariChrome(win);
  }

  return wState;
}

function hydrateWindowContent(appId) {
  const w = state.windows[appId];
  if (!w) return;
  const body = w.el.querySelector('[data-win-body]');
  if (appId === 'safari') {
    renderSafariChromeState();
    renderSafariContent();
  } else if (appId === 'stack') {
    renderAIStackContent();
  } else if (appId === 'ghostty') {
    if (!ghosttyInstance) {
      ghosttyInstance = new MacTerminal(body, {
        openApp: (id) => openApp(id),
        navigate: (route) => navigate(route),
        openPreview: (id) => openPreview(id),
      });
    }
  } else if (appId === 'games') {
    renderGamesContent();
  } else if (appId === 'finder') {
    renderFinderContent();
  } else if (appId === 'notes') {
    renderNotesContent();
  } else if (appId === 'preview') {
    renderPreviewContent();
  } else if (appId === 'activity') {
    renderActivityContent();
  }
}

function openApp(rawId, { focus = true } = {}) {
  const appId = normalizeAppId(rawId);
  if (!APP_META[appId]) return;
  if (state.plainMode) plainMode(false);
  let w = state.windows[appId];
  if (!w) w = createWindow(appId);
  w.open = true;
  w.minimized = false;
  w.el.classList.add('open');
  w.el.classList.remove('minimized');
  hydrateWindowContent(appId);
  if (focus) focusApp(appId);
  syncDockIndicators();
  syncFpsLoop();
}

function openStackTool(toolId) {
  state.stackFilter = 'all';
  state.stackView = 'tools';
  if (AI_STACK.some(t => t.id === toolId)) {
    state.stackSelected = toolId;
  }
  openApp('stack');
}

function closeApp(appId) {
  const w = state.windows[appId];
  if (!w) return;
  w.open = false;
  w.minimized = false;
  w.el.classList.remove('open', 'active', 'minimized');
  const top = Object.values(state.windows)
    .filter(x => x.open && !x.minimized)
    .sort((a, b) => Number(b.el.style.zIndex || 0) - Number(a.el.style.zIndex || 0))[0];
  if (top) {
    focusApp(top.id);
  } else {
    state.activeApp = 'finder';
    if (menuActiveAppEl) menuActiveAppEl.textContent = 'Finder';
  }
  syncDockIndicators();
  syncFpsLoop();
}

function minimizeApp(appId) {
  const w = state.windows[appId];
  if (!w) return;
  w.minimized = true;
  w.el.classList.add('minimized');
  w.el.classList.remove('active');
  const top = Object.values(state.windows)
    .filter(x => x.open && !x.minimized)
    .sort((a, b) => Number(b.el.style.zIndex || 0) - Number(a.el.style.zIndex || 0))[0];
  if (top) focusApp(top.id);
  syncDockIndicators();
  syncFpsLoop();
}

function toggleMaximizeApp(appId) {
  const w = state.windows[appId];
  if (!w) return;
  w.maximized = !w.maximized;
  w.el.classList.toggle('maximized', w.maximized);
  if (w.maximized) {
    w.savedRect = { ...w.rect };
  } else if (w.savedRect) {
    w.rect = { ...w.savedRect };
    w.el.style.left = `${w.rect.x}px`;
    w.el.style.top = `${w.rect.y}px`;
    w.el.style.width = `${w.rect.w}px`;
    w.el.style.height = `${w.rect.h}px`;
  }
  focusApp(appId);
}

function focusApp(appId) {
  const w = state.windows[appId];
  if (!w || !w.open) return;
  state.zCounter += 1;
  Object.values(state.windows).forEach(other => {
    other.el.classList.toggle('active', other.id === appId);
  });
  w.el.style.zIndex = String(state.zCounter);
  state.activeApp = appId;
  if (menuActiveAppEl) menuActiveAppEl.textContent = APP_META[appId]?.title || 'Finder';
  syncDockIndicators();
}

// ============================================================================
// AI STACK APP (11 Tools Split-Pane Inspector + Tailscale Mesh & Benchmarks)
// ============================================================================
function renderAIStackContent() {
  const w = state.windows.stack;
  if (!w) return;
  const body = w.el.querySelector('[data-win-body]');
  body.innerHTML = renderAIStackApp(state.stackFilter, state.stackSelected, state.stackView);

  body.querySelectorAll('[data-stack-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.stackView = btn.dataset.stackView === 'mesh' ? 'mesh' : 'tools';
      renderAIStackContent();
    });
  });

  body.querySelectorAll('[data-stack-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.stackFilter = btn.dataset.stackFilter;
      renderAIStackContent();
    });
  });

  body.querySelectorAll('[data-stack-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.stackSelected = btn.dataset.stackTool;
      renderAIStackContent();
    });
  });

  body.querySelectorAll('[data-stack-proj]').forEach(btn => {
    btn.addEventListener('click', () => navigate(`project:${btn.dataset.stackProj}`));
  });

  body.querySelector('[data-stack-exp]')?.addEventListener('click', () => navigate('experience'));
  body.querySelector('[data-stack-open-safari]')?.addEventListener('click', () => navigate('stack'));
}

// ============================================================================
// GAMES & ME APP (8 Games + 8x8 Voxel Canvas, Music Rotation, Media, Sites)
// ============================================================================
function renderGamesContent() {
  const w = state.windows.games;
  if (!w) return;
  const body = w.el.querySelector('[data-win-body]');
  const prevScroll = body.querySelector('.gm-content')?.scrollTop || 0;
  body.innerHTML = renderGamesMeApp({
    activeSection: state.gamesSection,
    voxelCells: state.voxelCells,
    activeColor: state.voxelColor,
    blocksPlaced: state.voxelBlocksPlaced,
    nowSpinning: state.nowSpinning,
  });

  body.querySelectorAll('[data-gm-sec]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.gamesSection = btn.dataset.gmSec;
      renderGamesContent();
    });
  });

  body.querySelectorAll('[data-spin-album]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.spinAlbum);
      if (Number.isNaN(idx)) return;
      state.nowSpinning = idx;
      const sc = body.querySelector('.gm-content')?.scrollTop || 0;
      renderGamesContent();
      const nextContent = body.querySelector('.gm-content');
      if (nextContent) nextContent.scrollTop = sc;
    });
  });

  body.querySelectorAll('[data-gm-safari]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.gmSafari));
  });

  body.querySelectorAll('[data-preview]').forEach(el => {
    el.addEventListener('click', () => openPreview(el.dataset.preview));
  });

  if (prevScroll > 0 && state.gamesSection === 'minecraft') {
    const contentEl = body.querySelector('.gm-content');
    if (contentEl) contentEl.scrollTop = prevScroll;
  }

  // Wire lightweight 8x8 Voxel Canvas (click & drag painting, zero rAF)
  const gridEl = body.querySelector('[data-voxel-grid]');
  const countEl = body.querySelector('[data-voxel-count]');
  if (gridEl) {
    let painting = false;
    const paintCell = (cellBtn) => {
      const idx = Number(cellBtn.dataset.voxIdx);
      if (Number.isNaN(idx)) return;
      if (state.voxelCells[idx] === state.voxelColor) return;
      state.voxelCells[idx] = state.voxelColor;
      cellBtn.style.background = state.voxelColor;
      state.voxelBlocksPlaced += 1;
      if (countEl) countEl.textContent = String(state.voxelBlocksPlaced);
    };

    gridEl.querySelectorAll('[data-vox-idx]').forEach(btn => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        painting = true;
        paintCell(btn);
      });
      btn.addEventListener('pointerenter', () => {
        if (painting) paintCell(btn);
      });
    });
    const stopPaint = () => { painting = false; };
    window.addEventListener('pointerup', stopPaint, { once: false });
    gridEl.addEventListener('pointerleave', stopPaint);
  }

  body.querySelectorAll('[data-vox-color]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.voxelColor = btn.dataset.voxColor;
      body.querySelectorAll('[data-vox-color]').forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  body.querySelectorAll('[data-voxel-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = VOXEL_PRESETS[btn.dataset.voxelPreset];
      if (!preset) return;
      state.voxelCells = [...preset.cells];
      renderGamesContent();
    });
  });
}

// ============================================================================
// REBUILT SAFARI 2015 — Real Tabs, Editable URL Bar, History, Favorites
// ============================================================================
function getActiveTab() {
  return state.tabs.find(t => t.id === state.activeTabId) || state.tabs[0];
}

function pulseSafariProgress() {
  const w = state.windows.safari;
  if (!w) return;
  const bar = w.el.querySelector('[data-sf-progress]');
  if (!bar) return;
  bar.classList.remove('loading');
  void bar.offsetWidth;
  bar.classList.add('loading');
}

function wireSafariChrome(win) {
  const backBtn = win.querySelector('[data-sf-nav="back"]');
  const fwdBtn = win.querySelector('[data-sf-nav="fwd"]');
  const reloadBtn = win.querySelector('[data-sf-reload]');
  const newTabBtn = win.querySelector('[data-sf-newtab]');
  const form = win.querySelector('.sf-url-form');
  const urlIn = win.querySelector('[data-sf-url-in]');
  const suggestEl = win.querySelector('[data-sf-suggest]');

  const hideSuggest = () => {
    suggestEl.classList.remove('open');
    suggestEl.setAttribute('aria-hidden', 'true');
  };

  const renderSuggest = (val) => {
    const items = getUrlSuggestions(val);
    if (!items.length) {
      hideSuggest();
      return;
    }
    suggestEl.innerHTML = items.map(it => `
      <button type="button" class="sf-sug-row" data-sug-route="${escHtml(it.route)}">
        <strong>${escHtml(it.url)}</strong>
        <span>${escHtml(it.label)}</span>
      </button>
    `).join('');
    suggestEl.classList.add('open');
    suggestEl.setAttribute('aria-hidden', 'false');
    suggestEl.querySelectorAll('[data-sug-route]').forEach(btn => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        hideSuggest();
        urlIn.blur();
        navigate(btn.dataset.sugRoute);
      });
    });
  };

  urlIn.addEventListener('focus', () => {
    urlIn.select();
    renderSuggest(urlIn.value);
  });
  urlIn.addEventListener('input', () => renderSuggest(urlIn.value));
  urlIn.addEventListener('blur', () => {
    setTimeout(hideSuggest, 120);
    const meta = getRouteMeta(getActiveTab().route);
    urlIn.value = meta.url;
  });
  urlIn.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const meta = getRouteMeta(getActiveTab().route);
      urlIn.value = meta.url;
      hideSuggest();
      urlIn.blur();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const route = resolveSafariInput(urlIn.value);
    hideSuggest();
    urlIn.blur();
    navigate(route);
  });

  backBtn.addEventListener('click', () => {
    const tab = getActiveTab();
    if (tab.histIdx > 0) {
      tab.histIdx--;
      tab.route = tab.history[tab.histIdx];
      renderSafariChromeState();
      renderSafariContent();
      pulseSafariProgress();
    }
  });

  fwdBtn.addEventListener('click', () => {
    const tab = getActiveTab();
    if (tab.histIdx < tab.history.length - 1) {
      tab.histIdx++;
      tab.route = tab.history[tab.histIdx];
      renderSafariChromeState();
      renderSafariContent();
      pulseSafariProgress();
    }
  });

  reloadBtn.addEventListener('click', () => {
    pulseSafariProgress();
    renderSafariContent();
  });

  newTabBtn.addEventListener('click', () => newTab('favorites'));
}

function renderSafariChromeState() {
  const w = state.windows.safari;
  if (!w) return;
  const tab = getActiveTab();
  const meta = getRouteMeta(tab.route);

  const urlIn = w.el.querySelector('[data-sf-url-in]');
  if (urlIn && document.activeElement !== urlIn) {
    urlIn.value = meta.url;
  }

  const backBtn = w.el.querySelector('[data-sf-nav="back"]');
  const fwdBtn = w.el.querySelector('[data-sf-nav="fwd"]');
  if (backBtn) backBtn.disabled = tab.histIdx <= 0;
  if (fwdBtn) fwdBtn.disabled = tab.histIdx >= tab.history.length - 1;

  const bar = w.el.querySelector('.sf-tabbar');
  bar.innerHTML = `
    <div class="sf-tabs-track">
      ${state.tabs.map(t => {
        const tm = getRouteMeta(t.route);
        const active = t.id === state.activeTabId;
        return `
          <div class="sf-tab ${active ? 'active' : ''}" role="tab" aria-selected="${active}" data-sf-tab-id="${t.id}">
            <button type="button" class="sf-tab-close" data-sf-tab-close="${t.id}" aria-label="Close tab">×</button>
            <span class="sf-tab-lbl">${escHtml(tm.title)}</span>
          </div>
        `;
      }).join('')}
    </div>
    <button type="button" class="sf-tab-add" data-sf-tab-add title="New Tab" aria-label="New Tab">+</button>
  `;

  bar.querySelectorAll('[data-sf-tab-id]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-sf-tab-close]')) return;
      state.activeTabId = el.dataset.sfTabId;
      renderSafariChromeState();
      renderSafariContent();
    });
  });
  bar.querySelectorAll('[data-sf-tab-close]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeTab(btn.dataset.sfTabClose);
    });
  });
  bar.querySelector('[data-sf-tab-add]')?.addEventListener('click', () => newTab('favorites'));
}

function renderSafariContent({ preserveScroll = false } = {}) {
  const w = state.windows.safari;
  if (!w) return;
  const tab = getActiveTab();
  const body = w.el.querySelector('[data-win-body]');
  const prevScroll = preserveScroll ? body.scrollTop : 0;
  body.dataset.sfSurface = state.safariTheme;
  body.innerHTML = renderSafariPage(tab.route, {
    safariTheme: state.safariTheme,
    workFilter: state.workFilter,
    stackFilter: state.sfStackFilter,
    torontoTime: state.torontoTime,
    expandedWork: state.expandedWork,
    nowSpinning: state.nowSpinning,
  });
  body.scrollTop = preserveScroll ? prevScroll : 0;

  body.querySelectorAll('[data-spin-album]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.spinAlbum);
      if (Number.isNaN(idx)) return;
      state.nowSpinning = idx;
      renderSafariContent({ preserveScroll: true });
      if (state.windows.games?.open) renderGamesContent();
    });
  });

  body.querySelectorAll('[data-sf-go]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.sfGo));
  });

  body.querySelectorAll('[data-sf-theme-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.safariTheme = state.safariTheme === 'graphite' ? 'light' : 'graphite';
      if (tune && tune.state.surface !== state.safariTheme) {
        tune.set('surface', state.safariTheme);
      } else {
        renderSafariContent();
      }
    });
  });

  body.querySelectorAll('[data-work-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.workFilter = btn.dataset.workFilter;
      renderSafariContent();
    });
  });

  body.querySelectorAll('[data-sf-stack-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.sfStackFilter = btn.dataset.sfStackFilter;
      renderSafariContent();
    });
  });

  body.querySelectorAll('[data-open-stack-tool]').forEach(btn => {
    btn.addEventListener('click', () => openStackTool(btn.dataset.openStackTool));
  });

  body.querySelectorAll('[data-exp-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.expToggle;
      state.expandedWork[id] = !state.expandedWork[id];
      renderSafariContent();
    });
  });

  body.querySelectorAll('[data-preview]').forEach(el => {
    el.addEventListener('click', () => openPreview(el.dataset.preview));
  });

  body.querySelectorAll('[data-finder-reveal]').forEach(btn => {
    btn.addEventListener('click', () => {
      openApp('finder');
      state.finderSection = 'projects';
      state.finderSelected = 'proj-' + btn.dataset.finderReveal;
      renderFinderContent();
    });
  });

  // Inline mementos bento demo playback toggle
  const vidTile = body.querySelector('[data-bento-video-tile]');
  if (vidTile) {
    const playBtn = vidTile.querySelector('[data-bento-play]');
    const videoEl = vidTile.querySelector('.bento-video');
    playBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const playing = vidTile.classList.toggle('playing');
      if (playing) {
        playBtn.textContent = '❚❚ Pause';
        videoEl?.play().catch(() => {});
      } else {
        playBtn.textContent = '▶ Play Demo';
        videoEl?.pause();
      }
    });
  }

  // Subtle floating hover preview on Flagship Builds rows
  const previewBox = body.querySelector('[data-hover-preview]');
  if (previewBox) {
    const rows = body.querySelectorAll('[data-hover-proj]');
    rows.forEach(row => {
      row.addEventListener('mouseenter', () => {
        if (window.innerWidth <= 840) return;
        const projId = row.dataset.hoverProj;
        previewBox.innerHTML = renderHoverPreviewCard(projId);
        const wrapRect = previewBox.parentElement.getBoundingClientRect();
        const rowRect = row.getBoundingClientRect();
        const top = Math.max(0, Math.min(rowRect.top - wrapRect.top - 32, wrapRect.height - 156));
        previewBox.style.top = `${top}px`;
        previewBox.classList.add('visible');
      });
    });
    const listWrap = body.querySelector('.ed-work-wrap');
    listWrap?.addEventListener('mouseleave', () => {
      previewBox.classList.remove('visible');
    });
  }
}

function navigate(routeOrInput, pushHistory = true) {
  const isCanonical = routeOrInput === 'home'
    || routeOrInput === 'favorites'
    || routeOrInput === 'work'
    || routeOrInput === 'stack'
    || routeOrInput === 'experience'
    || routeOrInput === 'github'
    || routeOrInput === 'me'
    || routeOrInput === 'about'
    || String(routeOrInput).startsWith('project:')
    || String(routeOrInput).startsWith('search:');
  let route = isCanonical ? routeOrInput : resolveSafariInput(routeOrInput);
  if (route === 'about') route = 'me';

  const tab = getActiveTab();
  tab.route = route;
  if (pushHistory && tab.history[tab.histIdx] !== route) {
    tab.history = tab.history.slice(0, tab.histIdx + 1);
    tab.history.push(route);
    tab.histIdx = tab.history.length - 1;
  }

  if (!state.windows.safari || !state.windows.safari.open) {
    openApp('safari');
  } else {
    renderSafariChromeState();
    renderSafariContent();
    focusApp('safari');
  }
  pulseSafariProgress();
}

function newTab(route = 'favorites') {
  const t = makeTab(route);
  state.tabs.push(t);
  state.activeTabId = t.id;
  if (!state.windows.safari || !state.windows.safari.open) {
    openApp('safari');
  } else {
    renderSafariChromeState();
    renderSafariContent();
    focusApp('safari');
  }
}

function closeTab(tabId) {
  if (state.tabs.length <= 1) {
    const sole = state.tabs[0];
    sole.route = 'favorites';
    sole.history = ['favorites'];
    sole.histIdx = 0;
    renderSafariChromeState();
    renderSafariContent();
    return;
  }
  const idx = state.tabs.findIndex(t => t.id === tabId);
  if (idx < 0) return;
  state.tabs.splice(idx, 1);
  if (state.activeTabId === tabId) {
    state.activeTabId = state.tabs[Math.max(0, idx - 1)].id;
  }
  renderSafariChromeState();
  renderSafariContent();
}

// ============================================================================
// FINDER (3-Column Miller View) + SPACEBAR QUICK LOOK HUD
// ============================================================================
function setFinderSection(secId) {
  state.finderSection = FINDER_SECTIONS[secId] ? secId : 'jake';
  state.finderSelected = FINDER_SECTIONS[state.finderSection].items[0]?.id || null;
  renderFinderContent();
}

function renderFinderContent() {
  const w = state.windows.finder;
  if (!w) return;
  const body = w.el.querySelector('[data-win-body]');
  body.innerHTML = renderFinder(state.finderSection, state.finderSelected);

  body.querySelectorAll('[data-finder-sec]').forEach(btn => {
    btn.addEventListener('click', () => setFinderSection(btn.dataset.finderSec));
  });

  body.querySelectorAll('[data-finder-item]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.finderSelected = btn.dataset.finderItem;
      renderFinderContent();
    });
    btn.addEventListener('dblclick', () => openFinderItem(btn.dataset.finderItem));
  });

  body.querySelectorAll('[data-finder-open]').forEach(btn => {
    btn.addEventListener('click', () => openFinderItem(btn.dataset.finderOpen));
  });

  body.querySelectorAll('[data-finder-ql]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = findFinderItem(state.finderSection, btn.dataset.finderQl);
      if (item) openQuickLook(item);
    });
  });
}

function openFinderItem(itemId) {
  const item = findFinderItem(state.finderSection, itemId);
  if (!item?.open) return;
  const o = item.open;
  if (o.finderSection) setFinderSection(o.finderSection);
  else if (o.app === 'safari') navigate(o.route || 'home');
  else if (o.app === 'preview') openPreview(o.item);
  else if (o.app === 'notes') {
    if (o.noteId) state.notesActive = o.noteId;
    openApp('notes');
  } else if (o.app) openApp(o.app);
  else if (o.action === 'about-mac') toggleAboutMac(true);
  else if (o.action === 'plain-mode') plainMode(true);
}

function openQuickLook(itemOrKey = 'resume') {
  let item = itemOrKey;
  if (typeof itemOrKey === 'string') {
    if (itemOrKey === 'resume') {
      item = FINDER_SECTIONS.jake.items.find(i => i.id === 'resume');
    } else {
      for (const sec of Object.values(FINDER_SECTIONS)) {
        const hit = sec.items.find(i => i.id === itemOrKey || i.name.toLowerCase() === itemOrKey.toLowerCase());
        if (hit) { item = hit; break; }
      }
    }
  }
  if (!item) return;
  state.quickLookItem = item;
  qlTitleEl.textContent = item.name;
  qlBodyEl.innerHTML = renderQuickLookContent(item);
  qlOpenBtnEl.onclick = () => {
    closeQuickLook();
    if (item.open) {
      const o = item.open;
      if (o.finderSection) { openApp('finder'); setFinderSection(o.finderSection); }
      else if (o.app === 'safari') navigate(o.route || 'home');
      else if (o.app === 'preview') openPreview(o.item);
      else if (o.app === 'notes') { if (o.noteId) state.notesActive = o.noteId; openApp('notes'); }
      else if (o.app) openApp(o.app);
    }
  };
  qlOverlayEl.classList.add('open');
  qlOverlayEl.setAttribute('aria-hidden', 'false');
}

function closeQuickLook() {
  state.quickLookItem = null;
  qlOverlayEl.classList.remove('open');
  qlOverlayEl.setAttribute('aria-hidden', 'true');
  qlBodyEl.innerHTML = '';
}

// ============================================================================
// NOTES.APP — Live Editable & Persistent (localStorage)
// ============================================================================
function createNewNote() {
  const id = 'note-' + Date.now();
  const note = {
    id,
    title: 'Untitled Note',
    updated: state.torontoShort || 'Just now',
    body: '',
  };
  state.notes.unshift(note);
  state.notesActive = id;
  saveNotesStore(state.notes);
  openApp('notes');
  setTimeout(() => {
    const inp = state.windows.notes?.el.querySelector('[data-note-title]');
    if (inp) { inp.focus(); inp.select(); }
  }, 30);
}

function renderNotesContent() {
  const w = state.windows.notes;
  if (!w) return;
  const body = w.el.querySelector('[data-win-body]');
  body.innerHTML = renderNotes(state.notes, state.notesActive);

  body.querySelectorAll('[data-note-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.notesActive = btn.dataset.noteId;
      renderNotesContent();
    });
  });

  body.querySelector('[data-note-new]')?.addEventListener('click', () => createNewNote());

  body.querySelector('[data-note-delete]')?.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.noteDelete;
    if (state.notes.length <= 1) return;
    state.notes = state.notes.filter(n => n.id !== id);
    state.notesActive = state.notes[0].id;
    saveNotesStore(state.notes);
    renderNotesContent();
  });

  const titleIn = body.querySelector('[data-note-title]');
  const bodyIn = body.querySelector('[data-note-body]');
  const statusEl = body.querySelector('[data-note-status]');

  const persistEdit = () => {
    const active = state.notes.find(n => n.id === state.notesActive) || state.notes[0];
    if (!active) return;
    active.title = titleIn.value;
    active.body = bodyIn.value;
    active.updated = state.torontoShort || 'Just now';
    saveNotesStore(state.notes);
    if (statusEl) statusEl.textContent = `Saved locally · ${active.updated}`;
    const row = body.querySelector(`[data-note-id="${active.id}"]`);
    if (row) {
      const strong = row.querySelector('strong');
      const snip = row.querySelector('.note-snip');
      const meta = row.querySelector('.note-meta');
      if (strong) strong.textContent = active.title || 'Untitled Note';
      if (snip) snip.textContent = ((active.body || '').split('\n').find(l => l.trim()) || 'Empty note').slice(0, 44);
      if (meta) meta.textContent = active.updated;
    }
  };

  titleIn?.addEventListener('input', persistEdit);
  bodyIn?.addEventListener('input', persistEdit);
}

// ============================================================================
// PREVIEW.APP — Thumbnails + Zoom + Arrow Stepping
// ============================================================================
function openPreview(itemId = 'resume') {
  state.previewItem = PREVIEW_ITEMS.some(i => i.id === itemId) ? itemId : PREVIEW_ITEMS[0].id;
  state.previewZoom = 1;
  openApp('preview');
  renderPreviewContent();
}

function stepPreview(delta) {
  const idx = PREVIEW_ITEMS.findIndex(i => i.id === state.previewItem);
  const next = (idx + delta + PREVIEW_ITEMS.length) % PREVIEW_ITEMS.length;
  state.previewItem = PREVIEW_ITEMS[next].id;
  state.previewZoom = 1;
  renderPreviewContent();
}

function renderPreviewContent() {
  const w = state.windows.preview;
  if (!w) return;
  const body = w.el.querySelector('[data-win-body]');
  body.innerHTML = renderPreview(state.previewItem, state.previewZoom);

  body.querySelectorAll('[data-preview-switch]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.previewItem = btn.dataset.previewSwitch;
      state.previewZoom = 1;
      renderPreviewContent();
    });
  });

  body.querySelectorAll('[data-pv-step]').forEach(btn => {
    btn.addEventListener('click', () => stepPreview(Number(btn.dataset.pvStep)));
  });

  body.querySelectorAll('[data-pv-zoom]').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.pvZoom;
      if (act === 'in') state.previewZoom = Math.min(2, +(state.previewZoom + 0.15).toFixed(2));
      if (act === 'out') state.previewZoom = Math.max(0.55, +(state.previewZoom - 0.15).toFixed(2));
      if (act === 'fit') state.previewZoom = 1;
      renderPreviewContent();
    });
  });

  body.querySelector('[data-pv-safari]')?.addEventListener('click', (e) => {
    navigate(`project:${e.currentTarget.dataset.pvSafari}`);
  });
}

// ============================================================================
// ACTIVITY MONITOR — Live Canvas FPS Sparkline + Truthful Process Inspector
// ============================================================================
function renderActivityContent() {
  const w = state.windows.activity;
  if (!w) return;
  const body = w.el.querySelector('[data-win-body]');
  body.innerHTML = renderActivityMonitor(state.activityProc);
  updateActivityDomCount();
  drawActivityFpsCanvas();

  body.querySelectorAll('[data-act-proc]').forEach(row => {
    row.addEventListener('click', () => {
      state.activityProc = row.dataset.actProc;
      renderActivityContent();
    });
  });
}

function drawActivityFpsCanvas() {
  const canvas = document.querySelector('[data-act-canvas]');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  [14, 29, 44].forEach(y => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  });

  ctx.beginPath();
  fpsHistory.forEach((fps, i) => {
    const x = (i / Math.max(1, fpsHistory.length - 1)) * w;
    const y = h - 4 - (Math.min(75, fps) / 75) * (h - 10);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = '#45c479';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

let frames = 0;
let lastFpsTs = performance.now();
let fpsRaf = null;
function updateActivityDomCount() {
  const domEl = document.querySelector('[data-act-dom]');
  if (domEl) domEl.textContent = String(document.getElementsByTagName('*').length);
}
function isActivityVisible() {
  const w = state.windows.activity;
  return !document.hidden && !state.locked && !state.plainMode && !!(w && w.open && !w.minimized);
}
function syncFpsLoop() {
  if (isActivityVisible()) {
    if (!fpsRaf) {
      frames = 0;
      lastFpsTs = performance.now();
      fpsRaf = requestAnimationFrame(fpsLoop);
    }
  } else if (fpsRaf) {
    cancelAnimationFrame(fpsRaf);
    fpsRaf = null;
  }
}
function fpsLoop(ts) {
  fpsRaf = null;
  if (!isActivityVisible()) return;
  frames++;
  if (ts - lastFpsTs >= 650) {
    const fps = Math.min(120, Math.round((frames * 1000) / (ts - lastFpsTs)));
    const ms = (1000 / Math.max(1, fps)).toFixed(1);
    fpsHistory.push(fps);
    if (fpsHistory.length > 44) fpsHistory.shift();
    const fpsEl = document.querySelector('[data-act-fps]');
    const msEl = document.querySelector('[data-act-ms]');
    const tagEl = document.querySelector('[data-act-fps-tag]');
    if (fpsEl) fpsEl.textContent = String(fps);
    if (msEl) msEl.textContent = `${ms} ms / frame`;
    if (tagEl) tagEl.textContent = `● ${fps} fps`;
    updateActivityDomCount();
    drawActivityFpsCanvas();
    frames = 0;
    lastFpsTs = ts;
  }
  fpsRaf = requestAnimationFrame(fpsLoop);
}
document.addEventListener('visibilitychange', syncFpsLoop);

// ============================================================================
// SPOTLIGHT SEARCH (Cmd+K)
// ============================================================================
function buildSpotlightIndex() {
  const items = [];
  Object.entries(APP_META).forEach(([id, m]) => {
    items.push({
      id: `app-${id}`,
      group: 'Applications',
      title: m.title,
      sub: `Open ${m.title}.app`,
      detail: `Native application on Jake’s MacBook Pro.`,
      run: () => openApp(id),
    });
  });

  AI_STACK.forEach(t => {
    items.push({
      id: `stack-${t.id}`,
      group: 'AI Stack',
      title: t.name,
      sub: `${t.category} · ${t.plan}`,
      detail: t.role,
      run: () => openStackTool(t.id),
    });
  });

  const pages = [
    { route: 'home', title: 'jakemaly.me', sub: 'AI-Native Showcase & Flagship Builds', detail: `${ME.name} — ${ME.line}` },
    { route: 'stack', title: 'AI-Native Stack & Tailscale Mesh', sub: 'jakemaly.me/stack', detail: 'All 11 daily tools (incl. Codync), Tailscale compute mesh (M4 Air ↔ RTX 3090 Linux Box ↔ iPhone ↔ Linux VM), and Qwen4 local benchmarks.' },
    { route: 'work', title: 'Flagship Builds', sub: 'jakemaly.me/work', detail: 'forwardpass, socratic, mementos, Acacia, cua + archive.' },
    { route: 'experience', title: 'Experience', sub: 'jakemaly.me/experience', detail: 'AI Tutor Lead, Agentic AI Research (40% → 67%), LLM Vision Pipeline (>2h → <3m).' },
    { route: 'github', title: 'GitHub Profile', sub: 'github.com/jakemaly', detail: `${GH_STATS.total.toLocaleString()} real contributions over ${GH_STATS.days} days.` },
    { route: 'me', title: 'Music, Games & Me', sub: 'jakemaly.me/me', detail: 'Deftones, Paramore, feng, fakemink · 8 real games · Death Note, The Social Network, Spider-Verse, Marvel Studios.' },
  ];
  pages.forEach(p => {
    items.push({
      id: `page-${p.route}`,
      group: 'Safari',
      title: p.title,
      sub: p.sub,
      detail: p.detail,
      run: () => navigate(p.route),
    });
  });

  PROJECTS.forEach(p => {
    items.push({
      id: `proj-${p.id}`,
      group: 'Projects',
      title: p.title,
      sub: `${p.kind} · ${p.tags.join(', ')}`,
      detail: p.text,
      run: () => navigate(`project:${p.id}`),
    });
  });

  WORK.forEach(w => {
    items.push({
      id: `work-${w.id}`,
      group: 'Experience',
      title: `${w.role} — ${w.org}`,
      sub: w.when,
      detail: w.text,
      run: () => navigate('experience'),
    });
  });

  PREVIEW_ITEMS.forEach(it => {
    items.push({
      id: `file-${it.id}`,
      group: 'Files',
      title: it.title,
      sub: it.subtitle,
      detail: `Open ${it.title} in Preview.app.`,
      run: () => openPreview(it.id),
    });
  });

  items.push(
    { id: 'act-ql-resume', group: 'System', title: 'Quick Look Résumé', sub: 'Resume.pdf HUD', detail: 'Instant Quick Look preview of Jake Maly’s résumé.', run: () => openQuickLook('resume') },
    { id: 'act-new-note', group: 'System', title: 'New Note', sub: 'Notes.app (saved locally)', detail: 'Create a new editable note persisted in localStorage.', run: () => createNewNote() },
    { id: 'act-lock', group: 'System', title: 'Lock Screen', sub: 'OS X Yosemite Lock Screen', detail: 'Replay the lid-open wake & fast unlock animation.', run: () => lockScreen(false) },
  );
  return items;
}

const SPOTLIGHT_INDEX = buildSpotlightIndex();
let spotlightResults = [];
let spotlightSelIdx = 0;

function renderSpotlight(query = '') {
  const q = query.trim().toLowerCase();
  spotlightResults = q
    ? SPOTLIGHT_INDEX.filter(it => `${it.title} ${it.sub} ${it.detail} ${it.group}`.toLowerCase().includes(q)).slice(0, 10)
    : SPOTLIGHT_INDEX.slice(0, 8);
  spotlightSelIdx = Math.min(spotlightSelIdx, Math.max(0, spotlightResults.length - 1));

  spotlightListEl.innerHTML = spotlightResults.length
    ? spotlightResults.map((it, idx) => `
        <button type="button" class="sp-item ${idx === spotlightSelIdx ? 'active' : ''}" data-sp-idx="${idx}">
          <span class="sp-grp">${escHtml(it.group)}</span>
          <span class="sp-ttl">${escHtml(it.title)}</span>
        </button>
      `).join('')
    : `<div class="sp-empty">No matches for "${escHtml(query)}"</div>`;

  const cur = spotlightResults[spotlightSelIdx];
  spotlightPreviewEl.innerHTML = cur
    ? `
      <div class="sp-pv-grp">${escHtml(cur.group)}</div>
      <h3>${escHtml(cur.title)}</h3>
      <div class="sp-pv-sub">${escHtml(cur.sub)}</div>
      <p>${escHtml(cur.detail)}</p>
      <button type="button" class="f3-btn primary" data-sp-run>Open ↵</button>
    `
    : `<div class="sp-empty">Type a project, AI tool, role, file, or app…</div>`;

  spotlightListEl.querySelectorAll('[data-sp-idx]').forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      spotlightSelIdx = Number(btn.dataset.spIdx);
      renderSpotlight(spotlightInputEl.value);
    });
    btn.addEventListener('click', () => {
      const hit = spotlightResults[Number(btn.dataset.spIdx)];
      openSpotlight(false);
      hit?.run();
    });
  });
  spotlightPreviewEl.querySelector('[data-sp-run]')?.addEventListener('click', () => {
    openSpotlight(false);
    cur?.run();
  });
}

function openSpotlight(force) {
  const next = typeof force === 'boolean' ? force : !state.spotlightOpen;
  state.spotlightOpen = next;
  spotlightEl.classList.toggle('open', next);
  spotlightEl.setAttribute('aria-hidden', String(!next));
  if (next) {
    closeAllMenus();
    closeDesktopContext();
    spotlightInputEl.value = '';
    spotlightSelIdx = 0;
    renderSpotlight('');
    setTimeout(() => spotlightInputEl.focus(), 20);
  }
}

// ============================================================================
// SNAPPY ~1.4s LID-OPEN WAKE + FAST PASSWORD + YOSEMITE SPRING-REVEAL
// ============================================================================
// Timeline:
//   0.00s - 0.34s : Lid-open Retina wake bloom + wallpaper settle + JM avatar glide
//   0.36s - 0.78s : FAST password entry (8 dots in ~0.42s, ~52ms/dot!)
//   0.78s - 0.96s : Crisp unlock ring pulse + checkmark flash
//   0.96s - 1.40s : Smooth spring-reveal into desktop (Menu Bar down, Dock up, Safari + Ghostty spring in)
const LOCK_AUTO_DURATION = 1.4;

function applyLockAtTime(tSec) {
  const t = Math.max(0, tSec);
  if (t >= LOCK_AUTO_DURATION) {
    unlockDesktop(true);
    return;
  }
  state.locked = true;
  desktopStageEl.classList.add('is-locked');
  desktopStageEl.classList.remove('spring-reveal');
  lockScreenEl.classList.remove('done', 'unlocking');
  lockScreenEl.style.display = 'flex';

  // Phase 1: Lid-open Retina wake bloom (0.00s -> 0.34s)
  const wakeP = Math.min(1, t / 0.34);
  if (wakeVeilEl) {
    wakeVeilEl.style.opacity = String((1 - wakeP).toFixed(3));
  }
  const wpScale = 1.06 - 0.06 * wakeP;
  desktopStageEl.style.setProperty('--wp-scale', wpScale.toFixed(4));

  // Phase 2: Fast password dots (0.36s -> 0.78s = 0.42s total, ~52ms per dot)
  const dots = t < 0.36 ? 0 : Math.min(8, Math.floor(((t - 0.36) / 0.42) * 8) + 1);
  lockPassEl.value = '•'.repeat(dots);

  // Phase 3: Unlock ring pulse (0.78s -> 0.96s)
  const pulsed = t >= 0.78;
  lockAvatarEl?.classList.toggle('unlock-pulse', pulsed);
  if (lockSubmitBtnEl) {
    lockSubmitBtnEl.textContent = pulsed ? '✓' : '→';
    lockSubmitBtnEl.classList.toggle('confirmed', pulsed);
  }

  // Phase 4: Dissolve lock curtain (0.96s -> 1.40s)
  if (t >= 0.96) {
    const fade = Math.min(1, (t - 0.96) / (LOCK_AUTO_DURATION - 0.96));
    lockScreenEl.style.opacity = String((1 - fade).toFixed(3));
    if (fade > 0.15) {
      desktopStageEl.classList.remove('is-locked');
      desktopStageEl.classList.add('spring-reveal');
    }
  } else {
    lockScreenEl.style.opacity = '1';
  }
}

function unlockDesktop(instant = false) {
  if (lockRaf) cancelAnimationFrame(lockRaf);
  lockRaf = null;
  state.locked = false;
  state.sleeping = false;
  desktopStageEl.style.setProperty('--wp-scale', '1');
  desktopStageEl.classList.remove('is-locked');
  sleepCurtainEl.classList.remove('active');
  lockAvatarEl?.classList.remove('unlock-pulse');
  if (lockSubmitBtnEl) {
    lockSubmitBtnEl.textContent = '→';
    lockSubmitBtnEl.classList.remove('confirmed');
  }

  if (instant) {
    lockScreenEl.classList.add('done');
    lockScreenEl.style.display = 'none';
    desktopStageEl.classList.add('awake');
    desktopStageEl.classList.remove('spring-reveal');
  } else {
    desktopStageEl.classList.add('spring-reveal');
    lockScreenEl.classList.add('unlocking');
    setTimeout(() => {
      lockScreenEl.classList.add('done');
      lockScreenEl.style.display = 'none';
      desktopStageEl.classList.add('awake');
    }, 340);
  }
  syncFpsLoop();
}

function lockScreen(stayManual = false) {
  if (lockRaf) cancelAnimationFrame(lockRaf);
  if (state.plainMode) plainMode(false);
  closeAllMenus();
  closeDesktopContext();
  closeQuickLook();

  state.locked = true;
  state.sleeping = false;
  desktopStageEl.classList.add('is-locked');
  desktopStageEl.classList.remove('awake', 'spring-reveal');
  syncFpsLoop();
  sleepCurtainEl.classList.remove('active');
  lockScreenEl.classList.remove('done', 'unlocking');
  lockScreenEl.style.display = 'flex';
  lockScreenEl.style.opacity = '1';
  lockPassEl.value = '';
  lockAvatarEl?.classList.remove('unlock-pulse');
  if (lockSubmitBtnEl) {
    lockSubmitBtnEl.textContent = '→';
    lockSubmitBtnEl.classList.remove('confirmed');
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (stayManual || reduced) {
    if (wakeVeilEl) wakeVeilEl.style.opacity = '0';
    desktopStageEl.style.setProperty('--wp-scale', '1');
    lockHintEl.textContent = 'Press Return or click anywhere to unlock';
    return;
  }

  lockHintEl.textContent = 'Waking MacBook Pro — click anywhere or press Return to enter';
  const startTs = performance.now();
  const tick = (now) => {
    if (!state.locked || state.sleeping) return;
    const elapsed = (now - startTs) / 1000;
    if (elapsed >= LOCK_AUTO_DURATION) {
      unlockDesktop(false);
      return;
    }
    applyLockAtTime(elapsed);
    lockRaf = requestAnimationFrame(tick);
  };
  lockRaf = requestAnimationFrame(tick);
}

// Wire Lock Screen controls
lockFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  unlockDesktop(false);
});
lockPassEl.addEventListener('focus', () => {
  if (lockRaf) { cancelAnimationFrame(lockRaf); lockRaf = null; }
  if (wakeVeilEl) wakeVeilEl.style.opacity = '0';
});
lockScreenEl.addEventListener('click', (e) => {
  if (state.sleeping) {
    state.sleeping = false;
    sleepCurtainEl.classList.remove('active');
    return;
  }
  if (e.target.closest('button, input, .lock-bottom-actions')) return;
  unlockDesktop(false);
});
document.getElementById('lock-sleep-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (lockRaf) { cancelAnimationFrame(lockRaf); lockRaf = null; }
  state.sleeping = true;
  sleepCurtainEl.classList.add('active');
});
document.getElementById('lock-restart-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  lockScreen(false);
});

// --- Plain Résumé Mode & About Modal ---
function plainMode(force) {
  const next = typeof force === 'boolean' ? force : !state.plainMode;
  state.plainMode = next;
  if (next) {
    plainLayerEl.innerHTML = renderPlainResume();
    plainLayerEl.classList.add('active');
    plainLayerEl.setAttribute('aria-hidden', 'false');
    plainLayerEl.scrollTop = 0;
  } else {
    plainLayerEl.classList.remove('active');
    plainLayerEl.setAttribute('aria-hidden', 'true');
  }
}

function toggleAboutMac(show = true) {
  aboutModalEl.classList.toggle('open', show);
  aboutModalEl.setAttribute('aria-hidden', String(!show));
}

// --- Menu Bar Dropdowns ---
function closeAllMenus() {
  document.querySelectorAll('.mb-menu-wrap.open').forEach(el => el.classList.remove('open'));
}

function wireMenuBar() {
  document.querySelectorAll('.mb-trigger:not([data-action])').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeDesktopContext();
      const wrap = btn.closest('.mb-menu-wrap');
      const wasOpen = wrap.classList.contains('open');
      closeAllMenus();
      if (!wasOpen) wrap.classList.add('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.mb-menu-wrap')) closeAllMenus();
    if (!e.target.closest('#desktop-context')) closeDesktopContext();
  });

  document.getElementById('mb-spotlight-btn')?.addEventListener('click', () => openSpotlight());
  document.getElementById('mb-notif-btn')?.addEventListener('click', () => {
    showNotification(
      'Seppia · RTX 3090 Online',
      `Serving Qwen4 / Qwen3.8-27B locally · ${GH_STATS.total.toLocaleString()} GitHub contributions (370d)`,
      { action: () => openApp('stack') }
    );
  });
}

// --- Global Delegated Actions ---
document.addEventListener('click', (e) => {
  const actEl = e.target.closest('[data-action]');
  if (!actEl) return;
  const act = actEl.dataset.action;
  closeAllMenus();
  closeDesktopContext();
  switch (act) {
    case 'about-mac': toggleAboutMac(true); break;
    case 'close-about': toggleAboutMac(false); break;
    case 'plain-mode': plainMode(true); break;
    case 'exit-plain': plainMode(false); break;
    case 'ql-resume': openQuickLook('resume'); break;
    case 'lock-screen': lockScreen(true); break;
    case 'next-wallpaper': {
      const next = wallpaper.nextTheme();
      if (tune && tune.state.wallpaper !== next) tune.set('wallpaper', next);
      break;
    }
    case 'safari-new-tab': newTab('favorites'); break;
    case 'new-note': createNewNote(); break;
    case 'open-safari': openApp('safari'); break;
    case 'open-stack': openApp('stack'); break;
    case 'open-ghostty':
    case 'open-terminal': openApp('ghostty'); break;
    case 'open-games': openApp('games'); break;
    case 'open-finder': openApp('finder'); break;
    case 'open-notes': openApp('notes'); break;
    case 'open-preview': openPreview(state.previewItem); break;
    case 'open-activity': openApp('activity'); break;
    case 'open-spotlight': openSpotlight(true); break;
    case 'close-active': closeApp(state.activeApp); break;
    case 'min-active': minimizeApp(state.activeApp); break;
    case 'max-active': toggleMaximizeApp(state.activeApp); break;
    case 'nav-home': navigate('home'); break;
    case 'nav-work': navigate('work'); break;
    case 'nav-stack': navigate('stack'); break;
    case 'nav-experience': navigate('experience'); break;
    case 'nav-github': navigate('github'); break;
    case 'nav-me':
    case 'nav-about': navigate('me'); break;
  }
});

// Quick Look close
qlOverlayEl.addEventListener('click', (e) => {
  if (e.target === qlOverlayEl || e.target.closest('[data-ql-close]')) closeQuickLook();
});

// --- Global Keyboard Shortcuts ---
window.addEventListener('keydown', (e) => {
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  const inText = tag === 'input' || tag === 'textarea';
  const mod = e.metaKey || e.ctrlKey;

  if (state.locked) {
    if (state.sleeping) {
      state.sleeping = false;
      sleepCurtainEl.classList.remove('active');
    } else if (e.key === 'Enter' && !inText) {
      e.preventDefault();
      unlockDesktop(false);
    }
    return;
  }

  if (mod && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSpotlight();
    return;
  }

  if (e.key === 'Escape') {
    if (state.quickLookItem) closeQuickLook();
    else if (state.spotlightOpen) openSpotlight(false);
    else if (aboutModalEl.classList.contains('open')) toggleAboutMac(false);
    else if (state.plainMode) plainMode(false);
    else { closeAllMenus(); closeDesktopContext(); }
    return;
  }

  // Spacebar Quick Look in Finder (or dismiss Quick Look)
  if (e.code === 'Space' && !inText) {
    if (state.quickLookItem) {
      e.preventDefault();
      closeQuickLook();
      return;
    }
    if (state.activeApp === 'finder' && state.windows.finder?.open && !state.windows.finder.minimized) {
      e.preventDefault();
      const item = findFinderItem(state.finderSection, state.finderSelected);
      if (item) openQuickLook(item);
      return;
    }
  }

  // Arrow stepping in Finder
  if (!inText && state.activeApp === 'finder' && state.windows.finder?.open && !state.quickLookItem) {
    const items = FINDER_SECTIONS[state.finderSection]?.items || [];
    const idx = items.findIndex(i => i.id === state.finderSelected);
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      state.finderSelected = items[(idx + 1) % items.length].id;
      renderFinderContent();
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      state.finderSelected = items[(idx - 1 + items.length) % items.length].id;
      renderFinderContent();
    } else if (e.key === 'Enter' && state.finderSelected) {
      e.preventDefault();
      openFinderItem(state.finderSelected);
    }
  }

  // Arrow stepping in Preview
  if (!inText && state.activeApp === 'preview' && state.windows.preview?.open) {
    if (e.key === 'ArrowRight') { e.preventDefault(); stepPreview(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepPreview(-1); }
  }
});

// Spotlight input handlers
spotlightInputEl.addEventListener('input', () => {
  spotlightSelIdx = 0;
  renderSpotlight(spotlightInputEl.value);
});
spotlightInputEl.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (spotlightResults.length) {
      spotlightSelIdx = (spotlightSelIdx + 1) % spotlightResults.length;
      renderSpotlight(spotlightInputEl.value);
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (spotlightResults.length) {
      spotlightSelIdx = (spotlightSelIdx - 1 + spotlightResults.length) % spotlightResults.length;
      renderSpotlight(spotlightInputEl.value);
    }
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const hit = spotlightResults[spotlightSelIdx];
    if (hit) {
      openSpotlight(false);
      hit.run();
    }
  }
});
spotlightEl.addEventListener('click', (e) => {
  if (e.target === spotlightEl) openSpotlight(false);
});
aboutModalEl.addEventListener('click', (e) => {
  if (e.target === aboutModalEl) toggleAboutMac(false);
});

function clampWindowsToStage() {
  if (window.innerWidth <= 768) return;
  const stageW = desktopStageEl.clientWidth || window.innerWidth;
  const stageH = desktopStageEl.clientHeight || window.innerHeight;
  Object.values(state.windows).forEach(w => {
    if (w.maximized) return;
    const nw = Math.min(w.rect.w, Math.max(320, stageW - 24));
    const nh = Math.min(w.rect.h, Math.max(260, stageH - 100));
    const nx = Math.max(12, Math.min(w.rect.x, stageW - nw - 12));
    const ny = Math.max(30, Math.min(w.rect.y, stageH - nh - 74));
    w.rect = { x: nx, y: ny, w: nw, h: nh };
    w.el.style.left = `${nx}px`;
    w.el.style.top = `${ny}px`;
    w.el.style.width = `${nw}px`;
    w.el.style.height = `${nh}px`;
  });
}

// --- Tune Panel (100% cohesive macOS customization — no dual-boot clutter) ---
tune = new Tune({
  key: 'mac2015-v5-2x',
  label: 'Tune',
  groups: [
    {
      id: 'wallpaper',
      label: 'Wallpaper',
      options: WALLPAPER_THEMES,
    },
    {
      id: 'surface',
      label: 'Safari Paper',
      options: [
        { id: 'light', label: 'Archival Light', swatch: '#faf9f6' },
        { id: 'graphite', label: 'Quiet Graphite', swatch: '#141416' },
      ],
    },
    {
      id: 'type',
      label: 'Typography',
      options: TYPE_PAIRINGS,
    },
    {
      id: 'bezel',
      label: 'Display Frame',
      options: [
        { id: 'full', label: 'Full Screen' },
        { id: 'frame', label: '2015 MacBook Frame' },
      ],
    },
  ],
  onChange(st, group) {
    if (group === 'wallpaper') {
      wallpaper.setTheme(st.wallpaper);
    } else if (group === 'surface') {
      state.safariTheme = st.surface;
      renderSafariContent();
    } else if (group === 'bezel') {
      document.documentElement.dataset.bezel = st.bezel;
      setTimeout(() => {
        wallpaper.resize();
        clampWindowsToStage();
      }, 40);
    }
  },
});

// --- Initialization & URL Parameters ---
function init() {
  buildDesktopIcons();
  buildDock();
  wireMenuBar();
  updateClocks();
  setInterval(updateClocks, 15000);
  syncFpsLoop();

  const q = new URLSearchParams(location.search);
  const startPage = q.get('page');
  const startApp = q.get('app');
  const startTab = q.get('tab');
  const frozenT = q.get('t');
  const stayLock = q.has('lock');
  const skip = q.has('skip');

  if (startTab === 'mesh') state.stackView = 'mesh';
  if (startTab && ['minecraft', 'music', 'stories', 'sites', 'life'].includes(startTab)) {
    state.gamesSection = startTab;
  }

  state.safariTheme = tune.state.surface || 'light';

  // Open Ghostty subtly peeking behind Safari on wide desktop screens for lived-in AI-native depth
  if (window.innerWidth >= 1120) {
    openApp('ghostty', { focus: false });
  }
  openApp('safari');

  if (startPage) {
    navigate(resolveSafariInput(startPage), false);
  }
  if (startApp) {
    const norm = normalizeAppId(startApp);
    if (APP_META[norm]) openApp(norm);
  }

  // Handle Lock Screen vs direct desktop
  if (stayLock) {
    lockScreen(true);
  } else if (frozenT !== null && !Number.isNaN(Number(frozenT))) {
    applyLockAtTime(Number(frozenT));
  } else if (skip) {
    unlockDesktop(true);
  } else {
    lockScreen(false);
  }

  window.__mac = {
    openApp,
    openStackTool,
    closeApp,
    focusApp,
    navigate,
    newTab,
    openPreview,
    openQuickLook,
    openSpotlight,
    lockScreen,
    replayBoot: () => lockScreen(false),
    plainMode,
    tune,
    state,
  };
}

init();
