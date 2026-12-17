import { BASIC1_ENGLISH_META, BASIC1_ENGLISH_LESSONS, BASIC1_MASTERY_PROJECT } from './englishBasic1';

// Ghana Education Service (GES / NaCCA) Level 1–9 Curriculum Engine
// English Language (Levels 1–9) — each level maps 1-to-1 to Basic 1 through Basic 9 (JHS 3 / BECE).

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const TRACK_META = {
  english: {
    id: 'english',
    label: 'English Language',
    shortLabel: 'English 1–9',
    tagline: 'Master GES Basic 1–9 English — from phonics & nouns to idioms & BECE!',
    accent: '#ea580c',
    accentDark: '#9a3412',
    gradient: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 55%, #f97316 100%)',
    lightBg: '#fff7ed',
    border: '#fdba74',
  },
};

export const LEVEL_CLASS_MAP = {
  1: { classLabel: 'Basic 1', displayClass: 'Basic 1', band: 'Lower Primary', biome: 'foundation' },
  2: { classLabel: 'Basic 2', displayClass: 'Basic 2', band: 'Lower Primary', biome: 'foundation' },
  3: { classLabel: 'Basic 3', displayClass: 'Basic 3', band: 'Lower Primary', biome: 'foundation' },
  4: { classLabel: 'Basic 4', displayClass: 'Basic 4', band: 'Upper Primary Gate', biome: 'foundation' },
  5: { classLabel: 'Basic 5', displayClass: 'Basic 5', band: 'Upper Primary', biome: 'highlands' },
  6: { classLabel: 'Basic 6', displayClass: 'Basic 6', band: 'Upper Primary', biome: 'highlands' },
  7: { classLabel: 'JHS 1', displayClass: 'Basic 7 (JHS 1)', band: 'Junior High', biome: 'summit' },
  8: { classLabel: 'JHS 2', displayClass: 'Basic 8 (JHS 2)', band: 'Junior High', biome: 'summit' },
  9: { classLabel: 'JHS 3', displayClass: 'Basic 9 (JHS 3 • BECE)', band: 'BECE Mastery', biome: 'summit' },
};

export const JOURNEY_BIOMES = [
  {
    id: 'foundation',
    title: 'Zone 1: Foundation Valley',
    subtitle: 'Levels 1–4 • Open to start (Master Level 4 Gate to climb higher!)',
    levels: [1, 2, 3, 4],
    icon: '🌱',
  },
  {
    id: 'highlands',
    title: 'Zone 2: Scholar Highlands',
    subtitle: 'Levels 5–6 • Upper Primary Mastery',
    levels: [5, 6],
    icon: '⛰️',
  },
  {
    id: 'summit',
    title: 'Zone 3: JHS & BECE Summit',
    subtitle: 'Levels 7–9 • Championship Road to BECE Crown',
    levels: [7, 8, 9],
    icon: '👑',
  },
];

export const LEVEL_EMBLEMS = {
  english: { 1: '🔤', 2: '⚽', 3: '✍️', 4: '🛡️', 5: '🌉', 6: '🏝️', 7: '🎭', 8: '🎙️', 9: '🏆' },
};

/* ============================================================================
   ENGLISH LANGUAGE CURRICULUM (LEVELS 1 – 9 • GES / NaCCA SYLLABUS)
   ============================================================================ */
