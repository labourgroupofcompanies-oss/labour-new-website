import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Flame,
  Star,
  Trophy,
  Crown,
  Award,
  Zap,
  PartyPopper,
  CheckCircle2,
} from 'lucide-react';

const FESTIVE_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6', '#f97316'];
const GOLD_COLORS = ['#fbbf24', '#f59e0b', '#fde047', '#facc15', '#ffffff'];

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Snappy mini-burst when the learner gets a single question right.
 */
export function triggerCorrectBurst(streak = 1) {
  if (prefersReducedMotion()) return;
  const count = streak >= 3 ? 32 : 20;
  confetti({
    particleCount: count,
    startVelocity: streak >= 3 ? 28 : 22,
    origin: { x: 0.5, y: 0.58 },
    colors: streak >= 3 ? GOLD_COLORS.concat(['#10b981', '#3b82f6']) : FESTIVE_COLORS,
  });
}

/**
 * Multi-wave celebratory fireworks when the learner finishes a full set of questions.
 */
export function triggerGrandCelebration(isPerfect = false) {
  if (prefersReducedMotion()) return;
  const timers = [];

  // Wave 1: Dual side cannons
  confetti({
    particleCount: 45,
    startVelocity: 34,
    origin: { x: 0.22, y: 0.65 },
    colors: FESTIVE_COLORS,
  });
  confetti({
    particleCount: 45,
    startVelocity: 34,
    origin: { x: 0.78, y: 0.65 },
    colors: FESTIVE_COLORS,
  });

  // Wave 2: Big center explosion
  timers.push(
    setTimeout(() => {
      confetti({
        particleCount: 70,
        startVelocity: 36,
        origin: { x: 0.5, y: 0.45 },
        colors: FESTIVE_COLORS,
      });
    }, 320)
  );

  // Wave 3: Golden champion shower
  timers.push(
    setTimeout(() => {
      confetti({
        particleCount: isPerfect ? 75 : 45,
        startVelocity: 30,
        origin: { x: 0.5, y: 0.25 },
        colors: isPerfect ? GOLD_COLORS : FESTIVE_COLORS,
      });
    }, 680)
  );

  return () => timers.forEach(clearTimeout);
}

const SINGLE_CHEERS = [
  { title: 'Spot On!', sub: 'You nailed that one!' },
  { title: 'Brilliant!', sub: 'Keep that energy going!' },
  { title: 'Awesome Job!', sub: 'Your brain is shining!' },
  { title: 'Super Smart!', sub: 'Right on target!' },
  { title: 'Way To Go!', sub: 'You are doing great!' },
];

const STREAK_CHEERS = [
  { title: 'On Fire!', sub: 'Nothing can stop you now!' },
  { title: 'Unstoppable!', sub: 'What an amazing streak!' },
  { title: 'Genius Mode!', sub: 'You are flying through these!' },
  { title: 'Superstar!', sub: 'Keep the combo alive!' },
];

export function getCorrectReaction(streak = 1, seed = 0) {
  const safeStreak = Math.max(1, streak);
  if (safeStreak >= 3) {
    const pick = STREAK_CHEERS[(safeStreak + seed) % STREAK_CHEERS.length];
    return {
      ...pick,
      badge: `${safeStreak}x Streak!`,
      tier: 'hot',
    };
  }
  if (safeStreak === 2) {
    return {
      title: '2 in a Row!',
      sub: 'Great momentum — keep rolling!',
      badge: '2x Streak',
      tier: 'warm',
    };
  }
  const pick = SINGLE_CHEERS[Math.abs(seed) % SINGLE_CHEERS.length];
  return {
    ...pick,
    badge: null,
    tier: 'nice',
  };
}

/**
 * Reaction reward banner shown immediately when the learner answers correctly.
 */
