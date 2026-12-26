import { ME, WORK, PROJECTS, GH, GH_START } from '../../lib/content.js';
import {
  COMPUTE_MESH,
  LOCAL_BENCHMARKS,
  FLAGSHIP_ENRICHED,
  INTERESTS,
  logoSVG,
} from '../profile-data.js?v=14';
import { STACK_SECTIONS, STACK_ITEMS, STACK_COUNT, findItem, aiDetails, logoTile } from './stack-data.js?v=14';

export const TOUR = ['desk', 'stack', 'server', 'shelf', 'calendar', 'board', 'door'];
export const CORNER_KEYS = new Set(['corner', 'desk', 'server', 'stack', 'mesh', 'mac', 'calendar']);

const KICKERS = {
  desk: 'tech corner · monitor · projects',
  server: 'tech corner · rtx 3090 · forwardpass',
  stack: 'tech corner · the stack',
  mesh: 'tech corner · tailscale mesh',
  shelf: 'experience · ai & engineering',
  calendar: 'wall strip · github',
  board: 'bay window · about & interests',
  music: 'headphones · music & interests',
  door: 'door · contact',
};

const FLAGSHIP_IDS = ['acacia', 'forwardpass', 'socratic', 'mementos', 'cua'];
const AI_ROLE_IDS = ['tutor', 'research', 'reframe'];

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function mediaUrl(rel) {
  return rel ? `../${rel}` : '';
}

function computeStats() {
  let best = 0;
  let cur = 0;
  let top = 0;
  let topIdx = 0;
  let days = 0;
  let total = 0;
  GH.forEach((v, i) => {
    total += v;
    if (v > 0) {
      cur++;
      days++;
      if (cur > best) best = cur;
    } else {
      cur = 0;
    }
    if (v > top) {
      top = v;
      topIdx = i;
    }
  });
  const d = new Date(`${GH_START}T00:00:00`);
  d.setDate(d.getDate() + topIdx);
  const topDay = d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
  return { total, days, best, top, topDay };
}

const GH_STATS = computeStats();
// The last `weeks` weeks of the GitHub calendar, one square per day, for the How I work hub
function miniHeat(weeks) {
  const start = new Date(`${GH_START}T00:00:00`);
  const lead = start.getDay();
  const cells = Array(lead).fill(null).concat(GH);
  const from = Math.max(0, (Math.ceil(cells.length / 7) - weeks) * 7);
  return cells.slice(from).map((v) => {
    if (v === null) return '<i style="visibility:hidden"></i>';
    if (!v) return '<i></i>';
    const a = Math.min(1, 0.24 + Math.log(1 + v) / Math.log(160)).toFixed(2);
    return `<i style="background:rgba(184,57,44,${a})"></i>`;
  }).join('');
}

function renderMiniSleeveSvg(alb, idx) {
  const [bg, mid, light] = alb.palette;
  const acc = alb.accent;
  let motif = '';
  if (idx === 0) {
    motif = `
      <circle cx="26" cy="18" r="16" fill="${acc}" opacity="0.55"/>
      <path d="M0 24 Q14 18 28 24 T48 22" stroke="${light}" stroke-width="1.2" fill="none" opacity="0.45"/>
      <path d="M0 30 Q14 24 28 30 T48 28" stroke="${light}" stroke-width="1.2" fill="none" opacity="0.32"/>`;
  } else if (idx === 1) {
    motif = `
      <circle cx="24" cy="22" r="20" fill="${light}" opacity="0.28"/>
      <path d="M24 23 C18 12 8 15 12 24 C10 30 18 33 24 27 C30 33 38 30 36 24 C40 15 30 12 24 23 Z" fill="${bg}" opacity="0.86"/>
      <ellipse cx="18" cy="21" rx="3.2" ry="2.1" fill="${acc}"/>
      <ellipse cx="30" cy="21" rx="3.2" ry="2.1" fill="${acc}"/>`;
  } else if (idx === 2) {
    motif = `
      <circle cx="24" cy="21" r="15" fill="${acc}" opacity="0.55"/>
      <circle cx="24" cy="21" r="8" stroke="${light}" stroke-width="1" fill="none" opacity="0.55"/>
      <circle cx="24" cy="21" r="13.5" stroke="${light}" stroke-width="1" fill="none" opacity="0.35"/>
      <rect x="0" y="32" width="48" height="16" fill="${bg}" opacity="0.45"/>`;
  } else {
    motif = `
      <circle cx="20" cy="18" r="17" fill="${acc}" opacity="0.48"/>
      <polygon points="7,41 34,6 41,10 14,44" fill="${light}" opacity="0.22"/>
      <rect x="5.5" y="5.5" width="37" height="37" fill="none" stroke="${light}" stroke-width="1.2" opacity="0.65"/>`;
  }

  return `
    <svg class="album-art" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
      <defs>
        <linearGradient id="alb-g-${idx}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg}"/>
          <stop offset="60%" stop-color="${mid}"/>
          <stop offset="100%" stop-color="${bg}"/>
        </linearGradient>
      </defs>
      <rect width="48" height="48" fill="url(#alb-g-${idx})"/>
      ${motif}
      <circle cx="24" cy="24" r="20.5" fill="none" stroke="#ffffff" stroke-width="1.1" opacity="0.1"/>
      <rect x="0" y="0" width="2.2" height="48" fill="#000000" opacity="0.24"/>
    </svg>`;
}

