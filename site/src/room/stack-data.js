// The whole tech stack, in one editable place. It feeds the stack panel, the MacBook Air (Finder + dock)
// and the corner menu. Every entry is backed by something already on the site:
// a project, a job, or the tool lists in profile-data.js / mac2015/stack.js.
// To add a tool: add an item to a section. `logo` is a key in logos.js; otherwise give `mono`
// (a 1–3 character monogram with its colours).

import { LOGOS } from './logos.js?v=14';
import { AI_STACK } from '../mac2015/stack.js?v=14';

const ai = (id) => AI_STACK.find((t) => t.id === id) || {};

export const STACK_SECTIONS = [
  {
    id: 'agents',
    label: 'Agents',
    title: 'Agents & harnesses',
    blurb: 'How the work actually gets done: parallel agents in worktrees, a GPU terminal, and voice for specs.',
    items: [
      { id: 't3code', name: 'T3 Code', logo: 't3code', ai: 't3code', note: ai('t3code').shortRole, projects: ai('t3code').pairedProjects },
      { id: 'ghostty', name: 'Ghostty', logo: 'ghostty', ai: 'ghostty', note: ai('ghostty').shortRole, projects: ai('ghostty').pairedProjects, href: 'https://ghostty.org' },
      { id: 'codync', name: 'Codync', logo: 'codync', ai: 'codync', note: ai('codync').shortRole, projects: ai('codync').pairedProjects },
      { id: 'pi', name: 'Pi', logo: 'pi', ai: 'pi', note: ai('pi').shortRole, projects: ai('pi').pairedProjects },
      { id: 'kiro', name: 'Kiro', logo: 'kiro', ai: 'kiro', note: ai('kiro').shortRole, projects: ai('kiro').pairedProjects, href: 'https://kiro.dev' },
      { id: 'antigravity', name: 'Antigravity', logo: 'antigravity', ai: 'antigravity', note: ai('antigravity').shortRole, projects: ai('antigravity').pairedProjects },
      { id: 'fluidvoice', name: 'FluidVoice', logo: 'fluidvoice', ai: 'fluidvoice', note: ai('fluidvoice').shortRole, projects: ai('fluidvoice').pairedProjects },
    ],
  },
  {
    id: 'models',
    label: 'Models',
    title: 'Models',
    blurb: 'Frontier models for design and deep reasoning; open weights I run, fine-tune and measure myself.',
    items: [
      { id: 'claude', name: 'Claude', logo: 'claude', ai: 'claude', note: ai('claude').shortRole, projects: ai('claude').pairedProjects, href: 'https://claude.ai' },
      { id: 'chatgpt', name: 'ChatGPT', logo: 'openai', ai: 'chatgpt', note: ai('chatgpt').shortRole, projects: ai('chatgpt').pairedProjects, href: 'https://chatgpt.com' },
      { id: 'grok', name: 'Grok Build', logo: 'grok', ai: 'grokbuild', note: ai('grokbuild').shortRole, projects: ai('grokbuild').pairedProjects },
      { id: 'qwen', name: 'Qwen', logo: 'qwen', ai: 'seppia', note: 'Qwen4 through Seppia, and Qwen3.8-27B (MTP, Q4_K_M) on forwardpass: all local, on the 3090.', projects: ['forwardpass', 'acacia'] },
      { id: 'gemma', name: 'Gemma 4 31B', logo: 'gemma', dark: true, note: 'Fine-tuned with QLoRA into a Socratic coding tutor. Solution leakage went from 8.33% to 0%.', projects: ['socratic'], href: 'https://huggingface.co/jakemaly/Gemma4-31B-Socratic-LoRA' },
    ],
  },
  {
    id: 'ml',
    label: 'ML',
    title: 'ML & inference',
    blurb: 'Training, serving and evaluating models, from a LoRA on Modal to llama.cpp in my bedroom.',
    items: [
      { id: 'huggingface', name: 'Hugging Face', logo: 'huggingface', note: 'Where the LoRA adapters and open weights get published.', projects: ['socratic'], href: 'https://huggingface.co/jakemaly' },
      { id: 'unsloth', name: 'Unsloth', logo: 'unsloth', note: 'Fast 4-bit QLoRA fine-tuning (Socratic Gemma 4 31B).', projects: ['socratic'], href: 'https://unsloth.ai' },
      { id: 'vllm', name: 'vLLM', logo: 'vllm', note: 'LoRA + vLLM training and inference workstream on the AI Tutor project.', work: ['tutor'] },
      { id: 'seppia', name: 'Seppia', logo: 'seppia', note: 'Serves Qwen4 on the 3090: a bare-metal C++20/CUDA inference engine, with the card unlocked to full tensor speed by gpu-unlock.', projects: ['forwardpass'], href: 'https://github.com/sfumato-ai/seppia' },
      { id: 'llamacpp', name: 'llama.cpp', logo: 'llamacpp', note: 'Serves Qwen3.8-27B with speculative MTP decoding on the RTX 3090.', projects: ['forwardpass'] },
      { id: 'langgraph', name: 'LangGraph', logo: 'langgraph', note: 'The state engine behind the adaptive AI tutor.', work: ['tutor'] },
      { id: 'langfuse', name: 'Langfuse', logo: 'langfuse', note: 'Tracing and evaluation for the AI Tutor project.', work: ['tutor'] },
      { id: 'modal', name: 'Modal', logo: 'modal', note: 'On-demand cloud GPUs for training and eval runs.', href: 'https://modal.com' },
      { id: 'lightrag', name: 'LightRAG', logo: 'lightrag', note: 'The knowledge graph under Mementos, visualized live.', projects: ['mementos'] },
      { id: 'nvidia', name: 'RTX 3090', logo: 'nvidia', note: '24 GB of VRAM in the tower next to the desk. Local inference, agents, evals.', projects: ['forwardpass'] },
    ],
  },
  {
    id: 'code',
    label: 'Code',
    title: 'Languages & frameworks',
    blurb: 'What I ship product code in, at internships and on my own.',
    items: [
      { id: 'python', name: 'Python', logo: 'python', note: 'FastAPI services, evals, fine-tuning and agent pipelines.', work: ['edututor', 'bluemarble', 'appliedoptimal'] },
      { id: 'typescript', name: 'TypeScript', logo: 'typescript', note: 'Front ends, this site, and a Celeste Classic port.', projects: ['celeste'] },
      { id: 'rust', name: 'Rust', logo: 'rust', note: 'Very fast computer-use agents.', projects: ['cua'] },
      { id: 'react', name: 'React', logo: 'react', note: 'Quiz authoring at EduTutor; sharing and cloning at Blue Marble.', work: ['edututor', 'bluemarble'] },
      { id: 'fastapi', name: 'FastAPI', logo: 'fastapi', note: 'Backends at EduTutor, Blue Marble and Applied Optimal.', work: ['edututor', 'bluemarble', 'appliedoptimal'] },
      { id: 'flutter', name: 'Flutter', logo: 'flutter', note: 'Role-based access control with Dio interceptors in a multi-tenant app.', work: ['appliedoptimal'] },
      { id: 'postgresql', name: 'PostgreSQL', logo: 'postgresql', note: 'With SQLAlchemy for quiz publishing, grading and export.', work: ['edututor'] },
      { id: 'sqlalchemy', name: 'SQLAlchemy', logo: 'sqlalchemy', note: 'The ORM under the EduTutor backend.', work: ['edututor'] },
      { id: 'supabase', name: 'Supabase', logo: 'supabase', note: 'JWT auth for the multi-tenant Applied Optimal app.', work: ['appliedoptimal'] },
      { id: 'threejs', name: 'Three.js', logo: 'threejs', note: 'This room. Everything you are clicking on.' },
      { id: 'astro', name: 'Astro', logo: 'astro', note: 'The production build of this portfolio.' },
    ],
  },
  {
    id: 'infra',
    label: 'Infra',
    title: 'Infra & daily drivers',
    blurb: 'The machines, the mesh between them, and the tools I learn with.',
    items: [
      { id: 'tailscale', name: 'Tailscale', logo: 'tailscale', note: 'One private mesh: MacBook Air, the 3090 box, my iPhone and a Linux VM.', href: 'https://tailscale.com', open: 'mesh' },
      { id: 'linux', name: 'Linux', logo: 'linux', note: 'The always-on box: 32 GB RAM, RTX 3090, agents running 24/7.', projects: ['forwardpass'] },
      { id: 'docker', name: 'Docker', logo: 'docker', note: 'Sandboxes for Acacia and parallel builds.', projects: ['acacia'] },
      { id: 'github', name: 'GitHub', logo: 'github', note: 'Everything lives here, including 2,973 commits this year.', href: 'https://github.com/jakemaly' },
      { id: 'macos', name: 'MacBook Air', logo: 'apple', note: 'Daily driver: Ghostty, T3 Code, FluidVoice dictation.', open: 'mac' },
      { id: 'ios', name: 'iPhone', logo: 'ios', note: 'Quick SSH and agent check-ins from anywhere, over Tailscale.', open: 'mesh' },
      { id: 'azure', name: 'Cosmos DB', logo: 'azure', note: 'Azure Cosmos DB behind authenticated sharing at Blue Marble.', work: ['bluemarble'] },
      { id: 'anki', name: 'Anki', logo: 'anki', note: 'Spaced repetition for engineering, math and ML foundations.', href: 'https://apps.ankiweb.net' },
      { id: 'notebooklm', name: 'NotebookLM', logo: 'notebooklm', note: 'Paper synthesis, lecture distillation and deep reading.', href: 'https://notebooklm.google.com' },
      { id: 'touchdesigner', name: 'TouchDesigner', logo: 'touchdesigner', note: 'Live visuals for the Mementos knowledge graph.', projects: ['mementos'] },
    ],
  },
];

