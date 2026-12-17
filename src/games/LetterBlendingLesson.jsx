import React, { useState, useEffect, useRef, useCallback } from 'react';
import { playTone, isSoundMuted } from '../lib/gameAudio';
import { speakText, stopSpeaking, isSpeechSupported } from '../lib/gameSpeech';
import { triggerCorrectBurst, triggerGrandCelebration } from '../components/GameRewards';
import KidSafeYouTubePlayer from '../components/KidSafeYouTubePlayer';
import { SupportFundLessonCard } from '../components/SupportFundModal';

const BLENDING_VIDEOS = [
  { id: 'b103-video-1', youtubeId: 'nAaXwVabpZk', title: 'Video 1: Letter Blending (CVC Words)' },
  { id: 'b103-video-2', youtubeId: 'bkwwFE3t_4w', title: 'Video 2: Blending Letter Sounds Together' },
  { id: 'b103-video-3', youtubeId: 'Qie8S6Y_uIM', title: 'Video 3: CVC Blending Practice' },
  { id: 'b103-video-4', youtubeId: 'k5ZPLh3hBR8', title: 'Video 4: Reading Blended Words' },
  { id: 'b103-video-5', youtubeId: 'ei1BlkUvMl0', title: 'Video 5: More CVC Word Blending' },
  { id: 'b103-video-6', youtubeId: 'Ry746A8k3OE', title: 'Video 6: Blending Practice Review' },
];

const CVC_WORD_BANK = [
  { word: 'cat', letters: ['c', 'a', 't'], emoji: '🐈' },
  { word: 'bag', letters: ['b', 'a', 'g'], emoji: '👜' },
  { word: 'hat', letters: ['h', 'a', 't'], emoji: '🎩' },
  { word: 'mat', letters: ['m', 'a', 't'], emoji: '🧺' },
  { word: 'van', letters: ['v', 'a', 'n'], emoji: '🚐' },
  { word: 'pen', letters: ['p', 'e', 'n'], emoji: '🖊️' },
  { word: 'hen', letters: ['h', 'e', 'n'], emoji: '🐓' },
  { word: 'bed', letters: ['b', 'e', 'd'], emoji: '🛏️' },
  { word: 'net', letters: ['n', 'e', 't'], emoji: '🥅' },
  { word: 'pig', letters: ['p', 'i', 'g'], emoji: '🐷' },
  { word: 'pin', letters: ['p', 'i', 'n'], emoji: '📌' },
  { word: 'lip', letters: ['l', 'i', 'p'], emoji: '👄' },
  { word: 'dog', letters: ['d', 'o', 'g'], emoji: '🐕' },
  { word: 'pot', letters: ['p', 'o', 't'], emoji: '🍲' },
  { word: 'box', letters: ['b', 'o', 'x'], emoji: '📦' },
  { word: 'sun', letters: ['s', 'u', 'n'], emoji: '☀️' },
  { word: 'cup', letters: ['c', 'u', 'p'], emoji: '🥤' },
  { word: 'bus', letters: ['b', 'u', 's'], emoji: '🚌' },
];

