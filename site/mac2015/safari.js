// Safari 2015 — Editorial Interactive Studio Showcase for Jake Maly
// Curated for maximum signal: AI-Native Developer + Cracked U of T Engineering/AI Student.
// Spotlights the 5 flagship AI/systems builds, full 10-tool AI-native stack, 3 high-signal AI roles,
// and personal craft (Minecraft, Celeste, Death Note, Persona 5, Spider-Verse, Kitchen & Sunlight).

import { ME, WORK, PROJECTS } from '../../lib/content.js';
import { FLAGSHIP_ENRICHED, INTERESTS, logoSVG } from '../profile-data.js?v=14';
import { GH_STATS, PROJECT_PREVIEW_MAP, mediaUrl, escHtml, renderGhHeatmap } from './apps.js';
import { AI_STACK, STACK_FILTERS, STACK_SUMMARY, getFilteredStack, renderMeshAndBenchmarks } from './stack.js';
import { FAVOURITE_STORIES, renderMusicRotation, renderLearningSitesShelf } from './games.js';

export const FLAGSHIP_PROJECT_IDS = ['forwardpass', 'socratic', 'mementos', 'acacia', 'cua'];
export const ARCHIVE_PROJECT_IDS = ['o12prep', 'celeste', 'medivue', 'ringsync'];

export const FLAGSHIP_WORK_IDS = ['tutor', 'research', 'reframe'];
export const EARLIER_WORK_IDS = ['edututor', 'bluemarble', 'appliedoptimal'];

const WORK_HIGHLIGHTS = {
  tutor: {
    metric: '8 engineers · 3 workstreams',
    label: 'LangGraph · LoRA + vLLM · Langfuse',
    bullets: [
      'Architected a real-time learner state engine in LangGraph that adapts pedagogy to student mastery.',
      'Leads LoRA fine-tuning + vLLM serving workstream alongside Langfuse automated evaluation pipelines.',
    ],
  },
  research: {
    metric: '40% → 67% accuracy',
    label: 'Multi-Agent · Hybrid RAG · Evals',
    bullets: [
      'Designed multi-agent legal judgment prediction pipeline with hybrid dense/sparse retrieval.',
      'Built prompt optimization + evaluation dashboard that lifted predictive accuracy by +27 points.',
    ],
  },
  reframe: {
    metric: '>2h → <3m runtime',
    label: 'Multi-Provider LLM · Vision OCR',
    bullets: [
      'Built end-to-end multi-provider LLM pipeline with structured vision document extraction.',
      'Compressed manual multi-hour reporting workflows into sub-3-minute automated runs.',
    ],
  },
};

const PROJECT_SUBLINES = {
  forwardpass: 'Seppia RTX 3090 Linux box over Tailscale · Qwen4 & Qwen3.8-27B via llama.cpp',
  socratic: 'Gemma 4 31B Unsloth QLoRA coding tutor · 0/48 leakage · 32/48 diagnosis',
  mementos: 'Agentic deep research & LightRAG visualized live in TouchDesigner',
  acacia: 'First open-source agent to beat Minecraft Hardcore · Pi fork + Mineflayer MCP',
  cua: 'Very fast computer-use agents written in Rust',
  medivue: 'Voice intake, CV monitoring & hospital triage observability',
  ringsync: 'Wearable multi-site vitals monitor concept (APS112)',
  celeste: 'Celeste Classic ported to TypeScript',
  o12prep: 'University admissions practice · releasing 2026',
};

const PROJECT_METRIC_BADGES = {
  forwardpass: 'RTX 3090 · Qwen4 / 27B',
  socratic: '0/48 leakage · QLoRA',
  mementos: 'LightRAG · TouchDesigner',
  acacia: 'Beat Minecraft Hardcore',
  cua: 'Rust · Native Speed',
};

function getProjectVisual(p) {
  const rich = FLAGSHIP_ENRICHED[p.id];
  return {
    rich,
    image: rich?.image || (p.media ? mediaUrl(p.media) : null),
    pipelineImage: rich?.pipelineImage || null,
    video: rich?.video || (p.video ? mediaUrl(p.video) : null),
    poster: rich?.poster || (p.media ? mediaUrl(p.media) : null),
    tags: rich?.tags || p.tags,
    href: rich?.href || p.href || null,
    hfHref: rich?.hfHref || null,
  };
}

function getFlagshipProjects() {
  return FLAGSHIP_PROJECT_IDS.map(id => PROJECTS.find(p => p.id === id)).filter(Boolean);
}

function getArchiveProjects() {
  return ARCHIVE_PROJECT_IDS.map(id => PROJECTS.find(p => p.id === id)).filter(Boolean);
}

function getFlagshipWork() {
  return FLAGSHIP_WORK_IDS.map(id => WORK.find(w => w.id === id)).filter(Boolean);
}

function getEarlierWork() {
  return EARLIER_WORK_IDS.map(id => WORK.find(w => w.id === id)).filter(Boolean);
}

