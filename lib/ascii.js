/*
  The ramp renderer from the tree studies, as a module any scene can use.
  scene -> small render target (4x6 samples per cell) -> luminance -> ' .:-=+*#%@' from a glyph atlas.
  Objects on layer 1 are drawn in the accent colour (an id pass, so the accent follows the object, not its shading).
*/
import * as THREE from 'three';

export const RAMP = [...' .:-=+*#%@'];
const SRGB = new Uint8Array(256).map((_, i) => Math.round(255*Math.pow(i/255, 1/2.2)));
const ID_MAT = new THREE.MeshBasicMaterial({color: 0xffffff});

export function rng(seed){ let x = seed >>> 0 || 1; return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0)/4294967296 }

export class Ascii {
  constructor(renderer, ctx, mono = 'ui-monospace, "SF Mono", Menlo, monospace'){
    this.r = renderer; this.ctx = ctx; this.mono = mono;
    this.atlases = new Map(); this.LV = {lo: .05, hi: .6};
    this.gcan = document.createElement('canvas'); this.gctx = this.gcan.getContext('2d');
  }
  get dpr(){ return this.ctx.canvas.width/this.ctx.canvas.clientWidth || 1 }
  reset(){ this.atlases.clear(); this.LV = {lo: .05, hi: .6} }
  atlas(fs, ink, acc){
    const d = this.dpr, key = `${fs}|${ink}|${acc}|${d}`; if (this.atlases.has(key)) return this.atlases.get(key);
    const c = this.ctx; c.save(); c.font = `${fs}px ${this.mono}`; const cw0 = c.measureText('M').width; c.restore();
    const ch0 = Math.round(fs*1.25), cw = Math.ceil(cw0*d), ch = Math.ceil(ch0*d);
    const a = document.createElement('canvas'); a.width = cw*RAMP.length; a.height = ch*2;
    const x = a.getContext('2d'); x.font = `${fs*d}px ${this.mono}`; x.textBaseline = 'top';
    [ink, acc].forEach((col, r) => { x.fillStyle = col; RAMP.forEach((g, i) => x.fillText(g, i*cw, r*ch + (ch - fs*d)/2)) });
    const A = {a, cw, ch, cw0, ch0}; this.atlases.set(key, A); return A;
  }
  read(scene, camera, w, h, aspect){
    if (!this.rt || this.rt.width !== w || this.rt.height !== h){
      this.rt?.dispose(); this.rtId?.dispose();
      this.rt = new THREE.WebGLRenderTarget(w, h); this.rtId = new THREE.WebGLRenderTarget(w, h);
      this.px = new Uint8Array(w*h*4); this.pxId = new Uint8Array(w*h*4);
    }
    // aim the camera at this aspect for the pass, then put it back
    const saved = camera.isOrthographicCamera ? [camera.left, camera.right] : camera.aspect;
    if (camera.isOrthographicCamera){ const hh = (camera.top - camera.bottom)/2, cx = (camera.left + camera.right)/2; camera.left = cx - hh*aspect; camera.right = cx + hh*aspect }
    else camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const r = this.r, prevT = r.getRenderTarget(), prevTM = r.toneMapping, prevBg = scene.background;
    r.setRenderTarget(this.rt); r.render(scene, camera); r.readRenderTargetPixels(this.rt, 0, 0, w, h, this.px);
    const mask = camera.layers.mask; scene.overrideMaterial = ID_MAT; scene.background = null; camera.layers.set(1);
    const cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(); r.setClearColor(0x000000, 1);
    r.setRenderTarget(this.rtId); r.clear(); r.render(scene, camera); r.readRenderTargetPixels(this.rtId, 0, 0, w, h, this.pxId);
    r.setClearColor(cc, ca); camera.layers.mask = mask; scene.overrideMaterial = null; scene.background = prevBg; r.setRenderTarget(prevT); r.toneMapping = prevTM;
    if (camera.isOrthographicCamera){ camera.left = saved[0]; camera.right = saved[1] } else camera.aspect = saved;
    camera.updateProjectionMatrix();
  }
  /* draw scene into rectangle R of the 2D canvas. Returns the cell size. */
  pass(scene, camera, R, fs, o = {}){
    const {ink = '#ece8df', acc = '#c8463d', fade = 1, inv = false, floor = .03, gamma = 1.1, contrast = 1, cut = 0, cutHi = 2} = o;
    const A = this.atlas(fs, ink, acc), c = Math.max(1, Math.floor(R.w/A.cw0)), r = Math.max(1, Math.floor(R.h/A.ch0));
    const w = c*4, h = r*6; this.read(scene, camera, w, h, (c*A.cw0)/(r*A.ch0));
    const px = this.px, pxId = this.pxId, n = c*r, L = new Float32Array(n), AC = new Uint8Array(n), vals = [];
    for (let y = 0; y < r; y++) for (let x = 0; x < c; x++){
      let l = 0, cov = 0;
      for (let sy = 0; sy < 6; sy++) for (let sx = 0; sx < 4; sx++){
        const i = (((h-1)-(y*6+sy))*w + x*4+sx)*4;
        l += (.2126*SRGB[px[i]] + .7152*SRGB[px[i+1]] + .0722*SRGB[px[i+2]])/255; cov += pxId[i] > 127 }
      L[y*c+x] = l/24; AC[y*c+x] = cov > 8; if (l/24 > floor) vals.push(l/24);
    }
    const LV = this.LV;
    if (vals.length > 30){ vals.sort((a, b) => a - b);   // levels stretch, eased so the image never pumps
      LV.lo += (vals[Math.floor(vals.length*.04)]*.8 - LV.lo)*.25; LV.hi += (vals[Math.floor(vals.length*.996)] - LV.hi)*.25 }
    const ctx = this.ctx, d = this.dpr, ox = R.x + (R.w - c*A.cw0)/2, oy = R.y + (R.h - r*A.ch0)/2;
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < n; i++){
      if (L[i] <= floor) continue;
      let v = Math.pow(Math.min(1, Math.max(0, ((L[i] - LV.lo)/(LV.hi - LV.lo) - .5)*contrast + .5)), gamma);
      if ((v < cut || v > cutHi) && !AC[i]) continue; if (inv) v = 1.08 - v;
      const gi = Math.max(1, Math.min(RAMP.length - 1, Math.round(.6 + v*(RAMP.length - 1.6))));
      ctx.globalAlpha = AC[i] ? fade : fade*(.5 + .5*Math.round(v*3)/3);
      ctx.drawImage(A.a, gi*A.cw, AC[i]*A.ch, A.cw, A.ch, ox + (i % c)*A.cw0, oy + ((i/c) | 0)*A.ch0, A.cw/d, A.ch/d);
    }
    ctx.globalAlpha = 1;
    return {cw: A.cw0, ch: A.ch0, cols: c, rows: r, ox, oy};
  }
  /* rows of R slip sideways by whole cells: the PixGlyph shudder */
  shudder(R, amp, cw, ch, seed){
    const ctx = this.ctx, cv = ctx.canvas, rr = rng(seed), d = this.dpr, nb = 2 + (rr()*3 | 0), g = this.gcan;
    if (g.width !== cv.width || g.height !== cv.height){ g.width = cv.width; g.height = cv.height }
    this.gctx.clearRect(0, 0, g.width, g.height); this.gctx.drawImage(cv, 0, 0);
    for (let b = 0; b < nb; b++){
      const hh = ch*(1 + (rr()*5 | 0)), y = R.y + Math.floor(rr()*R.h/ch)*ch, dx = Math.round((rr()*2 - 1)*4*amp)*cw; if (!dx) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(R.x, y, R.w, hh); ctx.clip(); ctx.clearRect(R.x, y, R.w, hh);
      ctx.drawImage(g, R.x*d, y*d, R.w*d, hh*d, R.x + dx, y, R.w, hh); ctx.restore();
    }
  }
}

/* The intro clock shared by every concept: glyphs resolve 8x -> 4x -> 2x -> 1x; each step lands with one negative
   frame and a shudder that decays over four frames. */
export class Resolve {
  constructor(steps = [8, 4, 2, 1], dur = 1.4){ this.steps = steps; this.dur = dur; this.last = -1; this.kickAt = -99; this.fc = 0; this.seed = 1; this.amp = 1; this.inv = 0 }
  kick(amp = 1, inv = 1){ this.kickAt = this.fc; this.seed = (Math.random()*1e9) >>> 0; this.amp = amp; this.inv = inv }
  tick(s, rm){
    this.fc++; const k = Math.min(1, s/this.dur), step = Math.min(this.steps.length - 1, Math.floor(k*(this.steps.length - 1) + .001));
    if (!rm && step !== this.last && this.last >= 0) this.kick(1, step === this.steps.length - 1 ? 2 : 1);
    this.last = step; const n = this.fc - this.kickAt;
    return { k, scale: this.steps[step], inv: !rm && n < this.inv, shake: !rm && n < 4 ? this.amp*[1, .7, .4, .2][n] : 0, seed: this.seed + n };
  }
}
