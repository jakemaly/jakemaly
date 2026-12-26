// Native macOS "Games & Me" App — What Makes Jake Jake
// Minecraft & acacia (+ interactive 8x8 voxel canvas + all 8 real games),
// Spotify-style Music Rotation (Deftones, Paramore, feng, fakemink),
// Media (Death Note, The Social Network, Spider-Verse, Marvel Studios),
// Learning & Sites shelf, and Kitchen & Sunlight.

import { ME, PROJECTS } from '../../lib/content.js';
import { INTERESTS, ECOSYSTEM, logoSVG } from '../profile-data.js?v=14';
import { mediaUrl, escHtml } from './apps.js';

export const VOXEL_PALETTE = [
  { id: 'grass', label: 'Grass', color: '#5ea136' },
  { id: 'grass2', label: 'Moss', color: '#468428' },
  { id: 'dirt', label: 'Dirt', color: '#865b38' },
  { id: 'stone', label: 'Stone', color: '#7d828a' },
  { id: 'diamond', label: 'Diamond', color: '#49d6d0' },
  { id: 'oak', label: 'Oak', color: '#b7894c' },
  { id: 'sky', label: 'Sky', color: '#cfe6ff' },
  { id: 'obsidian', label: 'Ink', color: '#24222c' },
];

const C = {
  G: '#5ea136',
  M: '#468428',
  D: '#865b38',
  B: '#6d4729',
  S: '#7d828a',
  Q: '#49d6d0',
  O: '#b7894c',
  K: '#24222c',
  W: '#cfe6ff',
};

function parsePreset(rows) {
  return rows.join('').split('').map(ch => C[ch] || '#cfe6ff');
}

export const VOXEL_PRESETS = {
  grass: {
    label: 'Grass Block',
    cells: parsePreset([
      'GGMGGMGG',
      'MGGMGMMM',
      'GMGDDGMG',
      'DDDBDDMD',
      'DBDDDDDD',
      'DDDDBDDD',
      'DBDDDBDD',
      'DDDBDDDD',
    ]),
  },
  creeper: {
    label: 'Creeper',
    cells: parsePreset([
      'GGMGGMGG',
      'GKKGGKKG',
      'GKKGGKKG',
      'GGGKKGGG',
      'GGKKKKGG',
      'GGKKKKGG',
      'GGKGGKGG',
      'GMGGGGMG',
    ]),
  },
  diamond: {
    label: 'Diamond Ore',
    cells: parsePreset([
      'SSSSSSSS',
      'SSQQSSSS',
      'SSQSSSQS',
      'SSSSSSQS',
      'SQQSSSSS',
      'SSSSQQSS',
      'SSQSSSSS',
      'SSSSSSSS',
    ]),
  },
  blank: {
    label: 'Clear',
    cells: Array(64).fill('#cfe6ff'),
  },
};

const MEDIA_PALETTES = [
  { bg: '#1e1d24', ink: '#f4f1ea', mono: 'DN' },
  { bg: '#1b2838', ink: '#edf4ff', mono: 'SN' },
  { bg: '#2c3e8f', ink: '#f6f8ff', mono: 'SV' },
  { bg: '#8f1d24', ink: '#fff6f5', mono: 'MS' },
];

export const FAVOURITE_STORIES = INTERESTS.media.map((m, i) => ({
  id: m.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  title: m.title,
  tag: m.kind,
  note: m.note,
  accent: MEDIA_PALETTES[i % MEDIA_PALETTES.length].bg,
  ink: MEDIA_PALETTES[i % MEDIA_PALETTES.length].ink,
  monogram: MEDIA_PALETTES[i % MEDIA_PALETTES.length].mono,
}));

export const LEARNING_SITES = [
  ...ECOSYSTEM.learning,
  ...ECOSYSTEM.dev.filter(d => ['github', 'huggingface', 'unsloth', 'modal'].includes(d.id)),
];

export const GAMES_SECTIONS = [
  { id: 'minecraft', label: 'Games & Voxels', sub: '8 Games + 8×8 Canvas' },
  { id: 'music', label: 'Music Rotation', sub: 'Deftones · Paramore · feng' },
  { id: 'stories', label: 'Media & Film', sub: 'Death Note · Spider-Verse' },
  { id: 'sites', label: 'Learning & Sites', sub: 'Anki · NotebookLM · HF' },
  { id: 'life', label: 'Kitchen & Sunlight', sub: 'Tiramisu · Caffeine' },
];

