// Native 2015 OS X Yosemite App Renderers & Shared Data Utilities
// All factual copy sourced strictly from ../../lib/content.js

import { ME, WORK, PROJECTS, GH_START, GH } from '../../lib/content.js';
import { FLAGSHIP_ENRICHED } from '../profile-data.js?v=14';

export const MEDIA_PREFIX = '../';

export function mediaUrl(rel) {
  if (!rel) return '';
  return rel.startsWith('http') || rel.startsWith('../') ? rel : MEDIA_PREFIX + rel;
}

export function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Compute exact factual stats from real GH array
export const GH_STATS = (() => {
  let total = 0;
  let longestStreak = 0;
  let curStreak = 0;
  let peak = 0;
  let peakIdx = 0;
  let activeDays = 0;
  for (let i = 0; i < GH.length; i++) {
    const v = GH[i] || 0;
    total += v;
    if (v > 0) {
      activeDays++;
      curStreak++;
      if (curStreak > longestStreak) longestStreak = curStreak;
    } else {
      curStreak = 0;
    }
    if (v > peak) {
      peak = v;
      peakIdx = i;
    }
  }
  const start = new Date(GH_START + 'T12:00:00Z');
  const peakDateObj = new Date(start.getTime() + peakIdx * 86400000);
  const peakDate = peakDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const endDateObj = new Date(start.getTime() + (GH.length - 1) * 86400000);
  const endDate = endDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return { total, longestStreak, peak, peakDate, activeDays, days: GH.length, start: GH_START, endDate };
})();

export function ghLevel(count) {
  if (!count) return 0;
  if (count <= 4) return 1;
  if (count <= 14) return 2;
  if (count <= 38) return 3;
  return 4;
}

export function renderGhHeatmap(compact = false, limitDays = null) {
  const start = new Date(GH_START + 'T12:00:00Z');
  const offset = limitDays && limitDays < GH.length ? GH.length - limitDays : 0;
  const slice = offset ? GH.slice(offset) : GH;
  const cells = slice.map((c, idx) => {
    const i = offset + idx;
    const d = new Date(start.getTime() + i * 86400000);
    const ds = d.toISOString().slice(0, 10);
    return `<span class="gh-cell lv-${ghLevel(c)}" title="${ds}: ${c} contribution${c === 1 ? '' : 's'}"></span>`;
  }).join('');
  return `<div class="gh-grid ${compact ? 'compact' : ''}" role="img" aria-label="${GH_STATS.total.toLocaleString()} GitHub contributions over ${GH_STATS.days} days">${cells}</div>`;
}

// Preview items
export const PREVIEW_ITEMS = [
  { id: 'resume', title: 'Resume.pdf', subtitle: 'Jake Maly · U of T Engineering + AI', kind: 'doc' },
  { id: 'gpu', title: 'gpu.jpg', subtitle: 'forwardpass / Seppia · RTX 3090 bedroom inference rig', kind: 'image', src: mediaUrl('media/gpu.jpg'), projectId: 'forwardpass' },
  { id: 'acacia-shot', title: 'acacia-1.png', subtitle: 'Acacia · Minecraft Hardcore agent (Pi fork + Mineflayer MCP)', kind: 'image', src: FLAGSHIP_ENRICHED.acacia.image, projectId: 'acacia' },
  { id: 'acacia-video', title: 'acacia-demo.mp4', subtitle: 'Acacia · Hardcore Mode real gameplay', kind: 'video', src: FLAGSHIP_ENRICHED.acacia.video, poster: FLAGSHIP_ENRICHED.acacia.poster, projectId: 'acacia' },
  { id: 'socratic-chat', title: 'socratic-chat.png', subtitle: 'socratic · Base Gemma 4 31B vs Socratic LoRA comparison (0/48 leakage)', kind: 'image', src: FLAGSHIP_ENRICHED.socratic.image, projectId: 'socratic' },
  { id: 'socratic-pipeline', title: 'socratic-pipeline.png', subtitle: 'socratic · Unsloth QLoRA fine-tuning & evaluation pipeline', kind: 'image', src: FLAGSHIP_ENRICHED.socratic.pipelineImage, projectId: 'socratic' },
  { id: 'mementos-video', title: 'mementos-screen-recording.mp4', subtitle: 'mementos · LightRAG live in TouchDesigner', kind: 'video', src: mediaUrl('media/mementos-screen-recording.mp4'), poster: mediaUrl('media/mementos-poster.jpg'), projectId: 'mementos' },
  { id: 'garden', title: 'garden.jpg', subtitle: 'Caffeine and sunlight', kind: 'image', src: mediaUrl('media/garden.jpg') },
  { id: 'dessert', title: 'dessert.jpg', subtitle: 'Favourite dessert of all time: tiramisu', kind: 'image', src: mediaUrl('media/dessert.jpg') },
  { id: 'medivue', title: 'medivuelogo.png', subtitle: 'medivue · AI triage hackathon project', kind: 'image', src: mediaUrl('media/medivuelogo.png'), projectId: 'medivue' },
  { id: 'rings', title: 'rings.png', subtitle: 'ringsync · Wearable multi-site vitals monitor concept', kind: 'image', src: mediaUrl('media/rings.png'), projectId: 'ringsync' },
];

