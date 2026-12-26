// Jake Maly — AI-Native Developer Stack Data, Tailscale Compute Mesh, Benchmarks & Inspector App
// Clean, easily-editable data structure covering every tool, plan/tier, role, and paired project.

import { PROJECTS } from '../../lib/content.js';
import { COMPUTE_MESH, LOCAL_BENCHMARKS, ECOSYSTEM, logoSVG } from '../profile-data.js?v=14';
import { escHtml } from './apps.js';

export const STACK_SUMMARY = {
  count: 11,
  headline: '11 Tools · Local + Frontier + Voice + Tailscale Mesh',
  philosophy: 'How I work as an AI-native engineer: orchestrating parallel agent harnesses, an always-on RTX 3090 Linux box over Tailscale, and voice-driven specs to build and verify systems at 5–10× speed.',
};

export const STACK_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Agent Harnesses', label: 'Agent Harnesses' },
  { id: 'Frontier Models', label: 'Frontier Models' },
  { id: 'Local & Voice', label: 'Local & Voice' },
];

export const AI_STACK = [
  {
    id: 'ghostty',
    logoId: 'ghostty',
    name: 'Ghostty',
    badge: 'GH',
    accent: '#5b6cf9',
    category: 'Local & Voice',
    filterGroup: 'Local & Voice',
    plan: 'Open Source (Native GPU)',
    superpower: 'Zero-latency native Metal cockpit',
    shortRole: 'GPU-accelerated native macOS terminal for parallel agents & SSH.',
    role: 'GPU-accelerated native macOS terminal; daily cockpit for parallel agents, SSH over Tailscale into the RTX 3090 Linux box, and fast builds.',
    impact: 'Eliminates terminal friction when running multiple agent panes, live llama.cpp logs, and Rust/TypeScript builds simultaneously.',
    pairedProjects: ['forwardpass', 'cua', 'acacia'],
    launchApp: 'ghostty',
  },
  {
    id: 't3code',
    logoId: 't3code',
    name: 'T3 Code',
    badge: 'T3',
    accent: '#2563eb',
    category: 'Agent Harnesses',
    filterGroup: 'Agent Harnesses',
    plan: 'Active Daily Orchestrator',
    superpower: 'Parallel multi-provider git worktrees',
    shortRole: 'Multi-provider agent orchestration across isolated git worktrees.',
    role: 'Multi-provider agent orchestration across isolated git worktrees—delegating parallel implementations, audits, and reviews.',
    impact: 'Turns solo engineering into a coordinated parallel workflow: feature branches, refactors, and test runs execute concurrently without colliding.',
    pairedProjects: ['mementos', 'socratic', 'cua'],
  },
  {
    id: 'fluidvoice',
    logoId: 'fluidvoice',
    name: 'FluidVoice',
    badge: 'FV',
    accent: '#0f9d7a',
    category: 'Local & Voice',
    filterGroup: 'Local & Voice',
    plan: 'Local Voice Dictation',
    superpower: 'Voice-to-spec at the speed of thought',
    shortRole: 'Low-latency voice-to-prompt & voice-to-code dictation.',
    role: 'Low-latency voice-to-prompt & voice-to-code on my MacBook Air M4—shipping architecture specs and prompts at the speed of thought.',
    impact: 'Removes typing bottlenecks so detailed architecture constraints, edge cases, and review notes reach agents in seconds.',
    pairedProjects: ['mementos', 'socratic', 'forwardpass'],
  },
  {
    id: 'seppia',
    logoId: 'seppia',
    name: 'Seppia · Qwen4',
    badge: 'SQ',
    accent: '#d97706',
    category: 'Local Inference',
    filterGroup: 'Local & Voice',
    plan: 'Self-Hosted (RTX 3090)',
    superpower: 'Zero-cost private always-on inference',
    shortRole: 'Always-on RTX 3090 Linux box serving Qwen4 & Qwen3.8-27B locally.',
    role: 'Always-on local inference server (32 GB RAM · NVIDIA RTX 3090) over Tailscale serving Qwen4 and Qwen3.8-27B with zero API cost, full privacy, and instant local iteration.',
    impact: 'Makes aggressive eval loops, fine-tuning comparisons, and high-volume agent experiments completely free and always on.',
    pairedProjects: ['forwardpass', 'socratic', 'acacia'],
    launchApp: 'ghostty',
  },
  {
    id: 'codync',
    logoId: 'codync',
    name: 'Codync',
    badge: 'CD',
    accent: '#9333ea',
    category: 'Agent Harnesses',
    filterGroup: 'Agent Harnesses',
    plan: 'Always-On Linux Box',
    superpower: '24/7 autonomous coding on RTX 3090',
    shortRole: 'Autonomous coding agents running on the always-on Linux box.',
    role: 'Autonomous coding agents running on my always-on 32 GB RTX 3090 Linux box over Tailscale, paired with Seppia / Qwen4 local inference and remote check-ins from MacBook Air or iPhone.',
    impact: 'Offloads long-running refactors, eval sweeps, and multi-branch agent loops onto dedicated always-on hardware.',
    pairedProjects: ['forwardpass', 'acacia', 'cua'],
    launchApp: 'ghostty',
  },
  {
    id: 'claude',
    logoId: 'claude',
    name: 'Claude',
    badge: 'CL',
    accent: '#c96442',
    category: 'Frontier Models',
    filterGroup: 'Frontier Models',
    plan: 'Max Plan',
    superpower: 'Deep system design & nuanced UI craft',
    shortRole: 'Primary engineering partner for large refactors & multi-file reasoning.',
    role: 'Primary engineering partner for deep system design, large refactors, nuanced UI craft, and multi-file reasoning.',
    impact: 'Carries sustained architectural context across full-stack repositories, producing clean code and crisp visual polish.',
    pairedProjects: ['socratic', 'mementos', 'cua'],
  },
  {
    id: 'chatgpt',
    logoId: 'chatgpt',
    name: 'ChatGPT',
    badge: 'GP',
    accent: '#10a37f',
    category: 'Frontier Models',
    filterGroup: 'Frontier Models',
    plan: 'Plus / Pro Workflow',
    superpower: 'Deep research & cross-model verification',
    shortRole: 'Deep research, math/ML derivations, and architecture sanity-checks.',
    role: 'Deep research, architecture sanity-checks, math/ML derivations, and cross-model verification.',
    impact: 'Acts as an independent second opinion on RL formulations, LoRA hyperparameters, and tricky systems trade-offs.',
    pairedProjects: ['acacia', 'socratic', 'forwardpass'],
  },
  {
    id: 'antigravity',
    logoId: 'antigravity',
    name: 'Antigravity',
    badge: 'AG',
    accent: '#4f6ef7',
    category: 'Agent Harnesses',
    filterGroup: 'Agent Harnesses',
    plan: 'Agentic IDE',
    superpower: 'End-to-end execution + visual verification',
    shortRole: 'Autonomous execution with browser audits & subagent parallelism.',
    role: 'Autonomous end-to-end execution with browser verification, visual screenshot audits, and subagent parallelism.',
    impact: 'Closes the loop from implementation to live rendered verification—catching visual regressions and broken flows automatically.',
    pairedProjects: ['mementos', 'cua', 'socratic'],
  },
  {
    id: 'kiro',
    logoId: 'kiro',
    name: 'Kiro',
    badge: 'KR',
    accent: '#7c5cff',
    category: 'Agent Harnesses',
    filterGroup: 'Agent Harnesses',
    plan: 'Spec-Driven Agent IDE',
    superpower: 'Requirements → design → tasks discipline',
    shortRole: 'Spec-first requirements, design docs, and structured feature builds.',
    role: 'Spec-first requirements → design → task execution for structured feature builds.',
    impact: 'Keeps complex full-stack features anchored to explicit acceptance criteria before a single file is touched.',
    pairedProjects: ['socratic', 'mementos', 'cua'],
  },
  {
    id: 'pi',
    logoId: 'pi',
    name: 'Pi',
    badge: 'π',
    accent: '#0d9488',
    category: 'Agent Harnesses',
    filterGroup: 'Agent Harnesses',
    plan: 'Lightweight CLI Agent',
    superpower: 'Composable instant terminal edits + Acacia fork',
    shortRole: 'Minimal, fast terminal coding agent (and foundation of Acacia).',
    role: 'Minimal, fast, composable terminal coding agent for quick targeted repo work—and forked directly to power Acacia’s Mineflayer MCP agent loop.',
    impact: 'Lives straight inside Ghostty tabs for surgical diffs, scriptable refactors, and rapid repo exploration.',
    pairedProjects: ['acacia', 'cua', 'forwardpass'],
    launchApp: 'ghostty',
  },
  {
    id: 'grokbuild',
    logoId: 'grok',
    name: 'Grok Build',
    badge: 'GB',
    accent: '#334155',
    category: 'Frontier Models',
    filterGroup: 'Frontier Models',
    plan: 'Fast Build / Live Web',
    superpower: 'High-speed codegen & live grounding',
    shortRole: 'High-speed parallel code generation and live technical exploration.',
    role: 'High-speed parallel code generation and live-grounded technical exploration.',
    impact: 'Accelerates prototyping against newly released SDKs, papers, and fast-moving AI infrastructure.',
    pairedProjects: ['mementos', 'cua', 'acacia'],
  },
];

