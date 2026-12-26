// Every link that leaves the site opens in a new tab and wears an ↗.
// Static markup already carries class="ext" target="_blank"; this catches anything rendered later.
const HOSTS = new Set([location.host, 'jakemaly.me', 'www.jakemaly.me']);

function isOutbound(a) {
  const href = a.getAttribute('href');
  if (!href || !/^https?:\/\//i.test(href)) return false;
  try {
    return !HOSTS.has(new URL(href).host);
  } catch {
    return false;
  }
}

function mark(a) {
  if (a.dataset.extDone || !isOutbound(a)) return;
  a.dataset.extDone = '1';
  a.target = '_blank';
  const rel = new Set((a.rel || '').split(/\s+/).filter(Boolean));
  rel.add('noopener');
  rel.add('noreferrer');
  a.rel = [...rel].join(' ');
  // strip a hand-typed arrow so there is never a double ↗
  const walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
  let last = null;
  while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) last = walker.currentNode;
  if (last && /↗\s*$/.test(last.nodeValue)) last.nodeValue = last.nodeValue.replace(/\s*↗\s*$/, '');
  a.classList.add('ext');
  if (!a.querySelector('.sr-new-tab')) {
    const s = document.createElement('span');
    s.className = 'sr-new-tab';
    s.textContent = ' (opens in a new tab)';
    a.appendChild(s);
  }
}

export function markOutbound(root = document) {
  root.querySelectorAll('a[href]').forEach(mark);
}

const style = document.createElement('style');
style.textContent = `
a.ext::after { content: "\\2197"; display: inline-block; margin-left: .22em; font-size: .86em; line-height: 1; text-decoration: none; transform: translateY(-.04em); transition: transform .2s ease; }
a.ext:hover::after { transform: translate(.12em, -.16em); }
a.ext.no-arrow::after { content: none; }
.sr-new-tab { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;
document.head.appendChild(style);

markOutbound();
new MutationObserver((muts) => {
  for (const m of muts) m.addedNodes.forEach((n) => { if (n.nodeType === 1) (n.matches?.('a[href]') ? mark(n) : markOutbound(n)); });
}).observe(document.documentElement, { childList: true, subtree: true });
