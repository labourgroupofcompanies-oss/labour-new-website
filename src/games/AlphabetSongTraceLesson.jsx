import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Coins,
  Eraser,
  Film,
  Lock,
  PenTool,
  RotateCcw,
  SkipForward,
  Sparkles,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import { playTone } from '../lib/gameAudio';
import { speakText, stopSpeaking, isSpeechSupported } from '../lib/gameSpeech';
import { triggerCorrectBurst, triggerGrandCelebration } from '../components/GameRewards';
import AlphabetDrawing from '../components/AlphabetDrawings';
import KidSafeLocalVideoPlayer from '../components/KidSafeLocalVideoPlayer';
import { SupportFundLessonCard } from '../components/SupportFundModal';

const ALPHABET_VIDEOS = [
  {
    id: 'video-1',
    label: 'Video 1: Finny the Shark ABC',
    emoji: '🦈',
    src: '/assets/lessons/alphabet-song.mp4',
  },
  {
    id: 'video-2',
    label: 'Video 2: Calm & Cheerful ABC',
    emoji: '🎵',
    src: '/assets/lessons/alphabet-song-2.mp4',
  },
  {
    id: 'video-3',
    label: 'Video 3: A–Z Letter Sounds & Words',
    emoji: '🔤',
    src: '/assets/lessons/alphabet-song-3.mp4',
  },
];

const ALPHABET_TRACE_LIST = [
  { letter: 'A', emoji: '🍎', word: 'Apple' },
  { letter: 'B', emoji: '⚽', word: 'Ball' },
  { letter: 'C', emoji: '🐈', word: 'Cat' },
  { letter: 'D', emoji: '🐕', word: 'Dog' },
  { letter: 'E', emoji: '🥚', word: 'Egg' },
  { letter: 'F', emoji: '🐟', word: 'Fish' },
  { letter: 'G', emoji: '🐐', word: 'Goat' },
  { letter: 'H', emoji: '🐓', word: 'Hen' },
  { letter: 'I', emoji: '🖋️', word: 'Ink' },
  { letter: 'J', emoji: '🏺', word: 'Jug' },
  { letter: 'K', emoji: '🪁', word: 'Kite' },
  { letter: 'L', emoji: '🦁', word: 'Lion' },
  { letter: 'M', emoji: '🥭', word: 'Mango' },
  { letter: 'N', emoji: '🪺', word: 'Nest' },
  { letter: 'O', emoji: '🍊', word: 'Orange' },
  { letter: 'P', emoji: '✏️', word: 'Pencil' },
  { letter: 'Q', emoji: '👑', word: 'Queen' },
  { letter: 'R', emoji: '🌧️', word: 'Rain' },
  { letter: 'S', emoji: '☀️', word: 'Sun' },
  { letter: 'T', emoji: '🌳', word: 'Tree' },
  { letter: 'U', emoji: '☂️', word: 'Umbrella' },
  { letter: 'V', emoji: '🚐', word: 'Van' },
  { letter: 'W', emoji: '💧', word: 'Water' },
  { letter: 'X', emoji: '🎼', word: 'Xylophone' },
  { letter: 'Y', emoji: '🍠', word: 'Yam' },
  { letter: 'Z', emoji: '🦓', word: 'Zebra' },
];

const RECOGNITION_SET_SIZES = [9, 9, 8]; // 9 + 9 + 8 = all 26 letters A–Z with zero repeats across rounds
const RECOGNITION_TOTAL_SETS = RECOGNITION_SET_SIZES.length;
const CASE_MATCH_ROUNDS = 5;
const CASE_MATCH_PAIRS_PER_ROUND = 4; // 5 rounds × 4 pairs = 20 uppercase-lowercase pairs

const SORT_LETTER_GROUPS = [
  ['A', 'B', 'C', 'D', 'E'],
  ['F', 'G', 'H', 'I', 'J'],
  ['K', 'L', 'M', 'N', 'O'],
  ['P', 'Q', 'R', 'S', 'T'],
  ['U', 'V', 'W', 'X', 'Y', 'Z'],
];

function buildSortLetterRounds() {
  return SORT_LETTER_GROUPS.map((ordered) => {
    const items = ordered
      .map((ltr) => ALPHABET_TRACE_LIST.find((x) => x.letter === ltr))
      .filter(Boolean);
    let scrambled = shuffleArray(items);
    // Guarantee the tiles start scrambled (not already in alphabetical order)
    if (scrambled.every((item, idx) => item.letter === ordered[idx]) && scrambled.length > 1) {
      scrambled = [...scrambled.slice(1), scrambled[0]];
    }
    return { ordered: items, scrambled };
  });
}

