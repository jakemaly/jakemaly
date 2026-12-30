import { mountStack } from './stack.js';
import { mountForwardpass } from './forwardpass.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- projects ---------- */
const feats = document.querySelector('.feats');
const ids = ['acacia', 'tutor', 'o12'];
const show = document.createElement('div'); show.className = 'lap-show';
show.innerHTML = `<div class="lap-col"><div class="lap"><div class="lid"><div class="screen">${ids.map(() => '<div class="pane"><div class="pix"></div></div>').join('')}</div></div><div class="base"></div></div></div><div class="steps"></div>`;
feats.prepend(show);
const panes = [...show.querySelectorAll('.pane')];
const pix = [...show.querySelectorAll('.pix')];
const steps = ids.map((id, i) => {
  const art = document.getElementById('p-' + id);
  const body = art.querySelector('.feat-body');
  pix[i].append(art.querySelector('.frame').firstElementChild);
  const step = Object.assign(document.createElement('article'), { className: 'step', id: 'p-' + id });
  art.remove(); step.append(body); show.querySelector('.steps').append(step);
  return step;
});
const lap = show.querySelector('.lap');
const screen_ = show.querySelector('.screen');
const tall = matchMedia('(max-aspect-ratio: 1/1)');
/* keep the laptop centred beside the words, whatever height it ends up */
function sit() {
  screen_.style.setProperty('--s', screen_.clientWidth / 640);
  if (tall.matches) { lap.style.top = lap.style.marginTop = lap.style.marginBottom = ''; return; }
  const nav = document.querySelector('.nav').offsetHeight;
  lap.style.top = Math.max(nav + 12, (innerHeight + nav - lap.offsetHeight) / 2) + 'px';
  const room = (step) => Math.max(0, step.offsetHeight / 2 - lap.offsetHeight / 2) + 'px';
  lap.style.marginTop = room(steps[0]);
  lap.style.marginBottom = room(steps.at(-1));
}
new ResizeObserver(sit).observe(lap);
addEventListener('resize', sit);
let now = -1, open = false;
function place() {
  const vh = innerHeight, phone = tall.matches;
  const from = phone ? 1.0 : .94, span = phone ? .3 : .36;
  const p = steps.map((s, i) => {
    if (!i) return 1;
    const r = s.firstElementChild.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (vh * from - (r.top + r.height / 2)) / (vh * span)));
    return reduce ? +(t > .5) : t * t * (3 - 2 * t);
  });
  panes.forEach((pane, i) => {
    const over = p[i + 1] ?? 0;
    pane.style.transform = `translateY(${(1 - p[i]) * 101}%) scale(${1 - over * .07})`;
    pane.style.filter = over ? `brightness(${1 - over * .55})` : '';
  });
  const top = p.reduce((a, v, i) => v > .5 ? i : a, 0);
  if (top !== now) {
    now = top;
    steps.forEach((s, i) => s.classList.toggle('now', i === top));
    panes.forEach((pane, i) => { const v = pane.querySelector('video'); if (!v) return; if (i === top && open) v.play().catch(() => {}); else v.pause(); });
  }
}
addEventListener('scroll', place, { passive: true });
addEventListener('resize', place);
place();
new IntersectionObserver(([en], io) => {
  if (!en.isIntersecting) return; io.disconnect();
  open = true; lap.classList.add('open'); panes[now].querySelector('video')?.play().catch(() => {});
}, { threshold: .4 }).observe(lap);

/* ---------- more projects ---------- */
const pics = { socratic: 'socratic-pipeline.webp', mementos: 'mementos-poster.jpg', ringsync: 'rings.webp' };
for (const li of document.querySelectorAll('.index li')) {
  const name = li.querySelector('h4').textContent.trim();
  const box = document.createElement('span'); box.className = 'pic' + (name === 'mementos' ? ' fill' : '');
  const img = Object.assign(new Image(), { alt: '', loading: 'lazy', src: './media/' + pics[name] });
  box.append(img); li.prepend(box);
}

/* ---------- top of page. ?top=plain to compare ---------- */
const top_ = new URLSearchParams(location.search).get('top') || 'board';
document.documentElement.dataset.top = top_;
if (top_ === 'board') {
  const board = Object.assign(document.createElement('div'), { className: 'board' });
  const pic = (cls, src, alt) => `<div class="${cls}"><img src="${src}" alt="${alt}"></div>`;
  board.innerHTML = pic('b-face', './media/IMG_2764.jpg', 'Jake in a doorway in the sun')
    + pic('b-world', './writing/media/r-world2.jpg', 'A Minecraft sunset')
    + pic('b-garden', './media/roses.jpg', 'Pink roses in a garden in evening sun')
    + pic('b-woods', './media/IMG_1979.jpg', 'Woods by a river in evening sun');
  document.querySelector('.hero').append(board);
  /* the words and the photos arrive together, once every photo can be painted */
  const ready = Promise.all([...board.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
  Promise.race([ready, new Promise((r) => setTimeout(r, 5000))]).then(() => {
    document.documentElement.classList.remove('intro');
    document.documentElement.classList.add('arrived');
  });

  const hero = document.querySelector('.hero'), name = hero.querySelector('.hero-name');
  const words = hero.querySelectorAll('.hero-name, .hero-lede > span, .hero-cta > *');
  function fit() {
    const h = hero.getBoundingClientRect(), n = name.getBoundingClientRect();
    const nav = document.querySelector('.nav').offsetHeight;
    const edge = n.left - h.left, stacked = matchMedia('(max-aspect-ratio: 1/1)').matches;
    /* the widest thing the words actually draw, not the width of their boxes */
    const textRight = Math.max(...[...words].map((e) => {
      if (e.closest('.hero-cta')) return e.getBoundingClientRect().right;
      const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right;
    })) - h.left;
    const left = stacked ? edge : textRight + Math.max(28, h.width * .035);
    const right = h.width - edge;
    const top = nav + (stacked ? 8 : 16);
    const bottom = stacked ? n.top - h.top - 20 : h.height - 24;
    const s = Math.floor(Math.max(0, Math.min(right - left, bottom - top, 960)));
    Object.assign(board.style, {
      width: s + 'px', height: s + 'px',
      left: (stacked ? (h.width - s) / 2 : right - s) + 'px',
      top: top + (bottom - top - s) / 2 + 'px',
    });
  }
  new ResizeObserver(fit).observe(hero);
  addEventListener('resize', fit);
  document.fonts.ready.then(fit);
  fit();
  /* the same photos are up here now */
  document.querySelector('#about .gallery').remove();
}

mountStack(document.querySelector('.stack'));
mountForwardpass(document.querySelector('.fpm'));
