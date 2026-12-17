// Learner Profile, XP, Daily Streaks, Badges & Group Competition Storage
// Works offline with localStorage and optionally syncs with Supabase `game_group_scores` table if available.

const PROFILE_KEY = 'labour_game_profile_v1';
const GROUPS_KEY = 'labour_game_groups_v1';
const REMEMBERED_PROFILES_KEY = 'labour_game_remembered_profiles_v1';
const PLAYER_COOKIE_NAME = 'labour_player_code';

export function normalizePhoneContact(raw) {
  return String(raw || '')
    .replace(/[^\d+]/g, '')
    .trim()
    .slice(0, 16);
}

export function isValidPhoneContact(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
}

function setPlayerCookie(saveCode) {
  if (typeof document === 'undefined' || !saveCode || saveCode === 'STUDENT') return;
  try {
    const maxAge = 60 * 60 * 24 * 365; // 1 year
    document.cookie = `${PLAYER_COOKIE_NAME}=${encodeURIComponent(
      saveCode
    )}; max-age=${maxAge}; path=/; SameSite=Lax`;
  } catch {
    // ignore cookie errors
  }
}

export function getPlayerCookie() {
  if (typeof document === 'undefined') return '';
  try {
    const parts = document.cookie.split(';');
    for (let i = 0; i < parts.length; i += 1) {
      const [k, ...rest] = parts[i].trim().split('=');
      if (k === PLAYER_COOKIE_NAME) {
        return decodeURIComponent(rest.join('=') || '').trim();
      }
    }
  } catch {
    // ignore
  }
  return '';
}

