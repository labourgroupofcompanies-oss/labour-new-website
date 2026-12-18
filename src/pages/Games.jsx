import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import AdSlot from '../components/AdSlot';
import CompetitionZone from '../components/CompetitionZone';
import InstallGamesAppBanner from '../components/InstallGamesAppBanner';
import BossBattleQuiz from '../games/BossBattleQuiz';
import BalloonPopSpelling from '../games/BalloonPopSpelling';
import ConceptMatchGame from '../games/ConceptMatchGame';
import BridgeDashRunner from '../games/BridgeDashRunner';
import AvatarShop from '../games/AvatarShop';
import DailyQuestsCard from '../games/DailyQuestsCard';
import SaveCodeModal from '../games/SaveCodeModal';
import SupportFundModal from '../components/SupportFundModal';
import KidSafeYouTubePlayer from '../components/KidSafeYouTubePlayer';
import KidSafeLocalVideoPlayer from '../components/KidSafeLocalVideoPlayer';
import PlayerOnboardingModal from '../games/PlayerOnboardingModal';
import LevelStageHub from '../games/LevelStageHub';
import LevelLessonStage from '../games/LevelLessonStage';
import EnglishCurriculumHub from '../games/EnglishCurriculumHub';
import Basic1MasteryProject from '../games/Basic1MasteryProject';
import AlphabetSongTraceLesson from '../games/AlphabetSongTraceLesson';
import PhonemicAwarenessLesson from '../games/PhonemicAwarenessLesson';
import LetterBlendingLesson from '../games/LetterBlendingLesson';
import '../styles/journey.css';
import '../styles/learn.css';
import { isSoundMuted, toggleSoundMuted, playTone } from '../lib/gameAudio';
import { generateAiLevelBossQuestions } from '../lib/gameAi';
import {
  TRACK_META,
  JOURNEY_BIOMES,
  getCurriculumLevels,
  getLevelConfig,
  buildLevelBossQuestions,
} from '../data/gesCurriculum';
import {
  BADGES,
  getLevelInfo,
  loadProfile,
  saveProfile,
  loadGroups,
  syncGroupsFromSupabase,
  recordGamePoints,
  loadSchools,
  syncSchoolsFromSupabase,
  addPointsToSchool,
  getAvatarById,
  loadDailyQuests,
  getJourneyLevelState,
  isTrackLevelUnlocked,
  getTrackSummary,
  recordJourneyStage,
  getLessonSetState,
  advanceLessonSet,
  getCompletedEnglishTopics,
  markEnglishTopicCompleted,
  autoRestoreRememberedPlayer,
  getPlayerCookie,
} from '../lib/gameStorage';

const LEARN_SONGS = [
  { id: 'song-1', title: 'Song 1', tag: 'Songs', type: 'youtube', youtubeId: 'ZrYUKks-LzU' },
  { id: 'song-2', title: 'Song 2', tag: 'Songs', type: 'youtube', youtubeId: 'DVaRQ4PXr9g' },
  { id: 'song-3', title: 'Song 3', tag: 'Songs', type: 'youtube', youtubeId: 'd4QfdB6H_NM' },
  { id: 'song-4', title: 'Song 4', tag: 'Songs', type: 'youtube', youtubeId: 'nLpNsUoM3k0' },
  { id: 'song-5', title: 'Song 5', tag: 'Songs', type: 'youtube', youtubeId: 's8FNDFH84ag' },
];

const BAND_META = {
  foundation: { title: 'Lower Primary', range: 'Basic 1 – 4', icon: 'fa-solid fa-seedling' },
  highlands: { title: 'Upper Primary', range: 'Basic 5 – 6', icon: 'fa-solid fa-mountain' },
  summit: { title: 'Junior High & BECE', range: 'Basic 7 – 9', icon: 'fa-solid fa-crown' },
};

const LEVEL_ICONS = {
  1: 'fa-solid fa-font',
  2: 'fa-solid fa-pen-nib',
  3: 'fa-solid fa-book',
  4: 'fa-solid fa-shield-halved',
  5: 'fa-solid fa-bridge',
  6: 'fa-solid fa-compass',
  7: 'fa-solid fa-masks-theater',
  8: 'fa-solid fa-microphone',
  9: 'fa-solid fa-trophy',
};

