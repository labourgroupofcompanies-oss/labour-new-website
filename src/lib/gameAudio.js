// Pleasant, varied Web Audio API sound effects for games
// Features 2 distinct correct sounds and 2 distinct wrong sounds (alternating so it never feels repetitive)

let audioCtx = null;
let correctToggle = 0;
let wrongToggle = 0;

function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playNote(ctx, { freq, start, duration, volume = 0.14, type = 'sine', slideTo = null }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  }

  // Smooth envelope to avoid clicks
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playTone(type = 'correct') {
  const ctx = getAudioCtx();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    if (type === 'correct') {
      const variant = correctToggle % 2;
      correctToggle += 1;

      if (variant === 0) {
        // Correct Sound 1: Bright rising sparkle (C5 -> E5 -> G5)
        playNote(ctx, { freq: 523.25, start: now, duration: 0.16, volume: 0.13, type: 'sine' });
        playNote(ctx, { freq: 659.25, start: now + 0.07, duration: 0.18, volume: 0.14, type: 'sine' });
        playNote(ctx, { freq: 783.99, start: now + 0.14, duration: 0.28, volume: 0.15, type: 'triangle' });
      } else {
        // Correct Sound 2: Crisp happy bell chime (D5 -> G5 -> B5)
        playNote(ctx, { freq: 587.33, start: now, duration: 0.15, volume: 0.12, type: 'triangle' });
        playNote(ctx, { freq: 783.99, start: now + 0.08, duration: 0.2, volume: 0.14, type: 'sine' });
        playNote(ctx, { freq: 987.77, start: now + 0.15, duration: 0.3, volume: 0.11, type: 'sine' });
      }
    } else if (type === 'wrong') {
      const variant = wrongToggle % 2;
      wrongToggle += 1;

      if (variant === 0) {
        // Wrong Sound 1: Gentle descending wooden two-tone (E4 -> C4)
        playNote(ctx, { freq: 329.63, start: now, duration: 0.14, volume: 0.11, type: 'triangle' });
        playNote(ctx, { freq: 261.63, start: now + 0.11, duration: 0.22, volume: 0.11, type: 'triangle' });
      } else {
        // Wrong Sound 2: Soft low downward boop (D4 sliding gently to A3)
        playNote(ctx, { freq: 293.66, start: now, duration: 0.24, volume: 0.12, type: 'sine', slideTo: 215 });
        playNote(ctx, { freq: 146.83, start: now, duration: 0.22, volume: 0.06, type: 'triangle', slideTo: 110 });
      }
    } else if (type === 'streak') {
      // Energetic combo streak chime (E5 -> G#5 -> B5 -> E6)
      playNote(ctx, { freq: 659.25, start: now, duration: 0.12, volume: 0.13, type: 'triangle' });
      playNote(ctx, { freq: 830.61, start: now + 0.06, duration: 0.14, volume: 0.14, type: 'sine' });
      playNote(ctx, { freq: 987.77, start: now + 0.12, duration: 0.16, volume: 0.14, type: 'triangle' });
      playNote(ctx, { freq: 1318.51, start: now + 0.18, duration: 0.3, volume: 0.13, type: 'sine' });
    } else if (type === 'win') {
      // Celebratory 4-note fanfare (C5 -> E5 -> G5 -> C6)
      playNote(ctx, { freq: 523.25, start: now, duration: 0.16, volume: 0.13, type: 'sine' });
      playNote(ctx, { freq: 659.25, start: now + 0.09, duration: 0.16, volume: 0.13, type: 'sine' });
      playNote(ctx, { freq: 783.99, start: now + 0.18, duration: 0.18, volume: 0.14, type: 'triangle' });
      playNote(ctx, { freq: 1046.5, start: now + 0.28, duration: 0.42, volume: 0.16, type: 'sine' });
    } else if (type === 'grandWin') {
      // Grand celebratory trumpet/chime fanfare with warm final chord
      playNote(ctx, { freq: 523.25, start: now, duration: 0.14, volume: 0.14, type: 'triangle' });
      playNote(ctx, { freq: 659.25, start: now + 0.1, duration: 0.14, volume: 0.14, type: 'triangle' });
      playNote(ctx, { freq: 783.99, start: now + 0.2, duration: 0.16, volume: 0.15, type: 'triangle' });
      playNote(ctx, { freq: 1046.5, start: now + 0.31, duration: 0.22, volume: 0.16, type: 'sine' });
      // Triumphant flourish + C-major chord sparkle
      playNote(ctx, { freq: 783.99, start: now + 0.48, duration: 0.14, volume: 0.13, type: 'triangle' });
      playNote(ctx, { freq: 1046.5, start: now + 0.58, duration: 0.58, volume: 0.16, type: 'sine' });
      playNote(ctx, { freq: 1318.51, start: now + 0.62, duration: 0.54, volume: 0.12, type: 'sine' });
      playNote(ctx, { freq: 1567.98, start: now + 0.66, duration: 0.5, volume: 0.1, type: 'triangle' });
    }
  } catch {
    // ignore audio errors
  }
}