export function getRememberedProfiles() {
  try {
    const raw = localStorage.getItem(REMEMBERED_PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function upsertRememberedProfile(profile) {
  if (!profile?.onboarded) return;
  const code = makePlayerIdFromName(profile.name || profile.saveCode);
  if (!code || code === 'STUDENT') return;
  try {
    const list = getRememberedProfiles().filter((item) => item.saveCode !== code);
    list.unshift({
      saveCode: code,
      name: profile.name,
      schoolClass: profile.schoolClass || 'Basic 1',
      phone: profile.phone || '',
      avatarId: profile.avatarId || 'cadet',
      xp: Number(profile.xp) || 0,
      coins: Number(profile.coins) || 0,
      lastSeen: Date.now(),
    });
    localStorage.setItem(REMEMBERED_PROFILES_KEY, JSON.stringify(list.slice(0, 8)));
  } catch {
    // ignore storage errors
  }
}

export function getPlayerMagicLink(profile) {
  const code = makePlayerIdFromName(profile?.name || profile?.saveCode);
  if (typeof window === 'undefined' || !code || code === 'STUDENT') return '';
  return `${window.location.origin}/learn?player=${encodeURIComponent(code)}`;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qyavwtumduldesrajvzm.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_etvCCbykjKm4I7qRFF8hIw_OJ_fk70d';

export const DEFAULT_GROUPS = [
  { code: 'EAGLES', name: 'Red House – Eagles', region: 'Oti', members: 18, score: 1240 },
  { code: 'STARS', name: 'Blue House – Black Stars', region: 'Greater Accra', members: 22, score: 1410 },
  { code: 'LIONS', name: 'Green House – Lions', region: 'Ashanti', members: 15, score: 1090 },
  { code: 'FALCONS', name: 'Gold House – Falcons', region: 'Volta', members: 14, score: 980 },
];

export const BADGES = [
  { id: 'first_win', label: 'First Spark', desc: 'Complete your first round', check: (p) => p.roundsPlayed >= 1 },
  { id: 'xp_200', label: 'Rising Scholar', desc: 'Earn 200+ total XP', check: (p) => p.xp >= 200 },
  { id: 'xp_600', label: 'Honour Roll', desc: 'Earn 600+ total XP', check: (p) => p.xp >= 600 },
  { id: 'daily_hero', label: 'Daily Champ', desc: 'Complete a Daily Challenge', check: (p) => Boolean(p.lastDailyDate) },
  { id: 'streak_3', label: '3-Day Streak', desc: 'Play 3 days in a row', check: (p) => p.streak >= 3 },
  { id: 'team_player', label: 'Team Captain', desc: 'Join or create a group', check: (p) => Boolean(p.groupCode) },
  {
    id: 'basic4_master',
    label: 'Level 4 Gatekeeper',
    desc: 'Master Level 4 in English to unlock Upper Levels',
    check: (p) => Boolean(p.journeyProgress?.english?.[4]?.mastered),
  },
  {
    id: 'bece_legend',
    label: 'Level 9 BECE Champ',
    desc: 'Master Level 9 (Basic 9) in English',
    check: (p) => Boolean(p.journeyProgress?.english?.[9]?.mastered),
  },
];

export function getLevelInfo(xp) {
  const level = Math.floor(xp / 150) + 1;
  const currentLevelXp = xp % 150;
  const titles = ['Starter', 'Learner', 'Explorer', 'Scholar', 'Achiever', 'Champion', 'Master'];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  return {
    level,
    title,
    currentLevelXp,
    nextLevelXp: 150,
    progressPct: Math.min(100, Math.round((currentLevelXp / 150) * 100)),
  };
}

export const AVATARS = [
  { id: 'cadet', name: 'Star Cadet', emoji: '🧑‍🚀', cost: 0, bg: '#dbeafe', border: '#93c5fd', title: 'Starter Hero', perkShort: '+5% XP Boost', xpMult: 1.05, coinMult: 1.0 },
  { id: 'scholar', name: 'Kente Scholar', emoji: '🎓', cost: 60, bg: '#fef3c7', border: '#fcd34d', title: 'Honour Student', perkShort: '+15% Bonus XP', xpMult: 1.15, coinMult: 1.0 },
  { id: 'eagle', name: 'Black Star Eagle', emoji: '🦅', cost: 120, bg: '#dcfce7', border: '#86efac', title: 'Sky Champion', perkShort: '+1 Dash Shield', xpMult: 1.05, coinMult: 1.05, extraDashShield: 1 },
  { id: 'scientist', name: 'Lab Alchemist', emoji: '🧬', cost: 180, bg: '#cffafe', border: '#67e8f9', title: 'Science Whiz', perkShort: '+25 HP MR. RAY Heal', xpMult: 1.05, coinMult: 1.05, extraTutorHeal: 10 },
  { id: 'rocket', name: 'Accra Rocket', emoji: '🚀', cost: 260, bg: '#ffedd5', border: '#fdba74', title: 'Speed Legend', perkShort: '+1 Meteor Freeze', xpMult: 1.1, coinMult: 1.05, extraMeteorFreeze: 1 },
  { id: 'cyber', name: 'Cyber Guardian', emoji: '🤖', cost: 350, bg: '#ede9fe', border: '#c4b5fd', title: 'ICT Master', perkShort: '+1 Spell Magnet', xpMult: 1.1, coinMult: 1.1, extraSpellMagnet: 1 },
  { id: 'lion', name: 'Golden Lion', emoji: '🦁', cost: 480, bg: '#fee2e2', border: '#fca5a5', title: 'Boss Slayer', perkShort: '+10 Boss Crit Bonus', xpMult: 1.15, coinMult: 1.1, extraBossCrit: 10 },
  { id: 'crown', name: 'Grand Master', emoji: '👑', cost: 650, bg: '#fef9c3', border: '#eab308', title: 'GES Legend', perkShort: '+25% XP & Coins', xpMult: 1.25, coinMult: 1.25 },
];

export function getAvatarById(avatarId) {
  return AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
}

export const GAME_SPEEDS = [
  { id: 'slow', label: 'Slow', mult: 0.65 },
  { id: 'normal', label: 'Normal', mult: 1.0 },
  { id: 'fast', label: 'Fast', mult: 1.45 },
];

export function getSpeedMultiplier(speedId) {
  const found = GAME_SPEEDS.find((s) => s.id === speedId);
  return found ? found.mult : 1.0;
}

export function getNextSpeedId(speedId) {
  const idx = GAME_SPEEDS.findIndex((s) => s.id === speedId);
  return GAME_SPEEDS[(idx + 1) % GAME_SPEEDS.length].id;
}

export function makePlayerIdFromName(rawName) {
  const clean = String(rawName || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return clean || 'STUDENT';
}

export function loadProfile() {
  const fallback = {
    saveCode: 'STUDENT',
    onboarded: false,
    name: 'Student',
    phone: '',
    schoolClass: 'Basic 1',
    gameSpeed: 'normal',
    groupCode: 'EAGLES',
    groupName: 'Red House – Eagles',
    xp: 0,
    coins: 40,
    avatarId: 'cadet',
    unlockedAvatars: ['cadet'],
    highScores: {},
    journeyProgress: { maths: {}, english: {} },
    roundsPlayed: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streak: 1,
    lastPlayedDate: '',
    lastDailyDate: '',
  };

  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) {
      saveProfile(fallback);
      return fallback;
    }
    const merged = { ...fallback, ...JSON.parse(raw) };
    merged.saveCode = makePlayerIdFromName(merged.name || 'Student');
    if ((Number(merged.roundsPlayed) || 0) > 0) {
      merged.onboarded = true;
    }
    if (String(merged.schoolClass || '').toUpperCase().startsWith('KG')) {
      merged.schoolClass = 'Basic 1';
    }
    if (!Array.isArray(merged.unlockedAvatars) || merged.unlockedAvatars.length === 0) {
      merged.unlockedAvatars = ['cadet'];
    }
    if (!merged.highScores || typeof merged.highScores !== 'object') {
      merged.highScores = {};
    }
    if (!merged.phone && merged.highScores.__phone) {
      merged.phone = String(merged.highScores.__phone);
    }
    const cloudJourney = merged.highScores.__journey;
    const rawJourney = merged.journeyProgress && typeof merged.journeyProgress === 'object'
      ? merged.journeyProgress
      : (cloudJourney && typeof cloudJourney === 'object' ? cloudJourney : {});
    merged.journeyProgress = {
      maths: rawJourney.maths && typeof rawJourney.maths === 'object' ? rawJourney.maths : {},
      english: rawJourney.english && typeof rawJourney.english === 'object' ? rawJourney.english : {},
    };
    return merged;
  } catch {
    return fallback;
  }
}

export function unlockOrEquipAvatar(avatarId) {
  const target = AVATARS.find((a) => a.id === avatarId);
  if (!target) return null;
  const profile = loadProfile();
  const owned = Array.isArray(profile.unlockedAvatars) ? profile.unlockedAvatars : ['cadet'];

  if (owned.includes(avatarId)) {
    const equipped = saveProfile({ ...profile, avatarId });
    syncPlayerToSupabase(equipped);
    return { ok: true, action: 'equipped', profile: equipped };
  }
  const currentCoins = Number(profile.coins) || 0;
  if (currentCoins < target.cost) {
    return { ok: false, reason: `Need ${target.cost - currentCoins} more coins` };
  }
  const updated = saveProfile({
    ...profile,
    coins: currentCoins - target.cost,
    avatarId,
    unlockedAvatars: [...owned, avatarId],
  });
  syncPlayerToSupabase(updated);
  return { ok: true, action: 'unlocked', profile: updated };
}

export function spendCoins(amount) {
  const cost = Math.max(0, Number(amount) || 0);
  const profile = loadProfile();
  const currentCoins = Number(profile.coins) || 0;
  if (currentCoins < cost) {
    return { ok: false, reason: `Need ${cost - currentCoins} more coins` };
  }
  const updated = saveProfile({
    ...profile,
    coins: currentCoins - cost,
  });
  syncPlayerToSupabase(updated);
  return { ok: true, profile: updated };
}

export function saveProfile(profile) {
  const next = { ...profile };
  if (next.phone) {
    next.phone = normalizePhoneContact(next.phone);
    next.highScores = {
      ...(next.highScores && typeof next.highScores === 'object' ? next.highScores : {}),
      __phone: next.phone,
    };
  }
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  if (next.onboarded && next.saveCode && next.saveCode !== 'STUDENT') {
    setPlayerCookie(next.saveCode);
    upsertRememberedProfile(next);
  }
  return next;
}

export function loadGroups() {
  try {
    const raw = localStorage.getItem(GROUPS_KEY);
    if (!raw) return DEFAULT_GROUPS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_GROUPS;
  } catch {
    return DEFAULT_GROUPS;
  }
}

export function saveGroups(groups) {
  try {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  } catch {
    // ignore
  }
  return groups;
}

/**
 * Optional Supabase sync for live multi-device group leaderboard.
 * Fails silently if the `game_group_scores` table hasn't been created yet.
 */
export async function syncGroupsFromSupabase() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/game_group_scores?select=*&order=score.desc`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows.map((r) => ({
      code: r.code,
      name: r.name,
      region: r.region || 'Ghana',
      members: r.members || 1,
      score: r.score || 0,
    }));
  } catch {
    return null;
  }
}

export async function pushGroupScoreToSupabase(group) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !group?.code) return;
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/game_group_scores?on_conflict=code`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        code: group.code,
        name: group.name,
        region: group.region || 'Ghana',
        members: group.members || 1,
        score: group.score || 0,
      }),
    });
  } catch {
    // Table may not exist yet; local leaderboard continues working cleanly
  }
}

