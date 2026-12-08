import React, { useState, useEffect, useCallback } from 'react';
import {
  Layers,
  Eye,
  Clock,
  Flame,
  RotateCcw,
  Star,
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  Monitor,
  GraduationCap,
  CheckCircle2,
} from 'lucide-react';
import { GrandRewardCard, triggerCorrectBurst } from '../components/GameRewards';
import GameLaunchScreen from './GameLaunchScreen';
import { playTone } from '../lib/gameAudio';
import {
  LEARNER_CLASSES,
  getSyllabusBandKey,
  getGhanaSyllabusFocus,
  generateAiConceptPairs,
} from '../lib/gameAi';
import { getAvatarById } from '../lib/gameStorage';

const SUBJECTS = [
  { id: 'science', label: 'Science', icon: FlaskConical, bg: '#ecfeff', border: '#67e8f9', color: '#0e7490' },
  { id: 'ghana', label: 'Ghana / OWOP', icon: Globe, bg: '#fffbeb', border: '#fcd34d', color: '#b45309' },
  { id: 'math', label: 'Mathematics', icon: Calculator, bg: '#f0fdf4', border: '#86efac', color: '#15803d' },
  { id: 'english', label: 'English', icon: BookOpen, bg: '#eff6ff', border: '#93c5fd', color: '#1d4ed8' },
  { id: 'ict', label: 'Computing', icon: Monitor, bg: '#f5f3ff', border: '#c4b5fd', color: '#6d28d9' },
];

