import React from 'react';
import { getLessonSetState } from '../lib/gameStorage';

const TOPIC_ICONS = {
  'B1.01': 'fa-solid fa-font',
  'B1.02': 'fa-solid fa-volume-high',
  'B1.03': 'fa-solid fa-puzzle-piece',
  'B1.04': 'fa-solid fa-ear-listen',
  'B1.05': 'fa-solid fa-music',
  'B1.06': 'fa-solid fa-cubes',
  'B1.07': 'fa-solid fa-link',
  'B1.08': 'fa-solid fa-people-group',
  'B1.09': 'fa-solid fa-person-running',
  'B1.10': 'fa-solid fa-tag',
  'B1.11': 'fa-solid fa-hand-point-right',
  'B1.12': 'fa-solid fa-hands-clapping',
  'B1.13': 'fa-solid fa-pen-nib',
  'B1.14': 'fa-solid fa-circle-question',
  'B1.15': 'fa-solid fa-book-open',
  'B1.16': 'fa-solid fa-book-open-reader',
  'B1.17': 'fa-solid fa-pencil',
  'B1.18': 'fa-solid fa-headphones',
};

export default function EnglishCurriculumHub({
  levelConfig,
  levelState,
  completedTopics = [],
  onSelectTopic,
  onStartMasteryProject,
  onBack,
}) {
  const topics = levelConfig.structuredTopics || [];
  const completedSet = new Set(completedTopics);
  const doneCount = topics.filter((t) => completedSet.has(t.code)).length;
  const totalCount = topics.length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const allTopicsDone = totalCount > 0 && doneCount >= totalCount;

  const nextTopicIdx = topics.findIndex((t) => !completedSet.has(t.code));
  const nextTopic = nextTopicIdx >= 0 ? topics[nextTopicIdx] : null;

  return (
    <div className="hub-wrap">
      {/* Clean Hero Progress Card */}
      <section className="hub-hero">
        <div className="hub-hero-top">
          <button type="button" className="hub-back-btn" onClick={onBack}>
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            All Levels
          </button>

          <div className="learn-stars" aria-label={`${levelState.stars} of 3 stars`}>
            {[1, 2, 3].map((s) => (
              <i
                key={s}
                className={`fa-solid fa-star ${levelState.stars >= s ? 'filled' : 'empty'}`}
                style={{ fontSize: '0.95rem' }}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>

        <div className="hub-hero-main">
          <div className="hub-hero-left">
            <div className="hub-hero-icon">
              <i className="fa-solid fa-font" aria-hidden="true" />
            </div>
            <div>
              <h1>{levelConfig.displayClass} English</h1>
              <div className="hub-progress-row">
                <span>
                  {doneCount} / {totalCount} lessons
                </span>
                <span>·</span>
                <span>{progressPct}%</span>
              </div>
              <div className="hub-progress-track">
                <div
                  className="hub-progress-fill"
                  style={{ width: `${Math.max(4, progressPct)}%` }}
                />
              </div>
            </div>
          </div>

          {nextTopic ? (
            <button
              type="button"
              className="hub-next-cta"
              onClick={() => onSelectTopic(nextTopic.code)}
            >
              <i className="fa-solid fa-play" aria-hidden="true" />
              Continue {nextTopic.code}
            </button>
          ) : (
            <button
              type="button"
              className="hub-next-cta"
              onClick={onStartMasteryProject}
            >
              <i className="fa-solid fa-trophy" aria-hidden="true" />
              Mastery Project
            </button>
          )}
        </div>
      </section>

      {/* Section Heading */}
      <div className="hub-list-head">
        <h2>
          <i className="fa-solid fa-list-check" aria-hidden="true" />
          Lessons (B1.01 – B1.18)
        </h2>
        <span className="hub-list-hint">Complete each lesson to unlock the next</span>
      </div>

      {/* 18-Lesson Clean Grid */}
      <div className="hub-lessons-grid">
        {topics.map((topic, idx) => {
          const isDone = completedSet.has(topic.code);
          const isUnlocked = idx === 0 || completedSet.has(topics[idx - 1].code) || isDone;
          const isUpNext = idx === nextTopicIdx;
          const setInfo = getLessonSetState('english', levelConfig.level, topic.code);
          const iconClass = TOPIC_ICONS[topic.code] || 'fa-solid fa-book';

          return (
            <button
              key={topic.code}
              type="button"
              disabled={!isUnlocked}
              onClick={() => isUnlocked && onSelectTopic(topic.code)}
              className={`hub-lesson-card ${isUnlocked ? 'unlocked' : 'locked'} ${
                isDone ? 'done' : isUpNext ? 'up-next' : ''
              }`}
            >
              <div className="hub-lesson-top">
                <span className="hub-lesson-code">{topic.code}</span>
                {isDone ? (
                  <span className="hub-lesson-status done">
                    <i className="fa-solid fa-circle-check" aria-hidden="true" /> Done
                  </span>
                ) : isUpNext ? (
                  <span className="hub-lesson-status next">
                    <i className="fa-solid fa-bolt" aria-hidden="true" /> Up Next
                  </span>
                ) : (
                  <span className="hub-lesson-status locked">
                    <i className="fa-solid fa-lock" aria-hidden="true" /> Locked
                  </span>
                )}
              </div>

              <div className="hub-lesson-body">
                <span className="hub-lesson-icon">
                  <i className={iconClass} aria-hidden="true" />
                </span>
                <h3>{topic.title}</h3>
              </div>

              <div className="hub-lesson-foot">
                {isUnlocked ? (
                  <>
                    <span style={{ color: '#64748b', fontWeight: 600 }}>
                      {isDone ? `Set #${setInfo.setIndex + 1}` : setInfo.setIndex > 0 ? `Set #${setInfo.setIndex + 1}` : 'Ready'}
                    </span>
                    <span className="hub-lesson-action">
                      <i className={isDone ? 'fa-solid fa-rotate-right' : 'fa-solid fa-play'} aria-hidden="true" />
                      {isDone ? 'Practice' : setInfo.setIndex > 0 ? 'Continue' : 'Start'}
                    </span>
                  </>
                ) : (
                  <span className="hub-lesson-status locked">
                    <i className="fa-solid fa-lock" aria-hidden="true" /> Complete {topics[idx - 1].code}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Mastery Project Capstone */}
      <section className={`hub-mastery-card ${allTopicsDone ? 'unlocked' : ''}`}>
        <div className="hub-mastery-left">
          <div className="hub-mastery-icon">
            <i className="fa-solid fa-trophy" aria-hidden="true" />
          </div>
          <div>
            <h3>Basic 1 Mastery Project</h3>
            <p>Read, answer &amp; write 5 sentences about yourself.</p>
          </div>
        </div>

        {allTopicsDone ? (
          <button type="button" className="hub-mastery-btn" onClick={onStartMasteryProject}>
            <i className="fa-solid fa-play" aria-hidden="true" />
            {levelState.mastered ? 'Redo Project' : 'Start Project'}
          </button>
        ) : (
          <span className="hub-mastery-lock">
            <i className="fa-solid fa-lock" aria-hidden="true" />
            {doneCount}/{totalCount} lessons
          </span>
        )}
      </section>
    </div>
  );
}
