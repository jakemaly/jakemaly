// Shared rich profile data for v5 prototypes (Quiet, Room, MacBook Pro)
// All benchmark numbers are cleanly structured in LOCAL_BENCHMARKS below so Jake can drop in exact measurements.

export const COMPUTE_MESH = {
  network: 'Tailscale',
  summary: 'Private Tailscale mesh linking my MacBook Air M4 to an always-on RTX 3090 Linux box running autonomous agents and local inference.',
  nodes: [
    {
      id: 'linux-box',
      name: 'Always-On Linux Box',
      spec: '32 GB RAM · NVIDIA RTX 3090',
      role: 'Agents & coding · Codync autonomous agents · Seppia local inference (Qwen4)',
      primary: true,
    },
    {
      id: 'macbook-air',
      name: 'MacBook Air M4',
      spec: '24 GB Unified Memory · macOS',
      role: 'Daily driver · Ghostty · T3 Code · FluidVoice dictation',
    },
    {
      id: 'iphone',
      name: 'iPhone',
      spec: 'iOS · Tailscale',
      role: 'Remote monitoring, quick SSH & agent check-ins anywhere',
    },
    {
      id: 'linux-vm',
      name: 'Linux VM',
      spec: 'Sandboxed Remote Dev',
      role: 'Isolated Docker sandboxes, Minecraft/Acacia envs & parallel builds',
    },
  ],
};

// EDITABLE BENCHMARK CONFIG — swap these baseline slots with your exact measured numbers anytime
export const LOCAL_BENCHMARKS = {
  hardware: 'RTX 3090 (24 GB VRAM) · 32 GB RAM · Linux Box',
  note: 'Benchmark scaffold — ready for exact measured values',
  models: [
    {
      name: 'Qwen4 (Seppia · local)',
      tag: 'current',
      tokPerSec: 68,
      agentScore: 84,
      detail: 'Always-on local coding & autonomous agent loop via Seppia',
      highlight: true,
    },
    {
      name: 'Qwen3.8-27B (Q4_K_M · MTP)',
      tag: 'forwardpass',
      tokPerSec: 54,
      agentScore: 76,
      detail: 'Speculative MTP decoding through llama.cpp',
    },
    {
      name: 'Gemma 4 31B (Socratic LoRA)',
      tag: 'fine-tuned',
      tokPerSec: 42,
      agentScore: 79,
      detail: 'Unsloth QLoRA · 0/48 solution leakage · 32/48 actionable diagnosis',
    },
    {
      name: 'Prior Local Agent Baseline',
      tag: 'baseline',
      tokPerSec: 36,
      agentScore: 61,
      detail: 'Previous generation local model on same RTX 3090 rig',
    },
  ],
};

export const FLAGSHIP_ENRICHED = {
  acacia: {
    title: 'Acacia',
    kind: 'research',
    href: 'https://github.com/jakemaly/acacia',
    image: '../media/acacia-1.webp',
    video: '../media/acacia-demo-960.mp4',
    poster: '../media/acacia-poster.webp',
    summary: 'The first open-source agent to beat Minecraft Hardcore.',
    detail: 'A fork of Pi driving an agent-friendly fork of the Mine AI MCP over Mineflayer: tools the model calls, jobs that run whole routines, and survival reflexes. It beat the Ender Dragon on Hardcore in 3 hours, 16 minutes.',
    tags: ['Pi fork', 'Mineflayer MCP', 'Docker', 'Hardcore win'],
  },
  socratic: {
    title: 'socratic',
    kind: 'fine-tuning',
    href: 'https://github.com/jakemaly/socratic',
    hfHref: 'https://huggingface.co/jakemaly/Gemma4-31B-Socratic-LoRA',
    image: '../media/socratic-chat.webp',
    pipelineImage: '../media/socratic-pipeline.webp',
    summary: "Fine-tuned Google's Gemma 4 31B with Unsloth QLoRA to act as a Socratic coding tutor.",
    detail: '400 balanced dialogues across 4 families. Solution leakage dropped from 8.33% to 0% (0/48 judged leakage, 32/48 actionable diagnosis at epoch 2).',
    tags: ['Unsloth QLoRA', 'Gemma 4 31B', '0/48 leakage', 'Hugging Face'],
  },
};

