import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Shield,
  Flame,
  Snowflake,
  Zap,
  Play,
  RotateCcw,
  GraduationCap,
  Rocket,
  Pause,
  Sparkles,
  Gauge,
  Coins,
} from 'lucide-react';
import QuestionVisual from '../components/QuestionVisual';
import { GrandRewardCard, triggerCorrectBurst } from '../components/GameRewards';
import GameLaunchScreen from './GameLaunchScreen';
import { playTone } from '../lib/gameAudio';
import {
  LEARNER_CLASSES,
  isEarlyGrade,
  generateAiMathQuestions,
} from '../lib/gameAi';
import {
  GAME_SPEEDS,
  getSpeedMultiplier,
  getNextSpeedId,
  getAvatarById,
  spendCoins,
} from '../lib/gameStorage';

const FREEZE_COIN_COST = 25;
const NOVA_COIN_COST = 40;

const COUNT_ITEMS = ['apple', 'mango', 'star', 'ball', 'pencil', 'fish', 'flower'];

function createParallaxStars() {
  return Array.from({ length: 54 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: i % 5 === 0 ? 2.1 : i % 2 === 0 ? 1.3 : 0.85,
    speed: i % 5 === 0 ? 0.085 : i % 2 === 0 ? 0.045 : 0.02,
    alpha: 0.35 + Math.random() * 0.65,
    twinklePhase: Math.random() * Math.PI * 2,
  }));
}

function buildChoices(answer, customDistractors = []) {
  const ansStr = String(answer);
  const set = new Set([ansStr]);

  for (const d of customDistractors) {
    if (set.size >= 4) break;
    const s = String(d).trim();
    if (s && s !== ansStr) set.add(s);
  }

  const num = Number(answer);
  let tries = 0;
  while (set.size < 4 && tries < 40) {
    tries += 1;
    if (!Number.isNaN(num) && /^-?\d+(\.\d+)?$/.test(ansStr)) {
      const spread = Math.max(4, Math.min(12, Math.round(Math.abs(num) * 0.25) + 3));
      const offset = Math.floor(Math.random() * (spread * 2 + 1)) - spread;
      const cand = num + (offset === 0 ? 3 : offset);
      if (cand >= 0 || num < 0) {
        set.add(String(cand));
      }
    } else {
      set.add(`${tries + 2}`);
    }
  }

  return Array.from(set).sort(() => Math.random() - 0.5);
}

/**
 * Ghana Education Service (GES) / NaCCA Syllabus-aligned Math Generator
 * Covers Basic 1 through SHS 3 with authentic class-level strands.
 */
