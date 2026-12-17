import React, { useState } from 'react';
import { Cloud, RefreshCw, UserCheck, X, GraduationCap } from 'lucide-react';
import { LEARNER_CLASSES } from '../lib/gameAi';
import {
  syncPlayerToSupabase,
  signInExistingPlayer,
  saveProfile,
  getAvatarById,
  getRememberedProfiles,
  getPlayerMagicLink,
  isValidPhoneContact,
} from '../lib/gameStorage';
import { playTone } from '../lib/gameAudio';

export default function SaveCodeModal({ profile, onProfileUpdate, onClose }) {
  const [phoneInput, setPhoneInput] = useState(profile.phone || '');
  const [classInput, setClassInput] = useState(
    LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'Basic 1'
  );
  const [switchName, setSwitchName] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const avatar = getAvatarById(profile.avatarId);
  const remembered = getRememberedProfiles().filter((p) => p.saveCode !== profile.saveCode);
  const magicLink = getPlayerMagicLink(profile);

  const handleSaveDetailsAndSync = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (phoneInput.trim() && !isValidPhoneContact(phoneInput)) {
      setStatusMsg('Please enter a valid phone number (e.g. 024 566 0622).');
      return;
    }
    setBusy(true);
    setStatusMsg('');
    const updated = saveProfile({
      ...profile,
      schoolClass: classInput,
      phone: phoneInput.trim(),
    });
    onProfileUpdate(updated);
    const res = await syncPlayerToSupabase(updated);
    setBusy(false);
    playTone('powerup');
    setStatusMsg(
      res.ok
        ? `Saved ${updated.name}’s profile & progress to the cloud!`
        : res.reason || 'Saved safely on this device.'
    );
  };

  const handleSwitchPlayer = async (targetName) => {
    const clean = String(targetName ?? switchName).trim();
    if (!clean || busy) return;
    setBusy(true);
    setStatusMsg('');
    const res = await signInExistingPlayer(clean);
    setBusy(false);
    if (res.ok && res.profile) {
      playTone('grandWin');
      onProfileUpdate(res.profile);
      setPhoneInput(res.profile.phone || '');
      setClassInput(res.profile.schoolClass || 'Basic 1');
      setSwitchName('');
      setStatusMsg(`Switched to ${res.profile.name} (${res.profile.xp} XP)!`);
    } else {
      setStatusMsg(res.reason || `No account found for "${clean}".`);
    }
  };

  const handleCopyMagicLink = async () => {
    if (!magicLink) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(magicLink);
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = magicLink;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // ignore
      }
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2400);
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
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          border: '2px solid #bfdbfe',
          boxShadow: '0 20px 45px rgba(15, 23, 42, 0.3)',
          padding: '1.3rem 1.2rem',
          position: 'relative',
          margin: 'auto',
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

        {/* Active Account Header */}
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
              flexShrink: 0,
            }}
          >
            {avatar.emoji}
          </div>
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: '1.08rem',
                color: '#0f172a',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Cloud size={17} color="#2563eb" /> {profile.name}
            </h3>
            <div style={{ fontSize: '0.76rem', color: '#15803d', fontWeight: 700 }}>
              <i className="fa-solid fa-circle-check" style={{ marginRight: 4 }} aria-hidden="true" />
              Auto-remembered on this device
            </div>
          </div>
        </div>

        {/* Update Class / SMS Contact & Cloud Sync */}
        <form onSubmit={handleSaveDetailsAndSync} style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '0.75rem' }}>
            <div>
              <label
                htmlFor="profile-class-input"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  color: '#0f172a',
                  marginBottom: '0.25rem',
                }}
              >
                <GraduationCap size={13} color="#16a34a" /> Class
              </label>
              <select
                id="profile-class-input"
                className="form-control"
                value={classInput}
                onChange={(e) => setClassInput(e.target.value)}
                style={{ fontWeight: 700, fontSize: '0.86rem', cursor: 'pointer' }}
              >
                {LEARNER_CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-phone-input"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  color: '#0f172a',
                  marginBottom: '0.25rem',
                }}
              >
                <i className="fa-solid fa-phone" style={{ color: '#0284c7', fontSize: '0.72rem' }} aria-hidden="true" />
                SMS Contact
              </label>
              <input
                id="profile-phone-input"
                type="tel"
                inputMode="tel"
                className="form-control"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="024 566 0622"
                maxLength={16}
                style={{ fontWeight: 700, fontSize: '0.86rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="submit"
              disabled={busy}
              className="btn btn-primary"
              style={{ flex: 1, borderRadius: '10px', padding: '0.62rem', fontWeight: 800, fontSize: '0.84rem' }}
            >
              <RefreshCw size={14} /> {busy ? 'Saving...' : 'Save & Sync Now'}
            </button>
            {magicLink && (
              <button
                type="button"
                onClick={handleCopyMagicLink}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '0.62rem 0.85rem',
                  borderRadius: '10px',
                  border: '1.5px solid #93c5fd',
                  backgroundColor: copiedLink ? '#16a34a' : '#eff6ff',
                  color: copiedLink ? '#ffffff' : '#1d4ed8',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
                title="Copy one-tap login link for another phone or computer"
              >
                <i className={copiedLink ? 'fa-solid fa-check' : 'fa-solid fa-link'} aria-hidden="true" />
                {copiedLink ? 'Link Copied!' : 'Copy Login Link'}
              </button>
            )}
          </div>
        </form>

        {/* One-Tap Saved Learners Switcher */}
        {remembered.length > 0 && (
          <div
            style={{
              paddingTop: '0.85rem',
              marginBottom: '0.85rem',
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#475569', marginBottom: '0.45rem' }}>
              Quick Switch (Saved on This Device):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {remembered.map((item) => {
                const av = getAvatarById(item.avatarId);
                return (
                  <button
                    key={item.saveCode}
                    type="button"
                    disabled={busy}
                    onClick={() => handleSwitchPlayer(item.name)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.38rem 0.7rem',
                      borderRadius: '999px',
                      border: '1.5px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#0f172a',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    <span>{av.emoji}</span>
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Switch to another account by name */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSwitchPlayer(switchName);
          }}
          style={{
            paddingTop: '0.85rem',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            gap: '0.45rem',
          }}
        >
          <input
            type="text"
            className="form-control"
            value={switchName}
            onChange={(e) => setSwitchName(e.target.value)}
            placeholder="Switch to another registered name..."
            maxLength={32}
            style={{ fontWeight: 700, fontSize: '0.84rem', flex: 1 }}
          />
          <button
            type="submit"
            disabled={busy || !switchName.trim()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '0.55rem 0.8rem',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#0f172a',
              fontWeight: 800,
              fontSize: '0.8rem',
              cursor: 'pointer',
              fontFamily: 'inherit',
              flexShrink: 0,
            }}
          >
            <UserCheck size={14} /> Switch
          </button>
        </form>

        {statusMsg && (
          <div
            style={{
              marginTop: '0.75rem',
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