function renderMusicSection() {
  const cards = INTERESTS.music.albums.map((alb, idx) => {
    const subtitle = alb.title.toLowerCase() === alb.artist.toLowerCase()
      ? `Self-titled · ${alb.year}`
      : `${alb.title} · ${alb.year}`;
    return `
      <div class="album-card">
        ${alb.cover ? `<img class="album-art" src="${esc(alb.cover)}" width="44" height="44" alt="">` : renderMiniSleeveSvg(alb, idx)}
        <div class="album-meta">
          <div class="album-top">
            <strong>${esc(alb.artist)}</strong>
            <span class="album-dot" style="background:${esc(alb.accent)}" aria-hidden="true"></span>
          </div>
          <div class="album-title">${esc(subtitle)}</div>
          <div class="album-mood">${esc(alb.track !== 'rotation' ? `♪ ${alb.track} · ${alb.mood}` : alb.mood)}</div>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="subhead subhead-icon">${logoSVG('spotify', 13)} <span>Music · ${esc(INTERESTS.music.spotifyNote)}</span></div>
    <p class="section-note">${esc(INTERESTS.music.tagline)}</p>
    <div class="album-strip">${cards}</div>
    <div class="subhead">Above the door</div>
    <div class="wall-covers">${WALL_COVERS.map((c) => `
      <figure><img src="${c.src}" alt="${esc(c.alt)}" loading="lazy"><figcaption>${esc(c.caption)}</figcaption></figure>`).join('')}
    </div>`;
}

// The four covers framed above the door. Captions use only what's printed on each cover.
const WALL_COVERS = [
  { src: './media/room/cover-saturday-night-wrist.webp', caption: 'Deftones · Saturday Night Wrist', alt: 'Deftones, Saturday Night Wrist album cover' },
  { src: './media/room/cover-weekend-rockstar.webp', caption: 'Weekend Rockstar · feng', alt: 'Weekend Rockstar cover: a crowd of colourful cartoon monsters' },
  { src: './media/room/cover-paranoid.webp', caption: 'paranoid and an angel strikes', alt: 'paranoid and an angel strikes cover: a washed-out photo of trees' },
  { src: './media/room/cover-january-29th-2026.webp', caption: 'January 29th 2026', alt: 'January 29th 2026 cover: a collage over a takeout menu' },
];

function renderGamesSection() {
  const items = INTERESTS.games.map((g) => `
    <div class="interest-card">
      <div class="interest-head">
        <strong>${esc(g.title)}</strong>
        <span>${esc(g.kind)}</span>
      </div>
      <p>${esc(g.note)}</p>
    </div>`).join('');

  return `
    <div class="subhead">Games</div>
    <div class="interest-grid">${items}</div>`;
}

function renderMediaSection() {
  const items = INTERESTS.media.map((m) => `
    <div class="interest-card">
      <div class="interest-head">
        <strong>${esc(m.title)}</strong>
        <span>${esc(m.kind)}</span>
      </div>
      <p>${esc(m.note)}</p>
    </div>`).join('');

  return `
    <div class="subhead">Media</div>
    <div class="interest-grid">${items}</div>`;
}

function renderLifeSection() {
  return `
    <p>${esc(ME.origin)}</p>
    <div class="facts">
      <img src="../media/garden.webp" alt="Garden in summer" loading="lazy">
      <img src="../media/dessert.webp" alt="Homemade dessert" loading="lazy">
    </div>
    ${ME.life.map((line) => `<p>${esc(line)}</p>`).join('')}`;
}

function renderProjectCard(p, { compact = false } = {}) {
  const isForwardpass = p.id === 'forwardpass';
  const enriched = FLAGSHIP_ENRICHED[p.id];
  const title = isForwardpass ? 'forwardpass · Seppia' : (enriched?.title || p.title);
  const kind = enriched?.kind || p.kind;
  const text = isForwardpass
    ? 'Bedroom RTX 3090 local inference server running Seppia + Qwen4 (and Qwen3.8-27B MTP Q4_K_M) via llama.cpp for low-latency agent loops.'
    : (enriched ? enriched.summary : p.text);
  const detailHtml = !compact && enriched?.detail
    ? `<p class="proj-detail">${esc(enriched.detail)}</p>`
    : '';

  let mediaHtml = '';
  if (!compact) {
    if (p.id === 'acacia' && enriched) {
      mediaHtml = `
        <div class="proj-media">
          <video controls muted playsinline preload="none" poster="${esc(enriched.poster)}" src="${esc(enriched.video)}"></video>
        </div>`;
    } else if (p.id === 'socratic' && enriched) {
      mediaHtml = `
        <div class="proj-media">
          <img src="${esc(enriched.image)}" alt="Socratic Gemma 4 31B LoRA comparison" loading="lazy">
        </div>`;
    } else if (p.video) {
      mediaHtml = `
        <div class="proj-media">
          <video controls muted playsinline preload="none" poster="${mediaUrl(p.media)}" src="${mediaUrl(p.video)}"></video>
        </div>`;
    } else if (p.media && !isForwardpass) {
      const isLogo = p.id === 'medivue' || p.id === 'ringsync';
      mediaHtml = `
        <div class="proj-media${isLogo ? ' logo-frame' : ''}">
          <img src="${mediaUrl(p.media)}" alt="${esc(title)}" loading="lazy">
        </div>`;
    }
  }

  const tags = enriched?.tags || p.tags;
  const tagsHtml = tags?.length
    ? `<div class="tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>`
    : '';

  const links = [];
  const primaryHref = enriched?.href || p.href;
  if (primaryHref) {
    links.push(`<a href="${esc(primaryHref)}" target="_blank" rel="noopener">${primaryHref.includes('github') ? 'GitHub' : 'Project'} ↗</a>`);
  }
  if (enriched?.hfHref) {
    links.push(`<a href="${esc(enriched.hfHref)}" target="_blank" rel="noopener">Hugging Face ↗</a>`);
  }
  if (p.id === 'acacia') links.unshift('<a href="./writing/acacia.html">Read the write-up</a>');
  const linkHtml = links.length ? `<div class="proj-links">${links.join('')}</div>` : '';

  return `
    <article class="proj${compact ? ' proj-compact' : ''}" data-p="${esc(p.id)}">
      <h3>${esc(title)}</h3>
      <span class="k">${esc(kind)}</span>
      <p>${esc(text)}</p>
      ${detailHtml}
      ${tagsHtml}
      ${mediaHtml}
      ${linkHtml}
    </article>`;
}

const PANELS = {
  desk: () => {
    const flagship = FLAGSHIP_IDS
      .map((id) => PROJECTS.find((p) => p.id === id))
      .filter(Boolean);
    const earlier = PROJECTS.filter((p) => !FLAGSHIP_IDS.includes(p.id));

    const flagshipHtml = flagship.map((p) => renderProjectCard(p)).join('');
    const earlierHtml = earlier.length
      ? `
        <details class="earlier-builds">
          <summary>Earlier builds (${earlier.length})</summary>
          <div class="earlier-list">
            ${earlier.map((p) => renderProjectCard(p, { compact: true })).join('')}
          </div>
        </details>`
      : '';

    return `
      <h2>Projects</h2>
      <p>Flagship AI systems, local inference, fine-tuning, and agent builds. Hover any project to pull it up on the desk monitor.</p>
      ${flagshipHtml}
      ${earlierHtml}`;
  },

  server: () => {
    const p = PROJECTS.find((x) => x.id === 'forwardpass');
    const maxTok = Math.max(80, ...LOCAL_BENCHMARKS.models.map((m) => m.tokPerSec));

    const benchHtml = LOCAL_BENCHMARKS.models.map((m) => {
      const tokPct = Math.round((m.tokPerSec / maxTok) * 100);
      const scorePct = Math.round(Math.min(100, m.agentScore));
      return `
        <div class="bench-row${m.highlight ? ' is-hl' : ''}">
          <div class="bench-top">
            <strong>${esc(m.name)}</strong>
            <span class="bench-tag">${esc(m.tag)}</span>
          </div>
          <div class="bench-bars">
            <div class="bench-metric">
              <span class="bench-lbl">speed</span>
              <div class="bench-track"><i style="width:${tokPct}%"></i></div>
              <span class="bench-val">${m.tokPerSec} tok/s</span>
            </div>
            <div class="bench-metric">
              <span class="bench-lbl">agent</span>
              <div class="bench-track"><i style="width:${scorePct}%"></i></div>
              <span class="bench-val">${m.agentScore}/100</span>
            </div>
          </div>
          <div class="bench-detail">${esc(m.detail)}</div>
        </div>`;
    }).join('');

    return `
      <h2>forwardpass · Seppia</h2>
      <div class="media">
        <img src="../media/gpu.webp" alt="The bedroom RTX 3090 running Seppia and forwardpass" loading="lazy">
      </div>
      <p>My always-on bedroom RTX 3090 running <strong>Seppia</strong> serving <strong>Qwen4</strong> locally alongside <strong>Codync</strong> autonomous agents — privately linked across all my devices via Tailscale.</p>

      <p class="section-note">${esc(COMPUTE_MESH.summary)}</p>

      <div class="subhead-row">
        <span class="subhead">Local inference benchmarks</span>
        <span class="bench-scaffold">editable scaffold</span>
      </div>
      <p class="bench-hw">${esc(LOCAL_BENCHMARKS.hardware)}</p>
      <div class="bench-list">${benchHtml}</div>

      <div class="links">
        <button type="button" class="link-btn" data-open="mesh">Tailscale mesh <span>4 machines →</span></button>
        <button type="button" class="link-btn" data-open="stack">The stack <span>${STACK_COUNT} tools →</span></button>
        <button type="button" class="link-btn" data-open="mac">Open the MacBook Air <span>notes &amp; stack →</span></button>
        <a href="${p.href}" target="_blank" rel="noopener">GitHub repository <span>jakemaly/forwardpass ↗</span></a>
      </div>`;
  },

  stack: (opts = {}) => {
    const sec = STACK_SECTIONS.find((s) => s.id === opts.section) || null;
    const sel = findItem(opts.tool) || null;
    const tabs = `
      <div class="stk-tabs" role="tablist" aria-label="Shelves">
        <button type="button" role="tab" data-stack-sec="" class="${sec ? '' : 'on'}">All <span>${STACK_COUNT}</span></button>
        ${STACK_SECTIONS.map((s) => `<button type="button" role="tab" data-stack-sec="${s.id}" data-hover="sec:${s.id}" class="${sec && sec.id === s.id ? 'on' : ''}">${esc(s.label)} <span>${s.items.length}</span></button>`).join('')}
      </div>`;
    const usedOn = (it) => {
      const parts = [];
      (it.projects || []).forEach((pid) => {
        const p = PROJECTS.find((x) => x.id === pid);
        if (p) parts.push(p.href ? `<a href="${esc(p.href)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : `<span>${esc(p.title)}</span>`);
      });
      (it.work || []).forEach((wid) => {
        const w = WORK.find((x) => x.id === wid);
        if (w) parts.push(`<span>${esc(w.org)}</span>`);
      });
      return parts.join('');
    };
    let detail = '';
    if (sel) {
      const a = aiDetails(sel);
      const s = STACK_SECTIONS.find((x) => x.items.some((i) => i.id === sel.id));
      const used = usedOn(sel);
      detail = `
        <article class="stk-detail">
          <div class="stk-detail-head">${logoTile(sel, 52)}<div><h3>${esc(sel.name)}</h3><span>${esc(s ? s.title : '')}${a && a.plan ? ` · ${esc(a.plan)}` : ''}</span></div></div>
          <p>${esc(a ? a.role : sel.note)}</p>
          ${a && a.impact ? `<p class="stk-muted">${esc(a.impact)}</p>` : ''}
          ${used ? `<div class="stk-used"><span>Used on</span>${used}</div>` : ''}
          <div class="stk-actions">
            ${sel.open ? `<button type="button" class="link-btn" data-open="${esc(sel.open)}">${sel.open === 'mac' ? 'Open the MacBook Air' : 'See the Tailscale mesh'} <span>→</span></button>` : ''}
            ${sel.href ? `<a href="${esc(sel.href)}" target="_blank" rel="noopener">${esc(sel.name)} <span>↗</span></a>` : ''}
          </div>
        </article>`;
    }
    const grid = (items) => `
      <div class="stk-grid">
        ${items.map((it) => `
          <button type="button" class="stk-item${sel && sel.id === it.id ? ' on' : ''}" data-stack-tool="${esc(it.id)}" data-hover="tile:${esc(it.id)}">
            ${logoTile(it, 30)}
            <span><b>${esc(it.name)}</b><em>${esc(it.note || '')}</em></span>
          </button>`).join('')}
      </div>`;
    const body = sec
      ? `<p class="section-note">${esc(sec.blurb)}</p>${grid(sec.items)}`
      : STACK_SECTIONS.map((s) => `
          <div class="stk-sec">
            <button type="button" class="stk-sec-h" data-stack-sec="${s.id}" data-hover="sec:${s.id}">${esc(s.title)} <span>${s.items.length} →</span></button>
            ${grid(s.items)}
          </div>`).join('');
    return `
      <h2>${sec ? esc(sec.title) : 'The stack'}</h2>
      <p>${sec ? `${sec.items.length} of the ${STACK_COUNT} tools I actually use.` : `${STACK_COUNT} tools I actually use, with their real logos. Pick a section or a tool. The same list lives in the MacBook's Finder.`}</p>
      ${tabs}
      ${detail}
      ${body}
      <div class="links">
        <button type="button" class="link-btn" data-open="mac">Open the MacBook Air <span>notes, Finder &amp; terminal →</span></button>
      </div>`;
  },

  mesh: () => {
    const host = { 'linux-box': 'forwardpass', 'macbook-air': 'macbook-air', iphone: 'iphone', 'linux-vm': 'sandbox-vm' };
    const pos = { 'linux-box': [160, 52], 'macbook-air': [62, 150], iphone: [258, 150], 'linux-vm': [160, 214] };
    const nodes = COMPUTE_MESH.nodes;
    const lines = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const [x1, y1] = pos[nodes[i].id] || [0, 0];
        const [x2, y2] = pos[nodes[j].id] || [0, 0];
        lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`);
      }
    }
    const svg = `
      <svg class="mesh-map" viewBox="0 0 320 250" role="img" aria-label="Tailscale mesh: ${nodes.map((n) => esc(n.name)).join(', ')}">
        <g class="mm-lines">${lines.join('')}</g>
        ${nodes.map((n) => {
          const [x, y] = pos[n.id] || [0, 0];
          return `<g class="mm-node${n.primary ? ' is-primary' : ''}" transform="translate(${x} ${y})"><circle r="${n.primary ? 22 : 17}"/><text y="${n.primary ? 38 : 33}">${esc(host[n.id] || n.id)}</text></g>`;
        }).join('')}
      </svg>`;
    const cards = nodes.map((n) => `
      <div class="mesh-node${n.primary ? ' is-primary' : ''}">
        <div class="mesh-head">
          <strong>${esc(n.name)}</strong>
          ${n.primary ? '<span class="mesh-badge">always-on</span>' : ''}
        </div>
        <div class="mesh-spec">${esc(n.spec)}</div>
        <div class="mesh-role">${esc(n.role)}</div>
      </div>`).join('');
    return `
      <h2>Tailscale mesh</h2>
      <p>${esc(COMPUTE_MESH.summary)} The blue lines over the desk are the live links.</p>
      ${svg}
      <div class="mesh-grid">${cards}</div>
      <div class="links">
        <button type="button" class="link-btn" data-open="server">The RTX 3090 box <span>forwardpass →</span></button>
        <button type="button" class="link-btn" data-open="mac">Open the MacBook Air <span>notes &amp; stack →</span></button>
      </div>`;
  },

  shelf: () => {
    const aiRoles = AI_ROLE_IDS
      .map((id) => WORK.find((w) => w.id === id))
      .filter(Boolean);
    const earlierSwe = WORK.filter((w) => !AI_ROLE_IDS.includes(w.id));

    const renderRole = (w) => `
      <li>
        <div class="w">${esc(w.when)}</div>
        <h3>${esc(w.role)} <span>· ${esc(w.org)}</span></h3>
        <p>${esc(w.text)}</p>
      </li>`;

    return `
      <h2>Experience</h2>
      <div class="subhead">AI &amp; agent engineering</div>
      <ol class="tl">${aiRoles.map(renderRole).join('')}</ol>
      <div class="subhead">Earlier software engineering</div>
      <ol class="tl tl-compact">${earlierSwe.map(renderRole).join('')}</ol>
      <div class="links">
        <a href="${ME.links.resume}" target="_blank" rel="noopener">Full résumé <span>↗</span></a>
      </div>`;
  },

  calendar: () => {
    const s = computeStats();
    const startDay = new Date(`${GH_START}T00:00:00`).getDay();
    const blanks = Array(startDay).fill('<i style="visibility:hidden"></i>');
    const squares = GH.map((v) => {
      if (!v) return '<i title="0 contributions"></i>';
      const a = Math.min(1, 0.24 + Math.log(1 + v) / Math.log(160)).toFixed(2);
      return `<i title="${v} contributions" style="background:rgba(184,57,44,${a})"></i>`;
    });
    return `
      <h2>GitHub activity</h2>
      <p>Every square is a day on GitHub across the past year.</p>
      <div class="heat" aria-label="370-day GitHub contribution calendar">${blanks.concat(squares).join('')}</div>
      <div class="stats">
        <div><b>${s.total.toLocaleString()}</b><span>contributions</span></div>
        <div><b>${s.days}</b><span>active days</span></div>
        <div><b>${s.top}</b><span>peak (${esc(s.topDay)})</span></div>
      </div>
      <div class="links">
        <a href="${ME.links.github}" target="_blank" rel="noopener">GitHub <span>@jakemaly ↗</span></a>
      </div>`;
  },

  board: () => `
    <h2>About me</h2>
    ${renderLifeSection()}
    ${renderMusicSection()}
    ${renderGamesSection()}
    ${renderMediaSection()}`,

  music: () => `
    <h2>Music &amp; Interests</h2>
    ${renderMusicSection()}
    ${renderGamesSection()}
    ${renderMediaSection()}
    <div class="subhead">Life &amp; photos</div>
    ${renderLifeSection()}`,

  door: () => `
    <h2>Get in touch</h2>
    <p>Always happy to talk about AI agents, research, or engineering roles. Email is the quickest way to reach me.</p>
    <div class="links">
      <a href="${ME.links.email}">Email <span>${esc(ME.links.emailText)}</span></a>
      <a href="${ME.links.linkedin}" target="_blank" rel="noopener">LinkedIn <span>in/jakemaly ↗</span></a>
      <a href="${ME.links.github}" target="_blank" rel="noopener">GitHub <span>@jakemaly ↗</span></a>
      <a href="${ME.links.resume}" target="_blank" rel="noopener">Résumé <span>↗</span></a>
    </div>`,
};

export function createUI(callbacks) {
  const $ = (s) => document.querySelector(s);
  const panel = $('#panel');
  const pk = $('#pk');
  const pbody = $('#pbody');
  const pfoot = $('#pfoot');
  const pstep = $('#pstep');
  const prevBtn = $('#prev');
  const nextBtn = $('#next');
  const closeBtn = $('#close');
  const tourBtn = $('#tour');
  const things = $('#things');
  const tuneBtn = $('#tune-btn');
  const tunePop = $('#tune-pop');
  const tuneAscii = $('#tune-ascii');
  const tuneGlitch = $('#tune-glitch');
  const tuneReplay = $('#tune-replay');
  const asciiExit = $('#ascii-exit');
  const orbitBar = $('#orbit-bar');

  let current = null;
  let touring = false;
  if ('inert' in panel) panel.inert = true;

  const ROOM_LINKS = [
    ['corner', 'tech corner'],
    ['desk', 'projects'],
    ['stack', 'stack'],
    ['shelf', 'experience'],
    ['calendar', 'github'],
    ['board', 'about'],
    ['music', 'music'],
    ['door', 'contact'],
    ['window', 'light'],
    ['apple', 'ascii'],
  ];

  const linkButtons = new Map();
  ROOM_LINKS.forEach(([key, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.onclick = () => callbacks.onSelect(key, false);
    things.appendChild(btn);
    linkButtons.set(key, btn);
  });

  if (orbitBar) {
    orbitBar.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (callbacks.onSetView) callbacks.onSetView(btn.dataset.view);
      });
    });
    orbitBar.querySelectorAll('[data-orbit-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const deg = Number(btn.dataset.orbitStep) || 0;
        if (callbacks.onOrbitStep) callbacks.onOrbitStep(deg);
      });
    });
    orbitBar.querySelectorAll('[data-zoom-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const factor = Number(btn.dataset.zoomStep) || 1;
        if (callbacks.onZoomStep) callbacks.onZoomStep(factor);
      });
    });
  }

  /* ----- the tech corner's own menu (replaces the intro column while you're in the corner) ----- */
  const mono = (glyph, bg = '#1d1f24', fg = '#f4f1ea') => `<span class="lg" style="--s:30px;--bg:${bg};--fg:${fg}" aria-hidden="true">${glyph}</span>`;
  const MONITOR_GLYPH = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/></svg>';
  const WALL_GLYPH = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18"/><path d="M8 5.5h2M13 5.5h3M8 11.5h3M14 11.5h2M8 17.5h2M12 17.5h4"/></svg>';
  const hud = document.createElement('nav');
  hud.className = 'corner-hud';
  hud.id = 'corner-hud';
  hud.setAttribute('aria-label', 'Tech corner');
  hud.setAttribute('aria-hidden', 'true');
  hud.innerHTML = `
    <button type="button" class="ch-back" data-ch="exit">← Back to the room</button>
    <p class="ch-kicker">tech corner</p>
    <h2>How I work</h2>
    <p class="ch-sub">My MacBook Air is where I work. An always-on Linux box with an RTX 3090 runs agents and local models. Everything is linked over Tailscale, so I can check in from my phone.</p>
    <div class="ch-list">
      <button type="button" data-ch="stack" data-hover="mac">${mono(WALL_GLYPH, '#2b2e34')}<span><b>The stack</b><em>${STACK_COUNT} tools · ${STACK_SECTIONS.length} sections</em></span></button>
      <button type="button" data-ch="mac" data-hover="mac">${logoTile(findItem('macos'), 30)}<span><b>MacBook Air</b><em>notes, Finder full of logos, a terminal game</em></span></button>
      <button type="button" data-ch="server" data-hover="server">${logoTile(findItem('nvidia'), 30)}<span><b>PC · RTX 3090</b><em>forwardpass · local inference</em></span></button>
      <button type="button" data-ch="desk" data-hover="monitor">${mono(MONITOR_GLYPH, '#f2ead9', '#1f1d1a')}<span><b>Monitor</b><em>projects</em></span></button>
      <button type="button" data-ch="mesh" data-hover="phone">${logoTile(findItem('tailscale'), 30)}<span><b>iPhone · Tailscale</b><em>4 machines, one private mesh</em></span></button>
    </div>
    <button type="button" class="ch-gh" data-ch="calendar" aria-label="GitHub activity: ${GH_STATS.total.toLocaleString('en-CA')} contributions in the past year">
      <span class="ch-gh-head"><b>GitHub</b><em>${GH_STATS.total.toLocaleString('en-CA')} contributions · ${GH_STATS.days} active days</em></span>
      <span class="ch-heat" aria-hidden="true">${miniHeat(26)}</span>
    </button>
    <p class="ch-hint"><kbd>esc</kbd> back to the room</p>`;
  const wash = document.createElement('div');
  wash.className = 'corner-wash';
  document.body.appendChild(wash);
  document.body.appendChild(hud);
  if ('inert' in hud) hud.inert = true;
  hud.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ch]');
    if (!b) return;
    if (b.dataset.ch === 'exit') {
      if (callbacks.onExitCorner) callbacks.onExitCorner();
      return;
    }
    callbacks.onSelect(b.dataset.ch, false, b.dataset.id || null);
  });
  function wireHover(root) {
    root.querySelectorAll('[data-hover]').forEach((el) => {
      el.addEventListener('mouseenter', () => callbacks.onHudHover && callbacks.onHudHover(el.dataset.hover));
      el.addEventListener('mouseleave', () => callbacks.onHudHover && callbacks.onHudHover(null));
      el.addEventListener('focus', () => callbacks.onHudHover && callbacks.onHudHover(el.dataset.hover));
      el.addEventListener('blur', () => callbacks.onHudHover && callbacks.onHudHover(null));
    });
  }
  wireHover(hud);

  function syncCorner(on) {
    document.body.classList.toggle('corner', on);
    hud.setAttribute('aria-hidden', String(!on));
    if ('inert' in hud) hud.inert = !on;
    const link = linkButtons.get('corner');
    if (link) link.classList.toggle('active', on);
  }

  function syncView(viewName) {
    if (!orbitBar) return;
    orbitBar.querySelectorAll('[data-view]').forEach((btn) => {
      btn.classList.toggle('on', btn.dataset.view === viewName);
    });
  }

  let currentOpts = {};
  function openPanel(key, asTour = touring, opts = {}) {
    if (!PANELS[key]) return;
    const same = current === key && key === 'stack';
    const keepScroll = same && opts.section === currentOpts.section && pbody.scrollTop;
    current = key;
    currentOpts = opts;
    touring = asTour;
    callbacks.onHoverProject(null);
    if (callbacks.onHudHover) callbacks.onHudHover(null);

    pk.textContent = KICKERS[key] || key;
    pbody.innerHTML = PANELS[key](opts);
    pbody.scrollTop = 0;
    if (key === 'stack') {
      pbody.querySelectorAll('[data-stack-sec]').forEach((el) => {
        el.addEventListener('click', () => callbacks.onSelect('stack', touring, el.dataset.stackSec ? `sec:${el.dataset.stackSec}` : 'stackwall'));
      });
      pbody.querySelectorAll('[data-stack-tool]').forEach((el) => {
        el.addEventListener('click', () => callbacks.onSelect('stack', touring, `tile:${el.dataset.stackTool}`));
      });
      wireHover(pbody);
      if (keepScroll && !opts.tool) pbody.scrollTop = keepScroll;
    }

    document.body.classList.add('focus');
    panel.setAttribute('aria-hidden', 'false');
    if ('inert' in panel) panel.inert = false;

    const idx = TOUR.indexOf(key);
    pfoot.style.display = touring && idx >= 0 ? '' : 'none';
    if (idx >= 0) {
      pstep.textContent = `${idx + 1} / ${TOUR.length}`;
      prevBtn.disabled = idx <= 0;
      nextBtn.textContent = idx === TOUR.length - 1 ? 'Finish' : 'Next →';
    }

    pbody.querySelectorAll('[data-open]').forEach((el) => {
      el.addEventListener('click', () => callbacks.onSelect(el.dataset.open, false));
    });

    pbody.querySelectorAll('.proj').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        const proj = PROJECTS.find((p) => p.id === el.dataset.p);
        callbacks.onHoverProject(proj || null);
      });
      el.addEventListener('mouseleave', () => callbacks.onHoverProject(null));
    });

    closeTune();
    if (!same) setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
  }

  function closePanel() {
    if (!current) return;
    if (panel.contains(document.activeElement)) {
      tourBtn.focus({ preventScroll: true });
    }
    panel.querySelectorAll('video').forEach((v) => v.pause());
    current = null;
    touring = false;
    document.body.classList.remove('focus');
    panel.setAttribute('aria-hidden', 'true');
    if ('inert' in panel) panel.inert = true;
    callbacks.onHoverProject(null);
    callbacks.onClose();
  }

  function toggleTune(force) {
    const open = force !== undefined ? force : tunePop.hidden;
    tunePop.hidden = !open;
    tuneBtn.setAttribute('aria-expanded', String(open));
  }
  function closeTune() {
    toggleTune(false);
  }

  tuneBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleTune();
  });

  document.addEventListener('click', (e) => {
    if (!tunePop.hidden && !tunePop.contains(e.target) && e.target !== tuneBtn) {
      closeTune();
    }
  });

  tunePop.querySelectorAll('[data-set-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.setFont;
      document.body.dataset.font = f;
      tunePop.querySelectorAll('[data-set-font]').forEach((b) => b.classList.toggle('on', b === btn));
    });
  });

  tunePop.querySelectorAll('[data-set-time]').forEach((btn) => {
    btn.addEventListener('click', () => {
      callbacks.onSetTime(btn.dataset.setTime);
    });
  });

  tuneAscii.addEventListener('click', () => callbacks.onToggleAscii());
  tuneGlitch.addEventListener('click', () => {
    closeTune();
    callbacks.onGlitch();
  });
  tuneReplay.addEventListener('click', () => {
    closeTune();
    callbacks.onReplay();
  });
  asciiExit.addEventListener('click', () => callbacks.onSetAscii(false));

  document.querySelectorAll('[data-export]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onDownloadAscii(btn.dataset.export));
  });

  closeBtn.addEventListener('click', closePanel);
  tourBtn.addEventListener('click', () => callbacks.onSelect(TOUR[0], true));
  prevBtn.addEventListener('click', () => {
    const idx = TOUR.indexOf(current);
    if (idx > 0) callbacks.onSelect(TOUR[idx - 1], true);
  });
  nextBtn.addEventListener('click', () => {
    const idx = TOUR.indexOf(current);
    if (idx >= 0 && idx < TOUR.length - 1) callbacks.onSelect(TOUR[idx + 1], true);
    else closePanel();
  });
  document.querySelector('[data-home]').addEventListener('click', (e) => {
    e.preventDefault();
    closePanel();
  });

  function syncTime(mode) {
    document.body.dataset.time = mode;
    tunePop.querySelectorAll('[data-set-time]').forEach((b) => {
      b.classList.toggle('on', b.dataset.setTime === mode);
    });
  }

  function syncAscii(on) {
    document.body.classList.toggle('ascii', on);
    tuneAscii.classList.toggle('on', on);
    const asciiLink = linkButtons.get('apple');
    if (asciiLink) asciiLink.classList.toggle('active', on);
  }

  return {
    openPanel,
    closePanel,
    syncCorner,
    getOpts: () => currentOpts,
    syncTime,
    syncAscii,
    syncView,
    getCurrent: () => current,
    isTouring: () => touring,
    isTuneOpen: () => !tunePop.hidden,
    closeTune,
  };
}
