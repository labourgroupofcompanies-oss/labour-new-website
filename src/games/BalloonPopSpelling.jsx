import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  RotateCcw,
  Heart,
  Flame,
  Sparkles,
  GraduationCap,
  Magnet,
  CheckCircle2,
  Clock,
  Gauge,
  Volume2,
} from 'lucide-react';
import QuestionVisual from '../components/QuestionVisual';
import {
  CorrectReactionBanner,
  GrandRewardCard,
  triggerCorrectBurst,
} from '../components/GameRewards';
import GameLaunchScreen from './GameLaunchScreen';
import { playTone } from '../lib/gameAudio';
import { speakText, isSpeechSupported } from '../lib/gameSpeech';
import {
  LEARNER_CLASSES,
  isEarlyGrade,
  getSyllabusBandKey,
  generateAiSpellingWords,
} from '../lib/gameAi';
import {
  GAME_SPEEDS,
  getSpeedMultiplier,
  getNextSpeedId,
  getAvatarById,
} from '../lib/gameStorage';

const BALLOON_PALETTE = [
  {
    bg: 'radial-gradient(circle at 32% 26%, #fdba74 0%, #f97316 38%, #c2410c 82%, #7c2d12 100%)',
    knot: '#c2410c',
    shadow: 'rgba(194, 65, 12, 0.45)',
  },
  {
    bg: 'radial-gradient(circle at 32% 26%, #93c5fd 0%, #3b82f6 38%, #1d4ed8 82%, #1e3a8a 100%)',
    knot: '#1d4ed8',
    shadow: 'rgba(29, 78, 216, 0.45)',
  },
  {
    bg: 'radial-gradient(circle at 32% 26%, #6ee7b7 0%, #10b981 38%, #047857 82%, #064e3b 100%)',
    knot: '#047857',
    shadow: 'rgba(4, 120, 87, 0.45)',
  },
  {
    bg: 'radial-gradient(circle at 32% 26%, #d8b4fe 0%, #a855f7 38%, #7e22ce 82%, #4c1d95 100%)',
    knot: '#7e22ce',
    shadow: 'rgba(126, 34, 206, 0.45)',
  },
  {
    bg: 'radial-gradient(circle at 32% 26%, #f9a8d4 0%, #ec4899 38%, #be185d 82%, #831843 100%)',
    knot: '#be185d',
    shadow: 'rgba(190, 24, 93, 0.45)',
  },
  {
    bg: 'radial-gradient(circle at 32% 26%, #fef08a 0%, #eab308 40%, #a16207 84%, #713f12 100%)',
    knot: '#a16207',
    shadow: 'rgba(161, 98, 7, 0.45)',
  },
];

// Smart photo query overrides for Ghanaian & school words so Wikipedia returns vivid real photos
const PHOTO_TITLE_OVERRIDES = {
  GHANA: 'Flag_of_Ghana',
  VOLTA: 'Lake_Volta',
  COCOA: 'Cocoa_bean',
  BOOKS: 'Book',
  CIRCUIT: 'Electrical_network',
  HEART: 'Human_heart',
  WATER: 'Water',
  SCHOOL: 'School',
  MANGO: 'Mango',
  PLANT: 'Plant',
  RIVER: 'River',
  ACCRA: 'Accra',
  MAGNET: 'Magnet',
  COMPASS: 'Compass',
  BATTERY: 'Electric_battery',
  PLANET: 'Earth',
  ECOSYSTEM: 'Ecosystem',
  MITOSIS: 'Mitosis',
};

const wordPhotoCache = new Map();

async function fetchRealWordPhoto(rawWord) {
  const key = String(rawWord || '').toUpperCase().trim();
  if (!key) return null;
  if (wordPhotoCache.has(key)) return wordPhotoCache.get(key);

  const title =
    PHOTO_TITLE_OVERRIDES[key] ||
    key.charAt(0).toUpperCase() + key.slice(1).toLowerCase();

  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
    );
    if (!res.ok) {
      wordPhotoCache.set(key, null);
      return null;
    }
    const data = await res.json();
    const url = data?.thumbnail?.source || null;
    wordPhotoCache.set(key, url);
    return url;
  } catch {
    return null;
  }
}

