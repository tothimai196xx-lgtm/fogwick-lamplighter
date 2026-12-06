// audio.js — all sound is synthesized with WebAudio: no audio files, no network.
// One clear job: make Fogwick answer back — clicks, chimes, flames, bells.

let actx = null;

function ctx() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
  }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ac.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noise(dur, vol, when = 0, low = 400) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = low;
  const g = ac.createGain();
  g.gain.setValueAtTime(vol || 0.1, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(ac.destination);
  src.start(t0);
}

// Every named sound in the game.
export function sfx(name) {
  if (window.__fogwickMuted) return;
  switch (name) {
    case 'click': tone(660, 0.07, 'triangle', 0.08); break;
    case 'pickup': tone(523, 0.1, 'sine', 0.12); tone(784, 0.14, 'sine', 0.12, 0.08); break;
    case 'drawer': noise(0.25, 0.12, 0, 900); tone(180, 0.2, 'sawtooth', 0.04, 0, 90); break;
    case 'oil': noise(0.5, 0.08, 0, 600); tone(320, 0.3, 'sine', 0.05, 0.1, 180); break;
    case 'door': tone(140, 0.3, 'triangle', 0.1, 0, 90); noise(0.2, 0.08, 0.05, 500); break;
    case 'unlock': tone(392, 0.08, 'square', 0.07); tone(523, 0.12, 'square', 0.07, 0.09); break;
    case 'light': noise(0.4, 0.14, 0, 2400); tone(880, 0.25, 'sine', 0.08, 0.05, 1320); break;
    case 'break': tone(220, 0.5, 'sawtooth', 0.1, 0, 70); noise(0.3, 0.1, 0, 300); break;
    case 'fail': tone(160, 0.25, 'sawtooth', 0.08, 0, 110); break;
    case 'bell': tone(1180, 1.4, 'sine', 0.14); tone(1760, 1.0, 'sine', 0.06, 0.02); tone(590, 1.8, 'sine', 0.1, 0.02); break;
    case 'talk': tone(440, 0.06, 'triangle', 0.05); tone(520, 0.06, 'triangle', 0.05, 0.07); break;
    case 'fanfare':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, i * 0.12));
      tone(1318, 0.9, 'sine', 0.1, 0.5);
      noise(0.8, 0.05, 0.5, 3000);
      break;
    default: tone(440, 0.08, 'triangle', 0.06);
  }
}

// Unlock the audio context on the first gesture (browsers require it).
export function unlockAudio() {
  ctx();
}
