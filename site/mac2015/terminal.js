// Ghostty — GPU-accelerated native macOS terminal shell for jake@mbp
// Real virtual filesystem + AI stack / Seppia / Games inspection + cross-app control (`open <app|project>`).

import { ME, WORK, PROJECTS } from '../../lib/content.js';
import { GH_STATS, PREVIEW_ITEMS, escHtml } from './apps.js';
import { AI_STACK } from './stack.js';

const VFS = {
  '~': {
    type: 'dir',
    entries: ['README.md', 'AI-Stack.md', 'Resume.pdf', 'Projects', 'Experience', 'Photos', 'Desktop', 'Games.txt'],
  },
  '~/Projects': {
    type: 'dir',
    entries: PROJECTS.map(p => `${p.id}.md`),
  },
  '~/Experience': {
    type: 'dir',
    entries: WORK.map(w => `${w.id}.txt`),
  },
  '~/Photos': {
    type: 'dir',
    entries: PREVIEW_ITEMS.filter(i => i.kind !== 'doc').map(i => i.title),
  },
  '~/Desktop': {
    type: 'dir',
    entries: ['README.md', 'AI-Stack.app', 'Games-and-Me.app', 'Resume.pdf', 'Projects'],
  },
};

const FILES = {
  '~/README.md': () => [
    `# ${ME.name}`,
    ME.line,
    '',
    `Now:    ${ME.now}`,
    `Stack:  ${AI_STACK.map(t => t.name).join(' · ')}`,
    `GitHub: ${GH_STATS.total.toLocaleString()} contributions (${GH_STATS.start} .. ${GH_STATS.endDate})`,
    `Links:  ${ME.links.github} | ${ME.links.linkedin} | ${ME.links.resume}`,
  ].join('\n'),
  '~/Desktop/README.md': () => FILES['~/README.md'](),
  '~/AI-Stack.md': () => [
    '# AI-Native Stack (10 Tools)',
    '',
    ...AI_STACK.map(t => `- ${t.name.padEnd(16)} [${t.plan}] — ${t.shortRole}`),
  ].join('\n'),
  '~/Resume.pdf': () => `${ME.name} — ${ME.line}\nOfficial URL: ${ME.links.resume}\n(Run 'open Resume.pdf' to view in Preview.app)`,
  '~/Desktop/Resume.pdf': () => FILES['~/Resume.pdf'](),
  '~/Games.txt': () => [
    ME.origin,
    '',
    'Games:      Minecraft (Acacia RL agents) · Celeste Classic (TypeScript port)',
    `Stories:    ${ME.likes.join(' · ')}`,
    '',
    ...ME.life,
  ].join('\n'),
};

for (const p of PROJECTS) {
  FILES[`~/Projects/${p.id}.md`] = () => [
    `# ${p.title} [${p.kind}]`,
    p.text,
    `stack: ${p.tags.join(', ')}`,
    p.href ? `url:   ${p.href}` : 'url:   local / private build',
  ].join('\n');
}

for (const w of WORK) {
  FILES[`~/Experience/${w.id}.txt`] = () => [
    `${w.role} — ${w.org}`,
    `Dates: ${w.when}`,
    '',
    w.text,
  ].join('\n');
}

const COMMANDS = [
  'help', 'stack', 'seppia', 'projects', 'work', 'games',
  'neofetch', 'pwd', 'ls', 'cd', 'cat', 'tree', 'open',
  'ps', 'whoami', 'uptime', 'resume', 'contact', 'clear',
];

export class MacTerminal {
  constructor(rootEl, hooks = {}) {
    this.root = rootEl;
    this.hooks = hooks;
    this.cwd = '~';
    this.history = [];
    this.histIdx = -1;
    this.bootTime = Date.now();
    this.renderShell();
    this.printWelcome();
  }