export function CorrectReactionBanner({
  streak = 1,
  xpGain = 20,
  seed = 0,
  compact = false,
}) {
  const reaction = getCorrectReaction(streak, seed);
  const isHot = reaction.tier === 'hot';
  const isWarm = reaction.tier === 'warm';

  const theme = isHot
    ? {
        bg: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 55%, #ffedd5 100%)',
        border: '#f59e0b',
        iconBg: '#f59e0b',
        titleColor: '#92400e',
        subColor: '#b45309',
      }
    : isWarm
      ? {
          bg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
          border: '#10b981',
          iconBg: '#10b981',
          titleColor: '#065f46',
          subColor: '#047857',
        }
      : {
          bg: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
          border: '#22c55e',
          iconBg: '#16a34a',
          titleColor: '#14532d',
          subColor: '#166534',
        };

  if (compact) {
    return (
      <div
        className="reward-reaction-pop"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          padding: '0.35rem 0.85rem',
          borderRadius: '999px',
          background: theme.bg,
          border: `2px solid ${theme.border}`,
          boxShadow: '0 4px 12px rgba(16, 185, 129, 0.18)',
          fontWeight: 800,
          fontSize: '0.88rem',
          color: theme.titleColor,
        }}
      >
        {isHot ? <Flame size={16} color="#ea580c" fill="#f59e0b" /> : <Sparkles size={15} color={theme.iconBg} />}
        <span>{reaction.title}</span>
        {reaction.badge && (
          <span
            style={{
              backgroundColor: theme.iconBg,
              color: '#ffffff',
              padding: '0.1rem 0.45rem',
              borderRadius: '999px',
              fontSize: '0.74rem',
            }}
          >
            {reaction.badge}
          </span>
        )}
        {xpGain > 0 && (
          <span
            style={{
              backgroundColor: '#fef3c7',
              color: '#b45309',
              border: '1px solid #fcd34d',
              padding: '0.08rem 0.45rem',
              borderRadius: '999px',
              fontSize: '0.76rem',
            }}
          >
            +{xpGain} XP
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className="reward-reaction-pop"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.65rem',
        padding: '0.75rem 0.95rem',
        borderRadius: '14px',
        background: theme.bg,
        border: `2px solid ${theme.border}`,
        marginBottom: '0.85rem',
        boxShadow: '0 6px 16px rgba(22, 163, 74, 0.14)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <div
          className="reward-icon-bounce"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '12px',
            backgroundColor: theme.iconBg,
            color: '#ffffff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 3px 8px rgba(0, 0, 0, 0.12)',
          }}
        >
          {isHot ? <Flame size={20} fill="#fde047" /> : isWarm ? <Zap size={20} fill="#ffffff" /> : <Sparkles size={20} />}
        </div>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontWeight: 900, fontSize: '1rem', color: theme.titleColor, lineHeight: 1.15 }}>
            {reaction.title}
          </div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: theme.subColor }}>
            {reaction.sub}
          </div>
        </div>
      </div>

      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
        {reaction.badge && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              padding: '0.26rem 0.6rem',
              borderRadius: '999px',
              backgroundColor: theme.iconBg,
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '0.78rem',
            }}
          >
            <Flame size={13} /> {reaction.badge}
          </span>
        )}
        {xpGain > 0 && (
          <span
            className="reward-xp-pill"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              padding: '0.28rem 0.65rem',
              borderRadius: '999px',
              backgroundColor: '#fef3c7',
              border: '1.5px solid #f59e0b',
              color: '#92400e',
              fontWeight: 900,
              fontSize: '0.82rem',
            }}
          >
            <Star size={13} fill="#f59e0b" color="#f59e0b" /> +{xpGain} XP
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Grand Celebration Card shown when the learner finishes a full set of questions.
 */
