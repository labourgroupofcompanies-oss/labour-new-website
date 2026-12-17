// Natural Human Voice Read-Aloud Helper
// 1. Plays studio neural MP3 clips when available (100% human voice on every device)
// 2. Falls back to ranked Natural / Neural Web Speech API voices with Ghanaian/Math symbol cleanup
// Respects the player's global sound mute setting.

import { isSoundMuted } from './gameAudio';

let cachedBestVoice = null;
let activeAudioEl = null;
let speechRunToken = 0;
let remoteVoiceFailed = false;
const activeUtterances = new Set();

// Ranked Male Natural / Neural English voices for Sir Godsway
const PREFERRED_MALE_VOICE_PATTERNS = [
  /abeo.*natural/i,
  /ryan.*natural/i,
  /guy.*natural/i,
  /andrew.*natural/i,
  /brian.*natural/i,
  /christopher.*natural/i,
  /steffan.*natural/i,
  /eric.*natural/i,
  /liam.*natural/i,
  /connor.*natural/i,
  /william.*natural/i,
  /google uk english male/i,
  /\bdaniel\b/i,
  /\barthur\b/i,
  /\boliver\b/i,
  /\bgeorge\b/i,
  /\bdavid\b/i,
  /\bmark\b/i,
  /\baaron\b/i,
  /\balex\b/i,
  /\b(male|ryan|guy|abeo|james|thomas|richard|peter)\b/i,
];

function pickLocalEnglishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const localEnglish = voices.filter((v) => v.localService && /^en[-_]/i.test(v.lang || ''));
  if (localEnglish.length === 0) return null;

  for (const pattern of PREFERRED_MALE_VOICE_PATTERNS) {
    const match = localEnglish.find((v) => pattern.test(`${v.name} ${v.voiceURI}`));
    if (match) return match;
  }

  const commonwealth = localEnglish.find((v) => /en[-_](GH|NG|GB|ZA|KE)/i.test(v.lang || ''));
  return commonwealth || localEnglish[0];
}

function pickBestEnglishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;

  if (remoteVoiceFailed) {
    return pickLocalEnglishVoice();
  }

  const englishVoices = voices.filter((v) => /^en[-_]/i.test(v.lang || ''));
  if (englishVoices.length === 0) return voices[0] || null;

  for (const pattern of PREFERRED_MALE_VOICE_PATTERNS) {
    const match = englishVoices.find((v) => pattern.test(`${v.name} ${v.voiceURI}`));
    if (match) return match;
  }

  // Fallback to en-GB / en-GH / en-NG / en-ZA if no named male voice matched
  const commonwealth = englishVoices.find((v) => /en[-_](GH|NG|GB|ZA|KE)/i.test(v.lang || ''));
  return commonwealth || englishVoices[0];
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const refreshVoice = () => {
    cachedBestVoice = pickBestEnglishVoice();
  };
  refreshVoice();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoice);
  } else {
    window.speechSynthesis.onvoiceschanged = refreshVoice;
  }
}

/**
 * Cleans emojis, Ghanaian currency, and math symbols so speech sounds warm & natural.
 */
export function formatTextForSpeech(rawText) {
  return String(rawText || '')
    // Strip emojis & pictographs so voices don't read "mango emoji"
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    // Ghana Cedis
    .replace(/GH₵\s*(\d+(?:\.\d+)?)/g, '$1 Ghana cedis')
    .replace(/GH₵/g, 'Ghana cedis')
    // Common fractions & math symbols
    .replace(/½/g, 'one half')
    .replace(/¼/g, 'one quarter')
    .replace(/⅓/g, 'one third')
    .replace(/m²/g, 'square metres')
    .replace(/cm³/g, 'cubic centimetres')
    .replace(/°/g, ' degrees')
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/−/g, ' minus ')
    .replace(/→/g, ', so ')
    .replace(/___+/g, ' blank ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function isSpeechSupported() {
  return (
    typeof window !== 'undefined' &&
    (('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') ||
      typeof Audio !== 'undefined')
  );
}

export function stopSpeaking() {
  speechRunToken += 1;
  activeUtterances.clear();
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function speakText(text, { rate = 0.86, pitch = 0.96, audioUrl = '' } = {}) {
  if (isSoundMuted()) return false;
  const wasSpeaking =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    (window.speechSynthesis.speaking || window.speechSynthesis.pending);
  stopSpeaking();
  const runToken = speechRunToken;

  // 1. If a studio neural MP3 clip exists for this card, play it for true human quality!
  if (audioUrl && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(audioUrl);
      activeAudioEl = audio;
      let fellBack = false;
      const fallbackToVoice = () => {
        if (fellBack || runToken !== speechRunToken) return;
        fellBack = true;
        if (activeAudioEl === audio) activeAudioEl = null;
        speakWithBrowserVoice(text, { rate, pitch, delayMs: 0 });
      };
      audio.onerror = fallbackToVoice;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(fallbackToVoice);
      }
      return true;
    } catch {
      // fall through to browser voice
    }
  }

  return speakWithBrowserVoice(text, { rate, pitch, delayMs: wasSpeaking ? 60 : 0 });
}

