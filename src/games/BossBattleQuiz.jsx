import React, { useState, useEffect } from 'react';
import {
  Lightbulb,
  RotateCcw,
  Check,
  X,
  Brain,
  CheckCircle2,
  Send,
  Sword,
  Zap,
  Flame,
  Sparkles,
  Heart,
  Volume2,
} from 'lucide-react';
import AdSlot from '../components/AdSlot';
import QuestionVisual from '../components/QuestionVisual';
import {
  CorrectReactionBanner,
  GrandRewardCard,
  triggerCorrectBurst,
} from '../components/GameRewards';
import { playTone } from '../lib/gameAudio';
import { speakText, isSpeechSupported } from '../lib/gameSpeech';
import {
  getAiCoachSummary,
  askAiTutorFollowUp,
} from '../lib/gameAi';
import {
  saveWeakSpotQuestion,
  markWeakSpotMastered,
  getAvatarById,
} from '../lib/gameStorage';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const OPTION_BADGE_COLORS = [
  { bg: '#dbeafe', color: '#1d4ed8' },
  { bg: '#dcfce7', color: '#15803d' },
  { bg: '#fef3c7', color: '#b45309' },
  { bg: '#ede9fe', color: '#6d28d9' },
];

function getBossProfile(topicLabel = '', isWeakSpotMode = false) {
  const lower = String(topicLabel || '').toLowerCase();
  if (isWeakSpotMode) {
    return {
      name: 'Shadow Glitch',
      title: 'Mistake Phantom',
      bg: 'linear-gradient(135deg, #450a0a 0%, #991b1b 60%, #b45309 100%)',
      accent: '#fca5a5',
      glow: 'rgba(239, 68, 68, 0.45)',
      emoji: '👾',
    };
  }
  if (lower.includes('math') || lower.includes('fraction') || lower.includes('algebra')) {
    return {
      name: 'Number Titan',
      title: 'GES Math Boss',
      bg: 'linear-gradient(135deg, #052e16 0%, #15803d 60%, #0d9488 100%)',
      accent: '#86efac',
      glow: 'rgba(34, 197, 94, 0.45)',
      emoji: '🤖',
    };
  }
  if (lower.includes('science') || lower.includes('bio') || lower.includes('chem') || lower.includes('phys')) {
    return {
      name: 'Lab Alchemist',
      title: 'Integrated Science Boss',
      bg: 'linear-gradient(135deg, #083344 0%, #0e7490 60%, #4338ca 100%)',
      accent: '#67e8f9',
      glow: 'rgba(6, 182, 212, 0.45)',
      emoji: '🧪',
    };
  }
  if (lower.includes('english') || lower.includes('grammar') || lower.includes('vocab')) {
    return {
      name: 'Grammar Knight',
      title: 'English Language Boss',
      bg: 'linear-gradient(135deg, #172554 0%, #1d4ed8 60%, #4f46e5 100%)',
      accent: '#93c5fd',
      glow: 'rgba(59, 130, 246, 0.45)',
      emoji: '🛡️',
    };
  }
  if (lower.includes('ghana') || lower.includes('social') || lower.includes('owop') || lower.includes('history')) {
    return {
      name: 'Golden Guardian',
      title: 'Ghana Heritage Boss',
      bg: 'linear-gradient(135deg, #451a03 0%, #b45309 55%, #15803d 100%)',
      accent: '#fde047',
      glow: 'rgba(250, 204, 21, 0.45)',
      emoji: '👑',
    };
  }
  if (lower.includes('ict') || lower.includes('comput')) {
    return {
      name: 'Cyber Golem',
      title: 'Computing & ICT Boss',
      bg: 'linear-gradient(135deg, #1e1b4b 0%, #5b21b6 60%, #0284c7 100%)',
      accent: '#c4b5fd',
      glow: 'rgba(139, 92, 246, 0.45)',
      emoji: '⚡',
    };
  }
  return {
    name: 'Exam Overlord',
    title: 'BECE / WASSCE Boss',
    bg: 'linear-gradient(135deg, #1e1b4b 0%, #7c2d12 55%, #b91c1c 100%)',
    accent: '#fcd34d',
    glow: 'rgba(245, 158, 11, 0.45)',
    emoji: '🐉',
  };
}