export const PROJECT_PREVIEW_MAP = {
  forwardpass: 'gpu',
  acacia: 'acacia-video',
  socratic: 'socratic-chat',
  mementos: 'mementos-video',
  medivue: 'medivue',
  ringsync: 'rings',
};

// ============================================================================
// FINDER 2015 — Authentic 3-Column Yosemite Miller View + Quick Look Data
// ============================================================================
export const FINDER_SECTIONS = {
  jake: {
    label: 'jake',
    path: '/Users/jake',
    items: [
      {
        id: 'readme',
        name: 'README.md',
        kind: 'Markdown Document',
        size: '1.2 KB',
        icon: 'doc',
        previewKind: 'text',
        body: `${ME.name}\n${ME.line}\n\nNow:\n${ME.now}\n\nGitHub: ${GH_STATS.total.toLocaleString()} contributions (${GH_STATS.start} – ${GH_STATS.endDate})\nEmail: ${ME.links.emailText}`,
        open: { app: 'safari', route: 'home' },
      },
      {
        id: 'ai-stack-doc',
        name: 'AI-Stack.md',
        kind: 'AI-Native Arsenal',
        size: '11 tools',
        icon: 'stack',
        previewKind: 'text',
        body: 'Ghostty · T3 Code · FluidVoice · Seppia (Qwen4 / RTX 3090) · Codync · Claude Max · ChatGPT · Antigravity · Kiro · Pi · Grok Build.\n\nConnected via Tailscale mesh (MacBook Air M4 ↔ Always-on Linux Box 32GB RTX 3090 ↔ iPhone ↔ Linux VM).',
        open: { app: 'stack' },
      },
      {
        id: 'resume',
        name: 'Resume.pdf',
        kind: 'PDF Document',
        size: '142 KB',
        icon: 'pdf',
        previewKind: 'resume',
        body: `${ME.name} — ${ME.line}`,
        open: { app: 'preview', item: 'resume' },
      },
      {
        id: 'projects-dir',
        name: 'Projects',
        kind: 'Folder',
        size: `${PROJECTS.length} items`,
        icon: 'folder',
        previewKind: 'folder',
        body: `All ${PROJECTS.length} builds: ${PROJECTS.map(p => p.title).join(', ')}.`,
        open: { finderSection: 'projects' },
      },
      {
        id: 'experience-dir',
        name: 'Experience',
        kind: 'Folder',
        size: `${WORK.length} items`,
        icon: 'folder',
        previewKind: 'folder',
        body: `${WORK.length} engineering roles from Nov 2025 through now.`,
        open: { finderSection: 'experience' },
      },
      {
        id: 'photos-dir',
        name: 'Photos',
        kind: 'Folder',
        size: `${PREVIEW_ITEMS.filter(i => i.kind !== 'doc').length} items`,
        icon: 'folder',
        previewKind: 'folder',
        body: 'Acacia gameplay & screenshots, Socratic Base vs LoRA chats, RTX 3090 rig, TouchDesigner demo capture, garden, and tiramisu.',
        open: { finderSection: 'photos' },
      },
      {
        id: 'games-txt',
        name: 'Games.txt',
        kind: 'Personal Shelf',
        size: '840 B',
        icon: 'games',
        previewKind: 'text',
        body: `${ME.origin}\n\nCeleste Classic (TypeScript port)\nFavourite stories: ${ME.likes.join(' · ')}\n\n${ME.life.join('\n')}`,
        open: { app: 'games' },
      },
    ],
  },
  projects: {
    label: 'Projects',
    path: '/Users/jake/Projects',
    items: PROJECTS.map(p => {
      const rich = FLAGSHIP_ENRICHED[p.id];
      const videoSrc = rich?.video || (p.video ? mediaUrl(p.video) : null);
      const mediaSrc = rich?.image || (p.media ? mediaUrl(p.media) : null);
      const posterSrc = rich?.poster || mediaSrc;
      return {
        id: 'proj-' + p.id,
        name: p.title,
        kind: p.kind,
        size: (rich?.tags || p.tags).join(' · '),
        icon: videoSrc ? 'video' : mediaSrc ? 'image' : 'code',
        previewKind: videoSrc ? 'video' : mediaSrc ? 'image' : 'project',
        media: mediaSrc,
        video: videoSrc,
        poster: posterSrc,
        body: rich ? `${rich.summary} ${rich.detail}` : p.text,
        tags: rich?.tags || p.tags,
        href: rich?.href || p.href || null,
        projectId: p.id,
        open: { app: 'safari', route: `project:${p.id}` },
      };
    }),
  },
  experience: {
    label: 'Experience',
    path: '/Users/jake/Experience',
    items: WORK.map(w => ({
      id: 'work-' + w.id,
      name: `${w.org}.txt`,
      kind: w.when,
      size: w.role,
      icon: 'doc',
      previewKind: 'text',
      body: `${w.role}\n${w.org} · ${w.when}\n\n${w.text}`,
      open: { app: 'safari', route: 'experience' },
    })),
  },
  photos: {
    label: 'Photos',
    path: '/Users/jake/Photos',
    items: PREVIEW_ITEMS.filter(i => i.kind !== 'doc').map(i => ({
      id: 'photo-' + i.id,
      name: i.title,
      kind: i.kind === 'video' ? 'QuickTime Movie' : 'Image',
      size: i.kind === 'video' ? 'MP4 · playable' : 'Retina image',
      icon: i.kind === 'video' ? 'video' : 'image',
      previewKind: i.kind === 'video' ? 'video' : 'image',
      media: i.src,
      video: i.kind === 'video' ? i.src : null,
      poster: i.poster || i.src,
      body: i.subtitle,
      open: { app: 'preview', item: i.id },
    })),
  },
  desktop: {
    label: 'Desktop',
    path: '/Users/jake/Desktop',
    items: [
      {
        id: 'desk-readme',
        name: 'README.md',
        kind: 'Markdown Document',
        size: '1.2 KB',
        icon: 'doc',
        previewKind: 'text',
        body: `${ME.name} — ${ME.line}\n\n${ME.now}`,
        open: { app: 'safari', route: 'home' },
      },
      {
        id: 'desk-stack',
        name: 'AI Stack.app',
        kind: 'Application',
        size: '11 tools',
        icon: 'stack',
        previewKind: 'text',
        body: 'Interactive inspector for Jake’s AI-native dev workflow, Tailscale compute mesh, Qwen4 benchmarks, and Codync autonomous agents.',
        open: { app: 'stack' },
      },
      {
        id: 'desk-games',
        name: 'Games & Me.app',
        kind: 'Application',
        size: 'Minecraft · Celeste',
        icon: 'games',
        previewKind: 'text',
        body: 'Minecraft origin story + 8×8 interactive voxel canvas, Celeste Classic TypeScript port, Death Note, Persona 5, Spider-Verse, tiramisu, and sunlight.',
        open: { app: 'games' },
      },
      {
        id: 'desk-resume',
        name: 'Resume.pdf',
        kind: 'PDF Document',
        size: '142 KB',
        icon: 'pdf',
        previewKind: 'resume',
        body: 'Formatted curriculum vitae.',
        open: { app: 'preview', item: 'resume' },
      },
    ],
  },
  system: {
    label: 'System',
    path: '/System/Library',
    items: [
      {
        id: 'sys-hw',
        name: 'MacBookPro12,1.plist',
        kind: 'Hardware Profile',
        size: 'Early 2015',
        icon: 'doc',
        previewKind: 'text',
        body: 'Model: MacBook Pro (Retina, 13-inch, Early 2015)\nOS: OS X 10.10.5 Yosemite\nTerminal: Ghostty (Metal)\nLocal Inference: Seppia (RTX 3090 · Qwen4 / Qwen3.8-27B)\nLocation: Toronto · University of Toronto',
        open: { action: 'about-mac' },
      },
      {
        id: 'sys-gh',
        name: 'github-activity.json',
        kind: 'Contribution Log',
        size: `${GH_STATS.days} days`,
        icon: 'code',
        previewKind: 'text',
        body: `GitHub Activity (${GH_STATS.start} → ${GH_STATS.endDate})\n\nTotal contributions: ${GH_STATS.total.toLocaleString()}\nActive days: ${GH_STATS.activeDays}\nLongest streak: ${GH_STATS.longestStreak} days\nPeak single day: ${GH_STATS.peak} (${GH_STATS.peakDate})`,
        open: { app: 'safari', route: 'github' },
      },
    ],
  },
};

