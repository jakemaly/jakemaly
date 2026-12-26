/*
  Tune: the shared "try other options" panel for the v3 concepts.
  One small button (bottom-right by default) opens a panel of option groups: typeface, ASCII style, colour scheme, accent, or anything else.
  Choosing an option:
    - sets its CSS custom properties on <html> (option.vars)
    - sets <html data-<group>="<option id>">
    - loads its Google Fonts on demand (option.fonts: ['Family+Name:wght@400;700', ...])
    - remembers the choice (localStorage 'tune:<key>'), overridable from the URL (?type=geist&accent=violet)
    - calls onChange(state, groupId, option) and dispatches a 'tune' event on window (detail: {state, group, option})

  Usage:
    import { Tune } from './lib/tune.js';
    const tune = new Tune({ key: 'room', groups: [
      { id: 'type', label: 'Type', options: [
        { id: 'plex', label: 'IBM Plex Mono', fonts: ['IBM+Plex+Mono:wght@400;500;600'], vars: { '--f-display': '"IBM Plex Mono", monospace' } }, ...] },
      { id: 'accent', label: 'Accent', options: [ { id: 'vermilion', label: 'Vermilion', swatch: '#d9442b', vars: { '--acc': '#d9442b' } }, ...] },
    ], onChange(state, group, opt){ ... } });
    tune.get('accent')   // -> the chosen option object
    tune.set('accent', 'violet')

  Theme it from the page with: --tune-paper, --tune-ink, --tune-line, --tune-acc, --tune-font (all optional).
  The first option in each group is the default.
*/
const loadedFonts = new Set();
export function loadFonts(list = []){
  const fams = list.filter(f => !loadedFonts.has(f));
  if (!fams.length) return Promise.resolve();
  fams.forEach(f => loadedFonts.add(f));
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?' + fams.map(f => 'family=' + f).join('&') + '&display=swap';
  document.head.appendChild(l);
  return new Promise(r => { l.onload = () => (document.fonts?.ready ?? Promise.resolve()).then(r); l.onerror = r });
}

const CSS = `
.tune-btn{position:fixed;z-index:9000;right:18px;bottom:18px;display:flex;align-items:center;gap:8px;height:34px;padding:0 13px 0 11px;border-radius:17px;
  font:500 11px/1 var(--tune-font, ui-monospace, "SF Mono", Menlo, monospace);letter-spacing:.06em;text-transform:uppercase;cursor:pointer;
  color:var(--tune-ink,#1b1a18);background:color-mix(in srgb, var(--tune-paper,#f3efe7) 86%, transparent);border:1px solid var(--tune-line,rgba(0,0,0,.14));
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:transform .2s, opacity .3s}
.tune-btn:hover{transform:translateY(-1px)}
.tune-btn i{width:9px;height:9px;border-radius:50%;background:var(--tune-acc,var(--acc,#d9442b));display:block}
.tune-panel{position:fixed;z-index:9001;right:18px;bottom:62px;width:min(340px,calc(100vw - 36px));max-height:min(70vh,620px);overflow:auto;padding:16px 16px 10px;border-radius:14px;
  font:400 12px/1.35 var(--tune-font, ui-monospace, "SF Mono", Menlo, monospace);color:var(--tune-ink,#1b1a18);
  background:color-mix(in srgb, var(--tune-paper,#f3efe7) 94%, transparent);border:1px solid var(--tune-line,rgba(0,0,0,.14));
  box-shadow:0 18px 50px rgba(0,0,0,.18);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  opacity:0;transform:translateY(8px);pointer-events:none;transition:opacity .2s, transform .2s}
.tune-panel.open{opacity:1;transform:none;pointer-events:auto}
.tune-panel h6{margin:0 0 7px;font:600 10px/1 inherit;font-family:inherit;letter-spacing:.12em;text-transform:uppercase;opacity:.55}
.tune-panel .g{margin-bottom:14px}
.tune-panel .opts{display:flex;flex-wrap:wrap;gap:5px}
.tune-panel button{all:unset;box-sizing:border-box;cursor:pointer;padding:6px 9px;border-radius:7px;border:1px solid var(--tune-line,rgba(0,0,0,.14));display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.tune-panel button:hover{border-color:currentColor}
.tune-panel button[aria-pressed="true"]{background:var(--tune-ink,#1b1a18);color:var(--tune-paper,#f3efe7);border-color:transparent}
.tune-panel button:focus-visible,.tune-btn:focus-visible{outline:2px solid var(--tune-acc,var(--acc,#d9442b));outline-offset:2px}
.tune-panel .sw{width:11px;height:11px;border-radius:50%;display:inline-block;box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}
.tune-panel .note{opacity:.5;font-size:10.5px;margin:2px 0 4px}
@media (max-width:640px){.tune-btn{right:12px;bottom:12px}.tune-panel{right:12px;bottom:54px}}
`;

