import React from 'react';
import { Play, Trophy, GraduationCap, Gauge } from 'lucide-react';
import { LEARNER_CLASSES, getSyllabusBandKey } from '../lib/gameAi';
import { GAME_SPEEDS, getAvatarById } from '../lib/gameStorage';

// Short, scannable 2-word Ghana GES syllabus chips (replaces long text paragraphs)
const SHORT_SYLLABUS_CHIPS = {
  lowerPrimary: {
    math: ['Add & Sub', 'Tables 2×–5×', 'Ghana Cedis', 'Shapes'],
    english: ['Phonics', 'Nouns & Verbs', 'Spelling', 'Punctuation'],
    bece: ['Numeracy', 'Our World', 'Basic Science', 'English'],
    science: ['Plants', 'Human Body', 'Water', 'Weather'],
    ghana: ['Ghana Flag', 'Accra', 'Festivals', 'Community'],
    ict: ['Monitor', 'Keyboard', 'Mouse', 'Tech Tools'],
  },
  upperPrimary: {
    math: ['HCF & LCM', 'Fractions', 'Percentages', 'Area'],
    english: ['Grammar', 'Tenses', 'Antonyms', 'Idioms'],
    bece: ['Upper Math', 'Science', '16 Regions', 'Computing'],
    science: ['Body Systems', 'Circuits', 'Matter', 'Solar System'],
    ghana: ['16 Regions', '1957 History', 'Volta River', 'Civics'],
    ict: ['CPU & Storage', 'Shortcuts', 'Spreadsheets', 'Safety'],
  },
  jhs: {
    math: ['Algebra', 'BODMAS', 'Integers', 'Pythagoras'],
    english: ['Concord', 'Figures of Speech', 'Clauses', 'BECE Vocab'],
    bece: ['BECE Math', 'BECE Science', 'Social Studies', 'Computing'],
    science: ['Cells & Osmosis', 'Acids & Bases', 'Ohm’s Law', 'Gravity'],
    ghana: ['1992 Constitution', 'ECOWAS', 'History', 'Resources'],
    ict: ['Binary', 'Excel Formulas', 'Algorithms', 'HTML'],
  },
  shs: {
    math: ['Indices', 'Logarithms', 'Quadratics', 'Trigonometry'],
    english: ['WASSCE Lexis', 'Literary Devices', 'Concord', 'Idioms'],
    bece: ['Core Math', 'Int. Science', 'Social Studies', 'ICT'],
    science: ['Mitosis', 'Mole Concept', 'Newton’s Laws', 'Organic Chem'],
    ghana: ['Rule of Law', 'Democracy', 'Economy', 'Globalization'],
    ict: ['SQL & DBs', 'Networking', 'Encryption', 'Logic'],
  },
};

export function getShortSyllabusChips(schoolClass, subjectKey = 'bece') {
  const band = getSyllabusBandKey(schoolClass);
  const map = SHORT_SYLLABUS_CHIPS[band] || SHORT_SYLLABUS_CHIPS.jhs;
  return map[subjectKey] || map.bece;
}

/**
 * Unified, visual, play-first arcade splash screen for all learning games.
 * Eliminates walls of text and puts class selection, visual flair, and PLAY front and center.
 */