// Ghana GES / NaCCA Syllabus fallback spelling banks by class band
const SYLLABUS_WORD_BANKS = {
  lowerPrimary: [
    { word: 'SCHOOL', clue: 'Where pupils go to learn every day.', visual: 'school' },
    { word: 'WATER', clue: 'A clear liquid we drink to stay healthy.', visual: 'water' },
    { word: 'PLANT', clue: 'A green living thing that grows in soil.', visual: 'plant' },
    { word: 'GHANA', clue: 'Our country in West Africa.', visual: 'ghana_flag' },
    { word: 'MANGO', clue: 'A sweet yellow fruit grown in Ghana.', visual: 'mango' },
    { word: 'HEART', clue: 'The organ that pumps blood in your chest.', visual: 'heart' },
    { word: 'BOOKS', clue: 'We read them in class to gain knowledge.', visual: 'book' },
    { word: 'RIVER', clue: 'A large natural stream of flowing water.', visual: '' },
  ],
  upperPrimary: [
    { word: 'ACCRA', clue: 'The capital city of Ghana.', visual: '' },
    { word: 'OXYGEN', clue: 'The gas humans breathe in to stay alive.', visual: '' },
    { word: 'ENERGY', clue: 'The ability to do work.', visual: '' },
    { word: 'CIRCUIT', clue: 'A closed path through which electricity flows.', visual: '' },
    { word: 'PLANET', clue: 'A large body like Earth that orbits the Sun.', visual: '' },
    { word: 'VOLTA', clue: 'The largest river and lake in Ghana.', visual: '' },
    { word: 'MAGNET', clue: 'An object that attracts iron and steel.', visual: '' },
    { word: 'CITIZEN', clue: 'A legal member of a country.', visual: '' },
  ],
  jhs: [
    { word: 'OSMOSIS', clue: 'Movement of water across a semi-permeable membrane.', visual: '' },
    { word: 'ALGEBRA', clue: 'Branch of mathematics using letters for unknown numbers.', visual: '' },
    { word: 'GRAVITY', clue: 'The force pulling objects toward the centre of Earth.', visual: '' },
    { word: 'COCOA', clue: 'Ghana’s leading agricultural export crop.', visual: '' },
    { word: 'BATTERY', clue: 'A device that converts chemical energy to electricity.', visual: '' },
    { word: 'COMPASS', clue: 'An instrument used to find geographical direction.', visual: '' },
    { word: 'SYNONYM', clue: 'A word with the same or nearly the same meaning.', visual: '' },
    { word: 'NETWORK', clue: 'Computers connected together to share data.', visual: '' },
  ],
  shs: [
    { word: 'DEMOCRACY', clue: 'System of government by the people through elections.', visual: '' },
    { word: 'ALGORITHM', clue: 'Step-by-step procedure for solving a computing problem.', visual: '' },
    { word: 'MITOSIS', clue: 'Cell division producing two identical daughter cells.', visual: '' },
    { word: 'METAPHOR', clue: 'Direct comparison between two unlike things without "like".', visual: '' },
    { word: 'CATALYST', clue: 'Substance that speeds up a chemical reaction unchanged.', visual: '' },
    { word: 'LOGARITHM', clue: 'The inverse mathematical operation to exponentiation.', visual: '' },
    { word: 'ECOSYSTEM', clue: 'Community of living organisms interacting with their environment.', visual: '' },
    { word: 'VELOCITY', clue: 'Speed of an object in a specific direction.', visual: '' },
  ],
};

function makeBalloonsForWord(word, includeDecoys) {
  const letters = word.split('');
  const decoyPool = 'AEIOURSTLNMPBCDGH'.split('').filter((c) => !letters.includes(c));
  const decoyCount = includeDecoys ? Math.min(2, decoyPool.length) : 0;
  const decoys = decoyPool.sort(() => Math.random() - 0.5).slice(0, decoyCount);

  const allChars = [
    ...letters.map((ch, i) => ({ ch, isDecoy: false, key: `t-${i}` })),
    ...decoys.map((ch, i) => ({ ch, isDecoy: true, key: `d-${i}` })),
  ].sort(() => Math.random() - 0.5);

  const count = allChars.length;
  return allChars.map((item, i) => {
    const laneWidth = 84 / Math.max(count, 1);
    const baseX = 8 + laneWidth * i + laneWidth * 0.5;
    const jitter = (Math.random() - 0.5) * Math.min(8, laneWidth * 0.45);
    return {
      id: `${item.key}-${Date.now()}-${i}`,
      ch: item.ch,
      isDecoy: item.isDecoy,
      popped: false,
      x: Math.max(10, Math.min(90, baseX + jitter)),
      y: 22 + ((i * 23) % 58), // distributed nicely across the sky
      speedY: 4.5 + (i % 3) * 1.4, // gentle upward drift
      phase: i * 1.15,
      palette: BALLOON_PALETTE[i % BALLOON_PALETTE.length],
    };
  });
}

