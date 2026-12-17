// Rich Arcade Web Audio API Sound Engine
// Uses layered harmonic synths, low-pass filters, dynamics compression, and
// filtered noise bursts for punchy, musical, zero-latency game sound effects.

const MUTE_KEY = 'labour_game_sound_muted_v1';

let audioCtx = null;
let masterBus = null;
let noiseBuffer = null;
let correctToggle = 0;
let wrongToggle = 0;

export function isSoundMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  return Boolean(muted);
}

export function toggleSoundMuted() {
  return setSoundMuted(!isSoundMuted());
}

function getAudioEngine() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
    compressor.knee.setValueAtTime(18, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(6, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.004, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.14, audioCtx.currentTime);

    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.9, audioCtx.currentTime);

    compressor.connect(masterGain);
    masterGain.connect(audioCtx.destination);
    masterBus = compressor;
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return { ctx: audioCtx, out: masterBus };
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const length = Math.floor(ctx.sampleRate * 0.6);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

/**
 * Plays a warm, filtered synth tone with optional pitch glide and harmonic overtone.
 */
function playSynth(
  engine,
  {
    freq,
    start,
    duration,
    volume = 0.14,
    type = 'triangle',
    slideTo = null,
    filterHz = 3600,
    harmonic = 0,
  }
) {
  const { ctx, out } = engine;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(30, freq), start);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + duration);
  }

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterHz, start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(220, filterHz * 0.35), start + duration);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(out);

  osc.start(start);
  osc.stop(start + duration + 0.03);

  // Optional bright overtone shimmer (e.g. 2 = octave, 1.5 = fifth)
  if (harmonic > 0) {
    const over = ctx.createOscillator();
    const overGain = ctx.createGain();
    over.type = 'sine';
    over.frequency.setValueAtTime(Math.max(40, freq * harmonic), start);
    if (slideTo) {
      over.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo * harmonic), start + duration);
    }
    overGain.gain.setValueAtTime(0.0001, start);
    overGain.gain.linearRampToValueAtTime(volume * 0.32, start + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.0001, start + duration * 0.8);

    over.connect(overGain);
    overGain.connect(out);
    over.start(start);
    over.stop(start + duration + 0.02);
  }
}

/**
 * Plays a filtered noise burst (used for explosions, balloon pops, sword slashes, and shield impacts).
 */
function playNoise(
  engine,
  { start, duration = 0.16, volume = 0.16, filterType = 'bandpass', freq = 1000, slideTo = null, q = 1.2 }
) {
  const { ctx, out } = engine;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.Q.setValueAtTime(q, start);
  filter.frequency.setValueAtTime(Math.max(60, freq), start);
  if (slideTo) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, slideTo), start + duration);
  }

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(out);

  src.start(start);
  src.stop(start + duration + 0.02);
}

