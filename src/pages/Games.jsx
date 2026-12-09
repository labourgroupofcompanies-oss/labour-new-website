import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Trophy,
  Flame,
  Users,
  Star,
  Edit3,
  Calendar,
  Calculator,
  Type,
  Award,
  Lock,
  BookOpen,
  FlaskConical,
  Globe,
  Monitor,
  GraduationCap,
  CheckCircle2,
  Target,
  Rocket,
  Sword,
  Layers,
  Zap,
  Coins,
  Sparkles,
  Volume2,
  VolumeX,
  Cloud,
} from 'lucide-react';
import SEO from '../components/SEO';
import AdSlot from '../components/AdSlot';
import CompetitionZone from '../components/CompetitionZone';
import InstallGamesAppBanner from '../components/InstallGamesAppBanner';
import MathMeteorDefense from '../games/MathMeteorDefense';
import BossBattleQuiz from '../games/BossBattleQuiz';
import BalloonPopSpelling from '../games/BalloonPopSpelling';
import ConceptMatchGame from '../games/ConceptMatchGame';
import BridgeDashRunner from '../games/BridgeDashRunner';
import AvatarShop from '../games/AvatarShop';
import GameLaunchScreen from '../games/GameLaunchScreen';
import DailyQuestsCard from '../games/DailyQuestsCard';
import SaveCodeModal from '../games/SaveCodeModal';
import PlayerOnboardingModal from '../games/PlayerOnboardingModal';
import { isSoundMuted, toggleSoundMuted, playTone } from '../lib/gameAudio';
import {
  AI_TOPICS,
  LEARNER_CLASSES,
  getGhanaSyllabusFocus,
  getDailyChallengeQuestions,
  getAiDailyChallenge,
  generateAiTopicQuiz,
} from '../lib/gameAi';
import {
  BADGES,
  getLevelInfo,
  loadProfile,
  saveProfile,
  loadGroups,
  saveGroups,
  syncGroupsFromSupabase,
  recordGamePoints,
  createOrJoinGroup,
  loadSchools,
  syncSchoolsFromSupabase,
  joinOrCreateSchool,
  addPointsToSchool,
  loadWeakSpots,
  getAvatarById,
  loadDailyQuests,
  signInOrCreateByName,
} from '../lib/gameStorage';

/* ============================================================================
   VISUAL GAME HUB CARDS (Crisp Lucide icons, color-coded, simple 1â€“2 words)
   ============================================================================ */
const GAME_TILES = [
  {
    id: 'math',
    icon: Rocket,
    tag: 'ARCADE',
    title: 'Math Meteor',
    sub: 'Blast falling equations',
    gradient: 'linear-gradient(145deg, #0f172a 0%, #0369a1 55%, #0ea5e9 100%)',
    border: '#38bdf8',
    lip: '#075985',
    shadow: 'rgba(14, 165, 233, 0.32)',
  },
  {
    id: 'ai',
    icon: Sword,
    tag: 'RPG BATTLE',
    title: 'Boss Battle',
    sub: 'Defeat GES subject bosses',
    gradient: 'linear-gradient(145deg, #1e1b4b 0%, #2563eb 55%, #4f46e5 100%)',
    border: '#93c5fd',
    lip: '#1e3a8a',
    shadow: 'rgba(37, 99, 235, 0.32)',
  },
  {
    id: 'spelling',
    icon: Type,
    tag: 'SPELLING BEE',
    title: 'Balloon Spell',
    sub: 'Pop letters & hear words',
    gradient: 'linear-gradient(145deg, #c2410c 0%, #f97316 58%, #fb923c 100%)',
    border: '#fed7aa',
    lip: '#9a3412',
    shadow: 'rgba(249, 115, 22, 0.32)',
  },
  {
    id: 'runner',
    icon: Zap,
    tag: '3-LANE RUNNER',
    title: 'Bridge Dash',
    sub: 'Steer into the right gate',
    gradient: 'linear-gradient(145deg, #831843 0%, #db2777 55%, #a855f7 100%)',
    border: '#f9a8d4',
    lip: '#701a75',
    shadow: 'rgba(219, 39, 119, 0.32)',
  },
  {
    id: 'match',
    icon: Layers,
    tag: 'MEMORY',
    title: 'Concept Match',
    sub: 'Flip & match syllabus pairs',
    gradient: 'linear-gradient(145deg, #064e3b 0%, #0d9488 58%, #14b8a6 100%)',
    border: '#5eead4',
    lip: '#115e59',
    shadow: 'rgba(13, 148, 136, 0.3)',
  },
  {
    id: 'daily',
    icon: Calendar,
    tag: '+50 XP BONUS',
    title: 'Daily Boss',
    sub: 'Fresh daily mixed challenge',
    gradient: 'linear-gradient(145deg, #78350f 0%, #d97706 58%, #f59e0b 100%)',
    border: '#fde68a',
    lip: '#92400e',
    shadow: 'rgba(217, 119, 6, 0.32)',
  },
  {
    id: 'shop',
    icon: Sparkles,
    tag: 'HEROES',
    title: 'Avatar Shop',
    sub: 'Unlock powers with coins',
    gradient: 'linear-gradient(145deg, #713f12 0%, #ca8a04 58%, #eab308 100%)',
    border: '#fef08a',
    lip: '#854d0e',
    shadow: 'rgba(202, 138, 4, 0.3)',
  },
  {
    id: 'groups',
    icon: Trophy,
    tag: 'MULTIPLAYER',
    title: 'Competition Zone',
    sub: 'Schools & team leaderboards',
    gradient: 'linear-gradient(145deg, #3b0764 0%, #6d28d9 58%, #8b5cf6 100%)',
    border: '#ddd6fe',
    lip: '#4c1d95',
    shadow: 'rgba(109, 40, 217, 0.32)',
  },
];