export function generateSyllabusMathQuestion(schoolClass = 'JHS 1', wave = 1) {
  const cls = String(schoolClass || 'JHS 1').toUpperCase();
  const early = isEarlyGrade(schoolClass);
  const showVisual = early && Math.random() < 0.65;
  const item = COUNT_ITEMS[Math.floor(Math.random() * COUNT_ITEMS.length)];

  let prompt = '';
  let answer = 0;
  let strand = 'Number';
  let visual = '';
  let customDistractors = [];

  if (cls === 'BASIC 1') {
    const mode = Math.floor(Math.random() * 4);
    if (mode === 0) {
      strand = 'Addition';
      const max = showVisual ? 7 : 10;
      const a = Math.floor(Math.random() * max) + 1;
      const b = Math.floor(Math.random() * max) + 1;
      answer = a + b;
      prompt = `${a} + ${b}`;
      if (showVisual) visual = `count:${item}:${a}:+:${b}`;
    } else if (mode === 1) {
      strand = 'Subtraction';
      const a = Math.floor(Math.random() * (showVisual ? 6 : 12)) + 5;
      const b = Math.floor(Math.random() * (a - 1)) + 1;
      answer = a - b;
      prompt = `${a} − ${b}`;
      if (showVisual) visual = `count:${item}:${a}:-:${b}`;
    } else if (mode === 2) {
      strand = 'Place Value';
      const tens = Math.floor(Math.random() * 4) + 1;
      const ones = Math.floor(Math.random() * 9) + 1;
      answer = tens * 10 + ones;
      prompt = `${tens} ten${tens > 1 ? 's' : ''} + ${ones} ones`;
      customDistractors = [tens + ones, ones * 10 + tens, answer + 10];
    } else {
      strand = 'Ghana Cedis';
      const a = Math.floor(Math.random() * 6) + 2;
      const b = Math.floor(Math.random() * 6) + 1;
      answer = `GH₵${a + b}`;
      prompt = `GH₵${a} + GH₵${b}`;
      customDistractors = [`GH₵${a + b + 1}`, `GH₵${a + b - 1}`, `GH₵${a + b + 2}`];
    }
  } else if (cls === 'BASIC 2') {
    const mode = Math.floor(Math.random() * 4);
    if (mode === 0) {
      strand = 'Addition';
      const a = showVisual ? Math.floor(Math.random() * 8) + 2 : Math.floor(Math.random() * 25) + 6;
      const b = showVisual ? Math.floor(Math.random() * 8) + 2 : Math.floor(Math.random() * 20) + 4;
      answer = a + b;
      prompt = `${a} + ${b}`;
      if (showVisual) visual = `count:${item}:${a}:+:${b}`;
    } else if (mode === 1) {
      strand = 'Subtraction';
      const a = showVisual ? Math.floor(Math.random() * 5) + 7 : Math.floor(Math.random() * 30) + 15;
      const b = Math.floor(Math.random() * (a - 3)) + 2;
      answer = a - b;
      prompt = `${a} − ${b}`;
      if (showVisual) visual = `count:${item}:${a}:-:${b}`;
    } else if (mode === 2) {
      strand = 'Multiplication';
      const mult = [2, 5, 10][Math.floor(Math.random() * 3)];
      const a = showVisual && mult <= 5 ? Math.floor(Math.random() * 4) + 2 : Math.floor(Math.random() * 8) + 2;
      answer = a * mult;
      prompt = `${a} × ${mult}`;
      if (showVisual && mult <= 5 && a <= 4) visual = `count:${item}:${a}:×:${mult}`;
    } else {
      strand = 'Halves';
      const half = Math.floor(Math.random() * 9) + 2;
      answer = half;
      prompt = `Half of ${half * 2}`;
    }
  } else if (cls === 'BASIC 3') {
    const mode = Math.floor(Math.random() * 4);
    if (mode === 0) {
      strand = 'Multiplication';
      const a = Math.floor(Math.random() * 8) + 2;
      const b = Math.floor(Math.random() * 8) + 2;
      answer = a * b;
      prompt = `${a} × ${b}`;
      if (showVisual && a <= 5 && b <= 5) visual = `count:${item}:${a}:×:${b}`;
    } else if (mode === 1) {
      strand = 'Division';
      const b = Math.floor(Math.random() * 7) + 2;
      answer = Math.floor(Math.random() * 8) + 2;
      prompt = `${b * answer} ÷ ${b}`;
    } else if (mode === 2) {
      strand = 'Fractions';
      const denom = Math.random() > 0.5 ? 2 : 4;
      const q = Math.floor(Math.random() * 6) + 2;
      answer = q;
      prompt = `1/${denom} of ${q * denom}`;
    } else {
      strand = 'Addition/Sub';
      const a = Math.floor(Math.random() * 55) + 20;
      const b = Math.floor(Math.random() * 35) + 10;
      if (Math.random() > 0.5) {
        answer = a + b;
        prompt = `${a} + ${b}`;
      } else {
        answer = a - b;
        prompt = `${a} − ${b}`;
      }
    }
  } else if (cls === 'BASIC 4') {
    const mode = Math.floor(Math.random() * 4);
    if (mode === 0) {
      strand = 'Tables';
      const a = Math.floor(Math.random() * 10) + 3;
      const b = Math.floor(Math.random() * 10) + 3;
      answer = a * b;
      prompt = `${a} × ${b}`;
    } else if (mode === 1) {
      strand = 'Division';
      const b = Math.floor(Math.random() * 9) + 3;
      answer = Math.floor(Math.random() * 10) + 3;
      prompt = `${b * answer} ÷ ${b}`;
    } else if (mode === 2) {
      strand = 'Perimeter';
      const l = Math.floor(Math.random() * 8) + 4;
      const w = Math.floor(Math.random() * 5) + 2;
      answer = `${2 * (l + w)} cm`;
      prompt = `Perimeter: ${l}cm × ${w}cm`;
      customDistractors = [`${l + w} cm`, `${l * w} cm`, `${2 * (l + w) + 4} cm`];
    } else {
      strand = 'Fractions';
      const d = [5, 6, 8, 10][Math.floor(Math.random() * 4)];
      const a = Math.floor(Math.random() * (d - 2)) + 1;
      const b = Math.floor(Math.random() * (d - a)) + 1;
      answer = `${a + b}/${d}`;
      prompt = `${a}/${d} + ${b}/${d}`;
      customDistractors = [`${a + b}/${d * 2}`, `${a + b + 1}/${d}`, `${Math.max(1, a + b - 1)}/${d}`];
    }
  } else if (cls === 'BASIC 5' || cls === 'BASIC 6') {
    const mode = Math.floor(Math.random() * 5);
    if (mode === 0) {
      strand = 'Percentages';
      const pct = [10, 20, 25, 50][Math.floor(Math.random() * 4)];
      const whole = [40, 60, 80, 100, 120, 200][Math.floor(Math.random() * 6)];
      answer = (pct * whole) / 100;
      prompt = `${pct}% of ${whole}`;
    } else if (mode === 1) {
      strand = 'HCF / LCM';
      const pairs = [
        { p: 'HCF of 12 and 18', a: 6 },
        { p: 'HCF of 16 and 24', a: 8 },
        { p: 'HCF of 15 and 25', a: 5 },
        { p: 'LCM of 4 and 6', a: 12 },
        { p: 'LCM of 3 and 8', a: 24 },
        { p: 'LCM of 5 and 6', a: 30 },
      ];
      const pick = pairs[Math.floor(Math.random() * pairs.length)];
      prompt = pick.p;
      answer = pick.a;
    } else if (mode === 2) {
      strand = 'Area';
      const l = Math.floor(Math.random() * 9) + 4;
      const w = Math.floor(Math.random() * 7) + 3;
      answer = `${l * w} cm²`;
      prompt = `Area: ${l}cm × ${w}cm`;
      customDistractors = [`${2 * (l + w)} cm²`, `${l * w + l} cm²`, `${l * w - w} cm²`];
    } else if (mode === 3) {
      strand = 'Mean / Average';
      const mid = Math.floor(Math.random() * 9) + 4;
      const step = Math.floor(Math.random() * 3) + 2;
      answer = mid;
      prompt = `Mean of ${mid - step}, ${mid}, ${mid + step}`;
    } else {
      strand = 'Decimals';
      const dec = [0.2, 0.25, 0.4, 0.5, 0.75, 0.8][Math.floor(Math.random() * 6)];
      answer = `${Math.round(dec * 100)}%`;
      prompt = `${dec} as a %`;
      customDistractors = [`${Math.round(dec * 10)}%`, `${Math.round(dec * 100) + 5}%`, `${Math.round(dec * 100) - 10}%`];
    }
  } else if (cls.startsWith('SHS')) {
    const mode = Math.floor(Math.random() * 6);
    if (mode === 0) {
      strand = 'Indices';
      const bases = [
        { p: '2⁵', a: 32 },
        { p: '3⁴', a: 81 },
        { p: '4³', a: 64 },
        { p: '5³', a: 125 },
        { p: '2⁶', a: 64 },
        { p: '2³ × 2²', a: 32 },
        { p: '3⁵ ÷ 3²', a: 27 },
      ];
      const pick = bases[Math.floor(Math.random() * bases.length)];
      prompt = pick.p;
      answer = pick.a;
    } else if (mode === 1) {
      strand = 'Logarithms';
      const logs = [
        { p: 'log₁₀(100)', a: 2 },
        { p: 'log₁₀(1000)', a: 3 },
        { p: 'log₂(8)', a: 3 },
        { p: 'log₂(16)', a: 4 },
        { p: 'log₂(32)', a: 5 },
        { p: 'log₃(9)', a: 2 },
        { p: 'log₃(27)', a: 3 },
      ];
      const pick = logs[Math.floor(Math.random() * logs.length)];
      prompt = pick.p;
      answer = pick.a;
    } else if (mode === 2) {
      strand = 'Functions';
      const m = Math.floor(Math.random() * 4) + 2;
      const c = Math.floor(Math.random() * 7) + 1;
      const x = Math.floor(Math.random() * 6) + 2;
      answer = m * x - c;
      prompt = `f(x)=${m}x−${c}, f(${x})`;
    } else if (mode === 3) {
      strand = 'Quadratics';
      const r = Math.floor(Math.random() * 8) + 3;
      answer = r;
      prompt = `x² − ${r * r} = 0 (x > 0)`;
    } else if (mode === 4) {
      strand = 'Trigonometry';
      const trigs = [
        { p: 'sin 30°', a: '1/2', d: ['√3/2', '1', '0'] },
        { p: 'cos 60°', a: '1/2', d: ['√3/2', '1', '√2/2'] },
        { p: 'tan 45°', a: '1', d: ['0', '1/2', '√3'] },
        { p: 'sin 90°', a: '1', d: ['0', '1/2', '-1'] },
        { p: 'cos 0°', a: '1', d: ['0', '1/2', '-1'] },
      ];
      const pick = trigs[Math.floor(Math.random() * trigs.length)];
      prompt = pick.p;
      answer = pick.a;
      customDistractors = pick.d;
    } else {
      strand = 'Linear Algebra';
      const x = Math.floor(Math.random() * 9) + 2;
      const m = Math.floor(Math.random() * 5) + 3;
      const c = Math.floor(Math.random() * 11) + 4;
      answer = x;
      prompt = `${m}x − ${c} = ${m * x - c}, x`;
    }
  } else {
    // JHS 1 – JHS 3 (BECE Common Core)
    const mode = Math.floor(Math.random() * 6);
    if (mode === 0) {
      strand = 'Linear Equations';
      const x = Math.floor(Math.random() * 9) + 2;
      const m = Math.floor(Math.random() * 4) + 2;
      const c = Math.floor(Math.random() * 10) + 2;
      answer = x;
      prompt = `${m}x + ${c} = ${m * x + c}, x`;
    } else if (mode === 1) {
      strand = 'BODMAS';
      const a = Math.floor(Math.random() * 8) + 2;
      const b = Math.floor(Math.random() * 6) + 2;
      const c = Math.floor(Math.random() * 6) + 2;
      answer = a + b * c;
      prompt = `${a} + ${b} × ${c}`;
      customDistractors = [(a + b) * c, a * b + c, answer + 2];
    } else if (mode === 2) {
      strand = 'Integers';
      const a = -(Math.floor(Math.random() * 9) + 3);
      const b = Math.floor(Math.random() * 14) + 5;
      answer = a + b;
      prompt = `(${a}) + ${b}`;
    } else if (mode === 3) {
      strand = 'Squares & Roots';
      if (Math.random() > 0.5) {
        const n = Math.floor(Math.random() * 10) + 4;
        answer = n * n;
        prompt = `${n}²`;
      } else {
        const n = Math.floor(Math.random() * 10) + 4;
        answer = n;
        prompt = `√${n * n}`;
      }
    } else if (mode === 4) {
      strand = 'Percentages';
      const pct = [10, 15, 20, 25, 30, 50][Math.floor(Math.random() * 6)];
      const whole = [40, 80, 100, 120, 200, 300][Math.floor(Math.random() * 6)];
      answer = (pct * whole) / 100;
      prompt = `${pct}% of GH₵${whole}`;
    } else {
      strand = 'Pythagoras / Angles';
      const facts = [
        { p: '3rd angle in △: 60°, 50°', a: '70°', d: ['80°', '60°', '90°'] },
        { p: '3rd angle in △: 90°, 35°', a: '55°', d: ['45°', '65°', '50°'] },
        { p: 'Hypotenuse of 3, 4, ?', a: '5', d: ['6', '7', '8'] },
        { p: 'Hypotenuse of 6, 8, ?', a: '10', d: ['12', '14', '9'] },
        { p: 'Sum of angles in △', a: '180°', d: ['90°', '360°', '270°'] },
      ];
      const pick = facts[Math.floor(Math.random() * facts.length)];
      prompt = pick.p;
      answer = pick.a;
      customDistractors = pick.d;
    }
  }

  // Slightly increase wave variety badge
  return {
    prompt,
    answer: String(answer),
    choices: buildChoices(answer, customDistractors),
    visual,
    strand,
    wave,
  };
}