/**
 * Records points earned from any game, updates daily streak, personal XP,
 * and adds points directly to the learner's active competition group.
 */
export function recordGamePoints({ xpEarned, correct = 0, answered = 0, isDaily = false, gameKey = '' }) {
  const profile = loadProfile();
  const today = new Date().toISOString().slice(0, 10);

  // Update daily streak
  let nextStreak = profile.streak || 1;
  if (profile.lastPlayedDate && profile.lastPlayedDate !== today) {
    const prev = new Date(profile.lastPlayedDate);
    const curr = new Date(today);
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      nextStreak += 1;
    } else if (diffDays > 1) {
      nextStreak = 1;
    }
  }

  const activeAvatar = getAvatarById(profile.avatarId);
  const finalXp = Math.round((xpEarned || 0) * (activeAvatar.xpMult || 1));
  const coinsEarned = Math.max(5, Math.round(finalXp * 0.6 * (activeAvatar.coinMult || 1)));
  const nextHighScores = { ...(profile.highScores || {}) };
  if (gameKey && finalXp > (nextHighScores[gameKey] || 0)) {
    nextHighScores[gameKey] = finalXp;
  }

  const updatedProfile = saveProfile({
    ...profile,
    xp: (profile.xp || 0) + finalXp,
    coins: (Number(profile.coins) || 0) + coinsEarned,
    highScores: nextHighScores,
    roundsPlayed: (profile.roundsPlayed || 0) + 1,
    totalCorrect: (profile.totalCorrect || 0) + correct,
    totalAnswered: (profile.totalAnswered || 0) + answered,
    streak: nextStreak,
    lastPlayedDate: today,
    lastDailyDate: isDaily ? today : profile.lastDailyDate,
  });

  // Automatically advance today's Daily Quests & back up player profile to Supabase
  updateDailyQuestsOnRound({ correct, gameKey });
  syncPlayerToSupabase(updatedProfile);

  // Add earned XP to the learner's group score
  const groups = loadGroups();
  let updatedGroup = null;
  const nextGroups = groups.map((g) => {
    if (g.code === updatedProfile.groupCode) {
      updatedGroup = { ...g, score: (g.score || 0) + xpEarned };
      return updatedGroup;
    }
    return g;
  });
  saveGroups(nextGroups);

  if (updatedGroup) {
    pushGroupScoreToSupabase(updatedGroup);
  }

  return { profile: updatedProfile, groups: nextGroups };
}

export function createOrJoinGroup({ name, code, region = 'Ghana' }) {
  const cleanCode = code
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 10);
  if (!cleanCode) return null;

  const groups = loadGroups();
  let target = groups.find((g) => g.code === cleanCode);
  let nextGroups;

  if (target) {
    target = { ...target, members: (target.members || 1) + 1 };
    nextGroups = groups.map((g) => (g.code === cleanCode ? target : g));
  } else {
    target = {
      code: cleanCode,
      name: (name || `Team ${cleanCode}`).trim(),
      region: region.trim() || 'Ghana',
      members: 1,
      score: 0,
    };
    nextGroups = [target, ...groups];
  }

  saveGroups(nextGroups);
  pushGroupScoreToSupabase(target);

  const profile = loadProfile();
  const updatedProfile = saveProfile({
    ...profile,
    groupCode: target.code,
    groupName: target.name,
  });

  return { profile: updatedProfile, groups: nextGroups, group: target };
}

/* ============================================================================
   CUSTOM & AI COMPETITIONS STORAGE (Competition Zone)
   ============================================================================ */
const COMPETITIONS_KEY = 'labour_game_competitions_v1';

export const DEFAULT_COMPETITIONS = [
  {
    code: 'SCI-101',
    title: 'JHS Science Challenge',
    creator: 'Labour Edu',
    classRange: 'JHS 1 – JHS 3',
    subject: 'Integrated Science',
    topic: 'Living Things & Energy',
    mode: 'ai',
    questions: [
      {
        q: 'Which gas do green plants absorb during photosynthesis?',
        options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'],
        answer: 1,
        hint: 'It is the gas humans breathe out.',
        explanation: 'Green plants use carbon dioxide, water, and sunlight to make food.',
      },
      {
        q: 'What is the basic structural unit of life?',
        options: ['Atom', 'Tissue', 'Cell', 'Organ'],
        answer: 2,
        hint: 'All living things are made of millions of these tiny units.',
        explanation: 'The cell is the basic building block of all living organisms.',
      },
      {
        q: 'At what temperature does pure water boil?',
        options: ['0°C', '50°C', '80°C', '100°C'],
        answer: 3,
        hint: 'It is a round hundred on the Celsius scale.',
        explanation: 'Pure water boils at 100°C at standard atmospheric pressure.',
      },
    ],
    leaderboard: [
      { player: 'Abigail A.', team: 'EAGLES', score: 3, total: 3 },
      { player: 'David K.', team: 'STARS', score: 2, total: 3 },
    ],
  },
];

export function loadCompetitions() {
  try {
    const raw = localStorage.getItem(COMPETITIONS_KEY);
    if (!raw) return DEFAULT_COMPETITIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_COMPETITIONS;
  } catch {
    return DEFAULT_COMPETITIONS;
  }
}

