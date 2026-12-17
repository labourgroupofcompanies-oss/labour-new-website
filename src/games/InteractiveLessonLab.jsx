import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Compass,
  Scale,
  Coins,
  Grid,
  Wand2,
  MessageCircle,
  Search,
  Volume2,
  RefreshCw,
} from 'lucide-react';
import { playTone } from '../lib/gameAudio';
import { speakText, speakSequence, stopSpeaking, isSpeechSupported } from '../lib/gameSpeech';
import { triggerCorrectBurst } from '../components/GameRewards';
import { TEACHER_AVATAR_IMG } from '../data/lessonImages';

/**
 * Hands-on Interactive Mini-Labs for GES Levels 1–9 (Maths & English).
 * Learners touch, build, slide, rotate, and tap words instead of only reading!
 */
export function getLabConfig(track, level, variant = 0) {
  const lvl = Number(level) || 1;
  const v = Number(variant) || 0;
  if (track === 'maths') {
    switch (lvl) {
      case 1: {
        const sets = [
          { startCount: 7, targetCount: 12 },
          { startCount: 5, targetCount: 11 },
          { startCount: 6, targetCount: 14 },
          { startCount: 8, targetCount: 15 },
          { startCount: 4, targetCount: 10 },
          { startCount: 9, targetCount: 16 },
        ];
        const s = sets[v % sets.length];
        return {
          type: 'mangoBasket',
          totalVariants: sets.length,
          badge: 'HANDS-ON LAB • MANGO BASKET',
          accent: 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)',
          heroImg: '/assets/lessons/mango.jpg',
          title: `Help Kofi Pack ${s.targetCount} Mangoes!`,
          prompt: `Kofi already has ${s.startCount} mangoes in his basket. Tap "+1 Mango" until he has ${s.targetCount} altogether.`,
          startCount: s.startCount,
          targetCount: s.targetCount,
          successMsg: `Very good! ${s.startCount} + ${s.targetCount - s.startCount} = ${s.targetCount} mangoes! You counted forward like a pro.`,
        };
      }
      case 2: {
        const targets = [243, 354, 162, 425, 517, 638];
        const target = targets[v % targets.length];
        const h = Math.floor(target / 100);
        const t = Math.floor((target % 100) / 10);
        const o = target % 10;
        return {
          type: 'placeValue',
          totalVariants: targets.length,
          badge: 'HANDS-ON LAB • PLACE VALUE BLOCKS',
          accent: 'linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)',
          title: `Build the Number ${target}`,
          prompt: `Tap +100 (Hundreds), +10 (Tens), and +1 (Ones) blocks to build ${target}!`,
          target,
          successMsg: `Very good! ${h} Hundreds (${h * 100}) + ${t} Tens (${t * 10}) + ${o} Ones (${o}) = ${target}!`,
        };
      }
      case 3: {
        const sets = [
          { item: 'kenkey', cost: 12, paid: 20 },
          { item: 'a textbook', cost: 14, paid: 20 },
          { item: 'mangoes', cost: 7, paid: 10 },
          { item: 'waakye', cost: 13, paid: 20 },
          { item: 'pencils', cost: 6, paid: 10 },
          { item: 'a school bag', cost: 35, paid: 50 },
        ];
        const s = sets[v % sets.length];
        const change = s.paid - s.cost;
        return {
          type: 'cediTill',
          totalVariants: sets.length,
          badge: 'HANDS-ON LAB • MAKOLA MARKET TILL',
          accent: 'linear-gradient(135deg, #16a34a 0%, #10b981 100%)',
          heroImg: '/assets/lessons/ghana-cedi.jpg',
          title: 'Give Exact GH₵ Change!',
          prompt: `A customer buys ${s.item} for GH₵${s.cost} and pays with GH₵${s.paid}. Tap Ghana Cedi notes to hand back GH₵${change} change!`,
          itemCost: s.cost,
          paid: s.paid,
          targetChange: change,
          successMsg: `Very good, Cashier! GH₵${s.paid} − GH₵${s.cost} = GH₵${change} exact change!`,
        };
      }
      case 4: {
        const areas = [12, 10, 15, 8, 16, 9];
        const targetArea = areas[v % areas.length];
        return {
          type: 'areaGrid',
          totalVariants: areas.length,
          badge: 'HANDS-ON LAB • SCHOOL FARM GRID',
          accent: 'linear-gradient(135deg, #15803d 0%, #22c55e 100%)',
          title: `Plant a ${targetArea} m² School Garden`,
          prompt: `Each square is 1 m². Tap squares on the farm grid to plant an area of exactly ${targetArea} m²!`,
          rows: 4,
          cols: 6,
          targetArea,
          successMsg: `Very good! Area is the total space inside — you planted ${targetArea} m²!`,
        };
      }
      case 5: {
        const sets = [
          { baseAmount: 80, targetPct: 25 },
          { baseAmount: 100, targetPct: 50 },
          { baseAmount: 60, targetPct: 10 },
          { baseAmount: 200, targetPct: 20 },
        ];
        const s = sets[v % sets.length];
        return {
          type: 'percentBar',
          totalVariants: sets.length,
          badge: 'HANDS-ON LAB • LIVE PERCENTAGE BAR',
          heroImg: '/assets/lessons/ghana-cedi.jpg',
          title: `Find ${s.targetPct}% of GH₵${s.baseAmount}`,
          prompt: `Slide the bar until you hit ${s.targetPct}% and see how much ${s.targetPct}% of GH₵${s.baseAmount} is!`,
          baseAmount: s.baseAmount,
          targetPct: s.targetPct,
          unit: 'GH₵',
          successMsg: `Very good! ${s.targetPct}% of GH₵${s.baseAmount} = GH₵${Math.round((s.baseAmount * s.targetPct) / 100)}!`,
        };
      }
      case 6: {
        const sets = [
          { baseAmount: 100, targetPct: 20 },
          { baseAmount: 80, targetPct: 25 },
          { baseAmount: 200, targetPct: 15 },
          { baseAmount: 50, targetPct: 30 },
        ];
        const s = sets[v % sets.length];
        const profit = Math.round((s.baseAmount * s.targetPct) / 100);
        return {
          type: 'percentBar',
          totalVariants: sets.length,
          badge: 'HANDS-ON LAB • PROFIT & PERCENTAGE',
          heroImg: '/assets/lessons/ghana-cedi.jpg',
          title: `Set a ${s.targetPct}% Profit on GH₵${s.baseAmount}`,
          prompt: `A trader buys an item for GH₵${s.baseAmount}. Slide the bar to ${s.targetPct}% to see the profit in cedis!`,
          baseAmount: s.baseAmount,
          targetPct: s.targetPct,
          unit: 'GH₵',
          successMsg: `Very good! ${s.targetPct}% of GH₵${s.baseAmount} = GH₵${profit} profit (Selling Price = GH₵${s.baseAmount + profit})!`,
        };
      }
      case 7:
        return {
          type: 'algebraScale',
          badge: 'HANDS-ON LAB • EQUATION BALANCE SCALE',
          title: 'Balance & Solve: 3x + 4 = 19',
          prompt: 'Keep the scale balanced! Tap the right step on BOTH sides to isolate x.',
          steps: [
            {
              left: '3x + 4',
              right: '19',
              correctAction: 'sub4',
              actions: [
                { id: 'sub4', label: 'Subtract 4 from both sides (−4)' },
                { id: 'add4', label: 'Add 4 to both sides (+4)' },
                { id: 'div3', label: 'Divide both sides by 3 (÷3)' },
              ],
              wrongTip: 'First undo "+ 4" by subtracting 4 from both sides!',
            },
            {
              left: '3x',
              right: '15',
              correctAction: 'div3',
              actions: [
                { id: 'sub3', label: 'Subtract 3 from both sides (−3)' },
                { id: 'div3', label: 'Divide both sides by 3 (÷3)' },
                { id: 'mul3', label: 'Multiply both sides by 3 (×3)' },
              ],
              wrongTip: '3x means 3 × x. Undo multiplying by 3 by dividing both sides by 3!',
            },
          ],
          finalEq: 'x = 5',
          successMsg: 'Mastered! 3(5) + 4 = 19 — you kept the equation balanced!',
        };
      case 8:
        return {
          type: 'algebraScale',
          badge: 'HANDS-ON LAB • INEQUALITY SOLVER',
          title: 'Solve Step-by-Step: 2x − 1 > 9',
          prompt: 'Apply the same operation to both sides to find what x must be greater than!',
          steps: [
            {
              left: '2x − 1',
              right: '9',
              op: '>',
              correctAction: 'add1',
              actions: [
                { id: 'add1', label: 'Add 1 to both sides (+1)' },
                { id: 'sub1', label: 'Subtract 1 from both sides (−1)' },
                { id: 'div2', label: 'Divide both sides by 2 (÷2)' },
              ],
              wrongTip: 'Undo "− 1" first by adding 1 to both sides!',
            },
            {
              left: '2x',
              right: '10',
              op: '>',
              correctAction: 'div2',
              actions: [
                { id: 'div2', label: 'Divide both sides by 2 (÷2)' },
                { id: 'sub2', label: 'Subtract 2 from both sides (−2)' },
                { id: 'mul2', label: 'Multiply both sides by 2 (×2)' },
              ],
              wrongTip: 'Divide both sides by positive 2 to isolate x!',
            },
          ],
          finalEq: 'x > 5',
          successMsg: 'Sharp JHS 2 skills! 2x − 1 > 9 simplifies cleanly to x > 5!',
        };
      default: {
        const sets = [
          { targetDeg: 135, name: 'South-East' },
          { targetDeg: 90, name: 'East' },
          { targetDeg: 180, name: 'South' },
          { targetDeg: 270, name: 'West' },
          { targetDeg: 225, name: 'South-West' },
        ];
        const s = sets[v % sets.length];
        return {
          type: 'bearingCompass',
          totalVariants: sets.length,
          badge: 'HANDS-ON LAB • TEMA HARBOUR COMPASS',
          title: `Steer to Bearing ${String(s.targetDeg).padStart(3, '0')}° (${s.name})`,
          prompt: `Bearings are measured clockwise from North (000°). Rotate the compass needle to ${String(s.targetDeg).padStart(3, '0')}°!`,
          targetDeg: s.targetDeg,
          successMsg: `Very good! ${String(s.targetDeg).padStart(3, '0')}° points directly to ${s.name}!`,
        };
      }
    }
  }

  // ENGLISH INTERACTIVE LABS (Levels 1 – 9)
  switch (lvl) {
    case 1: {
      const sets = [
        {
          title: 'Tap the NOUN (Naming Word for a Thing)',
          prompt: 'Tap the word in this sentence that names a THING:',
          heroImg: '/assets/lessons/mango.jpg',
          words: ['Ama', 'ate', 'a', 'sweet', 'mango.'],
          targetIndices: [4],
          hint: 'Look for the fruit in the sentence that you can hold and eat.',
          successMsg: 'Very good! "mango" is a naming word for a thing!',
        },
        {
          title: 'Tap the NOUN (Naming Word for a Place)',
          prompt: 'Tap the word in this sentence that names a PLACE:',
          heroImg: '/assets/lessons/school.jpg',
          words: ['Kofi', 'walks', 'happily', 'to', 'school.'],
          targetIndices: [4],
          hint: 'Look for the place where pupils go to learn.',
          successMsg: 'Very good! "school" is a naming word for a place!',
        },
        {
          title: 'Tap the NOUN (Naming Word for an Animal)',
          prompt: 'Tap the word in this sentence that names an ANIMAL:',
          heroImg: '/assets/lessons/goat.jpg',
          words: ['The', 'brown', 'goat', 'jumped', 'high.'],
          targetIndices: [2],
          hint: 'Look for the living animal in the sentence.',
          successMsg: 'Very good! "goat" is a naming word for an animal!',
        },
        {
          title: 'Tap the NOUN (Naming Word for a Person)',
          prompt: 'Tap the word in this sentence that names a PERSON:',
          heroImg: '/assets/lessons/teacher.jpg',
          words: ['Our', 'kind', 'teacher', 'smiled', 'today.'],
          targetIndices: [2],
          hint: 'Look for the person in the classroom.',
          successMsg: 'Very good! "teacher" is a naming word for a person!',
        },
        {
          title: 'Tap the NOUN (Naming Word for a City)',
          prompt: 'Tap the Proper Noun that names a famous CITY:',
          heroImg: '/assets/lessons/accra.jpg',
          words: ['We', 'traveled', 'by', 'bus', 'to', 'Accra.'],
          targetIndices: [5],
          hint: 'Look for the special city name starting with a capital letter.',
          successMsg: 'Very good! "Accra" is a Proper Noun naming Ghana’s capital city!',
        },
        {
          title: 'Tap the NOUN (Naming Word for an Animal)',
          prompt: 'Tap the word that names an ANIMAL swimming in water:',
          heroImg: '/assets/lessons/fish.jpg',
          words: ['A', 'bright', 'fish', 'swam', 'quickly.'],
          targetIndices: [2],
          hint: 'Look for the animal that swims in water.',
          successMsg: 'Very good! "fish" is a naming word for an animal!',
        },
        {
          title: 'Tap the NOUN (Naming Word for a Thing)',
          prompt: 'Tap the word that names something you READ:',
          heroImg: '/assets/lessons/book.jpg',
          words: ['She', 'opened', 'a', 'new', 'book.'],
          targetIndices: [4],
          hint: 'Look for the object she opened to read.',
          successMsg: 'Very good! "book" is a naming word for a thing!',
        },
        {
          title: 'Tap the PROPER NOUN (Special Country Name)',
          prompt: 'Tap the special naming word for our COUNTRY:',
          heroImg: '/assets/lessons/ghana.svg',
          words: ['We', 'all', 'love', 'Ghana', 'dearly.'],
          targetIndices: [3],
          hint: 'Look for the country name starting with a capital letter.',
          successMsg: 'Very good! "Ghana" is a Proper Noun, so it starts with a capital G!',
        },
      ];
      const s = sets[v % sets.length];
      return {
        type: 'wordDetective',
        totalVariants: sets.length,
        badge: 'HANDS-ON LAB • NOUN DETECTIVE',
        accent: 'linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)',
        ...s,
      };
    }
    case 2:
      return {
        type: 'wordDetective',
        badge: 'HANDS-ON LAB • ACTION VERB SPOTTER',
        title: 'Tap the ACTION WORD (Verb)',
        prompt: 'Tap the word that shows what Kofi is DOING:',
        words: ['Kofi', 'kicks', 'the', 'blue', 'ball.'],
        targetIndices: [1],
        hint: 'Hint: What action is Kofi doing to the ball?',
        successMsg: 'Yes! "kicks" is the action word (verb)!',
      };
    case 3:
      return {
        type: 'wordDetective',
        badge: 'HANDS-ON LAB • ADJECTIVE FINDER',
        title: 'Tap the DESCRIBING WORD (Adjective)',
        prompt: 'Tap the word that describes the teacher:',
        words: ['The', 'kind', 'teacher', 'smiled', 'today.'],
        targetIndices: [1],
        hint: 'Hint: Which word tells us what the teacher is like?',
        successMsg: 'Spot on! "kind" is an adjective describing "teacher"!',
      };
    case 4:
      return {
        type: 'wordDetective',
        badge: 'HANDS-ON LAB • ADVERB DETECTIVE',
        title: 'Tap the ADVERB (How It Happened)',
        prompt: 'Tap the word that tells us HOW the pupils listened:',
        words: ['The', 'pupils', 'listened', 'quietly', 'in', 'class.'],
        targetIndices: [3],
        hint: 'Hint: Many adverbs of manner end in "-ly"!',
        successMsg: 'Brilliant! "quietly" is an adverb describing how they listened!',
      };
    case 5:
      return {
        type: 'wordBuilder',
        badge: 'HANDS-ON LAB • PREFIX WORKSHOP',
        title: 'Build the Opposite of "HONEST"',
        prompt: 'Tap the correct prefix tile to attach it in front of "honest":',
        rootWord: 'honest',
        tiles: ['un-', 'dis-', 're-', 'pre-'],
        correctTile: 'dis-',
        resultWord: 'dishonest',
        hint: 'Hint: We say "dis-" + "honest" to mean not honest.',
        successMsg: 'Awesome! dis- + honest = dishonest!',
      };
    case 6:
      return {
        type: 'sentenceMagnet',
        badge: 'HANDS-ON LAB • PASSIVE VOICE BUILDER',
        title: 'Build the Passive Sentence!',
        prompt: 'Active: "Kofi kicked the ball." Tap the tiles in order to build the Passive voice:',
        tiles: ['The ball', 'was kicked', 'by Kofi.'],
        shuffled: ['by Kofi.', 'The ball', 'was kicked'],
        successMsg: 'Perfect Passive Voice: "The ball was kicked by Kofi."!',
      };
    case 7:
      return {
        type: 'wordDetective',
        badge: 'HANDS-ON LAB • LITERARY DEVICE SPOTTER',
        title: 'Tap the SIMILE Clue Word',
        prompt: 'A simile compares two things using "like" or "as". Tap the clue word below:',
        words: ['Kwame', 'ran', 'like', 'a', 'fast', 'cheetah.'],
        targetIndices: [2],
        hint: 'Hint: Find the comparison word between "ran" and "a fast cheetah"!',
        successMsg: 'Sharp eyes! "like" signals a Simile!',
      };
    case 8:
      return {
        type: 'comicDialogue',
        badge: 'HANDS-ON LAB • QUESTION TAG DIALOGUE',
        title: 'Finish Ama’s Reply!',
        prompt: 'Choose the right question tag to complete the Ghanaian classroom dialogue:',
        speaker1: { name: 'Kofi', emoji: '👦🏾', line: 'We are winning the inter-school quiz today!' },
        speaker2: { name: 'Ama', emoji: '👧🏾', line: 'Yes! You studied hard for it, ___?' },
        options: [
          { text: "didn't you", correct: true },
          { text: 'did you', correct: false, tip: 'Positive statement ("studied") needs a NEGATIVE tag!' },
          { text: "don't you", correct: false, tip: '"Studied" is past tense — match it with past auxiliary "didn’t"!' },
        ],
        successMsg: 'Very good! Positive past statement → negative past tag: "didn’t you?"!',
      };
    default:
      return {
        type: 'comicDialogue',
        badge: 'HANDS-ON LAB • BECE DIALOGUE MISSION',
        title: 'Nail the BECE Expression!',
        prompt: 'Help the school prefect pick the BECE-standard sentence:',
        speaker1: { name: 'Prefect', emoji: '🎓', line: 'Exams start next Monday, everyone!' },
        speaker2: { name: 'Yaw', emoji: '🧑🏾‍🎓', line: 'True! It is high time we ___ seriously.' },
        options: [
          { text: 'revised', correct: true },
          { text: 'revise', correct: false, tip: 'BECE Rule: "It is high time + subject" ALWAYS takes the past tense!' },
          { text: 'are revising', correct: false, tip: 'After "It is high time we...", use simple past tense ("revised")!' },
        ],
        successMsg: 'BECE Ready! "It is high time we revised" — guaranteed exam mark!',
      };
  }
}