export default function BossBattleQuiz({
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
  const boss = getBossProfile(topicLabel, isWeakSpotMode);
  const activeClass = classLabel || profile?.schoolClass || 'JHS 1';
  const firstName = (profile?.name || 'Hero').trim().split(/\s+/)[0];
  const heroAvatar = getAvatarById(profile?.avatarId);
  const tutorHealAmount = 15 + (heroAvatar.extraTutorHeal || 0);

  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [roundStreak, setRoundStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [critBonusXp, setCritBonusXp] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);

  // RPG Battle States
  const [bossHp, setBossHp] = useState(100);
  const [playerHp, setPlayerHp] = useState(100);
  const [battleLog, setBattleLog] = useState(`${boss.name} challenges ${firstName}! Answer fast for a Critical Hit!`);
  const [hitTarget, setHitTarget] = useState(null); // 'boss' | 'player' | 'heal' | null
  const [speedPct, setSpeedPct] = useState(100); // 12-second critical window
  const [fiftyFiftyUsed, setFiftyFiftyUsed] = useState(false);
  const [hiddenIndices, setHiddenIndices] = useState([]);
  const [healedThisQuestion, setHealedThisQuestion] = useState(false);

  // AI Tutor States
  const [followUpInput, setFollowUpInput] = useState('');
  const [tutorReplies, setTutorReplies] = useState([]);
  const [askingTutor, setAskingTutor] = useState(false);

  const current = questions[step];
  const dmgPerHit = Math.ceil(100 / Math.max(1, questions.length));

  // Speed Critical Bar countdown (pauses once answered, respects player's gameSpeed)
  useEffect(() => {
    if (selected !== null || finished) return;
    setSpeedPct(100);
    const start = Date.now();
    const spd = profile?.gameSpeed || 'normal';
    const durationMs = spd === 'slow' ? 18000 : spd === 'fast' ? 8000 : 12000;
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.max(0, Math.round(((durationMs - elapsed) / durationMs) * 100));
      setSpeedPct(pct);
      if (pct <= 0) clearInterval(timer);
    }, 120);
    return () => clearInterval(timer);
  }, [step, selected, finished, profile?.gameSpeed]);

  const handleUseFiftyFifty = () => {
    if (fiftyFiftyUsed || selected !== null || !current?.options) return;
    const wrongIndices = current.options
      .map((_, i) => i)
      .filter((i) => i !== current.answer)
      .sort(() => Math.random() - 0.5);
    setHiddenIndices(wrongIndices.slice(0, 2));
    setFiftyFiftyUsed(true);
    playTone('powerup');
    setBattleLog('50/50 Shield activated! Two decoy answers removed.');
  };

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
      studentClass: activeClass,
    });
    setTutorReplies((prev) => [...prev, { ask: clean, reply }]);
    setAskingTutor(false);

    // Reward learning from a mistake with a Shield Heal (boosted by Lab Alchemist)!
    if (!healedThisQuestion) {
      setHealedThisQuestion(true);
      setPlayerHp((hp) => Math.min(100, hp + tutorHealAmount));
      setHitTarget('heal');
      playTone('heal');
      setBattleLog(`MR. RAY restored ${firstName}’s shield (+${tutorHealAmount} HP)!`);
      setTimeout(() => setHitTarget(null), 500);
    }
  };

  const handleSelect = (idx) => {
    if (selected !== null || hiddenIndices.includes(idx)) return;
    setSelected(idx);

    if (idx === current.answer) {
      const nextStreak = roundStreak + 1;
      const isCrit = speedPct > 0;
      const isSuper = nextStreak >= 3;
      const lionBonus = isCrit || isSuper ? heroAvatar.extraBossCrit || 0 : 0;
      const bonus = (isSuper ? 15 : isCrit ? 10 : 0) + lionBonus;

      setRoundStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrectCount((c) => c + 1);
      setCritBonusXp((x) => x + bonus);

      const damage = isSuper ? dmgPerHit + 12 : isCrit ? dmgPerHit + 6 : dmgPerHit;
      setBossHp((hp) => Math.max(0, hp - damage));
      setHitTarget('boss');
      setTimeout(() => setHitTarget(null), 480);

      if (isSuper) {
        playTone('superAttack');
        setBattleLog(`SUPER ATTACK! ${firstName} dealt ${damage} DMG +${bonus} XP!`);
      } else if (isCrit) {
        playTone('critical');
        setBattleLog(`CRITICAL HIT, ${firstName}! Dealt ${damage} DMG (+${bonus} XP)!`);
      } else {
        playTone('correct');
        setBattleLog(`Nice strike, ${firstName}! Dealt ${damage} DMG to ${boss.name}!`);
      }

      triggerCorrectBurst(nextStreak);

      if (isWeakSpotMode) {
        const updated = markWeakSpotMastered(current.q);
        if (onWeakSpotsChange) onWeakSpotsChange(updated);
      }
    } else {
      setRoundStreak(0);
      setPlayerHp((hp) => Math.max(10, hp - 25));
      setHitTarget('player');
      setTimeout(() => setHitTarget(null), 480);
      playTone('shieldHit');
      setBattleLog(`${boss.name} struck ${firstName} (-25 HP)! Ask MR. RAY below to heal.`);

      const updated = saveWeakSpotQuestion(current, topicLabel);
      if (onWeakSpotsChange) onWeakSpotsChange(updated);
    }
  };

  const handleNext = () => {
    if (step + 1 < questions.length) {
      setStep((s) => s + 1);
      setSelected(null);
      setShowHint(false);
      setHiddenIndices([]);
      setHealedThisQuestion(false);
      setFollowUpInput('');
      setTutorReplies([]);
    } else {
      const baseXp = correctCount * 20;
      const bonus = isDaily ? 50 : correctCount === questions.length ? 30 : 10;
      const totalXp = baseXp + bonus + critBonusXp;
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
    const bossDefeated = bossHp <= 25 || correctCount >= Math.ceil(questions.length * 0.6);
    const coach = getAiCoachSummary({
      correct: correctCount,
      total: questions.length,
      topicLabel,
      streak: profile.streak || 1,
      groupName: profile.groupName || 'your team',
      learnerName: firstName,
    });
    const bonusLabel = isDaily
      ? `Daily Boss +50 XP${critBonusXp > 0 ? ` · +${critBonusXp} Crit` : ''}`
      : bossDefeated
        ? `${boss.name} Defeated!${critBonusXp > 0 ? ` · +${critBonusXp} Crit` : ''}`
        : `Battle Complete +10 XP`;

    return (
      <GrandRewardCard
        learnerName={profile.name || 'Champion'}
        groupName={profile.groupName || 'your team'}
        correct={correctCount}
        total={questions.length}
        bestStreak={bestStreak}
        earnedXp={earnedXp}
        bonusLabel={bonusLabel}
        headline={bossDefeated ? `${boss.name.toUpperCase()} DEFEATED!` : coach.headline}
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
            <Brain size={16} /> MR. RAY Coach
          </div>
          <p style={{ margin: 0, fontSize: '0.92rem', color: '#0f172a' }}>{coach.message}</p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onExit}
          style={{ padding: '0.9rem 1.75rem', fontSize: '1rem', borderRadius: '12px', fontWeight: 700 }}
        >
          <RotateCcw size={17} /> {isWeakSpotMode ? 'Back to Games' : 'Next Boss Battle'}
        </button>

        <AdSlot slot="quiz-results" style={{ marginTop: '1.5rem', marginBottom: 0 }} />
      </GrandRewardCard>
    );
  }

  const hasLongOption = (current?.options || []).some((opt) => String(opt || '').length > 52);

  return (
    <div style={{ maxWidth: '640px', width: '100%', margin: '0 auto' }}>
      {/* COMPACT RPG BOSS BATTLE ARENA HEADER */}
      <div
        style={{
          background: boss.bg,
          borderRadius: '14px',
          padding: '0.52rem 0.72rem',
          color: '#ffffff',
          marginBottom: '0.5rem',
          border: `2px solid ${boss.accent}`,
          boxShadow: `0 5px 14px ${boss.glow}`,
        }}
      >
        {/* Hero vs Boss Health Bars (single compact row) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '0.5rem' }}>
          {/* Hero Side */}
          <div
            className={hitTarget === 'player' ? 'meteor-arena-shake' : ''}
            style={{
              background: hitTarget === 'heal' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(15, 23, 42, 0.45)',
              borderRadius: '10px',
              padding: '0.38rem 0.52rem',
              border: `1.5px solid ${hitTarget === 'player' ? '#ef4444' : hitTarget === 'heal' ? '#4ade80' : 'rgba(255,255,255,0.18)'}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem', fontWeight: 800, marginBottom: '0.22rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <span aria-hidden="true">{getAvatarById(profile?.avatarId).emoji}</span> {profile?.name || 'Hero'}
              </span>
              <span style={{ color: '#7dd3fc', flexShrink: 0 }}>{playerHp} HP</span>
            </div>
            <div style={{ height: '6px', borderRadius: '999px', background: 'rgba(255,255,255,0.18)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${playerHp}%`,
                  height: '100%',
                  background: playerHp <= 35 ? '#ef4444' : 'linear-gradient(90deg, #38bdf8, #4ade80)',
                  transition: 'width 0.35s ease',
                }}
              />
            </div>
          </div>

          {/* Center VS + Round */}
          <div style={{ textAlign: 'center', lineHeight: 1.1 }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'rgba(15,23,42,0.65)',
                border: `1.5px solid ${boss.accent}`,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: boss.accent,
              }}
            >
              <Sword size={13} />
            </div>
            <div style={{ fontSize: '0.64rem', fontWeight: 800, color: '#e2e8f0', marginTop: '2px' }}>
              {step + 1}/{questions.length}
            </div>
          </div>

          {/* Boss Side */}
          <div
            className={hitTarget === 'boss' ? 'meteor-arena-shake' : ''}
            style={{
              background: hitTarget === 'boss' ? 'rgba(250, 204, 21, 0.32)' : 'rgba(15, 23, 42, 0.45)',
              borderRadius: '10px',
              padding: '0.38rem 0.52rem',
              border: `1.5px solid ${hitTarget === 'boss' ? '#facc15' : 'rgba(255,255,255,0.18)'}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem', fontWeight: 800, marginBottom: '0.22rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <span aria-hidden="true">{boss.emoji}</span> {boss.name}
              </span>
              <span style={{ color: '#fca5a5', flexShrink: 0 }}>{bossHp}%</span>
            </div>
            <div style={{ height: '6px', borderRadius: '999px', background: 'rgba(255,255,255,0.18)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${bossHp}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #f97316, #ef4444)',
                  transition: 'width 0.35s ease',
                }}
              />
            </div>
          </div>
        </div>

        {/* Slim Battle Log + Streak + Critical Speed Bar */}
        <div
          style={{
            marginTop: '0.42rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.4rem',
            fontSize: '0.72rem',
            fontWeight: 700,
            color: '#f8fafc',
          }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{battleLog}</span>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
            {roundStreak >= 1 && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', color: '#fde047' }}>
                <Flame size={11} /> {roundStreak}x
              </span>
            )}
            {selected === null && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: speedPct > 0 ? '#fde047' : '#94a3b8' }}>
                <Zap size={11} /> {speedPct > 0 ? `${speedPct}%` : '0%'}
              </span>
            )}
          </div>
        </div>
        {selected === null && (
          <div style={{ height: '3px', borderRadius: '999px', background: 'rgba(255,255,255,0.14)', marginTop: '0.28rem', overflow: 'hidden' }}>
            <div
              style={{
                width: `${speedPct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #f59e0b, #fde047)',
                transition: 'width 0.12s linear',
              }}
            />
          </div>
        )}
      </div>

      {/* Question Card with Inline Hint & 50/50 Pills */}
      <div className="quiz-question-card" style={{ padding: '0.7rem 0.9rem', marginBottom: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.35rem' }}>
          <div className="quiz-question-tag" style={{ marginBottom: 0 }}>
            <span>{topicLabel}</span>
            <span>&middot;</span>
            <span>{activeClass}</span>
          </div>

          {selected === null && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() => speakText(current.q, { rate: 0.92 })}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '0.22rem 0.58rem',
                    borderRadius: '999px',
                    border: '1px solid #bfdbfe',
                    backgroundColor: '#eff6ff',
                    color: '#1d4ed8',
                    fontWeight: 700,
                    fontSize: '0.73rem',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <Volume2 size={12} /> Read
                </button>
              )}
              {current.hint && !showHint && (
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '0.22rem 0.6rem',
                    borderRadius: '999px',
                    border: '1px solid #fcd34d',
                    backgroundColor: '#fffbeb',
                    color: '#b45309',
                    fontWeight: 700,
                    fontSize: '0.73rem',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <Lightbulb size={12} /> Hint
                </button>
              )}
              <button
                type="button"
                disabled={fiftyFiftyUsed}
                onClick={handleUseFiftyFifty}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '0.22rem 0.6rem',
                  borderRadius: '999px',
                  border: `1px solid ${fiftyFiftyUsed ? '#cbd5e1' : '#c4b5fd'}`,
                  backgroundColor: fiftyFiftyUsed ? '#f1f5f9' : '#f5f3ff',
                  color: fiftyFiftyUsed ? '#94a3b8' : '#6d28d9',
                  fontWeight: 700,
                  fontSize: '0.73rem',
                  cursor: fiftyFiftyUsed ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <Sparkles size={12} /> {fiftyFiftyUsed ? '50/50 Used' : '50/50'}
              </button>
            </div>
          )}
        </div>

        {current.visual && <QuestionVisual visual={current.visual} compact />}
        <h3 style={{ margin: 0, fontSize: '1.02rem', lineHeight: 1.35, color: '#0f172a', fontWeight: 700 }}>
          {current.q}
        </h3>

        {selected === null && showHint && current.hint && (
          <div style={{ marginTop: '0.45rem', backgroundColor: '#fffbeb', border: '1.5px solid #fcd34d', borderRadius: '9px', padding: '0.45rem 0.65rem', display: 'flex', alignItems: 'center', gap: '6px', color: '#92400e', fontSize: '0.8rem', fontWeight: 600 }}>
            <Lightbulb size={14} style={{ flexShrink: 0 }} />
            <span>{current.hint}</span>
          </div>
        )}
      </div>

      {/* A/B/C/D Attack Option Cards (2x2 Grid so all 4 options always fit with zero scrolling!) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: hasLongOption ? '1fr' : 'repeat(2, minmax(0, 1fr))',
          gap: '0.48rem',
        }}
      >
        {current.options.map((opt, idx) => {
          const isEliminated = hiddenIndices.includes(idx);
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
              icon = <Check size={17} color="#16a34a" style={{ flexShrink: 0 }} />;
            } else if (idx === selected) {
              stateClass = 'is-wrong';
              badgeBg = '#dc2626';
              badgeColor = '#ffffff';
              icon = <X size={17} color="#dc2626" style={{ flexShrink: 0 }} />;
            } else {
              stateClass = 'is-dimmed';
            }
          } else if (isEliminated) {
            stateClass = 'is-dimmed';
          }

          return (
            <button
              key={`${step}-${idx}`}
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                handleSelect(idx);
              }}
              disabled={selected !== null || isEliminated}
              className={`quiz-option-card ${stateClass}`}
              style={{
                padding: '0.62rem 0.72rem',
                fontSize: '0.9rem',
                minHeight: '50px',
                ...(isEliminated ? { opacity: 0.32, textDecoration: 'line-through' } : {}),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', textAlign: 'left', minWidth: 0 }}>
                <span
                  className="quiz-option-letter"
                  style={{
                    backgroundColor: badgeBg,
                    color: badgeColor,
                    width: '28px',
                    height: '28px',
                    fontSize: '0.82rem',
                    flexShrink: 0,
                  }}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span style={{ lineHeight: 1.25, wordBreak: 'break-word' }}>{opt}</span>
              </div>
              {icon}
            </button>
          );
        })}
      </div>

      {/* Post-Turn Result + AI Tutor Shield Heal */}
      {selected !== null && (
        <div
          style={{
            marginTop: '1.1rem',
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
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#92400e', marginBottom: '0.55rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '5px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Brain size={15} /> Ask MR. RAY to learn &amp; heal
                </span>
                {!healedThisQuestion && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#15803d', background: '#dcfce7', padding: '0.15rem 0.5rem', borderRadius: '999px', fontSize: '0.73rem' }}>
                    <Heart size={11} /> +{tutorHealAmount} Shield HP
                  </span>
                )}
              </div>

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
                  onClick={() => handleAskTutor('Give me a simple everyday Ghana example')}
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
                  MR. RAY is explaining...
                </div>
              )}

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
                  aria-label="Ask MR. RAY"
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
            {step + 1 < questions.length ? 'Next Attack' : 'Claim Boss Victory'}
          </button>
        </div>
      )}
    </div>
  );
}