export function playTone(type = 'correct') {
  if (isSoundMuted()) return;
  const engine = getAudioEngine();
  if (!engine) return;

  try {
    const now = engine.ctx.currentTime;

    if (type === 'correct') {
      // 3 rotating upbeat marimba/crystal arcade melodies
      const variant = correctToggle % 3;
      correctToggle += 1;

      if (variant === 0) {
        // Bright Coin-Bell Pop (C5 -> G5 -> C6)
        playSynth(engine, { freq: 523.25, start: now, duration: 0.14, volume: 0.14, type: 'triangle', harmonic: 2 });
        playSynth(engine, { freq: 783.99, start: now + 0.065, duration: 0.16, volume: 0.15, type: 'triangle', harmonic: 2 });
        playSynth(engine, { freq: 1046.5, start: now + 0.13, duration: 0.28, volume: 0.16, type: 'sine', harmonic: 1.5 });
      } else if (variant === 1) {
        // Playful Marimba Bounce (E5 -> G5 -> B5)
        playSynth(engine, { freq: 659.25, start: now, duration: 0.13, volume: 0.14, type: 'triangle', harmonic: 2 });
        playSynth(engine, { freq: 783.99, start: now + 0.06, duration: 0.14, volume: 0.14, type: 'triangle', harmonic: 2 });
        playSynth(engine, { freq: 987.77, start: now + 0.12, duration: 0.28, volume: 0.15, type: 'sine', harmonic: 2 });
      } else {
        // Warm Crystal Chime (D5 -> F#5 -> A5 -> D6)
        playSynth(engine, { freq: 587.33, start: now, duration: 0.11, volume: 0.13, type: 'triangle', harmonic: 2 });
        playSynth(engine, { freq: 739.99, start: now + 0.055, duration: 0.12, volume: 0.13, type: 'triangle', harmonic: 2 });
        playSynth(engine, { freq: 880, start: now + 0.11, duration: 0.14, volume: 0.14, type: 'sine', harmonic: 2 });
        playSynth(engine, { freq: 1174.66, start: now + 0.165, duration: 0.26, volume: 0.15, type: 'sine' });
      }
    } else if (type === 'wrong') {
      // Playful cartoon bonk/boing (never harsh!)
      const variant = wrongToggle % 2;
      wrongToggle += 1;

      if (variant === 0) {
        playSynth(engine, { freq: 310, start: now, duration: 0.14, volume: 0.13, type: 'triangle', slideTo: 215, filterHz: 1100 });
        playSynth(engine, { freq: 215, start: now + 0.11, duration: 0.22, volume: 0.13, type: 'sawtooth', slideTo: 145, filterHz: 750 });
      } else {
        playSynth(engine, { freq: 280, start: now, duration: 0.24, volume: 0.14, type: 'triangle', slideTo: 150, filterHz: 900 });
        playSynth(engine, { freq: 140, start: now + 0.04, duration: 0.22, volume: 0.09, type: 'sine', slideTo: 95 });
      }
    } else if (type === 'pop') {
      // Juicy balloon pop (crisp air snap + rising blip)
      playNoise(engine, { start: now, duration: 0.065, volume: 0.22, filterType: 'highpass', freq: 1400, slideTo: 4200, q: 0.9 });
      playSynth(engine, { freq: 420, start: now, duration: 0.075, volume: 0.14, type: 'sine', slideTo: 960 });
    } else if (type === 'laser') {
      // Futuristic plasma cannon pew + sparkle
      playSynth(engine, { freq: 1480, start: now, duration: 0.13, volume: 0.13, type: 'sawtooth', slideTo: 260, filterHz: 4200 });
      playSynth(engine, { freq: 920, start: now + 0.015, duration: 0.1, volume: 0.1, type: 'triangle', slideTo: 210 });
      playNoise(engine, { start: now, duration: 0.06, volume: 0.09, filterType: 'bandpass', freq: 2800, slideTo: 900 });
    } else if (type === 'explode') {
      // Punchy sub-bass boom + filtered shatter crackle + bonus sparkle
      playSynth(engine, { freq: 155, start: now, duration: 0.28, volume: 0.2, type: 'sine', slideTo: 38 });
      playSynth(engine, { freq: 220, start: now, duration: 0.18, volume: 0.12, type: 'sawtooth', slideTo: 55, filterHz: 950 });
      playNoise(engine, { start: now, duration: 0.26, volume: 0.2, filterType: 'lowpass', freq: 1800, slideTo: 220, q: 0.8 });
      playSynth(engine, { freq: 783.99, start: now + 0.06, duration: 0.14, volume: 0.09, type: 'triangle', slideTo: 1174.66 });
    } else if (type === 'shieldHit') {
      // Heavy sci-fi shield deflect thud + metallic ring
      playSynth(engine, { freq: 190, start: now, duration: 0.26, volume: 0.19, type: 'sawtooth', slideTo: 62, filterHz: 900 });
      playNoise(engine, { start: now, duration: 0.15, volume: 0.15, filterType: 'bandpass', freq: 750, slideTo: 220 });
      playSynth(engine, { freq: 340, start: now + 0.04, duration: 0.18, volume: 0.1, type: 'square', slideTo: 180, filterHz: 800 });
    } else if (type === 'streak') {
      // Energetic rising arcade combo arpeggio (E5 -> G#5 -> B5 -> E6 -> G#6)
      const notes = [659.25, 830.61, 987.77, 1318.51, 1661.22];
      notes.forEach((f, idx) => {
        playSynth(engine, {
          freq: f,
          start: now + idx * 0.05,
          duration: idx === notes.length - 1 ? 0.3 : 0.13,
          volume: 0.14,
          type: idx % 2 === 0 ? 'triangle' : 'sine',
          harmonic: 2,
        });
      });
    } else if (type === 'powerup') {
      // Shimmering warp-up power chord
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((f, idx) => {
        playSynth(engine, {
          freq: f,
          start: now + idx * 0.045,
          duration: 0.18,
          volume: 0.13,
          type: 'triangle',
          harmonic: 1.5,
        });
      });
      playNoise(engine, { start: now + 0.05, duration: 0.18, volume: 0.06, filterType: 'highpass', freq: 2400, slideTo: 5200 });
    } else if (type === 'critical') {
      // Sharp RPG critical sword slash + gleaming bell
      playNoise(engine, { start: now, duration: 0.09, volume: 0.16, filterType: 'bandpass', freq: 3200, slideTo: 1100, q: 1.5 });
      playSynth(engine, { freq: 783.99, start: now + 0.02, duration: 0.1, volume: 0.15, type: 'sawtooth', slideTo: 1567.98, filterHz: 4200 });
      playSynth(engine, { freq: 1567.98, start: now + 0.09, duration: 0.28, volume: 0.16, type: 'triangle', harmonic: 2 });
    } else if (type === 'superAttack') {
      // Heroic 3x Streak Super Strike (charge sweep + booming chord!)
      playSynth(engine, { freq: 330, start: now, duration: 0.16, volume: 0.14, type: 'sawtooth', slideTo: 990, filterHz: 3400 });
      playNoise(engine, { start: now + 0.12, duration: 0.24, volume: 0.18, filterType: 'bandpass', freq: 1800, slideTo: 320 });
      playSynth(engine, { freq: 130.81, start: now + 0.12, duration: 0.32, volume: 0.2, type: 'sine', slideTo: 65 });
      [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
        playSynth(engine, { freq: f, start: now + 0.13 + i * 0.025, duration: 0.36, volume: 0.13, type: 'triangle', harmonic: 2 });
      });
    } else if (type === 'heal') {
      // Magical celesta/harp shield restore glissando
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
        playSynth(engine, { freq: f, start: now + idx * 0.055, duration: 0.24, volume: 0.11, type: 'sine', harmonic: 2 });
      });
    } else if (type === 'waveClear') {
      // Crisp arcade stage-clear brass/chime fanfare
      const melody = [
        { f: 587.33, t: 0, d: 0.11 },
        { f: 739.99, t: 0.09, d: 0.11 },
        { f: 880.0, t: 0.18, d: 0.13 },
        { f: 1174.66, t: 0.29, d: 0.36 },
      ];
      melody.forEach((n) => {
        playSynth(engine, { freq: n.f, start: now + n.t, duration: n.d, volume: 0.15, type: 'triangle', harmonic: 2 });
      });
      playSynth(engine, { freq: 293.66, start: now + 0.29, duration: 0.36, volume: 0.12, type: 'sine' });
    } else if (type === 'yay') {
      // Joyful "Yee!" rising reward sound + sparkle chime before teacher speaks
      playSynth(engine, {
        freq: 440,
        slideTo: 880,
        start: now,
        duration: 0.22,
        volume: 0.16,
        type: 'triangle',
        harmonic: 2,
      });
      const cheerNotes = [
        { f: 523.25, t: 0.08, d: 0.12 },
        { f: 659.25, t: 0.17, d: 0.12 },
        { f: 783.99, t: 0.26, d: 0.14 },
        { f: 1046.5, t: 0.35, d: 0.32 },
      ];
      cheerNotes.forEach((n) => {
        playSynth(engine, {
          freq: n.f,
          start: now + n.t,
          duration: n.d,
          volume: 0.16,
          type: 'triangle',
          harmonic: 2,
        });
      });
      playNoise(engine, {
        start: now + 0.34,
        duration: 0.2,
        volume: 0.08,
        filterType: 'bandpass',
        freq: 2800,
        slideTo: 4800,
        q: 1.2,
      });
    } else if (type === 'win' || type === 'grandWin') {
      // Full celebratory arcade victory fanfare with bass + sparkling C-major chord!
      const fanfare = [
        { f: 523.25, t: 0.0, d: 0.12 },
        { f: 659.25, t: 0.09, d: 0.12 },
        { f: 783.99, t: 0.18, d: 0.14 },
        { f: 1046.5, t: 0.29, d: 0.22 },
        { f: 783.99, t: 0.46, d: 0.12 },
        { f: 1046.5, t: 0.56, d: 0.55 },
      ];
      fanfare.forEach((n) => {
        playSynth(engine, { freq: n.f, start: now + n.t, duration: n.d, volume: 0.15, type: 'triangle', harmonic: 2 });
      });
      // Warm victory bass + sparkle chord on final hit
      playSynth(engine, { freq: 261.63, start: now + 0.56, duration: 0.55, volume: 0.14, type: 'sine' });
      playSynth(engine, { freq: 1318.51, start: now + 0.6, duration: 0.5, volume: 0.11, type: 'sine' });
      playSynth(engine, { freq: 1567.98, start: now + 0.64, duration: 0.46, volume: 0.1, type: 'triangle' });
    }
  } catch {
    // ignore audio errors
  }
}
