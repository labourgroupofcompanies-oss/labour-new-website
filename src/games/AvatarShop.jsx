import React, { useState } from 'react';
import { Coins, Check, Lock, Sparkles } from 'lucide-react';
import { AVATARS, unlockOrEquipAvatar } from '../lib/gameStorage';
import { playTone } from '../lib/gameAudio';

export default function AvatarShop({ profile, onProfileUpdate }) {
  const [notice, setNotice] = useState('');
  const owned = Array.isArray(profile.unlockedAvatars) ? profile.unlockedAvatars : ['cadet'];
  const coins = Number(profile.coins) || 0;

  const handleAction = (avatar) => {
    const res = unlockOrEquipAvatar(avatar.id);
    if (!res) return;
    if (res.ok) {
      playTone(res.action === 'unlocked' ? 'grandWin' : 'powerup');
      onProfileUpdate(res.profile);
      setNotice(
        res.action === 'unlocked'
          ? `Unlocked & equipped ${avatar.name}!`
          : `Equipped ${avatar.name}!`
      );
    } else {
      playTone('wrong');
      setNotice(`${res.reason} — play any game to earn more coins!`);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h2 style={{ margin: '0 0 0.2rem', fontSize: '1.35rem', display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
            <Sparkles size={20} color="#d97706" /> Hero Avatar Shop
          </h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: '#475569' }}>
            Earn coins from every game and unlock heroes for Bridge Dash &amp; Boss Battle!
          </p>
        </div>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '0.45rem 0.9rem',
            borderRadius: '999px',
            backgroundColor: '#fef3c7',
            border: '1.5px solid #fcd34d',
            color: '#92400e',
            fontWeight: 900,
            fontSize: '0.92rem',
          }}
        >
          <Coins size={16} color="#d97706" /> {coins} Coins
        </span>
      </div>

      {notice && (
        <div
          style={{
            marginBottom: '0.9rem',
            padding: '0.55rem 0.85rem',
            borderRadius: '10px',
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#1d4ed8',
            fontSize: '0.84rem',
            fontWeight: 700,
          }}
        >
          {notice}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.8rem' }}>
        {AVATARS.map((av) => {
          const isOwned = owned.includes(av.id);
          const isEquipped = (profile.avatarId || 'cadet') === av.id;
          const canAfford = coins >= av.cost;

          return (
            <button
              key={av.id}
              type="button"
              onClick={() => handleAction(av)}
              style={{
                padding: '1rem 0.7rem',
                borderRadius: '16px',
                border: `2px solid ${isEquipped ? '#16a34a' : av.border}`,
                backgroundColor: isEquipped ? '#f0fdf4' : av.bg,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.4rem',
                boxShadow: isEquipped ? '0 4px 0 #16a34a' : `0 4px 0 ${av.border}`,
                fontFamily: 'inherit',
                position: 'relative',
              }}
            >
              <div style={{ fontSize: '2.2rem', lineHeight: 1 }} aria-hidden="true">
                {av.emoji}
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0f172a' }}>{av.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#475569', fontWeight: 600 }}>{av.title}</div>
              {av.perkShort && (
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    color: '#1d4ed8',
                    backgroundColor: 'rgba(255, 255, 255, 0.85)',
                    border: '1px solid #bfdbfe',
                    borderRadius: '999px',
                    padding: '0.14rem 0.5rem',
                  }}
                >
                  ⚡ {av.perkShort}
                </div>
              )}

              <span
                style={{
                  marginTop: '0.2rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '999px',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  backgroundColor: isEquipped
                    ? '#16a34a'
                    : isOwned
                      ? '#1d4ed8'
                      : canAfford
                        ? '#d97706'
                        : '#94a3b8',
                  color: '#ffffff',
                }}
              >
                {isEquipped ? (
                  <>
                    <Check size={12} /> Equipped
                  </>
                ) : isOwned ? (
                  'Equip'
                ) : (
                  <>
                    <Lock size={11} /> {av.cost} Coins
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
