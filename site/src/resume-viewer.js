// The résumé, in a popup with its own controls (zoom, fit, download, print, open).
// Renders the PDF with PDF.js so it looks the same in every browser (iOS included),
// and keeps the PDF's own links clickable. Falls back to the browser's viewer if PDF.js can't load.

const PDF_URL = './resume/JakeMaly.pdf';
const FILE_NAME = 'Jake-Maly-Resume.pdf';
const UPDATED = 'Updated Dec 30, 2026';
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
const WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

let dlg = null;
let els = {};
let pdfPage = null;
let pdfFailed = false;
let fitScale = 1;
let scale = 1;
let mode = 'fit'; // 'fit' | 'manual'
let renderT = null;
let renderTask = null;
let opts = {};

const ICON = {
  minus: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  plus: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  down: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8m0 0-3.2-3.2M8 10.5l3.2-3.2M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  print: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 6V2.5h7V6M4.5 11.5h-2v-5h11v5h-2M4.5 9.5h7v4h-7z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  open: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5M12 9.5v4H2.5V4H6.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  close: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
};

function build() {
  dlg = document.createElement('dialog');
  dlg.className = 'rv';
  dlg.setAttribute('aria-labelledby', 'rv-title');
  dlg.innerHTML = `
    <div class="rv-bar">
      <div class="rv-title"><b id="rv-title">Résumé</b><span>${UPDATED}, one page</span></div>
      <div class="rv-zoom" role="group" aria-label="Zoom">
        <button type="button" data-rv="out" aria-label="Zoom out" title="Zoom out (−)">${ICON.minus}</button>
        <button type="button" data-rv="fit" class="rv-pct" aria-label="Fit to the window" title="Fit to the window (0)">Fit</button>
        <button type="button" data-rv="in" aria-label="Zoom in" title="Zoom in (+)">${ICON.plus}</button>
      </div>
      <div class="rv-acts">
        <a class="rv-btn rv-primary" href="${PDF_URL}" download="${FILE_NAME}">${ICON.down}<span>Download</span></a>
        ${FINE ? `<button type="button" class="rv-btn" data-rv="print">${ICON.print}<span>Print</span></button>` : ''}
        <a class="rv-btn rv-open" href="${PDF_URL}" target="_blank" rel="noopener" title="Open the PDF in a new tab">${ICON.open}<span>Open PDF</span></a>
        <button type="button" class="rv-x" data-rv="close" aria-label="Close the résumé">${ICON.close}</button>
      </div>
    </div>
    <div class="rv-stage" tabindex="0" aria-label="Résumé page">
      <div class="rv-page">
        <canvas aria-hidden="true"></canvas>
        <div class="rv-links"></div>
        <div class="rv-load" aria-live="polite">Loading the résumé…</div>
      </div>
    </div>`;
  document.body.appendChild(dlg);
  els = {
    stage: dlg.querySelector('.rv-stage'),
    page: dlg.querySelector('.rv-page'),
    canvas: dlg.querySelector('canvas'),
    links: dlg.querySelector('.rv-links'),
    load: dlg.querySelector('.rv-load'),
    pct: dlg.querySelector('.rv-pct'),
  };

  dlg.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rv]');
    if (b) {
      const a = b.dataset.rv;
      if (a === 'in') zoomBy(1.2);
      else if (a === 'out') zoomBy(1 / 1.2);
      else if (a === 'fit') setFit();
      else if (a === 'print') printPdf();
      else if (a === 'close') close();
      return;
    }
    // a click on the dimmed backdrop (outside the sheet) closes
    if (e.target === dlg) close();
  });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomBy(1.2); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomBy(1 / 1.2); }
    else if (e.key === '0') { e.preventDefault(); setFit(); }
  });
  // pinch on a trackpad (ctrl + wheel) zooms the page, not the browser
  els.stage.addEventListener('wheel', (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    zoomBy(Math.exp(-e.deltaY * 0.01));
  }, { passive: false });
  addEventListener('resize', () => { if (dlg.open) layout(); });
}

async function loadPdf() {
  if (pdfPage || pdfFailed) return;
  try {
    const pdfjs = await import(PDFJS);
    pdfjs.GlobalWorkerOptions.workerSrc = WORKER;
    const doc = await pdfjs.getDocument(PDF_URL).promise;
    pdfPage = await doc.getPage(1);
    const annots = await pdfPage.getAnnotations();
    pdfPage.__links = annots.filter((a) => a.subtype === 'Link' && a.url);
  } catch (err) {
    pdfFailed = true;
    // fall back to the browser's own PDF viewer
    els.page.classList.add('native');
    els.page.innerHTML = `<object data="${PDF_URL}#view=FitH" type="application/pdf" aria-label="Jake Maly's résumé (PDF)"><p class="rv-load">Your browser can't show the PDF here. <a href="${PDF_URL}" download="${FILE_NAME}">Download it</a> instead.</p></object>`;
    dlg.querySelector('.rv-zoom').hidden = true;
  }
}

function stageWidth() {
  const cs = getComputedStyle(els.stage);
  return els.stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
}

function layout() {
  if (!pdfPage) return;
  const base = pdfPage.getViewport({ scale: 1 });
  const w = Math.min(stageWidth(), 920);
  fitScale = w / base.width;
  if (mode === 'fit') scale = fitScale;
  paint(true);
}

