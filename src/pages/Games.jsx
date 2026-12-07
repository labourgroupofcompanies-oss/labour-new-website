import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Lightbulb,
  RotateCcw,
  Check,
  X,
  Trophy,
  Flame,
  Users,
  Star,
  Edit3,
  Play,
  Calendar,
  Brain,
  Calculator,
  Type,
  Award,
  Lock,
  User,
  Clock,
  BookOpen,
  FlaskConical,
  Globe,
  Monitor,
  GraduationCap,
  CheckCircle2,
  School,
  Droplets,
  Sprout,
  Flag,
  Heart,
  Sun,
  Send,
  Target,
} from 'lucide-react';
import SEO from '../components/SEO';
import AdSlot from '../components/AdSlot';
import CompetitionZone from '../components/CompetitionZone';
import QuestionVisual from '../components/QuestionVisual';
import InstallGamesAppBanner from '../components/InstallGamesAppBanner';
import {
  CorrectReactionBanner,
  GrandRewardCard,
  triggerCorrectBurst,
} from '../components/GameRewards';
import { playTone } from '../lib/gameAudio';
import {
  AI_TOPICS,
  LEARNER_CLASSES,
  isEarlyGrade,
  getDailyChallengeQuestions,
  getAiDailyChallenge,
  generateAiTopicQuiz,
  generateAiSpellingWords,
  generateAiMathQuestions,
  getAiCoachSummary,
  askAiTutorFollowUp,
} from '../lib/gameAi';
import {
  BADGES,
  getLevelInfo,
  loadProfile,
  saveProfile,
  loadGroups,
  saveGroups,
  syncGroupsFromSupabase,
  recordGamePoints,
  createOrJoinGroup,
  loadSchools,
  syncSchoolsFromSupabase,
  joinOrCreateSchool,
  addPointsToSchool,
  loadWeakSpots,
  saveWeakSpotQuestion,
  markWeakSpotMastered,
} from '../lib/gameStorage';

/* ============================================================================
   VISUAL GAME HUB CARDS (Crisp Lucide icons, color-coded, simple 1–2 words)
   ============================================================================ */
const GAME_TILES = [
  {
    id: 'daily',
    icon: Calendar,
    title: 'Daily',
    sub: '+50 XP',
    bg: '#fffbeb',
    border: '#fcd34d',
    iconBg: '#fef3c7',
    accent: '#b45309',
  },
  {
    id: 'ai',
    icon: Brain,
    title: 'AI Quiz',
    sub: 'Pick Topic',
    bg: '#eff6ff',
    border: '#93c5fd',
    iconBg: '#dbeafe',
    accent: '#1d4ed8',
  },
  {
    id: 'math',
    icon: Calculator,
    title: 'Math',
    sub: '1 + 2 = 3',
    bg: '#f0fdf4',
    border: '#86efac',
    iconBg: '#dcfce7',
    accent: '#15803d',
  },
  {
    id: 'spelling',
    icon: Type,
    title: 'Spell',
    sub: 'A B C',
    bg: '#fff7ed',
    border: '#fdba74',
    iconBg: '#ffedd5',
    accent: '#c2410c',
  },
  {
    id: 'groups',
    icon: Trophy,
    title: 'Competition Zone',
    sub: 'Join & Create',
    bg: '#f5f3ff',
    border: '#c4b5fd',
    iconBg: '#ede9fe',
    accent: '#6d28d9',
  },
];