const CONSONANT_POOL = ['b', 'c', 'd', 'f', 'g', 'h', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v'];
const MYSTERY_COUNT = 6;
const ROCKET_COUNT = 8;
const B103_PRACTICED_STORAGE_KEY = 'labour_b103_practiced_steps_v2';
const B103_STEP_ORDER = ['video', 'mysteryBox', 'rocketLaunch'];

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildMysteryQuestions(count = MYSTERY_COUNT) {
  return shuffleArray(CVC_WORD_BANK)
    .slice(0, count)
    .map((target) => {
      const extraLetter = shuffleArray(
        CONSONANT_POOL.filter((l) => !target.letters.includes(l))
      )[0];
      const tiles = shuffleArray([
        ...target.letters.map((ltr, idx) => ({ id: `${target.word}-${idx}-${ltr}`, letter: ltr })),
        { id: `${target.word}-extra-${extraLetter}`, letter: extraLetter },
      ]);
      return { target, tiles };
    });
}

function buildRocketQuestions(count = ROCKET_COUNT) {
  return shuffleArray(CVC_WORD_BANK)
    .slice(0, count)
    .map((target) => {
      const distractors = shuffleArray(
        CVC_WORD_BANK.filter((item) => item.word !== target.word)
      ).slice(0, 3);
      return {
        target,
        choices: shuffleArray([target, ...distractors]),
      };
    });
}

function loadPracticedSteps() {
  try {
    const raw = localStorage.getItem(B103_PRACTICED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function savePracticedSteps(stepSet) {
  try {
    localStorage.setItem(B103_PRACTICED_STORAGE_KEY, JSON.stringify([...stepSet]));
  } catch {
    // ignore
  }
}

export default function LetterBlendingLesson({
  trackMeta,
  playerName = 'Champion',
  lessonSetIndex = 0,
  canSkipLesson = false,
  onSkipLesson = null,
  nextTopicLabel = 'Next Lesson: B1.04',
  onGoNextTopic,
  onCompleteLesson,
  onBack,
}) {
  const firstName = String(playerName || 'Champion').trim() || 'Champion';
  const canSpeak = isSpeechSupported();

  // 'video' -> 'mysteryBox' -> 'rocketLaunch' -> 'done'
  const [phase, setPhase] = useState('video');
  const [videoIdx, setVideoIdx] = useState(0);
  const [autoPlayVideo, setAutoPlayVideo] = useState(false);
  const [watchedVideoIds, setWatchedVideoIds] = useState([]);
  const [practicedSteps, setPracticedSteps] = useState(() => loadPracticedSteps());

  // Activity 1: Build & Read Mystery Box (6 surprise items)
  const [mysteryQs, setMysteryQs] = useState(() => buildMysteryQuestions());
  const [mysteryIdx, setMysteryIdx] = useState(0);
  const [builtTiles, setBuiltTiles] = useState([]);
  const [wrongTileId, setWrongTileId] = useState(null);
  const [boxShaking, setBoxShaking] = useState(false);
  const [boxOpened, setBoxOpened] = useState(false);
  const [collectedItems, setCollectedItems] = useState([]);
  const [mysteryMistakes, setMysteryMistakes] = useState(0);

  // Activity 2: Blending Rocket Launch (8 words)
  const [rocketQs, setRocketQs] = useState(() => buildRocketQuestions());
  const [rocketIdx, setRocketIdx] = useState(0);
  const [rocketFuel, setRocketFuel] = useState(0);
  const [rocketSolved, setRocketSolved] = useState(false);
  const [rocketWrongWords, setRocketWrongWords] = useState([]);
  const [rocketFirstTry, setRocketFirstTry] = useState(0);
  const [rocketBlasting, setRocketBlasting] = useState(false);
  const [activeSoundIdx, setActiveSoundIdx] = useState(-1);

  const advanceTimerRef = useRef(null);
  const seqTokenRef = useRef(0);
  const seqAudioRef = useRef(null);
  const seqTimerRef = useRef(null);

  const currentVideo = BLENDING_VIDEOS[videoIdx] || BLENDING_VIDEOS[0];
  const currentMystery = mysteryQs[mysteryIdx] || null;
  const currentRocket = rocketQs[rocketIdx] || null;

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const stopBlendSequence = useCallback(() => {
    seqTokenRef.current += 1;
    if (seqTimerRef.current) {
      clearTimeout(seqTimerRef.current);
      seqTimerRef.current = null;
    }
    if (seqAudioRef.current) {
      try {
        seqAudioRef.current.pause();
        seqAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      seqAudioRef.current = null;
    }
    setActiveSoundIdx(-1);
  }, []);

  const playLetterSound = useCallback(
    (letter) => {
      if (!canSpeak || !letter) return;
      stopBlendSequence();
      stopSpeaking();
      const ltr = String(letter).toLowerCase();
      speakText(ltr, {
        rate: 0.82,
        audioUrl: `/audio/phonics-sounds/${ltr}.mp3`,
      });
    },
    [canSpeak, stopBlendSequence]
  );

  const playWordClip = useCallback(
    (word) => {
      if (!canSpeak || !word) return;
      stopBlendSequence();
      stopSpeaking();
      const clean = String(word).toLowerCase();
      speakText(clean, {
        rate: 0.84,
        audioUrl: `/audio/b103-blending/word-${clean}.mp3`,
      });
    },
    [canSpeak, stopBlendSequence]
  );

  const playBlendSequence = useCallback(
    (item, { includeWholeWord = true, onDone = null } = {}) => {
      if (!item || !canSpeak || isSoundMuted()) {
        if (onDone) onDone();
        return;
      }
      stopBlendSequence();
      stopSpeaking();
      const token = seqTokenRef.current;

      const steps = item.letters.map((ltr, idx) => ({
        idx,
        url: `/audio/phonics-sounds/${ltr}.mp3`,
        fallback: ltr,
        gapMs: 200,
      }));
      if (includeWholeWord) {
        steps.push({
          idx: 3,
          url: `/audio/b103-blending/word-${item.word}.mp3`,
          fallback: item.word,
          gapMs: 120,
        });
      }

      const runStep = (sIdx) => {
        if (token !== seqTokenRef.current) return;
        if (sIdx >= steps.length) {
          setActiveSoundIdx(-1);
          if (onDone) onDone();
          return;
        }
        const st = steps[sIdx];
        setActiveSoundIdx(st.idx);

        const next = () => {
          if (token !== seqTokenRef.current) return;
          seqTimerRef.current = setTimeout(() => runStep(sIdx + 1), st.gapMs);
        };

        try {
          const audio = new Audio(st.url);
          seqAudioRef.current = audio;
          audio.onended = next;
          audio.onerror = () => {
            speakText(st.fallback, { rate: 0.82 });
            seqTimerRef.current = setTimeout(next, 520);
          };
          const p = audio.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              speakText(st.fallback, { rate: 0.82 });
              seqTimerRef.current = setTimeout(next, 520);
            });
          }
        } catch {
          speakText(st.fallback, { rate: 0.82 });
          seqTimerRef.current = setTimeout(next, 520);
        }
      };

      runStep(0);
    },
    [canSpeak, stopBlendSequence]
  );

  const markStepPracticed = useCallback((stepKey) => {
    setPracticedSteps((prev) => {
      if (prev.has(stepKey)) return prev;
      const next = new Set(prev);
      next.add(stepKey);
      savePracticedSteps(next);
      return next;
    });
  }, []);

  const resetMystery = useCallback(() => {
    setMysteryQs(buildMysteryQuestions());
    setMysteryIdx(0);
    setBuiltTiles([]);
    setWrongTileId(null);
    setBoxOpened(false);
    setCollectedItems([]);
    setMysteryMistakes(0);
  }, []);

  const resetRocket = useCallback(() => {
    setRocketQs(buildRocketQuestions());
    setRocketIdx(0);
    setRocketFuel(0);
    setRocketSolved(false);
    setRocketWrongWords([]);
    setRocketFirstTry(0);
    setRocketBlasting(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    stopSpeaking();
    return () => {
      clearAdvanceTimer();
      stopBlendSequence();
      stopSpeaking();
    };
  }, [clearAdvanceTimer, stopBlendSequence]);

  // Reset when lessonSetIndex changes
  useEffect(() => {
    clearAdvanceTimer();
    stopBlendSequence();
    setPhase('video');
    setVideoIdx(0);
    setAutoPlayVideo(false);
    setWatchedVideoIds([]);
    resetMystery();
    resetRocket();
  }, [lessonSetIndex, clearAdvanceTimer, stopBlendSequence, resetMystery, resetRocket]);

  // Auto-play sounds on Mystery Box & Rocket Launch rounds
  useEffect(() => {
    if (phase === 'mysteryBox' && currentMystery && !boxOpened) {
      setBoxShaking(true);
      const t1 = setTimeout(() => setBoxShaking(false), 600);
      const t2 = setTimeout(() => {
        playBlendSequence(currentMystery.target, { includeWholeWord: false });
      }, 280);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    if (phase === 'rocketLaunch' && currentRocket && !rocketSolved) {
      const t = setTimeout(() => {
        playBlendSequence(currentRocket.target, { includeWholeWord: false });
      }, 260);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [phase, mysteryIdx, rocketIdx, currentMystery, currentRocket, boxOpened, rocketSolved, playBlendSequence]);

  // Video ended -> next video or Mystery Box
  const handleVideoEnded = () => {
    const vid = BLENDING_VIDEOS[videoIdx];
    if (vid && !watchedVideoIds.includes(vid.id)) {
      setWatchedVideoIds((prev) => [...prev, vid.id]);
    }
    playTone('correct');
    triggerCorrectBurst(1);
    clearAdvanceTimer();

    if (videoIdx + 1 < BLENDING_VIDEOS.length) {
      advanceTimerRef.current = setTimeout(() => {
        setAutoPlayVideo(true);
        setVideoIdx((i) => i + 1);
      }, 650);
    } else {
      markStepPracticed('video');
      advanceTimerRef.current = setTimeout(() => {
        resetMystery();
        setPhase('mysteryBox');
      }, 850);
    }
  };

  // Activity 1: Mystery Box tile click
  const handleMysteryTileClick = (tile) => {
    if (!currentMystery || boxOpened) return;
    if (builtTiles.some((t) => t.id === tile.id)) return;

    const nextSlot = builtTiles.length;
    const expected = currentMystery.target.letters[nextSlot];

    if (tile.letter === expected) {
      const nextBuilt = [...builtTiles, tile];
      setBuiltTiles(nextBuilt);
      setWrongTileId(null);

      if (nextBuilt.length === currentMystery.target.letters.length) {
        setBoxOpened(true);
        setCollectedItems((prev) => [...prev, currentMystery.target]);
        playTone('correct');
        triggerCorrectBurst(2);
        playWordClip(currentMystery.target.word);

        clearAdvanceTimer();
        advanceTimerRef.current = setTimeout(() => {
          if (mysteryIdx + 1 < mysteryQs.length) {
            setMysteryIdx((i) => i + 1);
            setBuiltTiles([]);
            setWrongTileId(null);
            setBoxOpened(false);
          } else {
            markStepPracticed('mysteryBox');
            resetRocket();
            setPhase('rocketLaunch');
          }
        }, 1450);
      } else {
        playTone('correct');
        playLetterSound(tile.letter);
      }
    } else {
      playTone('wrong');
      setMysteryMistakes((m) => m + 1);
      setWrongTileId(tile.id);
      playLetterSound(tile.letter);
      clearAdvanceTimer();
      advanceTimerRef.current = setTimeout(() => setWrongTileId(null), 650);
    }
  };

  // Activity 2: Rocket Launch choice click
  const handleRocketChoice = (choice) => {
    if (!currentRocket || rocketSolved) return;
    if (rocketWrongWords.includes(choice.word)) return;

    if (choice.word === currentRocket.target.word) {
      const isFirstTry = rocketWrongWords.length === 0;
      if (isFirstTry) setRocketFirstTry((n) => n + 1);
      setRocketSolved(true);
      const nextFuel = rocketFuel + 1;
      setRocketFuel(nextFuel);
      playTone('correct');
      triggerCorrectBurst(isFirstTry ? 2 : 1);
      playWordClip(currentRocket.target.word);

      clearAdvanceTimer();
      if (rocketIdx + 1 < rocketQs.length) {
        advanceTimerRef.current = setTimeout(() => {
          setRocketIdx((i) => i + 1);
          setRocketSolved(false);
          setRocketWrongWords([]);
        }, 1150);
      } else {
        setRocketBlasting(true);
        playTone('grandWin');
        triggerGrandCelebration(true);
        markStepPracticed('rocketLaunch');
        advanceTimerRef.current = setTimeout(() => {
          setPhase('done');
        }, 1250);
      }
    } else {
      playTone('wrong');
      setRocketWrongWords((prev) => [...prev, choice.word]);
    }
  };

  const canSkipCurrentStep = canSkipLesson || practicedSteps.has(phase);

  const handleSkipCurrentStep = () => {
    if (!canSkipCurrentStep) return;
    clearAdvanceTimer();
    stopBlendSequence();
    stopSpeaking();
    playTone('correct');

    const idx = B103_STEP_ORDER.indexOf(phase);
    const nextStep = idx >= 0 ? B103_STEP_ORDER[idx + 1] : null;
    if (nextStep === 'mysteryBox') {
      resetMystery();
      setPhase('mysteryBox');
    } else if (nextStep === 'rocketLaunch') {
      resetRocket();
      setPhase('rocketLaunch');
    } else if (canSkipLesson && onSkipLesson) {
      onSkipLesson();
    } else {
      setPhase('done');
    }
  };

  const meterPct =
    phase === 'video'
      ? Math.round(((watchedVideoIds.length + 0.15) / BLENDING_VIDEOS.length) * 34)
      : phase === 'mysteryBox'
      ? 34 + Math.round(((mysteryIdx + (boxOpened ? 1 : 0)) / MYSTERY_COUNT) * 33)
      : phase === 'rocketLaunch'
      ? 67 + Math.round((rocketFuel / ROCKET_COUNT) * 33)
      : 100;

  const collectMeta = () => ({
    seenTitles: [`B1.03 Letter Blending Set #${lessonSetIndex + 1}`],
    seenExamples: ['6 Blending Videos', 'Build & Read Mystery Box', 'Blending Rocket Launch'],
  });

  return (
    <div className="journey-stage-card teach-shell">
      {/* Top Bar */}
      <div className="journey-stage-topbar">
        <button
          type="button"
          className="game-hub-back-btn"
          onClick={() => {
            clearAdvanceTimer();
            stopBlendSequence();
            stopSpeaking();
            onBack(collectMeta());
          }}
        >
          <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Lessons
        </button>

        <div
          className="journey-stage-pill"
          style={{
            background: '#eff6ff',
            color: '#1d4ed8',
            borderColor: '#bfdbfe',
          }}
        >
          <i className="fa-solid fa-puzzle-piece" aria-hidden="true" /> B1.03: Letter Blending
        </div>

        {phase !== 'done' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            {phase !== 'video' && (
              <button
                type="button"
                className="b103-action-btn"
                onClick={() => {
                  clearAdvanceTimer();
                  stopBlendSequence();
                  stopSpeaking();
                  setAutoPlayVideo(false);
                  setPhase('video');
                }}
              >
                <i className="fa-solid fa-video" aria-hidden="true" /> Videos
              </button>
            )}
            <button
              type="button"
              disabled={!canSkipCurrentStep}
              onClick={handleSkipCurrentStep}
              className="b103-action-btn"
              style={{
                opacity: canSkipCurrentStep ? 1 : 0.45,
                cursor: canSkipCurrentStep ? 'pointer' : 'not-allowed',
              }}
            >
              <i className={canSkipCurrentStep ? 'fa-solid fa-forward-step' : 'fa-solid fa-lock'} aria-hidden="true" />
              Skip
            </button>
            {onSkipLesson && (
              <button
                type="button"
                disabled={!canSkipLesson}
                onClick={() => {
                  if (!canSkipLesson) return;
                  clearAdvanceTimer();
                  stopBlendSequence();
                  stopSpeaking();
                  playTone('correct');
                  onSkipLesson();
                }}
                className="b103-action-btn"
                style={{
                  opacity: canSkipLesson ? 1 : 0.45,
                  cursor: canSkipLesson ? 'pointer' : 'not-allowed',
                }}
              >
                <i className={canSkipLesson ? 'fa-solid fa-forward-fast' : 'fa-solid fa-lock'} aria-hidden="true" />
                Next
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
            style={{ width: `${Math.max(8, meterPct)}%`, background: '#2563eb' }}
          />
        </div>
        <span className="lab-meter-label">{meterPct}%</span>
      </div>

      {/* ==================== STEP 1: 6 YOUTUBE VIDEOS ==================== */}
      {phase !== 'done' && (
        <div className="lesson-stepper-row" aria-label="Lesson steps">
          {[
            { id: 'video', label: '1. Watch Videos' },
            { id: 'mysteryBox', label: '2. Mystery Box' },
            { id: 'rocketLaunch', label: '3. Rocket Launch' },
          ].map((st) => {
            const isActive = phase === st.id;
            const isDone =
              practicedSteps.has(st.id) ||
              B103_STEP_ORDER.indexOf(phase) > B103_STEP_ORDER.indexOf(st.id);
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

      {phase === 'video' && currentVideo && (
        <div className="b103-card">
          <div className="b103-banner blue compact">
            <div>
              <span className="b103-badge">
                <i className="fa-solid fa-video" aria-hidden="true" />
                Video {videoIdx + 1} of {BLENDING_VIDEOS.length}
              </span>
              <h2>{currentVideo.title}</h2>
            </div>
          </div>

          <div className="b103-body">
            <div className="lesson-video-strip" role="tablist" aria-label="Lesson videos">
              {BLENDING_VIDEOS.map((vid, idx) => {
                const isCurrent = idx === videoIdx;
                const isWatched = watchedVideoIds.includes(vid.id);
                return (
                  <button
                    key={vid.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    onClick={() => {
                      clearAdvanceTimer();
                      setAutoPlayVideo(true);
                      setVideoIdx(idx);
                    }}
                    className={`lesson-video-pill ${isCurrent ? 'is-active' : ''} ${
                      isWatched ? 'is-watched' : ''
                    }`}
                  >
                    <i className={isWatched ? 'fa-solid fa-circle-check' : 'fa-solid fa-play'} aria-hidden="true" />
                    Video {idx + 1}
                  </button>
                );
              })}
            </div>

            <KidSafeYouTubePlayer
              key={currentVideo.id}
              youtubeId={currentVideo.youtubeId}
              title={currentVideo.title}
              autoPlay={autoPlayVideo}
              onEnded={handleVideoEnded}
            />

            <div className="lesson-video-footer">
              <span className="lesson-video-hint">
                <i className="fa-solid fa-wand-magic-sparkles" style={{ color: '#2563eb', marginRight: 6 }} aria-hidden="true" />
                Next video plays automatically when finished.
              </span>

              {(watchedVideoIds.length >= BLENDING_VIDEOS.length || canSkipCurrentStep) && (
                <button
                  type="button"
                  className="b103-action-btn primary"
                  onClick={() => {
                    clearAdvanceTimer();
                    markStepPracticed('video');
                    resetMystery();
                    setPhase('mysteryBox');
                  }}
                >
                  Open Mystery Box <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 2: BUILD & READ MYSTERY BOX ==================== */}
      {phase === 'mysteryBox' && currentMystery && (
        <div className="b103-card">
          <div className="b103-banner purple">
            <div>
              <span className="b103-badge">
                <i className="fa-solid fa-box-open" aria-hidden="true" />
                Mystery Box • {mysteryIdx + 1} / {MYSTERY_COUNT}
              </span>
              <h2>Build the word to pop the box!</h2>
            </div>
          </div>

          <div className="b103-body">
            {/* 6-Item Collection Shelf */}
            <div className="b103-shelf" aria-label="Collected surprise items">
              {Array.from({ length: MYSTERY_COUNT }).map((_, i) => {
                const collected = collectedItems[i];
                return (
                  <div key={i} className={`b103-shelf-slot ${collected ? 'filled' : ''}`}>
                    {collected ? collected.emoji : <i className="fa-solid fa-question" aria-hidden="true" />}
                  </div>
                );
              })}
            </div>

            {/* Shaking Mystery Box / Revealed Surprise */}
            <div className="b103-box-stage">
              {boxOpened ? (
                <div className="b103-mystery-reveal">
                  <span style={{ fontSize: '3.4rem', lineHeight: 1 }}>{currentMystery.target.emoji}</span>
                  <strong style={{ fontSize: '1.4rem', color: '#15803d', letterSpacing: '0.04em' }}>
                    {currentMystery.target.word}
                  </strong>
                </div>
              ) : (
                <button
                  type="button"
                  className={`b103-mystery-box ${boxShaking ? 'shaking' : ''}`}
                  onClick={() => {
                    setBoxShaking(true);
                    setTimeout(() => setBoxShaking(false), 550);
                    playBlendSequence(currentMystery.target, { includeWholeWord: false });
                  }}
                  aria-label="Shake box and hear sounds"
                >
                  <i className="fa-solid fa-gift" aria-hidden="true" />
                </button>
              )}

              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="b103-action-btn primary"
                  onClick={() => {
                    setBoxShaking(true);
                    setTimeout(() => setBoxShaking(false), 550);
                    playBlendSequence(currentMystery.target, { includeWholeWord: false });
                  }}
                >
                  <i className="fa-solid fa-volume-high" aria-hidden="true" /> Hear Sounds
                </button>
                <button
                  type="button"
                  className="b103-action-btn"
                  onClick={() => playWordClip(currentMystery.target.word)}
                >
                  <i className="fa-solid fa-ear-listen" aria-hidden="true" /> Hear Word
                </button>
              </div>
            </div>

            {/* 3 Letter Slots */}
            <div className="b103-slots-row">
              {currentMystery.target.letters.map((_, idx) => {
                const placed = builtTiles[idx];
                return (
                  <div
                    key={idx}
                    className={`b103-letter-slot ${boxOpened ? 'solved' : placed ? 'filled' : ''}`}
                  >
                    {placed ? placed.letter : ''}
                  </div>
                );
              })}
            </div>

            {/* 4 Letter Tiles */}
            <div className="b103-tiles-row">
              {currentMystery.tiles.map((tile) => {
                const isUsed = builtTiles.some((t) => t.id === tile.id);
                const isWrong = wrongTileId === tile.id;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={isUsed || boxOpened}
                    onClick={() => handleMysteryTileClick(tile)}
                    className={`b103-tile-btn ${isUsed ? 'used' : ''} ${isWrong ? 'wrong' : ''}`}
                  >
                    {tile.letter}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 3: BLENDING ROCKET LAUNCH (FINALE) ==================== */}
      {phase === 'rocketLaunch' && currentRocket && (
        <div className="b103-card">
          <div className="b103-banner orange">
            <div>
              <span className="b103-badge">
                <i className="fa-solid fa-rocket" aria-hidden="true" />
                Rocket Launch • {rocketFuel} / {ROCKET_COUNT} Fuel
              </span>
              <h2>Blend &amp; fuel the rocket!</h2>
            </div>
          </div>

          <div className="b103-body">
            {/* Fuel Gauge */}
            <div className="b103-rocket-bar">
              <span className={`b103-rocket-icon ${rocketBlasting ? 'blasting' : ''}`}>
                <i className="fa-solid fa-rocket" aria-hidden="true" />
              </span>
              <div className="b103-fuel-track">
                <div
                  className="b103-fuel-fill"
                  style={{ width: `${Math.round((rocketFuel / ROCKET_COUNT) * 100)}%` }}
                />
              </div>
              <strong style={{ fontSize: '0.86rem', minWidth: 42, textAlign: 'right' }}>
                {rocketFuel}/{ROCKET_COUNT}
              </strong>
            </div>

            {/* Sound Pills to Blend */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
              <div className="b103-sound-pills">
                {currentRocket.target.letters.map((ltr, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`b103-sound-pill ${activeSoundIdx === idx ? 'active' : ''}`}
                    onClick={() => playLetterSound(ltr)}
                  >
                    {ltr}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="b103-action-btn primary"
                onClick={() => playBlendSequence(currentRocket.target, { includeWholeWord: false })}
              >
                <i className="fa-solid fa-volume-high" aria-hidden="true" /> Blend Sounds
              </button>
            </div>

            {/* 4 Picture Choices */}
            <div className="b103-choices-grid">
              {currentRocket.choices.map((choice) => {
                const isCorrect = rocketSolved && choice.word === currentRocket.target.word;
                const isWrong = rocketWrongWords.includes(choice.word);
                return (
                  <button
                    key={choice.word}
                    type="button"
                    disabled={rocketSolved || isWrong}
                    onClick={() => handleRocketChoice(choice)}
                    className={`b103-choice-card ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
                  >
                    <span className="b103-choice-emoji">{choice.emoji}</span>
                    {rocketSolved && <span className="b103-choice-word">{choice.word}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== CELEBRATION SCREEN ==================== */}
      {phase === 'done' && (
        <div className="b103-card" style={{ textAlign: 'center', padding: '2rem 1.35rem' }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '999px',
              background: '#fef3c7',
              color: '#d97706',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              marginBottom: '0.85rem',
            }}
          >
            <i className="fa-solid fa-trophy" aria-hidden="true" />
          </div>
          <h2 style={{ margin: '0 0 0.35rem', color: '#0f172a' }}>
            Blast Off, {firstName}!
          </h2>
          <p style={{ margin: '0 0 1.25rem', color: '#64748b', fontSize: '0.94rem' }}>
            You opened all {MYSTERY_COUNT} Mystery Boxes and launched the Blending Rocket!
          </p>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.55rem 1rem',
              borderRadius: 999,
              background: '#f0fdf4',
              border: '1px solid #86efac',
              color: '#15803d',
              fontWeight: 700,
              fontSize: '0.88rem',
              marginBottom: '1.5rem',
            }}
          >
            <span>
              <i className="fa-solid fa-star" style={{ color: '#f59e0b' }} aria-hidden="true" /> +65 XP
            </span>
            <span>·</span>
            <span>
              <i className="fa-solid fa-coins" style={{ color: '#eab308' }} aria-hidden="true" /> +40 Coins
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <button
              type="button"
              className="b103-action-btn"
              onClick={() => {
                resetMystery();
                resetRocket();
                setPhase('mysteryBox');
              }}
            >
              <i className="fa-solid fa-rotate-right" aria-hidden="true" /> Play Again
            </button>
            <button
              type="button"
              className="b103-action-btn primary"
              style={{ background: trackMeta?.accent || '#1d4ed8', borderColor: trackMeta?.accent || '#1d4ed8' }}
              onClick={() => {
                const totalItems = MYSTERY_COUNT + ROCKET_COUNT;
                const totalCorrect = Math.max(1, MYSTERY_COUNT - mysteryMistakes) + rocketFirstTry;
                const payload = {
                  xpEarned: 65,
                  correct: Math.min(totalItems, totalCorrect),
                  answered: totalItems,
                  ...collectMeta(),
                };
                if (onGoNextTopic) onGoNextTopic(payload);
                else onCompleteLesson(payload);
              }}
            >
              {nextTopicLabel} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </button>
          </div>
          <SupportFundLessonCard />
        </div>
      )}
    </div>
  );
}