export function getFilteredStack(filterId = 'all') {
  if (!filterId || filterId === 'all') return AI_STACK;
  return AI_STACK.filter(t => t.filterGroup === filterId || t.category === filterId);
}

// Shared renderer for Tailscale Compute Mesh + Local Inference Benchmarks + Dev & Learning Ecosystem
// Used by both the native AI Stack app ("Mesh & Benchmarks" tab) and Safari /stack page.
export function renderMeshAndBenchmarks({ surface = 'app' } = {}) {
  const hub = COMPUTE_MESH.nodes.find(n => n.primary) || COMPUTE_MESH.nodes[0];
  const peers = COMPUTE_MESH.nodes.filter(n => n.id !== hub.id);
  const maxTok = Math.max(80, ...LOCAL_BENCHMARKS.models.map(m => m.tokPerSec));

  const renderEcoCard = (item) => {
    const inner = `
      <span class="eco-ico" style="--eco-c:${item.color}">${logoSVG(item.id, 16)}</span>
      <span class="eco-copy">
        <strong>${escHtml(item.name)}${item.href ? ' <span class="eco-ext" aria-hidden="true">↗</span>' : ''}</strong>
        <span>${escHtml(item.note)}</span>
      </span>
    `;
    if (item.href) {
      return `<a class="eco-card" href="${item.href}" target="_blank" rel="noopener">${inner}</a>`;
    }
    return `<div class="eco-card static">${inner}</div>`;
  };

  return `
    <div class="mesh-bench-wrap surface-${escHtml(surface)}">
      <!-- 1. Tailscale Compute Mesh Diagram -->
      <section class="mb-card mesh-panel">
        <div class="mb-head">
          <div>
            <div class="mb-kicker">
              <span class="mb-kicker-ico">${logoSVG('tailscale', 14)}</span>
              <span>${escHtml(COMPUTE_MESH.network)} Private Compute Mesh</span>
            </div>
            <h3>Hardware &amp; Agent Topology</h3>
          </div>
          <span class="mb-status-pill"><i aria-hidden="true"></i>4 Nodes · Encrypted WireGuard</span>
        </div>
        <p class="mb-sub">${escHtml(COMPUTE_MESH.summary)}</p>

        <div class="mesh-topo" role="img" aria-label="Tailscale compute mesh connecting MacBook Air M4, Always-On Linux Box RTX 3090, iPhone, and Linux VM">
          <div class="mesh-hub-row">
            <div class="mesh-node primary">
              <div class="mn-top">
                <span class="mn-badge">HUB · ALWAYS ON</span>
                <span class="mn-spec">${escHtml(hub.spec)}</span>
              </div>
              <div class="mn-name">${escHtml(hub.name)}</div>
              <div class="mn-role">${escHtml(hub.role)}</div>
              <div class="mn-pills">
                <span>${logoSVG('seppia', 12)} Seppia / Qwen4</span>
                <span>${logoSVG('codync', 12)} Codync Agents</span>
                <span>${logoSVG('tailscale', 12)} 100.x Mesh</span>
              </div>
            </div>
          </div>

          <svg class="mesh-links-svg" viewBox="0 0 600 42" preserveAspectRatio="none" aria-hidden="true">
            <path d="M300 0 L300 18 L100 18 L100 42" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>
            <path d="M300 0 L300 42" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>
            <path d="M300 0 L300 18 L500 18 L500 42" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>
            <circle cx="300" cy="18" r="3.5" fill="#1479f6"/>
            <circle cx="100" cy="39" r="3" fill="currentColor"/>
            <circle cx="300" cy="39" r="3" fill="currentColor"/>
            <circle cx="500" cy="39" r="3" fill="currentColor"/>
          </svg>

          <div class="mesh-peers-grid">
            ${peers.map(n => `
              <div class="mesh-node peer">
                <div class="mn-top">
                  <span class="mn-badge subtle">PEER</span>
                  <span class="mn-spec">${escHtml(n.spec)}</span>
                </div>
                <div class="mn-name">${escHtml(n.name)}</div>
                <div class="mn-role">${escHtml(n.role)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- 2. Local Inference Benchmarks -->
      <section class="mb-card bench-panel">
        <div class="mb-head">
          <div>
            <div class="mb-kicker">Local Inference · ${escHtml(LOCAL_BENCHMARKS.hardware)}</div>
            <h3>Qwen4 &amp; Local Model Benchmarks</h3>
          </div>
          <span class="mb-scaffold-tag">editable benchmark scaffold</span>
        </div>
        <p class="mb-sub">${escHtml(LOCAL_BENCHMARKS.note)}</p>

        <div class="bench-list">
          ${LOCAL_BENCHMARKS.models.map(m => {
            const tokPct = Math.round((m.tokPerSec / maxTok) * 100);
            const agPct = Math.min(100, Math.max(0, Math.round(m.agentScore)));
            return `
              <div class="bench-row ${m.highlight ? 'highlight' : ''}">
                <div class="bench-meta">
                  <div class="bench-title">
                    <strong>${escHtml(m.name)}</strong>
                    <span class="bench-tag">${escHtml(m.tag)}</span>
                  </div>
                  <div class="bench-detail">${escHtml(m.detail)}</div>
                </div>
                <div class="bench-bars">
                  <div class="bench-bar-line">
                    <span class="bb-lbl">Speed</span>
                    <div class="bb-track"><div class="bb-fill speed" style="width:${tokPct}%"></div></div>
                    <strong class="bb-val">${m.tokPerSec} tok/s</strong>
                  </div>
                  <div class="bench-bar-line">
                    <span class="bb-lbl">Agent</span>
                    <div class="bb-track"><div class="bb-fill agent" style="width:${agPct}%"></div></div>
                    <strong class="bb-val">${m.agentScore}/100</strong>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- 3. More Dev & Learning Ecosystem -->
      <section class="mb-card eco-panel">
        <div class="mb-head">
          <div>
            <div class="mb-kicker">Platforms &amp; Study Systems</div>
            <h3>Dev &amp; Learning Ecosystem</h3>
          </div>
        </div>

        <div class="eco-group">
          <div class="eco-group-lbl">Dev, Models &amp; Infra</div>
          <div class="eco-grid">
            ${ECOSYSTEM.dev.map(renderEcoCard).join('')}
          </div>
        </div>

        <div class="eco-group">
          <div class="eco-group-lbl">Learning &amp; Teaching</div>
          <div class="eco-grid eco-grid-3">
            ${ECOSYSTEM.learning.map(renderEcoCard).join('')}
          </div>
        </div>
      </section>
    </div>
  `;
}

export function renderAIStackApp(filterId = 'all', selectedId = 'ghostty', activeView = 'tools') {
  const list = getFilteredStack(filterId);
  const active = list.find(t => t.id === selectedId) || list[0] || AI_STACK[0];
  const paired = (active.pairedProjects || [])
    .map(pid => PROJECTS.find(p => p.id === pid))
    .filter(Boolean);

  return `
    <div class="stack-app">
      <header class="stack-summary-strip">
        <div class="stack-sum-top">
          <span class="stack-sum-badge">${escHtml(STACK_SUMMARY.headline)}</span>
          <div class="stack-top-right">
            <div class="stack-view-seg" role="tablist" aria-label="AI Stack View">
              <button type="button" role="tab" aria-selected="${activeView === 'tools'}" class="stack-seg-btn ${activeView === 'tools' ? 'active' : ''}" data-stack-view="tools">Tools (${AI_STACK.length})</button>
              <button type="button" role="tab" aria-selected="${activeView === 'mesh'}" class="stack-seg-btn ${activeView === 'mesh' ? 'active' : ''}" data-stack-view="mesh">Mesh &amp; Benchmarks</button>
            </div>
            <button type="button" class="stack-safari-btn" data-stack-open-safari>Safari /stack ↗</button>
          </div>
        </div>
        <p class="stack-sum-copy">${escHtml(STACK_SUMMARY.philosophy)}</p>
        ${activeView === 'tools' ? `
          <div class="stack-filter-bar" role="tablist" aria-label="Filter AI Stack">
            ${STACK_FILTERS.map(f => {
              const cnt = getFilteredStack(f.id).length;
              return `
                <button type="button" role="tab" aria-selected="${filterId === f.id}" class="stack-filter-pill ${filterId === f.id ? 'active' : ''}" data-stack-filter="${escHtml(f.id)}">
                  ${escHtml(f.label)} <span>${cnt}</span>
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}
      </header>

      ${activeView === 'mesh' ? `
        <div class="stack-mesh-scroll">
          ${renderMeshAndBenchmarks({ surface: 'app' })}
        </div>
      ` : `
        <div class="stack-split">
          <aside class="stack-list" role="listbox" aria-label="AI-Native Tools">
            ${list.map(t => `
              <button type="button" role="option" aria-selected="${t.id === active.id}" class="stack-row ${t.id === active.id ? 'active' : ''}" data-stack-tool="${escHtml(t.id)}">
                <span class="st-ico" style="--st-acc:${t.accent}">${logoSVG(t.logoId || t.id, 16)}</span>
                <span class="st-row-copy">
                  <span class="st-row-top">
                    <strong>${escHtml(t.name)}</strong>
                    <span class="st-plan-pill">${escHtml(t.plan)}</span>
                  </span>
                  <span class="st-row-sub">${escHtml(t.shortRole)}</span>
                </span>
              </button>
            `).join('')}
          </aside>

          <section class="stack-detail" aria-live="polite">
            <div class="st-det-head">
              <span class="st-det-ico" style="--st-acc:${active.accent}">${logoSVG(active.logoId || active.id, 24)}</span>
              <div class="st-det-titles">
                <div class="st-det-cat">${escHtml(active.category)}</div>
                <h2>${escHtml(active.name)}</h2>
                <div class="st-det-plan">${escHtml(active.plan)}</div>
              </div>
            </div>

            <div class="st-det-metrics">
              <div class="st-metric">
                <span>Plan / Tier</span>
                <strong>${escHtml(active.plan)}</strong>
              </div>
              <div class="st-metric">
                <span>Category</span>
                <strong>${escHtml(active.category)}</strong>
              </div>
              <div class="st-metric">
                <span>Edge</span>
                <strong>${escHtml(active.superpower)}</strong>
              </div>
            </div>

            <div class="st-det-block">
              <h3>Role in My Workflow</h3>
              <p>${escHtml(active.role)}</p>
            </div>

            <div class="st-det-block">
              <h3>Why It Makes Me Faster</h3>
              <p>${escHtml(active.impact)}</p>
            </div>

            <div class="st-det-block">
              <h3>Paired With Real Builds</h3>
              <div class="st-paired-list">
                ${paired.map(p => `
                  <button type="button" class="st-paired-chip" data-stack-proj="${escHtml(p.id)}">
                    <strong>${escHtml(p.title)}</strong>
                    <span>${escHtml(p.kind)} →</span>
                  </button>
                `).join('')}
                <button type="button" class="st-paired-chip" data-stack-exp>
                  <strong>AI Tutor Project</strong>
                  <span>U of T Lead →</span>
                </button>
              </div>
            </div>

            <div class="st-det-actions">
              ${active.launchApp === 'ghostty'
                ? `<button type="button" class="f3-btn primary" data-action="open-ghostty">Open in Ghostty</button>`
                : ''}
              <button type="button" class="f3-btn" data-stack-view="mesh">View Tailscale Mesh &amp; Benchmarks</button>
              <button type="button" class="f3-btn" data-action="open-ghostty"><span>Run <code>stack</code> in Ghostty</span></button>
            </div>
          </section>
        </div>
      `}
    </div>
  `;
}