export default function GameLaunchScreen({
  title,
  tagline,
  themeGradient,
  accentColor,
  buttonGradient,
  heroVisual,
  avatarId,
  playerName = '',
  schoolClass,
  onChangeClass,
  gameSpeed,
  onChangeSpeed,
  subjectKey = 'bece',
  highlights = [], // [{ icon: LucideIcon, label: string }]
  bestScore = 0,
  ctaLabel = 'PLAY NOW',
  loading = false,
  loadingLabel = 'Loading...',
  onStart,
  children, // Optional custom picker grid (e.g., Concept Match / Boss Battle subjects)
}) {
  const activeClass = LEARNER_CLASSES.includes(schoolClass) ? schoolClass : 'JHS 1';
  const chips = getShortSyllabusChips(activeClass, subjectKey);
  const avatar = getAvatarById(avatarId);

  return (
    <div style={{ maxWidth: '620px', margin: '0 auto' }}>
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '22px',
          background: themeGradient,
          border: `2px solid ${accentColor}`,
          boxShadow: '0 14px 34px rgba(15, 23, 42, 0.22)',
          padding: '1.35rem 1.25rem 1.5rem',
          color: '#ffffff',
          textAlign: 'center',
        }}
      >
        {/* Subtle decorative glow orbs */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '-45px',
            right: '-35px',
            width: '150px',
            height: '150px',
            borderRadius: '50%',
            background: accentColor,
            opacity: 0.16,
            filter: 'blur(26px)',
            pointerEvents: 'none',
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: '-50px',
            left: '-35px',
            width: '160px',
            height: '160px',
            borderRadius: '50%',
            background: accentColor,
            opacity: 0.14,
            filter: 'blur(28px)',
            pointerEvents: 'none',
          }}
        />

        {/* Top Bar: Inline Class Pill + Personal Best */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '1rem',
          }}
        >
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(15, 23, 42, 0.55)',
              border: '1.5px solid rgba(255, 255, 255, 0.25)',
              borderRadius: '999px',
              padding: '0.3rem 0.4rem 0.3rem 0.75rem',
              fontSize: '0.78rem',
              fontWeight: 800,
              color: '#f8fafc',
            }}
          >
            <GraduationCap size={15} color={accentColor} />
            <span>Class:</span>
            <select
              aria-label="Select your class"
              value={activeClass}
              disabled={loading}
              onChange={(e) => onChangeClass(e.target.value)}
              style={{
                background: '#ffffff',
                color: '#0f172a',
                border: 'none',
                borderRadius: '999px',
                padding: '0.2rem 0.65rem',
                fontWeight: 800,
                fontSize: '0.8rem',
                fontFamily: 'inherit',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {LEARNER_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </label>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: 'rgba(15, 23, 42, 0.58)',
                border: `1.5px solid ${avatar.border}`,
                borderRadius: '999px',
                padding: '0.24rem 0.65rem 0.24rem 0.3rem',
                fontSize: '0.76rem',
                fontWeight: 800,
                color: '#ffffff',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: avatar.bg,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.9rem',
                }}
              >
                {avatar.emoji}
              </span>
              <span>{playerName ? `${playerName}` : avatar.name}</span>
            </span>

            {bestScore > 0 ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: 'rgba(250, 204, 21, 0.18)',
                  border: '1.5px solid rgba(250, 204, 21, 0.55)',
                  color: '#fef08a',
                  borderRadius: '999px',
                  padding: '0.3rem 0.75rem',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                }}
              >
                <Trophy size={14} /> Best: {bestScore} XP
              </span>
            ) : (
              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.14)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  color: '#f8fafc',
                  borderRadius: '999px',
                  padding: '0.28rem 0.7rem',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                }}
              >
                Ghana GES · {activeClass}
              </span>
            )}
          </div>
        </div>

        {/* Center Visual Emblem */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            marginBottom: '0.75rem',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {heroVisual}
        </div>

        {/* Bold Title + Punchy 1-Line Tagline */}
        <h2
          style={{
            position: 'relative',
            zIndex: 2,
            margin: '0 0 0.25rem',
            color: '#ffffff',
            fontSize: '1.65rem',
            fontWeight: 900,
            letterSpacing: '-0.02em',
            textShadow: '0 3px 10px rgba(0, 0, 0, 0.35)',
          }}
        >
          {title}
        </h2>
        <p
          style={{
            position: 'relative',
            zIndex: 2,
            margin: '0 auto 0.95rem',
            maxWidth: '420px',
            color: 'rgba(241, 245, 249, 0.9)',
            fontSize: '0.94rem',
            fontWeight: 600,
          }}
        >
          {tagline}
        </p>

        {/* Compact GES Syllabus Topic Chips (scannable in 1 second) */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '0.4rem',
            marginBottom: highlights.length > 0 ? '1rem' : '1.2rem',
          }}
        >
          {chips.map((chip) => (
            <span
              key={chip}
              style={{
                background: 'rgba(15, 23, 42, 0.42)',
                border: '1px solid rgba(255, 255, 255, 0.22)',
                color: '#f8fafc',
                padding: '0.24rem 0.65rem',
                borderRadius: '999px',
                fontSize: '0.74rem',
                fontWeight: 700,
              }}
            >
              {chip}
            </span>
          ))}
        </div>

        {/* 3 Visual Mechanic Badges */}
        {highlights.length > 0 && (
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'grid',
              gridTemplateColumns: `repeat(${Math.min(3, highlights.length)}, 1fr)`,
              gap: '0.5rem',
              maxWidth: '430px',
              margin: '0 auto 1.25rem',
            }}
          >
            {highlights.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    borderRadius: '12px',
                    padding: '0.55rem 0.4rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Icon size={18} color={accentColor} />
                  <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#ffffff' }}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Optional Regulated Game Speed Selector */}
        {onChangeSpeed && (
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: 'rgba(15, 23, 42, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              borderRadius: '999px',
              padding: '0.28rem 0.35rem 0.28rem 0.75rem',
              marginBottom: '1.15rem',
            }}
          >
            <Gauge size={14} color={accentColor} />
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#e2e8f0', marginRight: '0.2rem' }}>
              Speed:
            </span>
            {GAME_SPEEDS.map((spd) => {
              const active = (gameSpeed || 'normal') === spd.id;
              return (
                <button
                  key={spd.id}
                  type="button"
                  onClick={() => onChangeSpeed(spd.id)}
                  style={{
                    padding: '0.24rem 0.65rem',
                    borderRadius: '999px',
                    border: 'none',
                    background: active ? accentColor : 'transparent',
                    color: active ? '#0f172a' : '#e2e8f0',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {spd.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Arcade PLAY Button (for direct-launch games) */}
        {onStart && (
          <div style={{ position: 'relative', zIndex: 2 }}>
            <button
              type="button"
              disabled={loading}
              onClick={onStart}
              className="hover-lift"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '9px',
                minWidth: '220px',
                padding: '0.95rem 2.2rem',
                borderRadius: '14px',
                border: '2px solid rgba(255, 255, 255, 0.35)',
                background: buttonGradient,
                color: '#ffffff',
                fontSize: '1.08rem',
                fontWeight: 900,
                letterSpacing: '0.03em',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 6px 0 rgba(0, 0, 0, 0.28), 0 10px 22px rgba(0, 0, 0, 0.28)',
                fontFamily: 'inherit',
                opacity: loading ? 0.78 : 1,
              }}
            >
              <Play size={20} fill="#ffffff" />
              {loading ? loadingLabel : ctaLabel}
            </button>
          </div>
        )}

        {/* Optional Subject / Arena Grid directly inside the styled launch stage */}
        {children && (
          <div style={{ position: 'relative', zIndex: 2, marginTop: '0.4rem' }}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
