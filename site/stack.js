/* The cards open the details behind each chip. */
export function mountStack(root) {
  if (!root) return;
  cards(root);
}

/* One small card, opened by hover, focus or tap, on whatever carries data-pop. */
function cards(root) {
  let open = null, pinned = false, timer = 0;
  const close = () => { if (open) open.hidden = true; open = null; pinned = false; };
  function show(trigger) {
    const card = document.getElementById(trigger.dataset.pop);
    clearTimeout(timer);
    if (open && open !== card) open.hidden = true;
    open = card; card.hidden = false;
    /* a device's card hangs under its name; a small key's sits above it */
    const anchor = trigger;
    const r = anchor.getBoundingClientRect(), o = root.getBoundingClientRect();
    const below = r.top - card.offsetHeight - 80 < 0;
    /* keys can sit left of the section, in the margin column */
    const min = Math.min(0, anchor.parentElement.getBoundingClientRect().left - o.left);
    card.style.left = `${Math.max(min, Math.min(o.width - card.offsetWidth, r.left - o.left + r.width / 2 - card.offsetWidth / 2))}px`;
    card.style.top = `${below ? r.bottom - o.top + 8 : r.top - o.top - card.offsetHeight - 8}px`;
  }
  const leave = () => { if (!pinned) timer = setTimeout(close, 180); };
  for (const el of root.querySelectorAll('[data-pop]')) {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { pinned = false; show(el); } });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') leave(); });
    el.addEventListener('focusin', () => show(el));
    el.addEventListener('click', (e) => { e.stopPropagation(); show(el); pinned = true; });
  }
  for (const card of root.querySelectorAll('.pop')) {
    card.addEventListener('pointerenter', () => clearTimeout(timer));
    card.addEventListener('pointerleave', leave);
    card.addEventListener('click', (e) => e.stopPropagation());
  }
  document.addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}