// Ghana GES / NaCCA Syllabus Concept Pairs by Class Band & Subject
const CONCEPT_PAIR_BANKS = {
  lowerPrimary: {
    science: [
      ['Roots', 'Absorb water'],
      ['Eyes', 'Used for seeing'],
      ['Heart', 'Pumps blood'],
      ['Sun', 'Gives light & heat'],
      ['Fish', 'Lives in water'],
      ['Lungs', 'Help us breathe'],
    ],
    ghana: [
      ['Accra', 'Capital of Ghana'],
      ['Red on Flag', 'Blood of forefathers'],
      ['Gold on Flag', 'Mineral wealth'],
      ['Green on Flag', 'Rich forests'],
      ['Black Star', 'African freedom'],
      ['March 6', 'Independence Day'],
    ],
    math: [
      ['4 + 5', '9'],
      ['10 − 3', '7'],
      ['2 × 5', '10'],
      ['Half of 12', '6'],
      ['Triangle', '3 sides'],
      ['1 ten + 6 ones', '16'],
    ],
    english: [
      ['Noun', 'Naming word'],
      ['Verb', 'Action word'],
      ['Big ↔ ?', 'Small (Opposite)'],
      ['Happy ↔ ?', 'Glad (Same)'],
      ['Past of "go"', 'Went'],
      ['Plural of "box"', 'Boxes'],
    ],
    ict: [
      ['Monitor', 'Shows pictures'],
      ['Keyboard', 'Used for typing'],
      ['Mouse', 'Clicks & points'],
      ['Speaker', 'Plays sound'],
      ['Printer', 'Prints on paper'],
      ['Phone', 'Makes calls'],
    ],
  },
  upperPrimary: {
    science: [
      ['Photosynthesis', 'Plants make food'],
      ['Evaporation', 'Liquid to gas'],
      ['Magnet', 'Attracts iron'],
      ['Herbivore', 'Eats only plants'],
      ['Water Boils', '100°C'],
      ['Chlorophyll', 'Green leaf pigment'],
    ],
    ghana: [
      ['Ashanti Capital', 'Kumasi'],
      ['Oti Capital', 'Dambai'],
      ['Northern Capital', 'Tamale'],
      ['Volta Capital', 'Ho'],
      ['Akosombo Dam', 'Volta River'],
      ['1957', 'Ghana Independence'],
    ],
    math: [
      ['1/2 as %', '50%'],
      ['0.25 as fraction', '1/4'],
      ['HCF of 12 & 18', '6'],
      ['LCM of 4 & 6', '12'],
      ['Area 6cm × 4cm', '24 cm²'],
      ['8 × 7', '56'],
    ],
    english: [
      ['Adjective', 'Describes a noun'],
      ['Adverb', 'Describes a verb'],
      ['Antonym of Bold', 'Timid'],
      ['Past of "teach"', 'Taught'],
      ['Pronoun', 'Replaces a noun'],
      ['Question Mark', 'Ends a question'],
    ],
    ict: [
      ['CPU', 'Brain of computer'],
      ['Ctrl + C', 'Copy text'],
      ['Ctrl + V', 'Paste text'],
      ['Spreadsheet', 'Rows & columns'],
      ['USB Flash', 'Storage device'],
      ['Password', 'Keeps account safe'],
    ],
  },
  jhs: {
    science: [
      ['Cell', 'Basic unit of life'],
      ['Osmosis', 'Water via membrane'],
      ['Ohm’s Law', 'V = I × R'],
      ['Acid + Base', 'Salt + Water'],
      ['CO₂ Gas', 'Used in photosynthesis'],
      ['Gravity', 'Pulls toward Earth'],
    ],
    ghana: [
      ['1992', '4th Republic Constitution'],
      ['ECOWAS', 'West African bloc'],
      ['Kwame Nkrumah', 'First President'],
      ['16 Regions', 'Ghana admin regions'],
      ['Lake Bosomtwe', 'Meteorite crater lake'],
      ['Cocoa', 'Top export crop'],
    ],
    math: [
      ['√144', '12'],
      ['2x + 4 = 14', 'x = 5'],
      ['3² + 4²', '25'],
      ['Angles in △', '180°'],
      ['3/4 as %', '75%'],
      ['(−5) + 9', '4'],
    ],
    english: [
      ['Simile', 'Uses "like" or "as"'],
      ['Metaphor', 'Direct comparison'],
      ['Concord', 'Subject-verb agreement'],
      ['Generous ↔ ?', 'Stingy (Antonym)'],
      ['Passive Voice', 'Action done to subject'],
      ['Alliteration', 'Repeated initial sound'],
    ],
    ict: [
      ['Binary 101', 'Decimal 5'],
      ['=SUM(A1:A5)', 'Excel total formula'],
      ['Algorithm', 'Step-by-step logic'],
      ['HTML', 'Web page structure'],
      ['Phishing', 'Fake scam message'],
      ['RAM', 'Temporary memory'],
    ],
  },
  shs: {
    science: [
      ['Mitosis', '2 identical cells'],
      ['Meiosis', 'Produces gametes'],
      ['NaCl', 'Sodium chloride'],
      ['F = ma', 'Newton’s 2nd Law'],
      ['Catalyst', 'Speeds up reaction'],
      ['pH < 7', 'Acidic solution'],
    ],
    ghana: [
      ['Rule of Law', 'Equality before law'],
      ['Executive', 'Implements laws'],
      ['Legislature', 'Makes laws (Parliament)'],
      ['Judiciary', 'Interprets laws'],
      ['GDP', 'Total national output'],
      ['ECOWAS HQ', 'Abuja, Nigeria'],
    ],
    math: [
      ['log₁₀(1000)', '3'],
      ['sin 30°', '1/2'],
      ['tan 45°', '1'],
      ['2⁵', '32'],
      ['x² − 16 = 0 (x>0)', 'x = 4'],
      ['Gradient m', '(y₂−y₁)/(x₂−x₁)'],
    ],
    english: [
      ['Irony', 'Opposite of expected'],
      ['Hyperbole', 'Deliberate exaggeration'],
      ['Personification', 'Human traits to objects'],
      ['Oxymoron', 'Contradictory pair'],
      ['Pragmatic', 'Practical & realistic'],
      ['Ephemeral', 'Short-lived'],
    ],
    ict: [
      ['Primary Key', 'Unique table record ID'],
      ['SQL SELECT', 'Queries database rows'],
      ['IP Address', 'Device network address'],
      ['Firewall', 'Blocks unauthorized traffic'],
      ['Encryption', 'Scrambles secret data'],
      ['LAN', 'Local Area Network'],
    ],
  },
};

