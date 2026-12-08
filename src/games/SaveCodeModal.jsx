import React, { useState } from 'react';
import { Cloud, RefreshCw, UserCheck, X, GraduationCap } from 'lucide-react';
import { LEARNER_CLASSES } from '../lib/gameAi';
import {
  syncPlayerToSupabase,
  signInOrCreateByName,
  getAvatarById,
} from '../lib/gameStorage';
import { playTone } from '../lib/gameAudio';

export default function SaveCodeModal({ profile, onProfileUpdate, onClose }) {
  const [nameInput, setNameInput] = useState(profile.name || '');
  const [classInput, setClassInput] = useState(
    LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1'
  );
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const avatar = getAvatarById(profile.avatarId);

  const handleSyncNow = async () => {
    setBusy(true);
    setStatusMsg('');
    const res = await syncPlayerToSupabase(profile);
    setBusy(false);
    if (res.ok) {
      playTone('powerup');
      setStatusMsg(`Saved ${profile.name}’s XP, Coins & Avatars to the cloud!`);
    } else {
      setStatusMsg(res.reason || 'Saved safely on this device.');
    }
  };

  const handleSwitchOrLoad = async (e) => {
    e.preventDefault();
    if (!nameInput.trim() || busy) return;
    setBusy(true);
    setStatusMsg('');
    const res = await signInOrCreateByName(nameInput.trim(), classInput);
    setBusy(false);
    playTone(res.restored ? 'grandWin' : 'powerup');
    onProfileUpdate(res.profile);
    setStatusMsg(
      res.restored
        ? `Welcome back, ${res.profile.name}! Loaded ${res.profile.xp} XP & ${res.profile.coins} Coins.`
        : `Ready to play as ${res.profile.name} (${res.profile.schoolClass})!`
    );
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1300,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          border: '2px solid #bfdbfe',
          boxShadow: '0 20px 45px rgba(15, 23, 42, 0.3)',
          padding: '1.35rem 1.25rem',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close player profile dialog"
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            width: '32px',
            height: '32px',
            borderRadius: '999px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            color: '#475569',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '14px',
              background: avatar.bg,
              border: `2px solid ${avatar.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.55rem',
            }}
          >
            {avatar.emoji}
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Cloud size={18} color="#2563eb" /> Player Profile &amp; Sync
            </h3>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
              Your name is your unique ID on every device!
            </div>
          </div>
        </div>

        <form onSubmit={handleSwitchOrLoad} style={{ marginBottom: '0.85rem' }}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label
              htmlFor="switch-player-name"
              style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.3rem' }}
            >
              Player Name
            </label>
            <input
              id="switch-player-name"
              type="text"
              required
              className="form-control"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Enter your name..."
              maxLength={32}
              style={{ fontWeight: 700 }}
            />
          </div>

          <div style={{ marginBottom: '0.9rem' }}>
            <label
              htmlFor="switch-player-class"
              style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.3rem' }}
            >
              <GraduationCap size={14} color="#16a34a" /> Class
            </label>
            <select
              id="switch-player-class"
              className="form-control"
              value={classInput}
              onChange={(e) => setClassInput(e.target.value)}
              style={{ fontWeight: 700, cursor: 'pointer' }}
            >
              {LEARNER_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="submit"
              disabled={busy || !nameInput.trim()}
              className="btn btn-primary"
              style={{ flex: 1, borderRadius: '10px', padding: '0.68rem', fontWeight: 800, fontSize: '0.88rem' }}
            >
              <UserCheck size={15} /> {busy ? 'Loading...' : 'Load / Switch Player'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleSyncNow}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '0.68rem 0.9rem',
                borderRadius: '10px',
                border: '1.5px solid #93c5fd',
                backgroundColor: '#eff6ff',
                color: '#1d4ed8',
                fontWeight: 800,
                fontSize: '0.84rem',
                cursor: busy ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <RefreshCw size={14} /> Sync
            </button>
          </div>
        </form>

        {statusMsg && (
          <div
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: '10px',
              backgroundColor: '#f0fdf4',
              border: '1px solid #86efac',
              color: '#15803d',
              fontSize: '0.8rem',
              fontWeight: 700,
            }}
          >
            {statusMsg}
          </div>
        )}
      </div>
    </div>
  );
}
