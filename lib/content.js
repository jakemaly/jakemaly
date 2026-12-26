// Everything the three concepts say about Jake. Facts only, from his current site and resume.
export const ME = {
  name: 'Jake Maly',
  line: 'Applied AI & ML at University of Toronto Engineering (Indy 2T9 + PEY)',
  now: 'Technical Lead, U of T Trustworthy Machine Intelligence.',
  focus: ['AI agents', 'RL', 'software engineering'],
  links: {
    resume: 'https://www.jakemaly.me/resume.html',
    github: 'https://github.com/jakemaly',
    linkedin: 'https://www.linkedin.com/in/jakemaly/',
    email: 'mailto:jake.maly@mail.utoronto.ca',
    emailText: 'jake.maly@mail.utoronto.ca',
  },
  origin: 'I played a lot of Minecraft as a kid. It got me hooked on computers and on building things.',
  likes: ['Death Note', 'Persona 5', 'Spider-Verse'],
  life: ['I really like to cook, and I love to eat. Favourite dessert of all time: tiramisu.', 'Caffeine and sunlight bring me an incredible amount of joy.'],
};

export const WORK = [
  { id: 'tutor', when: 'Sept 2026 – now', role: 'Technical Lead', org: 'U of T Trustworthy Machine Intelligence',
    text: "Leading a 10-person team on the AI Tutor Project, across three workstreams (a LangGraph state engine, LoRA + vLLM training and inference, Langfuse evaluation) to build an adaptive AI tutor that models each learner's knowledge and adjusts its support in real time." },
  { id: 'research', when: 'May – Aug 2026', role: 'Agentic AI Research Engineer', org: 'University of Toronto',
    text: 'Built a multi-agent legal judgment prediction pipeline with hybrid RAG, optimized prompts and an evaluation dashboard. Accuracy went from 41% to 60%.' },
  { id: 'edututor', when: 'May – Jul 2026', role: 'Software Engineer', org: 'EduTutor',
    text: 'Quiz authoring and delivery with React, FastAPI, SQLAlchemy and PostgreSQL: publishing, grading and document export.' },
  { id: 'bluemarble', when: 'Feb – Apr 2026', role: 'Software Engineer', org: 'Blue Marble Academy',
    text: 'React, FastAPI and Azure Cosmos DB features for authenticated sharing and cloning across six artifact types; fixed production bugs.' },
  { id: 'appliedoptimal', when: 'Jan – Mar 2026', role: 'Software Engineer', org: 'Applied Optimal',
    text: 'Role-based access control across Flutter and FastAPI with Dio interceptors and Supabase JWT auth for a multi-tenant app.' },
  { id: 'reframe', when: 'Nov 2025 – Jan 2026', role: 'Software Engineer', org: 'Reframe Marketing',
    text: 'A multi-provider LLM pipeline with vision document extraction and reporting. Analysis time went from over two hours to under three minutes.' },
];

export const PROJECTS = [
  { id: 'forwardpass', title: 'forwardpass', kind: 'inference', text: 'A local AI server in my bedroom. Serving Qwen3.8-27B (MTP, Q4_K_M) on an RTX 3090 through llama.cpp.', tags: ['llama.cpp', 'quantization', 'local'], href: 'https://github.com/jakemaly/forwardpass', media: 'media/gpu.jpg' },
  { id: 'socratic', title: 'socratic', kind: 'fine-tuning', text: "Fine-tuned Google's Gemma 4 31B with LoRA to act as a Socratic coding tutor. Solution leakage went from 8.33% to 0%.", tags: ['LoRA', 'alignment', 'evals'], href: 'https://github.com/jakemaly/socratic' },
  { id: 'mementos', title: 'mementos', kind: 'agents', text: 'Agentic deep research and a knowledge base, with LightRAG visualized live in TouchDesigner.', tags: ['RAG', 'graphs', 'TouchDesigner'], href: 'https://github.com/jakemaly/mementos', media: 'media/mementos-poster.jpg', video: 'media/mementos-screen-recording.mp4' },
  { id: 'acacia', title: 'acacia', kind: 'research', text: 'The first open-source agent to beat Minecraft Hardcore.', tags: ['agents', 'harness'], href: 'https://github.com/jakemaly/acacia' },
  { id: 'cua', title: 'cua', kind: 'agents', text: 'Very fast computer-use agents, written in Rust.', tags: ['Rust', 'agents'] },
  { id: 'medivue', title: 'medivue', kind: 'hackathon', text: 'AI triage that catches deteriorating symptoms: voice-based patient intake, computer-vision monitoring and hospital-side observability.', tags: ['voice AI', 'CV', 'health'], href: 'https://devpost.com/software/medivue', media: 'media/medivuelogo.png' },
  { id: 'ringsync', title: 'ringsync', kind: 'hardware', text: 'A wearable multi-site vitals monitor concept. R&D and project management for a 6-person team over 13 weeks; presented at APS112 Demo Day.', tags: ['design', 'health'], media: 'media/rings.png' },
  { id: 'celeste', title: 'celeste', kind: 'games', text: 'Celeste Classic, ported to TypeScript.', tags: ['TypeScript', 'games'] },
  { id: 'o12prep', title: 'o12prep', kind: 'startup', text: 'An AI interview-prep platform for university applicants.', tags: ['full-stack', 'startup'] },
];

// GitHub contributions, one count per day from GH_START (real data, pulled 2026-12-11)
export { GH_START, GH } from './gh.js';