function zoomBy(f) {
  if (!pdfPage) return;
  const st = els.stage;
  // keep the point at the middle of the view in the middle while zooming
  const cx = (st.scrollLeft + st.clientWidth / 2) / Math.max(1, st.scrollWidth);
  const cy = (st.scrollTop + st.clientHeight / 2) / Math.max(1, st.scrollHeight);
  scale = Math.min(fitScale * 3.2, Math.max(fitScale * 0.5, scale * f));
  mode = Math.abs(scale - fitScale) < 0.01 ? 'fit' : 'manual';
  paint(false);
  st.scrollLeft = cx * st.scrollWidth - st.clientWidth / 2;
  st.scrollTop = cy * st.scrollHeight - st.clientHeight / 2;
}

function setFit() {
  mode = 'fit';
  scale = fitScale;
  paint(false);
  els.stage.scrollTo({ top: 0, left: 0 });
}

function paint(now) {
  const vp = pdfPage.getViewport({ scale });
  // size the page right away (the old bitmap stretches), then redraw it sharp
  els.page.style.width = `${vp.width}px`;
  els.page.style.height = `${vp.height}px`;
  els.canvas.style.width = `${vp.width}px`;
  els.canvas.style.height = `${vp.height}px`;
  els.stage.classList.toggle('zoomed', mode === 'manual' && scale > fitScale + 0.01);
  els.pct.textContent = mode === 'fit' ? 'Fit' : `${Math.round((scale / fitScale) * 100)}%`;
  els.links.innerHTML = (pdfPage.__links || []).map((a) => {
    const [x1, y1, x2, y2] = vp.convertToViewportRectangle(a.rect);
    const l = Math.min(x1, x2), t = Math.min(y1, y2);
    const label = a.url.replace(/^mailto:/, '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    const mail = a.url.startsWith('mailto:');
    return `<a class="no-arrow" href="${a.url}" ${mail ? '' : 'target="_blank" rel="noopener noreferrer"'} style="left:${l}px;top:${t}px;width:${Math.abs(x2 - x1)}px;height:${Math.abs(y2 - y1)}px" title="${mail ? 'Email' : 'Opens in a new tab'}: ${label}"><span class="sr-new-tab">${label}${mail ? '' : ' (opens in a new tab)'}</span></a>`;
  }).join('');
  clearTimeout(renderT);
  renderT = setTimeout(render, now ? 0 : 140);
}

async function render() {
  if (!pdfPage) return;
  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  const vp = pdfPage.getViewport({ scale: scale * dpr });
  const c = els.canvas;
  if (renderTask) { try { renderTask.cancel(); } catch {} }
  const off = document.createElement('canvas');
  off.width = Math.floor(vp.width);
  off.height = Math.floor(vp.height);
  renderTask = pdfPage.render({ canvasContext: off.getContext('2d'), viewport: vp });
  try {
    await renderTask.promise;
  } catch {
    return; // cancelled by a newer zoom
  }
  c.width = off.width;
  c.height = off.height;
  c.getContext('2d').drawImage(off, 0, 0);
  els.load.hidden = true;
  els.page.classList.add('ready');
}

function printPdf() {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  f.src = PDF_URL;
  f.onload = () => {
    try { f.contentWindow.focus(); f.contentWindow.print(); } catch { window.open(PDF_URL, '_blank', 'noopener'); }
    setTimeout(() => f.remove(), 60000);
  };
  document.body.appendChild(f);
}

export async function openResume(o = {}) {
  opts = o;
  if (!dlg) build();
  if (dlg.open) return;
  dlg.classList.toggle('rv-pagemode', Boolean(o.page));
  const x = dlg.querySelector('.rv-x');
  x.setAttribute('aria-label', o.page ? 'Back to the site' : 'Close the résumé');
  dlg.showModal();
  if (!RM) dlg.animate?.([{ opacity: 0, transform: 'translateY(14px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
  document.documentElement.classList.add('rv-lock');
  if (location.hash !== '#resume' && !o.page) history.pushState({ resume: 1 }, '', '#resume');
  await loadPdf();
  mode = 'fit';
  layout();
  dlg.querySelector('.rv-primary').focus({ preventScroll: true });
}

let closing = false;
export function close(fromPop = false) {
  if (!dlg || !dlg.open || closing) return;
  if (opts.page) {
    location.href = './index.html?skip';
    return;
  }
  closing = true;
  let finished = false;
  const done = () => {
    if (finished) return;
    finished = true;
    closing = false;
    dlg.close();
    document.documentElement.classList.remove('rv-lock');
  };
  // step back off the #resume entry we pushed, so Back after closing leaves the page instead of doing nothing
  if (!fromPop && location.hash === '#resume') {
    if (history.state?.resume) history.back();
    else history.replaceState(null, '', location.pathname + location.search);
  }
  if (RM || !dlg.animate) done();
  else {
    dlg.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(10px) scale(.99)' }], { duration: 180, easing: 'ease-in' }).finished.then(done, done);
    setTimeout(done, 260); // never leave a dead dialog up if the animation stalls
  }
  opts.onClose?.();
}

export function isOpen() {
  return Boolean(dlg && dlg.open);
}

addEventListener('popstate', () => {
  if (isOpen() && location.hash !== '#resume') close(true);
});
