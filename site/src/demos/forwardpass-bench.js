// Real llama-bench numbers from github.com/jakemaly/forwardpass
const DATA = {
  read: {
    q: [1453.93, 1410.03, 1370.06, 1320.93],
    g: [1449.61, 1315.79, 1246.64, 1082.30],
    ticks: [1000, 1250, 1500],
    say: 'With 8K tokens already in context, Gemma reads 25% slower than at 0K. Qwen loses 9%.',
  },
  write: {
    q: [42.20, 41.61, 40.76, 40.08],
    g: [40.20, 38.57, 37.63, 36.26],
    ticks: [34, 39, 44],
    say: 'Writing holds up better: by 8K tokens Qwen has lost 5%, and Gemma 10%.',
  },
};

const X = [0, 2, 4, 8];
const NAMES = { q: 'Qwen3.6 27B', g: 'Gemma 4 31B' };
const INK = { q: 'var(--ox)', g: '#9a7a56' };
const xOf = (k) => 48 + (k / 8) * 352;

export function mountBench(el, { onMode } = {}) {
  const svg = el.querySelector('.bench-chart');
  const say = el.querySelector('.bench-say');
  if (!svg) return;
  const $ = (s) => svg.querySelector(s);

  svg.setAttribute('viewBox', '0 0 510 248');
  svg.innerHTML =
    [0, 1, 2].map((i) => `<line class="b-grid-line" x1="48" x2="400" y1="${206 - i * 88}" y2="${206 - i * 88}"/><text class="b-tick" x="38" y="${210 - i * 88}" text-anchor="end" data-t="${i}"/>`).join('') +
    X.map((k) => `<text class="b-xt" x="${xOf(k)}" y="232" text-anchor="middle">${k ? `${k}K` : '0'}</text>`).join('') +
    ['g', 'q'].map((m) =>
      `<path class="b-line" data-p="${m}" stroke="${INK[m]}"/>` +
      X.map((k, i) => `<circle class="b-pt" data-c="${m}${i}" cx="${xOf(k)}" r="4.5" fill="${INK[m]}"><title/></circle>`).join('') +
      `<text class="b-end" x="412" data-l="${m}">${NAMES[m]}</text>` +
      `<text class="b-val" x="412" data-v="${m}"/>`
    ).join('');

  const set = (mode, notify = false) => {
    const d = DATA[mode];
    const [lo, , hi] = d.ticks;
    const yOf = (v) => 206 - ((v - lo) / (hi - lo)) * 176;
    const fmt = (v) => (mode === 'read' ? Math.round(v).toLocaleString('en') : v.toFixed(1));
    if (say) say.textContent = d.say;
    svg.setAttribute('aria-label', `${mode === 'read' ? 'Prompt reading' : 'Token writing'} speed in tok/s at 0, 2K, 4K and 8K context. ${NAMES.q}: ${d.q.map(fmt).join(', ')}. ${NAMES.g}: ${d.g.map(fmt).join(', ')}.`);
    d.ticks.forEach((t, i) => { $(`[data-t="${i}"]`).textContent = t.toLocaleString('en'); });
    for (const m of ['q', 'g']) {
      const p = `M${d[m].map((v, i) => `${xOf(X[i])},${yOf(v).toFixed(1)}`).join('L')}`;
      const line = $(`[data-p="${m}"]`);
      const endY = yOf(d[m][3]);
      line.setAttribute('d', p);
      d[m].forEach((v, i) => {
        const c = $(`[data-c="${m}${i}"]`);
        c.setAttribute('cy', yOf(v).toFixed(1));
        c.firstChild.textContent = `${NAMES[m]}, ${X[i]}K context: ${fmt(v)} tok/s`;
      });
      $(`[data-l="${m}"]`).setAttribute('y', (endY - 2).toFixed(1));
      $(`[data-v="${m}"]`).setAttribute('y', (endY + 14).toFixed(1));
      $(`[data-v="${m}"]`).textContent = `${fmt(d[m][3])} tok/s`;
    }
    if (notify && onMode) onMode(mode);
  };

  el.querySelectorAll('input[name="bench"]').forEach((inp) => {
    inp.addEventListener('change', () => set(inp.value, true));
  });
  set('write', false);
}

// Paints the real forwardpass llama-bench curve onto the room's secondary monitor
export function paintForwardpassScreen(ctx, w, h, mode = 'write') {
  const d = DATA[mode] || DATA.write;
  const q = d.q;
  const e = d.g;
  const [lo, mid, hi] = d.ticks;
  const X0 = Math.round(w * 0.14);
  const X1 = Math.round(w * 0.77);
  const Y0 = Math.round(h * 0.26);
  const Y1 = Math.round(h * 0.80);
  const px = (k) => X0 + (k / 8) * (X1 - X0);
  const py = (v) => Y1 - ((v - lo) / (hi - lo)) * (Y1 - Y0);

  ctx.fillStyle = '#121316';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#f3ede3';
  ctx.textAlign = 'left';
  ctx.font = `600 ${Math.round(h * 0.068)}px "Geist", system-ui, sans-serif`;
  ctx.fillText(`forwardpass · ${mode === 'read' ? 'prompt read' : 'token gen'}`, X0, Math.round(h * 0.125));
  ctx.fillStyle = '#9b9489';
  ctx.font = `400 ${Math.round(h * 0.042)}px "Geist Mono", ui-monospace, monospace`;
  ctx.fillText('RTX 3090 · llama-bench tok/s · q4_0', X0, Math.round(h * 0.19));

  ctx.strokeStyle = 'rgba(243,237,227,0.14)';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#8b847a';
  ctx.textAlign = 'right';
  for (const v of [lo, mid, hi]) {
    const yy = py(v);
    ctx.beginPath(); ctx.moveTo(X0, yy); ctx.lineTo(X1, yy); ctx.stroke();
    ctx.fillText(String(v), X0 - 8, yy + 4);
  }
  ctx.textAlign = 'center';
  for (const k of X) ctx.fillText(k ? `${k}K` : '0', px(k), Y1 + Math.round(h * 0.08));

  ctx.textAlign = 'left';
  const qCol = mode === 'read' ? '#efa63c' : '#7ab872';
  for (const [vals, col, name] of [[e, '#c9ae86', 'Gemma 4'], [q, qCol, 'Qwen3.6']]) {
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    vals.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](px(X[i]), py(v)));
    ctx.stroke();
    vals.forEach((v, i) => {
      ctx.beginPath(); ctx.arc(px(X[i]), py(v), 4.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.font = `600 ${Math.round(h * 0.048)}px "Geist", system-ui, sans-serif`;
    ctx.fillText(name, X1 + 10, py(vals[3]) + 4);
  }
}
