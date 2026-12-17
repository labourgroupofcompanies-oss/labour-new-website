import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Gamepad2,
  Sword,
  Star,
  CheckCircle2,
  Play,
  Trophy,
  Sparkles,
  Lock,
} from 'lucide-react';

export default function LevelStageHub({
  levelConfig,
  trackMeta,
  levelState,
  lessonSetIndex = 0,
  onStartLesson,
  onStartArcade,
  onStartBoss,
  onBack,
  onGoNextLevel,
  nextLevelUnlocked,
}) {
  const { level, displayClass, worldName, topicTitle, gesStrands, arcadeName, emblem } = levelConfig;
  const nextSetNum = Math.max(1, Number(lessonSetIndex) + 1);

  return (
    <div className="journey-level-hub">
      <div className="journey-level-hub-head" style={{ background: trackMeta.gradient }}>
        <button type="button" className="journey-back-light" onClick={onBack}>
          <ArrowLeft size={16} /> Back to {trackMeta.shortLabel} Map
        </button>

        <div className="journey-level-hub-meta">
          <span className="journey-level-chip">
            LEVEL {level} • {displayClass}
          </span>
          <div className="journey-stars-row" aria-label={`${levelState.stars} of 3 stars`}>
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={24}
                fill={levelState.stars >= s ? '#facc15' : 'rgba(255,255,255,0.22)'}
                color={levelState.stars >= s ? '#fde047' : 'rgba(255,255,255,0.45)'}
              />
            ))}
          </div>
        </div>

        <div className="journey-hub-hero-row">
          <span className="journey-hub-emblem">{emblem || '⭐'}</span>
          <div>
            <h1 className="journey-level-hub-title">{worldName}</h1>
            <p className="journey-level-hub-topic">{topicTitle}</p>
            <p className="journey-level-hub-strands">
              <strong>GES Syllabus:</strong> {gesStrands}
            </p>
          </div>
        </div>

        {levelState.mastered && (
          <div className="journey-mastered-banner">
            <Trophy size={16} /> Level {level} Mastered! (Best Boss Score: {levelState.bossBestPct}%)
            {level < 9 && nextLevelUnlocked && (
              <button type="button" className="journey-next-lvl-btn" onClick={onGoNextLevel}>
                Go to Level {level + 1} →
              </button>
            )}
          </div>
        )}
      </div>

      <div className="journey-stages-grid">
        {/* Stage 1: Learn It */}
        <div className={`journey-stage-tile learn ${levelState.lessonDone ? 'completed' : ''}`}>
          <div className="journey-stage-num">STAGE 1 • LEARN</div>
          <div className="journey-stage-icon">
            <BookOpen size={28} />
          </div>
          <h3>Learn It</h3>
          <p>Visual GES mini-lesson with worked Ghanaian examples &amp; 3 guided Coach Tip tries.</p>
          <div className="journey-stage-foot">
            {levelState.lessonDone ? (
              <span className="journey-done-pill">
                <CheckCircle2 size={14} /> Completed
              </span>
            ) : (
              <span className="journey-xp-pill">
                <Sparkles size={13} /> +45 XP
              </span>
            )}
            <button type="button" className="journey-stage-btn learn" onClick={onStartLesson}>
              <Play size={14} fill="currentColor" />{' '}
              {lessonSetIndex > 0 ? `New Set #${nextSetNum}` : levelState.lessonDone ? 'New Set' : 'Start'}
            </button>
          </div>
        </div>

        {/* Stage 2: Play It */}
        <div className={`journey-stage-tile play ${levelState.arcadeDone ? 'completed' : ''}`}>
          <div className="journey-stage-num">STAGE 2 • ARCADE</div>
          <div className="journey-stage-icon">
            <Gamepad2 size={28} />
          </div>
          <h3>Play: {arcadeName}</h3>
          <p>Fast arcade action tailored to {displayClass} to sharpen speed, accuracy &amp; earn coins.</p>
          <div className="journey-stage-foot">
            {levelState.arcadeDone ? (
              <span className="journey-done-pill">
                <CheckCircle2 size={14} /> Played
              </span>
            ) : (
              <span className="journey-xp-pill">
                <Sparkles size={13} /> Coins &amp; XP
              </span>
            )}
            <button type="button" className="journey-stage-btn play" onClick={onStartArcade}>
              <Play size={14} fill="currentColor" /> Play Now
            </button>
          </div>
        </div>

        {/* Stage 3: Master It (Level Boss) */}
        <div className={`journey-stage-tile boss ${levelState.mastered ? 'completed' : ''}`}>
          <div className="journey-stage-num">STAGE 3 • MASTERY BOSS</div>
          <div className="journey-stage-icon">
            <Sword size={28} />
          </div>
          <h3>Level {level} Boss</h3>
          <p>
            Defeat the 6-question {displayClass} GES Boss (score 60%+) to{' '}
            <strong>master Level {level}</strong>
            {level >= 4 && level < 9 ? ` and unlock Level ${level + 1}!` : '!'}
          </p>
          <div className="journey-stage-foot">
            {levelState.mastered ? (
              <span className="journey-done-pill">
                <CheckCircle2 size={14} /> Best: {levelState.bossBestPct}%
              </span>
            ) : (
              <span className="journey-xp-pill boss-pill">
                {level >= 4 && level < 9 ? (
                  <>
                    <Lock size={13} /> Unlocks LV {level + 1}
                  </>
                ) : (
                  <>
                    <Trophy size={13} /> 1–3 Stars
                  </>
                )}
              </span>
            )}
            <button type="button" className="journey-stage-btn boss" onClick={onStartBoss}>
              <Sword size={14} /> {levelState.mastered ? 'Rematch' : 'Fight Boss'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
