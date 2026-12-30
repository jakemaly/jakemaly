/* A short switch click on every key press: two bursts of filtered noise, no audio file. */
const toggle = document.querySelector('#sound');
let on = localStorage.getItem('sound') !== 'off';
let ctx, noise;

function burst(at, freq, gain) {
  const src = ctx.createBufferSource();
  const band = ctx.createBiquadFilter();
  const vol = ctx.createGain();
  src.buffer = noise;
  band.type = 'bandpass';
  band.frequency.value = freq;
  band.Q.value = 1.4;
  vol.gain.setValueAtTime(gain, at);
  vol.gain.exponentialRampToValueAtTime(0.001, at + 0.018);
  src.connect(band).connect(vol).connect(ctx.destination);
  src.start(at);
  src.stop(at + 0.02);
}

export function click(level = 1) {
  if (!on || !matchMedia('(hover: hover)').matches) return; // desktop only: phones have no toggle
  if (!ctx) {
    ctx = new AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.02, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  ctx.resume();
  burst(ctx.currentTime, 4200, 0.16 * level);
  burst(ctx.currentTime + 0.012, 1900, 0.1 * level);
}

const label = () => toggle?.setAttribute('aria-pressed', String(on));
toggle?.addEventListener('click', () => {
  on = !on;
  localStorage.setItem('sound', on ? 'on' : 'off');
  label();
  click();
});
label();

// like a clicky switch: a click going down, a softer one coming back up
let held = false;
addEventListener('pointerdown', (e) => {
  held = e.button === 0 && e.pointerType === 'mouse' && !!e.target.closest('a, button:not(#sound)');
  if (held) click();
});
addEventListener('pointerup', () => {
  if (held) click(0.45);
  held = false;
});