export function saveCompetitions(list) {
  try {
    localStorage.setItem(COMPETITIONS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  return list;
}

export function createCompetition({ title, creator, classRange, subject, topic, mode, questions }) {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const prefix = (subject || 'CMP').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'CMP';
  const code = `${prefix}-${randomNum}`;

  const newComp = {
    code,
    title: title.trim() || `${subject || 'School'} Challenge`,
    creator: creator || 'Player',
    classRange: classRange || 'JHS 1 – JHS 3',
    subject: subject || 'General',
    topic: topic || 'Mixed',
    mode: mode || 'custom',
    questions,
    leaderboard: [],
  };

  const current = loadCompetitions();
  const next = [newComp, ...current];
  saveCompetitions(next);

  // Sync to Supabase so players on other devices can join immediately
  pushCompetitionToSupabase(newComp);

  return { competition: newComp, competitions: next };
}

export function recordCompetitionResult({ code, player, team, score, total }) {
  const current = loadCompetitions();
  const next = current.map((c) => {
    if (c.code !== code) return c;
    const updatedBoard = [
      ...(c.leaderboard || []),
      { player: player || 'Player', team: team || 'TEAM', score, total },
    ]
      .sort((a, b) => b.score - a.score)
      .slice(0, 15);
    return { ...c, leaderboard: updatedBoard };
  });
  saveCompetitions(next);

  // Sync score to Supabase
  pushCompetitionScoreToSupabase({ code, player, team, score, total });

  return next;
}

export async function pushCompetitionToSupabase(comp) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !comp?.code) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/game_competitions?on_conflict=code`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        code: comp.code,
        title: comp.title,
        creator: comp.creator || 'Player',
        class_range: comp.classRange || 'JHS 1 – JHS 3',
        subject: comp.subject || 'General',
        topic: comp.topic || 'Mixed',
        mode: comp.mode || 'ai',
        questions: comp.questions,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function pushCompetitionScoreToSupabase({ code, player, team, score, total }) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !code) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/game_competition_scores`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        competition_code: code,
        player_name: player || 'Player',
        team_code: team || 'TEAM',
        score: Number(score) || 0,
        total: Number(total) || 0,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncCompetitionsFromSupabase() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  try {
    const [compsRes, scoresRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/game_competitions?select=*&order=created_at.desc&limit=30`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      }),
      fetch(`${SUPABASE_URL}/rest/v1/game_competition_scores?select=*&order=score.desc&limit=200`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      }),
    ]);

    if (!compsRes.ok) return null;
    const comps = await compsRes.json();
    const scores = scoresRes.ok ? await scoresRes.json() : [];

    if (!Array.isArray(comps)) return null;

    const scoresByCode = {};
    if (Array.isArray(scores)) {
      for (const s of scores) {
        if (!scoresByCode[s.competition_code]) scoresByCode[s.competition_code] = [];
        scoresByCode[s.competition_code].push({
          player: s.player_name,
          team: s.team_code || 'TEAM',
          score: s.score,
          total: s.total,
        });
      }
    }

    const remoteFormatted = comps.map((c) => ({
      code: c.code,
      title: c.title,
      creator: c.creator || 'Player',
      classRange: c.class_range || 'JHS 1 – JHS 3',
      subject: c.subject || 'General',
      topic: c.topic || 'Mixed',
      mode: c.mode || 'ai',
      questions: Array.isArray(c.questions) ? c.questions : [],
      leaderboard: (scoresByCode[c.code] || []).slice(0, 15),
    }));

    // Merge remote competitions with defaults (remote first, avoiding duplicate codes)
    const remoteCodes = new Set(remoteFormatted.map((c) => c.code));
    const merged = [
      ...remoteFormatted,
      ...DEFAULT_COMPETITIONS.filter((d) => !remoteCodes.has(d.code)),
    ];
    saveCompetitions(merged);
    return { competitions: merged, live: true };
  } catch {
    return null;
  }
}

export async function fetchCompetitionByCode(code) {
  const cleanCode = (code || '').trim().toUpperCase();
  if (!cleanCode) return null;

  // Check local cache first
  const localMatch = loadCompetitions().find((c) => c.code === cleanCode);

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return localMatch || null;

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/game_competitions?code=eq.${encodeURIComponent(cleanCode)}&select=*`,
      {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      }
    );
    if (!res.ok) return localMatch || null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return localMatch || null;

    const c = rows[0];
    const scoresRes = await fetch(
      `${SUPABASE_URL}/rest/v1/game_competition_scores?competition_code=eq.${encodeURIComponent(cleanCode)}&select=*&order=score.desc&limit=15`,
      {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      }
    );
    const scores = scoresRes.ok ? await scoresRes.json() : [];

    const fetched = {
      code: c.code,
      title: c.title,
      creator: c.creator || 'Player',
      classRange: c.class_range || 'JHS 1 – JHS 3',
      subject: c.subject || 'General',
      topic: c.topic || 'Mixed',
      mode: c.mode || 'ai',
      questions: Array.isArray(c.questions) ? c.questions : [],
      leaderboard: Array.isArray(scores)
        ? scores.map((s) => ({ player: s.player_name, team: s.team_code || 'TEAM', score: s.score, total: s.total }))
        : [],
    };

    // Cache into local list
    const existing = loadCompetitions().filter((item) => item.code !== fetched.code);
    saveCompetitions([fetched, ...existing]);
    return fetched;
  } catch {
    return localMatch || null;
  }
}

/* ============================================================================
   SCHOOL-VS-SCHOOL REGIONAL LEADERBOARD (#3)
   ============================================================================ */
const SCHOOLS_KEY = 'labour_game_schools_v1';

export const DEFAULT_SCHOOLS = [
  { schoolKey: 'LABOUR-ACADEMY-OTI', schoolName: 'Labour Academy', region: 'Oti', players: 24, score: 1850 },
  { schoolKey: 'KADJEBI-MODEL-OTI', schoolName: 'Kadjebi Model Basic', region: 'Oti', players: 19, score: 1520 },
  { schoolKey: 'ACCRA-NEWTOWN-GA', schoolName: 'Accra Newtown JHS', region: 'Greater Accra', players: 28, score: 1710 },
  { schoolKey: 'KUMASI-PREMPEH-ASH', schoolName: 'Kumasi Central Basic', region: 'Ashanti', players: 16, score: 1390 },
  { schoolKey: 'HO-MAWULI-VOL', schoolName: 'Ho Model Primary & JHS', region: 'Volta', players: 15, score: 1240 },
];

export function loadSchools() {
  try {
    const raw = localStorage.getItem(SCHOOLS_KEY);
    if (!raw) return DEFAULT_SCHOOLS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SCHOOLS;
  } catch {
    return DEFAULT_SCHOOLS;
  }
}

export function saveSchools(list) {
  try {
    localStorage.setItem(SCHOOLS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  return list;
}

export async function syncSchoolsFromSupabase() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/game_school_scores?select=*&order=score.desc&limit=50`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const formatted = rows.map((r) => ({
      schoolKey: r.school_key,
      schoolName: r.school_name,
      region: r.region || 'Ghana',
      players: r.players || 1,
      score: r.score || 0,
    }));
    saveSchools(formatted);
    return formatted;
  } catch {
    return null;
  }
}

async function pushSchoolToSupabase(school) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !school?.schoolKey) return;
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/game_school_scores?on_conflict=school_key`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        school_key: school.schoolKey,
        school_name: school.schoolName,
        region: school.region || 'Ghana',
        players: school.players || 1,
        score: school.score || 0,
      }),
    });
  } catch {
    // fail silently if table not created yet
  }
}