function buildCaseMatchRounds(
  roundCount = CASE_MATCH_ROUNDS,
  pairsPerRound = CASE_MATCH_PAIRS_PER_ROUND
) {
  const pool = shuffleArray(ALPHABET_TRACE_LIST).slice(0, roundCount * pairsPerRound);
  const rounds = [];
  for (let i = 0; i < roundCount; i += 1) {
    const slice = pool.slice(i * pairsPerRound, (i + 1) * pairsPerRound);
    rounds.push({
      upperCards: shuffleArray(slice),
      lowerCards: shuffleArray(slice),
    });
  }
  return rounds;
}
const RECOGNITION_CARD_THEMES = [
  { bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8', badge: '#dbeafe' },
  { bg: '#fef3c7', border: '#fcd34d', text: '#b45309', badge: '#fde68a' },
  { bg: '#f3e8ff', border: '#d8b4fe', text: '#7e22ce', badge: '#e9d5ff' },
  { bg: '#ecfeff', border: '#67e8f9', text: '#0e7490', badge: '#cffafe' },
  { bg: '#fce7f3', border: '#f9a8d4', text: '#be185d', badge: '#fbcfe8' },
  { bg: '#f0fdf4', border: '#86efac', text: '#15803d', badge: '#dcfce7' },
];

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getRecognitionPromptSpeech(target) {
  if (!target) return '';
  return `Find and tap on letter ${target.letter}, as in ${target.word}!`;
}

function getRecognitionPromptAudioUrl(target) {
  if (!target?.letter) return '';
  return `/audio/b101-recognize/${target.letter.toLowerCase()}.mp3?v=3`;
}

function buildRecognitionSets() {
  const shuffledAll = shuffleArray(ALPHABET_TRACE_LIST);
  let cursor = 0;
  return RECOGNITION_SET_SIZES.map((size) => {
    const targets = shuffledAll.slice(cursor, cursor + size);
    cursor += size;
    return targets.map((target) => {
      const distractors = shuffleArray(
        ALPHABET_TRACE_LIST.filter((item) => item.letter !== target.letter)
      ).slice(0, 5);
      const cards = shuffleArray([target, ...distractors]);
      return { target, cards };
    });
  });
}

const CRAYON_COLORS = [
  { id: 'blue', label: 'Blue', hex: '#2563eb' },
  { id: 'orange', label: 'Orange', hex: '#ea580c' },
  { id: 'green', label: 'Green', hex: '#16a34a' },
  { id: 'purple', label: 'Purple', hex: '#7c3aed' },
  { id: 'pink', label: 'Pink', hex: '#db2777' },
  { id: 'teal', label: 'Teal', hex: '#0d9488' },
];

const B101_PRACTICED_STORAGE_KEY = 'labour_b101_practiced_steps_v1';
const B101_STEP_ORDER = ['video', 'recognize', 'matchCase', 'sortLetters', 'trace'];

function loadPracticedSteps() {
  try {
    const raw = localStorage.getItem(B101_PRACTICED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function savePracticedSteps(stepSet) {
  try {
    localStorage.setItem(B101_PRACTICED_STORAGE_KEY, JSON.stringify([...stepSet]));
  } catch {
    // ignore storage errors
  }
}

export default function AlphabetSongTraceLesson({
  trackMeta,
  playerName = 'Champion',
  lessonSetIndex = 0,
  canSkipLesson = false,
  onSkipLesson = null,
  nextTopicLabel = 'Next Lesson: B1.02',
  onTraceRewardEarned,
  onGoNextTopic,
  onRequestNextSet,
  onCompleteLesson,
  onBack,
}) {
  const firstName = String(playerName || 'Champion').trim() || 'Champion';
  const canSpeak = isSpeechSupported();

  // 'video' -> 'recognize' -> 'matchCase' -> 'sortLetters' -> 'trace' -> 'done'
  const [phase, setPhase] = useState('video');
  const [practicedSteps, setPracticedSteps] = useState(() => loadPracticedSteps());
  const [videoIdx, setVideoIdx] = useState(0);
  const [videosWatched, setVideosWatched] = useState(() => new Set());
  const [allVideosFinished, setAllVideosFinished] = useState(false);
  const videoRef = useRef(null);
  const activeVideo = ALPHABET_VIDEOS[videoIdx] || ALPHABET_VIDEOS[0];

  // Phase 2: Letter Recognition Practice state (3 non-repeating rounds covering all 26 A–Z letters)
  const [recogSetIdx, setRecogSetIdx] = useState(0);
  const [recogSets, setRecogSets] = useState(() => buildRecognitionSets());
  const [recogIdx, setRecogIdx] = useState(0);
  const [recogSolved, setRecogSolved] = useState(false);
  const [recogWrongLetters, setRecogWrongLetters] = useState([]);
  const [recogFeedback, setRecogFeedback] = useState(null);
  const [recogFirstTry, setRecogFirstTry] = useState(0);
  const [recogCompleted, setRecogCompleted] = useState(false);
  const recogRounds = recogSets[recogSetIdx] || [];
  const currentRecogRound = recogRounds[recogIdx] || null;
  const allRecogSetsDone = recogCompleted && recogSetIdx + 1 >= RECOGNITION_TOTAL_SETS;

  // Phase 3: Match Uppercase to Small Case (Lowercase) Letters state
  const [matchRounds, setMatchRounds] = useState(() => buildCaseMatchRounds());
  const [matchRoundIdx, setMatchRoundIdx] = useState(0);
  const [selectedUpper, setSelectedUpper] = useState(null);
  const [selectedLower, setSelectedLower] = useState(null);
  const [matchedLetters, setMatchedLetters] = useState([]);
  const [matchWrongPair, setMatchWrongPair] = useState(null);
  const [matchFeedback, setMatchFeedback] = useState(null);
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [matchCompleted, setMatchCompleted] = useState(false);
  const [matchLines, setMatchLines] = useState([]);
  const [matchPointer, setMatchPointer] = useState(null);
  const matchBoardRef = useRef(null);
  const upperCardRefs = useRef({});
  const lowerCardRefs = useRef({});
  const currentMatchRound = matchRounds[matchRoundIdx] || null;

  // Phase 4: Letter Sorting (Alphabetical Order A–Z) state
  const [sortRounds, setSortRounds] = useState(() => buildSortLetterRounds());
  const [sortRoundIdx, setSortRoundIdx] = useState(0);
  const [sortedLetters, setSortedLetters] = useState([]);
  const [sortWrongLetter, setSortWrongLetter] = useState(null);
  const [sortFeedback, setSortFeedback] = useState(null);
  const [sortMistakes, setSortMistakes] = useState(0);
  const [sortCompleted, setSortCompleted] = useState(false);
  const currentSortRound = sortRounds[sortRoundIdx] || null;

  const markStepPracticed = useCallback((stepKey) => {
    setPracticedSteps((prev) => {
      if (prev.has(stepKey)) return prev;
      const next = new Set(prev);
      next.add(stepKey);
      savePracticedSteps(next);
      return next;
    });
  }, []);

  // Automatically record practiced status as soon as each step is completed
  useEffect(() => {
    if (allVideosFinished) markStepPracticed('video');
  }, [allVideosFinished, markStepPracticed]);

  useEffect(() => {
    if (allRecogSetsDone) markStepPracticed('recognize');
  }, [allRecogSetsDone, markStepPracticed]);

  useEffect(() => {
    if (matchCompleted) markStepPracticed('matchCase');
  }, [matchCompleted, markStepPracticed]);

  useEffect(() => {
    if (sortCompleted) markStepPracticed('sortLetters');
  }, [sortCompleted, markStepPracticed]);

  useEffect(() => {
    if (phase === 'done') markStepPracticed('trace');
  }, [phase, markStepPracticed]);

  const canSkipCurrentStep = canSkipLesson || practicedSteps.has(phase);

  const handleSkipCurrentStep = () => {
    if (!canSkipCurrentStep) return;
    clearAdvanceTimer();
    stopSpeaking();
    if (videoRef.current) videoRef.current.pause();
    playTone('correct');

    const idx = B101_STEP_ORDER.indexOf(phase);
    const nextStep = idx >= 0 ? B101_STEP_ORDER[idx + 1] : null;
    if (nextStep === 'recognize') {
      startFreshRecognition(0);
      setPhase('recognize');
    } else if (nextStep === 'matchCase') {
      startFreshCaseMatch();
      setPhase('matchCase');
    } else if (nextStep === 'sortLetters') {
      startFreshLetterSort();
      setPhase('sortLetters');
    } else if (nextStep === 'trace') {
      setPhase('trace');
    } else if (canSkipLesson && onSkipLesson) {
      onSkipLesson();
    } else {
      setPhase('done');
    }
  };

  // Individual A–Z Tracing state
  const [letterIdx, setLetterIdx] = useState(0);
  const [crayonColor, setCrayonColor] = useState(CRAYON_COLORS[0].hex);
  const [tracePct, setTracePct] = useState(0);
  const [letterSolved, setLetterSolved] = useState(false);
  const [showHandGuide, setShowHandGuide] = useState(true);

  const canvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const guideCanvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef(null);
  const beadsRef = useRef([]); // array of {x, y, hit: boolean} evenly spaced along every stroke
  const demoStrokesRef = useRef([]); // exact measured demo strokes for Letter A hand guide
  const demoRafRef = useRef(null);
  const solvedRef = useRef(false);
  const pendingCompleteRef = useRef(false);
  const advanceTimerRef = useRef(null);
  const rewardClaimedRef = useRef(false);
  const [rewardInfo, setRewardInfo] = useState(null);

  const currentItem = ALPHABET_TRACE_LIST[letterIdx] || ALPHABET_TRACE_LIST[0];
  const currentPair = `${currentItem.letter} ${currentItem.letter.toLowerCase()}`;
  const nextItem = ALPHABET_TRACE_LIST[letterIdx + 1] || null;
  const nextPair = nextItem ? `${nextItem.letter} ${nextItem.letter.toLowerCase()}` : '';

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  // Ensure teacher voice NEVER plays on B1.01 video phase & clean up timers/RAF
  useEffect(() => {
    stopSpeaking();
    return () => {
      stopSpeaking();
      clearAdvanceTimer();
      if (demoRafRef.current) cancelAnimationFrame(demoRafRef.current);
    };
  }, [clearAdvanceTimer]);

  // Auto-play the Alphabet Song video whenever the lesson card opens or the user switches videos
  useEffect(() => {
    if (phase !== 'video') return;
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Browser may require a direct tap if opened without a prior click
      });
    }
  }, [phase, activeVideo.src]);

  // Reset recognition, tracing & start from Video 1 (Finny the Shark ABC) when lessonSetIndex changes
  useEffect(() => {
    clearAdvanceTimer();
    setRecogSetIdx(0);
    setRecogSets(buildRecognitionSets());
    setRecogIdx(0);
    setRecogSolved(false);
    setRecogWrongLetters([]);
    setRecogFeedback(null);
    setRecogFirstTry(0);
    setRecogCompleted(false);
    setMatchRounds(buildCaseMatchRounds());
    setMatchRoundIdx(0);
    setSelectedUpper(null);
    setSelectedLower(null);
    setMatchedLetters([]);
    setMatchWrongPair(null);
    setMatchFeedback(null);
    setMatchMistakes(0);
    setMatchCompleted(false);
    setMatchLines([]);
    setMatchPointer(null);
    setSortRounds(buildSortLetterRounds());
    setSortRoundIdx(0);
    setSortedLetters([]);
    setSortWrongLetter(null);
    setSortFeedback(null);
    setSortMistakes(0);
    setSortCompleted(false);
    setLetterIdx(0);
    setTracePct(0);
    setLetterSolved(false);
    setShowHandGuide(true);
    solvedRef.current = false;
    rewardClaimedRef.current = false;
    setRewardInfo(null);
    setVideoIdx(0);
    setVideosWatched(new Set());
    setAllVideosFinished(false);
  }, [lessonSetIndex, clearAdvanceTimer]);

  // Speak the target letter aloud automatically on each Letter Recognition round
  useEffect(() => {
    if (phase === 'recognize' && !recogCompleted && currentRecogRound && canSpeak) {
      stopSpeaking();
      speakText(getRecognitionPromptSpeech(currentRecogRound.target), {
        rate: 0.84,
        audioUrl: getRecognitionPromptAudioUrl(currentRecogRound.target),
      });
    }
  }, [phase, recogIdx, recogCompleted, currentRecogRound, canSpeak]);

  const startFreshRecognition = useCallback(
    (nextSetIdx = 0) => {
      clearAdvanceTimer();
      stopSpeaking();
      if (nextSetIdx === 0) {
        setRecogSets(buildRecognitionSets());
      }
      setRecogSetIdx(nextSetIdx);
      setRecogIdx(0);
      setRecogSolved(false);
      setRecogWrongLetters([]);
      setRecogFeedback(null);
      setRecogFirstTry(0);
      setRecogCompleted(false);
    },
    [clearAdvanceTimer]
  );

  const handleRecognitionCardTap = (cardItem) => {
    if (!currentRecogRound || recogSolved || recogCompleted) return;
    const { target } = currentRecogRound;

    if (cardItem.letter === target.letter) {
      const hadMistake = recogWrongLetters.length > 0;
      if (!hadMistake) {
        setRecogFirstTry((n) => n + 1);
      }
      setRecogSolved(true);
      setRecogFeedback({
        type: 'correct',
        title: `Well done, ${firstName}!`,
        text: `That is Letter ${target.letter} (${target.letter} ${target.letter.toLowerCase()}) — ${target.letter} is for ${target.word}!`,
      });

      const isLastRound = recogIdx + 1 >= recogRounds.length;
      playTone(isLastRound ? 'win' : 'yay');
      if (isLastRound) {
        triggerGrandCelebration(false);
      } else {
        triggerCorrectBurst();
      }
      if (canSpeak) {
        stopSpeaking();
        speakText(`Yes! Letter ${target.letter}, for ${target.word}!`, { rate: 0.88 });
      }

      clearAdvanceTimer();
      advanceTimerRef.current = setTimeout(() => {
        if (isLastRound) {
          setRecogCompleted(true);
        } else {
          setRecogIdx((idx) => idx + 1);
          setRecogSolved(false);
          setRecogWrongLetters([]);
          setRecogFeedback(null);
        }
      }, 1350);
    } else {
      if (recogWrongLetters.includes(cardItem.letter)) return;
      playTone('wrong');
      setRecogWrongLetters((prev) => [...prev, cardItem.letter]);
      setRecogFeedback({
        type: 'wrong',
        title: 'Nice try! Listen closely:',
        text: `That card is Letter ${cardItem.letter} (${cardItem.letter} ${cardItem.letter.toLowerCase()}). Tap "Hear Letter" and try again!`,
      });
      if (canSpeak) {
        stopSpeaking();
        speakText(
          `That is letter ${cardItem.letter}, as in ${cardItem.word}. Try again, find letter ${target.letter}, as in ${target.word}!`,
          {
            rate: 0.85,
          }
        );
      }
    }
  };

  // Phase 3: Uppercase -> Small Case Matching helpers
  const startFreshCaseMatch = useCallback(() => {
    clearAdvanceTimer();
    stopSpeaking();
    setMatchRounds(buildCaseMatchRounds());
    setMatchRoundIdx(0);
    setSelectedUpper(null);
    setSelectedLower(null);
    setMatchedLetters([]);
    setMatchWrongPair(null);
    setMatchFeedback(null);
    setMatchMistakes(0);
    setMatchCompleted(false);
    setMatchLines([]);
    setMatchPointer(null);
  }, [clearAdvanceTimer]);

  // Measure card anchor coordinates for connecting lines in Phase 3
  const computeMatchLines = useCallback(() => {
    const board = matchBoardRef.current;
    if (!board || phase !== 'matchCase' || matchCompleted) {
      setMatchLines([]);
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

    matchedLetters.forEach((ltr) => {
      const p1 = getAnchor(upperCardRefs.current[ltr], 'right');
      const p2 = getAnchor(lowerCardRefs.current[ltr], 'left');
      if (p1 && p2) {
        lines.push({
          id: `ok-${ltr}`,
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          status: 'correct',
        });
      }
    });

    if (matchWrongPair) {
      const p1 = getAnchor(upperCardRefs.current[matchWrongPair.upper], 'right');
      const p2 = getAnchor(lowerCardRefs.current[matchWrongPair.lower], 'left');
      if (p1 && p2) {
        lines.push({
          id: `wrong-${matchWrongPair.upper}-${matchWrongPair.lower}`,
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          status: 'wrong',
        });
      }
    }

    if (matchPointer && !matchWrongPair) {
      if (selectedUpper && !selectedLower) {
        const p1 = getAnchor(upperCardRefs.current[selectedUpper], 'right');
        if (p1) {
          lines.push({
            id: 'preview',
            x1: p1.x,
            y1: p1.y,
            x2: matchPointer.x,
            y2: matchPointer.y,
            status: 'preview',
          });
        }
      } else if (selectedLower && !selectedUpper) {
        const p1 = getAnchor(lowerCardRefs.current[selectedLower], 'left');
        if (p1) {
          lines.push({
            id: 'preview',
            x1: p1.x,
            y1: p1.y,
            x2: matchPointer.x,
            y2: matchPointer.y,
            status: 'preview',
          });
        }
      }
    }

    setMatchLines(lines);
  }, [phase, matchCompleted, matchedLetters, matchWrongPair, selectedUpper, selectedLower, matchPointer]);

  useEffect(() => {
    computeMatchLines();
    if (phase !== 'matchCase') return undefined;
    const onResize = () => computeMatchLines();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [phase, matchRoundIdx, computeMatchLines]);

  // Brief voice instruction when entering Match Uppercase to Small Case
  useEffect(() => {
    if (phase === 'matchCase' && matchRoundIdx === 0 && !matchCompleted && canSpeak) {
      stopSpeaking();
      speakText('Match each big uppercase letter to its small lowercase partner!', { rate: 0.86 });
    }
  }, [phase, matchRoundIdx, matchCompleted, canSpeak]);

  // Phase 4: Letter Sorting helpers
  const startFreshLetterSort = useCallback(() => {
    clearAdvanceTimer();
    stopSpeaking();
    setSortRounds(buildSortLetterRounds());
    setSortRoundIdx(0);
    setSortedLetters([]);
    setSortWrongLetter(null);
    setSortFeedback(null);
    setSortMistakes(0);
    setSortCompleted(false);
  }, [clearAdvanceTimer]);

  useEffect(() => {
    if (phase === 'sortLetters' && !sortCompleted && currentSortRound && canSpeak) {
      const firstLtr = currentSortRound.ordered[0]?.letter || 'A';
      const lastLtr = currentSortRound.ordered[currentSortRound.ordered.length - 1]?.letter || 'E';
      stopSpeaking();
      speakText(
        `Sort the letters in alphabetical order from ${firstLtr} to ${lastLtr}! Tap the first letter!`,
        { rate: 0.86 }
      );
    }
  }, [phase, sortRoundIdx, sortCompleted, currentSortRound, canSpeak]);

  const handleSortTileTap = (item) => {
    if (!currentSortRound || sortCompleted || sortedLetters.includes(item.letter)) return;
    const expectedItem = currentSortRound.ordered[sortedLetters.length];
    if (!expectedItem) return;

    if (item.letter === expectedItem.letter) {
      const nextSorted = [...sortedLetters, item.letter];
      setSortedLetters(nextSorted);
      setSortWrongLetter(null);

      const roundDone = nextSorted.length >= currentSortRound.ordered.length;
      const isLastSortRound = sortRoundIdx + 1 >= sortRounds.length;

      setSortFeedback({
        type: 'correct',
        title: roundDone ? `Awesome, ${firstName}!` : 'Correct order!',
        text: roundDone
          ? `You sorted ${currentSortRound.ordered.map((x) => x.letter).join(', ')} in alphabetical order!`
          : `✓ ${item.letter} (${item.emoji} ${item.word}) is in the right spot!`,
      });

      playTone(roundDone && isLastSortRound ? 'win' : 'yay');
      if (roundDone && isLastSortRound) {
        triggerGrandCelebration(false);
      } else {
        triggerCorrectBurst();
      }
      if (canSpeak) {
        stopSpeaking();
        if (roundDone) {
          speakText(
            `Well done! ${currentSortRound.ordered.map((x) => x.letter).join(', ')}!`,
            { rate: 0.86 }
          );
        } else {
          speakText(`Yes! ${item.letter}!`, { rate: 0.9 });
        }
      }

      if (roundDone) {
        clearAdvanceTimer();
        advanceTimerRef.current = setTimeout(() => {
          if (isLastSortRound) {
            setSortCompleted(true);
          } else {
            setSortRoundIdx((idx) => idx + 1);
            setSortedLetters([]);
            setSortWrongLetter(null);
            setSortFeedback(null);
          }
        }, 1450);
      }
    } else {
      playTone('wrong');
      setSortMistakes((m) => m + 1);
      setSortWrongLetter(item.letter);
      const prevLetter = sortedLetters[sortedLetters.length - 1];
      const hintText = prevLetter
        ? `Not ${item.letter}! Which letter comes right after ${prevLetter}?`
        : `Not ${item.letter}! Which letter comes FIRST in this group?`;
      setSortFeedback({
        type: 'wrong',
        title: '✕ Not in order yet:',
        text: hintText,
      });
      if (canSpeak) {
        stopSpeaking();
        speakText(hintText, { rate: 0.86 });
      }
      clearAdvanceTimer();
      advanceTimerRef.current = setTimeout(() => {
        setSortWrongLetter(null);
      }, 900);
    }
  };

  const evaluateCaseMatchPair = (upperLetter, lowerLetter) => {
    if (!currentMatchRound || matchCompleted) return;
    const matchedItem = ALPHABET_TRACE_LIST.find((item) => item.letter === upperLetter);

    if (upperLetter === lowerLetter) {
      const nextMatched = [...matchedLetters, upperLetter];
      setMatchedLetters(nextMatched);
      setSelectedUpper(null);
      setSelectedLower(null);
      setMatchWrongPair(null);
      setMatchPointer(null);
      setMatchFeedback({
        type: 'correct',
        title: `Great match, ${firstName}!`,
        text: `Big ${upperLetter} matches small ${upperLetter.toLowerCase()}${
          matchedItem ? ` (${matchedItem.emoji} ${matchedItem.word})` : ''
        }!`,
      });

      const roundDone = nextMatched.length >= currentMatchRound.upperCards.length;
      const isLastMatchRound = matchRoundIdx + 1 >= matchRounds.length;

      playTone(roundDone && isLastMatchRound ? 'win' : 'yay');
      if (roundDone && isLastMatchRound) {
        triggerGrandCelebration(false);
      } else {
        triggerCorrectBurst();
      }
      if (canSpeak) {
        stopSpeaking();
        speakText(`Great match! Big ${upperLetter} and small ${upperLetter}!`, { rate: 0.88 });
      }

      if (roundDone) {
        clearAdvanceTimer();
        advanceTimerRef.current = setTimeout(() => {
          if (isLastMatchRound) {
            setMatchCompleted(true);
          } else {
            setMatchRoundIdx((idx) => idx + 1);
            setMatchedLetters([]);
            setSelectedUpper(null);
            setSelectedLower(null);
            setMatchWrongPair(null);
            setMatchFeedback(null);
          }
        }, 1250);
      }
    } else {
      playTone('wrong');
      setMatchMistakes((m) => m + 1);
      setMatchWrongPair({ upper: upperLetter, lower: lowerLetter });
      setMatchFeedback({
        type: 'wrong',
        title: 'Not a match! Try again:',
        text: `Big ${upperLetter} and small ${lowerLetter.toLowerCase()} are different letters. Find the small partner for ${upperLetter}!`,
      });
      if (canSpeak) {
        stopSpeaking();
        speakText(`Not a match. Try again and find the small partner for ${upperLetter}!`, {
          rate: 0.85,
        });
      }
      clearAdvanceTimer();
      advanceTimerRef.current = setTimeout(() => {
        setSelectedUpper(null);
        setSelectedLower(null);
        setMatchWrongPair(null);
        setMatchPointer(null);
      }, 1150);
    }
  };

  const handleSelectUpperCard = (letter) => {
    if (matchCompleted || matchedLetters.includes(letter) || matchWrongPair) return;
    if (selectedLower) {
      setSelectedUpper(letter);
      evaluateCaseMatchPair(letter, selectedLower);
    } else {
      playTone('correct');
      setSelectedUpper(letter);
      setMatchFeedback(null);
      if (canSpeak) {
        stopSpeaking();
        speakText(`Big ${letter}. Now tap its small partner!`, { rate: 0.88 });
      }
    }
  };

  const handleSelectLowerCard = (letter) => {
    if (matchCompleted || matchedLetters.includes(letter) || matchWrongPair) return;
    if (selectedUpper) {
      setSelectedLower(letter);
      evaluateCaseMatchPair(selectedUpper, letter);
    } else {
      playTone('correct');
      setSelectedLower(letter);
      setMatchFeedback(null);
      if (canSpeak) {
        stopSpeaking();
        speakText(`Small ${letter}. Now tap its big uppercase partner!`, { rate: 0.88 });
      }
    }
  };

  /* ============================================================================
     INDIVIDUAL ALPHABET TRACING CANVAS + CHECKPOINT BEAD MONITOR
     Places visible checkpoint beads evenly along every stroke of the letter.
     Progress reaches 100% ONLY when ALL beads are traced, and advances cleanly
     once the learner finishes their stroke (pointerUp).
     ============================================================================ */
  const drawBeadOverlay = useCallback(() => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);

    const beads = beadsRef.current;
    for (let i = 0; i < beads.length; i += 1) {
      const b = beads[i];
      ctx.save();
      if (b.hit) {
        // Subtle green dot once traced so the learner's crayon shines through
        ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Clear glowing amber checkpoint dot showing parts still to trace
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }, []);

  const initTracingBoard = useCallback(
    (targetLetter) => {
      const canvas = canvasRef.current;
      const overlay = overlayCanvasRef.current;
      if (!canvas) return;
      const width = 560;
      const height = 270;
      canvas.width = width;
      canvas.height = height;
      if (overlay) {
        overlay.width = width;
        overlay.height = height;
      }

      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, width, height);

      // Draw Basic 1 exercise book ruled guidelines (leaving room for lowercase descenders like g, j, p, q, y)
      ctx.save();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, 46);
      ctx.lineTo(width - 28, 46);
      ctx.moveTo(28, 206);
      ctx.lineTo(width - 28, 206);
      ctx.stroke();

      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(28, 126);
      ctx.lineTo(width - 28, 126);
      ctx.stroke();
      ctx.restore();

      // Draw big uppercase + lowercase pair (e.g. "A a") as dotted guide letters
      const fontSpec = `800 166px "Nunito", "Comic Sans MS", "Segoe UI", sans-serif`;

      ctx.save();
      ctx.font = fontSpec;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.fillText(targetLetter, width / 2, 202);

      ctx.lineWidth = 4;
      ctx.setLineDash([8, 7]);
      ctx.strokeStyle = '#64748b';
      ctx.strokeText(targetLetter, width / 2, 202);
      ctx.restore();

      // Build offscreen filled letter mask to place evenly-spaced interior checkpoint beads
      const off = guideCanvasRef.current || document.createElement('canvas');
      guideCanvasRef.current = off;
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      octx.clearRect(0, 0, width, height);
      octx.font = fontSpec;
      octx.textAlign = 'center';
      octx.textBaseline = 'alphabetic';
      octx.fillStyle = '#000000';
      octx.fillText(targetLetter, width / 2, 202);

      const img = octx.getImageData(0, 0, width, height).data;
      const isSolid = (x, y) => {
        if (x < 0 || y < 0 || x >= width || y >= height) return false;
        return img[(y * width + x) * 4 + 3] > 180;
      };

      // Prefer interior stroke-center pixels (3px margin so thin lowercase stems & i/j dots are included)
      const candidates = [];
      for (let y = 16; y < height - 16; y += 4) {
        for (let x = 16; x < width - 16; x += 4) {
          if (
            isSolid(x, y) &&
            isSolid(x - 3, y) &&
            isSolid(x + 3, y) &&
            isSolid(x, y - 3) &&
            isSolid(x, y + 3)
          ) {
            candidates.push({ x, y });
          }
        }
      }

      // Greedy spacing (~24px apart) so every arm, leg, curve, and crossbar gets checkpoint beads
      const minSpacingSq = 24 * 24;
      const beads = [];
      for (let i = 0; i < candidates.length; i += 1) {
        const c = candidates[i];
        let tooClose = false;
        for (let j = 0; j < beads.length; j += 1) {
          const dx = beads[j].x - c.x;
          const dy = beads[j].y - c.y;
          if (dx * dx + dy * dy < minSpacingSq) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose) {
          beads.push({ x: c.x, y: c.y, hit: false });
        }
      }

      beadsRef.current = beads;

      // Measure exact bounding box of the uppercase "A" (left half) for an accurate hand-tracing demo
      let aMinX = width;
      let aMaxX = 0;
      let aMinY = height;
      let aMaxY = 0;
      for (let i = 0; i < candidates.length; i += 1) {
        const pt = candidates[i];
        if (pt.x < width * 0.52) {
          if (pt.x < aMinX) aMinX = pt.x;
          if (pt.x > aMaxX) aMaxX = pt.x;
          if (pt.y < aMinY) aMinY = pt.y;
          if (pt.y > aMaxY) aMaxY = pt.y;
        }
      }
      if (aMaxX > aMinX && aMaxY > aMinY) {
        const cx = (aMinX + aMaxX) / 2;
        const w = aMaxX - aMinX;
        const h = aMaxY - aMinY;
        const barY = aMinY + h * 0.66;
        demoStrokesRef.current = [
          // 1. Left leg of A (top -> bottom-left)
          { x1: cx, y1: aMinY + 4, x2: aMinX + 6, y2: aMaxY - 2 },
          // 2. Right leg of A (top -> bottom-right)
          { x1: cx, y1: aMinY + 4, x2: aMaxX - 6, y2: aMaxY - 2 },
          // 3. Crossbar of A (left -> right)
          { x1: aMinX + w * 0.22, y1: barY, x2: aMaxX - w * 0.22, y2: barY },
        ];
      } else {
        demoStrokesRef.current = [];
      }

      solvedRef.current = false;
      pendingCompleteRef.current = false;
      drawingRef.current = false;
      lastPtRef.current = null;
      setTracePct(0);
      setLetterSolved(false);
      drawBeadOverlay();
    },
    [drawBeadOverlay]
  );

  useEffect(() => {
    if (phase === 'trace' && currentItem) {
      initTracingBoard(currentPair);
      if (canSpeak) {
        stopSpeaking();
        speakText(`Letter ${currentItem.letter}`, { rate: 0.8 });
      }
    } else if (phase !== 'recognize' && phase !== 'matchCase' && phase !== 'sortLetters') {
      stopSpeaking();
    }
  }, [phase, letterIdx, currentItem, currentPair, initTracingBoard, canSpeak]);

  // Live animated hand-tracing demo on the first letter (A) until the learner starts tracing
  useEffect(() => {
    if (demoRafRef.current) {
      cancelAnimationFrame(demoRafRef.current);
      demoRafRef.current = null;
    }
    if (phase !== 'trace' || letterIdx !== 0 || !showHandGuide || letterSolved) {
      drawBeadOverlay();
      return undefined;
    }

    const strokes = demoStrokesRef.current;
    if (!strokes.length) return undefined;

    const strokeDur = 950; // ms per stroke
    const pauseDur = 350; // ms pause between strokes
    const unitDur = strokeDur + pauseDur;
    const totalCycle = strokes.length * unitDur + 500;
    let startTime = null;

    const renderDemoFrame = (ts) => {
      if (!startTime) startTime = ts;
      const elapsed = (ts - startTime) % totalCycle;

      // Draw checkpoint beads first
      drawBeadOverlay();

      const overlay = overlayCanvasRef.current;
      if (!overlay) return;
      const ctx = overlay.getContext('2d');

      // Draw completed demo strokes + current animating stroke + pointing hand at fingertip
      let handX = strokes[0].x1;
      let handY = strokes[0].y1;
      let showHand = true;

      const activeStrokeIdx = Math.floor(elapsed / unitDur);
      if (activeStrokeIdx >= strokes.length) {
        // Brief pause showing completed demo before restarting
        showHand = false;
      }

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.55)';
      ctx.lineWidth = 14;

      for (let i = 0; i < strokes.length; i += 1) {
        const s = strokes[i];
        if (i < activeStrokeIdx) {
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        } else if (i === activeStrokeIdx) {
          const local = elapsed - i * unitDur;
          const t = Math.min(1, local / strokeDur);
          const curX = s.x1 + (s.x2 - s.x1) * t;
          const curY = s.y1 + (s.y2 - s.y1) * t;

          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(curX, curY);
          ctx.stroke();

          handX = curX;
          handY = curY;
        }
      }

      if (showHand) {
        // Soft ripple ring right under fingertip
        ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
        ctx.beginPath();
        ctx.arc(handX, handY, 15, 0, Math.PI * 2);
        ctx.fill();

        // Pointing hand emoji aligned so index fingertip touches (handX, handY)
        ctx.font = '38px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('👆🏾', handX + 4, handY - 4);
      }
      ctx.restore();

      demoRafRef.current = requestAnimationFrame(renderDemoFrame);
    };

    demoRafRef.current = requestAnimationFrame(renderDemoFrame);
    return () => {
      if (demoRafRef.current) {
        cancelAnimationFrame(demoRafRef.current);
        demoRafRef.current = null;
      }
      drawBeadOverlay();
    };
  }, [phase, letterIdx, showHandGuide, letterSolved, drawBeadOverlay]);

  const getCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleLetterCompleted = useCallback(() => {
    if (solvedRef.current) return;
    solvedRef.current = true;
    drawingRef.current = false;
    lastPtRef.current = null;
    setLetterSolved(true);

    const isLast = letterIdx + 1 >= ALPHABET_TRACE_LIST.length;
    playTone(isLast ? 'victory' : 'yay');
    if (isLast) {
      triggerGrandCelebration(true);
    } else {
      triggerCorrectBurst();
    }

    clearAdvanceTimer();
    advanceTimerRef.current = setTimeout(() => {
      if (isLast) {
        if (!rewardClaimedRef.current) {
          rewardClaimedRef.current = true;
          const earned = {
            xpEarned: 60,
            coinsEarned: 15,
            correct: 26,
            answered: 26,
            seenTitles: [`B1.01 Alphabet Video & A–Z Letter Tracing Set #${lessonSetIndex + 1}`],
            seenExamples: ['A–Z Alphabet Tracing'],
          };
          setRewardInfo(earned);
          if (onTraceRewardEarned) {
            onTraceRewardEarned(earned);
          }
        }
        setPhase('done');
      } else {
        setLetterIdx((idx) => idx + 1);
      }
    }, 1050);
  }, [letterIdx, clearAdvanceTimer, lessonSetIndex, onTraceRewardEarned]);

  const markNearGuidePoints = (pt) => {
    if (solvedRef.current) return;
    const beads = beadsRef.current;
    if (!beads.length) return;

    // Must pass directly over each checkpoint bead (13px radius)
    const radiusSq = 13 * 13;
    let newlyHit = false;
    let hitCount = 0;

    for (let i = 0; i < beads.length; i += 1) {
      const b = beads[i];
      if (!b.hit) {
        const dx = b.x - pt.x;
        const dy = b.y - pt.y;
        if (dx * dx + dy * dy <= radiusSq) {
          b.hit = true;
          newlyHit = true;
        }
      }
      if (b.hit) hitCount += 1;
    }

    if (newlyHit) {
      drawBeadOverlay();
      // True uninflated percentage: reaches 100% ONLY when every single dot is traced!
      const pct = Math.floor((hitCount / beads.length) * 100);
      setTracePct(pct);
      if (hitCount === beads.length) {
        // Wait for pointerUp so we never cut off the learner mid-stroke
        pendingCompleteRef.current = true;
      }
    }
  };

  const handlePointerDown = (e) => {
    if (!canvasRef.current || solvedRef.current) return;
    if (showHandGuide) setShowHandGuide(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPtRef.current = pt;

    const ctx = canvasRef.current.getContext('2d');
    ctx.save();
    ctx.fillStyle = crayonColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    markNearGuidePoints(pt);
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current || !canvasRef.current || solvedRef.current) return;
    const pt = getCanvasPoint(e);
    const prev = lastPtRef.current || pt;
    const ctx = canvasRef.current.getContext('2d');

    ctx.save();
    ctx.strokeStyle = crayonColor;
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    const steps = Math.max(1, Math.ceil(dist / 6));
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      markNearGuidePoints({
        x: prev.x + (pt.x - prev.x) * t,
        y: prev.y + (pt.y - prev.y) * t,
      });
    }
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
    if (pendingCompleteRef.current && !solvedRef.current) {
      pendingCompleteRef.current = false;
      handleLetterCompleted();
    }
  };

  const collectMeta = () => ({
    seenTitles: [
      `B1.01 Alphabet Songs, Letter Cards, Case Match, Sorting & Tracing Set #${lessonSetIndex + 1}`,
    ],
    seenExamples: [
      'A–Z Letter Recognition Cards',
      'Uppercase to Small Case Matching',
      'Alphabetical Letter Sorting',
      'A–Z Alphabet Tracing',
    ],
  });

  const recogTotalCards = recogSets.reduce((sum, s) => sum + s.length, 0);
  const recogCardsBeforeSet = recogSets
    .slice(0, recogSetIdx)
    .reduce((sum, s) => sum + s.length, 0);
  const recogCardsDone =
    recogCardsBeforeSet +
    (recogCompleted ? recogRounds.length : recogIdx + (recogSolved ? 1 : 0));

  const matchTotalPairs = CASE_MATCH_ROUNDS * CASE_MATCH_PAIRS_PER_ROUND;
  const matchPairsDone = matchCompleted
    ? matchTotalPairs
    : matchRoundIdx * CASE_MATCH_PAIRS_PER_ROUND + matchedLetters.length;

  const sortTotalLetters = ALPHABET_TRACE_LIST.length;
  const sortLettersDone = sortCompleted
    ? sortTotalLetters
    : sortRounds
        .slice(0, sortRoundIdx)
        .reduce((acc, r) => acc + r.ordered.length, 0) + sortedLetters.length;

  const meterPct =
    phase === 'video'
      ? allVideosFinished
        ? 12
        : Math.round(((videosWatched.size + 0.3) / ALPHABET_VIDEOS.length) * 12)
      : phase === 'recognize'
      ? allRecogSetsDone
        ? 34
        : 12 + Math.round((recogCardsDone / recogTotalCards) * 22)
      : phase === 'matchCase'
      ? matchCompleted
        ? 54
        : 34 + Math.round((matchPairsDone / matchTotalPairs) * 20)
      : phase === 'sortLetters'
      ? sortCompleted
        ? 72
        : 54 + Math.round((sortLettersDone / sortTotalLetters) * 18)
      : phase === 'trace'
      ? 72 + Math.round(((letterIdx + (letterSolved ? 1 : 0)) / ALPHABET_TRACE_LIST.length) * 28)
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
          <Film size={14} /> B1.01: Alphabet Songs, Letter Cards &amp; Tracing
          {lessonSetIndex > 0 ? ` • Set #${lessonSetIndex + 1}` : ''}
        </div>

        {phase !== 'done' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={!canSkipCurrentStep}
              title={
                canSkipCurrentStep
                  ? 'You already practiced this activity — skip to the next step'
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
                    ? 'You already practiced B1.01 — skip to the next lesson'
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

      {/* ==================== PHASE 1: ALPHABET SONG VIDEOS ==================== */}
      {phase !== 'done' && (
        <div className="lesson-stepper-row" aria-label="Lesson steps">
          {[
            { id: 'video', label: '1. Watch' },
            { id: 'recognize', label: '2. Recognize' },
            { id: 'matchCase', label: '3. Match Case' },
            { id: 'sortLetters', label: '4. Sort A–Z' },
            { id: 'trace', label: '5. Trace' },
          ].map((st) => {
            const isActive = phase === st.id;
            const isDone =
              practicedSteps.has(st.id) ||
              B101_STEP_ORDER.indexOf(phase) > B101_STEP_ORDER.indexOf(st.id);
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
                Video {videoIdx + 1} of {ALPHABET_VIDEOS.length}
              </span>
              <h2>{activeVideo.label}</h2>
            </div>
          </div>

          <div className="b103-body">
            <div className="lesson-video-strip" role="tablist" aria-label="Lesson videos">
              {ALPHABET_VIDEOS.map((vid, idx) => {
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
                if (videoIdx + 1 < ALPHABET_VIDEOS.length) {
                  playTone('correct');
                  triggerCorrectBurst(1);
                  advanceTimerRef.current = setTimeout(() => {
                    setVideoIdx(videoIdx + 1);
                  }, 650);
                } else {
                  setAllVideosFinished(true);
                  playTone('yay');
                  triggerCorrectBurst(2);
                  advanceTimerRef.current = setTimeout(() => {
                    startFreshRecognition();
                    setPhase('recognize');
                  }, 900);
                }
              }}
            />

            <div className="lesson-video-footer">
              <span className="lesson-video-hint">
                <i className="fa-solid fa-wand-magic-sparkles" style={{ color: '#2563eb', marginRight: 6 }} aria-hidden="true" />
                Next video plays automatically when finished.
              </span>

              {(allVideosFinished || canSkipCurrentStep) && (
                <button
                  type="button"
                  className="b103-action-btn primary"
                  onClick={() => {
                    clearAdvanceTimer();
                    if (videoRef.current) videoRef.current.pause();
                    playTone('correct');
                    startFreshRecognition();
                    setPhase('recognize');
                  }}
                >
                  Start Letter Cards <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== PHASE 2: LETTER RECOGNITION PRACTICE (ALPHABET CARDS) ==================== */}
      {phase === 'recognize' && (
        <div className="teach-card">
          <div
            className="teach-card-banner"
            style={{ background: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)' }}
          >
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">
                <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                {allRecogSetsDone
                  ? `LETTER RECOGNITION • ALL ${RECOGNITION_TOTAL_SETS} ROUNDS COMPLETE!`
                  : recogCompleted
                  ? `LETTER RECOGNITION • ROUND ${recogSetIdx + 1} OF ${RECOGNITION_TOTAL_SETS} COMPLETE!`
                  : `LETTER RECOGNITION • ROUND ${recogSetIdx + 1} OF ${RECOGNITION_TOTAL_SETS} • CARD ${recogIdx + 1} OF ${recogRounds.length}`}
              </span>
              <span className="teach-card-step">
                {allRecogSetsDone
                  ? 'Ready to Match Uppercase & Small Letters!'
                  : recogCompleted
                  ? `${RECOGNITION_TOTAL_SETS - (recogSetIdx + 1)} more repeat${RECOGNITION_TOTAL_SETS - (recogSetIdx + 1) === 1 ? '' : 's'} to go!`
                  : 'Listen & tap the matching alphabet card!'}
              </span>
            </div>
            <div className="teach-card-hero">
              <span className="teach-card-emoji">
                {allRecogSetsDone ? '🏆' : recogCompleted ? '🌟' : '🃏'}
              </span>
              <h2 className="teach-card-title">
                {allRecogSetsDone
                  ? 'Letter Recognition Mastered!'
                  : recogCompleted
                  ? `Round ${recogSetIdx + 1} of ${RECOGNITION_TOTAL_SETS} Complete!`
                  : 'Identify the Alphabet Card'}
              </h2>
            </div>
          </div>

          <div className="teach-card-body">
            {!recogCompleted && currentRecogRound ? (
              <>
                {/* Round Progress Pills */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: '0.35rem',
                    marginBottom: '1rem',
                  }}
                >
                  {recogRounds.map((round, idx) => {
                    const isDone = idx < recogIdx || (idx === recogIdx && recogSolved);
                    const isCurrent = idx === recogIdx && !recogSolved;
                    return (
                      <span
                        key={`${round.target.letter}-${idx}`}
                        style={{
                          minWidth: 30,
                          height: 28,
                          padding: '0 0.35rem',
                          borderRadius: 999,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          background: isDone ? '#dcfce7' : isCurrent ? '#0d9488' : '#f1f5f9',
                          color: isDone ? '#15803d' : isCurrent ? '#ffffff' : '#64748b',
                          border: isCurrent ? '2px solid #0f766e' : '1px solid rgba(15,23,42,0.08)',
                          transform: isCurrent ? 'scale(1.1)' : 'scale(1)',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {isDone ? '✓' : idx + 1}
                      </span>
                    );
                  })}
                </div>

                {/* Target Letter Prompt Box */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    padding: '0.95rem 1.15rem',
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #f0fdfa 0%, #eff6ff 100%)',
                    border: '2px solid #99f6e4',
                    marginBottom: '1.1rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      aria-label="Hear the letter"
                      onClick={() => {
                        if (!canSpeak) return;
                        stopSpeaking();
                        speakText(getRecognitionPromptSpeech(currentRecogRound.target), {
                          rate: 0.84,
                          audioUrl: getRecognitionPromptAudioUrl(currentRecogRound.target),
                        });
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 52,
                        height: 52,
                        borderRadius: 14,
                        border: 'none',
                        background: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)',
                        color: '#ffffff',
                        fontSize: '1.65rem',
                        fontWeight: 900,
                        cursor: canSpeak ? 'pointer' : 'default',
                        boxShadow: '0 6px 14px rgba(13, 148, 136, 0.28)',
                      }}
                    >
                      {recogSolved ? currentRecogRound.target.letter : <Volume2 size={26} />}
                    </button>
                    <div>
                      <p style={{ margin: 0, fontSize: '0.78rem', fontWeight: 800, color: '#0f766e', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Listen &amp; Identify
                      </p>
                      <h3 style={{ margin: '0.15rem 0 0', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                        Which card shows Letter?
                      </h3>
                    </div>

                    {/* Drawn Picture Clue for the Example Called */}
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.4rem 0.75rem',
                        borderRadius: 16,
                        background: '#ffffff',
                        border: recogSolved ? '2px solid #16a34a' : '2px solid #bae6fd',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                      }}
                    >
                      <AlphabetDrawing letter={currentRecogRound.target.letter} size={64} />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            letterSpacing: '0.04em',
                            color: recogSolved ? '#15803d' : '#0284c7',
                          }}
                        >
                          {recogSolved ? 'Matched!' : 'Picture Clue'}
                        </span>
                        <span
                          style={{
                            fontSize: '0.92rem',
                            fontWeight: 800,
                            color: '#0f172a',
                          }}
                        >
                          {recogSolved
                            ? `${currentRecogRound.target.letter} — ${currentRecogRound.target.word}`
                            : 'as in ...'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {canSpeak && (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        speakText(getRecognitionPromptSpeech(currentRecogRound.target), {
                          rate: 0.84,
                          audioUrl: getRecognitionPromptAudioUrl(currentRecogRound.target),
                        });
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.55rem 1rem',
                        borderRadius: 999,
                        border: '2px solid #0d9488',
                        background: '#ffffff',
                        color: '#0f766e',
                        fontWeight: 800,
                        fontSize: '0.88rem',
                        cursor: 'pointer',
                        boxShadow: '0 3px 10px rgba(13, 148, 136, 0.14)',
                      }}
                    >
                      <Volume2 size={16} /> Hear Letter
                    </button>
                  )}
                </div>

                {/* 6 Alphabet Flashcards Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
                    gap: '0.9rem',
                    marginBottom: '1rem',
                  }}
                >
                  {currentRecogRound.cards.map((card, cardIdx) => {
                    const theme = RECOGNITION_CARD_THEMES[cardIdx % RECOGNITION_CARD_THEMES.length];
                    const isTarget = card.letter === currentRecogRound.target.letter;
                    const isCorrectPick = recogSolved && isTarget;
                    const isWrongPick = recogWrongLetters.includes(card.letter);
                    const isDisabled = recogSolved || isWrongPick;

                    return (
                      <button
                        key={card.letter}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => handleRecognitionCardTap(card)}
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
                          opacity: isWrongPick ? 0.58 : recogSolved && !isTarget ? 0.45 : 1,
                          cursor: isDisabled ? 'default' : 'pointer',
                          transition: 'transform 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease',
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
                            fontSize: '2.75rem',
                            fontWeight: 900,
                            lineHeight: 1.05,
                            letterSpacing: '0.02em',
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
                            {card.emoji} {card.word}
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
                            {isWrongPick ? `Letter ${card.letter}` : 'Tap to choose'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Live Coach Feedback */}
                {recogFeedback && (
                  <div
                    className={`journey-coach-feedback ${
                      recogFeedback.type === 'correct' ? 'correct' : 'wrong'
                    }`}
                    style={{ marginBottom: '0.9rem' }}
                  >
                    <CheckCircle2 size={18} />
                    <div>
                      <strong>{recogFeedback.title}</strong>
                      <p>{recogFeedback.text}</p>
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
                    Round {recogSetIdx + 1}/{RECOGNITION_TOTAL_SETS} • {recogIdx + (recogSolved ? 1 : 0)} / {recogRounds.length} Letters
                  </span>
                </div>
              </>
            ) : (
              /* Recognition Practice Round / Final Complete State */
              <div style={{ textAlign: 'center', padding: '1rem 0.5rem 0.5rem' }}>
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 22,
                    margin: '0 auto 0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #ccfbf1 0%, #dbeafe 100%)',
                    color: '#0d9488',
                  }}
                >
                  <Trophy size={38} />
                </div>
                <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.35rem', color: '#0f172a' }}>
                  {allRecogSetsDone
                    ? `Superstar, ${firstName}! All ${RECOGNITION_TOTAL_SETS} Rounds Complete!`
                    : `Awesome job, ${firstName}! Round ${recogSetIdx + 1} of ${RECOGNITION_TOTAL_SETS} Done!`}
                </h3>
                <p style={{ margin: '0 auto 1rem', maxWidth: 480, fontSize: '0.95rem', color: '#475569' }}>
                  {allRecogSetsDone ? (
                    <>
                      You completed Letter Recognition <strong>{RECOGNITION_TOTAL_SETS} times</strong>!
                      Next, let&apos;s match <strong>BIG uppercase letters</strong> to their{' '}
                      <strong>small lowercase partners</strong>!
                    </>
                  ) : recogSetIdx === 0 ? (
                    <>
                      You identified all <strong>{recogRounds.length} Alphabet Cards</strong>! Repeat
                      this practice <strong>2 more times</strong> with fresh letter cards to unlock
                      Uppercase &amp; Small Letter Matching!
                    </>
                  ) : (
                    <>
                      Great repeat! Just <strong>1 more round</strong> left (Round{' '}
                      {RECOGNITION_TOTAL_SETS} of {RECOGNITION_TOTAL_SETS}) to unlock Uppercase
                      &amp; Small Letter Matching!
                    </>
                  )}
                </p>

                {/* 3-Round Progress Badges */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    flexWrap: 'wrap',
                    marginBottom: '0.9rem',
                  }}
                >
                  {Array.from({ length: RECOGNITION_TOTAL_SETS }, (_, sIdx) => {
                    const done = sIdx <= recogSetIdx;
                    return (
                      <span
                        key={sIdx}
                        style={{
                          padding: '0.32rem 0.75rem',
                          borderRadius: 999,
                          fontSize: '0.8rem',
                          fontWeight: 800,
                          background: done ? '#dcfce7' : '#f1f5f9',
                          color: done ? '#15803d' : '#64748b',
                          border: done ? '1.5px solid #86efac' : '1.5px solid #cbd5e1',
                        }}
                      >
                        {done ? '✓ ' : ''}Round {sIdx + 1}
                      </span>
                    );
                  })}
                </div>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    borderRadius: 999,
                    background: '#fef3c7',
                    border: '1.5px solid #f59e0b',
                    color: '#b45309',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    marginBottom: '1.25rem',
                  }}
                >
                  <Star size={16} fill="#facc15" color="#ca8a04" /> Round {recogSetIdx + 1} First-Try
                  Score: {recogFirstTry} / {recogRounds.length}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                  }}
                >
                  {allRecogSetsDone ? (
                    <>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          playTone('correct');
                          startFreshRecognition(0);
                        }}
                      >
                        <RotateCcw size={15} /> Practice Again
                      </button>
                      <button
                        type="button"
                        className="teach-cta-btn blink-ready"
                        style={{ background: trackMeta.gradient }}
                        onClick={() => {
                          playTone('correct');
                          startFreshCaseMatch();
                          setPhase('matchCase');
                        }}
                      >
                        <Sparkles size={16} /> Next: Match Big &amp; Small Letters{' '}
                        <ArrowRight size={17} />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="teach-cta-btn blink-ready"
                      style={{ background: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)' }}
                      onClick={() => {
                        playTone('correct');
                        startFreshRecognition(recogSetIdx + 1);
                      }}
                    >
                      <RotateCcw size={16} /> Repeat Practice (Round {recogSetIdx + 2} of{' '}
                      {RECOGNITION_TOTAL_SETS}) <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== PHASE 3: MATCH UPPERCASE TO SMALL CASE LETTERS ==================== */}
      {phase === 'matchCase' && (
        <div className="teach-card">
          <div
            className="teach-card-banner"
            style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)' }}
          >
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">
                <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                {matchCompleted
                  ? 'UPPERCASE & SMALL CASE MATCH • COMPLETE!'
                  : `MATCH BIG TO SMALL • ROUND ${matchRoundIdx + 1} OF ${matchRounds.length}`}
              </span>
              <span className="teach-card-step">
                {matchCompleted
                  ? 'Ready for Letter Sorting!'
                  : 'Connect each BIG letter to its small partner!'}
              </span>
            </div>
            <div className="teach-card-hero">
              <span className="teach-card-emoji">{matchCompleted ? '🏆' : '🔠'}</span>
              <h2 className="teach-card-title">
                {matchCompleted
                  ? 'Uppercase & Small Case Mastered!'
                  : 'Match Uppercase to Small Case Letters'}
              </h2>
            </div>
          </div>

          <div className="teach-card-body">
            {!matchCompleted && currentMatchRound ? (
              <>
                {/* Round Progress Strip */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    marginBottom: '1rem',
                  }}
                >
                  {matchRounds.map((_, rIdx) => {
                    const isDone = rIdx < matchRoundIdx;
                    const isCurrent = rIdx === matchRoundIdx;
                    return (
                      <span
                        key={rIdx}
                        style={{
                          padding: '0.28rem 0.72rem',
                          borderRadius: 999,
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          background: isDone ? '#dcfce7' : isCurrent ? '#7c3aed' : '#f1f5f9',
                          color: isDone ? '#15803d' : isCurrent ? '#ffffff' : '#64748b',
                          border: isCurrent ? '2px solid #5b21b6' : '1px solid rgba(15,23,42,0.08)',
                        }}
                      >
                        {isDone ? '✓ ' : ''}Round {rIdx + 1}
                      </span>
                    );
                  })}
                </div>

                {/* Instruction Banner */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.6rem',
                    padding: '0.8rem 1rem',
                    borderRadius: 14,
                    background: 'linear-gradient(135deg, #f5f3ff 0%, #eff6ff 100%)',
                    border: '1.5px solid #ddd6fe',
                    marginBottom: '1rem',
                  }}
                >
                  <p style={{ margin: 0, fontSize: '0.94rem', fontWeight: 700, color: '#1e1b4b' }}>
                    {selectedUpper
                      ? `Now tap the small (lowercase) partner for BIG "${selectedUpper}"!`
                      : selectedLower
                      ? `Now tap the BIG (uppercase) partner for small "${selectedLower.toLowerCase()}"!`
                      : 'Tap a BIG uppercase letter on the left, then tap its matching small letter on the right!'}
                  </p>
                  {canSpeak && (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        speakText(
                          selectedUpper
                            ? `Find the small partner for big ${selectedUpper}!`
                            : 'Match each big uppercase letter to its small lowercase partner!',
                          { rate: 0.86 }
                        );
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.45rem 0.85rem',
                        borderRadius: 999,
                        border: '1.5px solid #7c3aed',
                        background: '#ffffff',
                        color: '#5b21b6',
                        fontWeight: 800,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      <Volume2 size={15} /> Hear Hint
                    </button>
                  )}
                </div>

                {/* Live Correct / Wrong Score Strip */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.65rem',
                    flexWrap: 'wrap',
                    marginBottom: '0.85rem',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.3rem 0.78rem',
                      borderRadius: 999,
                      background: '#dcfce7',
                      border: '1.5px solid #86efac',
                      color: '#15803d',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                    }}
                  >
                    ✓ Correct: {matchPairsDone}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.3rem 0.78rem',
                      borderRadius: 999,
                      background: '#fee2e2',
                      border: '1.5px solid #fca5a5',
                      color: '#b91c1c',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                    }}
                  >
                    ✕ Wrong: {matchMistakes}
                  </span>
                </div>

                {/* Two-Column Matching Board with Connecting Lines SVG Overlay */}
                <div
                  ref={matchBoardRef}
                  onPointerMove={(e) => {
                    if (!selectedUpper && !selectedLower) return;
                    const rect = matchBoardRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    setMatchPointer({
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                    });
                  }}
                  onPointerLeave={() => setMatchPointer(null)}
                  style={{
                    position: 'relative',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    columnGap: 'clamp(2.8rem, 11vw, 6.2rem)',
                    marginBottom: '1rem',
                  }}
                >
                  {/* SVG Overlay for Connecting Lines & ✓ / ✕ Marks */}
                  <svg
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      pointerEvents: 'none',
                      zIndex: 5,
                      overflow: 'visible',
                    }}
                  >
                    {matchLines.map((ln) => {
                      const midX = (ln.x1 + ln.x2) / 2;
                      const midY = (ln.y1 + ln.y2) / 2;
                      const curveOffset = Math.max(24, Math.abs(ln.x2 - ln.x1) * 0.42);
                      const dir = ln.x2 >= ln.x1 ? 1 : -1;
                      const d = `M ${ln.x1} ${ln.y1} C ${ln.x1 + dir * curveOffset} ${ln.y1}, ${ln.x2 - dir * curveOffset} ${ln.y2}, ${ln.x2} ${ln.y2}`;
                      const strokeColor =
                        ln.status === 'correct'
                          ? '#16a34a'
                          : ln.status === 'wrong'
                          ? '#ef4444'
                          : '#7c3aed';
                      return (
                        <g key={ln.id}>
                          <path
                            d={d}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth={ln.status === 'preview' ? 3.5 : 4.5}
                            strokeLinecap="round"
                            strokeDasharray={ln.status === 'preview' ? '8 6' : ln.status === 'wrong' ? '9 5' : undefined}
                          />
                          <circle cx={ln.x1} cy={ln.y1} r={5.5} fill={strokeColor} stroke="#ffffff" strokeWidth={2} />
                          <circle cx={ln.x2} cy={ln.y2} r={5.5} fill={strokeColor} stroke="#ffffff" strokeWidth={2} />
                          {ln.status !== 'preview' && (
                            <g transform={`translate(${midX}, ${midY})`}>
                              <circle
                                r={13}
                                fill={ln.status === 'correct' ? '#16a34a' : '#ef4444'}
                                stroke="#ffffff"
                                strokeWidth={2.5}
                              />
                              <text
                                x={0}
                                y={1}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fill="#ffffff"
                                fontSize="14"
                                fontWeight="900"
                              >
                                {ln.status === 'correct' ? '✓' : '✕'}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}
                  </svg>

                  {/* Left Column: UPPERCASE */}
                  <div style={{ position: 'relative', zIndex: 2 }}>
                    <div
                      style={{
                        textAlign: 'center',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        color: '#5b21b6',
                        background: '#f5f3ff',
                        border: '1px solid #ddd6fe',
                        borderRadius: 999,
                        padding: '0.32rem 0.7rem',
                        marginBottom: '0.65rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      BIG Letters (Uppercase)
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                      {currentMatchRound.upperCards.map((item) => {
                        const isMatched = matchedLetters.includes(item.letter);
                        const isSelected = selectedUpper === item.letter;
                        const isWrong = matchWrongPair?.upper === item.letter;
                        return (
                          <button
                            key={`upper-${item.letter}`}
                            ref={(el) => {
                              upperCardRefs.current[item.letter] = el;
                            }}
                            type="button"
                            disabled={isMatched}
                            onClick={() => handleSelectUpperCard(item.letter)}
                            style={{
                              position: 'relative',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.5rem',
                              minHeight: 74,
                              borderRadius: 16,
                              background: isMatched
                                ? '#dcfce7'
                                : isWrong
                                ? '#fee2e2'
                                : isSelected
                                ? '#ede9fe'
                                : '#ffffff',
                              border: isMatched
                                ? '2.5px solid #16a34a'
                                : isWrong
                                ? '2.5px solid #ef4444'
                                : isSelected
                                ? '3px solid #7c3aed'
                                : '2px solid #cbd5e1',
                              boxShadow: isSelected
                                ? '0 8px 18px rgba(124, 58, 237, 0.22)'
                                : '0 3px 8px rgba(15, 23, 42, 0.06)',
                              transform: isSelected ? 'scale(1.03)' : 'scale(1)',
                              cursor: isMatched ? 'default' : 'pointer',
                              transition: 'all 0.16s ease',
                            }}
                          >
                            <span
                              style={{
                                fontSize: '2.25rem',
                                fontWeight: 900,
                                color: isMatched
                                  ? '#15803d'
                                  : isWrong
                                  ? '#b91c1c'
                                  : isSelected
                                  ? '#5b21b6'
                                  : '#1e293b',
                                fontFamily: '"Nunito", "Comic Sans MS", "Segoe UI", sans-serif',
                              }}
                            >
                              {item.letter}
                            </span>
                            {isMatched && (
                              <span
                                style={{
                                  fontSize: '0.78rem',
                                  fontWeight: 800,
                                  color: '#15803d',
                                  background: '#ffffff',
                                  border: '1px solid #86efac',
                                  borderRadius: 999,
                                  padding: '0.16rem 0.5rem',
                                }}
                              >
                                ✓ Correct
                              </span>
                            )}
                            {isWrong && (
                              <span
                                style={{
                                  fontSize: '0.78rem',
                                  fontWeight: 800,
                                  color: '#b91c1c',
                                  background: '#ffffff',
                                  border: '1px solid #fca5a5',
                                  borderRadius: 999,
                                  padding: '0.16rem 0.5rem',
                                }}
                              >
                                ✕ Wrong
                              </span>
                            )}
                            {/* Right-edge connector dot */}
                            <span
                              aria-hidden="true"
                              style={{
                                position: 'absolute',
                                right: -7,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                background: isMatched
                                  ? '#16a34a'
                                  : isWrong
                                  ? '#ef4444'
                                  : isSelected
                                  ? '#7c3aed'
                                  : '#cbd5e1',
                                border: '2px solid #ffffff',
                                boxShadow: '0 1px 4px rgba(15,23,42,0.2)',
                              }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Column: LOWERCASE */}
                  <div style={{ position: 'relative', zIndex: 2 }}>
                    <div
                      style={{
                        textAlign: 'center',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        color: '#0369a1',
                        background: '#f0f9ff',
                        border: '1px solid #bae6fd',
                        borderRadius: 999,
                        padding: '0.32rem 0.7rem',
                        marginBottom: '0.65rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      small letters (Lowercase)
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                      {currentMatchRound.lowerCards.map((item) => {
                        const isMatched = matchedLetters.includes(item.letter);
                        const isSelected = selectedLower === item.letter;
                        const isWrong = matchWrongPair?.lower === item.letter;
                        return (
                          <button
                            key={`lower-${item.letter}`}
                            ref={(el) => {
                              lowerCardRefs.current[item.letter] = el;
                            }}
                            type="button"
                            disabled={isMatched}
                            onClick={() => handleSelectLowerCard(item.letter)}
                            style={{
                              position: 'relative',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.5rem',
                              minHeight: 74,
                              borderRadius: 16,
                              background: isMatched
                                ? '#dcfce7'
                                : isWrong
                                ? '#fee2e2'
                                : isSelected
                                ? '#e0f2fe'
                                : '#ffffff',
                              border: isMatched
                                ? '2.5px solid #16a34a'
                                : isWrong
                                ? '2.5px solid #ef4444'
                                : isSelected
                                ? '3px solid #0284c7'
                                : '2px solid #cbd5e1',
                              boxShadow: isSelected
                                ? '0 8px 18px rgba(2, 132, 199, 0.22)'
                                : '0 3px 8px rgba(15, 23, 42, 0.06)',
                              transform: isSelected ? 'scale(1.03)' : 'scale(1)',
                              cursor: isMatched ? 'default' : 'pointer',
                              transition: 'all 0.16s ease',
                            }}
                          >
                            {/* Left-edge connector dot */}
                            <span
                              aria-hidden="true"
                              style={{
                                position: 'absolute',
                                left: -7,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                background: isMatched
                                  ? '#16a34a'
                                  : isWrong
                                  ? '#ef4444'
                                  : isSelected
                                  ? '#0284c7'
                                  : '#cbd5e1',
                                border: '2px solid #ffffff',
                                boxShadow: '0 1px 4px rgba(15,23,42,0.2)',
                              }}
                            />
                            <span
                              style={{
                                fontSize: '2.25rem',
                                fontWeight: 900,
                                color: isMatched
                                  ? '#15803d'
                                  : isWrong
                                  ? '#b91c1c'
                                  : isSelected
                                  ? '#0369a1'
                                  : '#1e293b',
                                fontFamily: '"Nunito", "Comic Sans MS", "Segoe UI", sans-serif',
                              }}
                            >
                              {item.letter.toLowerCase()}
                            </span>
                            {isMatched && (
                              <span
                                style={{
                                  fontSize: '0.78rem',
                                  fontWeight: 800,
                                  color: '#15803d',
                                  background: '#ffffff',
                                  border: '1px solid #86efac',
                                  borderRadius: 999,
                                  padding: '0.16rem 0.5rem',
                                }}
                              >
                                ✓ {item.emoji}
                              </span>
                            )}
                            {isWrong && (
                              <span
                                style={{
                                  fontSize: '0.78rem',
                                  fontWeight: 800,
                                  color: '#b91c1c',
                                  background: '#ffffff',
                                  border: '1px solid #fca5a5',
                                  borderRadius: 999,
                                  padding: '0.16rem 0.5rem',
                                }}
                              >
                                ✕ Wrong
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Live Coach Feedback */}
                {matchFeedback && (
                  <div
                    className={`journey-coach-feedback ${
                      matchFeedback.type === 'correct' ? 'correct' : 'wrong'
                    }`}
                    style={{ marginBottom: '0.9rem' }}
                  >
                    <CheckCircle2 size={18} />
                    <div>
                      <strong>{matchFeedback.title}</strong>
                      <p>{matchFeedback.text}</p>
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
                      setPhase('recognize');
                    }}
                  >
                    <ArrowLeft size={15} /> Back to Letter Cards
                  </button>

                  <span style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 700 }}>
                    Round {matchRoundIdx + 1}/{matchRounds.length} • {matchedLetters.length} /{' '}
                    {currentMatchRound.upperCards.length} Pairs Matched
                  </span>
                </div>
              </>
            ) : (
              /* Match Uppercase to Small Case Complete State */
              <div style={{ textAlign: 'center', padding: '1rem 0.5rem 0.5rem' }}>
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 22,
                    margin: '0 auto 0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #ede9fe 0%, #dbeafe 100%)',
                    color: '#7c3aed',
                  }}
                >
                  <Trophy size={38} />
                </div>
                <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.35rem', color: '#0f172a' }}>
                  Fantastic, {firstName}! All Uppercase &amp; Small Letters Matched!
                </h3>
                <p style={{ margin: '0 auto 1rem', maxWidth: 480, fontSize: '0.95rem', color: '#475569' }}>
                  You matched all <strong>{matchTotalPairs} uppercase &amp; lowercase pairs</strong>!
                  Next, let&apos;s practice <strong>Letter Sorting</strong> in A–Z alphabetical order!
                </p>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    borderRadius: 999,
                    background: '#fef3c7',
                    border: '1.5px solid #f59e0b',
                    color: '#b45309',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    marginBottom: '1.25rem',
                  }}
                >
                  <Star size={16} fill="#facc15" color="#ca8a04" /> {matchTotalPairs} /{' '}
                  {matchTotalPairs} Pairs Matched
                  {matchMistakes === 0 ? ' • Perfect Score!' : ` • ${matchMistakes} Wrong Tries`}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                  }}
                >
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      playTone('correct');
                      startFreshCaseMatch();
                    }}
                  >
                    <RotateCcw size={15} /> Match Again
                  </button>
                  <button
                    type="button"
                    className="teach-cta-btn blink-ready"
                    style={{ background: trackMeta.gradient }}
                    onClick={() => {
                      playTone('correct');
                      startFreshLetterSort();
                      setPhase('sortLetters');
                    }}
                  >
                    <Sparkles size={16} /> Next: Letter Sorting (A–Z) <ArrowRight size={17} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== PHASE 4: LETTER SORTING (ALPHABETICAL ORDER A–Z) ==================== */}
      {phase === 'sortLetters' && (
        <div className="teach-card">
          <div
            className="teach-card-banner"
            style={{ background: 'linear-gradient(135deg, #059669 0%, #0ea5e9 100%)' }}
          >
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">
                <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                {sortCompleted
                  ? 'LETTER SORTING • ALL A–Z COMPLETE!'
                  : `LETTER SORTING • GROUP ${sortRoundIdx + 1} OF ${sortRounds.length}`}
              </span>
              <span className="teach-card-step">
                {sortCompleted
                  ? 'Ready for A–Z Tracing!'
                  : 'Tap the letters in A → Z order!'}
              </span>
            </div>
            <div className="teach-card-hero">
              <span className="teach-card-emoji">{sortCompleted ? '🏆' : '🔢'}</span>
              <h2 className="teach-card-title">
                {sortCompleted
                  ? 'Letter Sorting Mastered (A–Z)!'
                  : 'Sort the Letters in Alphabetical Order'}
              </h2>
            </div>
          </div>

          <div className="teach-card-body">
            {!sortCompleted && currentSortRound ? (
              <>
                {/* 5-Group Progress Strip */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    marginBottom: '1rem',
                  }}
                >
                  {sortRounds.map((grp, gIdx) => {
                    const isDone = gIdx < sortRoundIdx;
                    const isCurrent = gIdx === sortRoundIdx;
                    const label = `${grp.ordered[0].letter}–${grp.ordered[grp.ordered.length - 1].letter}`;
                    return (
                      <span
                        key={label}
                        style={{
                          padding: '0.28rem 0.75rem',
                          borderRadius: 999,
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          background: isDone ? '#dcfce7' : isCurrent ? '#059669' : '#f1f5f9',
                          color: isDone ? '#15803d' : isCurrent ? '#ffffff' : '#64748b',
                          border: isCurrent ? '2px solid #047857' : '1px solid rgba(15,23,42,0.08)',
                        }}
                      >
                        {isDone ? '✓ ' : ''}
                        {label}
                      </span>
                    );
                  })}
                </div>

                {/* Instruction Header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.6rem',
                    padding: '0.8rem 1rem',
                    borderRadius: 14,
                    background: 'linear-gradient(135deg, #ecfdf5 0%, #eff6ff 100%)',
                    border: '1.5px solid #a7f3d0',
                    marginBottom: '1rem',
                  }}
                >
                  <p style={{ margin: 0, fontSize: '0.94rem', fontWeight: 700, color: '#064e3b' }}>
                    Tap the mixed-up letters below in alphabetical order (
                    <strong>
                      {currentSortRound.ordered[0].letter} →{' '}
                      {currentSortRound.ordered[currentSortRound.ordered.length - 1].letter}
                    </strong>
                    )!
                  </p>
                  {canSpeak && (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        const firstLtr = currentSortRound.ordered[0].letter;
                        const lastLtr =
                          currentSortRound.ordered[currentSortRound.ordered.length - 1].letter;
                        speakText(
                          `Sort the letters in order from ${firstLtr} to ${lastLtr}!`,
                          { rate: 0.86 }
                        );
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.45rem 0.85rem',
                        borderRadius: 999,
                        border: '1.5px solid #059669',
                        background: '#ffffff',
                        color: '#047857',
                        fontWeight: 800,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      <Volume2 size={15} /> Hear Instruction
                    </button>
                  )}
                </div>

                {/* Sorted Answer Slots */}
                <div style={{ marginBottom: '1.15rem' }}>
                  <p
                    style={{
                      margin: '0 0 0.5rem',
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      color: '#047857',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      textAlign: 'center',
                    }}
                  >
                    Alphabetical Order Slots
                  </p>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${currentSortRound.ordered.length}, minmax(0, 1fr))`,
                      gap: '0.55rem',
                    }}
                  >
                    {currentSortRound.ordered.map((slotItem, sIdx) => {
                      const filledLetter = sortedLetters[sIdx];
                      const isNextSlot = sIdx === sortedLetters.length;
                      return (
                        <div
                          key={`slot-${slotItem.letter}`}
                          style={{
                            minHeight: 82,
                            borderRadius: 16,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.15rem',
                            background: filledLetter
                              ? '#dcfce7'
                              : isNextSlot
                              ? '#f0f9ff'
                              : '#f8fafc',
                            border: filledLetter
                              ? '2.5px solid #16a34a'
                              : isNextSlot
                              ? '2.5px dashed #0284c7'
                              : '2px dashed #cbd5e1',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {filledLetter ? (
                            <>
                              <span
                                style={{
                                  fontSize: '1.85rem',
                                  fontWeight: 900,
                                  color: '#15803d',
                                  lineHeight: 1.05,
                                  fontFamily: '"Nunito", "Comic Sans MS", "Segoe UI", sans-serif',
                                }}
                              >
                                {filledLetter} {filledLetter.toLowerCase()}
                              </span>
                              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#15803d' }}>
                                ✓ #{sIdx + 1}
                              </span>
                            </>
                          ) : (
                            <span
                              style={{
                                fontSize: '0.9rem',
                                fontWeight: 800,
                                color: isNextSlot ? '#0284c7' : '#94a3b8',
                              }}
                            >
                              {isNextSlot ? 'Next?' : `#${sIdx + 1}`}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Scrambled Letter Tiles to Tap */}
                <div style={{ marginBottom: '1rem' }}>
                  <p
                    style={{
                      margin: '0 0 0.5rem',
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      color: '#475569',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      textAlign: 'center',
                    }}
                  >
                    Mixed-Up Letter Tiles — Tap in Order
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: '0.7rem',
                    }}
                  >
                    {currentSortRound.scrambled.map((tile, tIdx) => {
                      const theme = RECOGNITION_CARD_THEMES[tIdx % RECOGNITION_CARD_THEMES.length];
                      const isPlaced = sortedLetters.includes(tile.letter);
                      const isWrong = sortWrongLetter === tile.letter;
                      return (
                        <button
                          key={`tile-${tile.letter}`}
                          type="button"
                          disabled={isPlaced}
                          onClick={() => handleSortTileTap(tile)}
                          style={{
                            position: 'relative',
                            minWidth: 92,
                            minHeight: 92,
                            padding: '0.65rem 0.85rem',
                            borderRadius: 18,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.2rem',
                            background: isPlaced
                              ? '#f1f5f9'
                              : isWrong
                              ? '#fee2e2'
                              : theme.bg,
                            border: isPlaced
                              ? '2px solid #cbd5e1'
                              : isWrong
                              ? '2.5px solid #ef4444'
                              : `2.5px solid ${theme.border}`,
                            opacity: isPlaced ? 0.35 : 1,
                            cursor: isPlaced ? 'default' : 'pointer',
                            boxShadow: isPlaced ? 'none' : '0 5px 12px rgba(15, 23, 42, 0.08)',
                            transition: 'all 0.16s ease',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '2rem',
                              fontWeight: 900,
                              color: isPlaced ? '#94a3b8' : isWrong ? '#b91c1c' : theme.text,
                              lineHeight: 1.05,
                              fontFamily: '"Nunito", "Comic Sans MS", "Segoe UI", sans-serif',
                            }}
                          >
                            {tile.letter} {tile.letter.toLowerCase()}
                          </span>
                          <span
                            style={{
                              fontSize: '0.74rem',
                              fontWeight: 800,
                              color: isWrong ? '#b91c1c' : '#475569',
                            }}
                          >
                            {isWrong ? '✕ Try again' : isPlaced ? '✓ Sorted' : tile.emoji}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Coach Feedback */}
                {sortFeedback && (
                  <div
                    className={`journey-coach-feedback ${
                      sortFeedback.type === 'correct' ? 'correct' : 'wrong'
                    }`}
                    style={{ marginBottom: '0.9rem' }}
                  >
                    <CheckCircle2 size={18} />
                    <div>
                      <strong>{sortFeedback.title}</strong>
                      <p>{sortFeedback.text}</p>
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
                      setPhase('matchCase');
                    }}
                  >
                    <ArrowLeft size={15} /> Back to Letter Matching
                  </button>

                  <span style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 700 }}>
                    Group {sortRoundIdx + 1}/{sortRounds.length} • {sortedLetters.length} /{' '}
                    {currentSortRound.ordered.length} Sorted
                  </span>
                </div>
              </>
            ) : (
              /* Letter Sorting Complete State */
              <div style={{ textAlign: 'center', padding: '1rem 0.5rem 0.5rem' }}>
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 22,
                    margin: '0 auto 0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #d1fae5 0%, #dbeafe 100%)',
                    color: '#059669',
                  }}
                >
                  <Trophy size={38} />
                </div>
                <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.35rem', color: '#0f172a' }}>
                  Brilliant, {firstName}! You Sorted All 26 Letters (A–Z)!
                </h3>
                <p style={{ margin: '0 auto 1rem', maxWidth: 480, fontSize: '0.95rem', color: '#475569' }}>
                  You put every letter from <strong>A to Z</strong> in alphabetical order! Now
                  let&apos;s finish by tracing every letter from <strong>Aa to Zz</strong>!
                </p>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    borderRadius: 999,
                    background: '#fef3c7',
                    border: '1.5px solid #f59e0b',
                    color: '#b45309',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    marginBottom: '1.25rem',
                  }}
                >
                  <Star size={16} fill="#facc15" color="#ca8a04" /> All 26 Letters Sorted
                  {sortMistakes === 0 ? ' • Perfect Score!' : ''}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                  }}
                >
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      playTone('correct');
                      startFreshLetterSort();
                    }}
                  >
                    <RotateCcw size={15} /> Sort Again
                  </button>
                  <button
                    type="button"
                    className="teach-cta-btn blink-ready"
                    style={{ background: trackMeta.gradient }}
                    onClick={() => {
                      playTone('correct');
                      setPhase('trace');
                    }}
                  >
                    <PenTool size={16} /> Next: Trace Aa–Zz <ArrowRight size={17} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== PHASE 5: INDIVIDUAL ALPHABET (A–Z) TRACING ==================== */}
      {phase === 'trace' && currentItem && (
        <div className="teach-card">
          <div
            className="teach-card-banner"
            style={{
              background: 'linear-gradient(135deg, #f97316 0%, #ea580c 52%, #db2777 100%)',
            }}
          >
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">
                <PenTool size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                ALPHABET TRACING STUDIO • LETTER {letterIdx + 1} OF 26
              </span>
              <span className="teach-card-step">Trace all yellow dots → Auto-advances!</span>
            </div>
            <div className="teach-card-hero">
              <span
                className="teach-card-emoji"
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  borderRadius: 18,
                  padding: '0.25rem 0.55rem',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                }}
              >
                {currentItem.emoji}
              </span>
              <div>
                <h2 className="teach-card-title" style={{ marginBottom: '0.15rem' }}>
                  Letter {currentItem.letter} ({currentPair})
                </h2>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    color: 'rgba(255,255,255,0.92)',
                  }}
                >
                  {currentItem.letter} is for {currentItem.word}
                </span>
              </div>
              {canSpeak && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    speakText(`Letter ${currentItem.letter}, for ${currentItem.word}`, {
                      rate: 0.82,
                    });
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.45rem 0.95rem',
                    borderRadius: 999,
                    border: '1.5px solid rgba(255,255,255,0.6)',
                    background: 'rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(6px)',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                  }}
                >
                  <Volume2 size={15} /> Say &quot;{currentItem.letter}&quot;
                </button>
              )}
            </div>
          </div>

          <div className="teach-card-body">
            {/* Aa–Zz Progress Ribbon Card */}
            <div
              style={{
                background: 'linear-gradient(135deg, #fff7ed 0%, #fdf2f8 100%)',
                border: '1.5px solid #fed7aa',
                borderRadius: 16,
                padding: '0.65rem 0.7rem',
                marginBottom: '1rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '0.3rem',
                }}
              >
                {ALPHABET_TRACE_LIST.map((item, idx) => {
                  const isDone = idx < letterIdx || (idx === letterIdx && letterSolved);
                  const isCurrent = idx === letterIdx && !letterSolved;
                  return (
                    <span
                      key={item.letter}
                      style={{
                        minWidth: 34,
                        height: 29,
                        padding: '0 0.28rem',
                        borderRadius: 9,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        background: isDone
                          ? '#dcfce7'
                          : isCurrent
                          ? 'linear-gradient(135deg, #ea580c 0%, #db2777 100%)'
                          : '#ffffff',
                        color: isDone ? '#15803d' : isCurrent ? '#ffffff' : '#64748b',
                        border: isDone
                          ? '1.5px solid #86efac'
                          : isCurrent
                          ? '2px solid #9a3412'
                          : '1px solid #e2e8f0',
                        boxShadow: isCurrent ? '0 4px 10px rgba(234, 88, 12, 0.3)' : 'none',
                        transform: isCurrent ? 'scale(1.14)' : 'scale(1)',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {item.letter}
                      {item.letter.toLowerCase()}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Crayon Box Studio Toolbar + Live Tracing Progress Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.8rem',
                padding: '0.75rem 1rem',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #f8fafc 0%, #fffbeb 100%)',
                border: '1.5px solid #fde68a',
                marginBottom: '1rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    color: '#92400e',
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                  }}
                >
                  🖍️ Crayon:
                </span>
                {CRAYON_COLORS.map((c) => {
                  const active = crayonColor === c.hex;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={c.label}
                      title={c.label}
                      onClick={() => setCrayonColor(c.hex)}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        background: c.hex,
                        border: active ? '3px solid #0f172a' : '2.5px solid #ffffff',
                        boxShadow: active
                          ? `0 0 0 3px rgba(15,23,42,0.14), 0 4px 10px ${c.hex}66`
                          : '0 2px 6px rgba(0,0,0,0.18)',
                        transform: active ? 'scale(1.15)' : 'scale(1)',
                        cursor: 'pointer',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                      }}
                    />
                  );
                })}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <div
                    style={{
                      width: 84,
                      height: 10,
                      borderRadius: 999,
                      background: '#e2e8f0',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${letterSolved ? 100 : tracePct}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: letterSolved ? '#16a34a' : crayonColor,
                        transition: 'width 0.18s ease',
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 800,
                      color: letterSolved ? '#15803d' : '#0369a1',
                    }}
                  >
                    {letterSolved
                      ? nextPair
                        ? `✓ Done! Next: ${nextPair}`
                        : '✓ All 26 Done!'
                      : `${tracePct}%`}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn-secondary"
                  disabled={letterSolved}
                  style={{
                    padding: '0.4rem 0.8rem',
                    fontSize: '0.82rem',
                    borderRadius: 999,
                  }}
                  onClick={() => {
                    playTone('click');
                    initTracingBoard(currentPair);
                  }}
                >
                  <Eraser size={14} /> Clear
                </button>
              </div>
            </div>

            {/* Notebook-Framed Interactive 2-Layer Canvas Board */}
            <div
              style={{
                position: 'relative',
                maxWidth: 590,
                margin: '0 auto 1rem',
                borderRadius: 22,
                background: '#fffdf7',
                border: letterSolved ? '3px solid #22c55e' : '3px solid #fed7aa',
                boxShadow: letterSolved
                  ? '0 14px 30px rgba(34, 197, 94, 0.22)'
                  : '0 12px 28px rgba(234, 88, 12, 0.13)',
                overflow: 'hidden',
                transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
              }}
            >
              {/* Notebook Header Strip */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.48rem 0.9rem',
                  background: letterSolved
                    ? 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)'
                    : 'linear-gradient(135deg, #ffedd5 0%, #fef3c7 100%)',
                  borderBottom: letterSolved ? '1.5px solid #86efac' : '1.5px solid #fed7aa',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    color: letterSolved ? '#15803d' : '#9a3412',
                  }}
                >
                  {currentItem.emoji} {currentItem.letter} is for {currentItem.word}
                </span>
                <span
                  style={{
                    fontSize: '0.76rem',
                    fontWeight: 800,
                    padding: '0.16rem 0.6rem',
                    borderRadius: 999,
                    background: '#ffffff',
                    color: letterSolved ? '#15803d' : '#c2410c',
                    border: letterSolved ? '1px solid #86efac' : '1px solid #fdba74',
                  }}
                >
                  {letterSolved ? '✓ Traced!' : `Letter ${letterIdx + 1} / 26`}
                </span>
              </div>

              {/* Ruled Canvas Area */}
              <div style={{ position: 'relative', background: '#fffdf7' }}>
                <canvas
                  ref={canvasRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                    touchAction: 'none',
                    cursor: 'crosshair',
                  }}
                />
                <canvas
                  ref={overlayCanvasRef}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                  }}
                />
              </div>
            </div>

            {letterSolved ? (
              <div className="journey-coach-feedback correct" style={{ marginBottom: '0.95rem' }}>
                <CheckCircle2 size={18} />
                <div>
                  <strong>Awesome job, {firstName}!</strong>
                  <p>
                    You traced <strong>{currentPair}</strong> ({currentItem.emoji} {currentItem.word})!{' '}
                    {nextPair
                      ? `Here comes ${nextPair}...`
                      : 'You traced all 26 letters Aa–Zz!'}
                  </p>
                </div>
              </div>
            ) : (
              <div
                style={{
                  textAlign: 'center',
                  margin: '0 auto 0.95rem',
                  maxWidth: 540,
                  padding: '0.62rem 1rem',
                  borderRadius: 14,
                  background: '#fffbeb',
                  border: '1.5px solid #fde68a',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  color: '#92400e',
                }}
              >
                <Sparkles size={15} style={{ verticalAlign: '-2px', color: '#ea580c', marginRight: 5 }} />
                Trace over every glowing yellow dot to complete{' '}
                <strong>
                  Letter {currentItem.letter} ({currentPair})
                </strong>
                !
              </div>
            )}

            <div className="teach-card-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  clearAdvanceTimer();
                  stopSpeaking();
                  setPhase('sortLetters');
                }}
              >
                <ArrowLeft size={15} /> Back to Letter Sorting
              </button>

              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.32rem 0.8rem',
                  borderRadius: 999,
                  background: '#fff7ed',
                  border: '1.5px solid #fed7aa',
                  fontSize: '0.83rem',
                  color: '#c2410c',
                  fontWeight: 800,
                }}
              >
                <Star size={14} fill="#facc15" color="#ca8a04" />
                {letterIdx + (letterSolved ? 1 : 0)} / 26 Letters Traced
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PHASE 3: B1.01 COMPLETE ==================== */}
      {phase === 'done' && (
        <div className="journey-lesson-done">
          <div
            className="journey-done-icon"
            style={{ background: trackMeta.lightBg, color: trackMeta.accent }}
          >
            <Award size={42} />
          </div>
          <h2>Amazing, {firstName}! You Traced All 26 Letters (A–Z)!</h2>
          <p>
            You watched the <strong>Alphabet Songs</strong>, identified <strong>Alphabet Cards</strong>,
            matched <strong>Uppercase &amp; Small Letters</strong>, sorted <strong>A–Z</strong> in order,
            and traced every single letter from <strong>A to Z</strong>!
          </p>

          {/* Tracing Completion Reward Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap',
              margin: '1rem auto 1.25rem',
              maxWidth: 480,
              padding: '0.9rem 1.1rem',
              borderRadius: 16,
              background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
              border: '2px solid #f59e0b',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontWeight: 800,
                color: '#b45309',
                fontSize: '0.95rem',
              }}
            >
              <Sparkles size={16} /> +{rewardInfo?.xpEarned || 60} XP
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontWeight: 800,
                color: '#92400e',
                fontSize: '0.95rem',
              }}
            >
              <Coins size={16} /> Coins Bonus
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontWeight: 800,
                color: '#15803d',
                fontSize: '0.92rem',
              }}
            >
              <Star size={16} fill="#facc15" color="#ca8a04" /> B1.01 Rewarded!
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontWeight: 700,
                color: '#0369a1',
                fontSize: '0.88rem',
              }}
            >
              <Trophy size={15} /> B1.02 Unlocked!
            </span>
          </div>

          <div className="journey-done-actions">
            {onRequestNextSet && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  rewardClaimedRef.current = false;
                  setRewardInfo(null);
                  onRequestNextSet(collectMeta());
                  setLetterIdx(0);
                  setPhase('trace');
                }}
              >
                <RotateCcw size={15} /> Trace A–Z Again
              </button>
            )}
            <button
              type="button"
              className="teach-cta-btn"
              style={{ background: trackMeta.gradient }}
              onClick={() => {
                const payload = {
                  xpEarned: 60,
                  correct: 26,
                  answered: 26,
                  alreadyRewarded: rewardClaimedRef.current,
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