/**
 * Speaks an ordered list of segments ({ key, text }) one after another,
 * firing onStepStart(key) right when each segment begins so the UI can highlight it!
 */
export function speakSequence(
  items = [],
  { rate = 0.86, pitch = 0.96, onStepStart, onComplete } = {}
) {
  if (isSoundMuted()) return false;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;

  stopSpeaking();
  const runToken = speechRunToken;
  const voice = cachedBestVoice || pickBestEnglishVoice();
  if (voice) cachedBestVoice = voice;

  const validItems = items
    .map((item) => ({ key: item.key, text: formatTextForSpeech(item.text) }))
    .filter((item) => Boolean(item.text));

  if (validItems.length === 0) return false;

  const speakIndex = (idx) => {
    if (runToken !== speechRunToken) return;
    if (idx >= validItems.length) {
      if (onComplete) onComplete();
      return;
    }
    const item = validItems[idx];
    const utter = new SpeechSynthesisUtterance(item.text);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang || 'en-GB';
    } else {
      utter.lang = 'en-GB';
    }
    utter.rate = rate;
    utter.pitch = pitch;

    utter.onstart = () => {
      if (runToken === speechRunToken && onStepStart) {
        onStepStart(item.key);
      }
    };
    utter.onend = () => {
      if (runToken !== speechRunToken) return;
      setTimeout(() => speakIndex(idx + 1), 180);
    };
    utter.onerror = () => {
      if (runToken === speechRunToken && onComplete) onComplete();
    };

    try {
      window.speechSynthesis.speak(utter);
    } catch {
      if (runToken === speechRunToken && onComplete) onComplete();
    }
  };

  // Small delay after cancel() prevents Chrome/Edge from clipping or garbling the opening words
  setTimeout(() => speakIndex(0), 90);
  return true;
}

function speakWithBrowserVoice(text, { rate = 0.86, pitch = 0.96, delayMs = 60 } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const clean = formatTextForSpeech(text);
  if (!clean) return false;

  const runToken = speechRunToken;

  const startSpeaking = (useLocalOnly = false) => {
    if (runToken !== speechRunToken) return;
    try {
      const synth = window.speechSynthesis;
      if (synth.paused) synth.resume();

      const voice = useLocalOnly
        ? pickLocalEnglishVoice()
        : cachedBestVoice || pickBestEnglishVoice();
      if (!useLocalOnly && voice) cachedBestVoice = voice;

      // Split into natural sentences so the voice breathes and pauses like a real teacher
      const sentences = clean
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const chunks = sentences.length > 0 ? sentences : [clean];
      let retriedLocal = false;

      chunks.forEach((chunk, chunkIdx) => {
        const utter = new SpeechSynthesisUtterance(chunk);
        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang || 'en-GB';
        } else {
          utter.lang = 'en-GB';
        }
        utter.rate = rate;
        utter.pitch = pitch;

        activeUtterances.add(utter);
        let started = false;
        let watchdog = null;

        const clearUtter = () => {
          if (watchdog) {
            clearTimeout(watchdog);
            watchdog = null;
          }
          activeUtterances.delete(utter);
        };

        const retryWithLocalVoice = () => {
          if (retriedLocal || useLocalOnly || runToken !== speechRunToken) return;
          retriedLocal = true;
          remoteVoiceFailed = true;
          cachedBestVoice = pickLocalEnglishVoice();
          try {
            synth.cancel();
          } catch {
            // ignore
          }
          setTimeout(() => startSpeaking(true), 40);
        };

        utter.onstart = () => {
          started = true;
          if (watchdog) {
            clearTimeout(watchdog);
            watchdog = null;
          }
        };
        utter.onend = clearUtter;
        utter.onerror = (evt) => {
          clearUtter();
          if (evt?.error !== 'canceled' && evt?.error !== 'interrupted') {
            retryWithLocalVoice();
          }
        };

        // If a remote/cloud voice hangs silently without starting, fall back to a local voice
        if (chunkIdx === 0 && !useLocalOnly && voice && !voice.localService) {
          watchdog = setTimeout(() => {
            if (!started && runToken === speechRunToken) {
              retryWithLocalVoice();
            }
          }, 1200);
        }

        synth.speak(utter);
      });
    } catch {
      // ignore
    }
  };

  if (delayMs > 0) {
    setTimeout(() => startSpeaking(false), delayMs);
  } else {
    startSpeaking(false);
  }
  return true;
}