export const ENGLISH_LEVELS = [
  {
    level: 1,
    worldName: BASIC1_ENGLISH_META.title,
    topicTitle: '18 Foundation Topics (B1.01–B1.18) + Mastery Project',
    gesStrands: BASIC1_ENGLISH_META.expectedOutcome,
    arcadeType: 'spelling',
    arcadeName: 'Balloon Pop Spelling',
    structuredTopics: BASIC1_ENGLISH_LESSONS,
    masteryProject: BASIC1_MASTERY_PROJECT,
    lessonSlides: BASIC1_ENGLISH_LESSONS[0].slides,
    guidedPractice: [],
    bossBank: [],
  },
  { level: 2, worldName: 'Basic 2 English', topicTitle: 'Coming Soon — Building Level by Level', gesStrands: 'Structured Basic 2 English curriculum coming next.', arcadeType: 'match', arcadeName: 'Concept Match', comingSoon: true, lessonSlides: [], guidedPractice: [], bossBank: [] },
  { level: 3, worldName: 'Basic 3 English', topicTitle: 'Coming Soon — Building Level by Level', gesStrands: 'Structured Basic 3 English curriculum coming next.', arcadeType: 'spelling', arcadeName: 'Balloon Pop Spelling', comingSoon: true, lessonSlides: [], guidedPractice: [], bossBank: [] },
  { level: 4, worldName: 'Basic 4 English', topicTitle: 'Coming Soon — Building Level by Level', gesStrands: 'Structured Basic 4 English curriculum coming next.', arcadeType: 'match', arcadeName: 'Concept Match', comingSoon: true, lessonSlides: [], guidedPractice: [], bossBank: [] },
  { level: 5, worldName: 'Basic 5 English', topicTitle: 'Coming Soon — Building Level by Level', gesStrands: 'Structured Basic 5 English curriculum coming next.', arcadeType: 'spelling', arcadeName: 'Balloon Pop Spelling', comingSoon: true, lessonSlides: [], guidedPractice: [], bossBank: [] },
  { level: 6, worldName: 'Basic 6 English', topicTitle: 'Coming Soon — Building Level by Level', gesStrands: 'Structured Basic 6 English curriculum coming next.', arcadeType: 'match', arcadeName: 'Concept Match', comingSoon: true, lessonSlides: [], guidedPractice: [], bossBank: [] },
  { level: 7, worldName: 'Basic 7 (JHS 1) English', topicTitle: 'Coming Soon — Building Level by Level', gesStrands: 'Structured JHS 1 English curriculum coming next.', arcadeType: 'spelling', arcadeName: 'Balloon Pop Spelling', comingSoon: true, lessonSlides: [], guidedPractice: [], bossBank: [] },
  { level: 8, worldName: 'Basic 8 (JHS 2) English', topicTitle: 'Coming Soon — Building Level by Level', gesStrands: 'Structured JHS 2 English curriculum coming next.', arcadeType: 'match', arcadeName: 'Concept Match', comingSoon: true, lessonSlides: [], guidedPractice: [], bossBank: [] },
  { level: 9, worldName: 'Basic 9 (BECE) English', topicTitle: 'Coming Soon — Building Level by Level', gesStrands: 'Structured BECE English curriculum coming next.', arcadeType: 'spelling', arcadeName: 'Balloon Pop Spelling', comingSoon: true, lessonSlides: [], guidedPractice: [], bossBank: [] },
];

export function getCurriculumLevels() {
  return ENGLISH_LEVELS;
}

export function getLevelConfig(track, level) {
  const list = ENGLISH_LEVELS;
  const lvl = Math.max(1, Math.min(9, Number(level) || 1));
  const item = list.find((x) => x.level === lvl) || list[0];
  const cls = LEVEL_CLASS_MAP[lvl];
  return {
    ...item,
    track: 'english',
    emblem: LEVEL_EMBLEMS.english[lvl] || '⭐',
    classLabel: cls.classLabel,
    displayClass: cls.displayClass,
    band: cls.band,
    biome: cls.biome,
  };
}

export function buildLevelBossQuestions(track, level) {
  const lvl = Math.max(1, Math.min(9, Number(level) || 1));
  const cfg = getLevelConfig('english', lvl);
  const pool = [...(cfg.bossBank || []), ...(cfg.guidedPractice || [])];
  const raw = shuffle(pool).slice(0, 6);
  return raw.map((item) => ({
    ...item,
    q: item.q || item.question,
    question: item.question || item.q,
    hint: item.hint || item.explanation,
  }));
}

export function buildAlternateLessonSet(track, level, setIndex = 1, baseSlidesOverride = null) {
  const lvl = Math.max(1, Math.min(9, Number(level) || 1));
  const idx = Math.max(1, Number(setIndex) || 1);

  const cfg = getLevelConfig('english', lvl);
  const baseSlides =
    Array.isArray(baseSlidesOverride) && baseSlidesOverride.length > 0
      ? baseSlidesOverride
      : cfg.lessonSlides || [];

  return baseSlides.map((slide, i) => {
    let nextCheck = slide.check || null;
    if (nextCheck && Array.isArray(nextCheck.options)) {
      const correctText = nextCheck.options[nextCheck.answer];
      if (correctText !== undefined) {
        const shuffled = shuffle(nextCheck.options);
        nextCheck = {
          ...nextCheck,
          options: shuffled,
          answer: shuffled.indexOf(correctText),
        };
      }
    }
    return {
      ...slide,
      badge: `SET #${idx + 1} • PART ${i + 1} OF ${baseSlides.length}`,
      check: nextCheck,
    };
  });
}
