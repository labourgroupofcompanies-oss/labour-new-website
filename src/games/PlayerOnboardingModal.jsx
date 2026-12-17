import React, { useState } from 'react';
import { Play, GraduationCap, User } from 'lucide-react';
import { LEARNER_CLASSES } from '../lib/gameAi';
import { signInOrCreateByName, getAvatarById } from '../lib/gameStorage';
import { playTone } from '../lib/gameAudio';

export default function PlayerOnboardingModal({ profile, onComplete }) {
  const [name, setName] = useState(profile.name === 'Student' ? '' : profile.name || '');
  const [schoolClass, setSchoolClass] = useState(
    LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1'
  );
  const [loading, setLoading] = useState(false);

  const avatar = getAvatarById(profile.avatarId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || loading) return;
    setLoading(true);
    const res = await signInOrCreateByName(name.trim(), schoolClass);
    setLoading(false);
    playTone(res.restored ? 'grandWin' : 'powerup');
    onComplete(res.profile);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1350,
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          backgroundColor: '#ffffff',
          borderRadius: '22px',
          border: '2px solid #93c5fd',
          boxShadow: '0 24px 55px rgba(15, 23, 42, 0.35)',
          overflow: 'hidden',
        }}
      >
        {/* Top Hero Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 58%, #0284c7 100%)',
            padding: '1.35rem 1.25rem 1.1rem',
            color: '#ffffff',
            textAlign: 'center',
          }}
        >
          <div
            className="animate-float"
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '20px',
              background: avatar.bg,
              border: `3px solid ${avatar.border}`,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.3rem',
              marginBottom: '0.55rem',
              boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
            }}
          >
            {avatar.emoji}
          </div>
          <h2 style={{ margin: '0 0 0.2rem', fontSize: '1.38rem', fontWeight: 900, color: '#ffffff' }}>
            Welcome to Labour Learn!
          </h2>
          <p style={{ margin: 0, fontSize: '0.84rem', color: '#dbeafe', fontWeight: 600 }}>
            Enter your name &amp; class to start learning — your progress saves automatically!
          </p>
        </div>

        {/* Simple Name + Class Form */}
        <form onSubmit={handleSubmit} style={{ padding: '1.25rem' }}>
          <div style={{ marginBottom: '0.9rem' }}>
            <label
              htmlFor="onboard-name"
              style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.82rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.32rem' }}
            >
              <User size={15} color="#2563eb" /> Your Full Name
            </label>
            <input
              id="onboard-name"
              type="text"
              required
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kwame Mensah"
              maxLength={32}
              autoFocus
              style={{ fontWeight: 700, fontSize: '0.96rem' }}
            />
          </div>

          <div style={{ marginBottom: '1.15rem' }}>
            <label
              htmlFor="onboard-class"
              style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.82rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.32rem' }}
            >
              <GraduationCap size={15} color="#16a34a" /> Select Your Class
            </label>
            <select
              id="onboard-class"
              className="form-control"
              value={schoolClass}
              onChange={(e) => setSchoolClass(e.target.value)}
              style={{ fontWeight: 700, fontSize: '0.96rem', cursor: 'pointer' }}
            >
              {LEARNER_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '0.92rem',
              borderRadius: '13px',
              fontSize: '1.05rem',
              fontWeight: 900,
              background: 'linear-gradient(90deg, #2563eb, #0284c7)',
              border: 'none',
            }}
          >
            <Play size={18} fill="#ffffff" /> {loading ? 'Loading Your Profile...' : 'Start Learning'}
          </button>
        </form>
      </div>
    </div>
  );
}