export function joinOrCreateSchool({ schoolName, region = 'Oti' }) {
  const cleanName = (schoolName || '').trim();
  if (!cleanName) return null;
  const schoolKey = `${cleanName}-${region}`.toUpperCase().replace(/[^A-Z0-9]+/g, '-').slice(0, 36);

  const list = loadSchools();
  let target = list.find((s) => s.schoolKey === schoolKey);
  let next;

  if (target) {
    target = { ...target, players: (target.players || 1) + 1 };
    next = list.map((s) => (s.schoolKey === schoolKey ? target : s));
  } else {
    target = { schoolKey, schoolName: cleanName, region: region || 'Ghana', players: 1, score: 0 };
    next = [target, ...list];
  }

  saveSchools(next);
  pushSchoolToSupabase(target);

  const profile = loadProfile();
  const updatedProfile = saveProfile({
    ...profile,
    schoolKey: target.schoolKey,
    schoolName: target.schoolName,
    schoolRegion: target.region,
  });

  return { profile: updatedProfile, schools: next, school: target };
}

export function addPointsToSchool(xpEarned) {
  const profile = loadProfile();
  if (!profile.schoolKey || !xpEarned) return loadSchools();
  const list = loadSchools();
  let updatedTarget = null;
  const next = list.map((s) => {
    if (s.schoolKey === profile.schoolKey) {
      updatedTarget = { ...s, score: (s.score || 0) + xpEarned };
      return updatedTarget;
    }
    return s;
  });
  saveSchools(next);
  if (updatedTarget) pushSchoolToSupabase(updatedTarget);
  return next;
}

/* ============================================================================
   SMART WEAK-SPOT MASTERY ENGINE (#4)
   ============================================================================ */
const WEAK_SPOTS_KEY = 'labour_game_weak_spots_v1';