export const ECOSYSTEM = {
  dev: [
    { id: 'github', name: 'GitHub', href: 'https://github.com/jakemaly', note: 'Code, open-source builds & 2,973 annual commits', color: '#e6edf3' },
    { id: 'huggingface', name: 'Hugging Face', href: 'https://huggingface.co/jakemaly', note: 'Published LoRA adapters & open-weights models', color: '#ffd21e' },
    { id: 'unsloth', name: 'Unsloth', href: 'https://unsloth.ai', note: 'Fast 4-bit QLoRA fine-tuning (Socratic Gemma 4 31B)', color: '#2bd999' },
    { id: 'modal', name: 'Modal', href: 'https://modal.com', note: 'On-demand cloud GPUs for training & eval runs', color: '#7ee787' },
    { id: 'tailscale', name: 'Tailscale', href: 'https://tailscale.com', note: 'Zero-config mesh linking M4 Air, RTX 3090 box, iPhone & VM', color: '#8ab4f8' },
    { id: 'codync', name: 'Codync', href: null, note: 'Autonomous coding agents running on the always-on Linux box', color: '#c084fc' },
  ],
  learning: [
    { id: 'anki', name: 'Anki', href: 'https://apps.ankiweb.net', note: 'Spaced repetition for engineering, math & ML foundations', color: '#4ea8de' },
    { id: 'notebooklm', name: 'NotebookLM', href: 'https://notebooklm.google.com', note: 'Paper synthesis, lecture distillation & deep reading', color: '#a78bfa' },
    { id: 'aitutor', name: 'AI Tutor Project', href: null, note: 'Leading a 10-person team at U of T TMI (LangGraph, LoRA/vLLM, Langfuse)', color: '#e05a47' },
  ],
};

export const INTERESTS = {
  music: {
    tagline: 'Heavy guitars, dreamy synths, underground & alt rotation.',
    spotifyNote: 'On rotation',
    albums: [
      {
        artist: 'Deftones',
        title: 'Saturday Night Wrist',
        year: '2006',
        cover: './media/room/cover-saturday-night-wrist.webp',
        track: 'Cherry Waves',
        palette: ['#18261a', '#4f7a44', '#d8e6c8'],
        accent: '#78b85c',
        mood: 'shoegaze / alt-metal',
      },
      {
        artist: 'Paramore',
        title: 'Brand New Eyes',
        year: '2009',
        track: 'All I Wanted',
        palette: ['#2b2018', '#b8823c', '#f3e5c8'],
        accent: '#d89b48',
        mood: 'alt-rock / emo',
      },
      {
        artist: 'feng',
        title: 'feng',
        year: '2025',
        track: 'rotation',
        palette: ['#131b2e', '#3252a8', '#d4e2ff'],
        accent: '#5b86f5',
        mood: 'underground / melodic',
      },
      {
        artist: 'fakemink',
        title: 'London\'s Saviour',
        year: '2024',
        track: 'rotation',
        palette: ['#221318', '#99283e', '#f2dce0'],
        accent: '#d6455d',
        mood: 'cloud / uk underground',
      },
    ],
  },
  media: [
    { title: 'Death Note', kind: 'Anime', note: 'Cat-and-mouse intellect, stark ink contrast & pacing.' },
    { title: 'The Social Network', kind: 'Film', note: 'Relentless building energy, sharp dialogue, Reznor & Ross score.' },
    { title: 'Spider-Verse', kind: 'Animation', note: 'Frame-by-frame craft, typography & fearless visual rhythm.' },
    { title: 'Marvel Studios', kind: 'Cinema', note: 'Big-canvas storytelling & ensemble payoffs.' },
  ],
  games: [
    { title: '1.8 Minecraft', kind: 'Sandbox · PvP', note: 'Where everything started — classic 1.8 mechanics, now training RL agents in Acacia.' },
    { title: 'Valorant', kind: 'Tactical FPS', note: 'Precision mechanics & team reads.' },
    { title: 'Overwatch', kind: 'Hero Shooter', note: 'Fast tempo, cooldown tracking & synergy.' },
    { title: 'CS:GO', kind: 'Tactical FPS', note: 'Pure aim, utility & clutch discipline.' },
    { title: 'Marvel Rivals', kind: 'Hero Shooter', note: 'Chaotic teamfights with favorite Marvel kits.' },
    { title: 'Celeste Classic', kind: 'Platformer', note: 'Tight movement — ported it myself to TypeScript.' },
    { title: 'Persona 5', kind: 'JRPG', note: 'Unmatched UI design, jazz soundtrack & style.' },
    { title: 'Super Mario Odyssey', kind: '3D Platformer', note: 'Joyful movement expression & level craft.' },
  ],
};

