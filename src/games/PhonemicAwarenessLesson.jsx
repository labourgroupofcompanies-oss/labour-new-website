import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Coins,
  Film,
  Lock,
  RotateCcw,
  SkipForward,
  Sparkles,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import { playTone, isSoundMuted } from '../lib/gameAudio';
import { speakText, stopSpeaking, isSpeechSupported } from '../lib/gameSpeech';
import { triggerCorrectBurst, triggerGrandCelebration } from '../components/GameRewards';
import AlphabetDrawing from '../components/AlphabetDrawings';
import KidSafeLocalVideoPlayer from '../components/KidSafeLocalVideoPlayer';
import { SupportFundLessonCard } from '../components/SupportFundModal';

const PHONICS_VIDEOS = [
  {
    id: 'phonics-video-1',
    label: 'Video 1: ABC Phonics Chant (Sounds & Actions)',
    emoji: '🎵',
    src: '/assets/lessons/phonics-chant.mp4',
  },
  {
    id: 'phonics-video-2',
    label: 'Video 2: ABC Phonics Song (Two Words Each)',
    emoji: '🔤',
    src: '/assets/lessons/phonics-song-2.mp4',
  },
];

// Aligned with both uploaded ABC Phonics videos (pure phonics sounds + two example words per letter)
const PHONICS_BANK = [
  { letter: 'A', sound: '/a/', spokenSound: 'ah, ah', soundAudioUrl: '/audio/phonics-sounds/a.mp3', words: [{ word: 'Apple', emoji: '🍎' }, { word: 'Ant', emoji: '🐜' }] },
  { letter: 'B', sound: '/b/', spokenSound: 'buh, buh', soundAudioUrl: '/audio/phonics-sounds/b.mp3', words: [{ word: 'Ball', emoji: '⚽' }, { word: 'Bear', emoji: '🐻' }] },
  { letter: 'C', sound: '/k/', spokenSound: 'kuh, kuh', soundAudioUrl: '/audio/phonics-sounds/c.mp3', words: [{ word: 'Cat', emoji: '🐈' }, { word: 'Car', emoji: '🚗' }] },
  { letter: 'D', sound: '/d/', spokenSound: 'duh, duh', soundAudioUrl: '/audio/phonics-sounds/d.mp3', words: [{ word: 'Dog', emoji: '🐕' }, { word: 'Duck', emoji: '🦆' }] },
  { letter: 'E', sound: '/e/', spokenSound: 'eh, eh', soundAudioUrl: '/audio/phonics-sounds/e.mp3', words: [{ word: 'Egg', emoji: '🥚' }, { word: 'Elephant', emoji: '🐘' }] },
  { letter: 'F', sound: '/f/', spokenSound: 'fuh, fuh', soundAudioUrl: '/audio/phonics-sounds/f.mp3', words: [{ word: 'Fish', emoji: '🐟' }, { word: 'Frog', emoji: '🐸' }] },
  { letter: 'G', sound: '/g/', spokenSound: 'guh, guh', soundAudioUrl: '/audio/phonics-sounds/g.mp3', words: [{ word: 'Goat', emoji: '🐐' }, { word: 'Grapes', emoji: '🍇' }] },
  { letter: 'H', sound: '/h/', spokenSound: 'huh, huh', soundAudioUrl: '/audio/phonics-sounds/h.mp3', words: [{ word: 'Hat', emoji: '🎩' }, { word: 'House', emoji: '🏠' }] },
  { letter: 'I', sound: '/i/', spokenSound: 'ih, ih', soundAudioUrl: '/audio/phonics-sounds/i.mp3', words: [{ word: 'Ink', emoji: '🖋️' }, { word: 'Iguana', emoji: '🦎' }] },
  { letter: 'J', sound: '/j/', spokenSound: 'juh, juh', soundAudioUrl: '/audio/phonics-sounds/j.mp3', words: [{ word: 'Jug', emoji: '🏺' }, { word: 'Juice', emoji: '🧃' }] },
  { letter: 'K', sound: '/k/', spokenSound: 'kuh, kuh', soundAudioUrl: '/audio/phonics-sounds/k.mp3', words: [{ word: 'Kite', emoji: '🪁' }, { word: 'Key', emoji: '🔑' }] },
  { letter: 'L', sound: '/l/', spokenSound: 'luh, luh', soundAudioUrl: '/audio/phonics-sounds/l.mp3', words: [{ word: 'Lion', emoji: '🦁' }, { word: 'Leaf', emoji: '🍃' }] },
  { letter: 'M', sound: '/m/', spokenSound: 'muh, muh', soundAudioUrl: '/audio/phonics-sounds/m.mp3', words: [{ word: 'Mango', emoji: '🥭' }, { word: 'Monkey', emoji: '🐒' }] },
  { letter: 'N', sound: '/n/', spokenSound: 'nuh, nuh', soundAudioUrl: '/audio/phonics-sounds/n.mp3', words: [{ word: 'Nest', emoji: '🪺' }, { word: 'Nut', emoji: '🥜' }] },
  { letter: 'O', sound: '/o/', spokenSound: 'aw, aw', soundAudioUrl: '/audio/phonics-sounds/o.mp3', words: [{ word: 'Orange', emoji: '🍊' }, { word: 'Octopus', emoji: '🐙' }] },
  { letter: 'P', sound: '/p/', spokenSound: 'puh, puh', soundAudioUrl: '/audio/phonics-sounds/p.mp3', words: [{ word: 'Pencil', emoji: '✏️' }, { word: 'Pig', emoji: '🐷' }] },
  { letter: 'Q', sound: '/kw/', spokenSound: 'kwuh, kwuh', soundAudioUrl: '/audio/phonics-sounds/q.mp3', words: [{ word: 'Queen', emoji: '👑' }, { word: 'Quilt', emoji: '🛏️' }] },
  { letter: 'R', sound: '/r/', spokenSound: 'ruh, ruh', soundAudioUrl: '/audio/phonics-sounds/r.mp3', words: [{ word: 'Rain', emoji: '🌧️' }, { word: 'Rabbit', emoji: '🐇' }] },
  { letter: 'S', sound: '/s/', spokenSound: 'suh, suh', soundAudioUrl: '/audio/phonics-sounds/s.mp3', words: [{ word: 'Sun', emoji: '☀️' }, { word: 'Snake', emoji: '🐍' }] },
  { letter: 'T', sound: '/t/', spokenSound: 'tuh, tuh', soundAudioUrl: '/audio/phonics-sounds/t.mp3', words: [{ word: 'Tree', emoji: '🌳' }, { word: 'Tiger', emoji: '🐯' }] },
  { letter: 'U', sound: '/u/', spokenSound: 'uh, uh', soundAudioUrl: '/audio/phonics-sounds/u.mp3', words: [{ word: 'Umbrella', emoji: '☂️' }, { word: 'Up', emoji: '⬆️' }] },
  { letter: 'V', sound: '/v/', spokenSound: 'vuh, vuh', soundAudioUrl: '/audio/phonics-sounds/v.mp3', words: [{ word: 'Van', emoji: '🚐' }, { word: 'Violin', emoji: '🎻' }] },
  { letter: 'W', sound: '/w/', spokenSound: 'wuh, wuh', soundAudioUrl: '/audio/phonics-sounds/w.mp3', words: [{ word: 'Water', emoji: '💧' }, { word: 'Watch', emoji: '⌚' }] },
  { letter: 'X', sound: '/ks/', spokenSound: 'kuss, kuss', soundAudioUrl: '/audio/phonics-sounds/x.mp3', words: [{ word: 'Box', emoji: '📦' }, { word: 'Fox', emoji: '🦊' }], isEndingSound: true },
  { letter: 'Y', sound: '/y/', spokenSound: 'yuh, yuh', soundAudioUrl: '/audio/phonics-sounds/y.mp3', words: [{ word: 'Yam', emoji: '🍠' }, { word: 'Yo-yo', emoji: '🪀' }] },
  { letter: 'Z', sound: '/z/', spokenSound: 'zuh, zuh', soundAudioUrl: '/audio/phonics-sounds/z.mp3', words: [{ word: 'Zebra', emoji: '🦓' }, { word: 'Zipper', emoji: '🤐' }] },
];

