import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  PenTool,
  Trophy,
  Volume2,
} from 'lucide-react';
import { BASIC1_MASTERY_PROJECT } from '../data/englishBasic1';
import { playTone } from '../lib/gameAudio';
import { speakSequence, speakText, stopSpeaking, isSpeechSupported } from '../lib/gameSpeech';
import { triggerCorrectBurst } from '../components/GameRewards';
import { TEACHER_AVATAR_IMG } from '../data/lessonImages';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function validateSentence(raw) {
  const text = String(raw || '').trim();
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 3) {
    return { ok: false, tip: 'Write at least 3 words to make a meaningful sentence.' };
  }
  if (!/^[A-Z]/.test(text)) {
    return { ok: false, tip: 'Start your sentence with a CAPITAL letter.' };
  }
  if (!/[.!?]$/.test(text)) {
    return { ok: false, tip: 'End your sentence with a full stop (.), exclamation mark (!), or question mark (?).' };
  }
  return { ok: true, tip: 'Great sentence!' };
}

export default function Basic1MasteryProject({
  trackMeta,
  playerName = 'Champion',
  onCompleteMastery,
  onBack,
}) {
  const project = BASIC1_MASTERY_PROJECT;
  const canSpeak = isSpeechSupported();

  // Steps: 'read' -> 'questions' -> 'write' -> 'done'
  const [step, setStep] = useState('read');
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [qCorrect, setQCorrect] = useState(false);
  const [wrongMsg, setWrongMsg] = useState('');
  const [firstTryScore, setFirstTryScore] = useState(0);
  const [missedCurrent, setMissedCurrent] = useState(false);

  const [sentences, setSentences] = useState(() => project.writingPrompts.map(() => ''));
  const [showWriteErrors, setShowWriteErrors] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const currentQ = project.questions[qIndex];

  const handleListenPassage = () => {
    if (!canSpeak) return;
    speakSequence(
      [
        { key: 'title', text: project.passageTitle },
        ...project.passageLines.map((line, i) => ({ key: `line-${i}`, text: line })),
      ],
      { rate: 0.84 }
    );
  };

  const handlePickOption = (idx) => {
    if (qCorrect || !currentQ) return;
    setSelected(idx);
    if (idx === currentQ.answer) {
      stopSpeaking();
      playTone('yay');
      triggerCorrectBurst();
      setQCorrect(true);
      setWrongMsg('');
      if (!missedCurrent) {
        setFirstTryScore((s) => s + 1);
      }
      if (canSpeak) {
        speakText(currentQ.explanation, { rate: 0.86 });
      }
    } else {
      playTone('wrong');
      setMissedCurrent(true);
      const hint = 'Look back at Abena’s story above and try another option!';
      setWrongMsg(hint);
      if (canSpeak) {
        speakText(hint, { rate: 0.86 });
      }
      setTimeout(() => {
        setSelected((cur) => (cur === idx ? null : cur));
      }, 700);
    }
  };

  const handleNextQuestion = () => {
    playTone('click');
    stopSpeaking();
    setSelected(null);
    setQCorrect(false);
    setWrongMsg('');
    setMissedCurrent(false);
    if (qIndex + 1 < project.questions.length) {
      setQIndex((i) => i + 1);
    } else {
      setStep('write');
    }
  };

  const validations = sentences.map(validateSentence);
  const allSentencesValid = validations.every((v) => v.ok);

  const handleSubmitWriting = (e) => {
    e.preventDefault();
    setShowWriteErrors(true);
    if (!allSentencesValid) {
      playTone('wrong');
      return;
    }
    stopSpeaking();
    playTone('victory');
    triggerCorrectBurst();
    setStep('done');
    if (canSpeak) {
      speakText(
        `Congratulations ${playerName}! You completed your Basic 1 English Mastery Project!`,
        { rate: 0.86 }
      );
    }
  };

  const handleFinishProject = () => {
    onCompleteMastery({
      xpEarned: 100 + firstTryScore * 10,
      correct: project.questions.length,
      answered: project.questions.length,
      sentences: sentences.map((s) => s.trim()),
    });
  };

  return (
    <div className="journey-stage-card teach-shell">
      <div className="journey-stage-topbar">
        <button
          type="button"
          className="game-hub-back-btn"
          onClick={() => {
            stopSpeaking();
            onBack();
          }}
        >
          <ArrowLeft size={16} /> Back to Basic 1 Lessons
        </button>
        <div
          className="journey-stage-pill"
          style={{
            background: trackMeta.lightBg,
            color: trackMeta.accentDark,
            borderColor: trackMeta.border,
          }}
        >
          <Trophy size={14} /> Basic 1 Mastery Project
        </div>
        {canSpeak && (step === 'read' || step === 'questions') && (
          <button type="button" className="journey-listen-btn" onClick={handleListenPassage}>
            <Volume2 size={15} /> Listen to Passage
          </button>
        )}
      </div>

      {/* Step Indicator */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          flexWrap: 'wrap',
          marginBottom: '1.1rem',
        }}
      >
        {[
          { id: 'read', label: '1. Read Passage' },
          { id: 'questions', label: '2. Answer Questions' },
          { id: 'write', label: '3. Write 5 Sentences' },
        ].map((s) => {
          const active = step === s.id;
          const passed =
            (s.id === 'read' && step !== 'read') ||
            (s.id === 'questions' && (step === 'write' || step === 'done')) ||
            step === 'done';
          return (
            <span
              key={s.id}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: 999,
                fontSize: '0.8rem',
                fontWeight: 700,
                background: passed ? '#dcfce7' : active ? '#ffedd5' : '#f1f5f9',
                color: passed ? '#166534' : active ? '#9a3412' : '#64748b',
                border: active ? '1.5px solid #ea580c' : '1px solid transparent',
              }}
            >
              {passed ? '✓ ' : ''}
              {s.label}
            </span>
          );
        })}
      </div>

      {/* ==================== STEP 1: READ PASSAGE ==================== */}
      {step === 'read' && (
        <div className="teach-card">
          <div className="teach-card-banner" style={{ background: trackMeta.gradient }}>
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">PART 1 OF 3 • READING</span>
              <span className="teach-card-step">Short Passage</span>
            </div>
            <div className="teach-card-hero">
              <span className="teach-card-emoji">📖</span>
              <h2 className="teach-card-title">{project.passageTitle}</h2>
            </div>
          </div>

          <div className="teach-card-body">
            <div
              style={{
                background: '#fffbeb',
                border: '1.5px solid #fde68a',
                borderRadius: 16,
                padding: '1.25rem 1.35rem',
                fontSize: '1.12rem',
                lineHeight: 1.8,
                color: '#1e293b',
                marginBottom: '1.1rem',
              }}
            >
              {project.passageLines.map((line, i) => (
                <p key={i} style={{ margin: i === 0 ? 0 : '0.7rem 0 0' }}>
                  {line}
                </p>
              ))}
            </div>

            <div className="teach-coach-bubble">
              <img src={TEACHER_AVATAR_IMG} alt="Ayanuvi Godsway" className="teach-coach-photo" />
              <div>
                <strong>Ayanuvi Godsway:</strong> Read the passage slowly from left to right. You can tap{' '}
                <strong>Listen to Passage</strong> to hear it read aloud, then answer 4 simple questions!
              </div>
            </div>

            <div className="teach-card-footer">
              <span />
              <button
                type="button"
                className="teach-cta-btn"
                style={{ background: trackMeta.gradient }}
                onClick={() => {
                  stopSpeaking();
                  playTone('click');
                  setStep('questions');
                }}
              >
                Answer Questions (4) <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 2: COMPREHENSION QUESTIONS ==================== */}
      {step === 'questions' && currentQ && (
        <div className="teach-check-card">
          {/* Quick Passage Reference */}
          <details
            open
            style={{
              background: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: 12,
              padding: '0.75rem 1rem',
              marginBottom: '1rem',
            }}
          >
            <summary style={{ cursor: 'pointer', fontWeight: 700, color: '#92400e', fontSize: '0.88rem' }}>
              <BookOpen size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Passage: {project.passageTitle} (tap to hide/show)
            </summary>
            <div style={{ marginTop: '0.5rem', fontSize: '0.94rem', lineHeight: 1.65, color: '#334155' }}>
              {project.passageLines.map((line, i) => (
                <p key={i} style={{ margin: i === 0 ? 0 : '0.4rem 0 0' }}>
                  {line}
                </p>
              ))}
            </div>
          </details>

          <div className="teach-check-head">
            <span className="teach-check-badge">
              <HelpCircle size={14} /> PART 2 OF 3 • QUESTION {qIndex + 1} OF {project.questions.length}
            </span>
            <span className="teach-check-sub">Find the answer in the passage!</span>
          </div>

          <h3 className="teach-check-question">{currentQ.question}</h3>

          <div className="journey-options-grid">
            {currentQ.options.map((opt, idx) => {
              const isPicked = selected === idx;
              const isCorrect = idx === currentQ.answer;
              let stateClass = '';
              if (qCorrect && isCorrect) stateClass = 'correct';
              else if (isPicked && !isCorrect) stateClass = 'wrong';
              return (
                <button
                  key={idx}
                  type="button"
                  className={`journey-opt-btn ${stateClass}`}
                  onClick={() => handlePickOption(idx)}
                  disabled={qCorrect}
                >
                  <span className="journey-opt-letter">{OPTION_LETTERS[idx]}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {wrongMsg && !qCorrect && (
            <div className="journey-coach-feedback wrong">
              <Lightbulb size={18} />
              <div>
                <strong>Try again!</strong>
                <p>{wrongMsg}</p>
              </div>
            </div>
          )}

          {qCorrect && (
            <div className="journey-coach-feedback correct">
              <CheckCircle2 size={18} />
              <div>
                <strong>Very good!</strong>
                <p>{currentQ.explanation}</p>
              </div>
            </div>
          )}

          <div className="teach-card-footer">
            <button type="button" className="btn-secondary" onClick={() => setStep('read')}>
              <ArrowLeft size={15} /> Back to Passage
            </button>
            {qCorrect && (
              <button
                type="button"
                className="teach-cta-btn"
                style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)' }}
                onClick={handleNextQuestion}
              >
                {qIndex + 1 < project.questions.length
                  ? `Next Question (${qIndex + 2}/${project.questions.length})`
                  : 'Go to Part 3: Write 5 Sentences'}{' '}
                <ArrowRight size={17} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ==================== STEP 3: WRITE 5 MEANINGFUL SENTENCES ==================== */}
      {step === 'write' && (
        <form className="teach-card" onSubmit={handleSubmitWriting}>
          <div className="teach-card-banner" style={{ background: 'linear-gradient(135deg, #0284c7, #16a34a)' }}>
            <div className="teach-card-banner-top">
              <span className="teach-card-badge">PART 3 OF 3 • WRITING</span>
              <span className="teach-card-step">About Myself</span>
            </div>
            <div className="teach-card-hero">
              <span className="teach-card-emoji">✍️</span>
              <h2 className="teach-card-title">Write 5 Meaningful Sentences About Yourself</h2>
            </div>
          </div>

          <div className="teach-card-body">
            <div className="teach-coach-bubble" style={{ marginBottom: '1rem' }}>
              <img src={TEACHER_AVATAR_IMG} alt="Ayanuvi Godsway" className="teach-coach-photo" />
              <div>
                <strong>Writing Checklist:</strong> Start every sentence with a <strong>CAPITAL letter</strong>,
                use neat spaces between words, and end with a <strong>full stop (.)</strong>!
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              {project.writingPrompts.map((item, idx) => {
                const v = validations[idx];
                const hasText = sentences[idx].trim().length > 0;
                return (
                  <div
                    key={item.id}
                    style={{
                      background: v.ok ? '#f0fdf4' : '#f8fafc',
                      border: v.ok
                        ? '1.5px solid #86efac'
                        : showWriteErrors && !v.ok
                        ? '1.5px solid #f87171'
                        : '1.5px solid #e2e8f0',
                      borderRadius: 14,
                      padding: '0.85rem 1rem',
                    }}
                  >
                    <label
                      htmlFor={`b1-write-${item.id}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        color: '#0f172a',
                        marginBottom: '0.35rem',
                      }}
                    >
                      <span>
                        <PenTool size={14} style={{ verticalAlign: '-2px', marginRight: 6, color: '#0284c7' }} />
                        {item.label}
                      </span>
                      {v.ok && (
                        <span style={{ color: '#15803d', fontSize: '0.78rem', fontWeight: 700 }}>
                          ✓ Ready!
                        </span>
                      )}
                    </label>
                    <input
                      id={`b1-write-${item.id}`}
                      type="text"
                      value={sentences[idx]}
                      onChange={(e) => {
                        const next = [...sentences];
                        next[idx] = e.target.value;
                        setSentences(next);
                      }}
                      placeholder={item.placeholder}
                      style={{
                        width: '100%',
                        padding: '0.68rem 0.85rem',
                        borderRadius: 10,
                        border: '1px solid #cbd5e1',
                        fontSize: '1rem',
                        color: '#0f172a',
                        background: '#ffffff',
                        boxSizing: 'border-box',
                      }}
                    />
                    <div
                      style={{
                        marginTop: '0.3rem',
                        fontSize: '0.79rem',
                        color: v.ok ? '#15803d' : (hasText || showWriteErrors) ? '#b91c1c' : '#64748b',
                      }}
                    >
                      {v.ok ? v.tip : hasText || showWriteErrors ? v.tip : item.hint}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="teach-card-footer" style={{ marginTop: '1.25rem' }}>
              <button type="button" className="btn-secondary" onClick={() => setStep('questions')}>
                <ArrowLeft size={15} /> Back to Questions
              </button>
              <button
                type="submit"
                className="teach-cta-btn"
                style={{
                  background: allSentencesValid
                    ? 'linear-gradient(135deg, #16a34a, #22c55e)'
                    : trackMeta.gradient,
                }}
              >
                <Trophy size={16} /> Submit Mastery Project
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ==================== STEP 4: MASTERY COMPLETE ==================== */}
      {step === 'done' && (
        <div className="journey-lesson-done">
          <div
            className="journey-done-icon"
            style={{ background: '#fef9c3', color: '#ca8a04' }}
          >
            <Award size={44} />
          </div>
          <h2>Congratulations, {playerName}! Basic 1 Mastered!</h2>
          <p>
            You read the passage, answered all 4 questions, and wrote 5 meaningful sentences about yourself!
          </p>

          <div
            style={{
              textAlign: 'left',
              maxWidth: 540,
              margin: '1.1rem auto',
              background: '#fffbeb',
              border: '1.5px solid #fde68a',
              borderRadius: 16,
              padding: '1rem 1.25rem',
            }}
          >
            <strong style={{ display: 'block', marginBottom: '0.5rem', color: '#92400e' }}>
              ✨ About Myself (by {playerName}):
            </strong>
            <ol style={{ margin: 0, paddingLeft: '1.25rem', color: '#1e293b', lineHeight: 1.7 }}>
              {sentences.map((s, i) => (
                <li key={i}>{s.trim()}</li>
              ))}
            </ol>
          </div>

          <div className="journey-done-actions">
            <button
              type="button"
              className="teach-cta-btn"
              style={{ background: trackMeta.gradient }}
              onClick={handleFinishProject}
            >
              Claim Basic 1 Mastery &amp; +100 XP <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
