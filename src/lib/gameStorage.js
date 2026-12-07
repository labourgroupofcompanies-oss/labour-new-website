// Learner Profile, XP, Daily Streaks, Badges & Group Competition Storage
// Works offline with localStorage and optionally syncs with Supabase `game_group_scores` table if available.

const PROFILE_KEY = 'labour_game_profile_v1';
const GROUPS_KEY = 'labour_game_groups_v1';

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

export function loadProfile() {
  const fallback = {
    name: 'Student',
    schoolClass: 'JHS 1',
    groupCode: 'EAGLES',
    groupName: 'Red House – Eagles',
    xp: 0,
    roundsPlayed: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streak: 1,
    lastPlayedDate: '',
    lastDailyDate: '',
  };

  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
  return profile;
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
export function recordGamePoints({ xpEarned, correct = 0, answered = 0, isDaily = false }) {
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

  const updatedProfile = saveProfile({
    ...profile,
    xp: (profile.xp || 0) + xpEarned,
    roundsPlayed: (profile.roundsPlayed || 0) + 1,
    totalCorrect: (profile.totalCorrect || 0) + correct,
    totalAnswered: (profile.totalAnswered || 0) + answered,
    streak: nextStreak,
    lastPlayedDate: today,
    lastDailyDate: isDaily ? today : profile.lastDailyDate,
  });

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
  {
    code: 'MTH-202',
    title: 'Primary Math Cup',
    creator: 'Labour Edu',
    classRange: 'Basic 4 – Basic 6',
    subject: 'Mathematics',
    topic: 'Fractions & Perimeter',
    mode: 'ai',
    questions: [
      {
        q: 'What is 3/4 + 1/4?',
        options: ['1/2', '1', '4/8', '2'],
        answer: 1,
        hint: 'Add the top numbers: 3 + 1 = 4, and 4/4 equals 1 whole.',
        explanation: '3/4 + 1/4 = 4/4 = 1.',
      },
      {
        q: 'What is the perimeter of a rectangle with length 10 cm and width 4 cm?',
        options: ['14 cm', '28 cm', '40 cm', '20 cm'],
        answer: 1,
        hint: 'Add all four sides: 10 + 4 + 10 + 4.',
        explanation: 'Perimeter = 2 × (10 + 4) = 28 cm.',
      },
      {
        q: 'What is 50% of 80?',
        options: ['20', '30', '40', '60'],
        answer: 2,
        hint: '50% means half.',
        explanation: 'Half of 80 is 40.',
      },
    ],
    leaderboard: [
      { player: 'Kwame M.', team: 'LIONS', score: 3, total: 3 },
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