export const STACK_ITEMS = STACK_SECTIONS.flatMap((s) => s.items.map((it) => ({ ...it, section: s.id })));
export const STACK_COUNT = STACK_ITEMS.length;
export const findItem = (id) => STACK_ITEMS.find((t) => t.id === id) || null;
export const findSection = (id) => STACK_SECTIONS.find((s) => s.id === id) || null;
export const aiDetails = (item) => (item && item.ai ? AI_STACK.find((t) => t.id === item.ai) || null : null);

const escAttr = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// A complete standalone <svg> for a logo key (used for DOM and to rasterize into the 3D atlas)
export function logoSvgString(key, size = 24) {
  const L = LOGOS[key];
  if (!L) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${L.viewBox || '0 0 24 24'}" aria-hidden="true">${L.body}</svg>`;
}

// Is this logo too light to read on a white tile?
function lightLogo(item) {
  const c = item.logo && LOGOS[item.logo] ? LOGOS[item.logo].color : '';
  const m = /^#([0-9a-f]{6})$/i.exec(c);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return lum > 0.62;
}

export function tileColors(item) {
  if (item.mono) return { bg: item.mono.bg, fg: item.mono.fg };
  if (item.dark) return { bg: '#1d1f24', fg: '#fff' };
  return lightLogo(item) ? { bg: '#1d1f24', fg: '#fff' } : { bg: '#fbfaf7', fg: '#111' };
}

// Logo as inline HTML: a real logo on its tile, or a monogram
export function logoTile(item, size = 28, cls = 'lg') {
  const { bg, fg } = tileColors(item);
  const inner = item.logo
    ? logoSvgString(item.logo, Math.round(size * 0.62))
    : `<b style="font-size:${Math.round(size * (item.mono.text.length > 2 ? 0.3 : 0.42))}px">${escAttr(item.mono.text)}</b>`;
  return `<span class="${cls}" style="--s:${size}px;--bg:${bg};--fg:${fg}" aria-hidden="true">${inner}</span>`;
}