function finderIconSvg(kind) {
  switch (kind) {
    case 'folder':
      return `<svg viewBox="0 0 20 20" width="16" height="16" fill="none"><path d="M2 5.5C2 4.67 2.67 4 3.5 4H8L9.6 5.6H16.5C17.33 5.6 18 6.27 18 7.1V14.5C18 15.33 17.33 16 16.5 16H3.5C2.67 16 2 15.33 2 14.5V5.5Z" fill="#5db4f2" stroke="#3688cf" stroke-width="0.9"/></svg>`;
    case 'pdf':
      return `<svg viewBox="0 0 20 20" width="16" height="16" fill="none"><path d="M4 2.5H12.5L16 6V17.5H4V2.5Z" fill="#fff" stroke="#b8bec8"/><rect x="5.5" y="11" width="9" height="4.5" rx="1" fill="#d93829"/></svg>`;
    case 'image':
      return `<svg viewBox="0 0 20 20" width="16" height="16" fill="none"><rect x="2.5" y="3.5" width="15" height="13" rx="1.5" fill="#e9f2fb" stroke="#7aa6d6"/><path d="M3.5 14L8 9.5L11.5 13L14 10.8L16.5 14H3.5Z" fill="#3a6b9f"/><circle cx="13.5" cy="7" r="1.4" fill="#f0b84c"/></svg>`;
    case 'video':
      return `<svg viewBox="0 0 20 20" width="16" height="16" fill="none"><rect x="2.5" y="4" width="15" height="12" rx="2" fill="#232833" stroke="#525c70"/><polygon points="8.5,7.3 13.5,10 8.5,12.7" fill="#fff"/></svg>`;
    case 'stack':
      return `<svg viewBox="0 0 20 20" width="16" height="16" fill="none"><rect x="2.5" y="2.5" width="15" height="15" rx="3.5" fill="#1e2432"/><polygon points="10,5.5 15,8.2 10,11 5,8.2" fill="#638ef8"/><path d="M5.5 12.2L10 14.6L14.5 12.2" stroke="#a6c2ff" stroke-width="1.3" stroke-linecap="round"/></svg>`;
    case 'games':
      return `<svg viewBox="0 0 20 20" width="16" height="16" fill="none"><polygon points="10,3 16,6.5 10,10 4,6.5" fill="#6ab53e"/><polygon points="4,6.5 10,10 10,16.5 4,13" fill="#7c5332"/><polygon points="16,6.5 10,10 10,16.5 16,13" fill="#5e3e24"/></svg>`;
    case 'note':
      return `<svg viewBox="0 0 20 20" width="16" height="16" fill="none"><rect x="4" y="2.5" width="12" height="15" rx="1.5" fill="#fcfaf2" stroke="#d5c9a0"/><rect x="4" y="2.5" width="12" height="4" rx="1.5" fill="#f5c542"/></svg>`;
    case 'code':
      return `<svg viewBox="0 0 20 20" width="16" height="16" fill="none"><path d="M4 2.5H12.5L16 6V17.5H4V2.5Z" fill="#f7f9fc" stroke="#aeb6c4"/><path d="M8 9.5L6.2 11.2L8 13M12 9.5L13.8 11.2L12 13" stroke="#485263" stroke-width="1.2" stroke-linecap="round"/></svg>`;
    default:
      return `<svg viewBox="0 0 20 20" width="16" height="16" fill="none"><path d="M4 2.5H12.5L16 6V17.5H4V2.5Z" fill="#fff" stroke="#aeb6c4"/><line x1="6.5" y1="8.5" x2="13.5" y2="8.5" stroke="#b6bdc9" stroke-width="1.2"/><line x1="6.5" y1="11.5" x2="12" y2="11.5" stroke="#b6bdc9" stroke-width="1.2"/></svg>`;
  }
}

