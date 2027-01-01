/* Interface sounds, synthesized with Web Audio (no audio files).
   Recipes and mixing copied from mitools.site, which uses Cuelume (MIT, github.com/danielwh2/cuelume).
   Buttons (every link except cards) play "scan" on click. Cards play "release" on mouse hover. */

const RECIPES = {
  scan: {
    gain: .4,
    layers: [
      { kind: 'tone', wave: 'sine', freq: 740,  attack: .002, decay: .055, peak: .05 },
      { kind: 'tone', wave: 'sine', freq: 1110, offset: .045, attack: .002, decay: .055, peak: .045 },
      { kind: 'tone', wave: 'sine', freq: 1665, offset: .09,  attack: .002, decay: .07,  peak: .04 },
    ],
    shimmer: { delay: .065, feedback: .16, wet: .1, lowpass: 4200 },
  },
  release: {
    gain: .4,
    layers: [
      { kind: 'noise', filter: 'bandpass', freq: 4600, q: 1.8, attack: .001, decay: .016, peak: .12 },
      { kind: 'tone', wave: 'sine', freq: 3200, offset: .006, attack: .001, decay: .05, peak: .02 },
    ],
  },
};

const HOVER_GAP = 150;   // ms between hover sounds, so sweeping across cards stays calm
const fineMouse = matchMedia('(hover:hover) and (pointer:fine)');

let ac, master, noise, lastHover = -Infinity;

function audio() {
  if (ac) return ac;
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return null;
  ac = new AC();
  master = ac.createGain();
  master.gain.value = 4;
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -8; comp.knee.value = 6; comp.ratio.value = 12;
  comp.attack.value = .002; comp.release.value = .08;
  master.connect(comp).connect(ac.destination);
  // One second of white noise, reused from a random offset on every play
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ac;
}

function envelope(layer, t) {
  const g = ac.createGain();
  g.gain.setValueAtTime(1e-4, t);
  g.gain.exponentialRampToValueAtTime(layer.peak, t + layer.attack);
  g.gain.exponentialRampToValueAtTime(1e-4, t + layer.attack + layer.decay);
  return g;
}

function render(r) {
  const now = ac.currentTime, bus = ac.createGain();
  bus.gain.value = r.gain;
  bus.connect(master);
  const extra = [];
  let tail = 0;
  if (r.shimmer) {
    const { delay, feedback, wet, lowpass } = r.shimmer;
    const dl = ac.createDelay(1), lp = ac.createBiquadFilter(), fb = ac.createGain(), out = ac.createGain();
    dl.delayTime.value = delay; lp.type = 'lowpass'; lp.frequency.value = lowpass;
    fb.gain.value = feedback; out.gain.value = wet;
    bus.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(out); out.connect(master);
    extra.push(dl, lp, fb, out);
    tail = delay * (1 + Math.ceil(Math.log(.001) / Math.log(feedback)));   // until the echo drops below -60 dB
  }
  let end = 0;
  for (const l of r.layers) {
    const t = now + (l.offset ?? 0), len = l.attack + l.decay + .05;
    end = Math.max(end, (l.offset ?? 0) + len);
    let src;
    if (l.kind === 'tone') {
      src = ac.createOscillator();
      src.type = l.wave;
      src.frequency.setValueAtTime(l.freq, t);
      src.connect(envelope(l, t)).connect(bus);
      src.start(t);
    } else {
      src = ac.createBufferSource();
      src.buffer = noise;
      const f = ac.createBiquadFilter();
      f.type = l.filter; f.frequency.value = l.freq; f.Q.value = l.q;
      src.connect(f).connect(envelope(l, t)).connect(bus);
      src.start(t, Math.random() * (1 - len));
    }
    src.stop(t + len);
  }
  setTimeout(() => { bus.disconnect(); for (const n of extra) n.disconnect(); }, (end + tail + .05) * 1000);
}

function play(name) {
  // Browsers block audio until the visitor has clicked or typed; stay silent until then
  if (navigator.userActivation?.hasBeenActive === false || !audio()) return;
  const r = RECIPES[name];
  if (ac.state === 'running') render(r);
  else ac.resume().then(() => { if (ac.state === 'running') render(r); }, () => {});
}

document.addEventListener('click', e => {
  const a = e.target.closest?.('a');
  if (a && !a.classList.contains('card')) play('scan');
}, true);

// pointerenter does not bubble; capture sees it for every element entered
document.addEventListener('pointerenter', e => {
  if (e.pointerType !== 'mouse' || !fineMouse.matches || !e.target.classList?.contains('card')) return;
  if (e.target.contains(e.relatedTarget)) return;
  const t = performance.now();
  if (t - lastHover < HOVER_GAP) return;
  lastHover = t;
  play('release');
}, true);
