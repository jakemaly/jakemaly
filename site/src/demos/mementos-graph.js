// mementos: lightweight 2D-projected LightRAG knowledge graph (< 1ms/frame, zero WebGL).
// Grows organically from a seed concept when visible; gentle drag rotates the 3D cluster.
export function mountMementosGraph(canvas, { reducedMotion = false } = {}) {
  const ctx = canvas.getContext('2d');
  const N = 96;
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  const PAL = ['255,196,112', '122,184,114', '132,214,222', '246,232,208'];
  const nodes = [[0, 0, 0, 0, 0, 3.6]];
  const edges = [];

  while (nodes.length < N) {
    const i = Math.floor(Math.pow(rnd(), 1.15) * nodes.length);
    const p = nodes[i];
    const a = rnd() * Math.PI * 2;
    const z = rnd() * 2 - 1;
    const r = 0.22 + rnd() * 0.34;
    const q = Math.sqrt(1 - z * z);
    const nx = p[0] + Math.cos(a) * q * r * 1.15;
    const ny = p[1] + z * r * 0.82;
    const nz = p[2] + Math.sin(a) * q * r * 1.15;
    if (Math.hypot(nx, ny, nz) > 1.35) continue;
    edges.push([i, nodes.length]);
    nodes.push([nx, ny, nz, Math.min(0.88, p[3] + 0.055 + rnd() * 0.12), (rnd() * 4) | 0, 0.9 + rnd() * rnd() * 2.1]);
  }
  for (let i = 0; i < 36; i++) {
    const a = (rnd() * N) | 0;
    let b = -1, best = 9;
    for (let k = 0; k < N; k++) {
      if (k === a) continue;
      const d = Math.hypot(nodes[k][0] - nodes[a][0], nodes[k][1] - nodes[a][1], nodes[k][2] - nodes[a][2]);
      if (d < best && d > 0.2 && rnd() > 0.5) { best = d; b = k; }
    }
    if (b >= 0) edges.push([a, b]);
  }

  const sprites = PAL.map((rgb) => {
    const c = document.createElement('canvas');
    c.width = c.height = 48;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    r.addColorStop(0, `rgba(${rgb},1)`);
    r.addColorStop(0.18, `rgba(${rgb},0.92)`);
    r.addColorStop(0.32, `rgba(${rgb},0.22)`);
    r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r;
    g.fillRect(0, 0, 48, 48);
    return c;
  });

  const proj = nodes.map(() => [0, 0, 0]);
  let W = 640, H = 400, dpr = 1;
  let yaw = 0.4, pitch = 0.22, vyaw = 0.16;
  let growth = reducedMotion ? 1 : 0;
  let active = false, raf = 0, lastT = 0;
  let drag = null;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = Math.round(r.width * dpr);
    H = Math.round(r.height * dpr);
    canvas.width = W;
    canvas.height = H;
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  canvas.addEventListener('pointerdown', (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try { canvas.setPointerCapture(e.pointerId); } catch {}
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    yaw += dx * 0.008;
    pitch = Math.max(-0.9, Math.min(0.9, pitch + dy * 0.006));
    vyaw = dx * 0.04;
    if (reducedMotion) draw(performance.now() * 0.001);
  });
  const endDrag = (e) => { if (drag && drag.id === e.pointerId) drag = null; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function draw(t) {
    ctx.fillStyle = '#121316';
    ctx.fillRect(0, 0, W, H);
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const scale = Math.min(W, H) * 0.56;

    for (let i = 0; i < N; i++) {
      const p = nodes[i];
      const dx = reducedMotion ? 0 : Math.sin(t * 0.6 + p[2] * 3) * 0.02;
      const dy = reducedMotion ? 0 : Math.cos(t * 0.5 + p[0] * 3.4) * 0.02;
      const x0 = p[0] + dx, y0 = p[1] + dy, z0 = p[2];
      const rx = x0 * cy - z0 * sy;
      const rz = x0 * sy + z0 * cy;
      const ry = y0 * cp - rz * sp;
      const zz = y0 * sp + rz * cp + 3.1;
      const s = scale / zz;
      proj[i][0] = W * 0.5 + rx * s;
      proj[i][1] = H * 0.5 - ry * s;
      proj[i][2] = zz;
    }

    const on = (i) => Math.max(0, Math.min(1, (growth - nodes[i][3]) / 0.14));

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = Math.max(1, 1.1 * dpr);
    for (const [a, b] of edges) {
      const k = Math.min(on(a), on(b));
      if (k <= 0.01) continue;
      ctx.strokeStyle = `rgba(240, 210, 165, ${(0.28 * k).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(proj[a][0], proj[a][1]);
      ctx.lineTo(proj[a][0] + (proj[b][0] - proj[a][0]) * k, proj[a][1] + (proj[b][1] - proj[a][1]) * k);
      ctx.stroke();
    }

    for (let i = 0; i < N; i++) {
      const k = on(i);
      if (k <= 0.01) continue;
      const r = (nodes[i][5] * 24 * dpr / proj[i][2]) * k;
      ctx.drawImage(sprites[nodes[i][4]], proj[i][0] - r, proj[i][1] - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function loop(now) {
    raf = 0;
    if (!active || document.hidden) return;
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
    lastT = now;
    if (growth < 1) growth = Math.min(1, growth + dt * 0.36);
    if (!drag && !reducedMotion) {
      yaw += vyaw * dt;
      vyaw += (0.14 - vyaw) * Math.min(1, dt * 2.2);
    }
    draw(now * 0.001);
    if (!reducedMotion) raf = requestAnimationFrame(loop);
  }

  const io = new IntersectionObserver((entries) => {
    active = entries[0].isIntersecting;
    if (active) {
      resize();
      lastT = performance.now();
      if (reducedMotion) draw(0);
      else if (!raf) raf = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }, { threshold: 0.05 });
  io.observe(canvas);
}
