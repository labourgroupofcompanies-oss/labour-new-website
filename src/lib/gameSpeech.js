// Zero-dependency Web Speech API pronunciation & read-aloud helper
// Respects the player's global sound mute setting.

import { isSoundMuted } from './gameAudio';

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function speakText(text, { rate = 0.88, pitch = 1.0 } = {}) {
  if (!isSpeechSupported() || isSoundMuted()) return false;
  const clean = String(text || '').trim();
  if (!clean) return false;

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'en-GB';
    utter.rate = rate;
    utter.pitch = pitch;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