const CARD_THEMES = [
  { bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8', badge: '#dbeafe' },
  { bg: '#fef3c7', border: '#fcd34d', text: '#b45309', badge: '#fde68a' },
  { bg: '#f3e8ff', border: '#d8b4fe', text: '#7e22ce', badge: '#e9d5ff' },
  { bg: '#ecfeff', border: '#67e8f9', text: '#0e7490', badge: '#cffafe' },
];

const ASSESS_QUESTION_COUNT = 15; // 15 Two-Word Sound Check questions
const SOUND_TO_PIC_COUNT = 10; // 10 Sound-to-Picture Match questions
const ODD_ONE_OUT_COUNT = 8; // 8 Odd One Out rounds
const CONNECT_ROUNDS = 4; // 4 rounds × 4 pairs = 16 Sound-to-Picture connections
const CONNECT_PAIRS_PER_ROUND = 4;
const BEGINNING_SOUND_BANK = PHONICS_BANK.filter((item) => !item.isEndingSound);
const B102_PRACTICED_STORAGE_KEY = 'labour_b102_practiced_steps_v1';
const B102_STEP_ORDER = ['video', 'assess', 'soundToPicture', 'oddOneOut', 'connectSound'];

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildSoundAssessment(count = ASSESS_QUESTION_COUNT) {
  const targets = shuffleArray(PHONICS_BANK).slice(0, count);
  return targets.map((target) => {
    // Avoid putting C and K together since both make /k/
    const distractors = shuffleArray(
      PHONICS_BANK.filter((item) => item.letter !== target.letter && item.sound !== target.sound)
    ).slice(0, 3);
    return {
      target,
      cards: shuffleArray([target, ...distractors]),
    };
  });
}

function buildSoundToPictureQuestions(count = SOUND_TO_PIC_COUNT) {
  const targets = shuffleArray(BEGINNING_SOUND_BANK).slice(0, count);
  return targets.map((target) => {
    const distractors = shuffleArray(
      BEGINNING_SOUND_BANK.filter(
        (item) => item.letter !== target.letter && item.sound !== target.sound
      )
    ).slice(0, 3);
    return {
      target,
      cards: shuffleArray([target, ...distractors]),
    };
  });
}

function buildOddOneOutRounds(count = ODD_ONE_OUT_COUNT) {
  const pairTargets = shuffleArray(BEGINNING_SOUND_BANK).slice(0, count);
  return pairTargets.map((pairItem) => {
    const oddPool = BEGINNING_SOUND_BANK.filter(
      (item) => item.letter !== pairItem.letter && item.sound !== pairItem.sound
    );
    const oddItem = shuffleArray(oddPool)[0];
    const cards = shuffleArray([
      {
        id: `${pairItem.letter}-0`,
        letter: pairItem.letter,
        sound: pairItem.sound,
        word: pairItem.words[0].word,
        emoji: pairItem.words[0].emoji,
        wordIdx: 0,
        isOdd: false,
      },
      {
        id: `${pairItem.letter}-1`,
        letter: pairItem.letter,
        sound: pairItem.sound,
        word: pairItem.words[1].word,
        emoji: pairItem.words[1].emoji,
        wordIdx: 1,
        isOdd: false,
      },
      {
        id: `${oddItem.letter}-0`,
        letter: oddItem.letter,
        sound: oddItem.sound,
        word: oddItem.words[0].word,
        emoji: oddItem.words[0].emoji,
        wordIdx: 0,
        isOdd: true,
      },
    ]);
    return { pairItem, oddItem, cards };
  });
}

function buildConnectSoundRounds(
  roundCount = CONNECT_ROUNDS,
  pairsPerRound = CONNECT_PAIRS_PER_ROUND
) {
  // Exclude K when building unambiguous 4-pair sound rounds so /k/ never appears twice
  const pool = shuffleArray(BEGINNING_SOUND_BANK.filter((item) => item.letter !== 'K')).slice(
    0,
    roundCount * pairsPerRound
  );
  const rounds = [];
  for (let i = 0; i < roundCount; i += 1) {
    const slice = pool.slice(i * pairsPerRound, (i + 1) * pairsPerRound);
    rounds.push({
      letterCards: shuffleArray(slice),
      pictureCards: shuffleArray(slice),
    });
  }
  return rounds;
}

function loadPracticedSteps() {
  try {
    const raw = localStorage.getItem(B102_PRACTICED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function savePracticedSteps(stepSet) {
  try {
    localStorage.setItem(B102_PRACTICED_STORAGE_KEY, JSON.stringify([...stepSet]));
  } catch {
    // ignore storage errors
  }
}

export default function PhonemicAwarenessLesson({
  trackMeta,
  playerName = 'Champion',
  lessonSetIndex = 0,
  canSkipLesson = false,
  onSkipLesson = null,
  nextTopicLabel = 'Next Lesson: B1.03',
  onGoNextTopic,
  onRequestNextSet,
  onCompleteLesson,
  onBack,
}) {
  const firstName = String(playerName || 'Champion').trim() || 'Champion';
  const canSpeak = isSpeechSupported();

  // 'video' -> 'assess' -> 'done'
  const [phase, setPhase] = useState('video');
  const [videoIdx, setVideoIdx] = useState(0);
  const [videosWatched, setVideosWatched] = useState(() => new Set());
  const [allVideosFinished, setAllVideosFinished] = useState(false);
  const [practicedSteps, setPracticedSteps] = useState(() => loadPracticedSteps());
  const videoRef = useRef(null);
  const activeVideo = PHONICS_VIDEOS[videoIdx] || PHONICS_VIDEOS[0];

  // Sound Identification Measurement state (Step 2: Two-Word Sound Check)
  const [questions, setQuestions] = useState(() => buildSoundAssessment());
  const [qIdx, setQIdx] = useState(0);
  const [qSolved, setQSolved] = useState(false);
  const [wrongLetters, setWrongLetters] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [results, setResults] = useState([]); // { letter, sound, words, firstTry: boolean }
  const advanceTimerRef = useRef(null);
  const currentQ = questions[qIdx] || null;

  // Step 3: Sound-to-Picture Match state (Letter -> Picture)
  const [stpQuestions, setStpQuestions] = useState(() => buildSoundToPictureQuestions());
  const [stpIdx, setStpIdx] = useState(0);
  const [stpSolved, setStpSolved] = useState(false);
  const [stpWrongLetters, setStpWrongLetters] = useState([]);
  const [stpFeedback, setStpFeedback] = useState(null);
  const [stpFirstTry, setStpFirstTry] = useState(0);
  const currentStpQ = stpQuestions[stpIdx] || null;

  // Step 4: Odd One Out (Sound Detective) state
  const [oddRounds, setOddRounds] = useState(() => buildOddOneOutRounds());
  const [oddIdx, setOddIdx] = useState(0);
  const [oddSolved, setOddSolved] = useState(false);
  const [oddWrongIds, setOddWrongIds] = useState([]);
  const [oddFeedback, setOddFeedback] = useState(null);
  const [oddFirstTry, setOddFirstTry] = useState(0);
  const [oddSpeakingCardId, setOddSpeakingCardId] = useState(null);
  const oddPlayTokenRef = useRef(0);
  const oddAudioRef = useRef(null);
  const oddSeqTimerRef = useRef(null);
  const currentOddRound = oddRounds[oddIdx] || null;

  // Step 5: Connect Sound to Picture (Line-Matching Game) state
  const [connRounds, setConnRounds] = useState(() => buildConnectSoundRounds());
  const [connRoundIdx, setConnRoundIdx] = useState(0);
  const [connSelectedLetter, setConnSelectedLetter] = useState(null);
  const [connSelectedPic, setConnSelectedPic] = useState(null);
  const [connMatchedLetters, setConnMatchedLetters] = useState([]);
  const [connWrongPair, setConnWrongPair] = useState(null);
  const [connFeedback, setConnFeedback] = useState(null);
  const [connMistakes, setConnMistakes] = useState(0);
  const [connLines, setConnLines] = useState([]);
  const [connPointer, setConnPointer] = useState(null);
  const connBoardRef = useRef(null);
  const connLetterRefs = useRef({});
  const connPicRefs = useRef({});
  const currentConnRound = connRounds[connRoundIdx] || null;

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const markStepPracticed = useCallback((stepKey) => {
    setPracticedSteps((prev) => {
      if (prev.has(stepKey)) return prev;
      const next = new Set(prev);
      next.add(stepKey);
      savePracticedSteps(next);
      return next;
    });
  }, []);

  const playPurePhonicsSound = useCallback(
    (item) => {
      if (!canSpeak || !item) return;
      stopSpeaking();
      speakText(item.spokenSound, {
        rate: 0.8,
        audioUrl: item.soundAudioUrl,
      });
    },
    [canSpeak]
  );

  const speakQuestionPrompt = useCallback(
    (q) => {
      if (!canSpeak || !q) return;
      stopSpeaking();
      const w1 = q.target.words[0]?.word || '';
      const w2 = q.target.words[1]?.word || '';
      const positionWord = q.target.isEndingSound ? 'ending' : 'beginning';
      speakText(
        `Listen to these two words: ${w1}, and ${w2}. Which letter makes their ${positionWord} sound?`,
        {
          rate: 0.84,
          audioUrl: `/audio/b102-assess/prompt-${q.target.letter.toLowerCase()}.mp3`,
        }
      );
    },
    [canSpeak]
  );

  const stopOddSequence = useCallback(() => {
    oddPlayTokenRef.current += 1;
    if (oddSeqTimerRef.current) {
      clearTimeout(oddSeqTimerRef.current);
      oddSeqTimerRef.current = null;
    }
    if (oddAudioRef.current) {
      try {
        oddAudioRef.current.pause();
        oddAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      oddAudioRef.current = null;
    }
    setOddSpeakingCardId(null);
  }, []);

  const playOddCardsSequence = useCallback(
    (round, includeIntro = false) => {
      if (!canSpeak || !round || isSoundMuted()) return;
      stopOddSequence();
      stopSpeaking();
      const token = oddPlayTokenRef.current;

      const steps = [];
      if (includeIntro) {
        steps.push({
          cardId: null,
          url: '/audio/b102-assess/odd-intro.mp3',
          text: 'Listen to the three pictures. Tap the one that starts with a different sound.',
        });
      }
      round.cards.forEach((card) => {
        steps.push({
          cardId: card.id,
          url: `/audio/b102-assess/word-${card.letter.toLowerCase()}-${card.wordIdx}.mp3`,
          text: card.word,
        });
      });

      const playStep = (idx) => {
        if (token !== oddPlayTokenRef.current) return;
        if (idx >= steps.length) {
          setOddSpeakingCardId(null);
          return;
        }
        const step = steps[idx];
        setOddSpeakingCardId(step.cardId);

        const audio = new Audio(step.url);
        oddAudioRef.current = audio;
        let advanced = false;
        const next = () => {
          if (advanced || token !== oddPlayTokenRef.current) return;
          advanced = true;
          if (oddAudioRef.current === audio) oddAudioRef.current = null;
          oddSeqTimerRef.current = setTimeout(() => playStep(idx + 1), 350);
        };
        audio.onended = next;
        audio.onerror = () => {
          if (token !== oddPlayTokenRef.current) return;
          speakText(step.text, { rate: 0.84 });
          oddSeqTimerRef.current = setTimeout(next, 1100);
        };
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (token === oddPlayTokenRef.current) setOddSpeakingCardId(null);
          });
        }
      };

      playStep(0);
    },
    [canSpeak, stopOddSequence]
  );

  // Clean up speech & timers on unmount
  useEffect(() => {
    stopSpeaking();
    return () => {
      clearAdvanceTimer();
      stopOddSequence();
      stopSpeaking();
    };
  }, [clearAdvanceTimer, stopOddSequence]);

  // Auto-play active phonics video
  useEffect(() => {
    if (phase !== 'video') return;
    stopSpeaking();
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Browser may require a tap if opened without prior gesture
      });
    }
  }, [phase, activeVideo.src]);

  // Auto-speak prompt on each assessment question
  useEffect(() => {
    if (phase === 'assess' && currentQ) {
      speakQuestionPrompt(currentQ);
    } else if (phase === 'soundToPicture' && currentStpQ && canSpeak) {
      stopSpeaking();
      speakText(
        `Which picture starts with letter ${currentStpQ.target.letter}? Tap the matching picture.`,
        {
          rate: 0.84,
          audioUrl: `/audio/b102-assess/stp-${currentStpQ.target.letter.toLowerCase()}.mp3`,
        }
      );
    } else if (phase === 'oddOneOut' && currentOddRound && canSpeak) {
      playOddCardsSequence(currentOddRound, oddIdx === 0);
      return () => {
        stopOddSequence();
      };
    } else if (phase === 'connectSound' && connRoundIdx === 0 && currentConnRound && canSpeak) {
      stopOddSequence();
      stopSpeaking();
      speakText('Match each letter sound on the left to its picture on the right.', {
        rate: 0.84,
        audioUrl: '/audio/b102-assess/connect-intro.mp3',
      });
    } else if (phase === 'video' || phase === 'done') {
      stopOddSequence();
      stopSpeaking();
    }
    return undefined;
  }, [
    phase,
    qIdx,
    currentQ,
    stpIdx,
    currentStpQ,
    oddIdx,
    currentOddRound,
    connRoundIdx,
    currentConnRound,
    canSpeak,
    speakQuestionPrompt,
    playOddCardsSequence,
    stopOddSequence,
  ]);

  // Reset when lessonSetIndex changes
  useEffect(() => {
    clearAdvanceTimer();
    setPhase('video');
    setVideoIdx(0);
    setVideosWatched(new Set());
    setAllVideosFinished(false);
    setQuestions(buildSoundAssessment());
    setQIdx(0);
    setQSolved(false);
    setWrongLetters([]);
    setFeedback(null);
    setResults([]);
    setStpQuestions(buildSoundToPictureQuestions());
    setStpIdx(0);
    setStpSolved(false);
    setStpWrongLetters([]);
    setStpFeedback(null);
    setStpFirstTry(0);
    setOddRounds(buildOddOneOutRounds());
    setOddIdx(0);
    setOddSolved(false);
    setOddWrongIds([]);
    setOddFeedback(null);
    setOddFirstTry(0);
    setConnRounds(buildConnectSoundRounds());
    setConnRoundIdx(0);
    setConnSelectedLetter(null);
    setConnSelectedPic(null);
    setConnMatchedLetters([]);
    setConnWrongPair(null);
    setConnFeedback(null);
    setConnMistakes(0);
    setConnLines([]);
    setConnPointer(null);
  }, [lessonSetIndex, clearAdvanceTimer]);

  const startFreshAssessment = useCallback(() => {
    clearAdvanceTimer();
    stopSpeaking();
    setQuestions(buildSoundAssessment());
    setQIdx(0);
    setQSolved(false);
    setWrongLetters([]);
    setFeedback(null);
    setResults([]);
  }, [clearAdvanceTimer]);

  const startFreshSoundToPicture = useCallback(() => {
    clearAdvanceTimer();
    stopSpeaking();
    setStpQuestions(buildSoundToPictureQuestions());
    setStpIdx(0);
    setStpSolved(false);
    setStpWrongLetters([]);
    setStpFeedback(null);
    setStpFirstTry(0);
  }, [clearAdvanceTimer]);

  const startFreshOddOneOut = useCallback(() => {
    clearAdvanceTimer();
    stopSpeaking();
    setOddRounds(buildOddOneOutRounds());
    setOddIdx(0);
    setOddSolved(false);
    setOddWrongIds([]);
    setOddFeedback(null);
    setOddFirstTry(0);
  }, [clearAdvanceTimer]);

  const startFreshConnectSound = useCallback(() => {
    clearAdvanceTimer();
    stopSpeaking();
    setConnRounds(buildConnectSoundRounds());
    setConnRoundIdx(0);
    setConnSelectedLetter(null);
    setConnSelectedPic(null);
    setConnMatchedLetters([]);
    setConnWrongPair(null);
    setConnFeedback(null);
    setConnMistakes(0);
    setConnLines([]);
    setConnPointer(null);
  }, [clearAdvanceTimer]);

  // Measure connecting line coordinates for Step 5 (Connect Sound to Picture)
  const computeConnLines = useCallback(() => {
    const board = connBoardRef.current;
    if (!board || phase !== 'connectSound') {
      setConnLines([]);
      return;
    }
    const boardRect = board.getBoundingClientRect();
    const lines = [];

    const getAnchor = (el, side) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        x: (side === 'right' ? r.right : r.left) - boardRect.left,
        y: r.top + r.height / 2 - boardRect.top,
      };
    };

    connMatchedLetters.forEach((ltr) => {
      const p1 = getAnchor(connLetterRefs.current[ltr], 'right');
      const p2 = getAnchor(connPicRefs.current[ltr], 'left');
      if (p1 && p2) {
        lines.push({ id: `ok-${ltr}`, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, status: 'correct' });
      }
    });

    if (connWrongPair) {
      const p1 = getAnchor(connLetterRefs.current[connWrongPair.letter], 'right');
      const p2 = getAnchor(connPicRefs.current[connWrongPair.pic], 'left');
      if (p1 && p2) {
        lines.push({
          id: `wrong-${connWrongPair.letter}-${connWrongPair.pic}`,
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          status: 'wrong',
        });
      }
    }

    if (connPointer && !connWrongPair) {
      if (connSelectedLetter && !connSelectedPic) {
        const p1 = getAnchor(connLetterRefs.current[connSelectedLetter], 'right');
        if (p1) {
          lines.push({
            id: 'preview',
            x1: p1.x,
            y1: p1.y,
            x2: connPointer.x,
            y2: connPointer.y,
            status: 'preview',
          });
        }
      } else if (connSelectedPic && !connSelectedLetter) {
        const p1 = getAnchor(connPicRefs.current[connSelectedPic], 'left');
        if (p1) {
          lines.push({
            id: 'preview',
            x1: p1.x,
            y1: p1.y,
            x2: connPointer.x,
            y2: connPointer.y,
            status: 'preview',
          });
        }
      }
    }

    setConnLines(lines);
  }, [phase, connMatchedLetters, connWrongPair, connSelectedLetter, connSelectedPic, connPointer]);

  useEffect(() => {
    computeConnLines();
    if (phase !== 'connectSound') return undefined;
    const onResize = () => computeConnLines();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [phase, connRoundIdx, computeConnLines]);

  const handleSelectChoice = (cardItem) => {
    if (!currentQ || qSolved) return;
    const { target } = currentQ;

    if (cardItem.letter === target.letter) {
      const firstTry = wrongLetters.length === 0;
      setQSolved(true);
      setResults((prev) => [
        ...prev,
        {
          letter: target.letter,
          sound: target.sound,
          spokenSound: target.spokenSound,
          soundAudioUrl: target.soundAudioUrl,
          words: target.words,
          firstTry,
        },
      ]);

      const w1 = target.words[0];
      const w2 = target.words[1];
      setFeedback({
        type: 'correct',
        title: firstTry ? `Spot on, ${firstName}!` : `Good job, ${firstName}!`,
        text: `Letter ${target.letter} (${target.letter} ${target.letter.toLowerCase()}) makes the ${target.sound} sound — ${w1.emoji} ${w1.word} & ${w2.emoji} ${w2.word}!`,
      });

      const isLast = qIdx + 1 >= questions.length;
      playTone(isLast ? 'win' : 'yay');
      if (isLast) {
        triggerGrandCelebration(true);
      } else {
        triggerCorrectBurst();
      }
      if (canSpeak) {
        stopSpeaking();
        speakText(
          `Yes! ${w1.word} and ${w2.word} match Letter ${target.letter}.`,
          {
            rate: 0.86,
            audioUrl: `/audio/b102-assess/correct-${target.letter.toLowerCase()}.mp3`,
          }
        );
      }

      clearAdvanceTimer();
      advanceTimerRef.current = setTimeout(() => {
        if (isLast) {
          markStepPracticed('assess');
          startFreshSoundToPicture();
          setPhase('soundToPicture');
        } else {
          setQIdx((idx) => idx + 1);
          setQSolved(false);
          setWrongLetters([]);
          setFeedback(null);
        }
      }, 1500);
    } else {
      if (wrongLetters.includes(cardItem.letter)) return;
      playTone('wrong');
      setWrongLetters((prev) => [...prev, cardItem.letter]);
      const w1 = target.words[0];
      const w2 = target.words[1];
      setFeedback({
        type: 'wrong',
        title: 'Not quite! Listen closely:',
        text: `Letter ${cardItem.letter} is for ${cardItem.words[0].word} (${cardItem.sound}). Listen to ${w1.word} and ${w2.word} again!`,
      });
      if (canSpeak) {
        stopSpeaking();
        speakText(
          `Not quite! ${cardItem.words[0].word} starts with ${cardItem.letter}. Listen again: ${w1.word}, and ${w2.word}!`,
          { rate: 0.84 }
        );
      }
    }
  };

  // Step 3 Handler: Sound-to-Picture Match
  const handleSelectStpPicture = (cardItem) => {
    if (!currentStpQ || stpSolved) return;
    const { target } = currentStpQ;
    const targetWord = target.words[0];

    if (cardItem.letter === target.letter) {
      const firstTry = stpWrongLetters.length === 0;
      if (firstTry) setStpFirstTry((n) => n + 1);
      setStpSolved(true);
      setStpFeedback({
        type: 'correct',
        title: `Awesome, ${firstName}!`,
        text: `${targetWord.emoji} ${targetWord.word} starts with Letter ${target.letter} (${target.sound})!`,
      });

      const isLast = stpIdx + 1 >= stpQuestions.length;
      playTone(isLast ? 'win' : 'yay');
      if (isLast) triggerGrandCelebration(false);
      else triggerCorrectBurst();

      if (canSpeak) {
        stopSpeaking();
        speakText(`${targetWord.word}!`, {
          rate: 0.85,
          audioUrl: `/audio/b102-assess/word-${target.letter.toLowerCase()}-0.mp3`,
        });
      }

      clearAdvanceTimer();
      advanceTimerRef.current = setTimeout(() => {
        if (isLast) {
          markStepPracticed('soundToPicture');
          startFreshOddOneOut();
          setPhase('oddOneOut');
        } else {
          setStpIdx((idx) => idx + 1);
          setStpSolved(false);
          setStpWrongLetters([]);
          setStpFeedback(null);
        }
      }, 1350);
    } else {
      if (stpWrongLetters.includes(cardItem.letter)) return;
      playTone('wrong');
      setStpWrongLetters((prev) => [...prev, cardItem.letter]);
      setStpFeedback({
        type: 'wrong',
        title: 'Try another picture!',
        text: `${cardItem.words[0].emoji} ${cardItem.words[0].word} starts with ${cardItem.letter} (${cardItem.sound}). Find the picture for Letter ${target.letter} (${target.sound})!`,
      });
      if (canSpeak) {
        stopSpeaking();
        speakText(cardItem.words[0].word, {
          rate: 0.84,
          audioUrl: `/audio/b102-assess/word-${cardItem.letter.toLowerCase()}-0.mp3`,
        });
      }
    }
  };

  // Step 4 Handler: Odd One Out (Sound Detective)
  const handleSelectOddCard = (card) => {
    if (!currentOddRound || oddSolved) return;
    stopOddSequence();
    const { pairItem } = currentOddRound;

    if (card.isOdd) {
      const firstTry = oddWrongIds.length === 0;
      if (firstTry) setOddFirstTry((n) => n + 1);
      setOddSolved(true);
      setOddFeedback({
        type: 'correct',
        title: `Great Sound Detective, ${firstName}!`,
        text: `${card.emoji} ${card.word} starts with ${card.letter} (${card.sound}), while ${pairItem.words[0].word} & ${pairItem.words[1].word} both start with ${pairItem.letter} (${pairItem.sound})!`,
      });

      const isLast = oddIdx + 1 >= oddRounds.length;
      playTone(isLast ? 'win' : 'yay');
      if (isLast) triggerGrandCelebration(false);
      else triggerCorrectBurst();

      if (canSpeak) {
        stopSpeaking();
        speakText(card.word, {
          rate: 0.85,
          audioUrl: `/audio/b102-assess/word-${card.letter.toLowerCase()}-${card.wordIdx}.mp3`,
        });
      }

      clearAdvanceTimer();
      advanceTimerRef.current = setTimeout(() => {
        if (isLast) {
          markStepPracticed('oddOneOut');
          startFreshConnectSound();
          setPhase('connectSound');
        } else {
          setOddIdx((idx) => idx + 1);
          setOddSolved(false);
          setOddWrongIds([]);
          setOddFeedback(null);
        }
      }, 1500);
    } else {
      if (oddWrongIds.includes(card.id)) return;
      playTone('wrong');
      setOddWrongIds((prev) => [...prev, card.id]);
      setOddFeedback({
        type: 'wrong',
        title: 'Keep listening!',
        text: `${card.emoji} ${card.word} starts with ${card.letter} (${card.sound}) — two pictures share that sound. Tap the ONE picture with a different sound!`,
      });
      if (canSpeak) {
        stopSpeaking();
        speakText(card.word, {
          rate: 0.84,
          audioUrl: `/audio/b102-assess/word-${card.letter.toLowerCase()}-${card.wordIdx}.mp3`,
        });
      }
    }
  };

  // Step 5 Handlers: Connect Sound to Picture (Line-Matching)
  const evaluateConnectPair = (letterKey, picKey) => {
    if (!currentConnRound) return;
    const item = PHONICS_BANK.find((x) => x.letter === letterKey);

    if (letterKey === picKey) {
      const nextMatched = [...connMatchedLetters, letterKey];
      setConnMatchedLetters(nextMatched);
      setConnSelectedLetter(null);
      setConnSelectedPic(null);
      setConnWrongPair(null);
      setConnPointer(null);
      setConnFeedback({
        type: 'correct',
        title: `Great match, ${firstName}!`,
        text: item
          ? `Letter ${item.letter} (${item.sound}) matches ${item.words[0].emoji} ${item.words[0].word}!`
          : `Letter ${letterKey} matched!`,
      });

      const roundDone = nextMatched.length >= currentConnRound.letterCards.length;
      const isLastRound = connRoundIdx + 1 >= connRounds.length;
      playTone(roundDone && isLastRound ? 'win' : 'yay');
      if (roundDone && isLastRound) triggerGrandCelebration(true);
      else triggerCorrectBurst();

      if (canSpeak && item) {
        stopSpeaking();
        speakText(item.words[0].word, {
          rate: 0.86,
          audioUrl: `/audio/b102-assess/word-${item.letter.toLowerCase()}-0.mp3`,
        });
      }

      if (roundDone) {
        clearAdvanceTimer();
        advanceTimerRef.current = setTimeout(() => {
          if (isLastRound) {
            markStepPracticed('connectSound');
            setPhase('done');
          } else {
            setConnRoundIdx((idx) => idx + 1);
            setConnMatchedLetters([]);
            setConnSelectedLetter(null);
            setConnSelectedPic(null);
            setConnWrongPair(null);
            setConnFeedback(null);
          }
        }, 1250);
      }
    } else {
      playTone('wrong');
      setConnMistakes((m) => m + 1);
      setConnWrongPair({ letter: letterKey, pic: picKey });
      const picItem = PHONICS_BANK.find((x) => x.letter === picKey);
      setConnFeedback({
        type: 'wrong',
        title: 'Not a match! Try again:',
        text: `${picItem ? `${picItem.words[0].emoji} ${picItem.words[0].word}` : 'That picture'} does not start with Letter ${letterKey}.`,
      });
      clearAdvanceTimer();
      advanceTimerRef.current = setTimeout(() => {
        setConnSelectedLetter(null);
        setConnSelectedPic(null);
        setConnWrongPair(null);
        setConnPointer(null);
      }, 1050);
    }
  };

  const handleSelectConnLetter = (item) => {
    if (connMatchedLetters.includes(item.letter) || connWrongPair) return;
    if (connSelectedPic) {
      setConnSelectedLetter(item.letter);
      evaluateConnectPair(item.letter, connSelectedPic);
    } else {
      playTone('correct');
      setConnSelectedLetter(item.letter);
      setConnFeedback(null);
      playPurePhonicsSound(item);
    }
  };

  const handleSelectConnPic = (item) => {
    if (connMatchedLetters.includes(item.letter) || connWrongPair) return;
    if (connSelectedLetter) {
      setConnSelectedPic(item.letter);
      evaluateConnectPair(connSelectedLetter, item.letter);
    } else {
      playTone('correct');
      setConnSelectedPic(item.letter);
      setConnFeedback(null);
      if (canSpeak) {
        stopSpeaking();
        speakText(item.words[0].word, {
          rate: 0.84,
          audioUrl: `/audio/b102-assess/word-${item.letter.toLowerCase()}-0.mp3`,
        });
      }
    }
  };

  const canSkipVideo = canSkipLesson || practicedSteps.has('video');
  const canSkipCurrentStep = canSkipLesson || practicedSteps.has(phase);

  const handleSkipCurrentStep = () => {
    if (!canSkipCurrentStep) return;
    clearAdvanceTimer();
    stopSpeaking();
    if (videoRef.current) videoRef.current.pause();
    playTone('correct');

    const idx = B102_STEP_ORDER.indexOf(phase);
    const nextStep = idx >= 0 ? B102_STEP_ORDER[idx + 1] : null;
    if (nextStep === 'assess') {
      startFreshAssessment();
      setPhase('assess');
    } else if (nextStep === 'soundToPicture') {
      startFreshSoundToPicture();
      setPhase('soundToPicture');
    } else if (nextStep === 'oddOneOut') {
      startFreshOddOneOut();
      setPhase('oddOneOut');
    } else if (nextStep === 'connectSound') {
      startFreshConnectSound();
      setPhase('connectSound');
    } else if (canSkipLesson && onSkipLesson) {
      onSkipLesson();
    } else {
      setPhase('done');
    }
  };

  // Measurement metrics for completion report
  const totalAnswered = results.length || questions.length;
  const firstTryCount = results.filter((r) => r.firstTry).length;
  const accuracyPct = totalAnswered > 0 ? Math.round((firstTryCount / totalAnswered) * 100) : 0;
  const masteredList = results.filter((r) => r.firstTry);
  const reviewList = results.filter((r) => !r.firstTry);

  const masteryLabel =
    accuracyPct >= 90
      ? '🌟 Phonics Sound Master!'
      : accuracyPct >= 70
      ? '👍 Great Sound Detective!'
      : '💪 Good Effort — Keep Practicing!';

  const collectMeta = () => ({
    seenTitles: [
      `B1.02 Phonemic Awareness • Phonics Videos & Sound Identification Check Set #${lessonSetIndex + 1}`,
    ],
    seenExamples: ['ABC Phonics Chant & Song', `Sound Identification Score: ${accuracyPct}%`],
  });

  const meterPct =
    phase === 'video'
      ? allVideosFinished
        ? 20
        : Math.round(((videosWatched.size + 0.3) / PHONICS_VIDEOS.length) * 20)
      : phase === 'assess'
      ? 20 + Math.round(((qIdx + (qSolved ? 1 : 0)) / questions.length) * 25)
      : phase === 'soundToPicture'
      ? 45 + Math.round(((stpIdx + (stpSolved ? 1 : 0)) / stpQuestions.length) * 20)
      : phase === 'oddOneOut'
      ? 65 + Math.round(((oddIdx + (oddSolved ? 1 : 0)) / oddRounds.length) * 17)
      : phase === 'connectSound'
      ? 82 +
        Math.round(
          ((connRoundIdx * CONNECT_PAIRS_PER_ROUND + connMatchedLetters.length) /
            (CONNECT_ROUNDS * CONNECT_PAIRS_PER_ROUND)) *
            18
        )
      : 100;

  return (
    <div className="journey-stage-card teach-shell">
      {/* Top Bar */}
      <div className="journey-stage-topbar">
        <button
          type="button"
          className="game-hub-back-btn"
          onClick={() => {
            clearAdvanceTimer();
            stopSpeaking();
            if (videoRef.current) videoRef.current.pause();
            onBack(collectMeta());
          }}
        >
          <ArrowLeft size={16} /> Back to Basic 1 Lessons
        </button>

        <div
          className="journey-stage-pill"
          style={{
            background: trackMeta.lightBg,
            color: trackMeta.accentDark,
            borderColor: trackMeta.border,
          }}
        >
          <Film size={14} /> B1.02: Phonemic Awareness • Sound Identification
          {lessonSetIndex > 0 ? ` • Set #${lessonSetIndex + 1}` : ''}
        </div>

        {phase !== 'done' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={!canSkipCurrentStep}
              title={
                canSkipCurrentStep
                  ? 'You already practiced this step — skip ahead'
                  : 'Practice this activity first to unlock Skip'
              }
              onClick={handleSkipCurrentStep}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.42rem 0.85rem',
                borderRadius: 999,
                fontSize: '0.82rem',
                fontWeight: 800,
                border: canSkipCurrentStep ? '1.5px solid #0d9488' : '1.5px solid #cbd5e1',
                background: canSkipCurrentStep ? '#f0fdfa' : '#f1f5f9',
                color: canSkipCurrentStep ? '#0f766e' : '#94a3b8',
                cursor: canSkipCurrentStep ? 'pointer' : 'not-allowed',
              }}
            >
              {canSkipCurrentStep ? <SkipForward size={14} /> : <Lock size={13} />}
              Skip Step
            </button>

            {onSkipLesson && (
              <button
                type="button"
                disabled={!canSkipLesson}
                title={
                  canSkipLesson
                    ? 'You already practiced B1.02 — skip to the next lesson'
                    : 'Complete this lesson first to unlock Skip Lesson'
                }
                onClick={() => {
                  if (!canSkipLesson) return;
                  clearAdvanceTimer();
                  stopSpeaking();
                  if (videoRef.current) videoRef.current.pause();
                  playTone('correct');
                  onSkipLesson();
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.42rem 0.85rem',
                  borderRadius: 999,
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  border: canSkipLesson ? '1.5px solid #2563eb' : '1.5px solid #cbd5e1',
                  background: canSkipLesson ? '#eff6ff' : '#f1f5f9',
                  color: canSkipLesson ? '#1d4ed8' : '#94a3b8',
                  cursor: canSkipLesson ? 'pointer' : 'not-allowed',
                }}
              >
                {canSkipLesson ? <SkipForward size={14} /> : <Lock size={13} />}
                Skip Lesson
              </button>
            )}
          </div>
        )}
      </div>

      {/* Progress Meter */}
      <div className="lab-meter-wrap">
        <div className="lab-meter-bar">
          <div
            className="lab-meter-fill"
            style={{ width: `${Math.max(8, meterPct)}%`, background: trackMeta.accent }}
          />
        </div>
        <span className="lab-meter-label">{meterPct}% Complete</span>
      </div>

      {/* ==================== STEP 1: ABC PHONICS VIDEOS ==================== */}
      {phase !== 'done' && (
        <div className="lesson-stepper-row" aria-label="Lesson steps">
          {[
            { id: 'video', label: '1. Watch' },
            { id: 'assess', label: '2. Sound Check' },
            { id: 'soundToPicture', label: '3. Sound → Picture' },
            { id: 'oddOneOut', label: '4. Odd One Out' },
            { id: 'connectSound', label: '5. Connect' },
          ].map((st) => {
            const isActive = phase === st.id;
            const isDone =
              practicedSteps.has(st.id) ||
              B102_STEP_ORDER.indexOf(phase) > B102_STEP_ORDER.indexOf(st.id);
            return (
              <span
                key={st.id}
                className={`lesson-step-chip ${isActive ? 'active' : isDone ? 'done' : ''}`}
              >
                <i
                  className={
                    isDone && !isActive
                      ? 'fa-solid fa-circle-check'
                      : isActive
                      ? 'fa-solid fa-circle-dot'
                      : 'fa-regular fa-circle'
                  }
                  aria-hidden="true"
                />
                {st.label}
              </span>
            );
          })}
        </div>
      )}

      {phase === 'video' && (
        <div className="b103-card">
          <div className="b103-banner blue compact">
            <div>
              <span className="b103-badge">
                <i className="fa-solid fa-video" aria-hidden="true" />
                Video {videoIdx + 1} of {PHONICS_VIDEOS.length}
              </span>
              <h2>{activeVideo.label}</h2>
            </div>
          </div>

          <div className="b103-body">
            <div className="lesson-video-strip" role="tablist" aria-label="Lesson videos">
              {PHONICS_VIDEOS.map((vid, idx) => {
                const isSelected = idx === videoIdx;
                const isWatched = videosWatched.has(idx);
                return (
                  <button
                    key={vid.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      if (videoRef.current) videoRef.current.pause();
                      playTone('click');
                      setVideoIdx(idx);
                    }}
                    className={`lesson-video-pill ${isSelected ? 'is-active' : ''} ${
                      isWatched ? 'is-watched' : ''
                    }`}
                  >
                    <i className={isWatched ? 'fa-solid fa-circle-check' : 'fa-solid fa-play'} aria-hidden="true" />
                    Video {idx + 1}
                  </button>
                );
              })}
            </div>

            <KidSafeLocalVideoPlayer
              key={activeVideo.src}
              videoRef={videoRef}
              src={activeVideo.src}
              title={activeVideo.label}
              autoPlay
              onEnded={() => {
                setVideosWatched((prev) => {
                  const next = new Set(prev);
                  next.add(videoIdx);
                  return next;
                });
                clearAdvanceTimer();
                if (videoIdx + 1 < PHONICS_VIDEOS.length) {
                  playTone('correct');
                  triggerCorrectBurst(1);
                  advanceTimerRef.current = setTimeout(() => {
                    setVideoIdx(videoIdx + 1);
                  }, 650);
                } else {
                  setAllVideosFinished(true);
                  markStepPracticed('video');
                  playTone('yay');
                  triggerCorrectBurst(2);
                  advanceTimerRef.current = setTimeout(() => {
                    startFreshAssessment();
                    setPhase('assess');
                  }, 900);
                }
              }}
            />

            <div className="lesson-video-footer">
              <span className="lesson-video-hint">
                <i className="fa-solid fa-wand-magic-sparkles" style={{ color: '#2563eb', marginRight: 6 }} aria-hidden="true" />
                Next video plays automatically when finished.
              </span>

              {(allVideosFinished || canSkipVideo) && (
                <button
                  type="button"
                  className="b103-action-btn primary"
                  onClick={() => {
                    clearAdvanceTimer();
                    if (videoRef.current) videoRef.current.pause();
                    playTone('correct');
                    startFreshAssessment();
                    setPhase('assess');
                  }}
                >
                  Start Sound Check <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 2: TWO-WORD SOUND IDENTIFICATION CHECK ==================== */}
      {phase === 'assess' && currentQ && (
        <div className="teach-card">
          <div
            className="teach-card-banner"
            style={{
              background: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)',
            }}
          >
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">
                <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                TWO-WORD SOUND CHECK • {qIdx + 1} OF {questions.length}
              </span>
              <span className="teach-card-step">Listen to Both Words → Pick the Letter!</span>
            </div>
            <div className="teach-card-hero">
              <span className="teach-card-emoji">🖼️</span>
              <h2 className="teach-card-title">Match the Two Words to Their Letter Sound</h2>
            </div>
          </div>

          <div className="teach-card-body">
            {/* 15-Question Progress Strip */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.32rem',
                marginBottom: '1rem',
              }}
            >
              {questions.map((q, idx) => {
                const res = results[idx];
                const isCurrent = idx === qIdx && !qSolved;
                return (
                  <span
                    key={`${q.target.letter}-${idx}`}
                    style={{
                      minWidth: 29,
                      height: 28,
                      padding: '0 0.3rem',
                      borderRadius: 999,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.76rem',
                      fontWeight: 800,
                      background: res
                        ? res.firstTry
                          ? '#dcfce7'
                          : '#fef3c7'
                        : isCurrent
                        ? '#7c3aed'
                        : '#f1f5f9',
                      color: res
                        ? res.firstTry
                          ? '#15803d'
                          : '#b45309'
                        : isCurrent
                        ? '#ffffff'
                        : '#64748b',
                      border: isCurrent ? '2px solid #5b21b6' : '1px solid rgba(15,23,42,0.08)',
                    }}
                  >
                    {res ? (res.firstTry ? '✓' : '★') : idx + 1}
                  </span>
                );
              })}
            </div>

            {/* Two-Word Sound Prompt Card */}
            <div
              style={{
                padding: '1rem 1.15rem',
                borderRadius: 18,
                background: 'linear-gradient(135deg, #faf5ff 0%, #fdf2f8 100%)',
                border: '2px solid #f5d0fe',
                marginBottom: '1.1rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    aria-label="Hear both words"
                    onClick={() => speakQuestionPrompt(currentQ)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 54,
                      height: 54,
                      borderRadius: 16,
                      border: 'none',
                      background: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)',
                      color: '#ffffff',
                      fontSize: '1.25rem',
                      fontWeight: 900,
                      cursor: canSpeak ? 'pointer' : 'default',
                      boxShadow: '0 6px 14px rgba(124, 58, 237, 0.24)',
                    }}
                  >
                    {qSolved ? currentQ.target.sound : <Volume2 size={26} />}
                  </button>
                  <div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.76rem',
                        fontWeight: 800,
                        color: '#7e22ce',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      Two-Word Sound Check
                    </p>
                    <h3 style={{ margin: '0.15rem 0 0', fontSize: '1.12rem', fontWeight: 800, color: '#0f172a' }}>
                      {currentQ.target.isEndingSound
                        ? 'Which letter makes the ending sound of these two words?'
                        : 'Which letter makes the beginning sound of these two words?'}
                    </h3>
                  </div>
                </div>

                {canSpeak && (
                  <button
                    type="button"
                    onClick={() => speakQuestionPrompt(currentQ)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.38rem',
                      padding: '0.5rem 0.95rem',
                      borderRadius: 999,
                      border: '2px solid #7c3aed',
                      background: '#ffffff',
                      color: '#5b21b6',
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Volume2 size={15} /> Hear Both Words
                  </button>
                )}
              </div>

              {/* Two Interactive Picture-Word Cards */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.85rem',
                  flexWrap: 'wrap',
                  marginTop: '0.95rem',
                }}
              >
                {currentQ.target.words.map((w, wordIdx) => (
                  <button
                    key={w.word}
                    type="button"
                    onClick={() => {
                      if (!canSpeak) return;
                      stopSpeaking();
                      speakText(w.word, {
                        rate: 0.82,
                        audioUrl: `/audio/b102-assess/word-${currentQ.target.letter.toLowerCase()}-${wordIdx}.mp3`,
                      });
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      padding: '0.65rem 1.15rem',
                      borderRadius: 16,
                      background: '#ffffff',
                      border: '2px solid #e9d5ff',
                      boxShadow: '0 4px 12px rgba(124, 58, 237, 0.1)',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ fontSize: '2.1rem', lineHeight: 1 }}>{w.emoji}</span>
                    <span style={{ fontSize: '1.08rem', fontWeight: 800, color: '#1e1b4b' }}>
                      {w.word}
                    </span>
                    <Volume2 size={15} color="#7c3aed" />
                  </button>
                ))}
              </div>
            </div>

            {/* 4 Letter Choice Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '0.9rem',
                marginBottom: '1rem',
              }}
            >
              {currentQ.cards.map((card, cIdx) => {
                const theme = CARD_THEMES[cIdx % CARD_THEMES.length];
                const isTarget = card.letter === currentQ.target.letter;
                const isCorrectPick = qSolved && isTarget;
                const isWrongPick = wrongLetters.includes(card.letter);
                const isDisabled = qSolved || isWrongPick;

                return (
                  <button
                    key={card.letter}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSelectChoice(card)}
                    style={{
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.35rem',
                      minHeight: 136,
                      padding: '1rem 0.75rem',
                      borderRadius: 20,
                      background: isCorrectPick
                        ? '#dcfce7'
                        : isWrongPick
                        ? '#fee2e2'
                        : theme.bg,
                      border: isCorrectPick
                        ? '3px solid #16a34a'
                        : isWrongPick
                        ? '2.5px solid #ef4444'
                        : `2.5px solid ${theme.border}`,
                      boxShadow: isCorrectPick
                        ? '0 10px 22px rgba(22, 163, 74, 0.24)'
                        : isWrongPick
                        ? 'none'
                        : '0 6px 14px rgba(15, 23, 42, 0.08)',
                      transform: isCorrectPick ? 'scale(1.04)' : 'scale(1)',
                      opacity: isWrongPick ? 0.58 : qSolved && !isTarget ? 0.45 : 1,
                      cursor: isDisabled ? 'default' : 'pointer',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    {isCorrectPick && (
                      <span
                        style={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: '#16a34a',
                          color: '#ffffff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.8rem',
                          fontWeight: 900,
                        }}
                      >
                        ✓
                      </span>
                    )}
                    {isWrongPick && (
                      <span
                        style={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: '#ef4444',
                          color: '#ffffff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.78rem',
                          fontWeight: 900,
                        }}
                      >
                        ✕
                      </span>
                    )}

                    <span
                      style={{
                        fontSize: '2.7rem',
                        fontWeight: 900,
                        lineHeight: 1.05,
                        color: isCorrectPick
                          ? '#15803d'
                          : isWrongPick
                          ? '#b91c1c'
                          : theme.text,
                        fontFamily: '"Nunito", "Comic Sans MS", "Segoe UI", sans-serif',
                      }}
                    >
                      {card.letter} {card.letter.toLowerCase()}
                    </span>

                    {isCorrectPick ? (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          padding: '0.2rem 0.65rem',
                          borderRadius: 999,
                          background: '#ffffff',
                          color: '#15803d',
                          fontSize: '0.82rem',
                          fontWeight: 800,
                          border: '1px solid #86efac',
                        }}
                      >
                        {card.sound} • {card.words[0].emoji} {card.words[0].word}
                      </span>
                    ) : (
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.55rem',
                          borderRadius: 999,
                          background: isWrongPick ? '#fecaca' : theme.badge,
                          color: isWrongPick ? '#991b1b' : theme.text,
                        }}
                      >
                        {isWrongPick ? `Says ${card.sound}` : 'Tap to choose'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div
                className={`journey-coach-feedback ${
                  feedback.type === 'correct' ? 'correct' : 'wrong'
                }`}
                style={{ marginBottom: '0.9rem' }}
              >
                <CheckCircle2 size={18} />
                <div>
                  <strong>{feedback.title}</strong>
                  <p>{feedback.text}</p>
                </div>
              </div>
            )}

            <div className="teach-card-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  clearAdvanceTimer();
                  stopSpeaking();
                  setPhase('video');
                }}
              >
                <ArrowLeft size={15} /> Back to Videos
              </button>

              <span style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 700 }}>
                First-Try Accuracy: {firstTryCount} / {results.length || 0} • Q{qIdx + 1}/
                {questions.length}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 3: SOUND-TO-PICTURE MATCH (LETTER -> PICTURE) ==================== */}
      {phase === 'soundToPicture' && currentStpQ && (
        <div className="teach-card">
          <div
            className="teach-card-banner"
            style={{ background: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)' }}
          >
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">
                <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                SOUND-TO-PICTURE • {stpIdx + 1} OF {stpQuestions.length}
              </span>
              <span className="teach-card-step">Hear the Letter Sound → Pick the Picture!</span>
            </div>
            <div className="teach-card-hero">
              <span className="teach-card-emoji">🎯</span>
              <h2 className="teach-card-title">Find the Picture That Starts With This Sound</h2>
            </div>
          </div>

          <div className="teach-card-body">
            {/* Progress Pills */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.32rem',
                marginBottom: '1rem',
              }}
            >
              {stpQuestions.map((q, idx) => {
                const isDone = idx < stpIdx || (idx === stpIdx && stpSolved);
                const isCurrent = idx === stpIdx && !stpSolved;
                return (
                  <span
                    key={`stp-${q.target.letter}-${idx}`}
                    style={{
                      minWidth: 29,
                      height: 28,
                      padding: '0 0.3rem',
                      borderRadius: 999,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.76rem',
                      fontWeight: 800,
                      background: isDone ? '#dcfce7' : isCurrent ? '#0d9488' : '#f1f5f9',
                      color: isDone ? '#15803d' : isCurrent ? '#ffffff' : '#64748b',
                      border: isCurrent ? '2px solid #0f766e' : '1px solid rgba(15,23,42,0.08)',
                    }}
                  >
                    {isDone ? '✓' : idx + 1}
                  </span>
                );
              })}
            </div>

            {/* Target Letter & Sound Prompt */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.8rem',
                padding: '1rem 1.2rem',
                borderRadius: 18,
                background: 'linear-gradient(135deg, #f0fdfa 0%, #eff6ff 100%)',
                border: '2px solid #99f6e4',
                marginBottom: '1.1rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => playPurePhonicsSound(currentStpQ.target)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: 74,
                    height: 62,
                    padding: '0 0.9rem',
                    borderRadius: 16,
                    border: 'none',
                    background: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)',
                    color: '#ffffff',
                    fontSize: '1.85rem',
                    fontWeight: 900,
                    cursor: 'pointer',
                    boxShadow: '0 6px 14px rgba(13, 148, 136, 0.25)',
                    fontFamily: '"Nunito", "Comic Sans MS", "Segoe UI", sans-serif',
                  }}
                >
                  {currentStpQ.target.letter} {currentStpQ.target.letter.toLowerCase()}
                </button>
                <div>
                  <p style={{ margin: 0, fontSize: '0.76rem', fontWeight: 800, color: '#0f766e', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Sound {currentStpQ.target.sound}
                  </p>
                  <h3 style={{ margin: '0.15rem 0 0', fontSize: '1.12rem', fontWeight: 800, color: '#0f172a' }}>
                    Which picture starts with Letter {currentStpQ.target.letter}?
                  </h3>
                </div>
              </div>

              {canSpeak && (
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => playPurePhonicsSound(currentStpQ.target)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.5rem 0.9rem',
                      borderRadius: 999,
                      border: '2px solid #0d9488',
                      background: '#ffffff',
                      color: '#0f766e',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Volume2 size={15} /> Hear Sound
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      speakText(
                        `Which picture starts with letter ${currentStpQ.target.letter}? Tap the matching picture.`,
                        {
                          rate: 0.84,
                          audioUrl: `/audio/b102-assess/stp-${currentStpQ.target.letter.toLowerCase()}.mp3`,
                        }
                      );
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.5rem 0.9rem',
                      borderRadius: 999,
                      border: '2px solid #2563eb',
                      background: '#ffffff',
                      color: '#1d4ed8',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Volume2 size={15} /> Repeat Prompt
                  </button>
                </div>
              )}
            </div>

            {/* 4 Drawn Picture Choice Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '0.9rem',
                marginBottom: '1rem',
              }}
            >
              {currentStpQ.cards.map((card, cIdx) => {
                const theme = CARD_THEMES[cIdx % CARD_THEMES.length];
                const isTarget = card.letter === currentStpQ.target.letter;
                const isCorrectPick = stpSolved && isTarget;
                const isWrongPick = stpWrongLetters.includes(card.letter);
                const isDisabled = stpSolved || isWrongPick;

                return (
                  <button
                    key={`stp-card-${card.letter}`}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSelectStpPicture(card)}
                    style={{
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.45rem',
                      minHeight: 146,
                      padding: '0.95rem 0.75rem',
                      borderRadius: 20,
                      background: isCorrectPick ? '#dcfce7' : isWrongPick ? '#fee2e2' : '#ffffff',
                      border: isCorrectPick
                        ? '3px solid #16a34a'
                        : isWrongPick
                        ? '2.5px solid #ef4444'
                        : `2.5px solid ${theme.border}`,
                      boxShadow: isCorrectPick
                        ? '0 10px 22px rgba(22, 163, 74, 0.24)'
                        : isWrongPick
                        ? 'none'
                        : '0 6px 14px rgba(15, 23, 42, 0.08)',
                      transform: isCorrectPick ? 'scale(1.04)' : 'scale(1)',
                      opacity: isWrongPick ? 0.56 : stpSolved && !isTarget ? 0.45 : 1,
                      cursor: isDisabled ? 'default' : 'pointer',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    <AlphabetDrawing letter={card.letter} size={74} />
                    {isCorrectPick || isWrongPick ? (
                      <span
                        style={{
                          padding: '0.18rem 0.65rem',
                          borderRadius: 999,
                          background: isCorrectPick ? '#16a34a' : '#fecaca',
                          color: isCorrectPick ? '#ffffff' : '#991b1b',
                          fontSize: '0.82rem',
                          fontWeight: 800,
                        }}
                      >
                        {card.words[0].word}
                      </span>
                    ) : (
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.55rem',
                          borderRadius: 999,
                          background: theme.badge,
                          color: theme.text,
                        }}
                      >
                        Tap picture
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {stpFeedback && (
              <div
                className={`journey-coach-feedback ${
                  stpFeedback.type === 'correct' ? 'correct' : 'wrong'
                }`}
                style={{ marginBottom: '0.9rem' }}
              >
                <CheckCircle2 size={18} />
                <div>
                  <strong>{stpFeedback.title}</strong>
                  <p>{stpFeedback.text}</p>
                </div>
              </div>
            )}

            <div className="teach-card-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  clearAdvanceTimer();
                  stopSpeaking();
                  setPhase('assess');
                }}
              >
                <ArrowLeft size={15} /> Back to Sound Check
              </button>
              <span style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 700 }}>
                First-Try: {stpFirstTry} • Q{stpIdx + 1}/{stpQuestions.length}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 4: ODD ONE OUT (SOUND DETECTIVE) ==================== */}
      {phase === 'oddOneOut' && currentOddRound && (
        <div className="teach-card">
          <div
            className="teach-card-banner"
            style={{ background: 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)' }}
          >
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">
                <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                ODD ONE OUT • {oddIdx + 1} OF {oddRounds.length}
              </span>
              <span className="teach-card-step">2 Pictures Share a Sound → Find the Different One!</span>
            </div>
            <div className="teach-card-hero">
              <span className="teach-card-emoji">🕵️</span>
              <h2 className="teach-card-title">Sound Detective: Spot the Odd One Out!</h2>
            </div>
          </div>

          <div className="teach-card-body">
            {/* Progress Pills */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.35rem',
                marginBottom: '1rem',
              }}
            >
              {oddRounds.map((r, idx) => {
                const isDone = idx < oddIdx || (idx === oddIdx && oddSolved);
                const isCurrent = idx === oddIdx && !oddSolved;
                return (
                  <span
                    key={`odd-${r.pairItem.letter}-${idx}`}
                    style={{
                      minWidth: 30,
                      height: 28,
                      padding: '0 0.35rem',
                      borderRadius: 999,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.76rem',
                      fontWeight: 800,
                      background: isDone ? '#dcfce7' : isCurrent ? '#ea580c' : '#f1f5f9',
                      color: isDone ? '#15803d' : isCurrent ? '#ffffff' : '#64748b',
                      border: isCurrent ? '2px solid #c2410c' : '1px solid rgba(15,23,42,0.08)',
                    }}
                  >
                    {isDone ? '✓' : idx + 1}
                  </span>
                );
              })}
            </div>

            {/* Instruction Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
                padding: '0.9rem 1.15rem',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #fff7ed 0%, #fefce8 100%)',
                border: '2px solid #fed7aa',
                marginBottom: '1.1rem',
              }}
            >
              <div>
                <p style={{ margin: 0, fontSize: '0.76rem', fontWeight: 800, color: '#c2410c', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Listen to All 3 Pictures
                </p>
                <h3 style={{ margin: '0.15rem 0 0', fontSize: '1.08rem', fontWeight: 800, color: '#0f172a' }}>
                  Which ONE picture starts with a DIFFERENT sound?
                </h3>
              </div>

              {canSpeak && (
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => playOddCardsSequence(currentOddRound, false)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.48rem 0.9rem',
                      borderRadius: 999,
                      border: '2px solid #ea580c',
                      background: '#ea580c',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Volume2 size={15} /> Hear All 3
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopOddSequence();
                      stopSpeaking();
                      speakText(
                        'Listen to the three pictures. Tap the one that starts with a different sound.',
                        { rate: 0.84, audioUrl: '/audio/b102-assess/odd-intro.mp3' }
                      );
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.48rem 0.9rem',
                      borderRadius: 999,
                      border: '2px solid #ea580c',
                      background: '#ffffff',
                      color: '#c2410c',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Volume2 size={15} /> Hear Rule
                  </button>
                </div>
              )}
            </div>

            {/* 3 Picture Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                gap: '0.95rem',
                marginBottom: '1rem',
              }}
            >
              {currentOddRound.cards.map((card, cIdx) => {
                const theme = CARD_THEMES[cIdx % CARD_THEMES.length];
                const isCorrectPick = oddSolved && card.isOdd;
                const isWrongPick = oddWrongIds.includes(card.id);
                const isSpeakingNow = oddSpeakingCardId === card.id;
                const isDisabled = oddSolved || isWrongPick;

                return (
                  <div
                    key={card.id}
                    role="button"
                    tabIndex={isDisabled ? -1 : 0}
                    onClick={() => {
                      if (!isDisabled) handleSelectOddCard(card);
                    }}
                    onKeyDown={(e) => {
                      if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleSelectOddCard(card);
                      }
                    }}
                    style={{
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      minHeight: 175,
                      padding: '1.05rem 0.85rem',
                      borderRadius: 20,
                      background: isCorrectPick
                        ? '#dcfce7'
                        : isWrongPick
                        ? '#fee2e2'
                        : isSpeakingNow
                        ? '#fff7ed'
                        : '#ffffff',
                      border: isCorrectPick
                        ? '3px solid #16a34a'
                        : isWrongPick
                        ? '2.5px solid #ef4444'
                        : isSpeakingNow
                        ? '3px solid #ea580c'
                        : `2.5px solid ${theme.border}`,
                      boxShadow: isCorrectPick
                        ? '0 10px 22px rgba(22, 163, 74, 0.24)'
                        : isSpeakingNow
                        ? '0 10px 24px rgba(234, 88, 12, 0.28)'
                        : isWrongPick
                        ? 'none'
                        : '0 6px 14px rgba(15, 23, 42, 0.08)',
                      transform: isCorrectPick || isSpeakingNow ? 'scale(1.04)' : 'scale(1)',
                      opacity: isWrongPick ? 0.6 : oddSolved && !card.isOdd ? 0.6 : 1,
                      cursor: isDisabled ? 'default' : 'pointer',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    {isSpeakingNow && (
                      <span
                        style={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          padding: '0.15rem 0.5rem',
                          borderRadius: 999,
                          background: '#ea580c',
                          color: '#ffffff',
                          fontSize: '0.7rem',
                          fontWeight: 800,
                        }}
                      >
                        🔊 Speaking
                      </span>
                    )}
                    <span style={{ fontSize: '3.25rem', lineHeight: 1 }}>{card.emoji}</span>
                    <span style={{ fontSize: '1.02rem', fontWeight: 800, color: '#0f172a' }}>
                      {oddSolved || isWrongPick ? `${card.word} (${card.sound})` : 'Tap if Odd One Out'}
                    </span>
                    {canSpeak && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          stopOddSequence();
                          stopSpeaking();
                          speakText(card.word, {
                            rate: 0.84,
                            audioUrl: `/audio/b102-assess/word-${card.letter.toLowerCase()}-${card.wordIdx}.mp3`,
                          });
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          padding: '0.32rem 0.75rem',
                          borderRadius: 999,
                          border: `1.5px solid ${theme.border}`,
                          background: theme.bg,
                          color: theme.text,
                          fontWeight: 800,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                        }}
                      >
                        <Volume2 size={14} /> Hear Word
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {oddFeedback && (
              <div
                className={`journey-coach-feedback ${
                  oddFeedback.type === 'correct' ? 'correct' : 'wrong'
                }`}
                style={{ marginBottom: '0.9rem' }}
              >
                <CheckCircle2 size={18} />
                <div>
                  <strong>{oddFeedback.title}</strong>
                  <p>{oddFeedback.text}</p>
                </div>
              </div>
            )}

            <div className="teach-card-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  clearAdvanceTimer();
                  stopSpeaking();
                  setPhase('soundToPicture');
                }}
              >
                <ArrowLeft size={15} /> Back to Sound-to-Picture
              </button>
              <span style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 700 }}>
                First-Try: {oddFirstTry} • Round {oddIdx + 1}/{oddRounds.length}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 5: CONNECT SOUND TO PICTURE (LINE-MATCHING) ==================== */}
      {phase === 'connectSound' && currentConnRound && (
        <div className="teach-card">
          <div
            className="teach-card-banner"
            style={{ background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)' }}
          >
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">
                <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                CONNECT SOUND TO PICTURE • ROUND {connRoundIdx + 1} OF {connRounds.length}
              </span>
              <span className="teach-card-step">Tap a Letter Sound, Then Tap Its Picture!</span>
            </div>
            <div className="teach-card-hero">
              <span className="teach-card-emoji">🔗</span>
              <h2 className="teach-card-title">Connect Each Letter Sound to Its Picture</h2>
            </div>
          </div>

          <div className="teach-card-body">
            {/* Round Pills */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.38rem',
                marginBottom: '1rem',
              }}
            >
              {connRounds.map((_, idx) => {
                const isDone = idx < connRoundIdx;
                const isCurrent = idx === connRoundIdx;
                return (
                  <span
                    key={`conn-r-${idx}`}
                    style={{
                      padding: '0.25rem 0.7rem',
                      borderRadius: 999,
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      background: isDone ? '#dcfce7' : isCurrent ? '#2563eb' : '#f1f5f9',
                      color: isDone ? '#15803d' : isCurrent ? '#ffffff' : '#64748b',
                    }}
                  >
                    {isDone ? `✓ Round ${idx + 1}` : `Round ${idx + 1}`}
                  </span>
                );
              })}
            </div>

            {/* Interactive 2-Column Line-Matching Board */}
            <div
              ref={connBoardRef}
              onPointerMove={(e) => {
                if (!connSelectedLetter && !connSelectedPic) return;
                const rect = connBoardRef.current?.getBoundingClientRect();
                if (!rect) return;
                setConnPointer({ x: e.clientX - rect.left, y: e.clientY - rect.top });
              }}
              onPointerLeave={() => setConnPointer(null)}
              style={{
                position: 'relative',
                display: 'grid',
                gridTemplateColumns: '1fr minmax(56px, 110px) 1fr',
                gap: '0.5rem',
                alignItems: 'center',
                padding: '0.9rem 0.65rem',
                borderRadius: 20,
                background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)',
                border: '2px solid #bfdbfe',
                marginBottom: '1rem',
              }}
            >
              {/* SVG Connecting Lines Layer */}
              <svg
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                  overflow: 'visible',
                  zIndex: 2,
                }}
              >
                {connLines.map((ln) => (
                  <line
                    key={ln.id}
                    x1={ln.x1}
                    y1={ln.y1}
                    x2={ln.x2}
                    y2={ln.y2}
                    stroke={
                      ln.status === 'correct'
                        ? '#16a34a'
                        : ln.status === 'wrong'
                        ? '#ef4444'
                        : '#3b82f6'
                    }
                    strokeWidth={ln.status === 'preview' ? 3 : 4.5}
                    strokeDasharray={ln.status === 'preview' ? '7 6' : undefined}
                    strokeLinecap="round"
                  />
                ))}
              </svg>

              {/* Left Column: Letter Sound Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', zIndex: 3 }}>
                <div style={{ textAlign: 'center', fontSize: '0.76rem', fontWeight: 800, color: '#1d4ed8', textTransform: 'uppercase' }}>
                  Letter Sounds
                </div>
                {currentConnRound.letterCards.map((item) => {
                  const isMatched = connMatchedLetters.includes(item.letter);
                  const isSelected = connSelectedLetter === item.letter;
                  const isWrong = connWrongPair?.letter === item.letter;
                  return (
                    <button
                      key={`cl-${item.letter}`}
                      ref={(el) => {
                        connLetterRefs.current[item.letter] = el;
                      }}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleSelectConnLetter(item)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        minHeight: 74,
                        padding: '0.6rem 0.85rem',
                        borderRadius: 16,
                        background: isMatched
                          ? '#dcfce7'
                          : isWrong
                          ? '#fee2e2'
                          : isSelected
                          ? '#dbeafe'
                          : '#ffffff',
                        border: isMatched
                          ? '2.5px solid #16a34a'
                          : isWrong
                          ? '2.5px solid #ef4444'
                          : isSelected
                          ? '3px solid #2563eb'
                          : '2px solid #93c5fd',
                        color: isMatched ? '#15803d' : isWrong ? '#b91c1c' : '#1e3a8a',
                        fontSize: '1.65rem',
                        fontWeight: 900,
                        cursor: isMatched ? 'default' : 'pointer',
                        fontFamily: '"Nunito", "Comic Sans MS", "Segoe UI", sans-serif',
                        boxShadow: isSelected ? '0 6px 14px rgba(37, 99, 235, 0.22)' : '0 3px 8px rgba(15, 23, 42, 0.06)',
                      }}
                    >
                      <span>
                        {item.letter} {item.letter.toLowerCase()}
                      </span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, opacity: 0.85 }}>
                        {item.sound}
                      </span>
                      <Volume2 size={16} />
                    </button>
                  );
                })}
              </div>

              {/* Center Spacer for Lines */}
              <div aria-hidden="true" />

              {/* Right Column: Drawn Picture Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', zIndex: 3 }}>
                <div style={{ textAlign: 'center', fontSize: '0.76rem', fontWeight: 800, color: '#7e22ce', textTransform: 'uppercase' }}>
                  Pictures
                </div>
                {currentConnRound.pictureCards.map((item) => {
                  const isMatched = connMatchedLetters.includes(item.letter);
                  const isSelected = connSelectedPic === item.letter;
                  const isWrong = connWrongPair?.pic === item.letter;
                  return (
                    <button
                      key={`cp-${item.letter}`}
                      ref={(el) => {
                        connPicRefs.current[item.letter] = el;
                      }}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleSelectConnPic(item)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.55rem',
                        minHeight: 74,
                        padding: '0.45rem 0.75rem',
                        borderRadius: 16,
                        background: isMatched
                          ? '#dcfce7'
                          : isWrong
                          ? '#fee2e2'
                          : isSelected
                          ? '#f3e8ff'
                          : '#ffffff',
                        border: isMatched
                          ? '2.5px solid #16a34a'
                          : isWrong
                          ? '2.5px solid #ef4444'
                          : isSelected
                          ? '3px solid #7c3aed'
                          : '2px solid #d8b4fe',
                        cursor: isMatched ? 'default' : 'pointer',
                        boxShadow: isSelected ? '0 6px 14px rgba(124, 58, 237, 0.22)' : '0 3px 8px rgba(15, 23, 42, 0.06)',
                      }}
                    >
                      <AlphabetDrawing letter={item.letter} size={56} />
                      {isMatched && (
                        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#15803d' }}>
                          {item.words[0].word}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {connFeedback && (
              <div
                className={`journey-coach-feedback ${
                  connFeedback.type === 'correct' ? 'correct' : 'wrong'
                }`}
                style={{ marginBottom: '0.9rem' }}
              >
                <CheckCircle2 size={18} />
                <div>
                  <strong>{connFeedback.title}</strong>
                  <p>{connFeedback.text}</p>
                </div>
              </div>
            )}

            <div className="teach-card-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  clearAdvanceTimer();
                  stopSpeaking();
                  setPhase('oddOneOut');
                }}
              >
                <ArrowLeft size={15} /> Back to Odd One Out
              </button>
              <span style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 700 }}>
                Matched: {connMatchedLetters.length}/{currentConnRound.letterCards.length} • Mistakes: {connMistakes}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 6: SOUND IDENTIFICATION MEASUREMENT REPORT ==================== */}
      {phase === 'done' && (
        <div className="journey-lesson-done">
          <div
            className="journey-done-icon"
            style={{ background: trackMeta.lightBg, color: trackMeta.accent }}
          >
            <Award size={42} />
          </div>
          <h2>{masteryLabel}</h2>
          <p>
            Well done, <strong>{firstName}</strong>! Here is your{' '}
            <strong>Letter Sound Identification</strong> report from the Phonics videos:
          </p>

          {/* Measurement Breakdown Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.7rem',
              maxWidth: 540,
              margin: '1rem auto',
            }}
          >
            <div
              style={{
                padding: '0.8rem',
                borderRadius: 16,
                background: '#f0fdf4',
                border: '2px solid #86efac',
              }}
            >
              <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#15803d' }}>
                {accuracyPct}%
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#166534' }}>
                First-Try Accuracy ({firstTryCount}/{totalAnswered})
              </div>
            </div>

            <div
              style={{
                padding: '0.8rem',
                borderRadius: 16,
                background: '#faf5ff',
                border: '2px solid #d8b4fe',
              }}
            >
              <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#7e22ce' }}>
                {firstTryCount}/{totalAnswered}
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6b21a8' }}>
                Two-Word Sound Matches
              </div>
            </div>

            <div
              style={{
                padding: '0.8rem',
                borderRadius: 16,
                background: '#eff6ff',
                border: '2px solid #93c5fd',
              }}
            >
              <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#1d4ed8' }}>
                {reviewList.length === 0 ? '0' : reviewList.length}
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#1e40af' }}>
                {reviewList.length === 0 ? 'Perfect — None to Review!' : 'Sounds to Practice Again'}
              </div>
            </div>
          </div>

          {/* Interactive Letter Sounds Review Strip */}
          {results.length > 0 && (
            <div
              style={{
                maxWidth: 540,
                margin: '0.9rem auto 1.15rem',
                padding: '0.85rem 1rem',
                borderRadius: 16,
                background: '#f8fafc',
                border: '1.5px solid #e2e8f0',
                textAlign: 'left',
              }}
            >
              {masteredList.length > 0 && (
                <div style={{ marginBottom: reviewList.length > 0 ? '0.65rem' : 0 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#15803d', marginBottom: '0.35rem' }}>
                    ✓ Mastered Sounds (Tap any letter to hear):
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {masteredList.map((item) => (
                      <button
                        key={`m-${item.letter}`}
                        type="button"
                        onClick={() => playPurePhonicsSound(item)}
                        style={{
                          padding: '0.25rem 0.6rem',
                          borderRadius: 999,
                          background: '#dcfce7',
                          border: '1.5px solid #86efac',
                          color: '#15803d',
                          fontWeight: 800,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                        }}
                      >
                        {item.letter} {item.sound} 🔊
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {reviewList.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#b45309', marginBottom: '0.35rem' }}>
                    ↻ Sounds to Practice Again (Tap to listen):
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {reviewList.map((item) => (
                      <button
                        key={`r-${item.letter}`}
                        type="button"
                        onClick={() => playPurePhonicsSound(item)}
                        style={{
                          padding: '0.25rem 0.6rem',
                          borderRadius: 999,
                          background: '#fef3c7',
                          border: '1.5px solid #f59e0b',
                          color: '#b45309',
                          fontWeight: 800,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                        }}
                      >
                        {item.letter} {item.sound} 🔊
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Reward Strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap',
              margin: '0 auto 1.25rem',
              maxWidth: 480,
              padding: '0.85rem 1.1rem',
              borderRadius: 16,
              background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
              border: '2px solid #f59e0b',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 800, color: '#b45309', fontSize: '0.95rem' }}>
              <Sparkles size={16} /> +60 XP
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 800, color: '#92400e', fontSize: '0.95rem' }}>
              <Coins size={16} /> Coins Bonus
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 800, color: '#15803d', fontSize: '0.9rem' }}>
              <Star size={16} fill="#facc15" color="#ca8a04" /> B1.02 Complete!
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, color: '#0369a1', fontSize: '0.88rem' }}>
              <Trophy size={15} /> B1.03 Unlocked!
            </span>
          </div>

          <div className="journey-done-actions">
            {onRequestNextSet && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  startFreshAssessment();
                  startFreshSoundToPicture();
                  startFreshOddOneOut();
                  startFreshConnectSound();
                  setPhase('assess');
                }}
              >
                <RotateCcw size={15} /> Practice Activities Again
              </button>
            )}
            <button
              type="button"
              className="teach-cta-btn"
              style={{ background: trackMeta.gradient }}
              onClick={() => {
                const payload = {
                  xpEarned: 60,
                  correct: firstTryCount,
                  answered: totalAnswered,
                  ...collectMeta(),
                };
                if (onGoNextTopic) {
                  onGoNextTopic(payload);
                } else {
                  onCompleteLesson(payload);
                }
              }}
            >
              {nextTopicLabel} <ArrowRight size={17} />
            </button>
          </div>
          <SupportFundLessonCard />
        </div>
      )}
    </div>
  );
}