const TOPIC_VISUALS = {
  math: { icon: Calculator, short: 'Math', bg: '#f0fdf4', border: '#86efac', color: '#15803d' },
  science: { icon: FlaskConical, short: 'Science', bg: '#ecfeff', border: '#67e8f9', color: '#0e7490' },
  english: { icon: BookOpen, short: 'English', bg: '#eff6ff', border: '#93c5fd', color: '#1d4ed8' },
  ghana: { icon: Globe, short: 'Ghana', bg: '#fffbeb', border: '#fcd34d', color: '#b45309' },
  ict: { icon: Monitor, short: 'ICT', bg: '#f5f3ff', border: '#c4b5fd', color: '#6d28d9' },
  bece: { icon: GraduationCap, short: 'Mix Quiz', bg: '#fef2f2', border: '#fca5a5', color: '#b91c1c' },
};

function ClassSelectorBar({ value, onChange, disabled = false, accent = '#1d4ed8', bg = '#eff6ff', border = '#bfdbfe' }) {
  const activeClass = LEARNER_CLASSES.includes(value) ? value : 'JHS 1';
  const syllabus = getGhanaSyllabusFocus(activeClass);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.65rem',
        padding: '0.7rem 0.95rem',
        borderRadius: '12px',
        backgroundColor: bg,
        border: `1.5px solid ${border}`,
        marginBottom: '1.1rem',
        textAlign: 'left',
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
        <GraduationCap size={18} color={accent} style={{ flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
            Select Your Class (Ghana GES)
          </div>
          <div style={{ fontSize: '0.74rem', color: '#475569' }}>
            {syllabus.bandLabel}
          </div>
        </div>
      </div>

      <select
        aria-label="Select your class"
        value={activeClass}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        style={{
          padding: '0.48rem 0.85rem',
          borderRadius: '9px',
          border: `1.5px solid ${border}`,
          backgroundColor: '#ffffff',
          color: '#0f172a',
          fontWeight: 700,
          fontSize: '0.88rem',
          fontFamily: 'inherit',
          cursor: disabled ? 'not-allowed' : 'pointer',
          minWidth: '132px',
        }}
      >
        {LEARNER_CLASSES.map((cls) => (
          <option key={cls} value={cls}>
            {cls}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ============================================================================
   4. AI TOPIC PICKER (Class Selector + Crisp Lucide Subject Tiles + Custom Topic)
   ============================================================================ */
function AiTopicScreen({ profile, onChangeClass, onChangeSpeed, onCompleteRound, onWeakSpotsChange }) {
  const selectedClass = LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1';
  const [customTopic, setCustomTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [quizData, setQuizData] = useState(null);
  const activeTopicRef = useRef('');
  const nextQuizRef = useRef(null);

  const prefetchNextQuiz = useCallback((topic, cls) => {
    nextQuizRef.current = null;
    generateAiTopicQuiz(topic, cls).then((res) => {
      nextQuizRef.current = res;
    });
  }, []);

  const launchTopic = async (topic) => {
    setLoading(true);
    activeTopicRef.current = topic;
    const res = await generateAiTopicQuiz(topic, selectedClass);
    setQuizData(res);
    setLoading(false);
    // Silently pre-fetch the next unseen set in the background
    prefetchNextQuiz(topic, selectedClass);
  };

  const handleAutoNextRound = async () => {
    if (nextQuizRef.current) {
      const fresh = nextQuizRef.current;
      setQuizData(fresh);
      prefetchNextQuiz(activeTopicRef.current, selectedClass);
    } else {
      await launchTopic(activeTopicRef.current);
    }
  };

  if (quizData) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
          <button
            type="button"
            onClick={() => setQuizData(null)}
            className="btn-link"
            style={{ fontSize: '0.82rem', cursor: 'pointer' }}
          >
            Change Class / Subject
          </button>
        </div>
        <BossBattleQuiz
          key={quizData.questions.map((q) => q.q).join('|')}
          questions={quizData.questions}
          topicLabel={quizData.topicLabel}
          classLabel={selectedClass}
          profile={profile}
          onCompleteRound={onCompleteRound}
          onWeakSpotsChange={onWeakSpotsChange}
          onExit={handleAutoNextRound}
        />
      </div>
    );
  }

  return (
    <GameLaunchScreen
      title="Knowledge Boss Battle"
      tagline="Choose a Boss Arena to battle with speed crits & super attacks!"
      themeGradient="linear-gradient(145deg, #1e1b4b 0%, #1d4ed8 52%, #7c2d12 100%)"
      accentColor="#fcd34d"
      buttonGradient="linear-gradient(90deg, #f59e0b, #dc2626)"
      avatarId={profile.avatarId}
      playerName={profile.name}
      schoolClass={selectedClass}
      onChangeClass={onChangeClass}
      gameSpeed={profile.gameSpeed || 'normal'}
      onChangeSpeed={onChangeSpeed}
      subjectKey="bece"
      loading={loading}
      highlights={[
        { icon: Sword, label: 'Crit Strikes' },
        { icon: Flame, label: 'Super Attack' },
        { icon: Sparkles, label: '50/50 Shield' },
      ]}
      heroVisual={
        <div className="animate-float" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: getAvatarById(profile.avatarId).bg,
              border: `2.5px solid ${getAvatarById(profile.avatarId).border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem',
              boxShadow: '0 6px 16px rgba(0,0,0,0.3)',
            }}
          >
            {getAvatarById(profile.avatarId).emoji}
          </div>
          <span style={{ fontWeight: 900, fontSize: '1rem', color: '#fde047' }}>VS</span>
          <div
            style={{
              width: '62px',
              height: '62px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, #dc2626, #9333ea)',
              border: '2.5px solid #fcd34d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              boxShadow: '0 0 24px rgba(252, 211, 77, 0.45)',
            }}
          >
            🐉
          </div>
        </div>
      }
    >
      {loading && (
        <div style={{ marginBottom: '0.75rem', fontSize: '0.86rem', fontWeight: 800, color: '#fef08a' }}>
          Summoning {selectedClass} Boss Arena...
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))', gap: '0.6rem', marginBottom: '0.9rem' }}>
        {AI_TOPICS.map((t) => {
          const vis = TOPIC_VISUALS[t.id] || { icon: BookOpen, short: t.label, bg: '#f8fafc', border: '#cbd5e1', color: '#0f172a' };
          const Icon = vis.icon;
          return (
            <button
              key={t.id}
              type="button"
              disabled={loading}
              onClick={() => launchTopic(t.id)}
              className="hover-lift"
              style={{
                padding: '0.85rem 0.5rem',
                borderRadius: '14px',
                border: `2px solid ${vis.border}`,
                backgroundColor: vis.bg,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.35rem',
                boxShadow: '0 4px 0 rgba(0,0,0,0.2)',
                fontFamily: 'inherit',
              }}
            >
              <Icon size={24} color={vis.color} />
              <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#0f172a' }}>{vis.short}</span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (customTopic.trim()) launchTopic(customTopic.trim());
        }}
        className="inline-game-form"
        style={{ display: 'flex', gap: '0.5rem' }}
      >
        <input
          type="text"
          className="form-control"
          value={customTopic}
          onChange={(e) => setCustomTopic(e.target.value)}
          placeholder="Or battle any topic (e.g. Fractions, Cells)..."
          style={{ backgroundColor: '#ffffff', color: '#0f172a', border: 'none', borderRadius: '10px' }}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || !customTopic.trim()}
          style={{ borderRadius: '10px', background: 'linear-gradient(90deg, #f59e0b, #ea580c)', border: 'none', fontWeight: 800 }}
        >
          {loading ? '...' : 'Battle'}
        </button>
      </form>
    </GameLaunchScreen>
  );
}

/* ============================================================================
   MAIN GAMES ARENA (Visual Hub + Clean Icons + Simple Back Navigation)
   ============================================================================ */
export default function Games() {
  const [searchParams] = useSearchParams();
  const initialCompCode = searchParams.get('comp') || '';
  const [activeGame, setActiveGame] = useState(initialCompCode ? 'groups' : null);
  const [profile, setProfile] = useState(loadProfile);
  const [groups, setGroups] = useState(loadGroups);
  const [schools, setSchools] = useState(loadSchools);
  const [weakSpots, setWeakSpots] = useState(loadWeakSpots);
  const [dailyQuests, setDailyQuests] = useState(loadDailyQuests);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [soundMuted, setSoundMutedState] = useState(isSoundMuted);
  const [showSaveModal, setShowSaveModal] = useState(false);

  const handleToggleSound = () => {
    const nextMuted = toggleSoundMuted();
    setSoundMutedState(nextMuted);
    if (!nextMuted) playTone('pop');
  };

  useEffect(() => {
    syncGroupsFromSupabase().then((remote) => {
      if (remote && remote.length > 0) {
        saveGroups(remote);
        setGroups(remote);
      }
    });
    syncSchoolsFromSupabase().then((remoteSchools) => {
      if (remoteSchools && remoteSchools.length > 0) {
        setSchools(remoteSchools);
      }
    });
  }, []);

  useEffect(() => {
    const invited = searchParams.get('group');
    if (invited && invited.toUpperCase() !== profile.groupCode) {
      const res = createOrJoinGroup({ code: invited, name: `Team ${invited.toUpperCase()}` });
      if (res) {
        setProfile(res.profile);
        setGroups(res.groups);
        setActiveGame('groups');
      }
    }
  }, [searchParams, profile.groupCode]);

  const handleCompleteRound = useCallback((payload) => {
    const res = recordGamePoints(payload);
    setProfile(res.profile);
    setGroups(res.groups);
    setDailyQuests(loadDailyQuests());
    if (payload?.xpEarned) {
      setSchools(addPointsToSchool(payload.xpEarned));
    }
  }, []);

  const handleJoinSchool = (payload) => {
    const res = joinOrCreateSchool(payload);
    if (res) {
      setProfile(res.profile);
      setSchools(res.schools);
    }
    return res;
  };

  const handleSwitchGroup = (g) => {
    const updated = saveProfile({ ...profile, groupCode: g.code, groupName: g.name });
    setProfile(updated);
  };

  const handleChangeClass = useCallback((nextClass) => {
    setProfile((prev) => saveProfile({ ...prev, schoolClass: nextClass }));
  }, []);

  const handleChangeSpeed = useCallback((nextSpeed) => {
    setProfile((prev) => saveProfile({ ...prev, gameSpeed: nextSpeed }));
  }, []);

  const handleCreateOrJoin = (payload) => {
    const res = createOrJoinGroup(payload);
    if (res) {
      setProfile(res.profile);
      setGroups(res.groups);
    }
    return res;
  };

  const levelInfo = getLevelInfo(profile.xp || 0);
  const [dailyData, setDailyData] = useState(() => getDailyChallengeQuestions());
  const [loadingDaily, setLoadingDaily] = useState(false);
  const dailyDone = profile.lastDailyDate === dailyData.dateKey;

  const refreshDailyChallenge = useCallback(async (forceNew = true) => {
    setLoadingDaily(true);
    const activeCls = LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1';
    const fresh = await getAiDailyChallenge(forceNew, activeCls);
    setDailyData(fresh);
    setLoadingDaily(false);
  }, [profile.schoolClass]);

  useEffect(() => {
    if (activeGame === 'daily') {
      refreshDailyChallenge(true);
    }
  }, [activeGame, refreshDailyChallenge]);

  const isLockedStage = Boolean(
    activeGame && ['math', 'runner', 'spelling', 'match', 'ai', 'daily', 'weakspots'].includes(activeGame)
  );

  // Lock background page scroll whenever a playable game is open so players never scroll past options
  useEffect(() => {
    if (!isLockedStage) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isLockedStage]);

  return (
    <div className="arcade-hub-shell">
      <SEO pageKey="games" />

      {/* Sleek Frosted Top HUD Status Bar */}
      <div
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid #e2e8f0',
          padding: '0.7rem 0',
          position: 'sticky',
          top: 'var(--header-height)',
          zIndex: 40,
        }}
      >
        <div className="container" style={{ maxWidth: '920px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              {editingName ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await signInOrCreateByName(nameDraft.trim() || 'Student', profile.schoolClass);
                    setProfile(res.profile);
                    setNameDraft(res.profile.name);
                    setEditingName(false);
                  }}
                  style={{ display: 'flex', gap: '0.4rem' }}
                >
                  <input
                    type="text"
                    className="form-control"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder="Your name"
                    style={{ padding: '0.35rem 0.65rem', width: '140px' }}
                    autoFocus
                  />
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
                    OK
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingName(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#f1f5f9',
                    border: 'none',
                    borderRadius: '999px',
                    padding: '0.38rem 0.8rem',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    color: '#0f172a',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <span aria-hidden="true" style={{ fontSize: '1rem', lineHeight: 1 }}>
                    {getAvatarById(profile.avatarId).emoji}
                  </span>
                  <span>{profile.name}</span>
                  <Edit3 size={12} color="#64748b" />
                </button>
              )}

              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#f0fdf4', color: '#15803d', padding: '0.35rem 0.7rem', borderRadius: '999px', fontWeight: 800, fontSize: '0.84rem' }}>
                <GraduationCap size={14} /> {LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1'}
              </span>

              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '0.35rem 0.7rem', borderRadius: '999px', fontWeight: 800, fontSize: '0.84rem' }}>
                <Star size={14} fill="#1d4ed8" /> {profile.xp} XP
              </span>

              <button
                type="button"
                onClick={() => setActiveGame('shop')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  backgroundColor: '#fef9c3',
                  border: '1px solid #fde047',
                  color: '#a16207',
                  padding: '0.33rem 0.7rem',
                  borderRadius: '999px',
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <Coins size={14} /> {Number(profile.coins) || 0}
              </button>

              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#fffbeb', color: '#b45309', padding: '0.35rem 0.7rem', borderRadius: '999px', fontWeight: 800, fontSize: '0.84rem' }}>
                <Flame size={14} /> {profile.streak}
              </span>

              <button
                type="button"
                onClick={handleToggleSound}
                aria-label={soundMuted ? 'Unmute game sounds' : 'Mute game sounds'}
                title={soundMuted ? 'Unmute game sounds' : 'Mute game sounds'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  borderRadius: '999px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: soundMuted ? '#fef2f2' : '#f8fafc',
                  color: soundMuted ? '#dc2626' : '#334155',
                  cursor: 'pointer',
                }}
              >
                {soundMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setShowSaveModal(true)}
                title="Switch Player or Sync Progress to Cloud"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '0.38rem 0.78rem',
                  borderRadius: '999px',
                  border: '1px solid #93c5fd',
                  backgroundColor: '#eff6ff',
                  color: '#1d4ed8',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <Cloud size={14} /> Switch / Sync
              </button>

              <button
                type="button"
                onClick={() => setActiveGame('groups')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '0.38rem 0.8rem',
                  borderRadius: '999px',
                  border: '1px solid #c4b5fd',
                  backgroundColor: '#f5f3ff',
                  color: '#6d28d9',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <Users size={14} /> {profile.groupCode}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container" style={{ maxWidth: '920px', paddingTop: '1.35rem' }}>
        {activeGame === null ? (
          <div>
            <InstallGamesAppBanner />

            {/* Polished Hero Player Dashboard Banner */}
            {(() => {
              const activeAv = getAvatarById(profile.avatarId);
              const firstName = profile.name && profile.name !== 'Student' ? profile.name.split(/\s+/)[0] : '';
              const activeClass = LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1';
              return (
                <div className="arcade-hero-banner">
                  {/* Subtle decorative glow orbs */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '-50px',
                      right: '-30px',
                      width: '180px',
                      height: '180px',
                      borderRadius: '50%',
                      background: '#38bdf8',
                      opacity: 0.16,
                      filter: 'blur(32px)',
                      pointerEvents: 'none',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      bottom: '-55px',
                      left: '20%',
                      width: '170px',
                      height: '170px',
                      borderRadius: '50%',
                      background: '#f59e0b',
                      opacity: 0.13,
                      filter: 'blur(34px)',
                      pointerEvents: 'none',
                    }}
                  />

                  <div
                    style={{
                      position: 'relative',
                      zIndex: 2,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem',
                    }}
                  >
                    {/* Left: Floating Hero Avatar + Personal Greeting */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem' }}>
                      <button
                        type="button"
                        onClick={() => setActiveGame('shop')}
                        title="Open Avatar Shop"
                        className="hover-lift animate-float"
                        style={{
                          width: '72px',
                          height: '72px',
                          borderRadius: '22px',
                          background: activeAv.bg,
                          border: `3px solid ${activeAv.border}`,
                          boxShadow: '0 10px 24px rgba(0, 0, 0, 0.35)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '2.5rem',
                          cursor: 'pointer',
                          flexShrink: 0,
                          position: 'relative',
                        }}
                      >
                        <span aria-hidden="true">{activeAv.emoji}</span>
                        <span
                          style={{
                            position: 'absolute',
                            bottom: '-7px',
                            background: '#0f172a',
                            color: '#fde047',
                            border: '1px solid #fde047',
                            fontSize: '0.6rem',
                            fontWeight: 900,
                            padding: '0.08rem 0.42rem',
                            borderRadius: '999px',
                            letterSpacing: '0.04em',
                          }}
                        >
                          HERO
                        </span>
                      </button>

                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#93c5fd', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.15rem' }}>
                          MR. RAY · Ghana GES Arcade
                        </div>
                        <h1 style={{ fontSize: '1.58rem', margin: '0 0 0.25rem', color: '#ffffff', lineHeight: 1.15 }}>
                          {firstName ? `Ready to play, ${firstName}?` : 'Choose Your Mission!'}
                        </h1>
                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem', fontSize: '0.78rem', fontWeight: 700 }}>
                          <span style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.22)', padding: '0.18rem 0.6rem', borderRadius: '999px', color: '#fef08a' }}>
                            ⚡ {activeAv.name} · {activeAv.perkShort}
                          </span>
                          <span style={{ color: '#cbd5e1' }}>
                            Team: <strong style={{ color: '#ffffff' }}>{profile.groupName}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Level XP Progress + 1-Tap Class Switcher */}
                    <div
                      style={{
                        minWidth: '215px',
                        flex: '0 1 250px',
                        background: 'rgba(15, 23, 42, 0.5)',
                        border: '1px solid rgba(255, 255, 255, 0.16)',
                        borderRadius: '14px',
                        padding: '0.7rem 0.85rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', fontSize: '0.76rem', fontWeight: 800 }}>
                        <span style={{ color: '#fde047' }}>
                          Level {levelInfo.level} · {levelInfo.title}
                        </span>
                        <span style={{ color: '#cbd5e1' }}>
                          {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} XP
                        </span>
                      </div>
                      <div style={{ height: '7px', borderRadius: '999px', background: 'rgba(255,255,255,0.16)', overflow: 'hidden', marginBottom: '0.6rem' }}>
                        <div
                          style={{
                            width: `${Math.max(8, levelInfo.progressPct)}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #38bdf8, #facc15)',
                            borderRadius: '999px',
                            transition: 'width 0.35s ease',
                          }}
                        />
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8' }}>Your Class:</span>
                        <select
                          aria-label="Select your class"
                          value={activeClass}
                          onChange={(e) => handleChangeClass(e.target.value)}
                          style={{
                            background: '#ffffff',
                            color: '#0f172a',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '0.22rem 0.55rem',
                            fontSize: '0.78rem',
                            fontWeight: 800,
                            fontFamily: 'inherit',
                            cursor: 'pointer',
                          }}
                        >
                          {LEARNER_CLASSES.map((cls) => (
                            <option key={cls} value={cls}>
                              {cls}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Section Title */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 900, color: '#0f172a' }}>
                Play &amp; Learn Arcade
              </h2>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b' }}>
                Tap any card to launch
              </span>
            </div>

            {/* Polished 3D Gradient Arcade Game Cards */}
            <div className="arcade-game-grid">
              {GAME_TILES.map((tile) => {
                const Icon = tile.icon;
                const best = profile.highScores?.[tile.id];
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setActiveGame(tile.id)}
                    className="arcade-game-tile"
                    style={{
                      background: tile.gradient,
                      border: `2px solid ${tile.border}`,
                      boxShadow: `0 6px 0 ${tile.lip}, 0 12px 24px ${tile.shadow}`,
                    }}
                  >
                    {/* Top Row: Category Tag + Best/Done Badge */}
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.35rem', marginBottom: '0.65rem' }}>
                      <span
                        style={{
                          fontSize: '0.62rem',
                          fontWeight: 900,
                          letterSpacing: '0.07em',
                          background: 'rgba(15, 23, 42, 0.38)',
                          border: '1px solid rgba(255, 255, 255, 0.25)',
                          padding: '0.16rem 0.5rem',
                          borderRadius: '999px',
                          color: '#f8fafc',
                        }}
                      >
                        {tile.tag}
                      </span>

                      {tile.id === 'daily' && dailyDone ? (
                        <span style={{ color: '#86efac', display: 'inline-flex', alignItems: 'center' }}>
                          <CheckCircle2 size={17} />
                        </span>
                      ) : best > 0 ? (
                        <span
                          style={{
                            fontSize: '0.65rem',
                            fontWeight: 900,
                            background: '#fef08a',
                            color: '#78350f',
                            padding: '0.14rem 0.48rem',
                            borderRadius: '999px',
                          }}
                        >
                          ★ {best}
                        </span>
                      ) : null}
                    </div>

                    {/* Center Glass Icon */}
                    <div className="arcade-tile-icon">
                      <Icon size={26} />
                    </div>

                    {/* Bottom Title + Subtitle */}
                    <div>
                      <div style={{ fontSize: '1.08rem', fontWeight: 900, color: '#ffffff', lineHeight: 1.18, marginBottom: '0.2rem', textShadow: '0 2px 6px rgba(0,0,0,0.28)' }}>
                        {tile.title}
                      </div>
                      <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'rgba(241, 245, 249, 0.9)', lineHeight: 1.25 }}>
                        {tile.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Daily Quests & Tappable Golden Treasure Chest */}
            <DailyQuestsCard
              quests={dailyQuests}
              playerName={profile.name ? profile.name.split(/\s+/)[0] : ''}
              onQuestsChange={setDailyQuests}
              onProfileChange={setProfile}
            />

            {/* Smart Weak-Spot Mastery Card (appears when learner has missed questions to master) */}
            {weakSpots.length > 0 && (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  border: '2px solid #fca5a5',
                  borderRadius: '14px',
                  padding: '1rem 1.15rem',
                  marginBottom: '1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Target size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#7f1d1d' }}>
                      Fix Your Weak Spots ({weakSpots.length})
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#991b1b' }}>
                      Practice questions you missed until you master them.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveGame('weakspots')}
                  style={{ backgroundColor: '#dc2626', padding: '0.55rem 1.1rem', fontSize: '0.86rem', borderRadius: '10px' }}
                >
                  Practice Now
                </button>
              </div>
            )}

            {/* Polished Trophy Badges Showcase */}
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1.5px solid #e2e8f0',
                borderRadius: '16px',
                padding: '1.1rem 1.2rem',
                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ fontWeight: 900, fontSize: '0.96rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Award size={18} color="#2563eb" /> Trophy Badges
                </div>
                <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#1d4ed8', backgroundColor: '#eff6ff', padding: '0.2rem 0.6rem', borderRadius: '999px' }}>
                  {BADGES.filter((b) => b.check(profile)).length} / {BADGES.length} Unlocked
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {BADGES.map((b) => {
                  const earned = b.check(profile);
                  return (
                    <span
                      key={b.id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '0.42rem 0.8rem',
                        borderRadius: '999px',
                        fontSize: '0.82rem',
                        fontWeight: 800,
                        background: earned ? 'linear-gradient(90deg, #eff6ff, #dbeafe)' : '#f8fafc',
                        color: earned ? '#1d4ed8' : '#94a3b8',
                        border: `1.5px solid ${earned ? '#93c5fd' : '#e2e8f0'}`,
                      }}
                    >
                      {earned ? <Star size={13} fill="#f59e0b" color="#f59e0b" /> : <Lock size={12} />}
                      {b.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        ) : isLockedStage ? (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1200,
              height: '100dvh',
              width: '100vw',
              backgroundColor: '#f1f5f9',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Compact Fixed Top Bar inside Locked Game Stage */}
            <div
              style={{
                flexShrink: 0,
                backgroundColor: '#ffffff',
                borderBottom: '1px solid #e2e8f0',
                padding: '0.48rem 0.9rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '0.35rem 0.78rem',
                  borderRadius: '999px',
                  border: '1.5px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <ArrowLeft size={15} /> Exit Game
              </button>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#f1f5f9', color: '#0f172a', padding: '0.24rem 0.6rem', borderRadius: '999px', fontWeight: 800, fontSize: '0.76rem' }}>
                  <span aria-hidden="true">{getAvatarById(profile.avatarId).emoji}</span> {profile.name}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '0.24rem 0.6rem', borderRadius: '999px', fontWeight: 800, fontSize: '0.76rem' }}>
                  <Star size={12} fill="#1d4ed8" /> {profile.xp} XP
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', backgroundColor: '#fef9c3', color: '#a16207', padding: '0.24rem 0.55rem', borderRadius: '999px', fontWeight: 800, fontSize: '0.76rem' }}>
                  <Coins size={12} /> {Number(profile.coins) || 0}
                </span>
                <button
                  type="button"
                  onClick={handleToggleSound}
                  aria-label={soundMuted ? 'Unmute game sounds' : 'Mute game sounds'}
                  title={soundMuted ? 'Unmute game sounds' : 'Mute game sounds'}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '28px',
                    height: '28px',
                    borderRadius: '999px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: soundMuted ? '#fef2f2' : '#f8fafc',
                    color: soundMuted ? '#dc2626' : '#334155',
                    cursor: 'pointer',
                  }}
                >
                  {soundMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                </button>
              </div>
            </div>

            {/* Viewport-Locked Game Stage Body */}
            <div
              style={{
                flex: 1,
                minHeight: 0,
                width: '100%',
                maxWidth: '720px',
                margin: '0 auto',
                padding: '0.6rem 0.8rem 0.75rem',
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {activeGame === 'daily' && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                  {loadingDaily ? (
                    <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748b', fontWeight: 600 }}>
                      Preparing fresh questions...
                    </div>
                  ) : (
                    <BossBattleQuiz
                      key={dailyData.questions.map((q) => q.q).join('|')}
                      questions={dailyData.questions}
                      topicLabel="Daily Challenge"
                      classLabel={LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1'}
                      isDaily
                      profile={profile}
                      onCompleteRound={handleCompleteRound}
                      onWeakSpotsChange={setWeakSpots}
                      onExit={() => refreshDailyChallenge(true)}
                    />
                  )}
                </div>
              )}
              {activeGame === 'weakspots' && (
                weakSpots.length > 0 ? (
                  <BossBattleQuiz
                    key={`weak-${weakSpots.length}`}
                    questions={weakSpots.slice(0, 5)}
                    topicLabel="Weak Spot Mastery"
                    classLabel={LEARNER_CLASSES.includes(profile.schoolClass) ? profile.schoolClass : 'JHS 1'}
                    isWeakSpotMode
                    profile={profile}
                    onCompleteRound={handleCompleteRound}
                    onWeakSpotsChange={setWeakSpots}
                    onExit={() => setActiveGame(null)}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                    <CheckCircle2 size={42} color="#16a34a" style={{ marginBottom: '0.5rem' }} />
                    <h3>All Weak Spots Mastered!</h3>
                    <p>You cleared every missed question. Great job!</p>
                    <button type="button" className="btn btn-primary" onClick={() => setActiveGame(null)}>
                      Back to Games
                    </button>
                  </div>
                )
              )}
              {activeGame === 'ai' && (
                <AiTopicScreen
                  profile={profile}
                  onChangeClass={handleChangeClass}
                  onChangeSpeed={handleChangeSpeed}
                  onCompleteRound={handleCompleteRound}
                  onWeakSpotsChange={setWeakSpots}
                />
              )}
              {activeGame === 'math' && (
                <MathMeteorDefense
                  profile={profile}
                  onChangeClass={handleChangeClass}
                  onChangeSpeed={handleChangeSpeed}
                  onProfileUpdate={setProfile}
                  onCompleteRound={handleCompleteRound}
                  ClassSelectorBar={ClassSelectorBar}
                />
              )}
              {activeGame === 'spelling' && (
                <BalloonPopSpelling
                  profile={profile}
                  onChangeClass={handleChangeClass}
                  onChangeSpeed={handleChangeSpeed}
                  onCompleteRound={handleCompleteRound}
                  ClassSelectorBar={ClassSelectorBar}
                />
              )}
              {activeGame === 'match' && (
                <ConceptMatchGame
                  profile={profile}
                  onChangeClass={handleChangeClass}
                  onCompleteRound={handleCompleteRound}
                  ClassSelectorBar={ClassSelectorBar}
                />
              )}
              {activeGame === 'runner' && (
                <BridgeDashRunner
                  profile={profile}
                  onChangeClass={handleChangeClass}
                  onChangeSpeed={handleChangeSpeed}
                  onCompleteRound={handleCompleteRound}
                  ClassSelectorBar={ClassSelectorBar}
                />
              )}
            </div>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: '1rem' }}>
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '0.55rem 1rem',
                  borderRadius: '999px',
                  border: '2px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <ArrowLeft size={16} /> All Games
              </button>
            </div>

            <div
              className="game-board-card"
              style={{
                borderRadius: '18px',
                border: '2px solid #e2e8f0',
                boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
              }}
            >
              {activeGame === 'shop' && (
                <AvatarShop
                  profile={profile}
                  onProfileUpdate={setProfile}
                />
              )}
              {activeGame === 'groups' && (
                <CompetitionZone
                  profile={profile}
                  groups={groups}
                  schools={schools}
                  initialCompCode={initialCompCode}
                  onSwitchGroup={handleSwitchGroup}
                  onCreateOrJoinGroup={handleCreateOrJoin}
                  onJoinSchool={handleJoinSchool}
                  onCompleteRound={handleCompleteRound}
                  onWeakSpotsChange={setWeakSpots}
                  QuizRunnerComponent={BossBattleQuiz}
                />
              )}
            </div>
          </div>
        )}

        <AdSlot slot="games-below" />
      </div>

      {showSaveModal && (
        <SaveCodeModal
          profile={profile}
          onProfileUpdate={(next) => {
            setProfile(next);
            setNameDraft(next.name);
          }}
          onClose={() => setShowSaveModal(false)}
        />
      )}

      {!profile.onboarded && !initialCompCode && (
        <PlayerOnboardingModal
          profile={profile}
          onComplete={(next) => {
            setProfile(next);
            setNameDraft(next.name);
          }}
        />
      )}
    </div>
  );
}