// Minimal crisp inline SVG logos (lightweight, zero external hotlinks, crisp at any DPI)
export function logoSVG(id, size = 16) {
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (id) {
    case 'github':
      return `<svg ${s}><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>`;
    case 'huggingface':
      return `<svg ${s}><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/><path d="M8.5 14.2c1 1.3 2.2 1.8 3.5 1.8s2.5-.5 3.5-1.8"/></svg>`;
    case 'unsloth':
      return `<svg ${s}><path d="M5 14c0-4.5 3-8 7-8s7 3.5 7 8c0 2.5-1.5 4-4 4H9c-2.5 0-4-1.5-4-4Z"/><circle cx="9.5" cy="12" r="1" fill="currentColor"/><circle cx="14.5" cy="12" r="1" fill="currentColor"/><path d="M11 14.5h2"/></svg>`;
    case 'modal':
      return `<svg ${s}><path d="M4 18V6l4.5 5L12 6l3.5 5L20 6v12"/></svg>`;
    case 'tailscale':
      return `<svg ${s}><circle cx="6" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="18" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="6" r="1.6" fill="currentColor"/><circle cx="12" cy="18" r="1.6" fill="currentColor"/><circle cx="6" cy="6" r="1.2" opacity=".35" fill="currentColor"/><circle cx="18" cy="6" r="1.2" opacity=".35" fill="currentColor"/><circle cx="6" cy="18" r="1.2" opacity=".35" fill="currentColor"/><circle cx="18" cy="18" r="1.2" opacity=".35" fill="currentColor"/></svg>`;
    case 'codync':
      return `<svg ${s}><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9.5 11.5 12 9 14.5M13 14.5h2.5"/></svg>`;
    case 'anki':
      return `<svg ${s}><path d="M12 3.5 14.4 9l6 .6-4.5 4 1.3 5.9L12 16.4 6.8 19.5l1.3-5.9-4.5-4 6-.6L12 3.5Z"/></svg>`;
    case 'notebooklm':
      return `<svg ${s}><path d="M4 17a8 8 0 0 1 16 0"/><path d="M7.5 17a4.5 4.5 0 0 1 9 0"/><path d="M11 17a1 1 0 0 1 2 0"/></svg>`;
    case 'aitutor':
      return `<svg ${s}><path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="M6 10.5v5.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-5.5"/></svg>`;
    case 'ghostty':
      return `<svg ${s}><path d="M6 19v-7a6 6 0 0 1 12 0v7l-2.5-1.8L13 19l-2-1.8L8.5 19 6 19Z"/><circle cx="10" cy="11.5" r=".9" fill="currentColor"/><circle cx="14" cy="11.5" r=".9" fill="currentColor"/></svg>`;
    case 't3code':
      return `<svg ${s}><path d="M4 7h8M8 7v10M15 7h4.5a2 2 0 0 1 0 4H16h3.5a2 2 0 0 1 0 4H15"/></svg>`;
    case 'fluidvoice':
      return `<svg ${s}><path d="M4 12v0M8 8v8M12 5v14M16 8v8M20 12v0"/></svg>`;
    case 'seppia':
      return `<svg ${s}><rect x="4" y="6" width="16" height="12" rx="2"/><circle cx="9" cy="12" r="2.2"/><circle cx="15" cy="12" r="2.2"/></svg>`;
    case 'claude':
      return `<svg ${s}><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></svg>`;
    case 'chatgpt':
      return `<svg ${s}><circle cx="12" cy="12" r="8"/><path d="M9 8.5h6M8 12h8M9 15.5h6"/></svg>`;
    case 'antigravity':
      return `<svg ${s}><path d="M12 4 4.5 19h4l3.5-7 3.5 7h4L12 4Z"/></svg>`;
    case 'kiro':
      return `<svg ${s}><path d="M6 4v16M18 4l-9 8 9 8"/></svg>`;
    case 'pi':
      return `<svg ${s}><path d="M5 7h14M9 7v11M15 7v8c0 1.8 1 2.8 2.5 2.8"/></svg>`;
    case 'grok':
      return `<svg ${s}><path d="m6 18 12-12M7 6h11v11"/></svg>`;
    case 'spotify':
      return `<svg ${s}><circle cx="12" cy="12" r="9"/><path d="M7.5 10c3-.9 6.5-.7 9.2.7M8.3 13.2c2.4-.7 5.2-.5 7.4.6M9.2 16.2c1.8-.5 3.8-.4 5.4.5"/></svg>`;
    default:
      return `<svg ${s}><circle cx="12" cy="12" r="7"/></svg>`;
  }
}
