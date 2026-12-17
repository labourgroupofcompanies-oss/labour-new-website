import React, { useState } from 'react';
import { Play, GraduationCap, User } from 'lucide-react';
import { LEARNER_CLASSES } from '../lib/gameAi';
import {
  registerUniquePlayer,
  signInExistingPlayer,
  getAvatarById,
  getRememberedProfiles,
  isValidPhoneContact,
} from '../lib/gameStorage';
import { playTone } from '../lib/gameAudio';

export default function PlayerOnboardingModal({ profile, onComplete }) {
  const remembered = getRememberedProfiles();
  const [mode, setMode] = useState(remembered.length > 0 ? 'returning' : 'create'); // 'create' | 'returning'
  const [name, setName] = useState(profile.name === 'Student' ? '' : profile.name || '');
  const [schoolClass, setSchoolClass] = useState(
    LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'Basic 1'
  );
  const [phone, setPhone] = useState(profile.phone || '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [takenName, setTakenName] = useState('');

  const avatar = getAvatarById(profile.avatarId);

  const handleQuickTapProfile = async (savedItem) => {
    if (loading) return;
    setLoading(true);
    setErrorMsg('');
    const res = await signInExistingPlayer(savedItem.name || savedItem.saveCode);
    setLoading(false);
    if (res.ok && res.profile) {
      playTone('grandWin');
      onComplete(res.profile);
    } else {
      setErrorMsg(res.reason || 'Could not load that profile.');
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || loading) return;

    if (!isValidPhoneContact(phone)) {
      setErrorMsg('Please enter a valid phone number (e.g. 024 566 0622) for SMS updates.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuggestions([]);
    setTakenName('');

    const res = await registerUniquePlayer({
      name: name.trim(),
      schoolClass,
      phone: phone.trim(),
    });
    setLoading(false);

    if (res.ok && res.profile) {
      playTone('powerup');
      onComplete(res.profile);
      return;
    }

    if (res.taken) {
      setTakenName(name.trim());
      setSuggestions(res.suggestions || []);
    }
    setErrorMsg(res.reason || 'Could not create account. Please try again.');
  };

  const handleSignInExisting = async (targetName) => {
    const clean = String(targetName ?? name).trim();
    if (!clean || loading) return;
    setLoading(true);
    setErrorMsg('');
    const res = await signInExistingPlayer(clean, phone.trim());
    setLoading(false);
    if (res.ok && res.profile) {
      playTone('grandWin');
      onComplete(res.profile);
    } else {
      setErrorMsg(res.reason || 'Account not found. Check spelling or create a new account.');
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1350,
        backgroundColor: 'rgba(15, 23, 42, 0.76)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0.85rem',
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '445px',
          backgroundColor: '#ffffff',
          borderRadius: '22px',
          border: '2px solid #93c5fd',
          boxShadow: '0 24px 55px rgba(15, 23, 42, 0.35)',
          overflow: 'hidden',
          margin: 'auto',
        }}
      >
        {/* Top Hero Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 58%, #0284c7 100%)',
            padding: '1.2rem 1.25rem 1rem',
            color: '#ffffff',
            textAlign: 'center',
          }}
        >
          <div
            className="animate-float"
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '18px',
              background: avatar.bg,
              border: `3px solid ${avatar.border}`,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              marginBottom: '0.45rem',
              boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
            }}
          >
            {avatar.emoji}
          </div>
          <h2 style={{ margin: '0 0 0.2rem', fontSize: '1.3rem', fontWeight: 900, color: '#ffffff' }}>
            Welcome to Labour Learn!
          </h2>
          <p style={{ margin: 0, fontSize: '0.82rem', color: '#dbeafe', fontWeight: 600 }}>
            Register once — this device remembers your account automatically!
          </p>
        </div>

        {/* Mode Tabs: New Learner vs Returning Learner */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.4rem',
            padding: '0.75rem 1.15rem 0',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('create');
              setErrorMsg('');
              setSuggestions([]);
              setTakenName('');
            }}
            style={{
              padding: '0.55rem 0.65rem',
              borderRadius: '10px',
              border: mode === 'create' ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
              background: mode === 'create' ? '#eff6ff' : '#f8fafc',
              color: mode === 'create' ? '#1d4ed8' : '#475569',
              fontWeight: 800,
              fontSize: '0.82rem',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <i className="fa-solid fa-user-plus" style={{ marginRight: 6 }} aria-hidden="true" />
            New Learner
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('returning');
              setErrorMsg('');
              setSuggestions([]);
              setTakenName('');
            }}
            style={{
              padding: '0.55rem 0.65rem',
              borderRadius: '10px',
              border: mode === 'returning' ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
              background: mode === 'returning' ? '#eff6ff' : '#f8fafc',
              color: mode === 'returning' ? '#1d4ed8' : '#475569',
              fontWeight: 800,
              fontSize: '0.82rem',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <i className="fa-solid fa-user-check" style={{ marginRight: 6 }} aria-hidden="true" />
            Already Registered
          </button>
        </div>

        {/* ==================== CREATE NEW UNIQUE ACCOUNT ==================== */}
        {mode === 'create' && (
          <form onSubmit={handleCreateSubmit} style={{ padding: '1rem 1.15rem 1.25rem' }}>
            <div style={{ marginBottom: '0.8rem' }}>
              <label
                htmlFor="onboard-name"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  color: '#0f172a',
                  marginBottom: '0.28rem',
                }}
              >
                <User size={15} color="#2563eb" /> Learner’s Unique Name
              </label>
              <input
                id="onboard-name"
                type="text"
                required
                className="form-control"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrorMsg('');
                  setSuggestions([]);
                  setTakenName('');
                }}
                placeholder="e.g. Kwame Mensah"
                maxLength={32}
                autoFocus
                style={{ fontWeight: 700, fontSize: '0.94rem' }}
              />
            </div>

            <div style={{ marginBottom: '0.8rem' }}>
              <label
                htmlFor="onboard-class"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  color: '#0f172a',
                  marginBottom: '0.28rem',
                }}
              >
                <GraduationCap size={15} color="#16a34a" /> Select Class
              </label>
              <select
                id="onboard-class"
                className="form-control"
                value={schoolClass}
                onChange={(e) => setSchoolClass(e.target.value)}
                style={{ fontWeight: 700, fontSize: '0.94rem', cursor: 'pointer' }}
              >
                {LEARNER_CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label
                htmlFor="onboard-phone"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  color: '#0f172a',
                  marginBottom: '0.28rem',
                }}
              >
                <i className="fa-solid fa-phone" style={{ color: '#0284c7', fontSize: '0.78rem' }} aria-hidden="true" />
                Parent / Learner Phone (for SMS Updates)
              </label>
              <input
                id="onboard-phone"
                type="tel"
                inputMode="tel"
                required
                className="form-control"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="e.g. 024 566 0622"
                maxLength={16}
                style={{ fontWeight: 700, fontSize: '0.94rem' }}
              />
              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.22rem', fontWeight: 600 }}>
                We use this contact to send helpful learning SMS updates &amp; reminders.
              </div>
            </div>

            {errorMsg && (
              <div
                style={{
                  marginBottom: '0.85rem',
                  padding: '0.65rem 0.78rem',
                  borderRadius: '11px',
                  background: takenName ? '#fffbeb' : '#fef2f2',
                  border: `1.5px solid ${takenName ? '#fcd34d' : '#fca5a5'}`,
                  color: takenName ? '#92400e' : '#b91c1c',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  lineHeight: 1.45,
                }}
              >
                <div>{errorMsg}</div>

                {suggestions.length > 0 && (
                  <div style={{ marginTop: '0.55rem' }}>
                    <div style={{ fontSize: '0.74rem', marginBottom: '0.35rem', color: '#78350f' }}>
                      Tap an available unique name:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {suggestions.map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => {
                            setName(sug);
                            setErrorMsg('');
                            setSuggestions([]);
                            setTakenName('');
                          }}
                          style={{
                            padding: '0.3rem 0.65rem',
                            borderRadius: '999px',
                            border: '1px solid #f59e0b',
                            background: '#ffffff',
                            color: '#92400e',
                            fontWeight: 800,
                            fontSize: '0.76rem',
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                          }}
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {takenName && (
                  <button
                    type="button"
                    onClick={() => handleSignInExisting(takenName)}
                    style={{
                      marginTop: '0.6rem',
                      padding: '0.38rem 0.75rem',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#1d4ed8',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    That’s me — Sign In as “{takenName}”
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !name.trim() || !phone.trim()}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '0.88rem',
                borderRadius: '13px',
                fontSize: '1rem',
                fontWeight: 900,
                background: 'linear-gradient(90deg, #2563eb, #0284c7)',
                border: 'none',
              }}
            >
              <Play size={17} fill="#ffffff" />{' '}
              {loading ? 'Creating Your Account...' : 'Create Account & Start Learning'}
            </button>
          </form>
        )}

        {/* ==================== RETURNING LEARNER (ONE-TAP + NAME RECOVERY) ==================== */}
        {mode === 'returning' && (
          <div style={{ padding: '1rem 1.15rem 1.25rem' }}>
            {remembered.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    color: '#0f172a',
                    marginBottom: '0.45rem',
                  }}
                >
                  Tap Your Account (Saved on This Device):
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {remembered.map((item) => {
                    const av = getAvatarById(item.avatarId);
                    return (
                      <button
                        key={item.saveCode}
                        type="button"
                        disabled={loading}
                        onClick={() => handleQuickTapProfile(item)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          width: '100%',
                          padding: '0.6rem 0.78rem',
                          borderRadius: '12px',
                          border: '1.5px solid #bfdbfe',
                          background: '#f8fafc',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontFamily: 'inherit',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <span
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '11px',
                              background: av.bg,
                              border: `2px solid ${av.border}`,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '1.35rem',
                              flexShrink: 0,
                            }}
                          >
                            {av.emoji}
                          </span>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#0f172a' }}>
                              {item.name}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>
                              {item.schoolClass} · {item.xp || 0} XP
                            </div>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: '0.76rem',
                            fontWeight: 800,
                            color: '#1d4ed8',
                            background: '#eff6ff',
                            padding: '0.28rem 0.65rem',
                            borderRadius: '999px',
                          }}
                        >
                          Continue →
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSignInExisting(name);
              }}
            >
              <div style={{ marginBottom: '0.85rem' }}>
                <label
                  htmlFor="returning-name"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    color: '#0f172a',
                    marginBottom: '0.28rem',
                  }}
                >
                  <User size={15} color="#2563eb" />{' '}
                  {remembered.length > 0 ? 'Or Recover Another Account by Name' : 'Enter Your Registered Name'}
                </label>
                <input
                  id="returning-name"
                  type="text"
                  required
                  className="form-control"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Enter your unique name..."
                  maxLength={32}
                  style={{ fontWeight: 700, fontSize: '0.94rem' }}
                />
              </div>

              {errorMsg && (
                <div
                  style={{
                    marginBottom: '0.85rem',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '10px',
                    background: '#fef2f2',
                    border: '1px solid #fca5a5',
                    color: '#b91c1c',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !name.trim()}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  borderRadius: '13px',
                  fontSize: '0.96rem',
                  fontWeight: 900,
                  background: 'linear-gradient(90deg, #16a34a, #0d9488)',
                  border: 'none',
                }}
              >
                <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />{' '}
                {loading ? 'Loading Your Account...' : 'Load My Account'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