const TOPIC_VISUALS = {
  math: { icon: Calculator, short: 'Math', bg: '#f0fdf4', border: '#86efac', color: '#15803d' },
  science: { icon: FlaskConical, short: 'Science', bg: '#ecfeff', border: '#67e8f9', color: '#0e7490' },
  english: { icon: BookOpen, short: 'English', bg: '#eff6ff', border: '#93c5fd', color: '#1d4ed8' },
  ghana: { icon: Globe, short: 'Ghana', bg: '#fffbeb', border: '#fcd34d', color: '#b45309' },
  ict: { icon: Monitor, short: 'ICT', bg: '#f5f3ff', border: '#c4b5fd', color: '#6d28d9' },
  bece: { icon: GraduationCap, short: 'Mix Quiz', bg: '#fef2f2', border: '#fca5a5', color: '#b91c1c' },
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const OPTION_BADGE_COLORS = [
  { bg: '#dbeafe', color: '#1d4ed8' }, // A - Blue
  { bg: '#dcfce7', color: '#15803d' }, // B - Green
  { bg: '#fef3c7', color: '#b45309' }, // C - Amber
  { bg: '#ede9fe', color: '#6d28d9' }, // D - Indigo
];

function ClassSelectorBar({ value, onChange, disabled = false, accent = '#1d4ed8', bg = '#eff6ff', border = '#bfdbfe' }) {
  const activeClass = LEARNER_CLASSES.includes(value) ? value : 'JHS 1';
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.65rem',
        padding: '0.7rem 0.95rem',
        borderRadius: '12px',
        backgroundColor: bg,
        border: `1.5px solid ${border}`,
        marginBottom: '1.1rem',
        textAlign: 'left',
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
        <GraduationCap size={18} color={accent} style={{ flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
            Select Your Class
          </div>
          <div style={{ fontSize: '0.74rem', color: '#475569' }}>
            AI tailors questions to your class level
          </div>
        </div>
      </div>

      <select
        aria-label="Select your class"
        value={activeClass}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        style={{
          padding: '0.48rem 0.85rem',
          borderRadius: '9px',
          border: `1.5px solid ${border}`,
          backgroundColor: '#ffffff',
          color: '#0f172a',
          fontWeight: 700,
          fontSize: '0.88rem',
          fontFamily: 'inherit',
          cursor: disabled ? 'not-allowed' : 'pointer',
          minWidth: '132px',
        }}
      >
        {LEARNER_CLASSES.map((cls) => (
          <option key={cls} value={cls}>
            {cls}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ============================================================================
   1. TAP-FIRST QUIZ RUNNER (Clean icons, big A/B/C/D cards, visual dots)
   ============================================================================ */
function QuizRunner({
  questions,
  topicLabel,
  classLabel = '',
  isDaily = false,
  isWeakSpotMode = false,
  profile,
  onCompleteRound,
  onWeakSpotsChange,
  onExit,
}) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [roundStreak, setRoundStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [followUpInput, setFollowUpInput] = useState('');
  const [tutorReplies, setTutorReplies] = useState([]);
  const [askingTutor, setAskingTutor] = useState(false);

  const current = questions[step];

  const handleAskTutor = async (promptText) => {
    const clean = (promptText || followUpInput).trim();
    if (!clean || askingTutor || selected === null) return;
    setAskingTutor(true);
    setFollowUpInput('');
    const reply = await askAiTutorFollowUp({
      question: current.q,
      chosenAnswer: current.options[selected],
      correctAnswer: current.options[current.answer],
      baseExplanation: current.explanation,
      followUpPrompt: clean,
      studentClass: classLabel || profile?.schoolClass || '',
    });
    setTutorReplies((prev) => [...prev, { ask: clean, reply }]);
    setAskingTutor(false);
  };

  const handleSelect = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === current.answer) {
      const nextStreak = roundStreak + 1;
      setRoundStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrectCount((c) => c + 1);
      playTone(nextStreak >= 3 ? 'streak' : 'correct');
      triggerCorrectBurst(nextStreak);
      if (isWeakSpotMode) {
        const updated = markWeakSpotMastered(current.q);
        if (onWeakSpotsChange) onWeakSpotsChange(updated);
      }
    } else {
      setRoundStreak(0);
      playTone('wrong');
      const updated = saveWeakSpotQuestion(current, topicLabel);
      if (onWeakSpotsChange) onWeakSpotsChange(updated);
    }
  };

  const handleNext = () => {
    if (step + 1 < questions.length) {
      setStep((s) => s + 1);
      setSelected(null);
      setShowHint(false);
      setFollowUpInput('');
      setTutorReplies([]);
    } else {
      const baseXp = correctCount * 20;
      const bonus = isDaily ? 50 : correctCount === questions.length ? 30 : 10;
      const totalXp = baseXp + bonus;
      setEarnedXp(totalXp);
      setFinished(true);
      playTone('grandWin');
      onCompleteRound({
        xpEarned: totalXp,
        correct: correctCount,
        answered: questions.length,
        isDaily,
      });
    }
  };

  if (finished) {
    const coach = getAiCoachSummary({
      correct: correctCount,
      total: questions.length,
      topicLabel,
      streak: profile.streak || 1,
      groupName: profile.groupName || 'your team',
    });
    const bonusLabel = isDaily
      ? 'Daily +50 XP Bonus'
      : correctCount === questions.length
        ? 'Perfect +30 XP Bonus'
        : 'Set Complete +10 XP';

    return (
      <GrandRewardCard
        learnerName={profile.name || 'Champion'}
        groupName={profile.groupName || 'your team'}
        correct={correctCount}
        total={questions.length}
        bestStreak={bestStreak}
        earnedXp={earnedXp}
        bonusLabel={bonusLabel}
        headline={coach.headline}
      >
        <div
          style={{
            backgroundColor: '#eff6ff',
            border: '2px solid #bfdbfe',
            borderRadius: '14px',
            padding: '1rem',
            marginBottom: '1.25rem',
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#1d4ed8', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
            <Brain size={16} /> AI Coach
          </div>
          <p style={{ margin: 0, fontSize: '0.92rem', color: '#0f172a' }}>{coach.message}</p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onExit}
          style={{ padding: '0.9rem 1.75rem', fontSize: '1rem', borderRadius: '12px', fontWeight: 700 }}
        >
          <RotateCcw size={17} /> {isWeakSpotMode ? 'Back to Games' : 'Play Next Set'}
        </button>

        {/* AdSense-safe placement on the natural round summary screen */}
        <AdSlot slot="quiz-results" style={{ marginTop: '1.5rem', marginBottom: 0 }} />
      </GrandRewardCard>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      {/* Visual Progress Dots */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          {questions.map((_, i) => (
            <span
              key={i}
              style={{
                width: i === step ? '24px' : '10px',
                height: '10px',
                borderRadius: '999px',
                backgroundColor: i < step ? '#16a34a' : i === step ? '#1d4ed8' : '#cbd5e1',
                transition: 'all 0.2s ease',
              }}
            />
          ))}
        </div>
        <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#64748b' }}>
          {step + 1} / {questions.length}
        </span>
      </div>

      {/* Styled Question Card */}
      <div className="quiz-question-card">
        <div className="quiz-question-tag">
          <span>{topicLabel}</span>
          {classLabel && (
            <>
              <span>&middot;</span>
              <span>{classLabel}</span>
            </>
          )}
          <span>&middot;</span>
          <span>Q{step + 1}</span>
        </div>
        {current.visual && <QuestionVisual visual={current.visual} />}
        <h3 style={{ margin: 0, fontSize: '1.2rem', lineHeight: 1.45, color: '#0f172a', fontWeight: 700 }}>
          {current.q}
        </h3>
      </div>

      {/* Hint Pill */}
      {selected === null && current.hint && (
        <div style={{ marginBottom: '1rem' }}>
          {showHint ? (
            <div style={{ backgroundColor: '#fffbeb', border: '2px solid #fcd34d', borderRadius: '12px', padding: '0.8rem 1rem', display: 'flex', alignItems: 'center', gap: '8px', color: '#92400e', fontSize: '0.9rem', fontWeight: 500 }}>
              <Lightbulb size={17} style={{ flexShrink: 0 }} />
              <span>{current.hint}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.45rem 0.9rem',
                borderRadius: '999px',
                border: '1px solid #fcd34d',
                backgroundColor: '#fffbeb',
                color: '#b45309',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Lightbulb size={15} /> Hint
            </button>
          )}
        </div>
      )}

      {/* Styled Tactile A/B/C/D Option Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {current.options.map((opt, idx) => {
          const defaultBadge = OPTION_BADGE_COLORS[idx] || { bg: '#f1f5f9', color: '#0f172a' };
          let stateClass = '';
          let badgeBg = defaultBadge.bg;
          let badgeColor = defaultBadge.color;
          let icon = null;

          if (selected !== null) {
            if (idx === current.answer) {
              stateClass = 'is-correct';
              badgeBg = '#16a34a';
              badgeColor = '#ffffff';
              icon = <Check size={20} color="#16a34a" />;
            } else if (idx === selected) {
              stateClass = 'is-wrong';
              badgeBg = '#dc2626';
              badgeColor = '#ffffff';
              icon = <X size={20} color="#dc2626" />;
            } else {
              stateClass = 'is-dimmed';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelect(idx)}
              disabled={selected !== null}
              className={`quiz-option-card ${stateClass}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <span
                  className="quiz-option-letter"
                  style={{ backgroundColor: badgeBg, color: badgeColor }}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span>{opt}</span>
              </div>
              {icon}
            </button>
          );
        })}
      </div>

      {/* Clear Big Next Button + Reaction Reward on correct + Ask AI Tutor on wrong */}
      {selected !== null && (
        <div
          style={{
            marginTop: '1.15rem',
            padding: '1rem',
            borderRadius: '14px',
            backgroundColor: selected === current.answer ? '#f0fdf4' : '#fffbeb',
            border: `2px solid ${selected === current.answer ? '#86efac' : '#fcd34d'}`,
          }}
        >
          {selected === current.answer && (
            <CorrectReactionBanner streak={roundStreak} xpGain={20} seed={step} />
          )}
          <p style={{ margin: '0 0 0.85rem', fontSize: '0.94rem', color: '#0f172a', fontWeight: 500, display: 'flex', alignItems: 'flex-start', gap: '7px' }}>
            {selected === current.answer ? (
              <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
            ) : (
              <Lightbulb size={18} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
            )}
            <span>{current.explanation}</span>
          </p>

          {/* Ask for further explanation when the player got the answer wrong */}
          {selected !== current.answer && (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #fde68a',
                borderRadius: '10px',
                padding: '0.85rem',
                marginBottom: '0.9rem',
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#92400e', marginBottom: '0.55rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Brain size={15} /> Need more explanation? Ask AI Tutor
              </div>

              {/* 1-tap quick help pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.65rem' }}>
                <button
                  type="button"
                  disabled={askingTutor}
                  onClick={() => handleAskTutor('Explain this more simply step by step')}
                  style={{
                    padding: '0.32rem 0.7rem',
                    borderRadius: '999px',
                    border: '1px solid #bfdbfe',
                    backgroundColor: '#eff6ff',
                    color: '#1d4ed8',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  Explain simply
                </button>
                <button
                  type="button"
                  disabled={askingTutor}
                  onClick={() => handleAskTutor('Give me a simple everyday example')}
                  style={{
                    padding: '0.32rem 0.7rem',
                    borderRadius: '999px',
                    border: '1px solid #bfdbfe',
                    backgroundColor: '#eff6ff',
                    color: '#1d4ed8',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  Give an example
                </button>
              </div>

              {/* AI Tutor Replies */}
              {tutorReplies.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '0.65rem' }}>
                  {tutorReplies.map((item, idx) => (
                    <div key={idx} style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.65rem 0.8rem', fontSize: '0.86rem' }}>
                      <div style={{ fontWeight: 700, color: '#1d4ed8', fontSize: '0.78rem', marginBottom: '0.2rem' }}>
                        You: {item.ask}
                      </div>
                      <div style={{ color: '#0f172a', lineHeight: 1.55 }}>{item.reply}</div>
                    </div>
                  ))}
                </div>
              )}

              {askingTutor && (
                <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '0.6rem', fontWeight: 600 }}>
                  AI Tutor is explaining...
                </div>
              )}

              {/* Custom follow-up question input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskTutor(followUpInput);
                }}
                style={{ display: 'flex', gap: '0.45rem' }}
              >
                <input
                  type="text"
                  className="form-control"
                  value={followUpInput}
                  onChange={(e) => setFollowUpInput(e.target.value)}
                  disabled={askingTutor}
                  placeholder="Ask why or how..."
                  style={{ padding: '0.5rem 0.75rem', fontSize: '0.88rem' }}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={askingTutor || !followUpInput.trim()}
                  style={{ padding: '0.5rem 0.85rem', borderRadius: '8px', flexShrink: 0 }}
                  aria-label="Ask AI Tutor"
                >
                  <Send size={15} />
                </button>
              </form>
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleNext}
            style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', borderRadius: '10px', fontWeight: 700 }}
          >
            {step + 1 < questions.length ? 'Next Question' : 'Claim Grand Reward'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   2. TAP-ONLY ADAPTIVE MATH (Class-based AI Math + Local Adaptive Fallback)
   ============================================================================ */
const MATH_COUNT_ITEMS = ['apple', 'mango', 'star', 'ball', 'pencil', 'fish', 'flower'];

function makeMathRound(tier, schoolClass = 'JHS 1') {
  const cls = String(schoolClass || 'JHS 1').toUpperCase();
  const early = isEarlyGrade(schoolClass);
  const showVisual = early && Math.random() < 0.75; // Majority (75%), not all
  const countItem = MATH_COUNT_ITEMS[Math.floor(Math.random() * MATH_COUNT_ITEMS.length)];
  let prompt = '';
  let answer = 0;
  let visual = '';

  if (cls.startsWith('KG')) {
    const a = Math.floor(Math.random() * 5) + 1;
    const b = Math.floor(Math.random() * 5) + 1;
    answer = a + b;
    prompt = `${a} + ${b}`;
    if (showVisual) visual = `count:${countItem}:${a}:+:${b}`;
  } else if (cls === 'BASIC 1' || cls === 'BASIC 2') {
    const isAdd = Math.random() > 0.4;
    if (isAdd) {
      const max = showVisual ? 8 : cls === 'BASIC 1' ? 10 : 18;
      const a = Math.floor(Math.random() * max) + 1;
      const b = Math.floor(Math.random() * max) + 1;
      answer = a + b;
      prompt = `${a} + ${b}`;
      if (showVisual) visual = `count:${countItem}:${a}:+:${b}`;
    } else {
      const max = showVisual ? 10 : cls === 'BASIC 1' ? 12 : 24;
      const a = Math.floor(Math.random() * Math.max(4, max - 3)) + 4;
      const b = Math.floor(Math.random() * (a - 1)) + 1;
      answer = a - b;
      prompt = `${a} − ${b}`;
      if (showVisual) visual = `count:${countItem}:${a}:-:${b}`;
    }
  } else if (cls === 'BASIC 3' || cls === 'BASIC 4') {
    const ops = tier === 1 ? ['+', '-', '×'] : ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    if (op === '+') {
      const max = showVisual ? 9 : 35;
      const a = Math.floor(Math.random() * max) + (showVisual ? 2 : 5);
      const b = Math.floor(Math.random() * max) + (showVisual ? 2 : 5);
      answer = a + b;
      prompt = `${a} + ${b}`;
      if (showVisual) visual = `count:${countItem}:${a}:+:${b}`;
    } else if (op === '-') {
      const a = showVisual ? Math.floor(Math.random() * 7) + 6 : Math.floor(Math.random() * 45) + 12;
      const b = Math.floor(Math.random() * (a - 2)) + 2;
      answer = a - b;
      prompt = `${a} − ${b}`;
      if (showVisual) visual = `count:${countItem}:${a}:-:${b}`;
    } else {
      const a = showVisual ? Math.floor(Math.random() * 4) + 2 : Math.floor(Math.random() * (cls === 'BASIC 3' ? 7 : 10)) + 2;
      const b = showVisual ? Math.floor(Math.random() * 5) + 2 : Math.floor(Math.random() * (cls === 'BASIC 3' ? 7 : 10)) + 2;
      answer = a * b;
      prompt = `${a} × ${b}`;
      if (showVisual) visual = `count:${countItem}:${a}:×:${b}`;
    }
  } else if (cls.startsWith('SHS')) {
    const mode = Math.floor(Math.random() * 4);
    if (mode === 0) {
      const x = Math.floor(Math.random() * 10) + 2;
      const m = Math.floor(Math.random() * 5) + 2;
      const c = Math.floor(Math.random() * 12) + 3;
      answer = x;
      prompt = `${m}x + ${c} = ${m * x + c}, x`;
    } else if (mode === 1) {
      const base = Math.floor(Math.random() * 11) + 4;
      answer = base * base;
      prompt = `${base}²`;
    } else if (mode === 2) {
      const pct = [10, 15, 20, 25, 30, 50][Math.floor(Math.random() * 6)];
      const whole = [40, 60, 80, 100, 120, 200][Math.floor(Math.random() * 6)];
      answer = (pct * whole) / 100;
      prompt = `${pct}% of ${whole}`;
    } else {
      const root = Math.floor(Math.random() * 11) + 4;
      answer = root;
      prompt = `√${root * root}`;
    }
  } else {
    // Basic 5-6 & JHS 1-3
    const ops = cls.startsWith('JHS') ? ['+', '-', '×', '÷', 'alg'] : ['+', '-', '×', '÷'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    if (op === '+') {
      const max = tier === 1 ? 40 : 80;
      const a = Math.floor(Math.random() * max) + 6;
      const b = Math.floor(Math.random() * max) + 6;
      answer = a + b;
      prompt = `${a} + ${b}`;
    } else if (op === '-') {
      const max = tier === 1 ? 50 : 95;
      const a = Math.floor(Math.random() * max) + 15;
      const b = Math.floor(Math.random() * (a - 3)) + 3;
      answer = a - b;
      prompt = `${a} − ${b}`;
    } else if (op === '×') {
      const max = tier === 1 ? 10 : 12;
      const a = Math.floor(Math.random() * max) + 2;
      const b = Math.floor(Math.random() * max) + 2;
      answer = a * b;
      prompt = `${a} × ${b}`;
    } else if (op === '÷') {
      const b = Math.floor(Math.random() * 9) + 2;
      answer = Math.floor(Math.random() * 11) + 2;
      const a = b * answer;
      prompt = `${a} ÷ ${b}`;
    } else {
      const x = Math.floor(Math.random() * 9) + 2;
      const m = Math.floor(Math.random() * 4) + 2;
      const c = Math.floor(Math.random() * 8) + 2;
      answer = x;
      prompt = `${m}x + ${c} = ${m * x + c}, x`;
    }
  }

  const choiceSet = new Set([answer]);
  while (choiceSet.size < 4) {
    const offset = Math.floor(Math.random() * 9) - 4;
    const candidate = answer + (offset === 0 ? 5 : offset);
    if (candidate >= 0 && candidate !== answer) choiceSet.add(candidate);
  }
  const choices = Array.from(choiceSet)
    .sort(() => Math.random() - 0.5)
    .map(String);
  return { prompt, answer: String(answer), choices, visual };
}

function TapMathGame({ profile, onChangeClass, onCompleteRound }) {
  const selectedClass = LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1';
  const [tier, setTier] = useState(1);
  const [started, setStarted] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastXpGain, setLastXpGain] = useState(10);
  const [round, setRound] = useState(() => makeMathRound(1, selectedClass));
  const [flash, setFlash] = useState(null);
  const [recorded, setRecorded] = useState(false);
  const aiQueueRef = useRef([]);

  useEffect(() => {
    if (!started || timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [started, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && started && !recorded) {
      setRecorded(true);
      playTone('grandWin');
      if (score > 0) onCompleteRound({ xpEarned: score, correct, answered });
    }
  }, [timeLeft, started, recorded, score, correct, answered, onCompleteRound]);

  const start = async () => {
    setLoadingAi(true);
    const aiRes = await generateAiMathQuestions(selectedClass, 12);
    const queue = aiRes?.questions?.length ? [...aiRes.questions] : [];
    const firstRound = queue.length > 0 ? queue.shift() : makeMathRound(1, selectedClass);
    aiQueueRef.current = queue;

    setTier(1);
    setTimeLeft(60);
    setScore(0);
    setCorrect(0);
    setAnswered(0);
    setStreak(0);
    setBestStreak(0);
    setLastXpGain(10);
    setRecorded(false);
    setFlash(null);
    setRound(firstRound);
    setLoadingAi(false);
    setStarted(true);
  };

  const handleTap = (val) => {
    if (!started || timeLeft <= 0 || flash) return;
    const isRight = String(val) === String(round.answer);
    setAnswered((n) => n + 1);

    let nextTier = tier;
    if (isRight) {
      const nextStreak = streak + 1;
      const gain = tier * 10;
      playTone(nextStreak >= 3 ? 'streak' : 'correct');
      triggerCorrectBurst(nextStreak);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setLastXpGain(gain);
      setCorrect((c) => c + 1);
      setScore((s) => s + gain);
      setFlash('right');
      if (nextStreak % 3 === 0 && tier < 3) nextTier = tier + 1;
    } else {
      playTone('wrong');
      setStreak(0);
      setFlash('wrong');
      if (tier > 1) nextTier = tier - 1;
    }

    setTimeout(() => {
      setTier(nextTier);
      const nextQ =
        aiQueueRef.current.length > 0
          ? aiQueueRef.current.shift()
          : makeMathRound(nextTier, selectedClass);
      setRound(nextQ);
      setFlash(null);
    }, 520);
  };

  if (!started) {
    return (
      <div style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center', padding: '0.5rem 0 1.25rem' }}>
        <ClassSelectorBar
          value={selectedClass}
          onChange={onChangeClass}
          disabled={loadingAi}
          accent="#15803d"
          bg="#f0fdf4"
          border="#86efac"
        />
        <div style={{ width: '64px', height: '64px', borderRadius: '16px', backgroundColor: '#dcfce7', color: '#15803d', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
          <Calculator size={32} />
        </div>
        <h2 style={{ marginBottom: '0.35rem' }}>Tap Math ({selectedClass})</h2>
        <p style={{ marginBottom: '1.25rem' }}>
          AI prepares {selectedClass} math questions. Tap the right answer! 60 seconds.
        </p>
        <button
          type="button"
          className="btn btn-primary"
          disabled={loadingAi}
          onClick={start}
          style={{ padding: '0.9rem 2rem', fontSize: '1.05rem', borderRadius: '12px', fontWeight: 700 }}
        >
          <Play size={18} /> {loadingAi ? `Preparing ${selectedClass} Math...` : 'Start'}
        </button>
      </div>
    );
  }

  if (timeLeft === 0) {
    return (
      <div style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center', padding: '0.25rem 0 1.25rem' }}>
        <ClassSelectorBar
          value={selectedClass}
          onChange={onChangeClass}
          disabled={loadingAi}
          accent="#15803d"
          bg="#f0fdf4"
          border="#86efac"
        />
        <GrandRewardCard
          learnerName={profile.name || 'Champion'}
          groupName={profile.groupName || 'your team'}
          correct={correct}
          total={Math.max(answered, 1)}
          bestStreak={bestStreak}
          earnedXp={score}
          bonusLabel={`${selectedClass} Speed Math`}
          headline={correct >= 8 ? 'MATH LIGHTNING!' : correct >= 4 ? 'GREAT MATH ROUND!' : 'MATH ROUND COMPLETE!'}
          subtitle={`${correct} right answers in 60 seconds for ${profile.groupName}!`}
        >
          <button
            type="button"
            className="btn btn-primary"
            disabled={loadingAi}
            onClick={start}
            style={{ padding: '0.9rem 1.85rem', borderRadius: '12px', fontSize: '1rem', fontWeight: 700 }}
          >
            <RotateCcw size={16} /> {loadingAi ? `Preparing ${selectedClass} Math...` : 'Play Again'}
          </button>
        </GrandRewardCard>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '460px', margin: '0 auto', textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.65rem', fontWeight: 700, fontSize: '0.86rem' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#15803d', backgroundColor: '#f0fdf4', padding: '0.3rem 0.7rem', borderRadius: '999px' }}>
          <GraduationCap size={14} /> {selectedClass}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: timeLeft <= 10 ? '#dc2626' : '#0f172a' }}>
          <Clock size={15} /> {timeLeft}s
        </span>
        <span style={{ color: '#1d4ed8' }}>+{score} XP</span>
      </div>

      {/* Fixed-height reaction reward slot so cards never jump */}
      <div style={{ minHeight: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.55rem' }}>
        {flash === 'right' ? (
          <CorrectReactionBanner compact streak={streak} xpGain={lastXpGain} seed={correct} />
        ) : streak >= 2 ? (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '0.25rem 0.7rem',
              borderRadius: '999px',
              backgroundColor: '#fffbeb',
              border: '1px solid #fcd34d',
              color: '#b45309',
              fontSize: '0.8rem',
              fontWeight: 800,
            }}
          >
            <Flame size={14} color="#ea580c" /> {streak}x Streak — keep going!
          </span>
        ) : null}
      </div>

      <div className={`math-equation-card ${flash === 'right' ? 'is-right' : flash === 'wrong' ? 'is-wrong' : ''}`}>
        {round.visual && <QuestionVisual visual={round.visual} compact />}
        <div
          className="math-prompt"
          style={{
            fontSize: round.prompt.length > 12 ? '1.75rem' : '2.45rem',
            fontWeight: 800,
            color: '#0f172a',
            lineHeight: 1.25,
          }}
        >
          {round.prompt} = ?
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.85rem' }}>
        {round.choices.map((num, idx) => (
          <button
            key={idx}
            type="button"
            className="math-choice-btn"
            style={{ fontSize: String(num).length > 5 ? '1.35rem' : undefined }}
            onClick={() => handleTap(num)}
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   3. TAP-LETTER SPELLING GAME (Clean Lucide icons + Big Letter Tiles)
   ============================================================================ */
const TAP_WORDS = [
  { word: 'SCHOOL', icon: School, color: '#1d4ed8', bg: '#dbeafe', clue: 'Where we go to learn.', visual: 'school' },
  { word: 'WATER', icon: Droplets, color: '#0284c7', bg: '#e0f2fe', clue: 'We drink it every day.', visual: 'water' },
  { word: 'PLANT', icon: Sprout, color: '#15803d', bg: '#dcfce7', clue: 'A green living thing in soil.', visual: 'plant' },
  { word: 'GHANA', icon: Flag, color: '#b45309', bg: '#fef3c7', clue: 'Our country in West Africa.', visual: 'ghana_flag' },
  { word: 'HEART', icon: Heart, color: '#dc2626', bg: '#fee2e2', clue: 'Pumps blood inside your chest.', visual: 'heart' },
  { word: 'BOOKS', icon: BookOpen, color: '#6d28d9', bg: '#ede9fe', clue: 'We read them in class.', visual: 'book' },
  { word: 'EARTH', icon: Globe, color: '#0e7490', bg: '#cffafe', clue: 'The planet we live on.', visual: '' },
  { word: 'LIGHT', icon: Sun, color: '#d97706', bg: '#fef3c7', clue: 'Helps us see in the dark.', visual: '' },
];

function makeLetterTiles(word) {
  return word
    .split('')
    .map((ch, i) => ({ id: `${ch}-${i}`, ch }))
    .sort(() => Math.random() - 0.5);
}

function TapSpellingGame({ profile, onChangeClass, onCompleteRound }) {
  const selectedClass = LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1';
  const [words, setWords] = useState(TAP_WORDS);
  const [loadingWords, setLoadingWords] = useState(false);
  const [idx, setIdx] = useState(0);
  const current = words[idx] || TAP_WORDS[0];
  const WordIcon = current.icon || Type;
  const [tiles, setTiles] = useState(() => makeLetterTiles(current.word));
  const [picked, setPicked] = useState([]);
  const [won, setWon] = useState(false);
  const [wordStreak, setWordStreak] = useState(0);
  const [bestWordStreak, setBestWordStreak] = useState(0);
  const [setCompleted, setSetCompleted] = useState(false);

  // Background AI monitor: holds the next pre-fetched unseen batch of words
  const nextBatchRef = useRef(null);
  const prefetchingRef = useRef(false);

  const decorateWords = (rawWords) =>
    rawWords.map((w, i) => {
      const palette = TAP_WORDS[i % TAP_WORDS.length];
      return { ...w, icon: palette.icon, color: palette.color, bg: palette.bg };
    });

  const loadWord = useCallback((nextIdx, list) => {
    const activeList = list || words;
    const target = activeList[nextIdx] || activeList[0];
    setIdx(nextIdx);
    setTiles(makeLetterTiles(target.word));
    setPicked([]);
    setWon(false);
  }, [words]);

  // Fetch fresh AI words whenever the learner's selected class changes
  useEffect(() => {
    let alive = true;
    nextBatchRef.current = null;
    setLoadingWords(true);
    generateAiSpellingWords(selectedClass)
      .then((res) => {
        if (alive && res?.words?.length) {
          const fresh = decorateWords(res.words);
          setWords(fresh);
          setIdx(0);
          setTiles(makeLetterTiles(fresh[0].word));
          setPicked([]);
          setWon(false);
          setWordStreak(0);
          setBestWordStreak(0);
          setSetCompleted(false);
        }
      })
      .finally(() => {
        if (alive) setLoadingWords(false);
      });
    return () => {
      alive = false;
    };
  }, [selectedClass]);

  // AI Monitor: auto-prefetch the next unseen batch when learner approaches the end
  useEffect(() => {
    if (idx >= words.length - 3 && !nextBatchRef.current && !prefetchingRef.current) {
      prefetchingRef.current = true;
      generateAiSpellingWords(selectedClass)
        .then((res) => {
          if (res?.words?.length) {
            nextBatchRef.current = decorateWords(res.words);
          }
        })
        .finally(() => {
          prefetchingRef.current = false;
        });
    }
  }, [idx, words.length, selectedClass]);

  const handleAdvanceWord = () => {
    if (idx + 1 < words.length) {
      loadWord(idx + 1, words);
      return;
    }
    // Finished the whole spelling set -> Grand Reward!
    setSetCompleted(true);
    playTone('grandWin');
    onCompleteRound({ xpEarned: 30, correct: 0, answered: 0 });
  };

  const handleStartNextWordSet = async () => {
    setSetCompleted(false);
    setWordStreak(0);
    setBestWordStreak(0);
    // Seamlessly swap in the pre-fetched AI batch (or fetch immediately if still in flight)
    if (nextBatchRef.current) {
      const fresh = nextBatchRef.current;
      nextBatchRef.current = null;
      setWords(fresh);
      loadWord(0, fresh);
    } else {
      setLoadingWords(true);
      const res = await generateAiSpellingWords(selectedClass);
      setLoadingWords(false);
      if (res?.words?.length) {
        const fresh = decorateWords(res.words);
        setWords(fresh);
        loadWord(0, fresh);
      } else {
        loadWord(0, words);
      }
    }
  };

  const handleTileTap = (tile) => {
    if (won || picked.some((p) => p.id === tile.id)) return;
    const nextPicked = [...picked, tile];
    setPicked(nextPicked);

    const built = nextPicked.map((p) => p.ch).join('');
    if (built.length === current.word.length) {
      if (built === current.word) {
        const nextStreak = wordStreak + 1;
        setWordStreak(nextStreak);
        setBestWordStreak((b) => Math.max(b, nextStreak));
        setWon(true);
        playTone(nextStreak >= 3 ? 'streak' : 'correct');
        triggerCorrectBurst(nextStreak);
        onCompleteRound({ xpEarned: 15, correct: 1, answered: 1 });
      } else {
        setWordStreak(0);
        playTone('wrong');
        setTimeout(() => setPicked([]), 550);
      }
    }
  };

  const handleHint = () => {
    if (won) return;
    const nextChar = current.word[picked.length];
    const match = tiles.find((t) => t.ch === nextChar && !picked.some((p) => p.id === t.id));
    if (match) handleTileTap(match);
  };

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center' }}>
      <ClassSelectorBar
        value={selectedClass}
        onChange={onChangeClass}
        disabled={loadingWords}
        accent="#c2410c"
        bg="#fff7ed"
        border="#fdba74"
      />

      {loadingWords ? (
        <div style={{ padding: '2.5rem 1rem', color: '#64748b', fontWeight: 600 }}>
          Preparing {selectedClass} spelling words...
        </div>
      ) : setCompleted ? (
        <GrandRewardCard
          learnerName={profile.name || 'Champion'}
          groupName={profile.groupName || 'your team'}
          correct={words.length}
          total={words.length}
          bestStreak={bestWordStreak}
          earnedXp={words.length * 15 + 30}
          bonusLabel="Spelling Set +30 XP Bonus"
          headline="SPELLING CHAMPION!"
          subtitle={`You spelled all ${words.length} ${selectedClass} words and unlocked a +30 XP Grand Bonus!`}
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStartNextWordSet}
            style={{ padding: '0.9rem 1.85rem', borderRadius: '12px', fontSize: '1rem', fontWeight: 700 }}
          >
            <RotateCcw size={17} /> Play Next Word Set
          </button>
        </GrandRewardCard>
      ) : (
        <>
          <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#64748b', marginBottom: '0.85rem' }}>
            {selectedClass} &middot; Word {idx + 1} / {words.length}
          </div>

      {/* Correlated Illustration for KG 1 - Basic 3 (majority of words), or Crisp Icon */}
      {isEarlyGrade(selectedClass) && current.visual ? (
        <div style={{ maxWidth: '220px', margin: '0 auto' }}>
          <QuestionVisual visual={current.visual} compact />
        </div>
      ) : (
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '18px',
            backgroundColor: current.bg,
            color: current.color,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '0.65rem',
          }}
        >
          <WordIcon size={36} />
        </div>
      )}
      <p style={{ margin: '0 0 1.15rem', fontSize: '0.96rem', fontWeight: 600, color: '#334155' }}>
        {current.clue}
      </p>

      {/* Answer Letter Slots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        {current.word.split('').map((_, slotIdx) => {
          const item = picked[slotIdx];
          return (
            <button
              key={slotIdx}
              type="button"
              onClick={() => {
                if (item && !won) setPicked((prev) => prev.filter((p) => p.id !== item.id));
              }}
              style={{
                width: '48px',
                height: '54px',
                borderRadius: '10px',
                border: `2px solid ${won ? '#16a34a' : item ? '#1d4ed8' : '#cbd5e1'}`,
                backgroundColor: won ? '#f0fdf4' : item ? '#eff6ff' : '#f8fafc',
                fontSize: '1.4rem',
                fontWeight: 800,
                color: '#0f172a',
                cursor: item && !won ? 'pointer' : 'default',
                fontFamily: 'inherit',
              }}
            >
              {item ? item.ch : ''}
            </button>
          );
        })}
      </div>

      {/* Big Tappable Scrambled Letters */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        {tiles.map((tile) => {
          const used = picked.some((p) => p.id === tile.id);
          return (
            <button
              key={tile.id}
              type="button"
              disabled={used || won}
              onClick={() => handleTileTap(tile)}
              style={{
                width: '54px',
                height: '58px',
                borderRadius: '12px',
                border: '2px solid #fdba74',
                backgroundColor: used ? '#f1f5f9' : '#fff7ed',
                color: used ? '#cbd5e1' : '#9a3412',
                fontSize: '1.5rem',
                fontWeight: 800,
                cursor: used ? 'default' : 'pointer',
                boxShadow: used ? 'none' : '0 3px 0 #fdba74',
                fontFamily: 'inherit',
              }}
            >
              {tile.ch}
            </button>
          );
        })}
      </div>

      {won ? (
        <div>
          <CorrectReactionBanner streak={wordStreak} xpGain={15} seed={idx} />
          <div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAdvanceWord}
              style={{ padding: '0.85rem 1.85rem', borderRadius: '12px', fontSize: '1rem', fontWeight: 700 }}
            >
              {idx + 1 < words.length ? 'Next Word' : 'Claim Grand Reward'}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={handleHint}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '0.55rem 1rem',
              borderRadius: '999px',
              border: '1px solid #fcd34d',
              backgroundColor: '#fffbeb',
              color: '#b45309',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Lightbulb size={15} /> Next Letter
          </button>
          <button
            type="button"
            onClick={() => setPicked([])}
            className="btn btn-secondary"
            style={{ padding: '0.55rem 1rem', borderRadius: '999px', fontSize: '0.86rem' }}
          >
            <RotateCcw size={14} /> Clear
          </button>
        </div>
      )}
        </>
      )}
    </div>
  );
}

/* ============================================================================
   4. AI TOPIC PICKER (Class Selector + Crisp Lucide Subject Tiles + Custom Topic)
   ============================================================================ */
function AiTopicScreen({ profile, onChangeClass, onCompleteRound, onWeakSpotsChange }) {
  const selectedClass = LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1';
  const [customTopic, setCustomTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [quizData, setQuizData] = useState(null);
  const activeTopicRef = useRef('');
  const nextQuizRef = useRef(null);

  const prefetchNextQuiz = useCallback((topic, cls) => {
    nextQuizRef.current = null;
    generateAiTopicQuiz(topic, cls).then((res) => {
      nextQuizRef.current = res;
    });
  }, []);

  const launchTopic = async (topic) => {
    setLoading(true);
    activeTopicRef.current = topic;
    const res = await generateAiTopicQuiz(topic, selectedClass);
    setQuizData(res);
    setLoading(false);
    // Silently pre-fetch the next unseen set in the background
    prefetchNextQuiz(topic, selectedClass);
  };

  const handleAutoNextRound = async () => {
    if (nextQuizRef.current) {
      const fresh = nextQuizRef.current;
      setQuizData(fresh);
      prefetchNextQuiz(activeTopicRef.current, selectedClass);
    } else {
      await launchTopic(activeTopicRef.current);
    }
  };

  if (quizData) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
          <button
            type="button"
            onClick={() => setQuizData(null)}
            className="btn-link"
            style={{ fontSize: '0.82rem', cursor: 'pointer' }}
          >
            Change Class / Subject
          </button>
        </div>
        <QuizRunner
          key={quizData.questions.map((q) => q.q).join('|')}
          questions={quizData.questions}
          topicLabel={quizData.topicLabel}
          classLabel={selectedClass}
          profile={profile}
          onCompleteRound={onCompleteRound}
          onWeakSpotsChange={onWeakSpotsChange}
          onExit={handleAutoNextRound}
        />
      </div>
    );
  }

  return (
    <div>
      <ClassSelectorBar
        value={selectedClass}
        onChange={onChangeClass}
        disabled={loading}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
          <Brain size={20} color="#1d4ed8" /> Tap a Subject ({selectedClass})
        </h3>
        {loading && (
          <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#1d4ed8' }}>
            Preparing {selectedClass} questions...
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
        {AI_TOPICS.map((t) => {
          const vis = TOPIC_VISUALS[t.id] || { icon: BookOpen, short: t.label, bg: '#f8fafc', border: '#cbd5e1', color: '#0f172a' };
          const Icon = vis.icon;
          return (
            <button
              key={t.id}
              type="button"
              disabled={loading}
              onClick={() => launchTopic(t.id)}
              style={{
                padding: '1.1rem 0.65rem',
                borderRadius: '14px',
                border: `2px solid ${vis.border}`,
                backgroundColor: vis.bg,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.45rem',
                fontFamily: 'inherit',
              }}
            >
              <Icon size={28} color={vis.color} />
              <span style={{ fontWeight: 800, fontSize: '0.94rem', color: '#0f172a' }}>{vis.short}</span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (customTopic.trim()) launchTopic(customTopic.trim());
        }}
        className="inline-game-form"
        style={{ display: 'flex', gap: '0.55rem' }}
      >
        <input
          type="text"
          className="form-control"
          value={customTopic}
          onChange={(e) => setCustomTopic(e.target.value)}
          placeholder="Or type any topic (e.g. Fractions)..."
        />
        <button type="submit" className="btn btn-primary" disabled={loading || !customTopic.trim()}>
          {loading ? 'Loading...' : 'Start'}
        </button>
      </form>
    </div>
  );
}

/* ============================================================================
   MAIN GAMES ARENA (Visual Hub + Clean Icons + Simple Back Navigation)
   ============================================================================ */
export default function Games() {
  const [searchParams] = useSearchParams();
  const initialCompCode = searchParams.get('comp') || '';
  const [activeGame, setActiveGame] = useState(initialCompCode ? 'groups' : null);
  const [profile, setProfile] = useState(loadProfile);
  const [groups, setGroups] = useState(loadGroups);
  const [schools, setSchools] = useState(loadSchools);
  const [weakSpots, setWeakSpots] = useState(loadWeakSpots);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);

  useEffect(() => {
    syncGroupsFromSupabase().then((remote) => {
      if (remote && remote.length > 0) {
        saveGroups(remote);
        setGroups(remote);
      }
    });
    syncSchoolsFromSupabase().then((remoteSchools) => {
      if (remoteSchools && remoteSchools.length > 0) {
        setSchools(remoteSchools);
      }
    });
  }, []);

  useEffect(() => {
    const invited = searchParams.get('group');
    if (invited && invited.toUpperCase() !== profile.groupCode) {
      const res = createOrJoinGroup({ code: invited, name: `Team ${invited.toUpperCase()}` });
      if (res) {
        setProfile(res.profile);
        setGroups(res.groups);
        setActiveGame('groups');
      }
    }
  }, [searchParams, profile.groupCode]);

  const handleCompleteRound = useCallback((payload) => {
    const res = recordGamePoints(payload);
    setProfile(res.profile);
    setGroups(res.groups);
    if (payload?.xpEarned) {
      setSchools(addPointsToSchool(payload.xpEarned));
    }
  }, []);

  const handleJoinSchool = (payload) => {
    const res = joinOrCreateSchool(payload);
    if (res) {
      setProfile(res.profile);
      setSchools(res.schools);
    }
    return res;
  };

  const handleSwitchGroup = (g) => {
    const updated = saveProfile({ ...profile, groupCode: g.code, groupName: g.name });
    setProfile(updated);
  };

  const handleChangeClass = useCallback((nextClass) => {
    setProfile((prev) => saveProfile({ ...prev, schoolClass: nextClass }));
  }, []);

  const handleCreateOrJoin = (payload) => {
    const res = createOrJoinGroup(payload);
    if (res) {
      setProfile(res.profile);
      setGroups(res.groups);
    }
    return res;
  };

  const levelInfo = getLevelInfo(profile.xp || 0);
  const [dailyData, setDailyData] = useState(() => getDailyChallengeQuestions());
  const [loadingDaily, setLoadingDaily] = useState(false);
  const dailyDone = profile.lastDailyDate === dailyData.dateKey;

  const refreshDailyChallenge = useCallback(async (forceNew = false) => {
    setLoadingDaily(true);
    const fresh = await getAiDailyChallenge(forceNew);
    setDailyData(fresh);
    setLoadingDaily(false);
  }, []);

  useEffect(() => {
    if (activeGame === 'daily') {
      refreshDailyChallenge(false);
    }
  }, [activeGame, refreshDailyChallenge]);

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '85vh', paddingBottom: '3rem' }}>
      <SEO pageKey="games" />

      {/* Top Simple Status Bar */}
      <div style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '0.85rem 0' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              {editingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const updated = saveProfile({ ...profile, name: nameDraft.trim() || 'Player' });
                    setProfile(updated);
                    setEditingName(false);
                  }}
                  style={{ display: 'flex', gap: '0.4rem' }}
                >
                  <input
                    type="text"
                    className="form-control"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder="Your name"
                    style={{ padding: '0.35rem 0.65rem', width: '140px' }}
                    autoFocus
                  />
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
                    OK
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingName(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#f1f5f9',
                    border: 'none',
                    borderRadius: '999px',
                    padding: '0.38rem 0.8rem',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    color: '#0f172a',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <User size={14} color="#475569" />
                  <span>{profile.name}</span>
                  <Edit3 size={12} color="#64748b" />
                </button>
              )}

              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#f0fdf4', color: '#15803d', padding: '0.35rem 0.7rem', borderRadius: '999px', fontWeight: 800, fontSize: '0.84rem' }}>
                <GraduationCap size={14} /> {LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1'}
              </span>

              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '0.35rem 0.7rem', borderRadius: '999px', fontWeight: 800, fontSize: '0.84rem' }}>
                <Star size={14} fill="#1d4ed8" /> {profile.xp} XP
              </span>

              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#fffbeb', color: '#b45309', padding: '0.35rem 0.7rem', borderRadius: '999px', fontWeight: 800, fontSize: '0.84rem' }}>
                <Flame size={14} /> {profile.streak}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveGame('groups')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '0.38rem 0.8rem',
                borderRadius: '999px',
                border: '1px solid #c4b5fd',
                backgroundColor: '#f5f3ff',
                color: '#6d28d9',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Users size={14} /> {profile.groupCode}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container" style={{ maxWidth: '880px', paddingTop: '1.5rem' }}>
        {activeGame === null ? (
          <div>
            <InstallGamesAppBanner />

            <div style={{ marginBottom: '1.25rem' }}>
              <h1 style={{ fontSize: '1.75rem', marginBottom: '0.2rem' }}>Tap a Game to Play</h1>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Level {levelInfo.level} {levelInfo.title} &middot; Team: <strong>{profile.groupName}</strong>
              </p>
            </div>

            {/* 5 Big Visual Game Tiles */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.95rem', marginBottom: '2rem' }}>
              {GAME_TILES.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setActiveGame(tile.id)}
                    style={{
                      backgroundColor: tile.bg,
                      border: `2px solid ${tile.border}`,
                      borderRadius: '18px',
                      padding: '1.35rem 0.85rem',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.55rem',
                      boxShadow: `0 4px 0 ${tile.border}`,
                      fontFamily: 'inherit',
                      position: 'relative',
                    }}
                  >
                    {tile.id === 'daily' && dailyDone && (
                      <span style={{ position: 'absolute', top: '10px', right: '10px', color: '#16a34a' }}>
                        <CheckCircle2 size={18} />
                      </span>
                    )}
                    <div
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '14px',
                        backgroundColor: tile.iconBg,
                        color: tile.accent,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={28} />
                    </div>
                    <span style={{ fontSize: '1.08rem', fontWeight: 800, color: '#0f172a' }}>{tile.title}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: tile.accent }}>{tile.sub}</span>
                  </button>
                );
              })}
            </div>

            {/* Smart Weak-Spot Mastery Card (appears when learner has missed questions to master) */}
            {weakSpots.length > 0 && (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  border: '2px solid #fca5a5',
                  borderRadius: '14px',
                  padding: '1rem 1.15rem',
                  marginBottom: '1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Target size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#7f1d1d' }}>
                      Fix Your Weak Spots ({weakSpots.length})
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#991b1b' }}>
                      Practice questions you missed until you master them.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveGame('weakspots')}
                  style={{ backgroundColor: '#dc2626', padding: '0.55rem 1.1rem', fontSize: '0.86rem', borderRadius: '10px' }}
                >
                  Practice Now
                </button>
              </div>
            )}

            {/* Badges */}
            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.15rem' }}>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.75rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Award size={17} color="#1d4ed8" /> My Badges
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {BADGES.map((b) => {
                  const earned = b.check(profile);
                  return (
                    <span
                      key={b.id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '0.4rem 0.75rem',
                        borderRadius: '999px',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        backgroundColor: earned ? '#eff6ff' : '#f1f5f9',
                        color: earned ? '#1d4ed8' : '#94a3b8',
                        border: `1px solid ${earned ? '#bfdbfe' : '#e2e8f0'}`,
                      }}
                    >
                      {earned ? <Star size={13} fill="#1d4ed8" /> : <Lock size={12} />}
                      {b.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: '1rem' }}>
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '0.55rem 1rem',
                  borderRadius: '999px',
                  border: '2px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <ArrowLeft size={16} /> All Games
              </button>
            </div>

            <div
              className="game-board-card"
              style={{
                borderRadius: '18px',
                border: '2px solid #e2e8f0',
                boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
              }}
            >
              {activeGame === 'daily' && (
                <div>
                  {loadingDaily ? (
                    <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748b', fontWeight: 600 }}>
                      Preparing fresh questions...
                    </div>
                  ) : (
                    <QuizRunner
                      key={dailyData.questions.map((q) => q.q).join('|')}
                      questions={dailyData.questions}
                      topicLabel="Daily Challenge"
                      isDaily
                      profile={profile}
                      onCompleteRound={handleCompleteRound}
                      onWeakSpotsChange={setWeakSpots}
                      onExit={() => refreshDailyChallenge(true)}
                    />
                  )}
                </div>
              )}
              {activeGame === 'weakspots' && (
                weakSpots.length > 0 ? (
                  <QuizRunner
                    key={`weak-${weakSpots.length}`}
                    questions={weakSpots.slice(0, 5)}
                    topicLabel="Weak Spot Mastery"
                    isWeakSpotMode
                    profile={profile}
                    onCompleteRound={handleCompleteRound}
                    onWeakSpotsChange={setWeakSpots}
                    onExit={() => setActiveGame(null)}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                    <CheckCircle2 size={42} color="#16a34a" style={{ marginBottom: '0.5rem' }} />
                    <h3>All Weak Spots Mastered!</h3>
                    <p>You cleared every missed question. Great job!</p>
                    <button type="button" className="btn btn-primary" onClick={() => setActiveGame(null)}>
                      Back to Games
                    </button>
                  </div>
                )
              )}
              {activeGame === 'ai' && (
                <AiTopicScreen
                  profile={profile}
                  onChangeClass={handleChangeClass}
                  onCompleteRound={handleCompleteRound}
                  onWeakSpotsChange={setWeakSpots}
                />
              )}
              {activeGame === 'math' && (
                <TapMathGame
                  profile={profile}
                  onChangeClass={handleChangeClass}
                  onCompleteRound={handleCompleteRound}
                />
              )}
              {activeGame === 'spelling' && (
                <TapSpellingGame
                  profile={profile}
                  onChangeClass={handleChangeClass}
                  onCompleteRound={handleCompleteRound}
                />
              )}
              {activeGame === 'groups' && (
                <CompetitionZone
                  profile={profile}
                  groups={groups}
                  schools={schools}
                  initialCompCode={initialCompCode}
                  onSwitchGroup={handleSwitchGroup}
                  onCreateOrJoinGroup={handleCreateOrJoin}
                  onJoinSchool={handleJoinSchool}
                  onCompleteRound={handleCompleteRound}
                  onWeakSpotsChange={setWeakSpots}
                  QuizRunnerComponent={QuizRunner}
                />
              )}
            </div>
          </div>
        )}

        <AdSlot slot="games-below" />
      </div>
    </div>
  );
}
