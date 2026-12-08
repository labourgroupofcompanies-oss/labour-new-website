import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  RotateCcw,
  Heart,
  Flame,
  Shield,
  GraduationCap,
  Pause,
  ChevronLeft,
  ChevronRight,
  Zap,
  Gauge,
} from 'lucide-react';
import { GrandRewardCard, triggerCorrectBurst } from '../components/GameRewards';
import GameLaunchScreen from './GameLaunchScreen';
import { playTone } from '../lib/gameAudio';
import {
  LEARNER_CLASSES,
  getSyllabusBandKey,
  generateAiRunnerGates,
} from '../lib/gameAi';
import {
  getAvatarById,
  GAME_SPEEDS,
  getSpeedMultiplier,
  getNextSpeedId,
} from '../lib/gameStorage';

// Ghana GES / NaCCA Syllabus quick-reflex 3-lane gate bank per class band
const RUNNER_BANKS = {
  lowerPrimary: [
    { q: 'Capital city of Ghana?', a: 'Accra', d: ['Kumasi', 'Tamale'], tag: 'Ghana' },
    { q: '6 + 7 = ?', a: '13', d: ['12', '14'], tag: 'Math' },
    { q: 'Which organ pumps blood?', a: 'Heart', d: ['Lungs', 'Nose'], tag: 'Science' },
    { q: 'How many sides has a triangle?', a: '3', d: ['4', '5'], tag: 'Math' },
    { q: 'A naming word is a...', a: 'Noun', d: ['Verb', 'Comma'], tag: 'English' },
    { q: 'Green on Ghana’s flag stands for?', a: 'Forests', d: ['Gold', 'Water'], tag: 'Ghana' },
    { q: 'Device used for typing?', a: 'Keyboard', d: ['Speaker', 'Printer'], tag: 'ICT' },
    { q: 'Half of 14 is?', a: '7', d: ['6', '8'], tag: 'Math' },
    { q: 'Plants take in water through?', a: 'Roots', d: ['Flowers', 'Fruits'], tag: 'Science' },
    { q: 'Opposite of "HOT"?', a: 'Cold', d: ['Warm', 'Bright'], tag: 'English' },
    { q: '3 × 5 = ?', a: '15', d: ['12', '18'], tag: 'Math' },
    { q: 'Ghana’s Independence Day?', a: 'March 6', d: ['May 1', 'July 4'], tag: 'Ghana' },
  ],
  upperPrimary: [
    { q: 'Regional capital of Oti Region?', a: 'Dambai', d: ['Ho', 'Jasikan'], tag: 'Ghana' },
    { q: 'Pure water boils at?', a: '100°C', d: ['0°C', '60°C'], tag: 'Science' },
    { q: 'HCF of 12 and 18?', a: '6', d: ['3', '9'], tag: 'Math' },
    { q: 'Brain of the computer?', a: 'CPU', d: ['Monitor', 'Mouse'], tag: 'ICT' },
    { q: 'Past tense of "teach"?', a: 'Taught', d: ['Teached', 'Teach'], tag: 'English' },
    { q: '0.5 as a percentage?', a: '50%', d: ['5%', '25%'], tag: 'Math' },
    { q: 'Gas plants take in for food?', a: 'CO₂', d: ['Oxygen', 'Helium'], tag: 'Science' },
    { q: 'Akosombo Dam is on which river?', a: 'Volta', d: ['Pra', 'Ankobra'], tag: 'Ghana' },
    { q: 'Shortcut to COPY text?', a: 'Ctrl + C', d: ['Ctrl + V', 'Ctrl + X'], tag: 'ICT' },
    { q: 'Area of 8cm × 4cm rectangle?', a: '32 cm²', d: ['24 cm²', '12 cm²'], tag: 'Math' },
    { q: 'Word that describes a noun?', a: 'Adjective', d: ['Adverb', 'Pronoun'], tag: 'English' },
    { q: 'Year Ghana gained independence?', a: '1957', d: ['1960', '1951'], tag: 'Ghana' },
  ],
  jhs: [
    { q: 'Solve: 2x + 4 = 16', a: 'x = 6', d: ['x = 5', 'x = 8'], tag: 'Math' },
    { q: 'Basic unit of all living things?', a: 'Cell', d: ['Atom', 'Organ'], tag: 'Science' },
    { q: 'Number of regions in Ghana?', a: '16', d: ['10', '14'], tag: 'Ghana' },
    { q: 'Excel formula to add A1 to A5?', a: '=SUM(A1:A5)', d: ['=ADD(A1:A5)', '=AVG(A1:A5)'], tag: 'ICT' },
    { q: '4 + 3 × 5 = ?', a: '19', d: ['35', '23'], tag: 'Math' },
    { q: 'Acid + Base produces Salt + ?', a: 'Water', d: ['Oxygen', 'Smoke'], tag: 'Science' },
    { q: 'Antonym of "GENEROUS"?', a: 'Stingy', d: ['Kind', 'Polite'], tag: 'English' },
    { q: 'Binary 101 in decimal?', a: '5', d: ['6', '4'], tag: 'ICT' },
    { q: 'Sum of interior angles in △?', a: '180°', d: ['90°', '360°'], tag: 'Math' },
    { q: 'Force pulling objects to Earth?', a: 'Gravity', d: ['Friction', 'Upthrust'], tag: 'Science' },
    { q: 'Ghana’s 4th Republic Constitution?', a: '1992', d: ['1957', '1979'], tag: 'Ghana' },
    { q: 'Comparison using "like" or "as"?', a: 'Simile', d: ['Metaphor', 'Irony'], tag: 'English' },
  ],
  shs: [
    { q: 'Value of log₁₀(1000)?', a: '3', d: ['2', '4'], tag: 'Math' },
    { q: 'Cell division forming gametes?', a: 'Meiosis', d: ['Mitosis', 'Osmosis'], tag: 'Science' },
    { q: 'Organ of government making laws?', a: 'Legislature', d: ['Executive', 'Judiciary'], tag: 'Social' },
    { q: 'SQL command to fetch records?', a: 'SELECT', d: ['INSERT', 'DROP'], tag: 'ICT' },
    { q: 'Exact value of sin 30°?', a: '1/2', d: ['√3/2', '1'], tag: 'Math' },
    { q: 'Newton’s 2nd Law formula?', a: 'F = ma', d: ['V = IR', 'E = mc²'], tag: 'Science' },
    { q: 'Deliberate exaggeration in speech?', a: 'Hyperbole', d: ['Litotes', 'Oxymoron'], tag: 'English' },
    { q: 'Unique ID column in a DB table?', a: 'Primary Key', d: ['Foreign Key', 'Index'], tag: 'ICT' },
    { q: 'Value of 2⁵?', a: '32', d: ['16', '64'], tag: 'Math' },
    { q: 'pH value of an acidic solution?', a: 'Less than 7', d: ['Equal to 7', 'Above 7'], tag: 'Science' },
    { q: 'ECOWAS Headquarters is in?', a: 'Abuja', d: ['Accra', 'Dakar'], tag: 'Social' },
    { q: 'Meaning of "EPHEMERAL"?', a: 'Short-lived', d: ['Eternal', 'Heavy'], tag: 'English' },
  ],
};