export class Tune {
  constructor({ key = 'v3', groups = [], onChange = () => {}, label = 'Tune', position } = {}){
    this.key = 'tune:' + key; this.groups = groups; this.onChange = onChange;
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(this.key) || '{}') } catch {}
    const q = new URLSearchParams(location.search);
    this.state = {};
    for (const g of groups){
      const want = q.get(g.id) ?? saved[g.id];
      this.state[g.id] = g.options.some(o => o.id === want) ? want : g.options[0].id;
    }
    if (!document.getElementById('tune-css')){ const s = document.createElement('style'); s.id = 'tune-css'; s.textContent = CSS; document.head.appendChild(s) }
    this.btn = document.createElement('button'); this.btn.className = 'tune-btn'; this.btn.type = 'button';
    this.btn.setAttribute('aria-expanded', 'false'); this.btn.innerHTML = `<i></i>${label}`;
    this.panel = document.createElement('div'); this.panel.className = 'tune-panel'; this.panel.setAttribute('role', 'dialog'); this.panel.setAttribute('aria-label', 'Design options');
    if (position) { Object.assign(this.btn.style, position.btn || {}); Object.assign(this.panel.style, position.panel || {}) }
    document.body.append(this.panel, this.btn);
    this.btn.onclick = () => this.toggle();
    addEventListener('keydown', e => { if (e.key === 'Escape') this.toggle(false) });
    addEventListener('pointerdown', e => { if (this.isOpen && !this.panel.contains(e.target) && !this.btn.contains(e.target)) this.toggle(false) });
    this.render();
    for (const g of groups) this.apply(g.id);
  }
  get isOpen(){ return this.panel.classList.contains('open') }
  toggle(v = !this.isOpen){ this.panel.classList.toggle('open', v); this.btn.setAttribute('aria-expanded', String(v)) }
  group(id){ return this.groups.find(g => g.id === id) }
  get(id){ const g = this.group(id); return g?.options.find(o => o.id === this.state[id]) }
  set(id, optId){ if (!this.group(id)?.options.some(o => o.id === optId)) return; this.state[id] = optId; this.apply(id); this.render() }
  apply(id){
    const opt = this.get(id); if (!opt) return;
    const root = document.documentElement;
    root.dataset[id] = opt.id;
    for (const [k, v] of Object.entries(opt.vars || {})) root.style.setProperty(k, v);
    const done = loadFonts(opt.fonts);
    try { localStorage.setItem(this.key, JSON.stringify(this.state)) } catch {}
    {
      const detail = { state: { ...this.state }, group: id, option: opt, fontsReady: done };
      this.onChange(detail.state, id, opt, done);
      dispatchEvent(new CustomEvent('tune', { detail }));
    }
  }
  render(){
    this.panel.innerHTML = this.groups.map(g => `
      <div class="g"><h6>${g.label}</h6>${g.note ? `<div class="note">${g.note}</div>` : ''}<div class="opts">
        ${g.options.map(o => `<button type="button" data-g="${g.id}" data-o="${o.id}" aria-pressed="${this.state[g.id] === o.id}"
          ${o.preview ? `style="font-family:${o.preview}"` : ''}>${o.swatch ? `<span class="sw" style="background:${o.swatch}"></span>` : ''}${o.label}</button>`).join('')}
      </div></div>`).join('');
    this.panel.querySelectorAll('button').forEach(b => b.onclick = () => this.set(b.dataset.g, b.dataset.o));
  }
}