// Shared Spotify-style Vinyl Rotation renderer (used in Games & Me app + Safari /me)
export function renderMusicRotation(nowSpinning = 0, { surface = 'app' } = {}) {
  const albums = INTERESTS.music.albums;
  const activeIdx = Math.max(0, Math.min(albums.length - 1, Number(nowSpinning) || 0));
  const cur = albums[activeIdx];

  return `
    <div class="music-rot surface-${escHtml(surface)}">
      <div class="vinyl-now-bar" style="--spin-acc:${cur.accent}">
        <div class="vnb-left">
          <span class="vnb-ico">${logoSVG('spotify', 16)}</span>
          <div class="vnb-text">
            <span class="vnb-label">Now Spinning · ${escHtml(INTERESTS.music.spotifyNote)}</span>
            <strong>${escHtml(cur.artist)} — ${escHtml(cur.title)} <em>(${escHtml(cur.track)})</em></strong>
          </div>
        </div>
        <span class="vnb-mood">${escHtml(cur.mood)}</span>
      </div>

      <div class="vinyl-grid" role="radiogroup" aria-label="Music rotation albums">
        ${albums.map((a, idx) => {
          const active = idx === activeIdx;
          const [p0, p1, p2] = a.palette;
          return `
            <button type="button" role="radio" aria-checked="${active}" class="vinyl-card ${active ? 'spinning' : ''}" data-spin-album="${idx}" style="--v0:${p0}; --v1:${p1}; --v2:${p2}; --vacc:${a.accent}">
              <div class="vinyl-sleeve-wrap">
                <div class="vinyl-disc" aria-hidden="true">
                  <span class="vinyl-label"></span>
                </div>
                <div class="vinyl-sleeve">
                  <span class="vs-year">${escHtml(a.year)}</span>
                  <div class="vs-art-ring" aria-hidden="true"></div>
                  <div class="vs-title-block">
                    <span class="vs-artist">${escHtml(a.artist)}</span>
                    <strong>${escHtml(a.title)}</strong>
                  </div>
                </div>
              </div>
              <div class="vinyl-meta">
                <div class="vm-top">
                  <strong>${escHtml(a.artist)}</strong>
                  <span class="vm-badge">${active ? '● Spinning' : escHtml(a.year)}</span>
                </div>
                <div class="vm-album">${escHtml(a.title)}</div>
                <div class="vm-track">${escHtml(a.track)} · ${escHtml(a.mood)}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// Shared Learning & Sites shelf (Anki, NotebookLM, AI Tutor Project, GitHub, Hugging Face, Unsloth, Modal)
export function renderLearningSitesShelf({ surface = 'app' } = {}) {
  return `
    <div class="sites-shelf surface-${escHtml(surface)}">
      ${LEARNING_SITES.map(item => {
        const inner = `
          <span class="eco-ico" style="--eco-c:${item.color}">${logoSVG(item.id, 17)}</span>
          <span class="eco-copy">
            <strong>${escHtml(item.name)}${item.href ? ' <span class="eco-ext" aria-hidden="true">↗</span>' : ''}</strong>
            <span>${escHtml(item.note)}</span>
          </span>
        `;
        return item.href
          ? `<a class="eco-card" href="${item.href}" target="_blank" rel="noopener">${inner}</a>`
          : `<div class="eco-card static">${inner}</div>`;
      }).join('')}
    </div>
  `;
}

export function renderGamesMeApp({
  activeSection = 'minecraft',
  voxelCells = VOXEL_PRESETS.grass.cells,
  activeColor = VOXEL_PALETTE[0].color,
  blocksPlaced = 0,
  nowSpinning = 0,
} = {}) {
  const acacia = PROJECTS.find(p => p.id === 'acacia');

  let mainHtml = '';
  if (activeSection === 'minecraft') {
    mainHtml = `
      <div class="gm-stage">
        <div class="gm-mc-stage">
          <div class="gm-mc-copy">
            <div class="gm-eyebrow">Origin Story &amp; RL Research</div>
            <h2>1.8 Minecraft &amp; <span>Acacia</span></h2>
            <blockquote class="gm-quote">“${escHtml(ME.origin)}”</blockquote>
            <p class="gm-p">${escHtml(acacia ? acacia.text : 'Training long-horizon agents to beat Minecraft.')} Classic 1.8 Minecraft sparked my love for computers—and now I build Hardcore RL agents inside the same sandbox.</p>
            <div class="gm-actions">
              <button type="button" class="f3-btn primary" data-gm-safari="project:acacia">Open Acacia Demo →</button>
              <button type="button" class="f3-btn" data-gm-safari="project:celeste">Celeste TS Port →</button>
            </div>
            <div class="gm-mc-stats">
              <div><span>Project</span><strong>Acacia (beat Hardcore)</strong></div>
              <div><span>Canvas Edits</span><strong data-voxel-count>${blocksPlaced}</strong></div>
            </div>
          </div>

          <div class="gm-voxel-card">
            <div class="gm-voxel-head">
              <span>8×8 Voxel Canvas</span>
              <div class="gm-voxel-presets">
                ${Object.entries(VOXEL_PRESETS).map(([pid, p]) => `
                  <button type="button" class="gm-preset-btn" data-voxel-preset="${escHtml(pid)}">${escHtml(p.label)}</button>
                `).join('')}
              </div>
            </div>

            <div class="gm-voxel-grid" data-voxel-grid role="application" aria-label="Interactive 8 by 8 Minecraft voxel canvas">
              ${voxelCells.map((col, idx) => `
                <button type="button" class="gm-vox-cell" data-vox-idx="${idx}" style="background:${col}" aria-label="Voxel ${idx + 1}"></button>
              `).join('')}
            </div>

            <div class="gm-palette" aria-label="Voxel block palette">
              ${VOXEL_PALETTE.map(sw => `
                <button type="button" class="gm-swatch ${sw.color === activeColor ? 'active' : ''}" data-vox-color="${sw.color}" title="${escHtml(sw.label)}" aria-label="${escHtml(sw.label)}">
                  <span style="background:${sw.color}"></span>
                  <small>${escHtml(sw.label)}</small>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="gm-games-shelf">
          <div class="gm-shelf-head">
            <h3>All-Time Games (${INTERESTS.games.length})</h3>
            <span>Competitive FPS · Sandbox · Platformers · JRPG</span>
          </div>
          <div class="games-shelf-grid">
            ${INTERESTS.games.map(g => `
              <div class="game-pill-card">
                <div class="gpc-top">
                  <strong>${escHtml(g.title)}</strong>
                  <span>${escHtml(g.kind)}</span>
                </div>
                <p>${escHtml(g.note)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  } else if (activeSection === 'music') {
    mainHtml = `
      <div class="gm-stage gm-music-stage">
        <div class="gm-eyebrow">Spotify Rotation · Click a sleeve to spin</div>
        <h2>Music on Rotation</h2>
        <p class="gm-p">${escHtml(INTERESTS.music.tagline)}</p>
        ${renderMusicRotation(nowSpinning, { surface: 'app' })}
      </div>
    `;
  } else if (activeSection === 'stories') {
    mainHtml = `
      <div class="gm-stage gm-stories-stage">
        <div class="gm-eyebrow">Anime · Film · Animation · Cinema</div>
        <h2>Media &amp; Stories</h2>
        <div class="gm-story-grid gm-story-grid-4">
          ${FAVOURITE_STORIES.map((s, idx) => `
            <article class="gm-story-card" style="--sc-bg:${s.accent}; --sc-ink:${s.ink}">
              <div class="gm-story-cover">
                <span class="gm-story-num">0${idx + 1}</span>
                <span class="gm-story-mono">${escHtml(s.monogram)}</span>
              </div>
              <div class="gm-story-meta">
                <div class="gm-story-tag">${escHtml(s.tag)}</div>
                <h3>${escHtml(s.title)}</h3>
                <p>${escHtml(s.note)}</p>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  } else if (activeSection === 'sites') {
    mainHtml = `
      <div class="gm-stage gm-sites-stage">
        <div class="gm-eyebrow">Daily Study &amp; Open-Source Shelf</div>
        <h2>Learning &amp; Sites</h2>
        <p class="gm-p">Where I study, ship open-weight adapters, train on cloud GPUs, and lead the U of T AI Tutor Project.</p>
        ${renderLearningSitesShelf({ surface: 'app' })}
      </div>
    `;
  } else {
    mainHtml = `
      <div class="gm-stage gm-life-stage">
        <div class="gm-eyebrow">Off-Screen Fuel</div>
        <h2>Kitchen &amp; Sunlight</h2>
        <div class="gm-photo-grid">
          <figure class="gm-photo-card" data-preview="dessert">
            <img src="${mediaUrl('media/dessert.jpg')}" alt="Tiramisu" loading="lazy" />
            <figcaption>
              <strong>Tiramisu</strong>
              <span>${escHtml(ME.life[0])}</span>
            </figcaption>
          </figure>
          <figure class="gm-photo-card" data-preview="garden">
            <img src="${mediaUrl('media/garden.jpg')}" alt="Garden sunlight" loading="lazy" />
            <figcaption>
              <strong>Caffeine &amp; Sunlight</strong>
              <span>${escHtml(ME.life[1])}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    `;
  }

  return `
    <div class="games-app">
      <aside class="gm-sidebar" role="tablist" aria-label="Games and personal sections">
        <div class="gm-side-title">Jake Off-Screen</div>
        ${GAMES_SECTIONS.map(sec => `
          <button type="button" role="tab" aria-selected="${activeSection === sec.id}" class="gm-nav-btn ${activeSection === sec.id ? 'active' : ''}" data-gm-sec="${escHtml(sec.id)}">
            <strong>${escHtml(sec.label)}</strong>
            <span>${escHtml(sec.sub)}</span>
          </button>
        `).join('')}
        <div class="gm-side-foot">
          <button type="button" class="gm-side-link" data-gm-safari="me">Open in Safari ↗</button>
        </div>
      </aside>
      <div class="gm-content">${mainHtml}</div>
    </div>
  `;
}