// Minimalist gallery-grade architectural SVG plates for code-only projects
export function renderProjectArtPlate(proj, compact = false) {
  const id = proj.id;
  if (id === 'socratic') {
    return `
      <svg class="ed-plate-svg" viewBox="0 0 640 300" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="socratic alignment curve">
        <line x1="64" y1="232" x2="576" y2="232" stroke="currentColor" stroke-opacity="0.18"/>
        <line x1="64" y1="62" x2="64" y2="232" stroke="currentColor" stroke-opacity="0.18"/>
        <line x1="64" y1="118" x2="576" y2="118" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="3 5"/>
        <line x1="64" y1="175" x2="576" y2="175" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="3 5"/>
        <path d="M64 88 C168 94, 240 150, 342 198 C420 227, 494 231, 576 232" stroke="currentColor" stroke-width="2"/>
        <circle cx="64" cy="88" r="4" fill="currentColor"/>
        <circle cx="576" cy="232" r="4" fill="#16a37f"/>
        <text x="76" y="80" fill="currentColor" fill-opacity="0.7" font-family="var(--f-mono)" font-size="11.5">8.33% leakage</text>
        <text x="480" y="218" fill="#16a37f" font-family="var(--f-mono)" font-size="11.5" font-weight="600">0% leakage</text>
        ${compact ? '' : `<text x="64" y="266" fill="currentColor" fill-opacity="0.44" font-family="var(--f-mono)" font-size="10.5">GEMMA 4 31B · LORA FINE-TUNING · SOCRATIC CODING TUTOR</text>`}
      </svg>
    `;
  }
  if (id === 'acacia') {
    return `
      <svg class="ed-plate-svg" viewBox="0 0 640 300" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Acacia Minecraft voxel field">
        <g stroke="currentColor" stroke-width="1.2" stroke-opacity="0.56">
          <polygon points="320,56 392,98 320,140 248,98" fill="#5ea136" fill-opacity="0.18"/>
          <polygon points="248,98 320,140 320,224 248,182" stroke-opacity="0.34"/>
          <polygon points="392,98 320,140 320,224 392,182" stroke-opacity="0.24"/>
          <polygon points="320,98 356,119 320,140 284,119" stroke-opacity="0.72"/>
          <line x1="152" y1="204" x2="248" y2="148" stroke-opacity="0.18" stroke-dasharray="3 4"/>
          <line x1="488" y1="204" x2="392" y2="148" stroke-opacity="0.18" stroke-dasharray="3 4"/>
          <line x1="320" y1="224" x2="320" y2="250" stroke-opacity="0.22"/>
        </g>
        ${compact ? '' : `<text x="64" y="270" fill="currentColor" fill-opacity="0.44" font-family="var(--f-mono)" font-size="10.5">ACACIA · LONG-HORIZON RL AGENTS · MINECRAFT</text>`}
      </svg>
    `;
  }
  if (id === 'cua') {
    return `
      <svg class="ed-plate-svg" viewBox="0 0 640 300" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="cua rust pointer grid">
        <g stroke="currentColor" stroke-opacity="0.18">
          <rect x="88" y="54" width="464" height="186" rx="3"/>
          <line x1="88" y1="86" x2="552" y2="86"/>
          <line x1="220" y1="86" x2="220" y2="240"/>
        </g>
        <path d="M156 168 L282 132 L386 186 L464 124" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4" stroke-opacity="0.62"/>
        <circle cx="156" cy="168" r="3" fill="currentColor" fill-opacity="0.45"/>
        <circle cx="282" cy="132" r="3" fill="currentColor" fill-opacity="0.65"/>
        <circle cx="386" cy="186" r="3" fill="currentColor" fill-opacity="0.8"/>
        <path d="M464 124 L464 144 L470 138 L477 141 Z" fill="currentColor"/>
        ${compact ? '' : `<text x="88" y="270" fill="currentColor" fill-opacity="0.44" font-family="var(--f-mono)" font-size="10.5">CUA · RUST · FAST COMPUTER-USE AGENTS</text>`}
      </svg>
    `;
  }
  if (id === 'celeste') {
    return `
      <svg class="ed-plate-svg" viewBox="0 0 640 300" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="celeste mountain contour">
        <path d="M64 226 L186 132 L252 180 L348 74 L452 166 L508 138 L576 226" stroke="currentColor" stroke-width="1.6" stroke-opacity="0.72"/>
        <path d="M126 226 L224 156 L284 198 L368 118 L478 226" stroke="currentColor" stroke-width="1" stroke-opacity="0.26"/>
        <circle cx="348" cy="56" r="4.5" fill="#e63946"/>
        <line x1="64" y1="226" x2="576" y2="226" stroke="currentColor" stroke-opacity="0.18"/>
        ${compact ? '' : `<text x="64" y="268" fill="currentColor" fill-opacity="0.44" font-family="var(--f-mono)" font-size="10.5">CELESTE CLASSIC · TYPESCRIPT PORT</text>`}
      </svg>
    `;
  }
  return `
    <svg class="ed-plate-svg" viewBox="0 0 640 300" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="${escHtml(proj.title)} architectural grid">
      <g stroke="currentColor" stroke-opacity="0.14">
        <line x1="88" y1="78" x2="552" y2="78"/>
        <line x1="88" y1="132" x2="552" y2="132"/>
        <line x1="88" y1="186" x2="552" y2="186"/>
        <line x1="88" y1="240" x2="552" y2="240"/>
        <line x1="230" y1="56" x2="230" y2="248"/>
        <line x1="410" y1="56" x2="410" y2="248"/>
      </g>
      <text x="92" y="116" fill="currentColor" font-family="var(--f-display)" font-size="28" font-weight="500" letter-spacing="-0.03em">${escHtml(proj.title)}</text>
      <text x="92" y="168" fill="currentColor" fill-opacity="0.56" font-family="var(--f-mono)" font-size="11.5">${escHtml(proj.tags.join(' · ').toUpperCase())}</text>
      ${compact ? '' : `<text x="92" y="268" fill="currentColor" fill-opacity="0.42" font-family="var(--f-mono)" font-size="10.5">${escHtml(proj.kind.toUpperCase())}</text>`}
    </svg>
  `;
}

// Route metadata: title (for tab) & clean display URL (for editable URL bar)
export function getRouteMeta(route) {
  if (!route || route === 'home') return { title: 'jakemaly.me', url: 'jakemaly.me' };
  if (route === 'favorites') return { title: 'Favorites', url: '' };
  if (route === 'work') return { title: 'Work — Jake Maly', url: 'jakemaly.me/work' };
  if (route === 'stack') return { title: 'AI Stack — Jake Maly', url: 'jakemaly.me/stack' };
  if (route === 'experience') return { title: 'Experience — Jake Maly', url: 'jakemaly.me/experience' };
  if (route === 'github') return { title: 'jakemaly · GitHub', url: 'github.com/jakemaly' };
  if (route === 'me' || route === 'about') return { title: 'Games & Me — Jake Maly', url: 'jakemaly.me/me' };
  if (route.startsWith('project:')) {
    const id = route.slice(8);
    const p = PROJECTS.find(x => x.id === id);
    if (p) return { title: `${p.title} — Jake Maly`, url: `jakemaly.me/${p.id}` };
  }
  if (route.startsWith('search:')) {
    const q = route.slice(7);
    return { title: `Search: ${q}`, url: `jakemaly.me/search?q=${q}` };
  }
  return { title: 'jakemaly.me', url: 'jakemaly.me' };
}

// Parse user URL bar input or ?page=<slug> parameter into a canonical Safari route
export function resolveSafariInput(raw) {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return 'favorites';
  const low = cleaned
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');

  if (low === 'jakemaly.me' || low === 'home' || low === 'overview' || low === 'index') return 'home';
  if (low === 'favorites' || low === 'topsites' || low === 'newtab') return 'favorites';
  if (low === 'jakemaly.me/work' || low === 'jakemaly.me/projects' || low === 'work' || low === 'projects') return 'work';
  if (low === 'jakemaly.me/stack' || low === 'stack' || low === 'ai-stack' || low === 'tools') return 'stack';
  if (low === 'jakemaly.me/experience' || low === 'experience' || low === 'cv') return 'experience';
  if (low === 'jakemaly.me/me' || low === 'jakemaly.me/about' || low === 'me' || low === 'about' || low === 'games' || low === 'life') return 'me';
  if (low === 'github.com/jakemaly' || low === 'github' || low === 'gh') return 'github';

  const slug = low.startsWith('jakemaly.me/') ? low.slice('jakemaly.me/'.length) : low;
  if (slug === 'seppia') return 'project:forwardpass';
  const proj = PROJECTS.find(p => p.id === slug || p.title.toLowerCase() === slug);
  if (proj) return `project:${proj.id}`;

  const partial = PROJECTS.filter(p => p.id.includes(slug) || p.title.toLowerCase().includes(slug));
  if (partial.length === 1 && slug.length >= 3) return `project:${partial[0].id}`;

  return `search:${cleaned}`;
}