export function findFinderItem(sectionId, itemId) {
  const sec = FINDER_SECTIONS[sectionId] || FINDER_SECTIONS.jake;
  return sec.items.find(i => i.id === itemId) || sec.items[0] || null;
}

function renderFinderColumn3Preview(sel) {
  if (!sel) return '';
  let visual = '';
  if (sel.previewKind === 'video' && sel.video) {
    visual = `<div class="f3-media"><video src="${sel.video}" poster="${sel.poster || ''}" controls muted playsinline preload="none"></video></div>`;
  } else if (sel.previewKind === 'image' && sel.media) {
    visual = `<div class="f3-media"><img src="${sel.media}" alt="${escHtml(sel.name)}" /></div>`;
  } else if (sel.previewKind === 'resume') {
    visual = `
      <div class="f3-resume-mini">
        <div class="f3r-name">${escHtml(ME.name)}</div>
        <div class="f3r-line">${escHtml(ME.line)}</div>
        <div class="f3r-sec">Experience</div>
        ${WORK.slice(0, 3).map(w => `<div class="f3r-row"><strong>${escHtml(w.role)}</strong> · ${escHtml(w.org)}</div>`).join('')}
        <div class="f3r-sec">Projects</div>
        <div class="f3r-row">${PROJECTS.slice(0, 5).map(p => escHtml(p.title)).join(' · ')}</div>
      </div>
    `;
  } else {
    visual = `<div class="f3-icon-stage">${finderIconSvg(sel.icon)}</div>`;
  }

  return `
    ${visual}
    <div class="f3-title">${escHtml(sel.name)}</div>
    <div class="f3-meta">${escHtml(sel.kind)}${sel.size ? ` · ${escHtml(sel.size)}` : ''}</div>
    <div class="f3-body">${escHtml(sel.body || '')}</div>
    <div class="f3-actions">
      <button type="button" class="f3-btn primary" data-finder-open="${escHtml(sel.id)}">Open</button>
      <button type="button" class="f3-btn" data-finder-ql="${escHtml(sel.id)}">Quick Look ␣</button>
      ${sel.href ? `<a class="f3-btn" href="${sel.href}" target="_blank" rel="noopener">Source ↗</a>` : ''}
    </div>
  `;
}