function buildDeck(pairs) {
  const cards = [];
  pairs.forEach(([left, right], idx) => {
    cards.push({ id: `L-${idx}`, pairId: idx, side: 'Concept', text: left, matched: false });
    cards.push({ id: `R-${idx}`, pairId: idx, side: 'Match', text: right, matched: false });
  });
  return cards.sort(() => Math.random() - 0.5);
}

export default function ConceptMatchGame({
  profile,
  onChangeClass,
  onCompleteRound,
  ClassSelectorBar,
}) {
  const selectedClass = LEARNER_CLASSES.includes(profile.schoolClass)
    ? profile.schoolClass
    : 'JHS 1';
  const firstName = (profile.name || 'Champion').trim().split(/\s+/)[0];
  const avatar = getAvatarById(profile.avatarId);
  const bandKey = getSyllabusBandKey(selectedClass);

  const [subjectId, setSubjectId] = useState(null); // null -> subject picker
  const [loadingPairs, setLoadingPairs] = useState(false);
  const [deck, setDeck] = useState([]);
  const [flippedIds, setFlippedIds] = useState([]);
  const [locking, setLocking] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const [peekUsed, setPeekUsed] = useState(false);

  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);

  const startSubject = useCallback(
    async (subId) => {
      setLoadingPairs(true);
      const aiRes = await generateAiConceptPairs(selectedClass, subId);
      const band = CONCEPT_PAIR_BANKS[bandKey] || CONCEPT_PAIR_BANKS.jhs;
      const pairs = aiRes?.pairs?.length === 6 ? aiRes.pairs : band[subId] || band.science;
      setSubjectId(subId);
      setDeck(buildDeck(pairs));
      setFlippedIds([]);
      setLocking(false);
      setPeeking(false);
      setPeekUsed(false);
      setMoves(0);
      setMatches(0);
      setCombo(0);
      setBestCombo(0);
      setScore(0);
      setElapsed(0);
      setFinished(false);
      setLoadingPairs(false);
      playTone('powerup');
    },
    [bandKey, selectedClass]
  );

  // Reset to subject picker when class changes
  useEffect(() => {
    setSubjectId(null);
    setFinished(false);
  }, [selectedClass]);

  // Live timer while playing
  useEffect(() => {
    if (!subjectId || finished) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [subjectId, finished]);

  const handlePeek = () => {
    if (peekUsed || locking || finished) return;
    setPeekUsed(true);
    setPeeking(true);
    playTone('powerup');
    setTimeout(() => setPeeking(false), 2200);
  };

  const handleCardTap = (card) => {
    if (locking || peeking || finished || card.matched) return;
    if (flippedIds.includes(card.id)) return;

    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setLocking(true);
      setMoves((m) => m + 1);

      const first = deck.find((c) => c.id === nextFlipped[0]);
      const second = deck.find((c) => c.id === nextFlipped[1]);

      if (first && second && first.pairId === second.pairId) {
        const nextCombo = combo + 1;
        const mult = nextCombo >= 3 ? 3 : nextCombo >= 2 ? 2 : 1;
        const gain = 20 * mult;
        const nextMatches = matches + 1;
        const nextScore = score + gain;

        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));
        setMatches(nextMatches);
        setScore(nextScore);

        playTone(nextCombo >= 2 ? 'streak' : 'correct');
        triggerCorrectBurst(nextCombo);

        setTimeout(() => {
          setDeck((prev) =>
            prev.map((c) => (c.pairId === first.pairId ? { ...c, matched: true } : c))
          );
          setFlippedIds([]);
          setLocking(false);

          // All 6 pairs matched!
          if (nextMatches >= 6) {
            const speedBonus = elapsed <= 35 ? 30 : elapsed <= 55 ? 15 : 5;
            const totalXp = nextScore + speedBonus;
            setScore(totalXp);
            setFinished(true);
            playTone('grandWin');
            onCompleteRound({
              xpEarned: totalXp,
              correct: 6,
              answered: Math.max(6, moves + 1),
              gameKey: 'match',
            });
          }
        }, 360);
      } else {
        setCombo(0);
        playTone('wrong');
        setTimeout(() => {
          setFlippedIds([]);
          setLocking(false);
        }, 720);
      }
    }
  };

  const activeSubject = SUBJECTS.find((s) => s.id === subjectId);
  const syllabus = getGhanaSyllabusFocus(selectedClass, subjectId || 'science');

  // 1. SUBJECT PICKER SCREEN
  if (!subjectId) {
    return (
      <GameLaunchScreen
        title="Concept Match Arena"
        tagline="Pick a subject and flip matching syllabus pairs for 3x XP!"
        themeGradient="linear-gradient(145deg, #083344 0%, #0e7490 52%, #1d4ed8 100%)"
        accentColor="#67e8f9"
        buttonGradient="linear-gradient(90deg, #06b6d4, #2563eb)"
        avatarId={profile.avatarId}
        playerName={firstName}
        schoolClass={selectedClass}
        onChangeClass={onChangeClass}
        subjectKey="science"
        bestScore={profile.highScores?.match || 0}
        loading={loadingPairs}
        highlights={[
          { icon: Layers, label: '6 Pairs' },
          { icon: Eye, label: '2s Peek' },
          { icon: Flame, label: '3x Combos' },
        ]}
        heroVisual={
          <div className="animate-float" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '54px',
                height: '66px',
                borderRadius: '12px',
                background: '#ffffff',
                color: '#0e7490',
                border: '2px solid #67e8f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '1.25rem',
                transform: 'rotate(-7deg)',
                boxShadow: '0 8px 18px rgba(0,0,0,0.28)',
              }}
            >
              H₂O
            </div>
            <div
              style={{
                width: '54px',
                height: '66px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #22c55e, #15803d)',
                color: '#ffffff',
                border: '2px solid #86efac',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '0.78rem',
                transform: 'rotate(7deg)',
                boxShadow: '0 8px 18px rgba(0,0,0,0.28)',
              }}
            >
              WATER
            </div>
          </div>
        }
      >
        {loadingPairs && (
          <div style={{ marginBottom: '0.65rem', fontSize: '0.84rem', fontWeight: 800, color: '#fef08a' }}>
            Generating fresh {selectedClass} MR. RAY concept pairs...
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.6rem', marginTop: '0.25rem' }}>
          {SUBJECTS.map((sub) => {
            const Icon = sub.icon;
            return (
              <button
                key={sub.id}
                type="button"
                disabled={loadingPairs}
                onClick={() => startSubject(sub.id)}
                className="hover-lift"
                style={{
                  padding: '0.85rem 0.5rem',
                  borderRadius: '14px',
                  border: `2px solid ${sub.border}`,
                  backgroundColor: sub.bg,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.35rem',
                  boxShadow: '0 4px 0 rgba(0,0,0,0.2)',
                  fontFamily: 'inherit',
                }}
              >
                <Icon size={24} color={sub.color} />
                <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#0f172a' }}>{sub.label}</span>
              </button>
            );
          })}
        </div>
      </GameLaunchScreen>
    );
  }

  // 2. FINISHED SUMMARY SCREEN
  if (finished) {
    const stars = moves <= 9 ? 3 : moves <= 13 ? 2 : 1;
    return (
      <div style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center' }}>
        <GrandRewardCard
          learnerName={profile.name || 'Champion'}
          groupName={profile.groupName || 'your team'}
          correct={6}
          total={6}
          bestStreak={bestCombo}
          earnedXp={score}
          bonusLabel={`${stars}/3 Stars · ${elapsed}s · ${moves} Moves`}
          headline={stars === 3 ? `MEMORY MASTER, ${firstName.toUpperCase()}!` : `GREAT MATCHING, ${firstName.toUpperCase()}!`}
          subtitle={`You matched all 6 ${selectedClass} ${activeSubject?.label} pairs in ${moves} moves (${elapsed}s)!`}
        >
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem', marginBottom: '1rem' }}>
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                size={28}
                color={n <= stars ? '#eab308' : '#cbd5e1'}
                fill={n <= stars ? '#facc15' : 'none'}
              />
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={loadingPairs}
              onClick={() => startSubject(subjectId)}
              style={{ padding: '0.85rem 1.45rem', borderRadius: '12px', fontWeight: 700 }}
            >
              <RotateCcw size={16} /> {loadingPairs ? 'Refreshing MR. RAY Pairs...' : 'Play Again'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSubjectId(null)}
              style={{ padding: '0.85rem 1.3rem', borderRadius: '12px', fontWeight: 700 }}
            >
              Change Subject
            </button>
          </div>
        </GrandRewardCard>
      </div>
    );
  }

  // 3. LIVE MATCHING BOARD
  return (
    <div style={{ maxWidth: '620px', width: '100%', height: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* HUD */}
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
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
          <span style={{ color: '#0e7490', background: '#ecfeff', padding: '0.24rem 0.65rem', borderRadius: '999px', fontSize: '0.76rem' }}>
            <GraduationCap size={13} style={{ verticalAlign: '-2px' }} /> {selectedClass} · {activeSubject?.label}
          </span>
          <button
            type="button"
            onClick={() => setSubjectId(null)}
            className="btn-link"
            style={{ fontSize: '0.78rem', cursor: 'pointer' }}
          >
            Switch
          </button>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#334155' }}>
            <Clock size={14} /> {elapsed}s
          </span>
          <span style={{ color: '#64748b' }}>Moves: {moves}</span>
          {combo >= 2 && (
            <span style={{ color: '#ea580c', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
              <Flame size={14} /> {combo}x
            </span>
          )}
          <span style={{ color: '#1d4ed8' }}>+{score} XP</span>
        </div>
      </div>

      {/* Action Bar: Progress + Peek Power-Up */}
      <div style={{ flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.55rem' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569' }}>
          Matched: <strong>{matches} / 6</strong> &middot; {syllabus.bandLabel}
        </span>

        <button
          type="button"
          disabled={peekUsed || peeking}
          onClick={handlePeek}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '0.38rem 0.8rem',
            borderRadius: '999px',
            border: `1.5px solid ${peekUsed ? '#cbd5e1' : '#7dd3fc'}`,
            backgroundColor: peekUsed ? '#f1f5f9' : '#e0f2fe',
            color: peekUsed ? '#94a3b8' : '#0369a1',
            fontWeight: 800,
            fontSize: '0.78rem',
            cursor: peekUsed ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <Eye size={14} /> {peeking ? 'Peeking...' : peekUsed ? 'Peek Used' : '2s Peek Power-Up'}
        </button>
      </div>

      {/* 3x4 / 4x3 Card Grid */}
      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.52rem',
          alignContent: 'start',
        }}
      >
        {deck.map((card) => {
          const isRevealed = peeking || card.matched || flippedIds.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardTap(card)}
              disabled={card.matched}
              style={{
                minHeight: '78px',
                padding: '0.48rem 0.42rem',
                borderRadius: '14px',
                border: `2px solid ${
                  card.matched
                    ? '#16a34a'
                    : isRevealed
                      ? '#2563eb'
                      : '#cbd5e1'
                }`,
                background: card.matched
                  ? '#f0fdf4'
                  : isRevealed
                    ? '#ffffff'
                    : 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                color: card.matched ? '#15803d' : isRevealed ? '#0f172a' : '#f8fafc',
                cursor: card.matched ? 'default' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.3rem',
                boxShadow: isRevealed ? '0 3px 10px rgba(15,23,42,0.08)' : '0 4px 0 #0f172a',
                fontFamily: 'inherit',
                transition: 'transform 0.16s ease, background 0.16s ease',
              }}
            >
              {isRevealed ? (
                <>
                  <span
                    style={{
                      fontSize: '0.64rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: card.matched ? '#16a34a' : card.side === 'Concept' ? '#1d4ed8' : '#7c3aed',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                    }}
                  >
                    {card.matched && <CheckCircle2 size={11} />}
                    {card.side}
                  </span>
                  <span style={{ fontSize: '0.86rem', fontWeight: 800, lineHeight: 1.28, textAlign: 'center' }}>
                    {card.text}
                  </span>
                </>
              ) : (
                <>
                  <span aria-hidden="true" style={{ fontSize: '1.35rem', lineHeight: 1 }}>
                    {avatar.emoji}
                  </span>
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#94a3b8' }}>TAP</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