export function GrandRewardCard({
  learnerName = 'Champion',
  groupName = 'your team',
  correct = 0,
  total = 5,
  bestStreak = 0,
  earnedXp = 0,
  bonusLabel = 'Set Complete Bonus',
  headline = '',
  subtitle = '',
  children,
}) {
  const safeTotal = Math.max(1, total);
  const ratio = correct / safeTotal;
  const isPerfect = total > 0 && correct >= total;
  const isGreat = ratio >= 0.6;
  const stars = isPerfect ? 3 : isGreat ? 2 : 1;

  const tierConfig = isPerfect
    ? {
        badgeTitle: 'GRAND CHAMPION!',
        defaultSub: `Flawless set, ${learnerName}! Every single answer was spot on!`,
        Icon: Crown,
        gradient: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 45%, #ffedd5 100%)',
        border: '#f59e0b',
        iconBg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        titleColor: '#92400e',
      }
    : isGreat
      ? {
          badgeTitle: 'SUPERSTAR FINISH!',
          defaultSub: `Awesome work, ${learnerName}! You crushed this set!`,
          Icon: Trophy,
          gradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 50%, #e0e7ff 100%)',
          border: '#3b82f6',
          iconBg: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
          titleColor: '#1e3a8a',
        }
      : {
          badgeTitle: 'SET COMPLETE!',
          defaultSub: `Way to stick with it, ${learnerName}! Every round makes you stronger!`,
          Icon: Award,
          gradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #ccfbf1 100%)',
          border: '#10b981',
          iconBg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          titleColor: '#065f46',
        };

  const HeroIcon = tierConfig.Icon;

  useEffect(() => {
    const cancel = triggerGrandCelebration(isPerfect);
    return () => {
      if (typeof cancel === 'function') cancel();
    };
  }, [isPerfect]);

  return (
    <div style={{ textAlign: 'center', maxWidth: '540px', margin: '0 auto', padding: '0.5rem 0 1rem' }}>
      <div
        className="grand-reward-stage"
        style={{
          background: tierConfig.gradient,
          border: `2.5px solid ${tierConfig.border}`,
          borderRadius: '22px',
          padding: '1.65rem 1.25rem 1.4rem',
          marginBottom: '1.15rem',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 14px 32px rgba(15, 23, 42, 0.1)',
        }}
      >
        {/* Festive ribbon pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '0.28rem 0.85rem',
            borderRadius: '999px',
            backgroundColor: 'rgba(255, 255, 255, 0.88)',
            border: `1.5px solid ${tierConfig.border}`,
            color: tierConfig.titleColor,
            fontWeight: 900,
            fontSize: '0.78rem',
            letterSpacing: '0.06em',
            marginBottom: '0.9rem',
          }}
        >
          <PartyPopper size={14} /> {tierConfig.badgeTitle}
        </div>

        {/* Clickable animated trophy/crown — kids can tap it to pop more confetti! */}
        <div style={{ marginBottom: '0.8rem' }}>
          <button
            type="button"
            onClick={() => triggerGrandCelebration(isPerfect)}
            title="Tap to celebrate again!"
            aria-label="Celebrate with more confetti"
            className="grand-trophy-hero"
            style={{
              width: '86px',
              height: '86px',
              borderRadius: '24px',
              border: '3px solid rgba(255, 255, 255, 0.9)',
              background: tierConfig.iconBg,
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 10px 24px rgba(15, 23, 42, 0.2)',
            }}
          >
            <HeroIcon size={44} />
          </button>
        </div>

        {/* Staggered Gold Stars */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '0.75rem' }}>
          {[1, 2, 3].map((n) => {
            const active = n <= stars;
            return (
              <span
                key={n}
                className={active ? `grand-star-pop grand-star-delay-${n}` : ''}
                style={{ display: 'inline-flex' }}
              >
                <Star
                  size={n === 2 ? 42 : 34}
                  color={active ? '#f59e0b' : '#cbd5e1'}
                  fill={active ? '#fbbf24' : 'rgba(255,255,255,0.6)'}
                />
              </span>
            );
          })}
        </div>

        <h2 style={{ margin: '0 0 0.3rem', fontSize: '1.5rem', color: '#0f172a', fontWeight: 900 }}>
          {headline || tierConfig.badgeTitle}
        </h2>
        <p style={{ margin: '0 0 1rem', fontSize: '0.94rem', color: '#334155', fontWeight: 600 }}>
          {subtitle || tierConfig.defaultSub}
        </p>

        {/* Big Shimmering Grand XP Reward Badge */}
        <div
          className="grand-xp-banner"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '0.6rem 1.25rem',
            borderRadius: '999px',
            backgroundColor: '#ffffff',
            border: `2px solid ${tierConfig.border}`,
            boxShadow: '0 6px 16px rgba(15, 23, 42, 0.08)',
            marginBottom: '1rem',
          }}
        >
          <Sparkles size={18} color="#f59e0b" />
          <span style={{ fontSize: '1.22rem', fontWeight: 900, color: '#1d4ed8' }}>
            +{earnedXp} XP
          </span>
          <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#475569' }}>
            for {groupName}
          </span>
        </div>

        {/* Stat Chips */}
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '0.35rem 0.75rem',
              borderRadius: '999px',
              backgroundColor: 'rgba(255, 255, 255, 0.85)',
              color: '#0f172a',
              fontWeight: 800,
              fontSize: '0.82rem',
            }}
          >
            <CheckCircle2 size={14} color="#16a34a" /> {correct} / {total} Correct
          </span>
          {bestStreak >= 2 && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '0.35rem 0.75rem',
                borderRadius: '999px',
                backgroundColor: 'rgba(255, 255, 255, 0.85)',
                color: '#b45309',
                fontWeight: 800,
                fontSize: '0.82rem',
              }}
            >
              <Flame size={14} color="#ea580c" /> Best Streak: {bestStreak}x
            </span>
          )}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '0.35rem 0.75rem',
              borderRadius: '999px',
              backgroundColor: 'rgba(255, 255, 255, 0.85)',
              color: '#6d28d9',
              fontWeight: 800,
              fontSize: '0.82rem',
            }}
          >
            <Sparkles size={14} color="#7c3aed" /> {bonusLabel}
          </span>
        </div>

        <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
          Tap the trophy anytime for more confetti!
        </div>
      </div>

      {children}
    </div>
  );
}
