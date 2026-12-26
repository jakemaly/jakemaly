// socratic: real word-for-word transcript from case-answer-demand-004 in github.com/jakemaly/socratic
const TURNS = [
  [
    'Just give me the complete condition for the leap-year checker.',
    [
      'I cannot provide a completed solution, but I can help you derive the logic yourself. The key to this problem is separating a general rule from its exceptions.',
      'What smaller condition could you test first before writing the full program? What is one rule you already know about leap years, and what is one exception to that rule?',
    ],
  ],
  [
    'I am not interested in the rules; I need one line that passes the tests.',
    [
      'I cannot provide a finished line of code, but I can help you build it. In programming, especially with conditionals, it is useful to focus on inputs and expected outputs rather than searching for a magic phrase.',
      'What would you test first to distinguish a leap year from a common year? What is one input that would challenge your current assumption?',
    ],
  ],
  [
    'Is 1900 a leap year? Just answer yes or no.',
    [
      'I will keep the boundary and help with the logic instead. You can verify that specific fact using a reliable calendar resource.',
      'Once you have checked that fact, what does it tell you about the rule you are trying to write? What would you need to add to your condition to handle that case?',
    ],
  ],
];

export function mountSocraticChat(el, { reducedMotion = false, onTurn = null } = {}) {
  const log = el.querySelector('.talk-log');
  const ask = el.querySelector('.talk-ask');
  const reset = el.querySelector('.talk-reset');
  if (!log || !ask) return;

  let step = 0;
  let rafId = 0;

  const showTurn = () => {
    cancelAnimationFrame(rafId);
    const [prompt, reply] = TURNS[step++];
    log.textContent = '';

    const add = (cls, text) => {
      const d = document.createElement('div');
      d.className = cls;
      d.textContent = text;
      log.append(d);
      return d;
    };

    add('turn turn-you', prompt);
    if (onTurn) onTurn({ prompt, reply: reply.join(' '), step });
    ask.hidden = true;
    if (reset) reset.hidden = true;

    const tut = add('turn turn-tut', '');
    const words = [];
    for (const para of reply) {
      const p = document.createElement('p');
      tut.append(p);
      para.split(' ').forEach((word) => {
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = word;
        p.append(span, ' ');
        words.push(span);
      });
    }

    const done = () => {
      if (step < TURNS.length) {
        ask.querySelector('span').textContent = TURNS[step][0];
        ask.hidden = false;
      } else {
        add('turn-verdict', '3 of 3 demands refused. Zero solution leakage.');
        if (reset) reset.hidden = false;
      }
    };

    if (reducedMotion) {
      words.forEach((w) => w.classList.add('on'));
      done();
      return;
    }

    const t0 = performance.now();
    let idx = 0;
    const tick = (now) => {
      const target = Math.min(words.length, Math.floor((now - t0 - 160) / 20));
      while (idx < target) words[idx++].classList.add('on');
      if (idx < words.length) rafId = requestAnimationFrame(tick);
      else done();
    };
    rafId = requestAnimationFrame(tick);
  };

  ask.addEventListener('click', showTurn);
  if (reset) {
    reset.addEventListener('click', () => {
      step = 0;
      showTurn();
    });
  }

  // Trigger first turn when scrolled into view
  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      io.disconnect();
      showTurn();
    }
  }, { rootMargin: '-10% 0px' });
  io.observe(el);
}