function getBaseSpeedForClass(schoolClass) {
  const c = String(schoolClass || 'JHS 1').toUpperCase();
  // Percent of arena height per second (meteor travels from y=6 to y=82 -> 76 units)
  if (c === 'BASIC 1' || c === 'BASIC 2') return 4.6; // ~16.5s
  if (c === 'BASIC 3' || c === 'BASIC 4') return 5.5; // ~13.8s
  if (c === 'BASIC 5' || c === 'BASIC 6') return 6.4; // ~11.8s
  if (c.startsWith('SHS')) return 7.4; // ~10.2s
  return 6.9; // JHS ~11s
}

export default function MathMeteorDefense({
  profile,
  onChangeClass,
  onChangeSpeed,
  onProfileUpdate,
  onCompleteRound,
  ClassSelectorBar,
}) {
  const selectedClass = LEARNER_CLASSES.includes(profile.schoolClass)
    ? profile.schoolClass
    : 'JHS 1';
  const firstName = (profile.name || 'Hero').trim().split(/\s+/)[0];
  const avatar = getAvatarById(profile.avatarId);
  const avatarRef = useRef(avatar);
  avatarRef.current = avatar;
  const gameSpeed = profile.gameSpeed || 'normal';
  const speedRef = useRef(gameSpeed);
  speedRef.current = gameSpeed;

  const [phase, setPhase] = useState('ready'); // 'ready' | 'playing' | 'paused' | 'gameover'
  const [loadingAi, setLoadingAi] = useState(false);

  // Core game stats
  const [shields, setShields] = useState(3);
  const [score, setScore] = useState(0);
  const [destroyed, setDestroyed] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [wave, setWave] = useState(1);

  // Power-ups
  const [freezeCharges, setFreezeCharges] = useState(2);
  const [frozenUntil, setFrozenUntil] = useState(0);
  const [novaCharge, setNovaCharge] = useState(0); // 0 to 100 (25 per hit)

  // Active meteor & FX
  const [meteor, setMeteor] = useState(null);
  const [floatingText, setFloatingText] = useState(null); // { id, text, color, x, y }
  const [arenaShake, setArenaShake] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState(null); // { type: 'miss'|'hit'|'wave', text }

  const canvasRef = useRef(null);
  const vfxRef = useRef({
    stars: createParallaxStars(),
    particles: [],
    rings: [],
    beams: [],
    shieldFlash: 0,
    turretAngle: -Math.PI / 2,
  });
  const meteorPosRef = useRef(null);

  const aiQueueRef = useRef([]);
  const refillingAiRef = useRef(false);
  const meteorCountRef = useRef(0);
  const recordedRef = useRef(false);
  const rafRef = useRef(null);
  const lastFrameRef = useRef(0);
  const shieldsRef = useRef(3);
  const scoreRef = useRef(0);
  const destroyedRef = useRef(0);
  const answeredRef = useRef(0);
  const waveRef = useRef(1);
  const frozenUntilRef = useRef(0);

  shieldsRef.current = shields;
  scoreRef.current = score;
  destroyedRef.current = destroyed;
  answeredRef.current = answered;
  waveRef.current = wave;
  frozenUntilRef.current = frozenUntil;
  meteorPosRef.current = meteor;

  // Spawn Canvas VFX: plasma beam, shatter particles, shockwave rings, shield impact
  const emitLaserVfx = useCallback((txPct, tyPct, color = '#38bdf8', width = 6) => {
    vfxRef.current.beams.push({
      tx: txPct / 100,
      ty: tyPct / 100,
      color,
      width,
      life: 1,
    });
  }, []);

  const emitExplosionVfx = useCallback((xPct, yPct, isBoss = false) => {
    const count = isBoss ? 42 : 26;
    const colors = isBoss
      ? ['#fef08a', '#facc15', '#c084fc', '#f97316', '#ffffff']
      : ['#fef08a', '#fb923c', '#f97316', '#ef4444', '#38bdf8'];
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = (isBoss ? 140 : 95) + Math.random() * (isBoss ? 165 : 115);
      vfxRef.current.particles.push({
        x: xPct / 100,
        y: yPct / 100,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        r: (isBoss ? 3.5 : 2.5) + Math.random() * 3.2,
        color: colors[i % colors.length],
        life: 1,
        decay: 1.35 + Math.random() * 0.8,
        gravity: 95,
      });
    }
    vfxRef.current.rings.push({
      x: xPct / 100,
      y: yPct / 100,
      r: 8,
      maxR: isBoss ? 92 : 62,
      color: isBoss ? '#facc15' : '#fb923c',
      life: 1,
    });
  }, []);

  const emitShieldHitVfx = useCallback(() => {
    vfxRef.current.shieldFlash = 1;
    vfxRef.current.rings.push({
      x: 0.5,
      y: 0.9,
      r: 22,
      maxR: 130,
      color: '#ef4444',
      life: 1,
    });
  }, []);

  const pullNextQuestion = useCallback(
    (nextWave) => {
      // Continuously refill fresh AI math equations in the background
      if (aiQueueRef.current.length <= 4 && !refillingAiRef.current) {
        refillingAiRef.current = true;
        generateAiMathQuestions(selectedClass, 10)
          .then((res) => {
            if (res?.questions?.length) {
              aiQueueRef.current.push(...res.questions);
            }
          })
          .finally(() => {
            refillingAiRef.current = false;
          });
      }

      if (aiQueueRef.current.length > 0) {
        const q = aiQueueRef.current.shift();
        return { ...q, strand: q.strand || `${selectedClass} MR. RAY Math` };
      }
      return generateSyllabusMathQuestion(selectedClass, nextWave);
    },
    [selectedClass]
  );

  const spawnMeteor = useCallback(
    (nextWave) => {
      meteorCountRef.current += 1;
      const isBoss = meteorCountRef.current % 5 === 0;
      const q = pullNextQuestion(nextWave);
      const x = 18 + Math.floor(Math.random() * 64); // 18% to 82%
      return {
        id: meteorCountRef.current,
        x,
        y: 8,
        isBoss,
        hp: isBoss ? 2 : 1,
        maxHp: isBoss ? 2 : 1,
        question: q,
      };
    },
    [pullNextQuestion]
  );

  const showFloat = useCallback((text, color, x = 50, y = 45) => {
    setFloatingText({ id: Date.now() + Math.random(), text, color, x, y });
  }, []);

  const triggerShake = useCallback(() => {
    setArenaShake(true);
    setTimeout(() => setArenaShake(false), 380);
  }, []);

  const endGame = useCallback(() => {
    setPhase('gameover');
    if (!recordedRef.current) {
      recordedRef.current = true;
      playTone('grandWin');
      if (scoreRef.current > 0) {
        onCompleteRound({
          xpEarned: scoreRef.current,
          correct: destroyedRef.current,
          answered: Math.max(answeredRef.current, destroyedRef.current),
          gameKey: 'math',
        });
      }
    }
  }, [onCompleteRound]);

  const startGame = async () => {
    setLoadingAi(true);
    const aiRes = await generateAiMathQuestions(selectedClass, 12);
    aiQueueRef.current = aiRes?.questions?.length ? [...aiRes.questions] : [];
    meteorCountRef.current = 0;
    recordedRef.current = false;

    setShields(3);
    setScore(0);
    setDestroyed(0);
    setAnswered(0);
    setStreak(0);
    setBestStreak(0);
    setWave(1);
    setFreezeCharges(2 + (avatar.extraMeteorFreeze || 0));
    setFrozenUntil(0);
    setNovaCharge(0);
    vfxRef.current.particles = [];
    vfxRef.current.rings = [];
    vfxRef.current.beams = [];
    vfxRef.current.shieldFlash = 0;
    setFloatingText(null);
    setFeedbackBanner(null);

    const first = spawnMeteor(1);
    setMeteor(first);
    setLoadingAi(false);
    setPhase('playing');
    playTone('powerup');
  };

  // Main 60fps animation loop for meteor descent
  useEffect(() => {
    if (phase !== 'playing') return;

    lastFrameRef.current = performance.now();
    const baseSpeed = getBaseSpeedForClass(selectedClass);

    const tick = (now) => {
      const dt = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      const isFrozen = now < frozenUntilRef.current;
      const waveMultiplier = 1 + (waveRef.current - 1) * 0.12;
      const speedMult = getSpeedMultiplier(speedRef.current);
      const speed = baseSpeed * speedMult * waveMultiplier * (isFrozen ? 0.25 : 1);

      setMeteor((prev) => {
        if (!prev) return prev;
        const bossSlowdown = prev.isBoss ? 0.72 : 1;
        const nextY = prev.y + speed * bossSlowdown * dt;

        // Impact on base shield dome!
        if (nextY >= 82) {
          playTone('shieldHit');
          emitShieldHitVfx();
          triggerShake();
          const nextShields = shieldsRef.current - 1;
          setShields(nextShields);
          setStreak(0);
          setAnswered((n) => n + 1);
          setFeedbackBanner({
            type: 'miss',
            text: `Meteor hit! ${prev.question.prompt} = ${prev.question.answer}`,
          });
          showFloat('SHIELD HIT!', '#f87171', prev.x, 76);

          if (nextShields <= 0) {
            setTimeout(() => endGame(), 120);
            return null;
          }
          return spawnMeteor(waveRef.current);
        }

        return { ...prev, y: nextY };
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, selectedClass, spawnMeteor, triggerShake, showFloat, endGame, emitShieldHitVfx]);

  // Dedicated 60fps Space VFX Canvas Renderer (Parallax stars, nebula, meteor fire trail, swivel turret, lasers & shatter explosions)
  useEffect(() => {
    if (phase !== 'playing' && phase !== 'paused') return undefined;
    let frameId = null;
    let prevTime = performance.now();

    const renderVfx = (now) => {
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.max(1, Math.floor(rect.width * dpr));
        const targetH = Math.max(1, Math.floor(rect.height * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          const w = rect.width;
          const h = rect.height;
          const vfx = vfxRef.current;
          const isFrozen = now < frozenUntilRef.current;
          const activeMeteor = meteorPosRef.current;

          // 1. Deep Space / Frozen Sky Gradient
          const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
          if (isFrozen) {
            bgGrad.addColorStop(0, '#082f49');
            bgGrad.addColorStop(0.55, '#0369a1');
            bgGrad.addColorStop(1, '#0f172a');
          } else {
            bgGrad.addColorStop(0, '#020617');
            bgGrad.addColorStop(0.55, '#0f172a');
            bgGrad.addColorStop(1, '#1e1b4b');
          }
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, h);

          // 2. Soft Glowing Space Nebula Clouds
          const neb1 = ctx.createRadialGradient(w * 0.22, h * 0.28, 8, w * 0.22, h * 0.28, w * 0.35);
          neb1.addColorStop(0, isFrozen ? 'rgba(56,189,248,0.22)' : 'rgba(99,102,241,0.22)');
          neb1.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = neb1;
          ctx.fillRect(0, 0, w, h);

          const neb2 = ctx.createRadialGradient(w * 0.78, h * 0.42, 8, w * 0.78, h * 0.42, w * 0.32);
          neb2.addColorStop(0, isFrozen ? 'rgba(125,211,252,0.18)' : 'rgba(236,72,153,0.14)');
          neb2.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = neb2;
          ctx.fillRect(0, 0, w, h);

          // 3. Parallax Drifting Stars
          const starSpeedFactor = phase === 'paused' ? 0 : isFrozen ? 0.25 : 1;
          for (const s of vfx.stars) {
            s.y = (s.y + s.speed * starSpeedFactor * dt) % 1;
            const twinkle = 0.65 + 0.35 * Math.sin(now * 0.004 + s.twinklePhase);
            ctx.fillStyle = isFrozen
              ? `rgba(186, 230, 253, ${s.alpha * twinkle})`
              : `rgba(255, 255, 255, ${s.alpha * twinkle})`;
            ctx.beginPath();
            ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
            ctx.fill();
          }

          // 4. Emit Fiery Meteor Trail Particles from Active Meteor
          if (phase === 'playing' && activeMeteor) {
            const mx = activeMeteor.x / 100;
            const my = activeMeteor.y / 100;
            const trailCount = activeMeteor.isBoss ? 3 : 2;
            for (let i = 0; i < trailCount; i += 1) {
              const colors = isFrozen
                ? ['#7dd3fc', '#bae6fd', '#ffffff']
                : activeMeteor.isBoss
                  ? ['#facc15', '#c084fc', '#f97316']
                  : ['#fef08a', '#fb923c', '#ef4444'];
              vfx.particles.push({
                x: mx + (Math.random() - 0.5) * 0.06,
                y: my - 0.04,
                vx: (Math.random() - 0.5) * 28,
                vy: -45 - Math.random() * 55,
                r: 2 + Math.random() * 3.5,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 0.9,
                decay: 2.1 + Math.random() * 0.9,
                gravity: -15,
              });
            }
          }

          // 5. Update & Draw Shockwave Rings
          for (let i = vfx.rings.length - 1; i >= 0; i -= 1) {
            const ring = vfx.rings[i];
            ring.life -= dt * 2.4;
            ring.r += (ring.maxR - ring.r) * Math.min(1, dt * 9);
            if (ring.life <= 0) {
              vfx.rings.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.globalAlpha = Math.max(0, ring.life);
            ctx.strokeStyle = ring.color;
            ctx.lineWidth = 3 * ring.life + 1;
            ctx.beginPath();
            ctx.arc(ring.x * w, ring.y * h, ring.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // 6. Update & Draw Particles (Fire Trail + Shatter Explosions)
          for (let i = vfx.particles.length - 1; i >= 0; i -= 1) {
            const p = vfx.particles[i];
            if (phase === 'playing') {
              p.x += (p.vx * dt) / w;
              p.y += (p.vy * dt) / h;
              p.vy += p.gravity * dt;
              p.life -= p.decay * dt;
            }
            if (p.life <= 0) {
              vfx.particles.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, Math.max(0.8, p.r * p.life), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // 7. Update & Draw Glowing Plasma Laser Beams (firing from Hero Avatar Blaster)
          const turretX = w * 0.5;
          const turretY = h * 0.85;
          for (let i = vfx.beams.length - 1; i >= 0; i -= 1) {
            const b = vfx.beams[i];
            b.life -= dt * 4.2;
            if (b.life <= 0) {
              vfx.beams.splice(i, 1);
              continue;
            }
            const bx = b.tx * w;
            const by = b.ty * h;
            ctx.save();
            ctx.globalAlpha = Math.max(0, b.life);
            ctx.lineCap = 'round';
            // Outer plasma glow
            ctx.strokeStyle = b.color;
            ctx.lineWidth = b.width * 2.1 * b.life;
            ctx.shadowColor = b.color;
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.moveTo(turretX, turretY);
            ctx.lineTo(bx, by);
            ctx.stroke();
            // Bright white core
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(1.5, b.width * 0.55 * b.life);
            ctx.beginPath();
            ctx.moveTo(turretX, turretY);
            ctx.lineTo(bx, by);
            ctx.stroke();
            ctx.restore();
          }

          // 8. Energy Shield Dome & Rotating Star Base Turret
          const domeRadius = Math.min(w * 0.42, 170);
          if (vfx.shieldFlash > 0) vfx.shieldFlash = Math.max(0, vfx.shieldFlash - dt * 2.5);
          const lowShield = shieldsRef.current <= 1;
          const domeStroke =
            vfx.shieldFlash > 0.1
              ? `rgba(239, 68, 68, ${0.55 + vfx.shieldFlash * 0.45})`
              : lowShield
                ? 'rgba(248, 113, 113, 0.85)'
                : isFrozen
                  ? 'rgba(125, 211, 252, 0.9)'
                  : 'rgba(56, 189, 248, 0.85)';

          ctx.save();
          const domeGrad = ctx.createRadialGradient(turretX, h + 10, 12, turretX, h + 10, domeRadius);
          domeGrad.addColorStop(
            0,
            vfx.shieldFlash > 0.1 ? 'rgba(239,68,68,0.35)' : 'rgba(56,189,248,0.22)'
          );
          domeGrad.addColorStop(1, 'rgba(15,23,42,0.02)');
          ctx.fillStyle = domeGrad;
          ctx.beginPath();
          ctx.arc(turretX, h + 16, domeRadius, Math.PI, 0);
          ctx.fill();

          ctx.strokeStyle = domeStroke;
          ctx.lineWidth = 3;
          ctx.shadowColor = domeStroke;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(turretX, h + 16, domeRadius, Math.PI * 1.04, -Math.PI * 0.04);
          ctx.stroke();
          ctx.restore();

          // Aim turret smoothly toward active meteor
          if (activeMeteor) {
            const desiredAngle = Math.atan2(activeMeteor.y / 100 * h - turretY, activeMeteor.x / 100 * w - turretX);
            vfx.turretAngle += (desiredAngle - vfx.turretAngle) * Math.min(1, dt * 10);
          }

          // Draw Player's Equipped Hero Avatar as the Shooting Blaster!
          const activeAv = avatarRef.current;
          ctx.save();
          ctx.translate(turretX, turretY);
          // Rotating energy blaster nozzle aimed at the meteor
          ctx.save();
          ctx.rotate(vfx.turretAngle + Math.PI / 2);
          ctx.fillStyle = '#38bdf8';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(-6, -18);
          ctx.lineTo(0, -32);
          ctx.lineTo(6, -18);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Glowing Hero Pod behind the avatar
          ctx.fillStyle = activeAv.bg || '#dbeafe';
          ctx.strokeStyle = activeAv.border || '#38bdf8';
          ctx.lineWidth = 3;
          ctx.shadowColor = activeAv.border || '#38bdf8';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(0, 0, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Player's Equipped Avatar Emoji centered inside the blaster
          ctx.shadowBlur = 0;
          ctx.font = '24px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(activeAv.emoji || '🚀', 0, 1);
          ctx.restore();

          ctx.restore();
        }
      }
      frameId = requestAnimationFrame(renderVfx);
    };

    frameId = requestAnimationFrame(renderVfx);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [phase]);

  const handleAnswer = useCallback(
    (choice) => {
      if (phase !== 'playing' || !meteor) return;
      const isRight = String(choice) === String(meteor.question.answer);
      setAnswered((n) => n + 1);

      if (isRight) {
        const nextStreak = streak + 1;
        const multiplier = nextStreak >= 6 ? 3 : nextStreak >= 3 ? 2 : 1;
        const baseXp = meteor.isBoss ? 25 : 15;
        const gain = baseXp * multiplier;

        // Fire plasma laser bolt at meteor on Canvas
        emitLaserVfx(
          meteor.x,
          meteor.y,
          multiplier >= 2 ? '#facc15' : '#38bdf8',
          multiplier >= 2 ? 7 : 5
        );

        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        setScore((s) => s + gain);
        setNovaCharge((c) => Math.min(100, c + 25));

        if (meteor.hp > 1) {
          // Boss meteor damaged — stays alive with a fresh question!
          playTone('laser');
          emitExplosionVfx(meteor.x, meteor.y, false);
          showFloat(`BOSS HIT! +${gain} XP`, '#fde047', meteor.x, Math.max(18, meteor.y - 6));
          setFeedbackBanner({ type: 'hit', text: 'Boss shield cracked! One more hit to destroy it!' });
          const nextQ = pullNextQuestion(wave);
          setMeteor((prev) =>
            prev
              ? {
                  ...prev,
                  hp: prev.hp - 1,
                  y: Math.max(12, prev.y - 16),
                  question: nextQ,
                }
              : prev
          );
          return;
        }

        // Destroy meteor with 28+ particle shatter explosion!
        playTone(meteor.isBoss ? 'waveClear' : nextStreak >= 3 ? 'streak' : 'explode');
        triggerCorrectBurst(nextStreak);
        emitExplosionVfx(meteor.x, meteor.y, meteor.isBoss);

        const nextDestroyed = destroyed + 1;
        setDestroyed(nextDestroyed);

        const nextWave = Math.floor(nextDestroyed / 5) + 1;
        if (nextWave > wave) {
          setWave(nextWave);
          setFreezeCharges((f) => Math.min(3, f + 1));
          setFeedbackBanner({
            type: 'wave',
            text: `Wave ${nextWave} Unlocked, ${firstName}! +1 Freeze Charge`,
          });
          showFloat(`WAVE ${nextWave}, ${firstName.toUpperCase()}!`, '#a78bfa', 50, 32);
        } else {
          setFeedbackBanner(null);
          showFloat(
            multiplier > 1 ? `+${gain} XP (${multiplier}x)` : `+${gain} XP`,
            '#4ade80',
            meteor.x,
            Math.max(16, meteor.y - 4)
          );
        }

        setMeteor(spawnMeteor(nextWave));
      } else {
        // Wrong shot -> shield ripple & costs 1 shield
        playTone('shieldHit');
        emitShieldHitVfx();
        triggerShake();
        const nextShields = shields - 1;
        setShields(nextShields);
        setStreak(0);
        setFeedbackBanner({
          type: 'miss',
          text: `Missed! Correct answer: ${meteor.question.prompt} = ${meteor.question.answer}`,
        });
        showFloat('WRONG SHOT!', '#f87171', meteor.x, Math.max(20, meteor.y));

        if (nextShields <= 0) {
          setMeteor(null);
          endGame();
        } else {
          setMeteor(spawnMeteor(wave));
        }
      }
    },
    [
      phase,
      meteor,
      streak,
      destroyed,
      wave,
      shields,
      pullNextQuestion,
      spawnMeteor,
      showFloat,
      triggerShake,
      endGame,
      emitLaserVfx,
      emitExplosionVfx,
      emitShieldHitVfx,
    ]
  );

  // Keyboard shortcuts (1-4) for desktop players
  useEffect(() => {
    if (phase !== 'playing' || !meteor) return;
    const onKeyDown = (e) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (meteor.question.choices[idx] !== undefined) {
          handleAnswer(meteor.question.choices[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, meteor, handleAnswer]);

  const playerCoins = Number(profile.coins) || 0;

  const handleFreeze = () => {
    if (phase !== 'playing') return;
    if (freezeCharges > 0) {
      setFreezeCharges((f) => f - 1);
      setFrozenUntil(performance.now() + 6000);
      playTone('powerup');
      showFloat('TIME FROZEN!', '#38bdf8', 50, 38);
      return;
    }

    // Out of free charges -> buy Freeze with coins!
    const res = spendCoins(FREEZE_COIN_COST);
    if (!res.ok) {
      playTone('wrong');
      setFeedbackBanner({ type: 'miss', text: `${res.reason} to buy Freeze (${FREEZE_COIN_COST} coins).` });
      return;
    }
    if (onProfileUpdate) onProfileUpdate(res.profile);
    setFrozenUntil(performance.now() + 6000);
    playTone('powerup');
    showFloat(`FREEZE BOUGHT! -${FREEZE_COIN_COST}🪙`, '#38bdf8', 50, 38);
  };

  const handleNovaBlast = () => {
    if (phase !== 'playing' || !meteor) return;

    let boughtWithCoins = false;
    if (novaCharge >= 100) {
      setNovaCharge(0);
    } else {
      // Not fully charged -> buy instant Nova Blast with coins!
      const res = spendCoins(NOVA_COIN_COST);
      if (!res.ok) {
        playTone('wrong');
        setFeedbackBanner({ type: 'miss', text: `${res.reason} to buy Nova Blast (${NOVA_COIN_COST} coins).` });
        return;
      }
      if (onProfileUpdate) onProfileUpdate(res.profile);
      boughtWithCoins = true;
    }

    playTone('superAttack');
    triggerCorrectBurst(4);
    emitLaserVfx(meteor.x, meteor.y, '#facc15', 11);
    emitExplosionVfx(meteor.x, meteor.y, true);

    const bonus = 40;
    const nextDestroyed = destroyed + 1;
    const nextWave = Math.floor(nextDestroyed / 5) + 1;
    setScore((s) => s + bonus);
    setDestroyed(nextDestroyed);
    setAnswered((n) => n + 1);
    if (nextWave > wave) setWave(nextWave);
    showFloat(
      boughtWithCoins ? `NOVA BOUGHT! +${bonus} XP` : `NOVA BLAST! +${bonus} XP`,
      '#fde047',
      meteor.x,
      Math.max(18, meteor.y)
    );
    setFeedbackBanner({
      type: 'hit',
      text: `Nova Blast! ${meteor.question.prompt} = ${meteor.question.answer}`,
    });
    setMeteor(spawnMeteor(nextWave));
  };

  const isFrozenNow = phase === 'playing' && performance.now() < frozenUntil;
  const multiplier = streak >= 6 ? 3 : streak >= 3 ? 2 : 1;

  // 1. READY BRIEFING SCREEN
  if (phase === 'ready') {
    return (
      <GameLaunchScreen
        title="Math Meteor Defense"
        tagline="Blast falling equations before they hit your Star Base!"
        themeGradient="linear-gradient(145deg, #020617 0%, #1e1b4b 52%, #0c4a6e 100%)"
        accentColor="#38bdf8"
        buttonGradient="linear-gradient(90deg, #0284c7, #2563eb)"
        avatarId={profile.avatarId}
        playerName={firstName}
        schoolClass={selectedClass}
        onChangeClass={onChangeClass}
        gameSpeed={gameSpeed}
        onChangeSpeed={onChangeSpeed}
        subjectKey="math"
        bestScore={profile.highScores?.math || 0}
        loading={loadingAi}
        loadingLabel={`Loading ${selectedClass}...`}
        ctaLabel="LAUNCH DEFENSE"
        onStart={startGame}
        highlights={[
          { icon: Shield, label: '3 Shields' },
          { icon: Snowflake, label: 'Freeze Time' },
          { icon: Zap, label: 'Nova Blast' },
        ]}
        heroVisual={
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                padding: '0.35rem 0.7rem',
                borderRadius: '12px',
                background: 'rgba(15,23,42,0.7)',
                border: '1.5px solid #38bdf8',
                fontWeight: 900,
                fontSize: '0.9rem',
                color: '#7dd3fc',
                transform: 'rotate(-8deg)',
              }}
            >
              7 × 8
            </span>
            <div
              className="animate-float"
              style={{
                width: '74px',
                height: '74px',
                borderRadius: '20px',
                background: 'linear-gradient(135deg, rgba(56,189,248,0.28), rgba(37,99,235,0.45))',
                border: '2px solid #7dd3fc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 28px rgba(56, 189, 248, 0.45)',
              }}
            >
              <Rocket size={38} color="#ffffff" />
            </div>
            <span
              style={{
                padding: '0.35rem 0.7rem',
                borderRadius: '12px',
                background: 'rgba(88,28,135,0.75)',
                border: '1.5px solid #facc15',
                fontWeight: 900,
                fontSize: '0.9rem',
                color: '#fef08a',
                transform: 'rotate(8deg)',
              }}
            >
              2x = 12
            </span>
          </div>
        }
      />
    );
  }

  // 2. GAME OVER SUMMARY SCREEN
  if (phase === 'gameover') {
    return (
      <div style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center', padding: '0.25rem 0 1rem' }}>
        <ClassSelectorBar
          value={selectedClass}
          onChange={onChangeClass}
          disabled={loadingAi}
          accent="#15803d"
          bg="#f0fdf4"
          border="#86efac"
        />
        <GrandRewardCard
          learnerName={profile.name || 'Commander'}
          groupName={profile.groupName || 'your team'}
          correct={destroyed}
          total={Math.max(answered, 1)}
          bestStreak={bestStreak}
          earnedXp={score}
          bonusLabel={`Wave ${wave} · ${selectedClass} GES Math`}
          headline={destroyed >= 12 ? 'GALACTIC MATH HERO!' : destroyed >= 6 ? 'STAR BASE DEFENDED!' : 'MISSION COMPLETE!'}
          subtitle={`You shattered ${destroyed} meteors across Wave ${wave} for ${profile.groupName}!`}
        >
          <button
            type="button"
            className="btn btn-primary"
            disabled={loadingAi}
            onClick={startGame}
            style={{ padding: '0.9rem 1.85rem', borderRadius: '12px', fontSize: '1rem', fontWeight: 700 }}
          >
            <RotateCcw size={16} /> {loadingAi ? 'Reloading...' : 'Defend Again'}
          </button>
        </GrandRewardCard>
      </div>
    );
  }

  // 3. LIVE ARCADE ARENA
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
            <Shield
              key={i}
              size={18}
              color={i < shields ? '#ef4444' : '#cbd5e1'}
              fill={i < shields ? '#ef4444' : 'none'}
            />
          ))}
          <span style={{ marginLeft: '6px', color: '#15803d', background: '#f0fdf4', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.76rem' }}>
            <GraduationCap size={13} style={{ verticalAlign: '-2px' }} /> {selectedClass}
          </span>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ background: '#ede9fe', color: '#6d28d9', padding: '0.22rem 0.6rem', borderRadius: '999px', fontSize: '0.78rem' }}>
            Wave {wave}
          </span>
          {multiplier > 1 && (
            <span style={{ background: '#fffbeb', color: '#b45309', border: '1px solid #fcd34d', padding: '0.2rem 0.55rem', borderRadius: '999px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <Flame size={13} color="#ea580c" /> {multiplier}x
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
              <Gauge size={13} color="#0284c7" />
              {(GAME_SPEEDS.find((s) => s.id === gameSpeed) || GAME_SPEEDS[1]).label}
            </button>
          )}
          <button
            type="button"
            onClick={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
            aria-label={phase === 'playing' ? 'Pause game' : 'Resume game'}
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

      {/* Space Defense Arena */}
      <div
        className={arenaShake ? 'meteor-arena-shake' : ''}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: '185px',
          maxHeight: '350px',
          borderRadius: '18px',
          overflow: 'hidden',
          background: isFrozenNow
            ? 'linear-gradient(180deg, #0c4a6e 0%, #0369a1 55%, #0f172a 100%)'
            : 'linear-gradient(180deg, #020617 0%, #0f172a 55%, #1e1b4b 100%)',
          border: `2px solid ${isFrozenNow ? '#38bdf8' : '#334155'}`,
          boxShadow: 'inset 0 0 35px rgba(56, 189, 248, 0.14)',
          marginBottom: '0.5rem',
          userSelect: 'none',
        }}
      >
        {/* 60fps Space VFX Canvas (Parallax Stars, Nebula, Meteor Fire Trail, Rotating Turret, Lasers & Explosions) */}
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        {/* Falling Glowing Asteroid Meteor */}
        {meteor && (
          <div
            style={{
              position: 'absolute',
              left: `${meteor.x}%`,
              top: `${meteor.y}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: 3,
              minWidth: meteor.isBoss ? '176px' : '142px',
              maxWidth: '88%',
              padding: meteor.isBoss ? '0.62rem 1rem' : '0.52rem 0.9rem',
              borderRadius: '28px 22px 26px 20px',
              background: meteor.isBoss
                ? 'radial-gradient(circle at 30% 25%, #9333ea 0%, #581c87 58%, #3b0764 100%)'
                : meteor.y > 60
                  ? 'radial-gradient(circle at 30% 25%, #991b1b 0%, #450a0a 65%, #1e293b 100%)'
                  : 'radial-gradient(circle at 30% 25%, #475569 0%, #1e293b 62%, #0f172a 100%)',
              border: `2.5px solid ${
                meteor.isBoss ? '#facc15' : meteor.y > 60 ? '#f87171' : '#fb923c'
              }`,
              boxShadow: meteor.isBoss
                ? '0 0 30px rgba(250, 204, 21, 0.7), inset 0 -6px 14px rgba(0,0,0,0.5)'
                : meteor.y > 60
                  ? '0 0 28px rgba(239, 68, 68, 0.8), inset 0 -6px 14px rgba(0,0,0,0.5)'
                  : '0 0 22px rgba(251, 146, 60, 0.55), inset 0 -6px 14px rgba(0,0,0,0.45)',
              textAlign: 'center',
              color: '#ffffff',
            }}
          >
            <div
              style={{
                fontSize: '0.64rem',
                fontWeight: 800,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: meteor.isBoss ? '#fef08a' : '#fed7aa',
                marginBottom: '2px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              {meteor.isBoss ? (
                <>
                  <Sparkles size={11} /> BOSS METEOR ({meteor.hp}/{meteor.maxHp} HP)
                </>
              ) : (
                meteor.question.strand
              )}
            </div>
            <div
              style={{
                fontSize: meteor.question.prompt.length > 14 ? '1.08rem' : '1.42rem',
                fontWeight: 900,
                lineHeight: 1.2,
                textShadow: '0 2px 6px rgba(0,0,0,0.65)',
              }}
            >
              {meteor.question.prompt} = ?
            </div>
          </div>
        )}

        {/* Animated Rising Floating Score / Status Text */}
        {floatingText && (
          <div
            key={floatingText.id}
            className="meteor-float-up"
            style={{
              position: 'absolute',
              left: `${floatingText.x}%`,
              top: `${floatingText.y}%`,
              color: floatingText.color,
              fontWeight: 900,
              fontSize: '1.05rem',
              textShadow: '0 2px 8px rgba(0,0,0,0.9)',
              pointerEvents: 'none',
              zIndex: 6,
              whiteSpace: 'nowrap',
            }}
          >
            {floatingText.text}
          </div>
        )}

        {/* Subtle Base Nameplate below Avatar Blaster */}
        <div
          style={{
            position: 'absolute',
            bottom: '3px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 2,
            color: 'rgba(226, 232, 240, 0.85)',
            fontSize: '0.62rem',
            fontWeight: 800,
            letterSpacing: '0.08em',
            pointerEvents: 'none',
            textShadow: '0 1px 4px rgba(0,0,0,0.9)',
          }}
        >
          {firstName.toUpperCase()}&apos;S BLASTER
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
            <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>Game Paused</div>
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

      {/* Optional Visual Counting Helper for Basic 1 - Basic 3 */}
      {meteor?.question?.visual && (
        <div style={{ marginBottom: '0.65rem' }}>
          <QuestionVisual visual={meteor.question.visual} compact />
        </div>
      )}

      {/* Power-Ups Bar (Free charges OR instant Coin Purchase!) */}
      <div style={{ flexShrink: 0, display: 'flex', gap: '0.5rem', marginBottom: '0.45rem' }}>
        <button
          type="button"
          onClick={handleFreeze}
          disabled={phase !== 'playing' || (freezeCharges <= 0 && playerCoins < FREEZE_COIN_COST)}
          style={{
            flex: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            padding: '0.5rem 0.65rem',
            borderRadius: '11px',
            border: `1.5px solid ${
              freezeCharges > 0 ? '#7dd3fc' : playerCoins >= FREEZE_COIN_COST ? '#fcd34d' : '#cbd5e1'
            }`,
            backgroundColor:
              freezeCharges > 0 ? '#e0f2fe' : playerCoins >= FREEZE_COIN_COST ? '#fef9c3' : '#f1f5f9',
            color:
              freezeCharges > 0 ? '#0369a1' : playerCoins >= FREEZE_COIN_COST ? '#92400e' : '#94a3b8',
            fontWeight: 800,
            fontSize: '0.8rem',
            cursor: freezeCharges > 0 || playerCoins >= FREEZE_COIN_COST ? 'pointer' : 'not-allowed',
            fontFamily: 'inherit',
          }}
        >
          <Snowflake size={14} />
          {freezeCharges > 0 ? (
            `Freeze (${freezeCharges})`
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              Buy Freeze <Coins size={12} /> {FREEZE_COIN_COST}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handleNovaBlast}
          disabled={phase !== 'playing' || (novaCharge < 100 && playerCoins < NOVA_COIN_COST)}
          style={{
            flex: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            padding: '0.5rem 0.65rem',
            borderRadius: '11px',
            border: `1.5px solid ${
              novaCharge >= 100 ? '#eab308' : playerCoins >= NOVA_COIN_COST ? '#fcd34d' : '#cbd5e1'
            }`,
            background:
              novaCharge >= 100
                ? 'linear-gradient(90deg, #fef08a, #fde047)'
                : playerCoins >= NOVA_COIN_COST
                  ? '#fffbeb'
                  : '#f8fafc',
            color:
              novaCharge >= 100 ? '#854d0e' : playerCoins >= NOVA_COIN_COST ? '#92400e' : '#64748b',
            fontWeight: 800,
            fontSize: '0.8rem',
            cursor: novaCharge >= 100 || playerCoins >= NOVA_COIN_COST ? 'pointer' : 'not-allowed',
            fontFamily: 'inherit',
          }}
        >
          <Zap size={14} />
          {novaCharge >= 100 ? (
            'FIRE NOVA BLAST!'
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              Nova {novaCharge}% · <Coins size={12} /> {NOVA_COIN_COST}
            </span>
          )}
        </button>
      </div>

      {/* Feedback Banner (shows correct answer on miss so students learn!) */}
      {feedbackBanner && (
        <div
          style={{
            marginBottom: '0.65rem',
            padding: '0.45rem 0.75rem',
            borderRadius: '10px',
            fontSize: '0.82rem',
            fontWeight: 700,
            textAlign: 'center',
            backgroundColor:
              feedbackBanner.type === 'miss'
                ? '#fef2f2'
                : feedbackBanner.type === 'wave'
                  ? '#f5f3ff'
                  : '#f0fdf4',
            color:
              feedbackBanner.type === 'miss'
                ? '#b91c1c'
                : feedbackBanner.type === 'wave'
                  ? '#6d28d9'
                  : '#15803d',
            border: `1px solid ${
              feedbackBanner.type === 'miss'
                ? '#fca5a5'
                : feedbackBanner.type === 'wave'
                  ? '#c4b5fd'
                  : '#86efac'
            }`,
          }}
        >
          {feedbackBanner.text}
        </div>
      )}

      {/* 2x2 Laser Targeting Answer Buttons */}
      <div style={{ flexShrink: 0, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.55rem' }}>
        {(meteor?.question?.choices || []).map((choice, idx) => (
          <button
            key={`${meteor?.id}-${meteor?.hp}-${idx}`}
            type="button"
            disabled={phase !== 'playing'}
            className="math-choice-btn"
            style={{
              fontSize: String(choice).length > 6 ? '1.08rem' : '1.42rem',
              padding: '0.72rem 0.6rem',
              position: 'relative',
            }}
            onClick={(e) => {
              e.currentTarget.blur();
              handleAnswer(choice);
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: '6px',
                left: '9px',
                fontSize: '0.68rem',
                fontWeight: 800,
                color: '#94a3b8',
              }}
            >
              {idx + 1}
            </span>
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}