export function renderFinder(sectionId = 'jake', selectedId = null) {
  const sec = FINDER_SECTIONS[sectionId] || FINDER_SECTIONS.jake;
  const sel = sec.items.find(i => i.id === selectedId) || sec.items[0];
  return `
    <div class="finder-shell" tabindex="0">
      <aside class="finder-sidebar">
        <div class="fs-group-label">Favorites</div>
        ${Object.entries(FINDER_SECTIONS).map(([id, s]) => `
          <button type="button" class="fs-item ${id === sectionId ? 'active' : ''}" data-finder-sec="${id}">
            <span class="fs-dot"></span>${escHtml(s.label)}
          </button>
        `).join('')}
        <div class="fs-group-label">Devices &amp; Apps</div>
        <button type="button" class="fs-item" data-action="open-ghostty"><span class="fs-dot dark"></span>Ghostty</button>
        <button type="button" class="fs-item" data-action="open-stack"><span class="fs-dot indigo"></span>AI Stack (11)</button>
        <button type="button" class="fs-item" data-action="open-games"><span class="fs-dot green"></span>Games &amp; Me</button>
      </aside>

      <div class="finder-col2">
        <div class="finder-pathbar">
          <span>${escHtml(sec.path)}</span>
          <span class="fp-hint">${sec.items.length} items · Space to Quick Look</span>
        </div>
        <div class="finder-list" role="listbox" aria-label="${escHtml(sec.label)} files">
          ${sec.items.map(item => `
            <button type="button" class="finder-row ${sel && sel.id === item.id ? 'selected' : ''}" role="option" aria-selected="${sel && sel.id === item.id}" data-finder-item="${escHtml(item.id)}">
              <span class="fr-ico">${finderIconSvg(item.icon)}</span>
              <span class="fr-name">${escHtml(item.name)}</span>
              <span class="fr-kind">${escHtml(item.kind)}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <aside class="finder-col3">
        ${renderFinderColumn3Preview(sel)}
      </aside>
    </div>
  `;
}

// ============================================================================
// QUICK LOOK HUD OVERLAY (Spacebar in Finder / Desktop Context Menu)
// ============================================================================
export function renderQuickLookContent(item) {
  if (!item) return '';
  if (item.previewKind === 'resume') {
    return renderResumeSheet();
  }
  if (item.previewKind === 'video' && item.video) {
    return `
      <div class="ql-hud-media">
        <video src="${item.video}" poster="${item.poster || ''}" controls playsinline preload="none"></video>
        <div class="ql-hud-cap">${escHtml(item.body || item.name)}</div>
      </div>
    `;
  }
  if (item.previewKind === 'image' && item.media) {
    return `
      <div class="ql-hud-media">
        <img src="${item.media}" alt="${escHtml(item.name)}" />
        <div class="ql-hud-cap">${escHtml(item.body || item.name)}</div>
      </div>
    `;
  }
  return `
    <div class="ql-hud-text">
      <h3>${escHtml(item.name)}</h3>
      <div class="ql-hud-sub">${escHtml(item.kind)}${item.size ? ` · ${escHtml(item.size)}` : ''}</div>
      <pre>${escHtml(item.body || '')}</pre>
    </div>
  `;
}

// ============================================================================
// NOTES.APP — Authentic 2015 Editable & Persistent Notes (localStorage)
// ============================================================================
const NOTES_STORAGE_KEY = 'mac2015:v5:notes';

const DEFAULT_NOTES = [
  {
    id: 'origin',
    title: 'Origin.txt',
    updated: 'Toronto',
    readonly: false,
    body: `${ME.origin}\n\n${ME.line}\n${ME.now}`,
  },
  {
    id: 'stack-note',
    title: 'AI-Native Workflow',
    updated: 'Daily Rig',
    readonly: false,
    body: 'Ghostty + T3 Code + FluidVoice + Seppia (RTX 3090 serving Qwen4) + Claude Max + ChatGPT + Antigravity + Kiro + Pi + Grok Build.\n\nParallel worktrees, voice-driven specs, and instant local eval loops.',
  },
  {
    id: 'kitchen',
    title: 'Kitchen & Sunlight',
    updated: 'Personal',
    readonly: false,
    body: ME.life.join('\n\n'),
  },
  {
    id: 'rotation',
    title: 'Rotation',
    updated: 'Favourites',
    readonly: false,
    body: `Stories I keep coming back to:\n\n${ME.likes.map(l => `• ${l}`).join('\n')}`,
  },
  {
    id: 'contact',
    title: 'Contact',
    updated: 'Links',
    readonly: false,
    body: `Email: ${ME.links.emailText}\nGitHub: ${ME.links.github}\nLinkedIn: ${ME.links.linkedin}\nRésumé: ${ME.links.resume}`,
  },
];

export function loadNotesStore() {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {}
  return DEFAULT_NOTES.map(n => ({ ...n }));
}

export function saveNotesStore(notes) {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {}
}

export function renderNotes(notes, activeId) {
  const note = notes.find(n => n.id === activeId) || notes[0];
  return `
    <div class="notes-shell">
      <aside class="notes-sidebar">
        <div class="notes-side-bar">
          <span>Notes (${notes.length})</span>
          <button type="button" class="notes-add-btn" data-note-new title="New Note">+ New</button>
        </div>
        <div class="notes-list">
          ${notes.map(n => {
            const snippet = (n.body || '').split('\n').find(l => l.trim()) || 'Empty note';
            return `
              <button type="button" class="note-row ${n.id === note.id ? 'active' : ''}" data-note-id="${escHtml(n.id)}">
                <strong>${escHtml(n.title || 'Untitled Note')}</strong>
                <span class="note-snip">${escHtml(snippet.slice(0, 44))}</span>
                <span class="note-meta">${escHtml(n.updated || 'Saved')}</span>
              </button>
            `;
          }).join('')}
        </div>
      </aside>
      <div class="notes-editor">
        <div class="notes-editor-bar">
          <span class="notes-saved-ind" data-note-status>Saved locally · ${escHtml(note.updated || 'Just now')}</span>
          <div class="notes-editor-acts">
            ${notes.length > 1 ? `<button type="button" class="notes-act-btn" data-note-delete="${escHtml(note.id)}">Delete</button>` : ''}
          </div>
        </div>
        <input type="text" class="notes-title-in" data-note-title value="${escHtml(note.title)}" placeholder="Note title" aria-label="Note title" />
        <textarea class="notes-body-in" data-note-body placeholder="Start typing…" aria-label="Note contents">${escHtml(note.body)}</textarea>
      </div>
    </div>
  `;
}

// ============================================================================
// PREVIEW.APP — Thumbnail Sidebar + Zoom Controls + Arrow Stepping
// ============================================================================
export function renderResumeSheet() {
  return `
    <div class="pv-doc-sheet">
      <div class="pv-doc-top">
        <div>
          <h2>${escHtml(ME.name)}</h2>
          <p>${escHtml(ME.line)}</p>
        </div>
        <div class="pv-doc-links">
          <a href="${ME.links.resume}" target="_blank" rel="noopener">Official Résumé ↗</a>
          <a href="${ME.links.email}">${escHtml(ME.links.emailText)}</a>
        </div>
      </div>
      <h3>Experience</h3>
      ${WORK.map(w => `
        <div class="pv-doc-row">
          <div class="pv-doc-row-h"><strong>${escHtml(w.role)}</strong> — ${escHtml(w.org)}<span>${escHtml(w.when)}</span></div>
          <p>${escHtml(w.text)}</p>
        </div>
      `).join('')}
      <h3>Selected Projects</h3>
      <div class="pv-doc-proj">
        ${PROJECTS.map(p => `<div><strong>${escHtml(p.title)}</strong> (${escHtml(p.kind)}): ${escHtml(p.text)}</div>`).join('')}
      </div>
    </div>
  `;
}

export function renderPreview(itemId = 'resume', zoom = 1) {
  const idx = Math.max(0, PREVIEW_ITEMS.findIndex(i => i.id === itemId));
  const item = PREVIEW_ITEMS[idx] || PREVIEW_ITEMS[0];
  const pct = Math.round(zoom * 100);

  return `
    <div class="preview-shell" tabindex="0">
      <div class="preview-toolbar">
        <div class="pv-tb-left">
          <button type="button" class="pv-tb-btn" data-pv-step="-1" title="Previous item (←)" aria-label="Previous">‹</button>
          <button type="button" class="pv-tb-btn" data-pv-step="1" title="Next item (→)" aria-label="Next">›</button>
          <span class="pv-tb-title">${escHtml(item.title)}</span>
        </div>
        <div class="pv-tb-right">
          <div class="pv-zoom-group">
            <button type="button" class="pv-tb-btn" data-pv-zoom="out" aria-label="Zoom out">−</button>
            <button type="button" class="pv-tb-btn pv-zoom-fit" data-pv-zoom="fit">${pct}%</button>
            <button type="button" class="pv-tb-btn" data-pv-zoom="in" aria-label="Zoom in">+</button>
          </div>
          ${item.projectId ? `<button type="button" class="pv-tb-btn pv-open-sf" data-pv-safari="${escHtml(item.projectId)}">Case Study ↗</button>` : ''}
          ${item.id === 'resume' ? `<a class="pv-tb-btn pv-open-sf" href="${ME.links.resume}" target="_blank" rel="noopener">Official PDF ↗</a>` : ''}
        </div>
      </div>

      <div class="preview-main">
        <aside class="preview-thumbs" aria-label="Preview thumbnails">
          ${PREVIEW_ITEMS.map(it => `
            <button type="button" class="pv-thumb ${it.id === item.id ? 'active' : ''}" data-preview-switch="${escHtml(it.id)}">
              <div class="pv-thumb-box">
                ${it.kind === 'doc'
                  ? `<div class="pv-thumb-doc"><span>JM</span><i></i><i></i><i></i></div>`
                  : `<img src="${it.poster || it.src}" alt="${escHtml(it.title)}" loading="lazy" />`}
                ${it.kind === 'video' ? `<span class="pv-thumb-play">▶</span>` : ''}
              </div>
              <span class="pv-thumb-lbl">${escHtml(it.title)}</span>
            </button>
          `).join('')}
        </aside>

        <div class="preview-stage">
          <div class="pv-zoom-wrap" style="transform:scale(${zoom.toFixed(2)}); transform-origin: top center;">
            ${item.kind === 'doc' ? renderResumeSheet() : item.kind === 'video' ? `
              <div class="pv-media-frame">
                <video src="${item.src}" poster="${item.poster}" controls playsinline preload="none"></video>
                <div class="pv-caption">${escHtml(item.subtitle)}</div>
              </div>
            ` : `
              <div class="pv-media-frame">
                <img src="${item.src}" alt="${escHtml(item.title)}" />
                <div class="pv-caption">${escHtml(item.subtitle)}</div>
              </div>
            `}
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// ACTIVITY MONITOR.APP — Live FPS Canvas Sparkline + Process Inspector
// ============================================================================
export const ACTIVITY_PROCESSES = [
  {
    id: 'safari',
    name: 'Safari',
    pid: 101,
    user: 'jake',
    role: 'Editorial showcase · jakemaly.me',
    state: 'running',
    detail: 'OS X 10.10 Safari browser displaying jakemaly.me, interactive project case studies, AI-native stack matrix, GitHub activity, and personal scrapbook.',
  },
  {
    id: 'ghostty',
    name: 'Ghostty',
    pid: 114,
    user: 'jake',
    role: 'Native Metal terminal · zsh',
    state: 'running',
    detail: 'GPU-accelerated native macOS terminal; daily cockpit for parallel agents, SSH into Seppia / forwardpass, and fast builds.',
  },
  {
    id: 'seppia',
    name: 'seppia.srv',
    pid: 204,
    user: 'jake',
    role: 'llama.cpp · Qwen4 / Qwen3.8-27B (RTX 3090)',
    state: 'awake',
    detail: PROJECTS.find(p => p.id === 'forwardpass').text,
  },
  {
    id: 't3code',
    name: 't3-code.orch',
    pid: 221,
    user: 'jake',
    role: 'Multi-provider git worktree orchestration',
    state: 'running',
    detail: 'Coordinates parallel agent harnesses (Claude Max, Antigravity, Kiro, Pi, ChatGPT, Grok Build) across isolated branches.',
  },
  {
    id: 'acacia',
    name: 'acacia.daemon',
    pid: 247,
    user: 'jake',
    role: 'Long-horizon RL agent · Minecraft',
    state: 'training',
    detail: `${PROJECTS.find(p => p.id === 'acacia').text} Origin: ${ME.origin}`,
  },
  {
    id: 'socratic',
    name: 'socratic.eval',
    pid: 289,
    user: 'jake',
    role: 'Gemma 4 31B LoRA · 0% leakage',
    state: 'idle',
    detail: PROJECTS.find(p => p.id === 'socratic').text,
  },
];

export function renderActivityMonitor(selectedProcId = 'seppia') {
  const slice = GH.slice(-90);
  const maxV = Math.max(1, ...slice);
  const pts = slice.map((v, i) => {
    const x = (i / (slice.length - 1)) * 300;
    const y = 56 - (v / maxV) * 48;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const proc = ACTIVITY_PROCESSES.find(p => p.id === selectedProcId) || ACTIVITY_PROCESSES[0];

  return `
    <div class="activity-shell">
      <div class="act-kpis">
        <div class="act-kpi">
          <span class="act-lbl">LIVE FPS</span>
          <strong data-act-fps>60</strong>
          <small data-act-ms>16.6 ms / frame</small>
        </div>
        <div class="act-kpi">
          <span class="act-lbl">DOM NODES</span>
          <strong data-act-dom>—</strong>
          <small>live document tree</small>
        </div>
        <div class="act-kpi">
          <span class="act-lbl">GITHUB (370D)</span>
          <strong>${GH_STATS.total.toLocaleString()}</strong>
          <small>${GH_STATS.longestStreak}d streak · peak ${GH_STATS.peak}</small>
        </div>
        <div class="act-kpi">
          <span class="act-lbl">AI STACK</span>
          <strong>11 tools</strong>
          <small>Tailscale Mesh + RTX 3090</small>
        </div>
      </div>

      <div class="act-charts-row">
        <div class="act-chart-box">
          <div class="act-chart-head">
            <span>Frame Rate (Real Browser Telemetry)</span>
            <span class="act-green" data-act-fps-tag>● 60 fps</span>
          </div>
          <canvas class="act-fps-canvas" data-act-canvas width="280" height="58"></canvas>
        </div>

        <div class="act-chart-box">
          <div class="act-chart-head">
            <span>GitHub Rhythm (Last 90 Days)</span>
            <span class="act-muted">${GH_STATS.total.toLocaleString()} total</span>
          </div>
          <svg viewBox="0 0 300 60" preserveAspectRatio="none" class="act-spark">
            <polyline fill="none" stroke="#45c479" stroke-width="1.6" points="${pts}" />
          </svg>
        </div>
      </div>

      <table class="act-table">
        <thead>
          <tr><th>Process Name</th><th>PID</th><th>User</th><th>Role</th><th>State</th></tr>
        </thead>
        <tbody>
          ${ACTIVITY_PROCESSES.map(p => `
            <tr class="${p.id === proc.id ? 'selected' : ''}" data-act-proc="${escHtml(p.id)}">
              <td><strong>${escHtml(p.name)}</strong></td>
              <td class="mono">${p.pid}</td>
              <td>${escHtml(p.user)}</td>
              <td>${escHtml(p.role)}</td>
              <td><span class="st-${p.state === 'running' ? 'ok' : 'live'}">${escHtml(p.state)}</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="act-inspector">
        <div class="act-insp-head">
          <span>Inspector · <strong>${escHtml(proc.name)}</strong> (PID ${proc.pid})</span>
          <span class="act-insp-state">${escHtml(proc.state)}</span>
        </div>
        <p>${escHtml(proc.detail)}</p>
      </div>
    </div>
  `;
}

// ============================================================================
// PLAIN RÉSUMÉ MODE (Zero-Chrome Printable View)
// ============================================================================
export function renderPlainResume() {
  return `
    <div class="plain-sheet">
      <div class="plain-bar">
        <span>Plain Résumé · ${escHtml(ME.name)}</span>
        <div class="plain-bar-btns">
          <button type="button" onclick="window.print()">Print / Save PDF</button>
          <a href="${ME.links.resume}" target="_blank" rel="noopener">Official Résumé ↗</a>
          <button type="button" class="primary" data-action="exit-plain">Return to Desktop</button>
        </div>
      </div>
      <header class="plain-head">
        <h1>${escHtml(ME.name)}</h1>
        <p class="plain-lead">${escHtml(ME.line)} ${escHtml(ME.now)}</p>
        <div class="plain-links">
          <a href="${ME.links.email}">${escHtml(ME.links.emailText)}</a> ·
          <a href="${ME.links.github}" target="_blank" rel="noopener">github.com/jakemaly</a> ·
          <a href="${ME.links.linkedin}" target="_blank" rel="noopener">linkedin.com/in/jakemaly</a>
        </div>
      </header>

      <section class="plain-sec">
        <h2>Experience</h2>
        ${WORK.map(w => `
          <div class="plain-item">
            <div class="plain-row"><strong>${escHtml(w.role)}</strong> — ${escHtml(w.org)}<span>${escHtml(w.when)}</span></div>
            <p>${escHtml(w.text)}</p>
          </div>
        `).join('')}
      </section>

      <section class="plain-sec">
        <h2>Projects</h2>
        ${PROJECTS.map(p => `
          <div class="plain-item">
            <div class="plain-row">
              <strong>${escHtml(p.title)}</strong> <em>(${escHtml(p.kind)} · ${escHtml(p.tags.join(', '))})</em>
              ${p.href ? `<a href="${p.href}" target="_blank" rel="noopener">${p.href}</a>` : ''}
            </div>
            <p>${escHtml(p.text)}</p>
          </div>
        `).join('')}
      </section>

      <section class="plain-sec">
        <h2>AI-Native Stack &amp; Background</h2>
        <p><strong>AI-Native Tooling:</strong> Ghostty, T3 Code, FluidVoice, Seppia (local RTX 3090 serving Qwen4 / Qwen3.8-27B), Claude Max, ChatGPT, Antigravity, Kiro, Pi, Grok Build.</p>
        <p>${escHtml(ME.origin)} ${escHtml(ME.life.join(' '))}</p>
        <p><strong>Favourites:</strong> ${escHtml(ME.likes.join(' · '))} · <strong>GitHub:</strong> ${GH_STATS.total.toLocaleString()} contributions (${GH_STATS.start} – ${GH_STATS.endDate}).</p>
      </section>
    </div>
  `;
}