export function getUrlSuggestions(query) {
  const all = [
    { url: 'jakemaly.me', label: 'Jake Maly — AI-Native Showcase', route: 'home' },
    { url: 'jakemaly.me/stack', label: `AI-Native Stack (${AI_STACK.length} tools + Tailscale Mesh)`, route: 'stack' },
    { url: 'jakemaly.me/work', label: 'Flagship AI & Systems Builds', route: 'work' },
    { url: 'jakemaly.me/experience', label: 'AI Leadership & Research', route: 'experience' },
    { url: 'jakemaly.me/me', label: 'Music, Games, Media & Learning', route: 'me' },
    { url: 'github.com/jakemaly', label: `GitHub · ${GH_STATS.total.toLocaleString()} contributions`, route: 'github' },
    ...getFlagshipProjects().map(p => ({
      url: `jakemaly.me/${p.id}`,
      label: `${p.title} — ${p.kind}`,
      route: `project:${p.id}`,
    })),
  ];
  const q = String(query || '').trim().toLowerCase();
  if (!q) return all.slice(0, 7);
  return all.filter(item => `${item.url} ${item.label}`.toLowerCase().includes(q)).slice(0, 7);
}

// Quiet editorial header shared across jakemaly.me pages
function renderEditorialNav(activeRoute, safariTheme) {
  const navItems = [
    { route: 'work', label: 'Work' },
    { route: 'stack', label: 'AI Stack' },
    { route: 'experience', label: 'Experience' },
    { route: 'github', label: 'GitHub' },
    { route: 'me', label: 'Me' },
  ];
  return `
    <nav class="ed-nav" aria-label="Site navigation">
      <button type="button" class="ed-brand ${activeRoute === 'home' ? 'active' : ''}" data-sf-go="home">jakemaly.me</button>
      <div class="ed-nav-links">
        ${navItems.map(it => `
          <button type="button" class="ed-nav-link ${activeRoute === it.route ? 'active' : ''}" data-sf-go="${it.route}">${it.label}</button>
        `).join('')}
        <span class="ed-nav-sep" aria-hidden="true">·</span>
        <button type="button" class="ed-theme-toggle" data-sf-theme-toggle title="Switch page surface between Light and Graphite">
          ${safariTheme === 'graphite' ? 'Light' : 'Graphite'}
        </button>
      </div>
    </nav>
  `;
}