export default function BalloonPopSpelling({
  profile,
  onChangeClass,
  onChangeSpeed,
  onCompleteRound,
  ClassSelectorBar,
}) {
  const selectedClass = LEARNER_CLASSES.includes(profile.schoolClass)
    ? profile.schoolClass
    : 'JHS 1';
  const firstName = (profile.name || 'Hero').trim().split(/\s+/)[0];
  const avatar = getAvatarById(profile.avatarId);
  const gameSpeed = profile.gameSpeed || 'normal';
  const speedRef = useRef(gameSpeed);
  speedRef.current = gameSpeed;
  const bandKey = getSyllabusBandKey(selectedClass);

  const [phase, setPhase] = useState('ready'); // 'ready' | 'playing' | 'wordWon' | 'summary'
  const [words, setWords] = useState(() => SYLLABUS_WORD_BANKS[bandKey] || SYLLABUS_WORD_BANKS.jhs);
  const [loadingWords, setLoadingWords] = useState(false);

  const [wordIdx, setWordIdx] = useState(0);
  const [balloons, setBalloons] = useState([]);
  const [built, setBuilt] = useState('');
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(35);
  const [magnets, setMagnets] = useState(2);
  const [wordStreak, setWordStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [wordsSpelled, setWordsSpelled] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [popFx, setPopFx] = useState(null); // { id, x, y, text, color }
  const [skyShake, setSkyShake] = useState(false);
  const [realPhotoUrl, setRealPhotoUrl] = useState(null);

  const nextBatchRef = useRef(null);
  const prefetchingRef = useRef(false);
  const rafRef = useRef(null);
  const lastFrameRef = useRef(0);
  const recordedRef = useRef(false);

  const currentWord = words[wordIdx] || words[0];

  // Fetch a real photograph for the active spelling word (for all classes!)
  useEffect(() => {
    let alive = true;
    const targetWord = currentWord?.word;
    if (!targetWord || phase === 'ready') {
      setRealPhotoUrl(null);
      return undefined;
    }
    setRealPhotoUrl(wordPhotoCache.get(targetWord.toUpperCase()) || null);
    fetchRealWordPhoto(targetWord).then((url) => {
      if (alive) setRealPhotoUrl(url);
    });
    return () => {
      alive = false;
    };
  }, [currentWord?.word, phase]);

  // Reset bank whenever selectedClass changes
  useEffect(() => {
    setWords(SYLLABUS_WORD_BANKS[bandKey] || SYLLABUS_WORD_BANKS.jhs);
    nextBatchRef.current = null;
    setPhase('ready');
  }, [bandKey, selectedClass]);

  const setupWord = useCallback(
    (idx, wordList) => {
      const target = (wordList || words)[idx] || (wordList || words)[0];
      const includeDecoys = !isEarlyGrade(selectedClass);
      const baseTime = isEarlyGrade(selectedClass) ? 45 : 35;
      const adjustedTime = gameSpeed === 'slow' ? baseTime + 15 : gameSpeed === 'fast' ? Math.max(20, baseTime - 8) : baseTime;
      setWordIdx(idx);
      setBuilt('');
      setTimeLeft(adjustedTime);
      setBalloons(makeBalloonsForWord(target.word, includeDecoys));
      setPhase('playing');
    },
    [words, selectedClass, gameSpeed]
  );

  const startSession = async () => {
    setLoadingWords(true);
    let activeList = SYLLABUS_WORD_BANKS[bandKey] || SYLLABUS_WORD_BANKS.jhs;
    const aiRes = await generateAiSpellingWords(selectedClass);
    if (aiRes?.words?.length >= 4) {
      activeList = aiRes.words;
    }
    setWords(activeList);
    setLives(3);
    setMagnets(2 + (avatar.extraSpellMagnet || 0));
    setWordStreak(0);
    setBestStreak(0);
    setWordsSpelled(0);
    setEarnedXp(0);
    recordedRef.current = false;
    setLoadingWords(false);
    playTone('powerup');
    setupWord(0, activeList);
  };

  // Prefetch next AI batch near the end
  useEffect(() => {
    if (
      phase === 'playing' &&
      wordIdx >= words.length - 3 &&
      !nextBatchRef.current &&
      !prefetchingRef.current
    ) {
      prefetchingRef.current = true;
      generateAiSpellingWords(selectedClass)
        .then((res) => {
          if (res?.words?.length >= 4) nextBatchRef.current = res.words;
        })
        .finally(() => {
          prefetchingRef.current = false;
        });
    }
  }, [phase, wordIdx, words.length, selectedClass]);

  // Smooth 60fps floating balloons loop (balloons wrap seamlessly from top back to bottom!)
  useEffect(() => {
    if (phase !== 'playing') return;
    lastFrameRef.current = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;
      const t = now / 1000;

      const speedMult = getSpeedMultiplier(speedRef.current);
      setBalloons((prev) =>
        prev.map((b) => {
          if (b.popped) return b;
          let nextY = b.y - b.speedY * speedMult * dt;
          if (nextY < 10) nextY = 88;
          const sway = Math.sin(t * 2.1 + b.phase) * 0.14;
          const nextX = Math.max(9, Math.min(91, b.x + sway));
          return { ...b, x: nextX, y: nextY };
        })
      );

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase]);

  const finishSession = useCallback(
    (finalXp, finalSpelled) => {
      setPhase('summary');
      if (!recordedRef.current) {
        recordedRef.current = true;
        playTone('grandWin');
        if (finalXp > 0) {
          onCompleteRound({
            xpEarned: finalXp,
            correct: finalSpelled,
            answered: Math.max(finalSpelled, wordIdx + 1),
            gameKey: 'spelling',
          });
        }
      }
    },
    [onCompleteRound, wordIdx]
  );

  // Per-word countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          playTone('shieldHit');
          setLives((l) => {
            const nextL = l - 1;
            if (nextL <= 0) {
              setTimeout(() => finishSession(earnedXp, wordsSpelled), 100);
            } else {
              // Advance or reload word
              setTimeout(() => {
                if (wordIdx + 1 < words.length) {
                  setupWord(wordIdx + 1, words);
                } else {
                  finishSession(earnedXp, wordsSpelled);
                }
              }, 300);
            }
            return nextL;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, earnedXp, wordsSpelled, wordIdx, words, setupWord, finishSession]);

  const triggerPopFx = (x, y, text, color) => {
    setPopFx({ id: Date.now() + Math.random(), x, y, text, color });
  };

  const handlePopBalloon = (balloon) => {
    if (phase !== 'playing' || balloon.popped || !currentWord) return;
    const expectedChar = currentWord.word[built.length];

    if (balloon.ch === expectedChar) {
      // Correct letter popped!
      playTone('pop');
      triggerPopFx(balloon.x, balloon.y, `${balloon.ch}!`, '#4ade80');
      const nextBuilt = built + balloon.ch;
      setBuilt(nextBuilt);
      setBalloons((prev) =>
        prev.map((b) => (b.id === balloon.id ? { ...b, popped: true } : b))
      );

      // Completed the whole word!
      if (nextBuilt === currentWord.word) {
        const nextStreak = wordStreak + 1;
        const wordXp = 20 + (nextStreak >= 3 ? 10 : 0);
        const nextTotalXp = earnedXp + wordXp;
        const nextSpelled = wordsSpelled + 1;

        setWordStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        setWordsSpelled(nextSpelled);
        setEarnedXp(nextTotalXp);
        playTone(nextStreak >= 3 ? 'streak' : 'correct');
        triggerCorrectBurst(nextStreak);
        setPhase('wordWon');
      }
    } else {
      // Wrong letter popped!
      playTone('wrong');
      setSkyShake(true);
      setTimeout(() => setSkyShake(false), 360);
      triggerPopFx(balloon.x, balloon.y, `Need "${expectedChar}"`, '#f87171');
      setWordStreak(0);
      setLives((prevLives) => {
        const nextLives = prevLives - 1;
        if (nextLives <= 0) {
          setTimeout(() => finishSession(earnedXp, wordsSpelled), 250);
        }
        return nextLives;
      });
    }
  };

  const handleUseMagnet = () => {
    if (phase !== 'playing' || magnets <= 0 || !currentWord) return;
    const expectedChar = currentWord.word[built.length];
    const target = balloons.find((b) => !b.popped && b.ch === expectedChar);
    if (!target) return;
    setMagnets((m) => m - 1);
    playTone('powerup');
    handlePopBalloon(target);
  };

  const handleNextWord = () => {
    if (wordIdx + 1 < words.length) {
      setupWord(wordIdx + 1, words);
    } else {
      const grandTotalXp = earnedXp + 30;
      setEarnedXp(grandTotalXp);
      finishSession(grandTotalXp, wordsSpelled);
    }
  };

  const handlePlayNextBatch = async () => {
    if (nextBatchRef.current) {
      const fresh = nextBatchRef.current;
      nextBatchRef.current = null;
      setWords(fresh);
      setLives(3);
      setMagnets(2);
      setWordStreak(0);
      setBestStreak(0);
      setWordsSpelled(0);
      setEarnedXp(0);
      recordedRef.current = false;
      setupWord(0, fresh);
    } else {
      await startSession();
    }
  };

  // 1. READY SCREEN
  if (phase === 'ready') {
    return (
      <GameLaunchScreen
        title="Balloon Pop Spelling"
        tagline="Pop floating letter balloons in order to spell each word!"
        themeGradient="linear-gradient(145deg, #0369a1 0%, #2563eb 52%, #4f46e5 100%)"
        accentColor="#fde047"
        buttonGradient="linear-gradient(90deg, #f97316, #ea580c)"
        avatarId={profile.avatarId}
        playerName={firstName}
        schoolClass={selectedClass}
        onChangeClass={onChangeClass}
        gameSpeed={gameSpeed}
        onChangeSpeed={onChangeSpeed}
        subjectKey="english"
        bestScore={profile.highScores?.spelling || 0}
        loading={loadingWords}
        loadingLabel={`Inflating ${selectedClass}...`}
        ctaLabel="START POPPING"
        onStart={startSession}
        highlights={[
          { icon: Heart, label: '3 Hearts' },
          { icon: Magnet, label: 'Hint Magnet' },
          { icon: Flame, label: 'Streak Bonus' },
        ]}
        heroVisual={
          <div className="animate-float" style={{ display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
            {[
              { ch: 'A', p: BALLOON_PALETTE[0], y: 0 },
              { ch: 'B', p: BALLOON_PALETTE[4], y: -12 },
              { ch: 'C', p: BALLOON_PALETTE[2], y: 0 },
            ].map((b) => (
              <div
                key={b.ch}
                style={{
                  position: 'relative',
                  width: '54px',
                  height: '64px',
                  borderRadius: '50% 50% 48% 48% / 44% 44% 56% 56%',
                  background: b.p.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.45rem',
                  fontWeight: 900,
                  color: '#ffffff',
                  textShadow: '0 2px 6px rgba(0,0,0,0.45)',
                  transform: `translateY(${b.y}px)`,
                  boxShadow: `0 10px 20px ${b.p.shadow}, inset -6px -10px 16px rgba(0,0,0,0.28)`,
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '9px',
                    left: '11px',
                    width: '13px',
                    height: '20px',
                    borderRadius: '50%',
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.72), rgba(255,255,255,0))',
                    transform: 'rotate(-24deg)',
                    pointerEvents: 'none',
                  }}
                />
                {b.ch}
              </div>
            ))}
          </div>
        }
      />
    );
  }

  // 2. SUMMARY SCREEN
  if (phase === 'summary') {
    return (
      <div style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center' }}>
        <ClassSelectorBar
          value={selectedClass}
          onChange={onChangeClass}
          disabled={loadingWords}
          accent="#c2410c"
          bg="#fff7ed"
          border="#fdba74"
        />
        <GrandRewardCard
          learnerName={profile.name || 'Champion'}
          groupName={profile.groupName || 'your team'}
          correct={wordsSpelled}
          total={words.length}
          bestStreak={bestStreak}
          earnedXp={earnedXp}
          bonusLabel={`${selectedClass} Balloon Spelling`}
          headline={wordsSpelled === words.length ? 'SPELLING SKY CHAMPION!' : 'GREAT SPELLING FLIGHT!'}
          subtitle={`You popped & spelled ${wordsSpelled} out of ${words.length} ${selectedClass} words for ${profile.groupName}!`}
        >
          <button
            type="button"
            className="btn btn-primary"
            disabled={loadingWords}
            onClick={handlePlayNextBatch}
            style={{ padding: '0.9rem 1.85rem', borderRadius: '12px', fontSize: '1rem', fontWeight: 700 }}
          >
            <RotateCcw size={17} /> {loadingWords ? 'Loading Words...' : 'Play Next Word Set'}
          </button>
        </GrandRewardCard>
      </div>
    );
  }

  // 3. LIVE BALLOON SKY ARENA
  return (
    <div style={{ maxWidth: '600px', width: '100%', height: '100%', margin: '0 auto', textAlign: 'center', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Top HUD */}
      <div
        style={{
          flexShrink: 0,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.4rem',
          marginBottom: '0.45rem',
          fontWeight: 800,
          fontSize: '0.82rem',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          {[0, 1, 2].map((i) => (
            <Heart
              key={i}
              size={18}
              color={i < lives ? '#ef4444' : '#cbd5e1'}
              fill={i < lives ? '#ef4444' : 'none'}
            />
          ))}
          <span style={{ marginLeft: '6px', color: '#c2410c', background: '#fff7ed', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.76rem' }}>
            <GraduationCap size={13} style={{ verticalAlign: '-2px' }} /> {selectedClass}
          </span>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
          <span style={{ color: timeLeft <= 8 ? '#dc2626' : '#0f172a', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
            <Clock size={14} /> {timeLeft}s
          </span>
          <span style={{ color: '#64748b', fontSize: '0.78rem' }}>
            Word {wordIdx + 1}/{words.length}
          </span>
          {wordStreak >= 2 && (
            <span style={{ color: '#ea580c', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
              <Flame size={14} /> {wordStreak}x
            </span>
          )}
          <span style={{ color: '#1d4ed8' }}>+{earnedXp} XP</span>
          {onChangeSpeed && (
            <button
              type="button"
              onClick={() => onChangeSpeed(getNextSpeedId(gameSpeed))}
              title="Tap to change balloon speed"
              style={{
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                borderRadius: '999px',
                padding: '0.2rem 0.55rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.74rem',
                fontWeight: 800,
                color: '#334155',
                fontFamily: 'inherit',
              }}
            >
              <Gauge size={13} color="#ea580c" />
              {(GAME_SPEEDS.find((s) => s.id === gameSpeed) || GAME_SPEEDS[1]).label}
            </button>
          )}
        </div>
      </div>

      {/* Clue Card with Real Photograph (fallback to QuestionVisual if offline) */}
      <div
        style={{
          flexShrink: 0,
          backgroundColor: '#fff7ed',
          border: '1.5px solid #fdba74',
          borderRadius: '14px',
          padding: '0.5rem 0.75rem',
          marginBottom: '0.45rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          textAlign: 'left',
        }}
      >
        {realPhotoUrl ? (
          <img
            src={realPhotoUrl}
            alt="Word clue"
            onError={() => setRealPhotoUrl(null)}
            style={{
              width: '62px',
              height: '62px',
              borderRadius: '11px',
              objectFit: 'cover',
              border: '2px solid #ffffff',
              boxShadow: '0 3px 10px rgba(15, 23, 42, 0.18)',
              flexShrink: 0,
              backgroundColor: '#f1f5f9',
            }}
          />
        ) : isEarlyGrade(selectedClass) && currentWord?.visual ? (
          <div style={{ width: '68px', flexShrink: 0 }}>
            <QuestionVisual visual={currentWord.visual} compact />
          </div>
        ) : null}

        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.15rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#c2410c', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Clue ({currentWord.word.length} letters)
            </div>
            {isSpeechSupported() && (
              <button
                type="button"
                onClick={() => speakText(currentWord.word, { rate: 0.8 })}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '999px',
                  border: '1px solid #fdba74',
                  backgroundColor: '#ffffff',
                  color: '#c2410c',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <Volume2 size={12} /> Hear Word
              </button>
            )}
          </div>
          <div style={{ fontSize: '0.94rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.3 }}>
            {currentWord.clue}
          </div>
        </div>
      </div>

      {/* Built Word Letter Slots */}
      <div style={{ flexShrink: 0, display: 'flex', justifyContent: 'center', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
        {currentWord.word.split('').map((_, i) => {
          const ch = built[i] || '';
          const isNext = i === built.length && phase === 'playing';
          return (
            <div
              key={i}
              style={{
                width: currentWord.word.length > 8 ? '34px' : '42px',
                height: currentWord.word.length > 8 ? '40px' : '46px',
                borderRadius: '10px',
                border: `2px solid ${
                  phase === 'wordWon' ? '#16a34a' : ch ? '#2563eb' : isNext ? '#f97316' : '#cbd5e1'
                }`,
                backgroundColor:
                  phase === 'wordWon' ? '#f0fdf4' : ch ? '#eff6ff' : isNext ? '#fff7ed' : '#f8fafc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: currentWord.word.length > 8 ? '1.1rem' : '1.35rem',
                fontWeight: 900,
                color: '#0f172a',
              }}
            >
              {ch}
            </div>
          );
        })}
      </div>

      {/* Floating Sky Arena */}
      <div
        className={skyShake ? 'meteor-arena-shake' : ''}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: '185px',
          maxHeight: '350px',
          borderRadius: '18px',
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #0284c7 0%, #38bdf8 55%, #bae6fd 100%)',
          border: '2px solid #7dd3fc',
          boxShadow: 'inset 0 0 28px rgba(255, 255, 255, 0.35)',
          marginBottom: '0.5rem',
          userSelect: 'none',
        }}
      >
        {/* Warm Sun Glow + Realistic Fluffy Layered Clouds */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '-34px',
            right: '-24px',
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(254,249,195,0.92) 0%, rgba(253,224,71,0.35) 45%, rgba(253,224,71,0) 75%)',
            pointerEvents: 'none',
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '14%',
            left: '6%',
            width: '96px',
            height: '32px',
            borderRadius: '999px',
            background: 'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.88), rgba(255,255,255,0.28))',
            filter: 'blur(2px)',
            pointerEvents: 'none',
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '34%',
            right: '8%',
            width: '118px',
            height: '36px',
            borderRadius: '999px',
            background: 'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.82), rgba(255,255,255,0.22))',
            filter: 'blur(2.5px)',
            pointerEvents: 'none',
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: '12%',
            left: '22%',
            width: '86px',
            height: '26px',
            borderRadius: '999px',
            background: 'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.7), rgba(255,255,255,0.18))',
            filter: 'blur(2px)',
            pointerEvents: 'none',
          }}
        />

        {/* Photorealistic 3D Glossy Latex Letter Balloons */}
        {balloons.map((b) => {
          if (b.popped) return null;
          return (
            <button
              key={b.id}
              type="button"
              disabled={phase !== 'playing'}
              onClick={() => handlePopBalloon(b)}
              style={{
                position: 'absolute',
                left: `${b.x}%`,
                top: `${b.y}%`,
                transform: 'translate(-50%, -50%)',
                width: '56px',
                height: '66px',
                borderRadius: '50% 50% 48% 48% / 44% 44% 56% 56%',
                background: b.palette.bg,
                border: '1px solid rgba(255, 255, 255, 0.35)',
                boxShadow: `0 10px 18px ${b.palette.shadow}, inset -7px -10px 16px rgba(0,0,0,0.28), inset 4px 5px 10px rgba(255,255,255,0.28)`,
                color: '#ffffff',
                fontSize: '1.45rem',
                fontWeight: 900,
                textShadow: '0 2px 6px rgba(0,0,0,0.45)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 3,
              }}
            >
              {/* Realistic curved specular gloss reflection */}
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '9px',
                  left: '11px',
                  width: '13px',
                  height: '21px',
                  borderRadius: '50%',
                  background: 'linear-gradient(180deg, rgba(255,255,255,0.75), rgba(255,255,255,0))',
                  transform: 'rotate(-24deg)',
                  pointerEvents: 'none',
                }}
              />
              {b.ch}
              {/* Tied latex balloon knot */}
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  bottom: '-5px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '10px',
                  height: '6px',
                  backgroundColor: b.palette.knot,
                  clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                }}
              />
              {/* Gently curved balloon string */}
              <svg
                aria-hidden="true"
                width="14"
                height="24"
                viewBox="0 0 14 24"
                style={{
                  position: 'absolute',
                  bottom: '-27px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  pointerEvents: 'none',
                }}
              >
                <path
                  d="M7 0 Q12 8 6 15 T8 24"
                  fill="none"
                  stroke="rgba(255,255,255,0.8)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          );
        })}

        {/* Pop FX Text */}
        {popFx && (
          <div
            key={popFx.id}
            style={{
              position: 'absolute',
              left: `${popFx.x}%`,
              top: `${popFx.y}%`,
              transform: 'translate(-50%, -50%)',
              color: popFx.color,
              fontWeight: 900,
              fontSize: '1.05rem',
              textShadow: '0 2px 6px rgba(15,23,42,0.75)',
              pointerEvents: 'none',
              zIndex: 6,
            }}
          >
            {popFx.text}
          </div>
        )}

        {/* Equipped Hero Sky Mascot */}
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            left: '12px',
            zIndex: 4,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(15, 23, 42, 0.55)',
            border: `2px solid ${avatar.border}`,
            borderRadius: '999px',
            padding: '0.2rem 0.65rem 0.2rem 0.28rem',
            pointerEvents: 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.28)',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: avatar.bg,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.05rem',
            }}
          >
            {avatar.emoji}
          </span>
          <span style={{ color: '#ffffff', fontSize: '0.72rem', fontWeight: 800 }}>
            {firstName}
          </span>
        </div>

        {/* Word Complete Overlay */}
        {phase === 'wordWon' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.72)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
              zIndex: 10,
            }}
          >
            <CheckCircle2 size={38} color="#4ade80" style={{ marginBottom: '0.35rem' }} />
            <div style={{ color: '#ffffff', fontWeight: 900, fontSize: '1.35rem', letterSpacing: '0.08em', marginBottom: '0.2rem' }}>
              {currentWord.word}
            </div>
            <div style={{ color: '#fef08a', fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.35rem' }}>
              Great spelling, {firstName}!
            </div>
            <CorrectReactionBanner compact streak={wordStreak} xpGain={20} seed={wordIdx} />
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleNextWord}
              style={{ marginTop: '0.65rem', padding: '0.75rem 1.65rem', borderRadius: '12px', fontWeight: 800 }}
            >
              {wordIdx + 1 < words.length ? 'Next Word' : 'Claim Sky Reward'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Power-Up Controls */}
      {phase === 'playing' && (
        <div style={{ flexShrink: 0, display: 'flex', justifyContent: 'center', gap: '0.65rem' }}>
          <button
            type="button"
            disabled={magnets <= 0}
            onClick={handleUseMagnet}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.55rem 1.05rem',
              borderRadius: '999px',
              border: `1.5px solid ${magnets > 0 ? '#fcd34d' : '#cbd5e1'}`,
              backgroundColor: magnets > 0 ? '#fffbeb' : '#f1f5f9',
              color: magnets > 0 ? '#b45309' : '#94a3b8',
              fontWeight: 800,
              fontSize: '0.84rem',
              cursor: magnets > 0 ? 'pointer' : 'not-allowed',
              fontFamily: 'inherit',
            }}
          >
            <Magnet size={15} /> Hint Magnet ({magnets})
          </button>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '0.5rem 0.9rem',
              borderRadius: '999px',
              backgroundColor: '#eff6ff',
              color: '#1d4ed8',
              fontSize: '0.8rem',
              fontWeight: 700,
            }}
          >
            <Sparkles size={14} /> Pop next: Letter #{built.length + 1}
          </span>
        </div>
      )}
    </div>
  );
}