export default function Games() {
  const [profile, setProfile] = useState(() => loadProfile());
  const [groups, setGroups] = useState(() => loadGroups());
  const [schools, setSchools] = useState(() => loadSchools());
  const [dailyQuests, setDailyQuests] = useState(() => loadDailyQuests());
  const [muted, setMuted] = useState(() => isSoundMuted());

  // Main Journey navigation
  const activeTrack = 'english';
  const [view, setView] = useState('map'); // 'map' | 'level' | 'lesson' | 'arcade' | 'boss' | 'shop' | 'compete' | 'badges'
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [selectedTopicCode, setSelectedTopicCode] = useState('');
  const [bossQuestions, setBossQuestions] = useState([]);
  const [loadingBossAi, setLoadingBossAi] = useState(false);
  const [bossIsAi, setBossIsAi] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [activeSongIdx, setActiveSongIdx] = useState(0);
  const [checkingAccount, setCheckingAccount] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('player')) return true;
    const local = loadProfile();
    if (!local.onboarded && getPlayerCookie()) return true;
    return false;
  });
  const [bannerToast, setBannerToast] = useState(null);
  const [lessonSetVersion, setLessonSetVersion] = useState(0);

  const trackMeta = TRACK_META[activeTrack];
  const levelsList = getCurriculumLevels(activeTrack);
  const levelConfig = getLevelConfig(activeTrack, selectedLevel);
  const activeLevelState = getJourneyLevelState(profile, activeTrack, selectedLevel);
  const isStructuredEnglish =
    activeTrack === 'english' && Array.isArray(levelConfig.structuredTopics) && levelConfig.structuredTopics.length > 0;
  const completedEnglishTopics = isStructuredEnglish
    ? getCompletedEnglishTopics(profile, selectedLevel)
    : [];
  const activeStructuredTopic = isStructuredEnglish
    ? levelConfig.structuredTopics.find((t) => t.code === selectedTopicCode) ||
      levelConfig.structuredTopics[0]
    : null;
  const activeTopicIndex =
    isStructuredEnglish && activeStructuredTopic
      ? levelConfig.structuredTopics.findIndex((t) => t.code === activeStructuredTopic.code)
      : -1;
  const nextStructuredTopic =
    isStructuredEnglish && activeTopicIndex >= 0 && activeTopicIndex + 1 < levelConfig.structuredTopics.length
      ? levelConfig.structuredTopics[activeTopicIndex + 1]
      : null;
  const activeLessonConfig =
    isStructuredEnglish && activeStructuredTopic
      ? {
          ...levelConfig,
          topicTitle: `${activeStructuredTopic.code}: ${activeStructuredTopic.title}`,
          gesStrands: activeStructuredTopic.shortDesc || levelConfig.gesStrands,
          lessonSlides: activeStructuredTopic.slides || [],
          emblem: activeStructuredTopic.icon || levelConfig.emblem,
        }
      : levelConfig;

  // eslint-disable-next-line no-unused-vars
  const _lessonSetTick = lessonSetVersion;
  const activeLessonSet = getLessonSetState(
    activeTrack,
    selectedLevel,
    isStructuredEnglish && activeStructuredTopic ? activeStructuredTopic.code : ''
  );

  const englishSummary = getTrackSummary(profile, 'english');
  const activeSummary = englishSummary;

  const levelInfo = getLevelInfo(profile.xp);
  const activeAvatar = getAvatarById(profile.avatarId);

  const showToast = useCallback((msg, tone = 'success') => {
    setBannerToast({ msg, tone });
    setTimeout(() => {
      setBannerToast((prev) => (prev && prev.msg === msg ? null : prev));
    }, 5500);
  }, []);

  useEffect(() => {
    let active = true;
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const urlPlayer = params ? params.get('player') || '' : '';

    autoRestoreRememberedPlayer(urlPlayer).then((res) => {
      if (!active) return;
      if (res?.profile && (res.restored || res.source === 'cloud-refresh')) {
        setProfile(res.profile);
        if (res.source === 'magic-link' || res.source === 'cookie') {
          showToast(`Welcome back, ${res.profile.name}! Your account is loaded.`);
        }
      }
      if (urlPlayer && typeof window !== 'undefined' && window.history?.replaceState) {
        const cleanUrl = `${window.location.pathname}${window.location.hash || ''}`;
        window.history.replaceState({}, '', cleanUrl);
      }
      setCheckingAccount(false);
    });

    syncGroupsFromSupabase().then((synced) => {
      if (active && synced) setGroups(synced);
    });
    syncSchoolsFromSupabase().then((synced) => {
      if (active && synced) setSchools(synced);
    });

    return () => {
      active = false;
    };
  }, [showToast]);

  const handleToggleMute = () => {
    const next = toggleSoundMuted();
    setMuted(next);
    if (!next) playTone('click');
  };

  const handleSpeedChange = (nextSpeed) => {
    const updated = saveProfile({ ...profile, gameSpeed: nextSpeed });
    setProfile(updated);
  };

  // Profile scoped to the selected Journey Level's GES class for arcade engines
  const levelScopedProfile = {
    ...profile,
    schoolClass: levelConfig.classLabel,
  };

  const handleOpenLevel = (lvl) => {
    const targetCfg = getLevelConfig(activeTrack, lvl);
    if (targetCfg.comingSoon) {
      playTone('click');
      showToast(
        `${targetCfg.worldName} is coming soon! Complete Basic 1 Foundation first while we build level by level.`,
        'lock'
      );
      return;
    }
    if (!isTrackLevelUnlocked(profile, activeTrack, lvl)) {
      playTone('wrong');
      showToast(`Master Level ${lvl - 1} (${trackMeta.label}) first to unlock Level ${lvl}!`, 'lock');
      return;
    }
    playTone('click');
    setSelectedLevel(lvl);
    setSelectedTopicCode('');
    setView('level');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartBoss = async () => {
    playTone('click');
    const fallbackQs = buildLevelBossQuestions(activeTrack, selectedLevel);
    setBossQuestions(fallbackQs);
    setBossIsAi(false);
    setLoadingBossAi(true);
    setView('boss');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const cfg = getLevelConfig(activeTrack, selectedLevel);
    const res = await generateAiLevelBossQuestions({
      track: activeTrack,
      level: selectedLevel,
      classLabel: cfg.classLabel,
      topicTitle: cfg.topicTitle,
      gesStrands: cfg.gesStrands,
      fallbackQuestions: fallbackQs,
    });
    setBossQuestions(res.questions);
    setBossIsAi(Boolean(res.isAi));
    setLoadingBossAi(false);
  };

  const recordPointsAndRefresh = useCallback(
    ({ xpEarned, correct = 0, answered = 0, gameKey = '' }) => {
      const result = recordGamePoints({
        xpEarned,
        correct,
        answered,
        gameKey,
      });
      setProfile(result.profile);
      setGroups(result.groups);
      setDailyQuests(loadDailyQuests());
      if (result.profile.schoolCode && xpEarned > 0) {
        addPointsToSchool(result.profile.schoolCode, xpEarned).then((updated) => {
          if (updated) setSchools(updated);
        });
      }
      return result.profile;
    },
    []
  );

  const activeTopicCodeForStorage =
    isStructuredEnglish && activeStructuredTopic ? activeStructuredTopic.code : '';

  const saveTopicLessonProgress = ({ xpEarned, correct, answered, seenTitles = [], seenExamples = [] }) => {
    recordPointsAndRefresh({
      xpEarned,
      correct,
      answered,
      gameKey: activeTopicCodeForStorage
        ? `${activeTrack}_L${selectedLevel}_${activeTopicCodeForStorage}`
        : `${activeTrack}_L${selectedLevel}_lesson`,
    });
    if (isStructuredEnglish && activeTopicCodeForStorage) {
      const topicRes = markEnglishTopicCompleted(selectedLevel, activeTopicCodeForStorage);
      setProfile(topicRes.profile);
    } else {
      const res = recordJourneyStage(activeTrack, selectedLevel, 'lesson');
      setProfile(res.profile);
    }
    advanceLessonSet(activeTrack, selectedLevel, {
      titles: seenTitles,
      examples: seenExamples,
      topicCode: activeTopicCodeForStorage,
    });
    setLessonSetVersion((v) => v + 1);
  };

  const handleLessonComplete = (payload) => {
    saveTopicLessonProgress(payload);
    if (isStructuredEnglish && activeStructuredTopic) {
      showToast(
        `${activeStructuredTopic.code} Complete! +${payload.xpEarned} XP earned. ${
          nextStructuredTopic
            ? `${nextStructuredTopic.code} is now unlocked!`
            : 'All 18 lessons done — Mastery Project unlocked!'
        }`
      );
    } else {
      showToast(
        `Stage 1 Complete! +${payload.xpEarned} XP earned for Level ${selectedLevel}. Next time you enter, a fresh lesson set awaits!`
      );
    }
    setView('level');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoNextStructuredTopic = (payload) => {
    if (!payload?.alreadyRewarded) {
      saveTopicLessonProgress(payload);
    }
    if (nextStructuredTopic) {
      setSelectedTopicCode(nextStructuredTopic.code);
      showToast(
        `${activeStructuredTopic.code} Complete! Moving to ${nextStructuredTopic.code}: ${nextStructuredTopic.title}`
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showToast('All 18 Basic 1 lessons complete! Starting your Basic 1 Mastery Project!');
      setView('mastery');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSkipPracticedLesson = () => {
    const canSkip = isStructuredEnglish
      ? Boolean(activeStructuredTopic && completedEnglishTopics.includes(activeStructuredTopic.code))
      : Boolean(activeLevelState?.lessonDone);
    if (!canSkip) {
      showToast('Practice and complete this lesson first before skipping it!');
      return;
    }
    if (isStructuredEnglish && activeStructuredTopic) {
      if (nextStructuredTopic) {
        setSelectedTopicCode(nextStructuredTopic.code);
        showToast(
          `Skipped ${activeStructuredTopic.code} (already practiced) → ${nextStructuredTopic.code}: ${nextStructuredTopic.title}`
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        showToast('Skipped already-practiced lesson → Basic 1 Mastery Project!');
        setView('mastery');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      showToast('Skipped already-practiced lesson!');
      setView('level');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleTraceRewardEarned = (payload) => {
    saveTopicLessonProgress(payload);
    showToast(
      `🎉 Reward Unlocked! +${payload.xpEarned} XP & Coins for tracing all 26 letters (A–Z)! B1.02 is now unlocked!`
    );
  };

  const handleLessonBack = (meta = {}) => {
    advanceLessonSet(activeTrack, selectedLevel, {
      titles: meta?.seenTitles || [],
      examples: meta?.seenExamples || [],
      topicCode: activeTopicCodeForStorage,
    });
    setLessonSetVersion((v) => v + 1);
    setView('level');
  };

  const handleRequestNextLessonSet = (meta = {}) => {
    advanceLessonSet(activeTrack, selectedLevel, {
      titles: meta?.seenTitles || [],
      examples: meta?.seenExamples || [],
      topicCode: activeTopicCodeForStorage,
    });
    setLessonSetVersion((v) => v + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBasic1MasteryComplete = ({ xpEarned = 100, correct = 4, answered = 4 }) => {
    recordPointsAndRefresh({
      xpEarned,
      correct,
      answered,
      gameKey: `english_L${selectedLevel}_mastery`,
    });
    const res = recordJourneyStage('english', selectedLevel, 'boss', {
      scorePct: 100,
      passed: true,
    });
    setProfile(res.profile);
    showToast(`Basic 1 English Mastery Project Completed! +${xpEarned} XP & 3 Stars earned!`);
    setView('level');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleArcadeComplete = (payload = {}) => {
    const xpEarned = Number(payload.xpEarned) || 25;
    recordPointsAndRefresh({
      xpEarned,
      correct: Number(payload.correct) || 0,
      answered: Number(payload.answered) || 0,
      gameKey: `${activeTrack}_L${selectedLevel}_arcade`,
    });
    const res = recordJourneyStage(activeTrack, selectedLevel, 'arcade');
    setProfile(res.profile);
    showToast(`Arcade Drill complete! +${xpEarned} XP earned.`);
  };

  const handleBossComplete = ({ xpEarned, correct = 0, answered = 6 }) => {
    const total = Math.max(1, answered);
    const scorePct = Math.round((correct / total) * 100);
    const passed = scorePct >= 60;

    recordPointsAndRefresh({
      xpEarned: (Number(xpEarned) || 0) + (passed ? 40 : 10),
      correct,
      answered: total,
      gameKey: `${activeTrack}_L${selectedLevel}_boss`,
    });

    const res = recordJourneyStage(activeTrack, selectedLevel, 'boss', {
      scorePct,
      passed,
    });
    setProfile(res.profile);

    if (res.unlockedNextLevel) {
      showToast(
        `LEVEL ${selectedLevel} MASTERED (${scorePct}%)! Level ${res.unlockedNextLevel} is now UNLOCKED!`
      );
    } else if (passed) {
      showToast(`Level ${selectedLevel} Boss Defeated (${scorePct}%)! Mastery saved!`);
    } else {
      showToast(
        `Scored ${scorePct}% — you need 60%+ to master Level ${selectedLevel}. Review Stage 1 & try again!`,
        'lock'
      );
    }
  };

  return (
    <div className={`games-page journey-page learn-clean track-${activeTrack}`}>
      <SEO
        pageKey="learn"
        customTitle="Labour Learn | GES English Learning Hub"
        customDesc="Simple, interactive Ghana Education Service (GES) English & Phonics lessons from Basic 1 to Basic 9 (BECE)."
      />

      {!checkingAccount && !profile.onboarded && (
        <PlayerOnboardingModal
          profile={profile}
          onComplete={(updated) => {
            setProfile(updated);
            playTone('victory');
          }}
        />
      )}

      {showSaveModal && (
        <SaveCodeModal
          profile={profile}
          onProfileUpdate={(updated) => setProfile(updated)}
          onClose={() => setShowSaveModal(false)}
        />
      )}

      <SupportFundModal
        open={showSupportModal}
        onClose={() => setShowSupportModal(false)}
      />

      <div className={`container journey-shell ${view !== 'map' ? 'locked-arena' : ''}`}>
        {view === 'map' && <InstallGamesAppBanner />}

        {/* Minimal Top Bar */}
        <header className="learn-hud" style={{ padding: '0.55rem 0.9rem' }}>
          <div className="learn-player">
            <div className="learn-player-name">{profile.name || 'Learner'}</div>
          </div>

          <div className="learn-hud-actions">
            <button
              type="button"
              className={`learn-nav-btn ${view === 'songs' ? 'active' : ''}`}
              onClick={() => {
                playTone('click');
                setView(view === 'songs' ? 'map' : 'songs');
              }}
              title="Learning Songs"
            >
              <i className="fa-solid fa-music" aria-hidden="true" /> Songs
            </button>
            <button
              type="button"
              className="learn-nav-btn"
              onClick={() => setShowSaveModal(true)}
              title="Cloud Save"
            >
              <i className="fa-solid fa-cloud-arrow-up" aria-hidden="true" /> Save
            </button>
            <button
              type="button"
              className="learn-nav-btn"
              onClick={() => setShowSupportModal(true)}
              title="Support Development (MTN MoMo)"
              style={{
                borderColor: '#facc15',
                background: '#fef9c3',
                color: '#854d0e',
              }}
            >
              <i className="fa-solid fa-heart" style={{ color: '#dc2626' }} aria-hidden="true" /> Support
            </button>
            <button
              type="button"
              className="learn-nav-btn icon-only"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            >
              <i className={muted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high'} aria-hidden="true" />
            </button>
            <Link
              to="/"
              className="learn-nav-btn icon-only"
              title="Back to Home"
              aria-label="Back to Home"
            >
              <i className="fa-solid fa-house" aria-hidden="true" />
            </Link>
          </div>
        </header>

        {/* Celebration / Lock Toast */}
        {bannerToast && (
          <div className={`journey-toast ${bannerToast.tone}`}>
            <i
              className={bannerToast.tone === 'lock' ? 'fa-solid fa-lock' : 'fa-solid fa-trophy'}
              aria-hidden="true"
            />
            <span>{bannerToast.msg}</span>
          </div>
        )}

        {/* ==================== MAIN VIEW: CLEAN LEVEL 1–9 HUB ==================== */}
        {/* ==================== SONGS JUKEBOX VIEW ==================== */}
        {view === 'songs' && (() => {
          const currentSong = LEARN_SONGS[activeSongIdx] || LEARN_SONGS[0];
          const handleNextSong = () => {
            setActiveSongIdx((prev) => (prev + 1) % LEARN_SONGS.length);
          };

          return (
            <div className="b103-card">
              <div className="b103-banner blue compact" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <span className="b103-badge">
                    <i className="fa-solid fa-music" aria-hidden="true" />
                    Song {activeSongIdx + 1} of {LEARN_SONGS.length} · {currentSong.tag}
                  </span>
                  <h2>{currentSong.title}</h2>
                </div>
                <button
                  type="button"
                  className="game-hub-back-btn"
                  onClick={() => setView('map')}
                >
                  <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Back to Lessons
                </button>
              </div>

              <div className="b103-body">
                {currentSong.type === 'local' ? (
                  <KidSafeLocalVideoPlayer
                    key={currentSong.id}
                    src={currentSong.src}
                    title={currentSong.title}
                    autoPlay
                    onEnded={handleNextSong}
                  />
                ) : (
                  <KidSafeYouTubePlayer
                    key={currentSong.id}
                    youtubeId={currentSong.youtubeId}
                    title={currentSong.title}
                    autoPlay
                    onEnded={handleNextSong}
                  />
                )}

                <div className="lesson-video-strip" style={{ marginTop: '1rem' }} role="tablist" aria-label="Learning songs">
                  {LEARN_SONGS.map((song, idx) => {
                    const isSelected = idx === activeSongIdx;
                    return (
                      <button
                        key={song.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => {
                          playTone('click');
                          setActiveSongIdx(idx);
                        }}
                        className={`lesson-video-pill ${isSelected ? 'is-active' : ''}`}
                      >
                        <i className={isSelected ? 'fa-solid fa-volume-high' : 'fa-solid fa-music'} aria-hidden="true" />
                        {idx + 1}. {song.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {view === 'map' && (
          <>
            {/* Compact Hero Card */}
            <section className="learn-hero-card">
              <div className="learn-hero-left">
                <div className="learn-hero-icon">
                  <i className="fa-solid fa-book-open-reader" aria-hidden="true" />
                </div>
                <div>
                  <h1>English Language</h1>
                  <div className="learn-hero-stats">
                    <span>{englishSummary.masteredCount}/9 Mastered</span>
                    <span>
                      <i className="fa-solid fa-star" aria-hidden="true" /> {englishSummary.totalStars}/{englishSummary.maxStars}
                    </span>
                  </div>
                  <div className="learn-hero-progress">
                    <div style={{ width: `${Math.round((englishSummary.masteredCount / 9) * 100)}%` }} />
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="learn-continue-btn"
                onClick={() => handleOpenLevel(activeSummary.recommendedLevel)}
              >
                <i className="fa-solid fa-play" aria-hidden="true" />
                Continue Level {activeSummary.recommendedLevel}
              </button>
            </section>

            {/* Clean Level Bands */}
            <div className="learn-bands">
              {JOURNEY_BIOMES.map((biome) => {
                const band = BAND_META[biome.id] || { title: biome.title, range: '', icon: 'fa-solid fa-book' };
                const biomeLevels = levelsList.filter((item) => biome.levels.includes(item.level));
                const biomeUnlocked = biomeLevels.some((item) =>
                  isTrackLevelUnlocked(profile, activeTrack, item.level)
                );

                return (
                  <section key={biome.id}>
                    <div className="learn-band-head">
                      <div className="learn-band-title">
                        <span className="learn-band-icon">
                          <i className={band.icon} aria-hidden="true" />
                        </span>
                        <h2>{band.title}</h2>
                      </div>
                      <span className="learn-band-tag">
                        {!biomeUnlocked && <i className="fa-solid fa-lock" aria-hidden="true" />}
                        {band.range}
                      </span>
                    </div>

                    <div className={`learn-grid cols-${biomeLevels.length === 2 ? '2' : biomeLevels.length === 4 ? '4' : '3'}`}>
                      {biomeLevels.map((item) => {
                        const cfg = getLevelConfig(activeTrack, item.level);
                        const st = getJourneyLevelState(profile, activeTrack, item.level);
                        const unlocked = isTrackLevelUnlocked(profile, activeTrack, item.level);
                        const isActive = unlocked && !item.comingSoon;
                        const isRecommended = isActive && item.level === activeSummary.recommendedLevel;
                        const doneLessons = Array.isArray(item.structuredTopics)
                          ? getCompletedEnglishTopics(profile, item.level).length
                          : 0;

                        return (
                          <button
                            key={`${activeTrack}-${item.level}`}
                            type="button"
                            className={`learn-level-card ${isActive ? 'active' : 'muted'} ${st.mastered ? 'mastered' : ''} ${isRecommended ? 'recommended' : ''}`}
                            onClick={() => handleOpenLevel(item.level)}
                          >
                            <div className="learn-level-top">
                              <span className="learn-level-badge">Level {item.level}</span>
                              <div className="learn-stars" aria-label={`${st.stars} of 3 stars`}>
                                {[1, 2, 3].map((s) => (
                                  <i
                                    key={s}
                                    className={`fa-solid fa-star ${st.stars >= s ? 'filled' : 'empty'}`}
                                    aria-hidden="true"
                                  />
                                ))}
                              </div>
                            </div>

                            <div className="learn-level-body">
                              <span className="learn-level-icon">
                                <i className={LEVEL_ICONS[item.level] || 'fa-solid fa-book'} aria-hidden="true" />
                              </span>
                              <div>
                                <h3>{cfg.displayClass}</h3>
                                {Array.isArray(item.structuredTopics) && (
                                  <p className="learn-level-sub">
                                    {doneLessons}/{item.structuredTopics.length} lessons
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="learn-level-foot">
                              {item.comingSoon ? (
                                <span className="learn-level-status">
                                  <i className="fa-solid fa-clock" aria-hidden="true" /> Coming soon
                                </span>
                              ) : unlocked ? (
                                <span className="learn-level-cta">
                                  {st.mastered ? (
                                    <>
                                      <i className="fa-solid fa-circle-check" aria-hidden="true" /> Mastered
                                    </>
                                  ) : (
                                    <>
                                      Start <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                                    </>
                                  )}
                                </span>
                              ) : (
                                <span className="learn-level-status">
                                  <i className="fa-solid fa-lock" aria-hidden="true" /> Locked
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Daily Quests */}
            <div style={{ marginTop: '1.5rem' }}>
              <DailyQuestsCard
                quests={dailyQuests}
                playerName={profile.name}
                onQuestsChange={(q) => setDailyQuests(q)}
                onProfileChange={(p) => setProfile(p)}
              />
            </div>
          </>
        )}

        {/* ==================== LEVEL STAGE HUB (Learn / Play / Boss OR Structured English) ==================== */}
        {view === 'level' &&
          (isStructuredEnglish ? (
            <EnglishCurriculumHub
              levelConfig={levelConfig}
              trackMeta={trackMeta}
              levelState={activeLevelState}
              completedTopics={completedEnglishTopics}
              onSelectTopic={(code) => {
                playTone('click');
                setSelectedTopicCode(code);
                setView('lesson');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onStartMasteryProject={() => {
                playTone('click');
                setView('mastery');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onBack={() => setView('map')}
            />
          ) : (
            <LevelStageHub
              levelConfig={levelConfig}
              trackMeta={trackMeta}
              levelState={activeLevelState}
              lessonSetIndex={activeLessonSet.setIndex}
              onStartLesson={() => {
                playTone('click');
                setView('lesson');
              }}
              onStartArcade={() => {
                playTone('click');
                setView('arcade');
              }}
              onStartBoss={handleStartBoss}
              onBack={() => setView('map')}
              nextLevelUnlocked={
                selectedLevel < 9 && isTrackLevelUnlocked(profile, activeTrack, selectedLevel + 1)
              }
              onGoNextLevel={() => handleOpenLevel(selectedLevel + 1)}
            />
          ))}

        {/* ==================== STAGE 1: MINI-LESSON + GUIDED PRACTICE ==================== */}
        {view === 'lesson' &&
          (isStructuredEnglish && activeStructuredTopic?.code === 'B1.01' ? (
            <AlphabetSongTraceLesson
              trackMeta={trackMeta}
              playerName={profile.name}
              lessonSetIndex={activeLessonSet.setIndex}
              canSkipLesson={Boolean(
                activeStructuredTopic && completedEnglishTopics.includes(activeStructuredTopic.code)
              )}
              onSkipLesson={handleSkipPracticedLesson}
              nextTopicLabel={
                nextStructuredTopic ? `Next Lesson: ${nextStructuredTopic.code}` : 'Back to Basic 1'
              }
              onTraceRewardEarned={handleTraceRewardEarned}
              onGoNextTopic={handleGoNextStructuredTopic}
              onRequestNextSet={handleRequestNextLessonSet}
              onCompleteLesson={handleLessonComplete}
              onBack={handleLessonBack}
            />
          ) : isStructuredEnglish && activeStructuredTopic?.code === 'B1.02' ? (
            <PhonemicAwarenessLesson
              trackMeta={trackMeta}
              playerName={profile.name}
              lessonSetIndex={activeLessonSet.setIndex}
              canSkipLesson={Boolean(
                activeStructuredTopic && completedEnglishTopics.includes(activeStructuredTopic.code)
              )}
              onSkipLesson={handleSkipPracticedLesson}
              nextTopicLabel={
                nextStructuredTopic ? `Next Lesson: ${nextStructuredTopic.code}` : 'Back to Basic 1'
              }
              onGoNextTopic={handleGoNextStructuredTopic}
              onRequestNextSet={handleRequestNextLessonSet}
              onCompleteLesson={handleLessonComplete}
              onBack={handleLessonBack}
            />
          ) : isStructuredEnglish && activeStructuredTopic?.code === 'B1.03' ? (
            <LetterBlendingLesson
              trackMeta={trackMeta}
              playerName={profile.name}
              lessonSetIndex={activeLessonSet.setIndex}
              canSkipLesson={Boolean(
                activeStructuredTopic && completedEnglishTopics.includes(activeStructuredTopic.code)
              )}
              onSkipLesson={handleSkipPracticedLesson}
              nextTopicLabel={
                nextStructuredTopic ? `Next Lesson: ${nextStructuredTopic.code}` : 'Back to Basic 1'
              }
              onGoNextTopic={handleGoNextStructuredTopic}
              onCompleteLesson={handleLessonComplete}
              onBack={handleLessonBack}
            />
          ) : (
            <LevelLessonStage
              levelConfig={activeLessonConfig}
              trackMeta={trackMeta}
              playerName={profile.name}
              lessonSetIndex={activeLessonSet.setIndex}
              seenLessonHistory={activeLessonSet}
              topicMeta={activeStructuredTopic}
              skipLab={isStructuredEnglish}
              canSkipLesson={
                isStructuredEnglish
                  ? Boolean(
                      activeStructuredTopic &&
                        completedEnglishTopics.includes(activeStructuredTopic.code)
                    )
                  : Boolean(activeLevelState?.lessonDone)
              }
              onSkipLesson={handleSkipPracticedLesson}
              nextTopicLabel={
                isStructuredEnglish
                  ? nextStructuredTopic
                    ? `Next Lesson: ${nextStructuredTopic.code}`
                    : 'Go to Mastery Project!'
                  : ''
              }
              onGoNextTopic={isStructuredEnglish ? handleGoNextStructuredTopic : null}
              onRequestNextSet={handleRequestNextLessonSet}
              onCompleteLesson={handleLessonComplete}
              onBack={handleLessonBack}
            />
          ))}

        {/* ==================== BASIC 1 ENGLISH MASTERY PROJECT ==================== */}
        {view === 'mastery' && isStructuredEnglish && (
          <Basic1MasteryProject
            trackMeta={trackMeta}
            playerName={profile.name}
            onCompleteMastery={handleBasic1MasteryComplete}
            onBack={() => setView('level')}
          />
        )}

        {/* ==================== STAGE 2: LEVEL-SCOPED ARCADE DRILL ==================== */}
        {view === 'arcade' && (
          <div>
            <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button type="button" className="game-hub-back-btn" onClick={() => setView('level')}>
                <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Back to Level {selectedLevel} ({levelConfig.displayClass})
              </button>
              <span
                className="journey-stage-pill"
                style={{ background: trackMeta.lightBg, color: trackMeta.accentDark, borderColor: trackMeta.border }}
              >
                <i className="fa-solid fa-gamepad" aria-hidden="true" /> Stage 2: {levelConfig.arcadeName} · {levelConfig.displayClass}
              </span>
            </div>

            {levelConfig.arcadeType === 'runner' && (
              <BridgeDashRunner
                profile={levelScopedProfile}
                onChangeClass={() => {}}
                onChangeSpeed={handleSpeedChange}
                onCompleteRound={handleArcadeComplete}
              />
            )}
            {levelConfig.arcadeType === 'spelling' && (
              <BalloonPopSpelling
                profile={levelScopedProfile}
                onChangeClass={() => {}}
                onChangeSpeed={handleSpeedChange}
                onCompleteRound={handleArcadeComplete}
              />
            )}
            {levelConfig.arcadeType === 'match' && (
              <ConceptMatchGame
                profile={levelScopedProfile}
                onChangeClass={() => {}}
                onCompleteRound={handleArcadeComplete}
              />
            )}
          </div>
        )}

        {/* ==================== STAGE 3: LEVEL BOSS EXAM (MASTERY GATE) ==================== */}
        {view === 'boss' && (
          <div>
            <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button type="button" className="game-hub-back-btn" onClick={() => setView('level')}>
                <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Back to Level {selectedLevel}
              </button>
              <span
                className="journey-stage-pill"
                style={{ background: '#fef2f2', color: '#b91c1c', borderColor: '#fca5a5' }}
              >
                <i className="fa-solid fa-shield-halved" aria-hidden="true" /> Stage 3: Level {selectedLevel} Boss
                {bossIsAi ? ' · AI Exam' : ' · 60%+ to Pass'}
              </span>
            </div>

            {loadingBossAi ? (
              <div className="journey-stage-card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
                <div style={{ fontSize: '2.4rem', marginBottom: '0.6rem' }}>👨🏾‍🏫</div>
                <h3 style={{ margin: '0 0 0.4rem' }}>Ayanuvi Godsway AI is preparing your Level {selectedLevel} Boss Exam...</h3>
                <p style={{ margin: 0, color: '#475569' }}>
                  Crafting fresh {levelConfig.displayClass} GES {trackMeta.label} questions just for you!
                </p>
              </div>
            ) : (
              <BossBattleQuiz
                questions={bossQuestions}
                topicLabel={`Level ${selectedLevel} ${trackMeta.label}: ${levelConfig.topicTitle}`}
                classLabel={levelConfig.classLabel}
                profile={levelScopedProfile}
                onCompleteRound={handleBossComplete}
                onExit={() => setView('level')}
              />
            )}
          </div>
        )}

        {/* ==================== UTILITY VIEWS: SHOP / SCHOOLS / BADGES ==================== */}
        {view === 'shop' && (
          <div>
            <button type="button" className="game-hub-back-btn" style={{ marginBottom: '1rem' }} onClick={() => setView('map')}>
              <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Back to Learn
            </button>
            <AvatarShop profile={profile} onProfileUpdate={(p) => setProfile(p)} />
          </div>
        )}

        {view === 'compete' && (
          <div>
            <button type="button" className="game-hub-back-btn" style={{ marginBottom: '1rem' }} onClick={() => setView('map')}>
              <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Back to Learn
            </button>
            <CompetitionZone
              profile={profile}
              groups={groups}
              schools={schools}
              onProfileChange={(p) => setProfile(p)}
              onGroupsChange={(g) => setGroups(g)}
              onSchoolsChange={(s) => setSchools(s)}
            />
          </div>
        )}

        {view === 'badges' && (
          <div className="journey-stage-card">
            <button type="button" className="game-hub-back-btn" style={{ marginBottom: '1rem' }} onClick={() => setView('map')}>
              <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Back to Learn
            </button>
            <h2 style={{ marginBottom: '0.35rem' }}>Badges</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: '1.25rem' }}>
              Master English levels to unlock every badge.
            </p>
            <div className="journey-badges-grid">
              {BADGES.map((b) => {
                const earned = b.check(profile);
                return (
                  <div key={b.id} className={`journey-badge-item ${earned ? 'earned' : ''}`}>
                    <i
                      className="fa-solid fa-award"
                      style={{ fontSize: '1.35rem', color: earned ? '#eab308' : '#94a3b8' }}
                      aria-hidden="true"
                    />
                    <div>
                      <strong>{b.label}</strong>
                      <p>{b.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === 'map' && (
          <div className="learn-footer-links">
            <span>Free GES English &amp; Phonics Hub (Basic 1–9)</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link to="/blog">
                <i className="fa-solid fa-newspaper" aria-hidden="true" /> Guides
              </Link>
              <Link to="/tools">
                <i className="fa-solid fa-sliders" aria-hidden="true" /> SBA Tools
              </Link>
              <Link to="/privacy">
                <i className="fa-solid fa-shield-halved" aria-hidden="true" /> Privacy
              </Link>
            </div>
          </div>
        )}

        {view === 'map' && <AdSlot slot="games-below" />}
      </div>
    </div>
  );
}