// ============================================================================
// MAIN SAFARI PAGE RENDERER
// ============================================================================
export function renderSafariPage(route, {
  safariTheme = 'light',
  workFilter = 'all',
  stackFilter = 'all',
  torontoTime = '',
  expandedWork = {},
  nowSpinning = 0,
} = {}) {
  const flagshipProjects = getFlagshipProjects();
  const archiveProjects = getArchiveProjects();
  const flagshipWork = getFlagshipWork();
  const earlierWork = getEarlierWork();

  // 1. 2015 Safari New Tab — Favorites / Top Sites
  if (route === 'favorites') {
    const coreSites = [
      { route: 'home', title: 'jakemaly.me', sub: 'Editorial Home', mono: 'JM' },
      { route: 'stack', title: 'AI-Native Stack', sub: `${AI_STACK.length} tools + Mesh`, mono: String(AI_STACK.length) },
      { route: 'work', title: 'Flagship Builds', sub: '5 AI & systems', mono: '05' },
      { route: 'experience', title: 'Experience', sub: 'AI Lead & Research', mono: 'CV' },
      { route: 'github', title: 'github.com/jakemaly', sub: `${GH_STATS.total.toLocaleString()} commits`, mono: 'GH' },
      { route: 'me', title: 'Games & Me', sub: 'Music · 8 Games', img: mediaUrl('media/garden.jpg') },
    ];
    return `
      <div class="sf-ed sf-favorites" data-sf-surface="${escHtml(safariTheme)}">
        <div class="fav-inner">
          <div class="fav-head">
            <h2>Favorites</h2>
            <button type="button" class="ed-theme-toggle" data-sf-theme-toggle>${safariTheme === 'graphite' ? 'Light' : 'Graphite'}</button>
          </div>
          <div class="fav-grid fav-grid-six">
            ${coreSites.map(s => `
              <button type="button" class="fav-tile" data-sf-go="${escHtml(s.route)}">
                <div class="fav-thumb ${s.img ? 'has-img' : ''}">
                  ${s.img ? `<img src="${s.img}" alt="${escHtml(s.title)}" loading="lazy" />` : `<span>${escHtml(s.mono)}</span>`}
                </div>
                <div class="fav-meta">
                  <strong>${escHtml(s.title)}</strong>
                  <span>${escHtml(s.sub)}</span>
                </div>
              </button>
            `).join('')}
          </div>

          <div class="fav-head fav-head-sub">
            <h2>Flagship AI &amp; Systems Builds</h2>
          </div>
          <div class="fav-grid fav-grid-proj">
            ${flagshipProjects.map(p => {
              const vis = getProjectVisual(p);
              return `
                <button type="button" class="fav-tile" data-sf-go="project:${escHtml(p.id)}">
                  <div class="fav-thumb ${vis.image ? 'has-img' : 'plate'}">
                    ${vis.image
                      ? `<img src="${vis.image}" alt="${escHtml(p.title)}" loading="lazy" />`
                      : renderProjectArtPlate(p, true)}
                  </div>
                  <div class="fav-meta">
                    <strong>${escHtml(p.title)}</strong>
                    <span>${escHtml(PROJECT_METRIC_BADGES[p.id] || p.kind)}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // 2. HOME — jakemaly.me (Instant C-suite clarity + Visual Bento Showcase + Flagship 5 + AI Leadership)
  if (!route || route === 'home') {
    return `
      <article class="sf-ed sf-home" data-sf-surface="${escHtml(safariTheme)}">
        <div class="ed-column ed-column-wide">
          ${renderEditorialNav('home', safariTheme)}

          <header class="ed-hero ed-hero-compact">
            <div class="ed-hero-top">
              <div>
                <h1 class="ed-name">${escHtml(ME.name)}</h1>
                <p class="ed-statement">${escHtml(ME.line)}</p>
                <p class="ed-now">${escHtml(ME.now)}</p>
              </div>
              <div class="ed-hero-badges">
                <button type="button" class="ed-pill-btn" data-action="open-stack">
                  <span class="ed-live-dot" aria-hidden="true"></span>
                  <span>AI-Native Stack · ${AI_STACK.length} tools</span>
                </button>
                <button type="button" class="ed-pill-btn subtle" data-action="open-games">
                  <span>Games &amp; Me · Music &amp; Voxels</span>
                </button>
              </div>
            </div>

            <div class="ed-links-row">
              <div class="ed-links">
                <a href="${ME.links.resume}" target="_blank" rel="noopener">Résumé ↗</a>
                <span aria-hidden="true">·</span>
                <a href="${ME.links.github}" target="_blank" rel="noopener">GitHub ↗</a>
                <span aria-hidden="true">·</span>
                <a href="${ME.links.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>
                <span aria-hidden="true">·</span>
                <a href="${ME.links.email}">Email</a>
              </div>
              <span class="ed-location" data-toronto-time>Toronto${torontoTime ? ` · ${escHtml(torontoTime)}` : ''}</span>
            </div>
          </header>

          <!-- Visual Editorial Bento Strip: Instant Proof-of-Work Above the Fold -->
          <section class="bento-showcase" aria-label="Highlights">
            <!-- Tile 1: forwardpass / Seppia RTX 3090 -->
            <button type="button" class="bento-tile bento-gpu" data-sf-go="project:forwardpass">
              <img src="${mediaUrl('media/gpu.jpg')}" alt="forwardpass RTX 3090 bedroom inference server" />
              <div class="bento-scrim"></div>
              <div class="bento-top-tag">Seppia · Bedroom Rig</div>
              <div class="bento-cap">
                <div class="bento-kicker">Local Inference · RTX 3090</div>
                <h3>forwardpass</h3>
                <p>Serving Qwen4 &amp; Qwen3.8-27B locally via llama.cpp with zero API cost.</p>
              </div>
            </button>

            <!-- Tile 2: mementos with instant inline ▶ demo playback -->
            <div class="bento-tile bento-mementos" data-bento-video-tile>
              <img class="bento-poster" src="${mediaUrl('media/mementos-poster.jpg')}" alt="mementos LightRAG live in TouchDesigner" />
              <video class="bento-video" src="${mediaUrl('media/mementos-screen-recording.mp4')}" poster="${mediaUrl('media/mementos-poster.jpg')}" muted loop playsinline preload="none"></video>
              <div class="bento-scrim"></div>
              <div class="bento-vid-controls">
                <button type="button" class="bento-play-pill" data-bento-play aria-label="Play mementos demo">▶ Play Demo</button>
                <button type="button" class="bento-case-link" data-sf-go="project:mementos">Case Study →</button>
              </div>
              <div class="bento-cap">
                <div class="bento-kicker">Agentic Deep Research</div>
                <h3>mementos</h3>
                <p>LightRAG knowledge graph rendered live in TouchDesigner.</p>
              </div>
            </div>

            <!-- Tile 3: AI-Native Stack live interactive mini-map -->
            <div class="bento-tile bento-stack">
              <div class="bento-stack-head">
                <div>
                  <div class="bento-kicker">AI-Native Engineering Cockpit</div>
                  <h3>${AI_STACK.length}-Tool Daily Arsenal</h3>
                </div>
                <div class="bento-stack-btns">
                  <button type="button" class="bento-mini-btn" data-sf-go="stack">Mesh &amp; Matrix →</button>
                  <button type="button" class="bento-mini-btn accent" data-action="open-stack">Open App ↗</button>
                </div>
              </div>
              <div class="bento-stack-chips">
                ${AI_STACK.map(t => `
                  <button type="button" class="bento-tool-chip" data-open-stack-tool="${escHtml(t.id)}" title="${escHtml(t.name)} — ${escHtml(t.plan)}">
                    <span class="btc-ico" style="color:${t.accent}">${logoSVG(t.logoId || t.id, 12)}</span>
                    <strong>${escHtml(t.name)}</strong>
                    <em>${escHtml(t.plan.split('(')[0].trim())}</em>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Tile 4: Real 370-day GitHub pulse visual -->
            <button type="button" class="bento-tile bento-gh" data-sf-go="github">
              <div class="bento-gh-top">
                <div>
                  <div class="bento-kicker">Real Commit Velocity</div>
                  <div class="bento-gh-num">${GH_STATS.total.toLocaleString()}</div>
                  <div class="bento-gh-sub">contributions · ${GH_STATS.longestStreak}d streak · peak ${GH_STATS.peak}/day</div>
                </div>
                <span class="bento-gh-arrow" aria-hidden="true">→</span>
              </div>
              <div class="bento-gh-map">
                ${renderGhHeatmap(true, 168)}
              </div>
            </button>
          </section>

          <!-- Flagship 5 AI & Systems Builds -->
          <section class="ed-sec ed-work-sec">
            <div class="ed-sec-head">
              <h2>Flagship AI &amp; Systems Builds (5)</h2>
              <button type="button" class="ed-inline-link" data-sf-go="work">Gallery &amp; Archive →</button>
            </div>

            <div class="ed-work-wrap">
              <ul class="ed-work-list">
                ${flagshipProjects.map((p, i) => `
                  <li>
                    <button type="button" class="ed-work-row" data-sf-go="project:${escHtml(p.id)}" data-hover-proj="${escHtml(p.id)}">
                      <span class="ew-idx">0${i + 1}</span>
                      <span class="ew-title">${escHtml(p.title)}</span>
                      <span class="ew-desc">${escHtml(PROJECT_SUBLINES[p.id] || p.text)}</span>
                      <span class="ew-kind">${escHtml(PROJECT_METRIC_BADGES[p.id] || p.kind)}</span>
                      <span class="ew-arrow" aria-hidden="true">→</span>
                    </button>
                  </li>
                `).join('')}
              </ul>
              <div class="ed-hover-preview" data-hover-preview aria-hidden="true"></div>
            </div>
          </section>

          <!-- Curated AI Leadership & Research Roles -->
          <section class="ed-sec ed-exp-sec">
            <div class="ed-sec-head">
              <h2>AI Engineering &amp; Research</h2>
              <div class="ed-sec-actions">
                <button type="button" class="ed-inline-link" data-sf-go="experience">Full Timeline →</button>
                <span aria-hidden="true">·</span>
                <button type="button" class="ed-inline-link" data-preview="resume">Resume.pdf</button>
              </div>
            </div>
            <div class="ed-ledger">
              ${flagshipWork.map(w => {
                const hi = WORK_HIGHLIGHTS[w.id];
                return `
                  <div class="ed-ledger-row">
                    <div class="el-when">
                      <div>${escHtml(w.when)}</div>
                      ${hi ? `<div class="el-metric">${escHtml(hi.metric)}</div>` : ''}
                    </div>
                    <div class="el-main">
                      <div class="el-role"><strong>${escHtml(w.role)}</strong> <span>— ${escHtml(w.org)}</span></div>
                      <p class="el-text">${escHtml(w.text)}</p>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="ed-earlier-strip">
              <span class="ed-earlier-lbl">Earlier SWE (2026):</span>
              ${earlierWork.map(w => `<span>${escHtml(w.org)}</span>`).join(' · ')}
              <button type="button" class="ed-inline-link" data-sf-go="experience">View all 6 →</button>
            </div>
          </section>

          <!-- Compact Off-Screen Strip -->
          <section class="ed-sec ed-offscreen-strip">
            <div class="ed-off-copy">
              <div class="ed-sec-head"><h2>Beyond the Terminal</h2></div>
              <p>${escHtml(ME.origin)} Off-screen: ${escHtml(ME.likes.join(', '))}, tiramisu, caffeine, and sunlight.</p>
              <div class="ed-links">
                <button type="button" class="ed-underline-link" data-action="open-games">Open Games &amp; Me.app (Voxel Canvas) →</button>
                <span aria-hidden="true">·</span>
                <button type="button" class="ed-underline-link" data-sf-go="me">Scrapbook →</button>
              </div>
            </div>
            <div class="ed-off-thumbs">
              <button type="button" class="ed-off-thumb" data-sf-go="me">
                <img src="${mediaUrl('media/dessert.jpg')}" alt="Tiramisu" loading="lazy" />
              </button>
              <button type="button" class="ed-off-thumb" data-sf-go="me">
                <img src="${mediaUrl('media/garden.jpg')}" alt="Sunlight" loading="lazy" />
              </button>
            </div>
          </section>

          <footer class="ed-footer">
            <button type="button" class="ed-inline-link" data-action="open-ghostty">Launch Ghostty (Metal zsh) →</button>
            <div class="ed-footer-right">
              <button type="button" class="ed-inline-link" data-sf-go="stack">AI Stack (${AI_STACK.length}) &amp; Mesh →</button>
              <span aria-hidden="true">·</span>
              <button type="button" class="ed-inline-link" data-action="open-games">Games &amp; Me →</button>
            </div>
          </footer>
        </div>
      </article>
    `;
  }

  // 3. PROJECT CASE STUDY — jakemaly.me/<project>
  if (route.startsWith('project:')) {
    const id = route.slice(8);
    const idx = PROJECTS.findIndex(p => p.id === id);
    const proj = PROJECTS[idx >= 0 ? idx : 0];
    const prevProj = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
    const nextProj = PROJECTS[(idx + 1) % PROJECTS.length];
    const pvId = PROJECT_PREVIEW_MAP[proj.id];
    const isFlagship = FLAGSHIP_PROJECT_IDS.includes(proj.id);
    const vis = getProjectVisual(proj);

    return `
      <article class="sf-ed sf-case" data-sf-surface="${escHtml(safariTheme)}">
        <div class="ed-column">
          ${renderEditorialNav('work', safariTheme)}

          <div class="cs-crumb">
            <button type="button" class="ed-inline-link" data-sf-go="work">← All Work</button>
            <span class="cs-num">${isFlagship ? 'FLAGSHIP BUILD' : 'ARCHIVE'} · ${String((idx >= 0 ? idx : 0) + 1).padStart(2, '0')} / ${String(PROJECTS.length).padStart(2, '0')}</span>
          </div>

          <header class="cs-head">
            <div class="cs-title-line">
              <h1>${escHtml(proj.title)}</h1>
              <span class="cs-kind">${escHtml(PROJECT_METRIC_BADGES[proj.id] || proj.kind)}</span>
            </div>
            <div class="cs-tags">${vis.tags.map(t => escHtml(t)).join(' · ')}</div>
          </header>

          <figure class="cs-stage ${vis.video || vis.image ? 'has-media' : 'has-plate'}">
            ${vis.video ? `
              <video src="${vis.video}" poster="${vis.poster || ''}" controls playsinline preload="none"></video>
            ` : vis.image ? `
              <img class="${proj.id === 'medivue' || proj.id === 'ringsync' || proj.id === 'socratic' ? 'contain-media' : ''}" src="${vis.image}" alt="${escHtml(proj.title)}" />
            ` : `
              <div class="cs-plate-frame">${renderProjectArtPlate(proj, false)}</div>
            `}
          </figure>

          <div class="cs-body">
            ${vis.rich ? `
              <p class="cs-lead">${escHtml(vis.rich.summary)}</p>
              <p class="cs-detail">${escHtml(vis.rich.detail)}</p>
            ` : `<p>${escHtml(proj.text)}</p>`}

            ${proj.id === 'acacia' && vis.image ? `
              <figure class="cs-subfig" data-preview="acacia-shot">
                <img src="${vis.image}" alt="Acacia Hardcore Mode Minecraft agent environment" loading="lazy" />
                <figcaption>
                  <span>acacia-1.png · Hardcore Mode · Pi fork + Mineflayer MCP inside Docker Sandboxes</span>
                  <span>Open in Preview ↗</span>
                </figcaption>
              </figure>
            ` : ''}

            ${proj.id === 'socratic' && vis.pipelineImage ? `
              <figure class="cs-subfig" data-preview="socratic-pipeline">
                <img src="${vis.pipelineImage}" alt="socratic Unsloth QLoRA training and evaluation pipeline" loading="lazy" />
                <figcaption>
                  <span>socratic-pipeline.png · Unsloth QLoRA fine-tuning &amp; 48-dialogue judge pipeline</span>
                  <span>Open in Preview ↗</span>
                </figcaption>
              </figure>
            ` : ''}

            <div class="cs-actions">
              ${vis.href ? `<a class="ed-underline-link cs-ext-link" href="${vis.href}" target="_blank" rel="noopener">${logoSVG('github', 14)}<span>${vis.href.includes('devpost') ? 'Devpost ↗' : 'GitHub ↗'}</span></a>` : `<span class="cs-muted">Local / private build</span>`}
              ${vis.hfHref ? `<a class="ed-underline-link cs-ext-link" href="${vis.hfHref}" target="_blank" rel="noopener">${logoSVG('huggingface', 14)}<span>Hugging Face Model Card ↗</span></a>` : ''}
              ${pvId ? `<button type="button" class="ed-underline-link" data-preview="${escHtml(pvId)}">Open in Preview</button>` : ''}
              <button type="button" class="ed-underline-link" data-finder-reveal="${escHtml(proj.id)}">Show in Finder</button>
              ${proj.id === 'forwardpass' ? `<button type="button" class="ed-underline-link" data-action="open-ghostty">Inspect Seppia in Ghostty</button>` : ''}
              ${proj.id === 'acacia' || proj.id === 'celeste' ? `<button type="button" class="ed-underline-link" data-action="open-games">Open in Games &amp; Me</button>` : ''}
            </div>
          </div>

          <nav class="cs-pager" aria-label="Project navigation">
            <button type="button" class="cs-pager-btn" data-sf-go="project:${escHtml(prevProj.id)}">
              <span>← Previous</span>
              <strong>${escHtml(prevProj.title)}</strong>
            </button>
            <button type="button" class="cs-pager-btn right" data-sf-go="project:${escHtml(nextProj.id)}">
              <span>Next →</span>
              <strong>${escHtml(nextProj.title)}</strong>
            </button>
          </nav>
        </div>
      </article>
    `;
  }

  // 4. WORK GALLERY — jakemaly.me/work (Asymmetric Flagship Gallery + Muted Archive)
  if (route === 'work') {
    const flagshipKinds = ['all', ...Array.from(new Set(flagshipProjects.map(p => p.kind)))];
    const shownFlagship = workFilter === 'all' ? flagshipProjects : flagshipProjects.filter(p => p.kind === workFilter);

    return `
      <article class="sf-ed sf-work-page" data-sf-surface="${escHtml(safariTheme)}">
        <div class="ed-column ed-column-wide">
          ${renderEditorialNav('work', safariTheme)}
          <header class="ed-subhead">
            <h1>Flagship AI &amp; Systems</h1>
            <p>Five high-conviction builds across local RTX 3090 inference, LoRA alignment, LightRAG graphs, Minecraft RL, and Rust computer-use agents.</p>
          </header>

          <div class="ed-filter-line" role="tablist" aria-label="Filter flagship builds">
            ${flagshipKinds.map(k => `
              <button type="button" class="ed-filter-item ${workFilter === k ? 'active' : ''}" data-work-filter="${escHtml(k)}">${escHtml(k)}</button>
            `).join('')}
          </div>

          <div class="work-asym-grid">
            ${shownFlagship.map((p, idx) => {
              const spanClass = idx === 0 ? 'wide' : idx === 1 ? 'tall' : '';
              const vis = getProjectVisual(p);
              return `
                <button type="button" class="work-gallery-tile ${spanClass}" data-sf-go="project:${escHtml(p.id)}">
                  <div class="wgt-visual ${vis.image ? 'has-img' : 'has-plate'}">
                    ${vis.image
                      ? `<img src="${vis.image}" alt="${escHtml(p.title)}" loading="lazy" />`
                      : renderProjectArtPlate(p, true)}
                    ${vis.video ? `<span class="wgt-video-tag">▶ Demo Video</span>` : ''}
                  </div>
                  <div class="wgt-body">
                    <div class="wgt-top">
                      <strong>${escHtml(p.title)}</strong>
                      <span>${escHtml(PROJECT_METRIC_BADGES[p.id] || p.kind)}</span>
                    </div>
                    <p>${escHtml(vis.rich ? vis.rich.summary : p.text)}</p>
                    <div class="wgt-tags">${vis.tags.map(t => escHtml(t)).join(' · ')}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <section class="work-archive-sec">
            <div class="ed-sec-head">
              <h2>Archive / Earlier Builds</h2>
              <span class="ed-muted-note">Hackathons, hardware &amp; game ports</span>
            </div>
            <div class="work-archive-list">
              ${archiveProjects.map(p => `
                <button type="button" class="wa-row" data-sf-go="project:${escHtml(p.id)}">
                  <strong>${escHtml(p.title)}</strong>
                  <span class="wa-desc">${escHtml(p.text)}</span>
                  <span class="wa-kind">${escHtml(p.kind)}</span>
                </button>
              `).join('')}
            </div>
          </section>
        </div>
      </article>
    `;
  }

  // 5. AI STACK MATRIX + TAILSCALE MESH & BENCHMARKS — jakemaly.me/stack
  if (route === 'stack') {
    const isMeshOnly = stackFilter === 'mesh';
    const shownStack = isMeshOnly ? [] : getFilteredStack(stackFilter);
    return `
      <article class="sf-ed sf-stack-page" data-sf-surface="${escHtml(safariTheme)}">
        <div class="ed-column ed-column-wide">
          ${renderEditorialNav('stack', safariTheme)}
          <header class="ed-subhead sf-stack-head">
            <div>
              <div class="sf-eyebrow">${escHtml(STACK_SUMMARY.headline)}</div>
              <h1>AI-Native Dev Stack</h1>
              <p>${escHtml(STACK_SUMMARY.philosophy)}</p>
            </div>
            <button type="button" class="ed-pill-btn" data-action="open-stack">Open Native Inspector App ↗</button>
          </header>

          <div class="ed-filter-line" role="tablist" aria-label="Filter stack categories">
            ${STACK_FILTERS.map(f => {
              const cnt = getFilteredStack(f.id).length;
              return `
                <button type="button" class="ed-filter-item ${stackFilter === f.id ? 'active' : ''}" data-sf-stack-filter="${escHtml(f.id)}">
                  ${escHtml(f.label)} (${cnt})
                </button>
              `;
            }).join('')}
            <button type="button" class="ed-filter-item ${isMeshOnly ? 'active' : ''}" data-sf-stack-filter="mesh">
              Mesh &amp; Benchmarks
            </button>
          </div>

          ${!isMeshOnly ? `
            <div class="sf-stack-matrix">
              ${shownStack.map(t => `
                <div class="sf-stack-card">
                  <div class="ssc-top">
                    <span class="ssc-badge" style="--st-acc:${t.accent}">${logoSVG(t.logoId || t.id, 17)}</span>
                    <div class="ssc-titles">
                      <strong>${escHtml(t.name)}</strong>
                      <span>${escHtml(t.category)}</span>
                    </div>
                    <span class="ssc-plan">${escHtml(t.plan)}</span>
                  </div>
                  <p class="ssc-role">${escHtml(t.role)}</p>
                  <div class="ssc-foot">
                    <span class="ssc-edge">${escHtml(t.superpower)}</span>
                    <button type="button" class="ed-inline-link" data-open-stack-tool="${escHtml(t.id)}">Inspect →</button>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${isMeshOnly || stackFilter === 'all' ? `
            <div class="sf-mesh-sec">
              ${renderMeshAndBenchmarks({ surface: 'safari' })}
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }

  // 6. EXPERIENCE — jakemaly.me/experience (Flagship 3 AI Roles + Expandable Highlights + Condensed Earlier SWE)
  if (route === 'experience') {
    return `
      <article class="sf-ed sf-exp-page" data-sf-surface="${escHtml(safariTheme)}">
        <div class="ed-column">
          ${renderEditorialNav('experience', safariTheme)}
          <header class="ed-subhead">
            <h1>Experience</h1>
            <p>Leading AI systems research &amp; production LLM pipelines at the University of Toronto and in industry.</p>
            <div class="ed-links" style="margin-top:14px">
              <button type="button" class="ed-underline-link" data-preview="resume">Open Resume.pdf in Preview</button>
              <span aria-hidden="true">·</span>
              <a class="ed-underline-link" href="${ME.links.resume}" target="_blank" rel="noopener">Official Résumé ↗</a>
              <span aria-hidden="true">·</span>
              <button type="button" class="ed-underline-link" data-action="plain-mode">Printable View</button>
            </div>
          </header>

          <div class="exp-timeline">
            ${flagshipWork.map(w => {
              const hi = WORK_HIGHLIGHTS[w.id];
              const isOpen = !!expandedWork[w.id];
              return `
                <article class="exp-tl-item ${isOpen ? 'expanded' : ''}">
                  <div class="exp-tl-rail">
                    <span class="exp-tl-dot" aria-hidden="true"></span>
                    <span class="exp-tl-line" aria-hidden="true"></span>
                  </div>
                  <div class="exp-tl-card">
                    <div class="exp-tl-meta">
                      <span class="el-when">${escHtml(w.when)}</span>
                      ${hi ? `<span class="exp-metric-pill">${escHtml(hi.metric)}</span>` : ''}
                    </div>
                    <div class="el-role"><strong>${escHtml(w.role)}</strong> <span>— ${escHtml(w.org)}</span></div>
                    <p class="el-text">${escHtml(w.text)}</p>
                    ${hi ? `
                      <div class="exp-tl-foot">
                        <span class="exp-stack-lbl">${escHtml(hi.label)}</span>
                        <button type="button" class="ed-inline-link" data-exp-toggle="${escHtml(w.id)}">
                          ${isOpen ? 'Hide technical highlights −' : 'Technical highlights +'}
                        </button>
                      </div>
                      ${isOpen ? `
                        <ul class="exp-bullets">
                          ${hi.bullets.map(b => `<li>${escHtml(b)}</li>`).join('')}
                        </ul>
                      ` : ''}
                    ` : ''}
                  </div>
                </article>
              `;
            }).join('')}
          </div>

          <section class="work-archive-sec">
            <div class="ed-sec-head">
              <h2>Earlier SWE</h2>
              <span class="ed-muted-note">Full-stack &amp; auth foundations (2026)</span>
            </div>
            <div class="work-archive-list">
              ${earlierWork.map(w => `
                <div class="wa-row static">
                  <strong>${escHtml(w.org)}</strong>
                  <span class="wa-desc">${escHtml(w.text)}</span>
                  <span class="wa-kind">${escHtml(w.when)}</span>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      </article>
    `;
  }

  // 7. GITHUB — github.com/jakemaly
  if (route === 'github') {
    const publicRepos = PROJECTS.filter(p => p.href && p.href.includes('github.com'));
    return `
      <article class="sf-ed sf-github-page" data-sf-surface="${escHtml(safariTheme)}">
        <div class="ed-column ed-column-wide">
          ${renderEditorialNav('github', safariTheme)}

          <div class="gh-ed-layout">
            <aside class="gh-ed-rail">
              <div class="gh-ed-monogram" aria-hidden="true">JM</div>
              <h1>${escHtml(ME.name)}</h1>
              <div class="gh-ed-handle">@jakemaly</div>
              <p>${escHtml(ME.line)}</p>
              <p class="gh-ed-muted">${escHtml(ME.now)}</p>
              <div class="gh-ed-meta">
                <div>University of Toronto</div>
                <a href="${ME.links.email}">${escHtml(ME.links.emailText)}</a>
                <a href="${ME.links.github}" target="_blank" rel="noopener">github.com/jakemaly ↗</a>
              </div>
            </aside>

            <div class="gh-ed-main">
              <div class="gh-ed-stats">
                <div><strong>${GH_STATS.total.toLocaleString()}</strong><span>contributions</span></div>
                <div><strong>${GH_STATS.longestStreak}d</strong><span>longest streak</span></div>
                <div><strong>${GH_STATS.peak}</strong><span>peak (${GH_STATS.peakDate})</span></div>
                <div><strong>${GH_STATS.activeDays}</strong><span>active days</span></div>
              </div>

              <div class="gh-ed-graph">
                <div class="gh-ed-graph-head">
                  <span>${GH_STATS.start} → ${GH_STATS.endDate}</span>
                  <span class="gh-legend">Less <span class="gh-cell lv-0"></span><span class="gh-cell lv-1"></span><span class="gh-cell lv-2"></span><span class="gh-cell lv-3"></span><span class="gh-cell lv-4"></span> More</span>
                </div>
                ${renderGhHeatmap(false)}
              </div>

              <div class="ed-sec-head gh-repo-head">
                <h2>Pinned Flagship Repositories</h2>
                <a class="ed-inline-link" href="${ME.links.github}" target="_blank" rel="noopener">Open on GitHub ↗</a>
              </div>

              <ul class="ed-work-list">
                ${publicRepos.map(p => `
                  <li>
                    <button type="button" class="ed-work-row gh-repo-row" data-sf-go="project:${escHtml(p.id)}">
                      <span class="ew-title">jakemaly/${escHtml(p.title)}</span>
                      <span class="ew-desc">${escHtml(p.text)}</span>
                      <span class="ew-kind">${escHtml(p.tags.join(' · '))}</span>
                      <span class="ew-arrow" aria-hidden="true">→</span>
                    </button>
                  </li>
                `).join('')}
              </ul>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  // 8. GAMES & ME SCRAPBOOK — jakemaly.me/me (aliased from /about)
  if (route === 'me' || route === 'about') {
    return `
      <article class="sf-ed sf-about-page" data-sf-surface="${escHtml(safariTheme)}">
        <div class="ed-column ed-column-wide">
          ${renderEditorialNav('me', safariTheme)}

          <header class="ed-subhead sf-stack-head">
            <div>
              <h1>Music, Games &amp; Me</h1>
              <p>What hooked me on computers, the records on rotation, the 8 games &amp; stories I love, and my daily study shelf.</p>
            </div>
            <button type="button" class="ed-pill-btn" data-action="open-games">Open Games &amp; Me.app ↗</button>
          </header>

          <section class="ed-sec">
            <div class="ed-sec-head">
              <h2>Music on Rotation</h2>
              <span class="ed-muted-note">${escHtml(INTERESTS.music.tagline)}</span>
            </div>
            ${renderMusicRotation(nowSpinning, { surface: 'safari' })}
          </section>

          <section class="ed-sec">
            <div class="ed-sec-head">
              <h2>Games (${INTERESTS.games.length})</h2>
              <button type="button" class="ed-inline-link" data-action="open-games">Open 8×8 Voxel Canvas →</button>
            </div>
            <div class="me-games-row">
              <button type="button" class="me-game-card" data-sf-go="project:acacia">
                <div class="mgc-badge grass">1.8 MINECRAFT · ACACIA</div>
                <h3>“${escHtml(ME.origin)}”</h3>
                <p>Now building <strong>Acacia</strong> — Hardcore Mode RL agents with Pi fork + Mineflayer MCP inside Docker Sandboxes.</p>
              </button>
              <button type="button" class="me-game-card" data-sf-go="project:celeste">
                <div class="mgc-badge celeste">TYPESCRIPT PORT</div>
                <h3>Celeste Classic</h3>
                <p>Ported Celeste Classic to TypeScript—recreating crisp 8-way dashes, wall-jumps, and pixel platformer feel from scratch.</p>
              </button>
            </div>
            <div class="games-shelf-grid me-games-shelf">
              ${INTERESTS.games.map(g => `
                <div class="game-pill-card surface-safari">
                  <div class="gpc-top">
                    <strong>${escHtml(g.title)}</strong>
                    <span>${escHtml(g.kind)}</span>
                  </div>
                  <p>${escHtml(g.note)}</p>
                </div>
              `).join('')}
            </div>
          </section>

          <section class="ed-sec">
            <div class="ed-sec-head"><h2>Media &amp; Stories</h2></div>
            <div class="me-story-grid me-story-grid-4">
              ${FAVOURITE_STORIES.map((s, idx) => `
                <div class="me-story-card" style="--sc-bg:${s.accent}; --sc-ink:${s.ink}">
                  <div class="msc-top"><span>0${idx + 1}</span><span>${escHtml(s.tag)}</span></div>
                  <h3>${escHtml(s.title)}</h3>
                  <p>${escHtml(s.note)}</p>
                </div>
              `).join('')}
            </div>
          </section>

          <section class="ed-sec">
            <div class="ed-sec-head">
              <h2>Learning &amp; Sites</h2>
              <span class="ed-muted-note">Study tools, open weights &amp; U of T AI Tutor</span>
            </div>
            ${renderLearningSitesShelf({ surface: 'safari' })}
          </section>

          <section class="ed-sec">
            <div class="ed-sec-head"><h2>Kitchen &amp; Sunlight</h2></div>
            <div class="ab-photos">
              <figure class="ab-photo" data-preview="dessert">
                <img src="${mediaUrl('media/dessert.jpg')}" alt="Tiramisu" loading="lazy" />
                <figcaption>${escHtml(ME.life[0])} · open in Preview</figcaption>
              </figure>
              <figure class="ab-photo" data-preview="garden">
                <img src="${mediaUrl('media/garden.jpg')}" alt="Garden sunlight" loading="lazy" />
                <figcaption>${escHtml(ME.life[1])} · open in Preview</figcaption>
              </figure>
            </div>
          </section>
        </div>
      </article>
    `;
  }

  // 9. SEARCH RESULTS — search:<query>
  const query = route.startsWith('search:') ? route.slice(7) : '';
  const qLow = query.toLowerCase();
  const projHits = PROJECTS.filter(p => `${p.title} ${p.kind} ${p.text} ${p.tags.join(' ')}`.toLowerCase().includes(qLow));
  const stackHits = AI_STACK.filter(t => `${t.name} ${t.category} ${t.plan} ${t.role}`.toLowerCase().includes(qLow));
  const workHits = WORK.filter(w => `${w.role} ${w.org} ${w.when} ${w.text}`.toLowerCase().includes(qLow));
  const aboutMatch = `${ME.origin} ${ME.life.join(' ')} ${ME.likes.join(' ')} ${ME.line} ${ME.now}`.toLowerCase().includes(qLow);

  return `
    <article class="sf-ed sf-search-page" data-sf-surface="${escHtml(safariTheme)}">
      <div class="ed-column">
        ${renderEditorialNav('', safariTheme)}
        <header class="ed-subhead">
          <h1>Search: “${escHtml(query)}”</h1>
          <p>${projHits.length + stackHits.length + workHits.length + (aboutMatch ? 1 : 0)} matches across jakemaly.me</p>
        </header>

        ${stackHits.length ? `
          <div class="ed-sec-head"><h2>AI-Native Stack</h2></div>
          <ul class="ed-work-list">
            ${stackHits.map(t => `
              <li>
                <button type="button" class="ed-work-row" data-open-stack-tool="${escHtml(t.id)}">
                  <span class="ew-idx">${escHtml(t.badge)}</span>
                  <span class="ew-title">${escHtml(t.name)}</span>
                  <span class="ew-desc">${escHtml(t.shortRole)}</span>
                  <span class="ew-kind">${escHtml(t.plan)}</span>
                  <span class="ew-arrow" aria-hidden="true">→</span>
                </button>
              </li>
            `).join('')}
          </ul>
        ` : ''}

        ${projHits.length ? `
          <div class="ed-sec-head" style="margin-top:24px"><h2>Projects</h2></div>
          <ul class="ed-work-list">
            ${projHits.map(p => `
              <li>
                <button type="button" class="ed-work-row" data-sf-go="project:${escHtml(p.id)}">
                  <span class="ew-idx">→</span>
                  <span class="ew-title">${escHtml(p.title)}</span>
                  <span class="ew-desc">${escHtml(p.text)}</span>
                  <span class="ew-kind">${escHtml(p.kind)}</span>
                  <span class="ew-arrow" aria-hidden="true">→</span>
                </button>
              </li>
            `).join('')}
          </ul>
        ` : ''}

        ${workHits.length ? `
          <div class="ed-sec-head" style="margin-top:24px"><h2>Experience</h2></div>
          <div class="ed-ledger">
            ${workHits.map(w => `
              <div class="ed-ledger-row">
                <div class="el-when">${escHtml(w.when)}</div>
                <div class="el-main">
                  <div class="el-role"><strong>${escHtml(w.role)}</strong> <span>— ${escHtml(w.org)}</span></div>
                  <p class="el-text">${escHtml(w.text)}</p>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${aboutMatch ? `
          <div class="ed-sec-head" style="margin-top:24px"><h2>Games &amp; Me</h2></div>
          <p class="el-text">${escHtml(ME.origin)} ${escHtml(ME.life.join(' '))}</p>
          <button type="button" class="ed-underline-link" data-sf-go="me">Open jakemaly.me/me →</button>
        ` : ''}

        ${!projHits.length && !stackHits.length && !workHits.length && !aboutMatch ? `
          <p class="el-text">No direct matches for “${escHtml(query)}”. Try typing <code>forwardpass</code>, <code>ghostty</code>, <code>seppia</code>, <code>socratic</code>, <code>cua</code>, or <code>minecraft</code> in the address bar.</p>
          <button type="button" class="ed-underline-link" data-sf-go="home">← Return to jakemaly.me</button>
        ` : ''}
      </div>
    </article>
  `;
}

// Helper for floating hover preview HTML on home work list
export function renderHoverPreviewCard(projId) {
  const p = PROJECTS.find(x => x.id === projId);
  if (!p) return '';
  const vis = getProjectVisual(p);
  if (vis.image) {
    return `
      <div class="hp-media">
        <img src="${vis.image}" alt="${escHtml(p.title)}" />
      </div>
      <div class="hp-cap"><span>${escHtml(p.title)}</span><span>${escHtml(p.kind)}</span></div>
    `;
  }
  return `
    <div class="hp-plate">${renderProjectArtPlate(p, true)}</div>
    <div class="hp-cap"><span>${escHtml(p.title)}</span><span>${escHtml(p.kind)}</span></div>
  `;
}