function makeGateWave(pool, usedIdxRef) {
  const idx = usedIdxRef.current % pool.length;
  usedIdxRef.current += 1;
  const item = pool[idx];
  const options = [
    { text: item.a, correct: true },
    { text: item.d[0], correct: false },
    { text: item.d[1], correct: false },
  ].sort(() => Math.random() - 0.5);

  const correctLane = options.findIndex((o) => o.correct);
  return {
    id: Date.now() + Math.random(),
    q: item.q,
    tag: item.tag,
    answer: item.a,
    lanes: options.map((o) => o.text),
    correctLane,
    y: 4,
  };
}

function getBaseSpeed(schoolClass) {
  const c = String(schoolClass || 'JHS 1').toUpperCase();
  if (c === 'BASIC 1' || c === 'BASIC 2') return 11.5;
  if (c === 'BASIC 3' || c === 'BASIC 4') return 13.5;
  if (c === 'BASIC 5' || c === 'BASIC 6') return 15.2;
  if (c.startsWith('SHS')) return 17.5;
  return 16.2;
}

export default function BridgeDashRunner({
  profile,
  onChangeClass,
  onChangeSpeed,
  onCompleteRound,
  ClassSelectorBar,
}) {
  const selectedClass = LEARNER_CLASSES.includes(profile.schoolClass)
    ? profile.schoolClass
    : 'JHS 1';
  const firstName = (profile.name || 'Runner').trim().split(/\s+/)[0];
  const gameSpeed = profile.gameSpeed || 'normal';
  const speedRef = useRef(gameSpeed);
  speedRef.current = gameSpeed;
  const bandKey = getSyllabusBandKey(selectedClass);
  const avatar = getAvatarById(profile.avatarId);

  const [phase, setPhase] = useState('ready'); // 'ready' | 'playing' | 'paused' | 'gameover'
  const [loadingAi, setLoadingAi] = useState(false);
  const [lane, setLane] = useState(1); // 0=Left, 1=Center, 2=Right
  const [lives, setLives] = useState(3);
  const [shieldActive, setShieldActive] = useState(false);
  const [shieldCharges, setShieldCharges] = useState(1);
  const [score, setScore] = useState(0);
  const [distance, setDistance] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [gate, setGate] = useState(null);
  const [roadOffset, setRoadOffset] = useState(0);
  const [banner, setBanner] = useState(null); // { type: 'good'|'bad', text }
  const [shake, setShake] = useState(false);

  const poolRef = useRef([]);
  const poolIdxRef = useRef(0);
  const refillingAiRef = useRef(false);
  const laneRef = useRef(1);
  const livesRef = useRef(3);
  const shieldActiveRef = useRef(false);
  const streakRef = useRef(0);
  const clearedRef = useRef(0);
  const scoreRef = useRef(0);
  const answeredRef = useRef(0);
  const recordedRef = useRef(false);
  const rafRef = useRef(null);
  const lastFrameRef = useRef(0);

  laneRef.current = lane;
  livesRef.current = lives;
  shieldActiveRef.current = shieldActive;
  streakRef.current = streak;
  clearedRef.current = cleared;
  scoreRef.current = score;
  answeredRef.current = answered;

  // Reset when class changes
  useEffect(() => {
    setPhase('ready');
  }, [selectedClass]);

  const finishRun = useCallback(() => {
    setPhase('gameover');
    if (!recordedRef.current) {
      recordedRef.current = true;
      playTone('grandWin');
      if (scoreRef.current > 0) {
        onCompleteRound({
          xpEarned: scoreRef.current,
          correct: clearedRef.current,
          answered: Math.max(answeredRef.current, clearedRef.current),
          gameKey: 'runner',
        });
      }
    }
  }, [onCompleteRound]);

  const startRun = async () => {
    setLoadingAi(true);
    const aiRes = await generateAiRunnerGates(selectedClass, 12);
    const rawPool =
      aiRes?.gates?.length >= 4
        ? aiRes.gates
        : RUNNER_BANKS[bandKey] || RUNNER_BANKS.jhs;
    poolRef.current = [...rawPool].sort(() => Math.random() - 0.5);
    poolIdxRef.current = 0;
    refillingAiRef.current = false;
    recordedRef.current = false;

    setLane(1);
    setLives(3);
    setShieldActive(false);
    setShieldCharges(1 + (avatar.extraDashShield || 0));
    setScore(0);
    setDistance(0);
    setCleared(0);
    setAnswered(0);
    setStreak(0);
    setBestStreak(0);
    setBanner(null);
    setGate(makeGateWave(poolRef.current, poolIdxRef));
    setLoadingAi(false);
    setPhase('playing');
    playTone('powerup');
  };

  // Keyboard navigation (Left/Right arrows, A/D, or 1/2/3)
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setLane((l) => Math.max(0, l - 1));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setLane((l) => Math.min(2, l + 1));
      } else if (e.key === '1') {
        setLane(0);
      } else if (e.key === '2') {
        setLane(1);
      } else if (e.key === '3') {
        setLane(2);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase]);

  // 60fps Runner Game Loop
  useEffect(() => {
    if (phase !== 'playing') return;
    lastFrameRef.current = performance.now();
    const baseSpeed = getBaseSpeed(selectedClass);

    const tick = (now) => {
      const dt = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      const speedBoost = 1 + Math.min(0.65, clearedRef.current * 0.045);
      const speedMult = getSpeedMultiplier(speedRef.current);
      const speed = baseSpeed * speedMult * speedBoost;

      setRoadOffset((r) => (r + speed * 4.5 * dt) % 44);
      setDistance((d) => d + speed * 1.4 * dt);

      setGate((prev) => {
        if (!prev) return prev;
        const nextY = prev.y + speed * dt;

        // Runner collision line at y >= 78%
        if (nextY >= 78) {
          // Auto-refill fresh AI runner gates in the background before pool loops
          if (poolRef.current.length - poolIdxRef.current <= 4 && !refillingAiRef.current) {
            refillingAiRef.current = true;
            generateAiRunnerGates(selectedClass, 10)
              .then((res) => {
                if (res?.gates?.length) {
                  poolRef.current.push(...res.gates);
                }
              })
              .finally(() => {
                refillingAiRef.current = false;
              });
          }
          setAnswered((n) => n + 1);
          if (laneRef.current === prev.correctLane) {
            const nextStreak = streakRef.current + 1;
            const mult = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : 1;
            const gain = 20 * mult;
            const nextCleared = clearedRef.current + 1;

            setStreak(nextStreak);
            setBestStreak((b) => Math.max(b, nextStreak));
            setCleared(nextCleared);
            setScore((s) => s + gain);
            if (nextCleared % 5 === 0) {
              setShieldCharges((c) => Math.min(2, c + 1));
            }
            playTone(nextStreak >= 3 ? 'streak' : 'laser');
            triggerCorrectBurst(nextStreak);
            setBanner({
              type: 'good',
              text: mult > 1 ? `Unstoppable, ${firstName}! +${gain} XP (${mult}x Combo)` : `Nice dash, ${firstName}! +${gain} XP`,
            });
            return makeGateWave(poolRef.current, poolIdxRef);
          }

          // Wrong gate hit!
          if (shieldActiveRef.current) {
            setShieldActive(false);
            playTone('heal');
            setBanner({
              type: 'good',
              text: `Turbo Shield saved you! Answer was: ${prev.answer}`,
            });
            return makeGateWave(poolRef.current, poolIdxRef);
          }

          playTone('shieldHit');
          setShake(true);
          setTimeout(() => setShake(false), 360);
          setStreak(0);
          const nextLives = livesRef.current - 1;
          setLives(nextLives);
          setBanner({
            type: 'bad',
            text: `Wrong Gate! Correct answer: ${prev.answer}`,
          });

          if (nextLives <= 0) {
            setTimeout(() => finishRun(), 140);
            return null;
          }
          return makeGateWave(poolRef.current, poolIdxRef);
        }

        return { ...prev, y: nextY };
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, selectedClass, finishRun]);

  const handleActivateShield = () => {
    if (phase !== 'playing' || shieldActive || shieldCharges <= 0) return;
    setShieldCharges((c) => c - 1);
    setShieldActive(true);
    playTone('powerup');
    setBanner({ type: 'good', text: 'Turbo Shield Active! Protects against 1 wrong gate.' });
  };

  const laneX = lane === 0 ? '16.66%' : lane === 1 ? '50%' : '83.33%';

  // 1. READY SCREEN
  if (phase === 'ready') {
    return (
      <GameLaunchScreen
        title="Bridge Dash Runner"
        tagline="Steer left or right into the correct answer gate!"
        themeGradient="linear-gradient(145deg, #0f172a 0%, #312e81 50%, #9d174d 100%)"
        accentColor="#f472b6"
        buttonGradient="linear-gradient(90deg, #ec4899, #8b5cf6)"
        avatarId={profile.avatarId}
        playerName={firstName}
        schoolClass={selectedClass}
        onChangeClass={onChangeClass}
        gameSpeed={gameSpeed}
        onChangeSpeed={onChangeSpeed}
        subjectKey="bece"
        bestScore={profile.highScores?.runner || 0}
        loading={loadingAi}
        loadingLabel={`Generating ${selectedClass} MR. RAY Gates...`}
        ctaLabel="START DASH"
        onStart={startRun}
        highlights={[
          { icon: Zap, label: '3-Lane Dash' },
          { icon: Shield, label: 'Turbo Shield' },
          { icon: Flame, label: '3x Combos' },
        ]}
        heroVisual={
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ opacity: 0.5, fontSize: '0.8rem', fontWeight: 800, padding: '0.3rem 0.55rem', borderRadius: '8px', border: '1px dashed rgba(255,255,255,0.4)' }}>
              ←
            </span>
            <div
              className="animate-float"
              style={{
                width: '74px',
                height: '74px',
                borderRadius: '50%',
                background: avatar.bg,
                border: `3px solid ${avatar.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.35rem',
                boxShadow: '0 0 26px rgba(244, 114, 182, 0.55)',
              }}
            >
              {avatar.emoji}
            </div>
            <span style={{ opacity: 0.5, fontSize: '0.8rem', fontWeight: 800, padding: '0.3rem 0.55rem', borderRadius: '8px', border: '1px dashed rgba(255,255,255,0.4)' }}>
              →
            </span>
          </div>
        }
      />
    );
  }

  // 2. GAME OVER SCREEN
  if (phase === 'gameover') {
    return (
      <div style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center' }}>
        <ClassSelectorBar
          value={selectedClass}
          onChange={onChangeClass}
          accent="#db2777"
          bg="#fdf2f8"
          border="#f9a8d4"
        />
        <GrandRewardCard
          learnerName={profile.name || 'Runner'}
          groupName={profile.groupName || 'your team'}
          correct={cleared}
          total={Math.max(answered, 1)}
          bestStreak={bestStreak}
          earnedXp={score}
          bonusLabel={`${Math.round(distance)}m · ${selectedClass} Bridge Dash`}
          headline={cleared >= 10 ? 'UNSTOPPABLE SPRINTER!' : cleared >= 5 ? 'GREAT BRIDGE DASH!' : 'RUN COMPLETE!'}
          subtitle={`You dashed ${Math.round(distance)}m and cleared ${cleared} syllabus gates for ${profile.groupName}!`}
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={startRun}
            style={{ padding: '0.9rem 1.85rem', borderRadius: '12px', fontSize: '1rem', fontWeight: 700 }}
          >
            <RotateCcw size={16} /> Dash Again
          </button>
        </GrandRewardCard>
      </div>
    );
  }

  // 3. LIVE 3-LANE RUNNER ARENA
  return (
    <div style={{ maxWidth: '600px', width: '100%', height: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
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
          <span style={{ marginLeft: '6px', color: '#db2777', background: '#fdf2f8', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.76rem' }}>
            <GraduationCap size={13} style={{ verticalAlign: '-2px' }} /> {selectedClass}
          </span>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: '#475569' }}>{Math.round(distance)}m</span>
          {streak >= 2 && (
            <span style={{ color: '#ea580c', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
              <Flame size={14} /> {streak}x
            </span>
          )}
          <span style={{ color: '#1d4ed8' }}>+{score} XP</span>
          {onChangeSpeed && (
            <button
              type="button"
              onClick={() => onChangeSpeed(getNextSpeedId(gameSpeed))}
              title="Tap to change game speed"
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
              <Gauge size={13} color="#db2777" />
              {(GAME_SPEEDS.find((s) => s.id === gameSpeed) || GAME_SPEEDS[1]).label}
            </button>
          )}
          <button
            type="button"
            onClick={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
            aria-label={phase === 'playing' ? 'Pause runner' : 'Resume runner'}
            style={{
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              borderRadius: '8px',
              padding: '0.25rem 0.45rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              color: '#334155',
            }}
          >
            {phase === 'playing' ? <Pause size={14} /> : <Play size={14} />}
          </button>
        </div>
      </div>

      {/* Live Question Overhead Sign */}
      {gate && (
        <div
          style={{
            flexShrink: 0,
            background: 'linear-gradient(90deg, #1e1b4b, #312e81)',
            color: '#ffffff',
            borderRadius: '13px',
            padding: '0.5rem 0.85rem',
            marginBottom: '0.45rem',
            border: '2px solid #818cf8',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#a5b4fc', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>
            {gate.tag} &middot; Steer to the right gate!
          </div>
          <div style={{ fontSize: '1.08rem', fontWeight: 900, lineHeight: 1.3 }}>
            {gate.q}
          </div>
        </div>
      )}

      {/* 3-Lane Highway Bridge Arena */}
      <div
        className={shake ? 'meteor-arena-shake' : ''}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: '190px',
          maxHeight: '360px',
          borderRadius: '18px',
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 40%, #334155 100%)',
          border: `2.5px solid ${shieldActive ? '#38bdf8' : '#475569'}`,
          boxShadow: shieldActive ? '0 0 20px rgba(56,189,248,0.4)' : 'inset 0 0 24px rgba(0,0,0,0.4)',
          marginBottom: '0.5rem',
          userSelect: 'none',
        }}
      >
        {/* 3 Clickable Lane Tap Zones + Scrolling Lane Dividers */}
        <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', zIndex: 1 }}>
          {[0, 1, 2].map((lIdx) => (
            <div
              key={lIdx}
              onClick={() => phase === 'playing' && setLane(lIdx)}
              style={{
                cursor: 'pointer',
                background: lane === lIdx ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
                borderRight: lIdx < 2 ? '2px dashed rgba(255,255,255,0.22)' : 'none',
                transition: 'background 0.15s ease',
              }}
            />
          ))}
        </div>

        {/* Scrolling Road Markers */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0px, transparent 22px, rgba(255,255,255,0.06) 22px, rgba(255,255,255,0.06) 44px)',
            backgroundPositionY: `${roadOffset}px`,
            pointerEvents: 'none',
          }}
        />

        {/* Incoming 3 Answer Gates Row */}
        {gate && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${gate.y}%`,
              transform: 'translateY(-50%)',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '0.45rem',
              padding: '0 0.5rem',
              zIndex: 3,
              pointerEvents: 'none',
            }}
          >
            {gate.lanes.map((text, idx) => (
              <div
                key={idx}
                style={{
                  padding: '0.55rem 0.35rem',
                  borderRadius: '12px',
                  background:
                    lane === idx
                      ? 'linear-gradient(135deg, #2563eb, #4f46e5)'
                      : 'linear-gradient(135deg, #1e293b, #0f172a)',
                  border: `2px solid ${lane === idx ? '#7dd3fc' : '#64748b'}`,
                  color: '#ffffff',
                  fontWeight: 900,
                  fontSize: text.length > 10 ? '0.78rem' : '0.94rem',
                  textAlign: 'center',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
                  lineHeight: 1.2,
                }}
              >
                {text}
              </div>
            ))}
          </div>
        )}

        {/* Runner Hero Avatar */}
        <div
          style={{
            position: 'absolute',
            left: laneX,
            top: '83%',
            transform: 'translate(-50%, -50%)',
            transition: 'left 0.14s cubic-bezier(0.22, 1, 0.36, 1)',
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: avatar.bg,
              border: `3px solid ${shieldActive ? '#38bdf8' : avatar.border}`,
              boxShadow: shieldActive
                ? '0 0 22px rgba(56, 189, 248, 0.9)'
                : '0 6px 16px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem',
            }}
          >
            {avatar.emoji}
          </div>
        </div>

        {/* Pause Overlay */}
        {phase === 'paused' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(2, 6, 23, 0.8)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              zIndex: 10,
              color: '#ffffff',
            }}
          >
            <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>Dash Paused</div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setPhase('playing')}
              style={{ borderRadius: '10px', padding: '0.65rem 1.4rem' }}
            >
              <Play size={16} /> Resume
            </button>
          </div>
        )}
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          style={{
            marginBottom: '0.6rem',
            padding: '0.42rem 0.75rem',
            borderRadius: '10px',
            fontSize: '0.82rem',
            fontWeight: 700,
            textAlign: 'center',
            backgroundColor: banner.type === 'good' ? '#f0fdf4' : '#fef2f2',
            color: banner.type === 'good' ? '#15803d' : '#b91c1c',
            border: `1px solid ${banner.type === 'good' ? '#86efac' : '#fca5a5'}`,
          }}
        >
          {banner.text}
        </div>
      )}

      {/* Steering Controls + Turbo Shield */}
      <div style={{ flexShrink: 0, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', marginBottom: '0.45rem' }}>
        <button
          type="button"
          disabled={phase !== 'playing'}
          onClick={() => setLane(0)}
          style={{
            padding: '0.8rem 0.5rem',
            borderRadius: '12px',
            border: `2px solid ${lane === 0 ? '#2563eb' : '#cbd5e1'}`,
            backgroundColor: lane === 0 ? '#eff6ff' : '#ffffff',
            color: '#0f172a',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            fontFamily: 'inherit',
          }}
        >
          <ChevronLeft size={18} /> Left
        </button>

        <button
          type="button"
          disabled={phase !== 'playing'}
          onClick={() => setLane(1)}
          style={{
            padding: '0.8rem 0.5rem',
            borderRadius: '12px',
            border: `2px solid ${lane === 1 ? '#2563eb' : '#cbd5e1'}`,
            backgroundColor: lane === 1 ? '#eff6ff' : '#ffffff',
            color: '#0f172a',
            fontWeight: 800,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          Center
        </button>

        <button
          type="button"
          disabled={phase !== 'playing'}
          onClick={() => setLane(2)}
          style={{
            padding: '0.8rem 0.5rem',
            borderRadius: '12px',
            border: `2px solid ${lane === 2 ? '#2563eb' : '#cbd5e1'}`,
            backgroundColor: lane === 2 ? '#eff6ff' : '#ffffff',
            color: '#0f172a',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            fontFamily: 'inherit',
          }}
        >
          Right <ChevronRight size={18} />
        </button>
      </div>

      <button
        type="button"
        disabled={phase !== 'playing' || shieldActive || shieldCharges <= 0}
        onClick={handleActivateShield}
        style={{
          width: '100%',
          padding: '0.52rem',
          borderRadius: '10px',
          border: `1.5px solid ${shieldActive ? '#38bdf8' : shieldCharges > 0 ? '#c4b5fd' : '#cbd5e1'}`,
          backgroundColor: shieldActive ? '#e0f2fe' : shieldCharges > 0 ? '#f5f3ff' : '#f1f5f9',
          color: shieldActive ? '#0369a1' : shieldCharges > 0 ? '#6d28d9' : '#94a3b8',
          fontWeight: 800,
          fontSize: '0.82rem',
          cursor: shieldCharges > 0 && !shieldActive ? 'pointer' : 'not-allowed',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          fontFamily: 'inherit',
        }}
      >
        {shieldActive ? (
          <>
            <Shield size={15} /> Turbo Shield Active!
          </>
        ) : (
          <>
            <Zap size={15} /> Activate Turbo Shield ({shieldCharges})
          </>
        )}
      </button>
    </div>
  );
}