export function loadWeakSpots() {
  try {
    const raw = localStorage.getItem(WEAK_SPOTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWeakSpotQuestion(questionObj, topicLabel = 'Review') {
  if (!questionObj?.q || !Array.isArray(questionObj.options)) return loadWeakSpots();
  const current = loadWeakSpots();
  if (current.some((item) => item.q === questionObj.q)) return current;
  const next = [{ ...questionObj, topicLabel }, ...current].slice(0, 25);
  try {
    localStorage.setItem(WEAK_SPOTS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function markWeakSpotMastered(questionText) {
  const current = loadWeakSpots();
  const next = current.filter((item) => item.q !== questionText);
  try {
    localStorage.setItem(WEAK_SPOTS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

/* ============================================================================
   DAILY QUESTS & GOLDEN TREASURE CHEST STORAGE
   ============================================================================ */
const DAILY_QUESTS_KEY = 'labour_game_daily_quests_v1';

export const DAILY_QUEST_DEFS = [
  { id: 'play_2', title: 'Play 2 Game Rounds', target: 2, rewardCoins: 30, rewardXp: 25, metric: 'rounds' },
  { id: 'correct_6', title: 'Score 6 Right Answers', target: 6, rewardCoins: 35, rewardXp: 30, metric: 'correct' },
  { id: 'arcade_1', title: 'Complete an Arcade Mission', target: 1, rewardCoins: 30, rewardXp: 25, metric: 'arcade' },
];

export function loadDailyQuests() {
  const today = new Date().toISOString().slice(0, 10);
  const fresh = {
    dateKey: today,
    progress: { rounds: 0, correct: 0, arcade: 0 },
    claimed: [],
    chestClaimed: false,
  };
  try {
    const raw = localStorage.getItem(DAILY_QUESTS_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw);
    if (parsed?.dateKey !== today) return fresh;
    return {
      ...fresh,
      ...parsed,
      progress: { ...fresh.progress, ...(parsed.progress || {}) },
      claimed: Array.isArray(parsed.claimed) ? parsed.claimed : [],
    };
  } catch {
    return fresh;
  }
}

function saveDailyQuests(state) {
  try {
    localStorage.setItem(DAILY_QUESTS_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
  return state;
}

export function updateDailyQuestsOnRound({ correct = 0, gameKey = '' }) {
  const state = loadDailyQuests();
  const isArcade = ['math', 'runner', 'spelling', 'match'].includes(gameKey);
  const next = {
    ...state,
    progress: {
      rounds: (state.progress.rounds || 0) + 1,
      correct: (state.progress.correct || 0) + Math.max(0, Number(correct) || 0),
      arcade: (state.progress.arcade || 0) + (isArcade ? 1 : 0),
    },
  };
  return saveDailyQuests(next);
}

export function claimDailyQuest(questId) {
  const def = DAILY_QUEST_DEFS.find((q) => q.id === questId);
  if (!def) return null;
  const state = loadDailyQuests();
  if (state.claimed.includes(questId)) return null;
  if ((state.progress[def.metric] || 0) < def.target) return null;

  const nextQuests = saveDailyQuests({
    ...state,
    claimed: [...state.claimed, questId],
  });
  const profile = loadProfile();
  const nextProfile = saveProfile({
    ...profile,
    coins: (Number(profile.coins) || 0) + def.rewardCoins,
    xp: (Number(profile.xp) || 0) + def.rewardXp,
  });
  return { quests: nextQuests, profile: nextProfile, def };
}

export function claimDailyChest() {
  const state = loadDailyQuests();
  if (state.chestClaimed) return null;
  const allClaimed = DAILY_QUEST_DEFS.every((q) => state.claimed.includes(q.id));
  if (!allClaimed) return null;

  const nextQuests = saveDailyQuests({
    ...state,
    chestClaimed: true,
  });
  const profile = loadProfile();
  const nextProfile = saveProfile({
    ...profile,
    coins: (Number(profile.coins) || 0) + 100,
    xp: (Number(profile.xp) || 0) + 75,
  });
  return { quests: nextQuests, profile: nextProfile };
}

/* ============================================================================
   PLAYER SAVE CODE CLOUD SYNC (Supabase `game_players` table)
   ============================================================================ */
export async function syncPlayerToSupabase(profileInput) {
  const profile = profileInput || loadProfile();
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return { ok: false, reason: 'Cloud sync not configured' };
  }
  const cleanCode = makePlayerIdFromName(profile.name || profile.saveCode);
  const cleanPhone = normalizePhoneContact(profile.phone || profile.highScores?.__phone || '');
  const highScoresPayload = {
    ...(profile.highScores && typeof profile.highScores === 'object' ? profile.highScores : {}),
    ...(cleanPhone ? { __phone: cleanPhone } : {}),
  };

  const baseBody = {
    save_code: cleanCode,
    name: profile.name || 'Student',
    school_class: profile.schoolClass || 'Basic 1',
    game_speed: profile.gameSpeed || 'normal',
    xp: Number(profile.xp) || 0,
    coins: Number(profile.coins) || 0,
    avatar_id: profile.avatarId || 'cadet',
    unlocked_avatars: Array.isArray(profile.unlockedAvatars) ? profile.unlockedAvatars : ['cadet'],
    high_scores: highScoresPayload,
    streak: Number(profile.streak) || 1,
    rounds_played: Number(profile.roundsPlayed) || 0,
    total_correct: Number(profile.totalCorrect) || 0,
    total_answered: Number(profile.totalAnswered) || 0,
    group_code: profile.groupCode || 'EAGLES',
    group_name: profile.groupName || 'Red House – Eagles',
    last_played_date: profile.lastPlayedDate || '',
    last_daily_date: profile.lastDailyDate || '',
    updated_at: new Date().toISOString(),
  };

  const postPayload = (body) =>
    fetch(`${SUPABASE_URL}/rest/v1/game_players?on_conflict=save_code`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(body),
    });

  try {
    let res = await postPayload({ ...baseBody, phone: cleanPhone });
    // Safe fallback if the `phone` column has not been added via SQL migration yet
    if (!res.ok && res.status === 400) {
      res = await postPayload(baseBody);
    }
    if (!res.ok) {
      return { ok: false, reason: 'Could not reach cloud save table yet.' };
    }
    return { ok: true, saveCode: cleanCode };
  } catch {
    return { ok: false, reason: 'Offline — progress is safely stored on this device.' };
  }
}

export async function restorePlayerFromSupabase(rawName) {
  const cleanCode = makePlayerIdFromName(rawName);
  if (!cleanCode || cleanCode === 'STUDENT') {
    return { ok: false, reason: 'Enter your name to load your progress.' };
  }
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return { ok: false, reason: 'Cloud sync is not configured.' };
  }
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/game_players?save_code=eq.${encodeURIComponent(cleanCode)}&select=*&limit=1`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );
    if (!res.ok) {
      return { ok: false, reason: 'Could not reach cloud server.' };
    }
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return { ok: false, notFound: true, reason: `No saved profile found for "${rawName}".` };
    }
    const r = rows[0];
    const restoredPhone = normalizePhoneContact(
      r.phone || (r.high_scores && typeof r.high_scores === 'object' ? r.high_scores.__phone : '')
    );
    const restored = saveProfile({
      saveCode: r.save_code,
      onboarded: true,
      name: r.name || rawName.trim(),
      phone: restoredPhone,
      schoolClass: r.school_class || 'Basic 1',
      gameSpeed: r.game_speed || 'normal',
      xp: Number(r.xp) || 0,
      coins: Number(r.coins) || 0,
      avatarId: r.avatar_id || 'cadet',
      unlockedAvatars: Array.isArray(r.unlocked_avatars) && r.unlocked_avatars.length > 0 ? r.unlocked_avatars : ['cadet'],
      highScores: r.high_scores && typeof r.high_scores === 'object' ? r.high_scores : {},
      journeyProgress:
        r.high_scores && typeof r.high_scores === 'object' && r.high_scores.__journey
          ? r.high_scores.__journey
          : { maths: {}, english: {} },
      streak: Number(r.streak) || 1,
      roundsPlayed: Number(r.rounds_played) || 0,
      totalCorrect: Number(r.total_correct) || 0,
      totalAnswered: Number(r.total_answered) || 0,
      groupCode: r.group_code || 'EAGLES',
      groupName: r.group_name || 'Red House – Eagles',
      lastPlayedDate: r.last_played_date || '',
      lastDailyDate: r.last_daily_date || '',
    });
    return { ok: true, restored: true, profile: restored };
  } catch {
    return { ok: false, reason: 'Offline — using local device storage.' };
  }
}

function buildNameSuggestions(rawName) {
  const base = String(rawName || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  if (!base) return [];
  const randA = Math.floor(10 + Math.random() * 89);
  const randB = Math.floor(100 + Math.random() * 899);
  return [`${base} ${randA}`, `${base} Star`, `${base} ${randB}`];
}

export async function checkNameAvailability(rawName) {
  const cleanName = String(rawName || '').trim();
  const cleanCode = makePlayerIdFromName(cleanName);
  if (!cleanName || cleanCode === 'STUDENT') {
    return { ok: false, available: false, reason: 'Please enter a valid name.' };
  }
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return { ok: true, available: true };
  }
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/game_players?save_code=eq.${encodeURIComponent(cleanCode)}&select=save_code,name,school_class&limit=1`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );
    if (!res.ok) return { ok: true, available: true };
    const rows = await res.json();
    if (Array.isArray(rows) && rows.length > 0) {
      return {
        ok: true,
        available: false,
        existing: rows[0],
        suggestions: buildNameSuggestions(cleanName),
      };
    }
    return { ok: true, available: true };
  } catch {
    return { ok: true, available: true };
  }
}

/**
 * Registers a brand-new unique learner account (Unique Name + Class + Parent/Guardian Phone for SMS).
 * Prevents accidentally overwriting an existing learner's account.
 */
export async function registerUniquePlayer({ name, schoolClass = 'Basic 1', phone = '' }) {
  const cleanName = String(name || '').trim();
  const cleanCode = makePlayerIdFromName(cleanName);
  const cleanPhone = normalizePhoneContact(phone);

  if (!cleanName || cleanCode === 'STUDENT') {
    return { ok: false, reason: 'Please enter your name to create your account.' };
  }

  const avail = await checkNameAvailability(cleanName);
  if (avail.ok && !avail.available) {
    return {
      ok: false,
      taken: true,
      existing: avail.existing,
      suggestions: avail.suggestions || buildNameSuggestions(cleanName),
      reason: `"${cleanName}" is already registered! Pick a unique name below, or tap "Sign In" if that's your account.`,
    };
  }

  const freshProfile = saveProfile({
    saveCode: cleanCode,
    onboarded: true,
    name: cleanName,
    phone: cleanPhone,
    schoolClass: schoolClass || 'Basic 1',
    gameSpeed: 'normal',
    groupCode: 'EAGLES',
    groupName: 'Red House – Eagles',
    xp: 0,
    coins: 40,
    avatarId: 'cadet',
    unlockedAvatars: ['cadet'],
    highScores: cleanPhone ? { __phone: cleanPhone } : {},
    journeyProgress: { maths: {}, english: {} },
    roundsPlayed: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streak: 1,
    lastPlayedDate: '',
    lastDailyDate: '',
  });
  await syncPlayerToSupabase(freshProfile);
  return { ok: true, restored: false, profile: freshProfile };
}

/**
 * Sign in to an existing unique account by name (or saveCode) without overwriting it.
 */
export async function signInExistingPlayer(rawName, optionalPhone = '') {
  const cleanName = String(rawName || '').trim();
  if (!cleanName) {
    return { ok: false, reason: 'Please enter your registered name.' };
  }
  const cloudRes = await restorePlayerFromSupabase(cleanName);
  if (cloudRes.ok && cloudRes.profile) {
    const cleanPhone = normalizePhoneContact(optionalPhone);
    if (cleanPhone && cleanPhone !== cloudRes.profile.phone) {
      const updated = saveProfile({ ...cloudRes.profile, phone: cleanPhone });
      syncPlayerToSupabase(updated);
      return { ok: true, restored: true, profile: updated };
    }
    return cloudRes;
  }

  // Offline fallback: check local remembered profiles on this device
  const code = makePlayerIdFromName(cleanName);
  const remembered = getRememberedProfiles().find((p) => p.saveCode === code);
  if (remembered) {
    const localCur = loadProfile();
    if (localCur.saveCode === code) {
      return { ok: true, restored: true, profile: saveProfile({ ...localCur, onboarded: true }) };
    }
    const restoredLocal = saveProfile({
      ...localCur,
      saveCode: remembered.saveCode,
      name: remembered.name,
      schoolClass: remembered.schoolClass || 'Basic 1',
      phone: remembered.phone || normalizePhoneContact(optionalPhone),
      avatarId: remembered.avatarId || 'cadet',
      xp: Number(remembered.xp) || 0,
      coins: Number(remembered.coins) || 40,
      onboarded: true,
    });
    return { ok: true, restored: true, profile: restoredLocal };
  }

  return {
    ok: false,
    notFound: true,
    reason: `We couldn't find an account named "${cleanName}". Check the spelling or switch to "Create New Account".`,
  };
}

/**
 * Automatically restores & silently syncs the learner's account on `/learn` load:
 * 1) Magic Link (?player=CODE) -> restores immediately and remembers this device
 * 2) Already onboarded in localStorage -> silently refreshes latest cloud progress
 * 3) localStorage cleared but long-lived cookie exists -> restores automatically without asking again!
 */
export async function autoRestoreRememberedPlayer(urlPlayerCode = '') {
  const cleanUrlCode = makePlayerIdFromName(urlPlayerCode);
  if (urlPlayerCode && cleanUrlCode && cleanUrlCode !== 'STUDENT') {
    const res = await restorePlayerFromSupabase(cleanUrlCode);
    if (res.ok && res.profile) {
      return { restored: true, source: 'magic-link', profile: res.profile };
    }
  }

  const local = loadProfile();
  if (local.onboarded && local.saveCode && local.saveCode !== 'STUDENT') {
    setPlayerCookie(local.saveCode);
    upsertRememberedProfile(local);
    // Silent background cloud refresh (only overwrite if cloud has >= local XP so we never lose offline gains)
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/game_players?save_code=eq.${encodeURIComponent(local.saveCode)}&select=*&limit=1`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
        }
      );
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const r = rows[0];
          const cloudXp = Number(r.xp) || 0;
          const localXp = Number(local.xp) || 0;
          if (cloudXp > localXp) {
            const synced = await restorePlayerFromSupabase(local.saveCode);
            if (synced.ok && synced.profile) {
              return { restored: true, source: 'cloud-refresh', profile: synced.profile };
            }
          } else {
            syncPlayerToSupabase(local);
          }
        } else {
          syncPlayerToSupabase(local);
        }
      }
    } catch {
      // stay offline seamlessly
    }
    return { restored: false, source: 'local', profile: local };
  }

  // Fallback: localStorage was cleared, check 1-year cookie!
  const cookieCode = getPlayerCookie();
  if (cookieCode && cookieCode !== 'STUDENT') {
    const res = await restorePlayerFromSupabase(cookieCode);
    if (res.ok && res.profile) {
      return { restored: true, source: 'cookie', profile: res.profile };
    }
  }

  return { restored: false, source: 'none', profile: local };
}

/**
 * Legacy helper kept for backwards compatibility
 */
export async function signInOrCreateByName(rawName, schoolClass = 'Basic 1', phone = '') {
  const existingRes = await signInExistingPlayer(rawName, phone);
  if (existingRes.ok && existingRes.profile) {
    const merged = saveProfile({
      ...existingRes.profile,
      schoolClass: schoolClass || existingRes.profile.schoolClass || 'Basic 1',
      onboarded: true,
    });
    syncPlayerToSupabase(merged);
    return { ok: true, restored: true, profile: merged };
  }
  return registerUniquePlayer({ name: rawName, schoolClass, phone });
}

/* ============================================================================
   LEVEL 1–9 GES JOURNEY PROGRESSION (Parallel Maths & English Tracks)
   - Levels 1–4 are unlocked from the start (players are encouraged to start at 1)
   - Levels 5–9 are locked until Level 4 is mastered, then each level N unlocks N+1
   ============================================================================ */
export const MAX_OPEN_START_LEVEL = 4;
export const TOTAL_JOURNEY_LEVELS = 9;

export function getJourneyLevelState(profile, track, level) {
  const safeTrack = track === 'english' ? 'english' : 'maths';
  const entry = profile?.journeyProgress?.[safeTrack]?.[level];
  return {
    lessonDone: Boolean(entry?.lessonDone),
    arcadeDone: Boolean(entry?.arcadeDone),
    bossBestPct: Number(entry?.bossBestPct) || 0,
    stars: Number(entry?.stars) || 0,
    mastered: Boolean(entry?.mastered),
  };
}

export function isTrackLevelUnlocked(profile, track, level) {
  const lvl = Number(level);
  if (lvl <= MAX_OPEN_START_LEVEL) return true;
  if (lvl > TOTAL_JOURNEY_LEVELS) return false;
  const prev = getJourneyLevelState(profile, track, lvl - 1);
  return prev.mastered;
}

export function getTrackSummary(profile, track) {
  let masteredCount = 0;
  let totalStars = 0;
  let maxUnlockedLevel = MAX_OPEN_START_LEVEL;
  let recommendedLevel = 1;
  let foundRecommended = false;

  for (let lvl = 1; lvl <= TOTAL_JOURNEY_LEVELS; lvl += 1) {
    const state = getJourneyLevelState(profile, track, lvl);
    const unlocked = isTrackLevelUnlocked(profile, track, lvl);
    if (unlocked) maxUnlockedLevel = lvl;
    if (state.mastered) masteredCount += 1;
    totalStars += state.stars;
    if (!foundRecommended && unlocked && !state.mastered) {
      recommendedLevel = lvl;
      foundRecommended = true;
    }
  }
  if (!foundRecommended) recommendedLevel = TOTAL_JOURNEY_LEVELS;

  return {
    masteredCount,
    totalStars,
    maxStars: TOTAL_JOURNEY_LEVELS * 3,
    maxUnlockedLevel,
    recommendedLevel,
  };
}

/**
 * Records progress on a Journey Level stage ('lesson' | 'arcade' | 'boss').
 * Passing the Level Boss (>= 60% accuracy) masters the level and unlocks level + 1.
 */
export function recordJourneyStage(track, level, stage, { scorePct = 0, passed = false } = {}) {
  const safeTrack = track === 'english' ? 'english' : 'maths';
  const lvl = Math.max(1, Math.min(TOTAL_JOURNEY_LEVELS, Number(level) || 1));
  const profile = loadProfile();
  const prev = getJourneyLevelState(profile, safeTrack, lvl);

  const nextEntry = { ...prev };
  if (stage === 'lesson') {
    nextEntry.lessonDone = true;
  } else if (stage === 'arcade') {
    nextEntry.arcadeDone = true;
  } else if (stage === 'boss') {
    const pct = Math.max(0, Math.min(100, Math.round(Number(scorePct) || 0)));
    nextEntry.bossBestPct = Math.max(prev.bossBestPct, pct);
    const isPass = passed || pct >= 60;
    if (isPass) {
      const earnedStars = pct >= 95 ? 3 : pct >= 80 ? 2 : 1;
      nextEntry.stars = Math.max(prev.stars, earnedStars);
      nextEntry.mastered = true;
    }
  }

  const newlyMastered = !prev.mastered && nextEntry.mastered;
  const unlockedNextLevel = newlyMastered && lvl >= MAX_OPEN_START_LEVEL && lvl < TOTAL_JOURNEY_LEVELS ? lvl + 1 : null;

  const nextJourney = {
    maths: { ...(profile.journeyProgress?.maths || {}) },
    english: { ...(profile.journeyProgress?.english || {}) },
  };
  nextJourney[safeTrack][lvl] = nextEntry;

  const nextHighScores = {
    ...(profile.highScores || {}),
    __journey: nextJourney,
  };

  const updated = saveProfile({
    ...profile,
    journeyProgress: nextJourney,
    highScores: nextHighScores,
  });
  syncPlayerToSupabase(updated);

  return {
    profile: updated,
    entry: nextEntry,
    newlyMastered,
    unlockedNextLevel,
  };
}

/* ============================================================================
   PER-TOPIC LESSON SET ROTATION TRACKER
   Tracks how many times a learner has visited a topic's Stage 1 lesson so
   returning to the same topic always delivers a fresh set of cards & checks.
   ============================================================================ */
const LESSON_SETS_KEY = 'labour_lesson_sets_v1';

function loadAllLessonSets() {
  try {
    const raw = localStorage.getItem(LESSON_SETS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveAllLessonSets(map) {
  try {
    localStorage.setItem(LESSON_SETS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function getLessonSetState(track, level, topicCode = '') {
  const safeTrack = track === 'english' ? 'english' : 'maths';
  const lvl = Math.max(1, Math.min(TOTAL_JOURNEY_LEVELS, Number(level) || 1));
  const key = topicCode ? `${safeTrack}_L${lvl}_${topicCode}` : `${safeTrack}_L${lvl}`;
  const all = loadAllLessonSets();
  const entry = all[key];
  return {
    setIndex: Math.max(0, Number(entry?.setIndex) || 0),
    seenTitles: Array.isArray(entry?.seenTitles) ? entry.seenTitles : [],
    seenExamples: Array.isArray(entry?.seenExamples) ? entry.seenExamples : [],
  };
}

export function advanceLessonSet(track, level, { titles = [], examples = [], topicCode = '' } = {}) {
  const safeTrack = track === 'english' ? 'english' : 'maths';
  const lvl = Math.max(1, Math.min(TOTAL_JOURNEY_LEVELS, Number(level) || 1));
  const key = topicCode ? `${safeTrack}_L${lvl}_${topicCode}` : `${safeTrack}_L${lvl}`;
  const all = loadAllLessonSets();
  const prev = getLessonSetState(safeTrack, lvl, topicCode);

  const nextTitles = Array.from(
    new Set([...titles.filter(Boolean), ...prev.seenTitles])
  ).slice(0, 24);
  const nextExamples = Array.from(
    new Set([...examples.filter(Boolean), ...prev.seenExamples])
  ).slice(0, 24);

  const next = {
    setIndex: prev.setIndex + 1,
    seenTitles: nextTitles,
    seenExamples: nextExamples,
  };
  all[key] = next;
  saveAllLessonSets(all);
  return next;
}

/* ============================================================================
   STRUCTURED ENGLISH TOPIC PROGRESSION (e.g. B1.01 – B1.18)
   Tracks which individual lessons have been completed (practice passed)
   so each lesson unlocks the next and all 18 unlock the Mastery Project.
   ============================================================================ */
export function getCompletedEnglishTopics(profile, level = 1) {
  const lvl = Math.max(1, Math.min(TOTAL_JOURNEY_LEVELS, Number(level) || 1));
  const entry = profile?.journeyProgress?.english?.[lvl];
  return Array.isArray(entry?.completedTopics) ? entry.completedTopics : [];
}

export function markEnglishTopicCompleted(level, topicCode) {
  const lvl = Math.max(1, Math.min(TOTAL_JOURNEY_LEVELS, Number(level) || 1));
  const code = String(topicCode || '').trim();
  if (!code) return { profile: loadProfile(), completedTopics: [] };

  const profile = loadProfile();
  const prev = getJourneyLevelState(profile, 'english', lvl);
  const existing = getCompletedEnglishTopics(profile, lvl);
  const completedTopics = existing.includes(code) ? existing : [...existing, code];

  const nextEntry = {
    ...prev,
    lessonDone: true,
    completedTopics,
  };

  const nextJourney = {
    maths: { ...(profile.journeyProgress?.maths || {}) },
    english: { ...(profile.journeyProgress?.english || {}) },
  };
  nextJourney.english[lvl] = nextEntry;

  const updated = saveProfile({
    ...profile,
    journeyProgress: nextJourney,
    highScores: {
      ...(profile.highScores || {}),
      __journey: nextJourney,
    },
  });
  syncPlayerToSupabase(updated);

  return { profile: updated, completedTopics };
}
