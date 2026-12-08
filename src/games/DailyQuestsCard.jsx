import React from 'react';
import { Gift, CheckCircle2, Coins, Sparkles } from 'lucide-react';
import {
  DAILY_QUEST_DEFS,
  claimDailyQuest,
  claimDailyChest,
} from '../lib/gameStorage';
import { playTone } from '../lib/gameAudio';
import { triggerCorrectBurst, triggerGrandCelebration } from '../components/GameRewards';

export default function DailyQuestsCard({ quests, playerName = '', onQuestsChange, onProfileChange }) {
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
        border: '2px solid #fde68a',
        borderRadius: '16px',
        padding: '1rem 1.15rem',
        marginBottom: '1.25rem',
        boxShadow: '0 4px 14px rgba(245, 158, 11, 0.08)',
      }}
    >
      {/* Header + Golden Treasure Chest */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.65rem',
          marginBottom: '0.8rem',
        }}
      >
        <div>
          <div style={{ fontWeight: 900, fontSize: '0.98rem', color: '#0f172a', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Gift size={18} color="#d97706" /> {playerName && playerName !== 'Student' ? `${playerName}'s Quests` : "Today's Quests"} ({claimedCount}/{DAILY_QUEST_DEFS.length})
          </div>
          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
            Complete all 3 to open the Golden Chest (+100 Coins &amp; +75 XP)!
          </div>
        </div>

        <button
          type="button"
          disabled={!chestReady}
          onClick={handleOpenChest}
          className={chestReady ? 'hover-lift' : ''}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '0.45rem 0.9rem',
            borderRadius: '999px',
            border: `2px solid ${chestReady ? '#f59e0b' : quests.chestClaimed ? '#86efac' : '#e2e8f0'}`,
            background: chestReady
              ? 'linear-gradient(90deg, #fef08a, #f59e0b)'
              : quests.chestClaimed
                ? '#f0fdf4'
                : '#f8fafc',
            color: chestReady ? '#78350f' : quests.chestClaimed ? '#15803d' : '#94a3b8',
            fontWeight: 900,
            fontSize: '0.8rem',
            cursor: chestReady ? 'pointer' : 'default',
            fontFamily: 'inherit',
          }}
        >
          <span aria-hidden="true" style={{ fontSize: '1.05rem' }}>
            {quests.chestClaimed ? '🏆' : '🧰'}
          </span>
          {quests.chestClaimed ? 'Chest Opened!' : chestReady ? 'OPEN CHEST!' : 'Golden Chest'}
        </button>
      </div>

      {/* 3 Daily Quest Rows */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.6rem' }}>
        {DAILY_QUEST_DEFS.map((q) => {
          const current = Math.min(q.target, quests.progress?.[q.metric] || 0);
          const pct = Math.round((current / q.target) * 100);
          const isDone = current >= q.target;
          const isClaimed = quests.claimed.includes(q.id);

          return (
            <div
              key={q.id}
              style={{
                padding: '0.68rem 0.78rem',
                borderRadius: '12px',
                border: `1.5px solid ${isClaimed ? '#bbf7d0' : isDone ? '#fcd34d' : '#e2e8f0'}`,
                backgroundColor: isClaimed ? '#f0fdf4' : isDone ? '#fffbeb' : '#f8fafc',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
                <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#0f172a' }}>{q.title}</span>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748b' }}>
                  {current}/{q.target}
                </span>
              </div>

              <div style={{ height: '6px', borderRadius: '999px', backgroundColor: '#e2e8f0', overflow: 'hidden', marginBottom: '0.5rem' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: isClaimed ? '#16a34a' : isDone ? '#f59e0b' : '#3b82f6',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem', fontWeight: 800, color: '#b45309' }}>
                  <Coins size={12} /> +{q.rewardCoins} &middot; +{q.rewardXp} XP
                </span>

                {isClaimed ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.73rem', fontWeight: 800, color: '#16a34a' }}>
                    <CheckCircle2 size={13} /> Claimed
                  </span>
                ) : isDone ? (
                  <button
                    type="button"
                    onClick={() => handleClaimQuest(q.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      border: 'none',
                      backgroundColor: '#f59e0b',
                      color: '#ffffff',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    <Sparkles size={11} /> Claim
                  </button>
                ) : (
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8' }}>In Progress</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
