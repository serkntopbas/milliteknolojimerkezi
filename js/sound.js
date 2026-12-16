// Küçük ses motoru — dosya gerektirmez, Web Audio ile üretilir.
let ac = null, master = null, enabled = true;

export function unlockAudio() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { /* ses desteklenmiyor */ }
}
export function setSound(on) { enabled = on; try { localStorage.setItem('mtkm-ses', on ? '1' : '0'); } catch (e) { } }
export function soundOn() { return enabled; }
try { enabled = localStorage.getItem('mtkm-ses') !== '0'; } catch (e) { }

function tone(freq, dur, type = 'sine', vol = 0.3, when = 0, slide = 0) {
  if (!ac || !enabled) return;
  const t = ac.currentTime + when; const o = ac.createOscillator(); const g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol = 0.3, f0 = 800, f1 = 200, when = 0, q = 1) {
  if (!ac || !enabled) return;
  const t = ac.currentTime + when; const n = Math.floor(ac.sampleRate * dur);
  const b = ac.createBuffer(1, n, ac.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}

export function sfx(name) {
  switch (name) {
    case 'tik': tone(660, 0.08, 'triangle', 0.25); break;
    case 'dogru': tone(523, 0.12, 'triangle', 0.3); tone(659, 0.12, 'triangle', 0.3, 0.1); tone(784, 0.25, 'triangle', 0.3, 0.2); break;
    case 'yanlis': tone(220, 0.25, 'sawtooth', 0.15, 0, -60); break;
    case 'bitti': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.3, i * 0.12)); break;
    case 'jet': noise(3.2, 0.5, 300, 2400, 0, 0.7); break;
    case 'burst': noise(1.4, 0.35, 2500, 400, 0, 0.5); tone(880, 0.6, 'sine', 0.15, 0.05, 400); break;
    case 'kamera': noise(0.12, 0.4, 3000, 1500); tone(1200, 0.05, 'square', 0.1, 0.05); break;
    case 'halka': tone(880, 0.1, 'sine', 0.25); tone(1320, 0.18, 'sine', 0.25, 0.08); break;
    case 'pop': tone(400, 0.12, 'sine', 0.25, 0, 500); break;
    case 'roket': noise(2.5, 0.5, 200, 1200, 0, 0.5); tone(70, 2.2, 'sawtooth', 0.12, 0, 40); break;
    case 'logo': [392, 523, 659, 784].forEach((f, i) => tone(f, 1.4, 'sine', 0.16, i * 0.07)); tone(1568, 1.2, 'triangle', 0.06, 0.3); break;
    case 'parilti': [1319, 1568, 1760, 2093, 2637].forEach((f, i) => tone(f, 0.35, 'sine', 0.09, i * 0.08)); break;
    case 'ayyildiz': [523, 659, 784, 1046].forEach((f, i) => tone(f, 1.6, 'triangle', 0.13, i * 0.12)); tone(261, 2.0, 'sine', 0.12, 0); break;
    case 'urun': tone(500 + Math.random() * 300, 0.1, 'sine', 0.12, 0, 300); break;
    case 'woosh': noise(0.45, 0.25, 400, 3000, 0, 0.8); break;
    case 'cark': tone(1800, 0.025, 'square', 0.06); break;
    case 'bip': tone(1040, 0.09, 'sine', 0.18); break;
    case 'uyari': tone(880, 0.12, 'square', 0.08); tone(660, 0.14, 'square', 0.08, 0.14); break;
    case 'panel': for (let i = 0; i < 6; i++) tone(320 + i * 40, 0.05, 'square', 0.07, i * 0.22); noise(1.4, 0.12, 800, 300, 0, 2); break;
    case 'korna': tone(110, 1.3, 'sawtooth', 0.14); tone(138, 1.3, 'sawtooth', 0.1); break;
    case 'flip': noise(0.12, 0.18, 2500, 900, 0, 1.2); break;
    case 'tut': tone(520, 0.06, 'sine', 0.15, 0, 120); break;
    case 'birak': tone(420, 0.08, 'sine', 0.13, 0, -120); break;
    case 'itki': noise(0.35, 0.18, 1500, 600, 0, 1); break;
  }
}

// Sürekli motor sesi (simülasyonlar için)
export function engine(kind = 'jet') {
  if (!ac || !enabled) return { set() { }, stop() { } };
  const base = { jet: 70, heli: 55, gemi: 42 }[kind] || 70, span = { jet: 120, heli: 25, gemi: 20 }[kind] || 100;
  const o = ac.createOscillator(); const g = ac.createGain(); const f = ac.createBiquadFilter(); const out = ac.createGain();
  o.type = 'sawtooth'; o.frequency.value = base;
  f.type = 'lowpass'; f.frequency.value = kind === 'jet' ? 900 : 380; g.gain.value = 0.0;
  // jet için hışırtı katmanı
  const n = Math.floor(ac.sampleRate * 2), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const ns = ac.createBufferSource(); ns.buffer = b; ns.loop = true; const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = kind === 'jet' ? 1800 : 500; nf.Q.value = 0.8; const ng = ac.createGain(); ng.gain.value = 0;
  ns.connect(nf); nf.connect(ng); ng.connect(out);
  o.connect(f); f.connect(g); g.connect(out); out.connect(master); o.start(); ns.start();
  // helikopter pal sesi (genlik modülasyonu)
  let lfo = null;
  if (kind === 'heli') { out.gain.value = 0.5; lfo = ac.createOscillator(); lfo.frequency.value = 11; const lg = ac.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(out.gain); lfo.start(); }
  return {
    set(p) { const t = ac.currentTime; g.gain.setTargetAtTime(0.03 + 0.07 * p, t, 0.1); ng.gain.setTargetAtTime((kind === 'jet' ? 0.05 : 0.03) + (kind === 'jet' ? 0.1 : 0.04) * p, t, 0.15); o.frequency.setTargetAtTime(base + p * span, t, 0.2); if (lfo) lfo.frequency.setTargetAtTime(10 + p * 4, t, 0.3); },
    stop() { try { const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 0.05); o.stop(t + 0.3); ns.stop(t + 0.3); lfo && lfo.stop(t + 0.3); } catch (e) { } }
  };
}

// Konuşma (okul öncesi için ürün adlarını seslendirme)
export function say(text) {
  if (!enabled || !('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) { }
}
