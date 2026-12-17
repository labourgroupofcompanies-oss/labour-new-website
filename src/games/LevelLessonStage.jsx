import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Volume2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Award,
  RotateCcw,
  HelpCircle,
  Send,
  Brain,
  Lock,
  SkipForward,
} from 'lucide-react';
import { playTone } from '../lib/gameAudio';
import { speakText, speakSequence, stopSpeaking, isSpeechSupported } from '../lib/gameSpeech';
import {
  askCoachRayLesson,
  generateAiCardPractice,
  generateAiCardVariation,
  generateAiLessonSet,
} from '../lib/gameAi';
import { buildAlternateLessonSet } from '../data/gesCurriculum';
import { triggerCorrectBurst } from '../components/GameRewards';
import InteractiveLessonLab from './InteractiveLessonLab';
import { SupportFundLessonCard } from '../components/SupportFundModal';
import { getLessonImageForLabel, TEACHER_AVATAR_IMG } from '../data/lessonImages';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const DEFAULT_CARD_ACCENTS = [
  'linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)',
  'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)',
  'linear-gradient(135deg, #16a34a 0%, #10b981 100%)',
  'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)',
];

export default function LevelLessonStage({
  levelConfig,
  trackMeta,
  playerName = 'Champion',
  lessonSetIndex = 0,
  seenLessonHistory = { seenTitles: [], seenExamples: [] },
  topicMeta = null,
  skipLab = false,
  canSkipLesson = false,
  onSkipLesson = null,
  nextTopicLabel = '',
  onGoNextTopic = null,
  onRequestNextSet,
  onCompleteLesson,
  onBack,
}) {
  const firstName = String(playerName || 'Champion').trim() || 'Champion';
  const baseSlides = levelConfig.lessonSlides || [];
  const fallbackPractice = levelConfig.guidedPractice || [];

  const [activeSlides, setActiveSlides] = useState(() =>
    lessonSetIndex > 0
      ? buildAlternateLessonSet(levelConfig.track, levelConfig.level, lessonSetIndex, baseSlides)
      : baseSlides
  );
  const [loadingFreshSet, setLoadingFreshSet] = useState(lessonSetIndex > 0);
  const [isAiSet, setIsAiSet] = useState(false);

  // Pair every teaching card with its own simple 1-question Quick Check!
  const cards = activeSlides.map((slide, idx) => ({
    ...slide,
    accent: slide.accent || DEFAULT_CARD_ACCENTS[idx % DEFAULT_CARD_ACCENTS.length],
    icon: slide.icon || levelConfig.emblem || '📘',
    badge:
      slide.badge ||
      (lessonSetIndex > 0
        ? `SET #${lessonSetIndex + 1} • CARD ${idx + 1} OF ${activeSlides.length}`
        : `CARD ${idx + 1} OF ${activeSlides.length}`),
    check: slide.check || fallbackPractice[idx] || null,
  }));

  // Simple flow: 'teach' -> 'check' (after every card) -> next card ... -> 'lab' -> 'done'
  const [phase, setPhase] = useState('teach'); // 'teach' | 'check' | 'lab' | 'done'
  const [cardIdx, setCardIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
  const [wrongOnThisCard, setWrongOnThisCard] = useState(false);
  const [wrongFeedbackText, setWrongFeedbackText] = useState('');
  const [firstTryWins, setFirstTryWins] = useState(0);
  const [labDone, setLabDone] = useState(false);
  const [activeSpokenKey, setActiveSpokenKey] = useState(null);
  const [highlightPracticeBtn, setHighlightPracticeBtn] = useState(false);
  const [highlightNextBtn, setHighlightNextBtn] = useState(false);
  const [highlightFinishBtn, setHighlightFinishBtn] = useState(false);
  const practiceBtnRef = useRef(null);
  const nextCardBtnRef = useRef(null);
  const finishLabBtnRef = useRef(null);

  // Live AI Tutor ("Ask Sir Godsway") + AI Card Variations + AI Extra Practice states
  const [coachInput, setCoachInput] = useState('');
  const [coachAsking, setCoachAsking] = useState(false);
  const [coachAiReply, setCoachAiReply] = useState('');
  const [cardVariation, setCardVariation] = useState(null);
  const [variationCount, setVariationCount] = useState(0);
  const [seenVariationLabels, setSeenVariationLabels] = useState([]);
  const [loadingVariation, setLoadingVariation] = useState(false);
  const [aiCheckOverride, setAiCheckOverride] = useState(null);
  const [loadingAiPractice, setLoadingAiPractice] = useState(false);

  const baseCard = cards[cardIdx];
  const currentCard = baseCard && cardVariation
    ? {
        ...baseCard,
        visualItems: cardVariation.visualItems || baseCard.visualItems,
        example: cardVariation.example || baseCard.example,
        teachOutro: cardVariation.teachOutro || baseCard.teachOutro,
        tip: cardVariation.tip || baseCard.tip,
      }
    : baseCard;
  const currentCheck = aiCheckOverride || baseCard?.check || null;
  const canSpeak = isSpeechSupported();

  // Live mastery meter across all cards + checks (+ optional hands-on lab)
  const totalSteps = cards.length * 2 + (skipLab ? 0 : 1);
  const completedSteps =
    phase === 'teach'
      ? cardIdx * 2
      : phase === 'check'
      ? cardIdx * 2 + 1 + (answeredCorrectly ? 1 : 0)
      : phase === 'lab'
      ? cards.length * 2 + (labDone ? 1 : 0)
      : totalSteps;
  const meterPct = Math.min(100, Math.round((completedSteps / Math.max(1, totalSteps)) * 100));

  const personalize = (txt) => String(txt || '').replace(/\{name\}/gi, firstName);

  const triggerPracticeAttention = () => {
    setHighlightPracticeBtn(true);
    setTimeout(() => {
      practiceBtnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const triggerNextCardAttention = () => {
    setHighlightNextBtn(true);
    setTimeout(() => {
      nextCardBtnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const triggerFinishLabAttention = () => {
    setHighlightFinishBtn(true);
    setTimeout(() => {
      finishLabBtnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const readCurrentTeachCard = (includeOutro = true) => {
    if (!currentCard || !canSpeak) return;
    setHighlightPracticeBtn(false);
    const introScript = currentCard.teachIntro
      ? personalize(currentCard.teachIntro)
      : `${currentCard.title}. ${currentCard.body}`;

    const seq = [{ key: 'intro', text: introScript }];

    if (Array.isArray(currentCard.visualItems) && currentCard.visualItems.length > 0) {
      currentCard.visualItems.forEach((item, idx) => {
        seq.push({
          key: `chip-${idx}`,
          text: item.teachLine
            ? personalize(item.teachLine)
            : `Look at ${item.label}. That is an example of ${item.tag}.`,
        });
      });
    }

    if (includeOutro) {
      const outroScript = currentCard.teachOutro
        ? personalize(currentCard.teachOutro)
        : currentCard.example
        ? `For example: ${currentCard.example}. Now let us try a quick question!`
        : '';
      if (outroScript) {
        seq.push({ key: 'example', text: outroScript });
      }
    }

    speakSequence(seq, {
      rate: 0.85,
      onStepStart: (key) => setActiveSpokenKey(key),
      onComplete: () => {
        setActiveSpokenKey(null);
        triggerPracticeAttention();
      },
    });
  };

  const readCurrentCheck = (checkObj = currentCheck) => {
    if (!checkObj || !canSpeak) return;
    const seq = [
      {
        key: 'check-q',
        text: checkObj.question,
      },
      ...(checkObj.options || []).map((opt, idx) => ({
        key: `opt-${idx}`,
        text: `${OPTION_LETTERS[idx]}. ${opt}.`,
      })),
    ];
    speakSequence(seq, {
      rate: 0.85,
      onStepStart: (key) => setActiveSpokenKey(key),
      onComplete: () => setActiveSpokenKey(null),
    });
  };

  // Load a brand-new set of lesson cards whenever the learner returns (lessonSetIndex >= 1)
  useEffect(() => {
    let cancelled = false;
    stopSpeaking();
    setPhase('teach');
    setCardIdx(0);
    setFirstTryWins(0);
    setLabDone(false);
    setSelected(null);
    setAnsweredCorrectly(false);
    setWrongOnThisCard(false);
    setWrongFeedbackText('');
    setHighlightNextBtn(false);
    setHighlightPracticeBtn(false);
    setHighlightFinishBtn(false);
    setAiCheckOverride(null);
    setCoachAiReply('');
    setCardVariation(null);
    setVariationCount(0);
    setSeenVariationLabels([]);

    if (lessonSetIndex <= 0) {
      setActiveSlides(levelConfig.lessonSlides || []);
      setIsAiSet(false);
      setLoadingFreshSet(false);
      return () => {
        cancelled = true;
      };
    }

    const offlineFallback = buildAlternateLessonSet(
      levelConfig.track,
      levelConfig.level,
      lessonSetIndex,
      levelConfig.lessonSlides || []
    );
    setLoadingFreshSet(true);
    setIsAiSet(false);

    const prevTitles = Array.from(
      new Set([
        ...(seenLessonHistory?.seenTitles || []),
        ...(levelConfig.lessonSlides || []).map((s) => s.title).filter(Boolean),
      ])
    );
    const prevExamples = Array.from(
      new Set([
        ...(seenLessonHistory?.seenExamples || []),
        ...(levelConfig.lessonSlides || []).map((s) => s.example).filter(Boolean),
      ])
    );

    generateAiLessonSet({
      track: levelConfig.track,
      level: levelConfig.level,
      classLabel: levelConfig.classLabel,
      topicTitle: levelConfig.topicTitle,
      gesStrands: levelConfig.gesStrands,
      cardCount: (levelConfig.lessonSlides || []).length || 2,
      seenTitles: prevTitles,
      seenExamples: prevExamples,
      studentName: firstName,
      setNumber: lessonSetIndex + 1,
    }).then((res) => {
      if (cancelled) return;
      if (res.ok && Array.isArray(res.slides) && res.slides.length >= 2) {
        setActiveSlides(res.slides);
        setIsAiSet(true);
      } else {
        setActiveSlides(offlineFallback);
        setIsAiSet(false);
      }
      setLoadingFreshSet(false);
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelConfig.track, levelConfig.level, lessonSetIndex, topicMeta?.code]);

  // Auto-teach aloud on teaching cards (Basic 1–3) AND auto-read Quick Check test practice!
  useEffect(() => {
    setActiveSpokenKey(null);
    if (loadingFreshSet) return undefined;
    if (phase === 'teach' && currentCard && levelConfig.level <= 3 && canSpeak) {
      readCurrentTeachCard(true);
    } else if (phase === 'check' && currentCheck && canSpeak) {
      readCurrentCheck(currentCheck);
    }
    return () => {
      stopSpeaking();
      setActiveSpokenKey(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, cardIdx, aiCheckOverride, levelConfig.level, canSpeak, loadingFreshSet, activeSlides]);

  const handleListen = () => {
    if (!canSpeak) return;
    if (phase === 'teach' && currentCard) {
      readCurrentTeachCard(true);
    } else if (phase === 'check' && currentCheck) {
      readCurrentCheck(currentCheck);
    }
  };

  const handleTapVisualChip = (item, idx) => {
    playTone('click');
    if (!canSpeak) return;
    const spoken = item.teachLine
      ? personalize(item.teachLine)
      : `${item.label} is an example of ${item.tag}.`;
    speakSequence([{ key: `chip-${idx}`, text: spoken }], {
      rate: 0.84,
      onStepStart: (key) => setActiveSpokenKey(key),
      onComplete: () => setActiveSpokenKey(null),
    });
  };

  const resetCheckState = () => {
    setSelected(null);
    setAnsweredCorrectly(false);
    setWrongOnThisCard(false);
    setWrongFeedbackText('');
    setHighlightNextBtn(false);
    setAiCheckOverride(null);
  };

  const resetCardExtras = () => {
    setCoachAiReply('');
    setCardVariation(null);
    setVariationCount(0);
    setSeenVariationLabels([]);
  };

  const handleLoadAnotherExample = async () => {
    if (loadingVariation || !currentCard) return;
    playTone('click');
    setLoadingVariation(true);
    setCoachAiReply('');

    const currentLabels = (currentCard.visualItems || []).map((v) => v.label);
    const allPrevLabels = Array.from(new Set([...seenVariationLabels, ...currentLabels]));

    const res = await generateAiCardVariation({
      track: levelConfig.track,
      level: levelConfig.level,
      classLabel: levelConfig.classLabel,
      cardTitle: currentCard.title,
      cardBody: currentCard.body,
      previousLabels: allPrevLabels,
      studentName: firstName,
    });

    setLoadingVariation(false);

    if (res.ok && res.variation) {
      const nextNum = variationCount + 1;
      setCardVariation(res.variation);
      setVariationCount(nextNum);
      setSeenVariationLabels([
        ...allPrevLabels,
        ...(res.variation.visualItems || []).map((v) => v.label),
      ]);

      // Teach the brand-new visual cards aloud with synchronized highlights!
      if (canSpeak) {
        const seq = [
          ...(res.variation.visualItems || []).map((item, idx) => ({
            key: `chip-${idx}`,
            text: item.teachLine,
          })),
        ];
        if (res.variation.teachOutro) {
          seq.push({ key: 'example', text: res.variation.teachOutro });
        }
        speakSequence(seq, {
          rate: 0.85,
          onStepStart: (key) => setActiveSpokenKey(key),
          onComplete: () => {
            setActiveSpokenKey(null);
            triggerPracticeAttention();
          },
        });
      }
    } else {
      // Offline fallback: ask Coach Ray text explanation
      handleAskCoachRay('Give me another simple Ghanaian example.');
    }
  };

  const handleAskCoachRay = async (customPrompt) => {
    const q = String(customPrompt ?? coachInput).trim();
    if (!q || coachAsking || !currentCard) return;
    playTone('click');
    setCoachAsking(true);
    setCoachInput('');
    const res = await askCoachRayLesson({
      track: levelConfig.track,
      level: levelConfig.level,
      classLabel: levelConfig.classLabel,
      cardTitle: currentCard.title,
      cardBody: currentCard.body,
      studentName: firstName,
      prompt: q,
    });
    setCoachAiReply(res.reply);
    setCoachAsking(false);
    if (canSpeak && res.reply) {
      speakText(res.reply, { rate: 0.86 });
    }
  };

  const handleMoreAiPractice = async () => {
    if (loadingAiPractice || !currentCard) return;
    playTone('click');
    setLoadingAiPractice(true);
    const res = await generateAiCardPractice({
      track: levelConfig.track,
      level: levelConfig.level,
      classLabel: levelConfig.classLabel,
      cardTitle: currentCard.title,
      cardBody: currentCard.body,
      previousQuestion: currentCheck?.question || '',
    });
    setLoadingAiPractice(false);
    if (res.ok && res.question) {
      setSelected(null);
      setAnsweredCorrectly(false);
      setWrongOnThisCard(false);
      setAiCheckOverride(res.question);
    }
  };

  const handleStartCheck = () => {
    playTone('click');
    setHighlightPracticeBtn(false);
    if (currentCheck) {
      resetCheckState();
      setPhase('check');
    } else {
      handleAdvanceAfterCard();
    }
  };

  const buildNoSpoilerWrongHint = (chosenOpt) => {
    const correctOpt = String(currentCheck?.options?.[currentCheck.answer] || '').trim();
    const rawTip = String(currentCard?.tip || currentCard?.body || '').trim();
    // Make sure the hint never leaks the correct option
    const safeTip =
      correctOpt && rawTip.toLowerCase().includes(correctOpt.toLowerCase())
        ? 'Think back to the rule on the card and look carefully at each option.'
        : rawTip;
    return `"${chosenOpt}" does not match the rule here. ${safeTip} Try picking another option!`;
  };

  const handleSelectOption = (idx) => {
    if (answeredCorrectly || !currentCheck) return;
    setSelected(idx);
    if (idx === currentCheck.answer) {
      stopSpeaking();
      playTone('yay');
      triggerCorrectBurst();
      setAnsweredCorrectly(true);
      setWrongFeedbackText('');
      if (!wrongOnThisCard) {
        setFirstTryWins((w) => w + 1);
      }
      if (canSpeak) {
        const cleanExp = String(currentCheck.explanation || '').replace(/^Very good!\s*/i, '');
        setTimeout(() => {
          const started = speakSequence(
            [{ key: 'check-win', text: `Very good! ${cleanExp}` }],
            {
              rate: 0.86,
              onComplete: () => triggerNextCardAttention(),
            }
          );
          if (!started) triggerNextCardAttention();
        }, 620);
      } else {
        setTimeout(() => triggerNextCardAttention(), 620);
      }
    } else {
      const chosenOpt = currentCheck.options[idx];
      const hintMsg = buildNoSpoilerWrongHint(chosenOpt);
      playTone('wrong');
      setWrongOnThisCard(true);
      setWrongFeedbackText(hintMsg);
      if (canSpeak) {
        speakText(hintMsg, { rate: 0.85 });
      }
      // Briefly flash wrong selection, then reset options so the learner can choose again cleanly
      setTimeout(() => {
        setSelected((cur) => (cur === idx ? null : cur));
      }, 750);
    }
  };

  const handleAdvanceAfterCard = () => {
    playTone('click');
    resetCheckState();
    resetCardExtras();
    if (cardIdx + 1 < cards.length) {
      setCardIdx((i) => i + 1);
      setPhase('teach');
    } else if (skipLab) {
      playTone('yay');
      setPhase('done');
    } else {
      setPhase('lab');
    }
  };

  const collectSeenMetadata = () => ({
    seenTitles: cards.map((c) => c.title).filter(Boolean),
    seenExamples: cards.map((c) => c.example).filter(Boolean),
  });

  const handleBackClick = () => {
    stopSpeaking();
    onBack(collectSeenMetadata());
  };

  const handleFinish = () => {
    const xpEarned = 25 + (labDone ? 15 : 0) + firstTryWins * 10;
    onCompleteLesson({
      xpEarned,
      correct: cards.length + (labDone ? 1 : 0),
      answered: cards.length + 1,
      ...collectSeenMetadata(),
    });
  };

  return (
    <div className="journey-stage-card teach-shell">
      <div className="journey-stage-topbar">
        <button type="button" className="game-hub-back-btn" onClick={handleBackClick}>
          <ArrowLeft size={16} /> Back to Level {levelConfig.level}
        </button>
        <div
          className="journey-stage-pill"
          style={{
            background: trackMeta.lightBg,
            color: trackMeta.accentDark,
            borderColor: trackMeta.border,
          }}
        >
          <BookOpen size={14} />{' '}
          {topicMeta ? `${topicMeta.code}: ${topicMeta.title}` : `Stage 1: Learn It • ${levelConfig.displayClass}`}
          {lessonSetIndex > 0 ? ` • ${isAiSet ? 'AI ' : ''}Set #${lessonSetIndex + 1}` : ''}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          {canSpeak && !loadingFreshSet && phase !== 'done' && phase !== 'lab' && (
            <button type="button" className="journey-listen-btn" onClick={handleListen}>
              <Volume2 size={15} /> Listen
            </button>
          )}
          {phase !== 'done' && onSkipLesson && (
            <button
              type="button"
              disabled={!canSkipLesson}
              title={
                canSkipLesson
                  ? 'You already practiced this lesson — skip to next'
                  : 'Practice and complete this lesson first to unlock Skip'
              }
              onClick={() => {
                if (!canSkipLesson) return;
                stopSpeaking();
                playTone('click');
                onSkipLesson();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.42rem 0.85rem',
                borderRadius: 999,
                fontSize: '0.82rem',
                fontWeight: 800,
                border: canSkipLesson ? '1.5px solid #2563eb' : '1.5px solid #cbd5e1',
                background: canSkipLesson ? '#eff6ff' : '#f1f5f9',
                color: canSkipLesson ? '#1d4ed8' : '#94a3b8',
                cursor: canSkipLesson ? 'pointer' : 'not-allowed',
              }}
            >
              {canSkipLesson ? <SkipForward size={14} /> : <Lock size={13} />}
              Skip Lesson
            </button>
          )}
        </div>
      </div>

      {/* Simple Step Pills + Live Progress Meter */}
      <div className="lab-meter-wrap">
        <div className="lab-meter-bar">
          <div
            className="lab-meter-fill"
            style={{ width: `${Math.max(8, meterPct)}%`, background: trackMeta.accent }}
          />
        </div>
        <span className="lab-meter-label">{meterPct}% Complete</span>
      </div>

      {!loadingFreshSet && phase !== 'done' && (
        <div className="lesson-stepper-row" aria-label="Lesson steps">
          {cards.map((c, idx) => {
            const isTeachActive = phase === 'teach' && cardIdx === idx;
            const isCheckActive = phase === 'check' && cardIdx === idx;
            const isActive = isTeachActive || isCheckActive;
            const isDone = phase === 'lab' || cardIdx > idx;
            return (
              <span
                key={idx}
                className={`lesson-step-chip ${isActive ? 'active' : isDone ? 'done' : ''}`}
              >
                <i
                  className={
                    isDone
                      ? 'fa-solid fa-circle-check'
                      : isActive
                      ? 'fa-solid fa-circle-dot'
                      : 'fa-regular fa-circle'
                  }
                  aria-hidden="true"
                />
                {idx + 1}. {isCheckActive ? 'Quick Check' : `Card ${idx + 1}`}
              </span>
            );
          })}
          {!skipLab && (
            <span
              className={`lesson-step-chip ${
                phase === 'lab' ? 'active' : labDone ? 'done' : ''
              }`}
            >
              <i
                className={
                  labDone && phase !== 'lab'
                    ? 'fa-solid fa-circle-check'
                    : phase === 'lab'
                    ? 'fa-solid fa-circle-dot'
                    : 'fa-regular fa-circle'
                }
                aria-hidden="true"
              />
              Hands-On Lab
            </span>
          )}
        </div>
      )}

      {/* ==================== LOADING NEW LESSON SET ==================== */}
      {loadingFreshSet && (
        <div className="journey-lesson-done" style={{ padding: '2.5rem 1.5rem' }}>
          <img
            src={TEACHER_AVATAR_IMG}
            alt="Ayanuvi Godsway"
            className="teach-coach-photo"
            style={{ width: 68, height: 68, margin: '0 auto 0.9rem', display: 'block' }}
          />
          <h2 style={{ marginBottom: '0.4rem' }}>
            Preparing Lesson Set #{lessonSetIndex + 1}...
          </h2>
          <p style={{ maxWidth: 460, margin: '0 auto' }}>
            Ayanuvi Godsway is creating a brand-new set of examples &amp; practice questions for{' '}
            <strong>{levelConfig.topicTitle}</strong> ({levelConfig.displayClass}).
          </p>
        </div>
      )}

      {/* ==================== TEACH CARD ==================== */}
      {!loadingFreshSet && phase === 'teach' && currentCard && (
        <div className="teach-card">
          <div className="teach-card-banner" style={{ background: currentCard.accent }}>
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">
                {currentCard.badge}
                {variationCount > 0 ? ` • FRESH SET #${variationCount + 1}` : ''}
              </span>
              <span className="teach-card-step">
                Lesson {cardIdx + 1} of {cards.length}
              </span>
            </div>
            <div className="teach-card-hero">
              <span className="teach-card-emoji">{currentCard.icon}</span>
              <h2 className="teach-card-title">{currentCard.title}</h2>
            </div>
          </div>

          <div className="teach-card-body">
            <p className="teach-card-desc">{currentCard.body}</p>

            {/* Visual Flashcard Word Chips (highlight in sync with voice + tap to hear!) */}
            {Array.isArray(currentCard.visualItems) && currentCard.visualItems.length > 0 && (
              <div className="teach-visual-grid">
                {currentCard.visualItems.map((item, i) => {
                  const isSpeakingThis = activeSpokenKey === `chip-${i}`;
                  const realImg = item.image || getLessonImageForLabel(item.label);
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`teach-visual-chip ${isSpeakingThis ? 'speaking' : ''}`}
                      onClick={() => handleTapVisualChip(item, i)}
                      title={`Tap to hear "${item.label}"`}
                    >
                      {realImg ? (
                        <img
                          src={realImg}
                          alt={item.label}
                          className="teach-chip-img"
                          loading="lazy"
                        />
                      ) : item.emoji === 'GH₵' ? (
                        <span className="teach-chip-cedi">GH₵</span>
                      ) : (
                        <span className="teach-chip-emoji">{item.emoji}</span>
                      )}
                      <strong className="teach-chip-word">{item.label}</strong>
                      <span className="teach-chip-tag">{item.tag}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className={`teach-example-card ${activeSpokenKey === 'example' ? 'speaking' : ''}`}>
              <div className="teach-example-head">
                <Sparkles size={15} /> Example
              </div>
              <p>{currentCard.example}</p>
            </div>

            <div className="teach-coach-bubble">
              <img
                src={TEACHER_AVATAR_IMG}
                alt="Ayanuvi Godsway"
                className="teach-coach-photo"
              />
              <div>
                <strong>Ayanuvi Godsway’s Tip:</strong> {currentCard.tip}
              </div>
            </div>

            {/* Live AI Tutor: Ask Ayanuvi Godsway Anything! */}
            <div className="teach-ai-box">
              <div className="teach-ai-head">
                <span className="teach-ai-label">
                  <Brain size={15} /> Ask Ayanuvi Godsway AI
                </span>
                <div className="teach-ai-quick-pills">
                  <button
                    type="button"
                    className="teach-ai-pill"
                    disabled={coachAsking || loadingVariation}
                    onClick={handleLoadAnotherExample}
                  >
                    {loadingVariation ? 'Loading new cards...' : '✨ Another example'}
                  </button>
                  <button
                    type="button"
                    className="teach-ai-pill"
                    disabled={coachAsking || loadingVariation}
                    onClick={() => handleAskCoachRay('Explain this in an even simpler way for me.')}
                  >
                    Explain simpler
                  </button>
                </div>
              </div>

              <form
                className="teach-ai-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskCoachRay();
                }}
              >
                <input
                  type="text"
                  className="teach-ai-input"
                  value={coachInput}
                  onChange={(e) => setCoachInput(e.target.value)}
                  placeholder={`Ask Ayanuvi Godsway anything about "${currentCard.title}"...`}
                  disabled={coachAsking}
                />
                <button
                  type="submit"
                  className="teach-ai-send"
                  disabled={coachAsking || !coachInput.trim()}
                >
                  <Send size={14} /> {coachAsking ? 'Thinking...' : 'Ask'}
                </button>
              </form>

              {coachAiReply && (
                <div className="teach-ai-reply">
                  <img
                    src={TEACHER_AVATAR_IMG}
                    alt="Ayanuvi Godsway"
                    className="teach-coach-photo sm"
                  />
                  <p>{coachAiReply}</p>
                </div>
              )}
            </div>

            <div className="teach-card-footer">
              {cardIdx > 0 ? (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    resetCheckState();
                    resetCardExtras();
                    setCardIdx((i) => i - 1);
                  }}
                >
                  <ArrowLeft size={15} /> Previous Card
                </button>
              ) : (
                <span />
              )}

              <button
                ref={practiceBtnRef}
                type="button"
                className={`teach-cta-btn ${highlightPracticeBtn ? 'blink-ready' : ''}`}
                style={{ background: currentCard.accent }}
                onClick={handleStartCheck}
              >
                {currentCheck ? 'Quick Practice (1 Question)' : 'Next Card'}{' '}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== INSTANT 1-QUESTION CHECK AFTER CARD ==================== */}
      {!loadingFreshSet && phase === 'check' && currentCheck && (
        <div className="teach-check-card">
          <div className="teach-check-head">
            <span className="teach-check-badge">
              <HelpCircle size={14} /> QUICK CHECK • CARD {cardIdx + 1}
            </span>
            <span className="teach-check-sub">Test what you just learned!</span>
          </div>

          <h3 className="teach-check-question">{currentCheck.question}</h3>

          <div className="journey-options-grid">
            {currentCheck.options.map((opt, idx) => {
              const isPicked = selected === idx;
              const isCorrect = idx === currentCheck.answer;
              let stateClass = '';
              if (answeredCorrectly && isCorrect) stateClass = 'correct';
              else if (isPicked && !isCorrect) stateClass = 'wrong';

              const isSpeakingOpt = !answeredCorrectly && activeSpokenKey === `opt-${idx}`;

              return (
                <button
                  key={idx}
                  type="button"
                  className={`journey-opt-btn ${stateClass} ${isSpeakingOpt ? 'speaking' : ''}`}
                  onClick={() => handleSelectOption(idx)}
                  disabled={answeredCorrectly}
                >
                  <span className="journey-opt-letter">{OPTION_LETTERS[idx]}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {wrongFeedbackText && !answeredCorrectly && (
            <div className="journey-coach-feedback wrong">
              <Lightbulb size={18} />
              <div>
                <strong>Not quite — try again!</strong>
                <p>{wrongFeedbackText}</p>
              </div>
            </div>
          )}

          {answeredCorrectly && (
            <div className="journey-coach-feedback correct">
              <CheckCircle2 size={18} />
              <div>
                <strong>Very good! You got it!</strong>
                <p>{currentCheck.explanation}</p>
              </div>
            </div>
          )}

          <div className="teach-card-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPhase('teach')}
            >
              <ArrowLeft size={15} /> Re-read Card
            </button>

            {answeredCorrectly && (
              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="teach-ai-more-btn"
                  disabled={loadingAiPractice}
                  onClick={handleMoreAiPractice}
                >
                  <Sparkles size={15} />{' '}
                  {loadingAiPractice ? 'Creating...' : 'Try Another AI Question'}
                </button>
                <button
                  ref={nextCardBtnRef}
                  type="button"
                  className={`teach-cta-btn ${highlightNextBtn ? 'blink-ready' : ''}`}
                  style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)' }}
                  onClick={handleAdvanceAfterCard}
                >
                  {cardIdx + 1 < cards.length
                    ? `Next Card (${cardIdx + 2}/${cards.length})`
                    : skipLab
                    ? 'Finish Lesson!'
                    : 'Try Hands-On Activity!'}{' '}
                  <ArrowRight size={17} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== FINAL HANDS-ON MINI-LAB ==================== */}
      {!loadingFreshSet && phase === 'lab' && (
        <div className="journey-lesson-body">
          <InteractiveLessonLab
            track={levelConfig.track}
            level={levelConfig.level}
            initialVariant={lessonSetIndex}
            onLabSolved={() => setLabDone(true)}
            onLabCelebrationDone={triggerFinishLabAttention}
          />
          <div className="teach-card-footer" style={{ marginTop: '1rem' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setHighlightFinishBtn(false);
                setCardIdx(cards.length - 1);
                setPhase('teach');
              }}
            >
              <ArrowLeft size={15} /> Back to Cards
            </button>
            <button
              ref={finishLabBtnRef}
              type="button"
              className={`teach-cta-btn ${highlightFinishBtn ? 'blink-ready' : ''}`}
              style={{
                background: labDone
                  ? 'linear-gradient(135deg, #16a34a, #22c55e)'
                  : trackMeta.gradient,
              }}
              onClick={() => {
                setHighlightFinishBtn(false);
                playTone('yay');
                setPhase('done');
              }}
            >
              {labDone ? 'Finish Lesson & Claim XP!' : 'Skip & Finish Lesson'}{' '}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}

      {/* ==================== LESSON COMPLETE ==================== */}
      {!loadingFreshSet && phase === 'done' && (
        <div className="journey-lesson-done">
          <div
            className="journey-done-icon"
            style={{ background: trackMeta.lightBg, color: trackMeta.accent }}
          >
            <Award size={42} />
          </div>
          <h2>Very good! Lesson Set #{lessonSetIndex + 1} Complete!</h2>
          <p>
            You finished all <strong>{cards.length}</strong> teaching cards &amp; practice checks for{' '}
            <strong>{levelConfig.topicTitle}</strong> ({levelConfig.displayClass})!
          </p>
          <div className="journey-done-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                if (onRequestNextSet) {
                  onRequestNextSet(collectSeenMetadata());
                } else {
                  setPhase('teach');
                  setCardIdx(0);
                  setFirstTryWins(0);
                  setLabDone(false);
                  resetCheckState();
                }
              }}
            >
              <RotateCcw size={15} /> Take New Lesson Set (#{lessonSetIndex + 2})
            </button>
            <button
              type="button"
              className="teach-cta-btn"
              style={{ background: trackMeta.gradient }}
              onClick={() => {
                if (onGoNextTopic) {
                  const xpEarned = 25 + firstTryWins * 10;
                  onGoNextTopic({
                    xpEarned,
                    correct: cards.length,
                    answered: cards.length,
                    ...collectSeenMetadata(),
                  });
                } else {
                  handleFinish();
                }
              }}
            >
              {nextTopicLabel || `Save & Back to Level ${levelConfig.level}`}{' '}
              <ArrowRight size={17} />
            </button>
          </div>
          <SupportFundLessonCard />
        </div>
      )}
    </div>
  );
}