  renderShell() {
    this.root.innerHTML = `
      <div class="term-wrap ghostty-wrap">
        <div class="ghostty-tabstrip">
          <div class="gt-tab active">
            <span class="gt-dot" aria-hidden="true"></span>
            <span>jake@mbp ~ ghostty</span>
          </div>
          <div class="gt-meta">metal · zsh · seppia:online</div>
        </div>
        <div class="term-chips" aria-label="Quick commands">
          ${['stack', 'seppia', 'neofetch', 'projects', 'games', 'open stack', 'open forwardpass'].map(cmd =>
            `<button type="button" class="term-chip" data-cmd="${escHtml(cmd)}">${escHtml(cmd)}</button>`
          ).join('')}
        </div>
        <div class="term-out" role="log" aria-live="polite"></div>
        <form class="term-form" autocomplete="off">
          <span class="term-prompt"><span class="tp-user">jake@mbp</span> <span class="tp-cwd">~</span> <span class="tp-sig">❯</span></span>
          <input class="term-in" type="text" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Ghostty command input" placeholder="type 'help', 'stack', 'seppia', 'games', or 'open stack'..." />
        </form>
      </div>
    `;

    this.outEl = this.root.querySelector('.term-out');
    this.formEl = this.root.querySelector('.term-form');
    this.inEl = this.root.querySelector('.term-in');
    this.cwdEl = this.root.querySelector('.tp-cwd');

    this.root.querySelectorAll('.term-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        this.run(btn.dataset.cmd);
        this.inEl.focus();
      });
    });

    this.root.addEventListener('click', (e) => {
      if (!e.target.closest('button, a')) this.inEl.focus();
    });

    this.formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = this.inEl.value.trim();
      this.inEl.value = '';
      this.run(val);
    });

    this.inEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!this.history.length) return;
        this.histIdx = this.histIdx < 0 ? this.history.length - 1 : Math.max(0, this.histIdx - 1);
        this.inEl.value = this.history[this.histIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (this.histIdx < 0) return;
        this.histIdx++;
        if (this.histIdx >= this.history.length) {
          this.histIdx = -1;
          this.inEl.value = '';
        } else {
          this.inEl.value = this.history[this.histIdx];
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const raw = this.inEl.value;
        const parts = raw.split(/\s+/);
        if (parts.length === 1) {
          const hit = COMMANDS.find(c => c.startsWith(parts[0]));
          if (hit) this.inEl.value = hit + ' ';
        } else if (parts[0] === 'cat' || parts[0] === 'cd' || parts[0] === 'open') {
          const entries = [
            ...(VFS[this.cwd]?.entries || []),
            ...(parts[0] === 'open' ? ['safari', 'stack', 'games', 'finder', 'notes', 'preview', 'activity', ...PROJECTS.map(p => p.id)] : []),
          ];
          const hit = entries.find(en => en.toLowerCase().startsWith((parts[1] || '').toLowerCase()));
          if (hit) this.inEl.value = `${parts[0]} ${hit}`;
        }
      }
    });
  }

  printWelcome() {
    this.appendLine('ghostty 1.1 · native macOS Metal renderer · jake@mbp', 'dim');
    this.appendLine('Try "stack", "seppia", "games", "projects", "neofetch", or "open <app|project>".', 'dim');
  }

  appendLine(text, cls = '') {
    const div = document.createElement('div');
    div.className = 'term-line' + (cls ? ' ' + cls : '');
    div.textContent = text;
    this.outEl.appendChild(div);
    this.outEl.scrollTop = this.outEl.scrollHeight;
  }

  appendHtml(html, cls = '') {
    const div = document.createElement('div');
    div.className = 'term-line' + (cls ? ' ' + cls : '');
    div.innerHTML = html;
    this.outEl.appendChild(div);
    this.outEl.scrollTop = this.outEl.scrollHeight;
  }

  resolvePath(arg) {
    if (!arg || arg === '~' || arg === '/Users/jake') return '~';
    if (arg === '..') return '~';
    if (arg.startsWith('~/')) return arg;
    const candidate = this.cwd === '~' ? `~/${arg}` : `${this.cwd}/${arg}`;
    const matchDir = Object.keys(VFS).find(k => k.toLowerCase() === candidate.toLowerCase());
    if (matchDir) return matchDir;
    const matchFile = Object.keys(FILES).find(k => k.toLowerCase() === candidate.toLowerCase());
    if (matchFile) return matchFile;
    return candidate;
  }

  run(raw) {
    if (!raw) return;
    this.history.push(raw);
    this.histIdx = -1;
    this.appendHtml(`<span class="tp-user">jake@mbp</span> <span class="tp-cwd">${escHtml(this.cwd)}</span> <span class="tp-sig">❯</span> <span class="tp-cmd">${escHtml(raw)}</span>`);

    const [cmd, ...args] = raw.split(/\s+/);
    const arg = args.join(' ');

    switch (cmd) {
      case 'help':
        this.appendLine([
          'Commands:',
          '  stack                List all 10 AI-native dev tools & plans',
          '  seppia               Inspect local RTX 3090 server (Qwen4 / Qwen3.8-27B)',
          '  projects             List all 9 builds',
          '  work                 List all 6 engineering roles',
          '  games                Minecraft, Acacia, Celeste & favourite stories',
          '  neofetch             Display MacBookPro12,1 + AI stack summary',
          '  ls / cd / cat / tree Browse virtual filesystem (~, Projects, Experience, Photos)',
          '  open <target>        Launch app (safari, stack, games, finder, notes, preview, activity) or project',
          '  resume / contact     Open Resume.pdf or show direct links',
          '  ps / whoami / uptime Process snapshot & identity',
          '  clear                Clear Ghostty output',
        ].join('\n'));
        break;

      case 'stack':
        this.appendLine(`AI-NATIVE STACK (${AI_STACK.length} tools · Local + Frontier + Voice + Tailscale Mesh)`, 'accent');
        AI_STACK.forEach((t, i) => {
          this.appendLine(`${String(i + 1).padStart(2, '0')}  ${t.name.padEnd(16)} ${t.plan.padEnd(26)} ${t.category}`);
        });
        this.appendLine('Tip: run "open stack" to inspect tools, Tailscale mesh & Qwen4 benchmarks.', 'dim');
        break;

      case 'seppia':
        this.appendLine([
          'seppia · forwardpass local inference node (bedroom rig)',
          '------------------------------------------------------',
          'GPU:       NVIDIA RTX 3090 (24 GB VRAM)',
          'Runtime:   llama.cpp · local OpenAI-compatible endpoint',
          'Models:    Qwen4 · Qwen3.8-27B (MTP, Q4_K_M)',
          'Cost:      $0.00 / token · 100% private · instant iteration',
          'Status:    ONLINE · serving local agent evals & coding loops',
        ].join('\n'), 'accent');
        break;

      case 'games':
        this.appendLine([
          'GAMES & WHAT MAKES ME ME',
          '------------------------',
          'Minecraft:   ' + ME.origin,
          'Acacia:      The first open-source agent to beat Minecraft Hardcore',
          'Celeste:     Celeste Classic ported to TypeScript',
          'Stories:     ' + ME.likes.join(' · '),
          'Off-screen:  ' + ME.life.join(' '),
          'Tip: run "open games" to paint on the 8×8 Minecraft voxel canvas.',
        ].join('\n'));
        break;

      case 'pwd':
        this.appendLine(this.cwd === '~' ? '/Users/jake' : this.cwd.replace('~', '/Users/jake'));
        break;

      case 'ls': {
        const dir = VFS[this.cwd];
        if (!dir) break;
        if (arg.includes('-l') || arg.includes('-a')) {
          this.appendLine(`total ${dir.entries.length}`);
          dir.entries.forEach(en => {
            const full = this.cwd === '~' ? `~/${en}` : `${this.cwd}/${en}`;
            const isDir = !!VFS[full];
            const perms = isDir ? 'drwxr-xr-x' : '-rw-r--r--';
            this.appendLine(`${perms}  1 jake  staff  ${en}${isDir ? '/' : ''}`);
          });
        } else {
          this.appendLine(dir.entries.join('   '));
        }
        break;
      }

      case 'cd': {
        const target = this.resolvePath(args[0] || '~');
        if (VFS[target]) {
          this.cwd = target;
          this.cwdEl.textContent = this.cwd;
        } else {
          this.appendLine(`cd: no such directory: ${args[0]}`, 'err');
        }
        break;
      }

      case 'cat': {
        if (!args[0]) {
          this.appendLine('usage: cat <file>  (try: cat README.md, cat AI-Stack.md, or cat Projects/forwardpass.md)', 'dim');
          break;
        }
        const path = this.resolvePath(args[0]);
        const reader = FILES[path]
          || FILES[`~/Projects/${args[0].replace(/\.md$/i, '')}.md`]
          || FILES[`~/Experience/${args[0].replace(/\.txt$/i, '')}.txt`];
        if (reader) {
          this.appendLine(reader());
        } else {
          this.appendLine(`cat: ${args[0]}: No such file`, 'err');
        }
        break;
      }

      case 'tree': {
        const lines = ['/Users/jake'];
        const top = VFS['~'].entries;
        top.forEach((en, idx) => {
          const last = idx === top.length - 1;
          const branch = last ? '└── ' : '├── ';
          lines.push(branch + en);
          const sub = VFS[`~/${en}`];
          if (sub) {
            sub.entries.forEach((child, cIdx) => {
              const prefix = last ? '    ' : '│   ';
              const cBranch = cIdx === sub.entries.length - 1 ? '└── ' : '├── ';
              lines.push(prefix + cBranch + child);
            });
          }
        });
        this.appendLine(lines.join('\n'));
        break;
      }

      case 'open': {
        if (!arg) {
          this.appendLine('usage: open <safari|stack|games|finder|notes|preview|activity|project-name|Resume.pdf>', 'dim');
          break;
        }
        const t = arg.toLowerCase().replace(/\.app$|\.md$|\.txt$/i, '');
        if (['safari', 'stack', 'games', 'finder', 'notes', 'preview', 'activity', 'ghostty', 'terminal'].includes(t)) {
          const targetApp = t === 'terminal' ? 'ghostty' : t;
          this.hooks.openApp?.(targetApp);
          this.appendLine(`Opening ${targetApp}.app...`, 'accent');
          break;
        }
        if (t === 'ai-stack') {
          this.hooks.openApp?.('stack');
          this.appendLine('Opening AI Stack.app...', 'accent');
          break;
        }
        if (t === 'games-and-me' || t === 'minecraft') {
          this.hooks.openApp?.('games');
          this.appendLine('Opening Games & Me.app...', 'accent');
          break;
        }
        if (t === 'resume' || t === 'resume.pdf') {
          this.hooks.openPreview?.('resume');
          this.appendLine('Opening Resume.pdf in Preview...', 'accent');
          break;
        }
        const pv = PREVIEW_ITEMS.find(i => i.id === t || i.title.toLowerCase() === arg.toLowerCase());
        if (pv) {
          this.hooks.openPreview?.(pv.id);
          this.appendLine(`Opening ${pv.title} in Preview...`, 'accent');
          break;
        }
        const proj = PROJECTS.find(p => p.id === t || p.title.toLowerCase() === t);
        if (proj) {
          this.hooks.navigate?.(`project:${proj.id}`);
          this.appendLine(`Opening jakemaly.me/${proj.id} in Safari...`, 'accent');
          break;
        }
        if (['work', 'experience', 'github', 'me', 'about', 'home'].includes(t)) {
          this.hooks.navigate?.(t === 'about' ? 'me' : t);
          this.appendLine(`Navigating Safari to jakemaly.me/${t}...`, 'accent');
          break;
        }
        this.appendLine(`open: couldn't find '${arg}'`, 'err');
        break;
      }

      case 'projects':
        PROJECTS.forEach((p, idx) => {
          this.appendLine(`${String(idx + 1).padStart(2, '0')}  ${p.title.padEnd(13)} ${p.kind.padEnd(12)} ${p.text}`);
        });
        break;

      case 'work':
        WORK.forEach(w => {
          this.appendLine(`${w.when.padEnd(18)} ${w.role} — ${w.org}`);
        });
        break;

      case 'neofetch':
        this.appendLine([
          '        .:`              jake@mbp',
          '      .::::`             --------',
          '    .::::::::.           OS: OS X 10.10.5 Yosemite (Jake Edition)',
          '   ::::::::::::          Host: MacBookPro12,1 (Retina, 13-inch, Early 2015)',
          '   ::::::::::::          Terminal: Ghostty (native Metal)',
          '   `::::::::::`          Owner: ' + ME.name + ' · U of T',
          '     `::::::`            Now: ' + ME.now,
          '                         Stack: Ghostty · T3 Code · FluidVoice · Seppia/Qwen4 · Claude Max',
          '                         Agents: Antigravity · Kiro · Pi · ChatGPT · Grok Build',
          '                         GitHub: ' + GH_STATS.total.toLocaleString() + ' contributions (' + GH_STATS.days + 'd)',
        ].join('\n'), 'accent');
        break;

      case 'ps':
        this.appendLine([
          'USER    PID  STAT  COMMAND',
          'jake    101  S     /Applications/Safari.app jakemaly.me',
          'jake    114  R     /Applications/Ghostty.app --metal',
          'jake    142  S     t3-code --worktrees parallel',
          'jake    204  R     seppia/llama-server --model Qwen4 --gpu rtx3090',
          'jake    247  S     acacia --env minecraft --mode rl',
          'jake    289  S     socratic --base gemma-4-31b --lora',
        ].join('\n'));
        break;

      case 'uptime': {
        const sec = Math.floor((Date.now() - this.bootTime) / 1000);
        const mins = Math.floor(sec / 60);
        const rem = sec % 60;
        this.appendLine(`up ${mins}m ${rem}s · 1 user (jake) · Toronto`);
        break;
      }

      case 'whoami':
        this.appendLine(`${ME.name} — ${ME.line}`);
        break;

      case 'resume':
        this.hooks.openPreview?.('resume');
        this.appendLine(`Opening Resume.pdf (${ME.links.resume})...`, 'accent');
        break;

      case 'contact':
        this.appendLine([
          `Email:    ${ME.links.emailText}`,
          `GitHub:   ${ME.links.github}`,
          `LinkedIn: ${ME.links.linkedin}`,
          `Résumé:   ${ME.links.resume}`,
        ].join('\n'));
        break;

      case 'clear':
        this.outEl.innerHTML = '';
        break;

      default:
        this.appendLine(`zsh: command not found: ${cmd} (type "help")`, 'err');
    }
  }
}
