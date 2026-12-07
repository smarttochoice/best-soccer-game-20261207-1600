// Sound, synthesised with WebAudio — no audio files, no network.
// Kick thump, referee whistle, goal cheer (noise swell) and UI clicks.
// Everything is guarded: with no user gesture yet the context stays
// suspended and every call is a safe no-op.
let ctx = null;
let muted = false;
let crowdGain = null;
let crowdSrc = null;

function ac() {
  if (muted) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

export function unlockAudio() { ac(); }

export function setMuted(m) {
  muted = m;
  if (crowdGain && ctx) crowdGain.gain.setTargetAtTime(m ? 0 : 0.05, ctx.currentTime, 0.1);
}

export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.15, slideTo = null) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(vol, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start(); o.stop(c.currentTime + dur);
}

// The kick: a short low thump.
export function sfxKick(power = 1) {
  tone(120, 0.09, 'triangle', 0.25 * Math.min(1, power));
  tone(70, 0.12, 'sine', 0.3 * Math.min(1, power), 45);
}

// The referee's whistle: two-tone peep.
export function sfxWhistle(long = false) {
  const c = ac();
  if (!c) return;
  const peep = (t0, dur) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(2350, t0);
    o.frequency.setValueAtTime(2650, t0 + dur / 2);
    g.gain.setValueAtTime(0.06, t0);
    g.gain.setValueAtTime(0.06, t0 + dur - 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0); o.stop(t0 + dur);
  };
  const now = c.currentTime;
  peep(now, 0.16);
  peep(now + 0.2, 0.16);
  if (long) peep(now + 0.4, 0.55);
}

// A goal: the crowd noise swells, then settles back to the murmur.
export function sfxCheer() {
  const c = ac();
  if (!c) return;
  startCrowdBed();
  if (!crowdGain) return;
  const t = c.currentTime;
  crowdGain.gain.cancelScheduledValues(t);
  crowdGain.gain.setValueAtTime(crowdGain.gain.value, t);
  crowdGain.gain.linearRampToValueAtTime(0.5, t + 0.15);
  crowdGain.gain.exponentialRampToValueAtTime(0.05, t + 3.2);
  tone(523, 0.5, 'sine', 0.06);
  tone(659, 0.5, 'sine', 0.06);
  tone(784, 0.7, 'sine', 0.07);
}

// The low crowd murmur bed, started once and left running quietly.
export function startCrowdBed() {
  const c = ac();
  if (!c || crowdSrc) return;
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
  crowdSrc = c.createBufferSource();
  crowdSrc.buffer = buf;
  crowdSrc.loop = true;
  const filt = c.createBiquadFilter();
  filt.type = 'lowpass';
  filt.frequency.value = 420;
  crowdGain = c.createGain();
  crowdGain.gain.value = muted ? 0 : 0.04;
  crowdSrc.connect(filt).connect(crowdGain).connect(c.destination);
  crowdSrc.start();
}

export function sfxClick() { tone(660, 0.05, 'square', 0.05); }
