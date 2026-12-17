import React from 'react';
import {
  DAILY_QUEST_DEFS,
  claimDailyQuest,
  claimDailyChest,
} from '../lib/gameStorage';
import { playTone } from '../lib/gameAudio';
import { triggerCorrectBurst, triggerGrandCelebration } from '../components/GameRewards';

export default function DailyQuestsCard({ quests, onQuestsChange, onProfileChange }) {
  if (!quests) return null;

  const claimedCount = DAILY_QUEST_DEFS.filter((q) => quests.claimed.includes(q.id)).length;
  const chestReady = claimedCount === DAILY_QUEST_DEFS.length && !quests.chestClaimed;

  const handleClaimQuest = (questId) => {
    const res = claimDailyQuest(questId);
    if (!res) return;
    playTone('powerup');
    triggerCorrectBurst(3);
    onQuestsChange(res.quests);
    onProfileChange(res.profile);
  };

  const handleOpenChest = () => {
    const res = claimDailyChest();
    if (!res) return;
    playTone('grandWin');
    triggerGrandCelebration(true);
    onQuestsChange(res.quests);
    onProfileChange(res.profile);
  };

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '1rem 1.15rem',
        boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
      }}
    >
      {/* Header + Chest */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.65rem',
          marginBottom: '0.85rem',
        }}
      >
        <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#0f172a', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <i className="fa-solid fa-bullseye" style={{ color: '#1d4ed8' }} aria-hidden="true" />
          Daily Quests ({claimedCount}/{DAILY_QUEST_DEFS.length})
        </div>

        <button
          type="button"
          disabled={!chestReady}
          onClick={handleOpenChest}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '0.38rem 0.8rem',
            borderRadius: '999px',
            border: `1px solid ${chestReady ? '#f59e0b' : quests.chestClaimed ? '#86efac' : '#e2e8f0'}`,
            background: chestReady ? '#fef3c7' : quests.chestClaimed ? '#f0fdf4' : '#f8fafc',
            color: chestReady ? '#92400e' : quests.chestClaimed ? '#15803d' : '#64748b',
            fontWeight: 700,
            fontSize: '0.78rem',
            cursor: chestReady ? 'pointer' : 'default',
            fontFamily: 'inherit',
          }}
        >
          <i className={quests.chestClaimed ? 'fa-solid fa-trophy' : 'fa-solid fa-gift'} aria-hidden="true" />
          {quests.chestClaimed ? 'Opened' : chestReady ? 'Open Chest' : 'Bonus Chest'}
        </button>
      </div>

      {/* 3 Compact Quest Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.65rem' }}>
        {DAILY_QUEST_DEFS.map((q) => {
          const current = Math.min(q.target, quests.progress?.[q.metric] || 0);
          const pct = Math.round((current / q.target) * 100);
          const isDone = current >= q.target;
          const isClaimed = quests.claimed.includes(q.id);

          return (
            <div
              key={q.id}
              style={{
                padding: '0.7rem 0.85rem',
                borderRadius: '12px',
                border: `1px solid ${isClaimed ? '#bbf7d0' : isDone ? '#fde68a' : '#e2e8f0'}`,
                backgroundColor: isClaimed ? '#f0fdf4' : isDone ? '#fffbeb' : '#f8fafc',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.82rem', color: '#0f172a' }}>{q.title}</span>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>
                  {current}/{q.target}
                </span>
              </div>

              <div style={{ height: '5px', borderRadius: '999px', backgroundColor: '#e2e8f0', overflow: 'hidden', marginBottom: '0.5rem' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: isClaimed ? '#16a34a' : isDone ? '#f59e0b' : '#2563eb',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem', fontWeight: 600, color: '#b45309' }}>
                  <i className="fa-solid fa-coins" aria-hidden="true" /> +{q.rewardCoins} · +{q.rewardXp} XP
                </span>

                {isClaimed ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.73rem', fontWeight: 700, color: '#16a34a' }}>
                    <i className="fa-solid fa-circle-check" aria-hidden="true" /> Claimed
                  </span>
                ) : isDone ? (
                  <button
                    type="button"
                    onClick={() => handleClaimQuest(q.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      border: 'none',
                      backgroundColor: '#f59e0b',
                      color: '#ffffff',
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    <i className="fa-solid fa-gift" aria-hidden="true" /> Claim
                  </button>
                ) : (
                  <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#94a3b8' }}>Active</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