export default function InteractiveLessonLab({
  track,
  level,
  initialVariant = 0,
  onLabSolved,
  onLabCelebrationDone,
}) {
  const [variant, setVariant] = useState(initialVariant);

  useEffect(() => {
    setVariant(initialVariant);
  }, [track, level, initialVariant]);
  const lab = getLabConfig(track, level, variant);
  const [solved, setSolved] = useState(false);
  const [coachMsg, setCoachMsg] = useState('');
  const canSpeak = isSpeechSupported();

  // Widget-specific states
  const [mangoes, setMangoes] = useState(lab.startCount || 0);
  const [pvVal, setPvVal] = useState({ h: 0, t: 0, o: 0 });
  const [cedisGiven, setCedisGiven] = useState(0);
  const [gridCells, setGridCells] = useState(() => new Set());
  const [pctVal, setPctVal] = useState(50);
  const [scaleStep, setScaleStep] = useState(0);
  const [deg, setDeg] = useState(0);
  const [pickedTile, setPickedTile] = useState('');
  const [magnetOrder, setMagnetOrder] = useState([]);

  const readLabPrompt = (curLab = lab) => {
    if (!canSpeak) return;
    const extra =
      curLab.type === 'wordDetective' && Array.isArray(curLab.words)
        ? ` ${curLab.words.join(' ')}`
        : '';
    speakText(`${curLab.title}. ${curLab.prompt}${extra}`, { rate: 0.85 });
  };

  useEffect(() => {
    setSolved(false);
    setCoachMsg('');
    setMangoes(lab.startCount || 0);
    setPvVal({ h: 0, t: 0, o: 0 });
    setCedisGiven(0);
    setGridCells(new Set());
    setPctVal(50);
    setScaleStep(0);
    setDeg(0);
    setPickedTile('');
    setMagnetOrder([]);
    readLabPrompt(lab);
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track, level, variant]);

  const markSolved = (msg) => {
    if (solved) return;
    const finalMsg = msg || lab.successMsg;
    setSolved(true);
    setCoachMsg(finalMsg);
    stopSpeaking();
    playTone('yay');
    triggerCorrectBurst();
    if (onLabSolved) onLabSolved();

    if (canSpeak) {
      setTimeout(() => {
        const started = speakSequence([{ key: 'lab-win', text: finalMsg }], {
          rate: 0.86,
          onComplete: () => {
            if (onLabCelebrationDone) onLabCelebrationDone();
          },
        });
        if (!started && onLabCelebrationDone) onLabCelebrationDone();
      }, 620);
    } else if (onLabCelebrationDone) {
      setTimeout(() => onLabCelebrationDone(), 620);
    }
  };

  const giveVoiceHint = (msg) => {
    setCoachMsg(msg);
    if (canSpeak) {
      speakText(msg, { rate: 0.85 });
    }
  };

  const bannerBg =
    lab.accent ||
    (track === 'english'
      ? 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)'
      : 'linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)');

  return (
    <div className={`lab-box ${solved ? 'solved' : ''}`}>
      <div className="lab-banner" style={{ background: bannerBg }}>
        <div className="lab-banner-top">
          <span className="lab-banner-badge">
            <Sparkles size={13} /> {lab.badge}
            {lab.totalVariants > 1
              ? ` • ${(variant % lab.totalVariants) + 1} OF ${lab.totalVariants}`
              : ''}
          </span>
          <div className="lab-banner-actions">
            {canSpeak && (
              <button
                type="button"
                className="lab-banner-btn"
                onClick={() => readLabPrompt(lab)}
              >
                <Volume2 size={14} /> Listen
              </button>
            )}
            <button
              type="button"
              className="lab-banner-btn"
              onClick={() => {
                playTone('click');
                setVariant((n) => n + 1);
              }}
            >
              <RefreshCw size={14} /> New Challenge
            </button>
          </div>
        </div>

        <div className="lab-banner-hero">
          {lab.heroImg && (
            <img src={lab.heroImg} alt={lab.title} className="lab-hero-img" />
          )}
          <div>
            <h3 className="lab-title">{lab.title}</h3>
            <p className="lab-prompt">{lab.prompt}</p>
          </div>
          {solved && (
            <span className="lab-solved-pill">
              <CheckCircle2 size={14} /> +15 XP
            </span>
          )}
        </div>
      </div>

      <div className="lab-body">

      {/* 1. MANGO BASKET (Maths LV 1) */}
      {lab.type === 'mangoBasket' && (
        <div className="lab-interactive-area">
          <div className="lab-mango-tray">
            {Array.from({ length: mangoes }).map((_, i) => (
              <span key={i} className="lab-mango-item">
                🥭
              </span>
            ))}
          </div>
          <div className="lab-equation-readout">
            {lab.startCount} + <strong>{Math.max(0, mangoes - lab.startCount)}</strong> ={' '}
            <span className={mangoes === lab.targetCount ? 'lab-eq-win' : ''}>{mangoes}</span>
          </div>
          <div className="lab-controls-row">
            <button
              type="button"
              className="lab-action-btn"
              disabled={solved || mangoes >= 18}
              onClick={() => {
                playTone('click');
                const next = mangoes + 1;
                setMangoes(next);
                if (next === lab.targetCount) markSolved();
                else if (next > lab.targetCount) setCoachMsg('Oops, too many! Tap −1 Mango.');
                else setCoachMsg(`Keep going! You need ${lab.targetCount - next} more.`);
              }}
            >
              +1 Mango 🥭
            </button>
            <button
              type="button"
              className="lab-action-btn secondary"
              disabled={solved || mangoes <= lab.startCount}
              onClick={() => {
                playTone('click');
                const next = mangoes - 1;
                setMangoes(next);
                if (next === lab.targetCount) markSolved();
              }}
            >
              −1 Mango
            </button>
          </div>
        </div>
      )}

      {/* 2. PLACE VALUE BUILDER (Maths LV 2) */}
      {lab.type === 'placeValue' && (() => {
        const total = pvVal.h * 100 + pvVal.t * 10 + pvVal.o;
        const addBlock = (k) => {
          if (solved) return;
          playTone('click');
          const next = { ...pvVal, [k]: Math.min(9, pvVal[k] + 1) };
          setPvVal(next);
          const nextTotal = next.h * 100 + next.t * 10 + next.o;
          if (nextTotal === lab.target) markSolved();
          else if (nextTotal > lab.target) setCoachMsg(`That is ${nextTotal} — too high! Tap Reset.`);
          else setCoachMsg(`Current number: ${nextTotal}. Target: ${lab.target}!`);
        };
        return (
          <div className="lab-interactive-area">
            <div className="lab-pv-columns">
              <div className="lab-pv-col">
                <span className="lab-pv-label">Hundreds</span>
                <strong>{pvVal.h}</strong>
                <small>{pvVal.h * 100}</small>
              </div>
              <div className="lab-pv-col">
                <span className="lab-pv-label">Tens</span>
                <strong>{pvVal.t}</strong>
                <small>{pvVal.t * 10}</small>
              </div>
              <div className="lab-pv-col">
                <span className="lab-pv-label">Ones</span>
                <strong>{pvVal.o}</strong>
                <small>{pvVal.o}</small>
              </div>
            </div>
            <div className="lab-equation-readout">
              Total Built: <strong className={total === lab.target ? 'lab-eq-win' : ''}>{total}</strong> / {lab.target}
            </div>
            <div className="lab-controls-row">
              <button type="button" className="lab-action-btn" disabled={solved} onClick={() => addBlock('h')}>+100</button>
              <button type="button" className="lab-action-btn" disabled={solved} onClick={() => addBlock('t')}>+10</button>
              <button type="button" className="lab-action-btn" disabled={solved} onClick={() => addBlock('o')}>+1</button>
              <button
                type="button"
                className="lab-action-btn secondary"
                disabled={solved}
                onClick={() => {
                  setPvVal({ h: 0, t: 0, o: 0 });
                  setCoachMsg('');
                }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>
        );
      })()}

      {/* 3. GHANA CEDI MARKET TILL (Maths LV 3) */}
      {lab.type === 'cediTill' && (
        <div className="lab-interactive-area">
          <div className="lab-equation-readout">
            <Coins size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Change Handed Back:{' '}
            <strong className={cedisGiven === lab.targetChange ? 'lab-eq-win' : ''}>
              GH₵{cedisGiven}
            </strong>
          </div>
          <div className="lab-controls-row">
            {[1, 2, 5, 10].map((val) => (
              <button
                key={val}
                type="button"
                className="lab-cedi-btn"
                disabled={solved}
                onClick={() => {
                  playTone('click');
                  const next = cedisGiven + val;
                  setCedisGiven(next);
                  if (next === lab.targetChange) markSolved();
                  else if (next > lab.targetChange) setCoachMsg(`GH₵${next} is too much change! Tap Reset.`);
                  else setCoachMsg(`GH₵${next} so far — add GH₵${lab.targetChange - next} more.`);
                }}
              >
                + GH₵{val}
              </button>
            ))}
            <button
              type="button"
              className="lab-action-btn secondary"
              disabled={solved}
              onClick={() => {
                setCedisGiven(0);
                setCoachMsg('');
              }}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>
      )}

      {/* 4. INTERACTIVE FARM AREA GRID (Maths LV 4) */}
      {lab.type === 'areaGrid' && (
        <div className="lab-interactive-area">
          <div
            className="lab-farm-grid"
            style={{ gridTemplateColumns: `repeat(${lab.cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: lab.rows * lab.cols }).map((_, idx) => {
              const active = gridCells.has(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className={`lab-farm-cell ${active ? 'planted' : ''}`}
                  disabled={solved}
                  onClick={() => {
                    playTone('click');
                    const next = new Set(gridCells);
                    if (next.has(idx)) next.delete(idx);
                    else next.add(idx);
                    setGridCells(next);
                    if (next.size === lab.targetArea) markSolved();
                    else setCoachMsg(`Planted ${next.size} m² — target is ${lab.targetArea} m²!`);
                  }}
                >
                  {active ? '🌱' : ''}
                </button>
              );
            })}
          </div>
          <div className="lab-equation-readout">
            <Grid size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Planted Area: <strong className={gridCells.size === lab.targetArea ? 'lab-eq-win' : ''}>{gridCells.size} m²</strong> / {lab.targetArea} m²
          </div>
        </div>
      )}

      {/* 5. LIVE PERCENTAGE SLIDER (Maths LV 5 & 6) */}
      {lab.type === 'percentBar' && (() => {
        const computed = ((lab.baseAmount * pctVal) / 100).toFixed(0);
        return (
          <div className="lab-interactive-area">
            <div className="lab-percent-visual">
              <div className="lab-percent-fill" style={{ width: `${pctVal}%` }}>
                {pctVal}%
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={pctVal}
              disabled={solved}
              className="lab-slider"
              onChange={(e) => {
                const v = Number(e.target.value);
                setPctVal(v);
                if (v === lab.targetPct) markSolved();
                else setCoachMsg(`${v}% of ${lab.unit}${lab.baseAmount} = ${lab.unit}${Math.round((lab.baseAmount * v) / 100)}. Slide to ${lab.targetPct}%!`);
              }}
            />
            <div className="lab-equation-readout">
              <strong>{pctVal}%</strong> of {lab.unit}{lab.baseAmount} ={' '}
              <strong className={pctVal === lab.targetPct ? 'lab-eq-win' : ''}>
                {lab.unit}{computed}
              </strong>
            </div>
          </div>
        );
      })()}

      {/* 6. ALGEBRA BALANCE SCALE (Maths LV 7 & 8) */}
      {lab.type === 'algebraScale' && (() => {
        const cur = lab.steps[scaleStep];
        return (
          <div className="lab-interactive-area">
            <div className="lab-scale-beam">
              <Scale size={20} />
              <span className="lab-scale-side">{solved ? lab.finalEq : `${cur.left}  ${cur.op || '='}  ${cur.right}`}</span>
            </div>
            {!solved && (
              <div className="lab-controls-col">
                {cur.actions.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    className="lab-action-btn"
                    onClick={() => {
                      if (act.id === cur.correctAction) {
                        playTone('correct');
                        if (scaleStep + 1 < lab.steps.length) {
                          setScaleStep((s) => s + 1);
                          setCoachMsg('Nice step! Now finish isolating x.');
                        } else {
                          markSolved();
                        }
                      } else {
                        playTone('wrong');
                        setCoachMsg(cur.wrongTip);
                      }
                    }}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* 7. 3-FIGURE BEARING COMPASS (Maths LV 9) */}
      {lab.type === 'bearingCompass' && (
        <div className="lab-interactive-area">
          <div className="lab-compass-wrap">
            <div className="lab-compass-dial">
              <span className="lab-dir n">N 000°</span>
              <span className="lab-dir e">E 090°</span>
              <span className="lab-dir s">S 180°</span>
              <span className="lab-dir w">W 270°</span>
              <div className="lab-compass-needle" style={{ transform: `rotate(${deg}deg)` }} />
              <div className="lab-compass-center">{String(deg).padStart(3, '0')}°</div>
            </div>
          </div>
          <div className="lab-controls-row">
            <button
              type="button"
              className="lab-action-btn"
              disabled={solved}
              onClick={() => {
                playTone('click');
                const next = (deg + 45) % 360;
                setDeg(next);
                if (next === lab.targetDeg) markSolved();
                else setCoachMsg(`Current bearing: ${String(next).padStart(3, '0')}°. Target: ${lab.targetDeg}°!`);
              }}
            >
              <Compass size={15} /> Turn Clockwise +45°
            </button>
            <button
              type="button"
              className="lab-action-btn secondary"
              disabled={solved}
              onClick={() => {
                playTone('click');
                const next = (deg + 315) % 360;
                setDeg(next);
                if (next === lab.targetDeg) markSolved();
              }}
            >
              −45°
            </button>
          </div>
        </div>
      )}

      {/* 8. WORD DETECTIVE HIGHLIGHTER (English LV 1, 2, 3, 4, 7) */}
      {lab.type === 'wordDetective' && (
        <div className="lab-interactive-area">
          <div className="lab-sentence-tokens">
            {lab.words.map((w, idx) => {
              const isTarget = lab.targetIndices.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className={`lab-word-token ${solved && isTarget ? 'hit' : ''}`}
                  disabled={solved}
                  onClick={() => {
                    if (isTarget) {
                      markSolved();
                    } else {
                      playTone('wrong');
                      giveVoiceHint(`"${w}" is not the right word. ${lab.hint}`);
                    }
                  }}
                >
                  {w}
                </button>
              );
            })}
          </div>
          <div className="lab-sub-hint">
            <Search size={13} /> Tap a word above!
          </div>
        </div>
      )}

      {/* 9. PREFIX WORD BUILDER (English LV 5) */}
      {lab.type === 'wordBuilder' && (
        <div className="lab-interactive-area">
          <div className="lab-equation-readout">
            <Wand2 size={17} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            <span className={solved ? 'lab-eq-win' : ''}>
              {pickedTile ? `${pickedTile.replace('-', '')}${lab.rootWord}` : `[ ___ ] + ${lab.rootWord}`}
            </span>
          </div>
          <div className="lab-controls-row">
            {lab.tiles.map((t) => (
              <button
                key={t}
                type="button"
                className={`lab-action-btn ${pickedTile === t && solved ? 'win' : ''}`}
                disabled={solved}
                onClick={() => {
                  setPickedTile(t);
                  if (t === lab.correctTile) markSolved();
                  else {
                    playTone('wrong');
                    setCoachMsg(`"${t.replace('-', '')}${lab.rootWord}" isn't right. ${lab.hint}`);
                  }
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 10. SENTENCE MAGNET BUILDER (English LV 6) */}
      {lab.type === 'sentenceMagnet' && (
        <div className="lab-interactive-area">
          <div className="lab-magnet-tray">
            {magnetOrder.length === 0 ? (
              <span className="lab-magnet-placeholder">Tap the tiles below in order...</span>
            ) : (
              magnetOrder.map((t, i) => (
                <span key={i} className="lab-magnet-placed">
                  {t}
                </span>
              ))
            )}
          </div>
          <div className="lab-controls-row">
            {lab.shuffled.map((t) => {
              const used = magnetOrder.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  className="lab-action-btn"
                  disabled={solved || used}
                  onClick={() => {
                    playTone('click');
                    const next = [...magnetOrder, t];
                    setMagnetOrder(next);
                    if (next.length === lab.tiles.length) {
                      if (next.join(' ') === lab.tiles.join(' ')) {
                        markSolved();
                      } else {
                        playTone('wrong');
                        setCoachMsg('Close! Passive voice starts with what received the action ("The ball..."). Tap Reset!');
                      }
                    }
                  }}
                >
                  {t}
                </button>
              );
            })}
            {!solved && magnetOrder.length > 0 && (
              <button
                type="button"
                className="lab-action-btn secondary"
                onClick={() => {
                  setMagnetOrder([]);
                  setCoachMsg('');
                }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            )}
          </div>
        </div>
      )}

      {/* 11. COMIC DIALOGUE MISSION (English LV 8 & 9) */}
      {lab.type === 'comicDialogue' && (
        <div className="lab-interactive-area">
          <div className="lab-comic-chat">
            <div className="lab-bubble left">
              <span className="lab-bubble-avatar">{lab.speaker1.emoji}</span>
              <div>
                <strong>{lab.speaker1.name}</strong>
                <p>{lab.speaker1.line}</p>
              </div>
            </div>
            <div className="lab-bubble right">
              <div>
                <strong>{lab.speaker2.name}</strong>
                <p>
                  {solved
                    ? lab.speaker2.line.replace('___', lab.options.find((o) => o.correct)?.text || '')
                    : lab.speaker2.line}
                </p>
              </div>
              <span className="lab-bubble-avatar">{lab.speaker2.emoji}</span>
            </div>
          </div>

          {!solved && (
            <div className="lab-controls-row">
              {lab.options.map((opt) => (
                <button
                  key={opt.text}
                  type="button"
                  className="lab-action-btn"
                  onClick={() => {
                    if (opt.correct) markSolved();
                    else {
                      playTone('wrong');
                      setCoachMsg(opt.tip);
                    }
                  }}
                >
                  <MessageCircle size={14} /> {opt.text}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Ayanuvi Godsway Live Reaction Bar */}
      {coachMsg && (
        <div className={`lab-coach-bar ${solved ? 'win' : 'hint'}`}>
          <img src={TEACHER_AVATAR_IMG} alt="Ayanuvi Godsway" className="teach-coach-photo sm" />
          <span style={{ flex: 1 }}>
            <strong>Ayanuvi Godsway:</strong> {coachMsg}
          </span>
          {solved && lab.totalVariants > 1 && (
            <button
              type="button"
              className="lab-next-example-btn"
              onClick={() => {
                playTone('click');
                setVariant((n) => n + 1);
              }}
            >
              <RefreshCw size={14} /> Try Another Example
            </button>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
