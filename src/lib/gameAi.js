// AI Study Coach, Adaptive Difficulty Engine & Curriculum Question Generator
// Supports live Groq AI when VITE_GROQ_API_KEY is set, with a rich built-in
// Ghanaian Primary/JHS curriculum engine as instant fallback.

import { VISUAL_KEYS, inferVisualFromText } from '../components/QuestionVisual';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_MODEL = import.meta.env.VITE_GROQ_MODEL || 'openai/gpt-oss-20b';
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qyavwtumduldesrajvzm.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_etvCCbykjKm4I7qRFF8hIw_OJ_fk70d';
const SEEN_QUESTIONS_KEY = 'labour_ai_seen_questions_v1';
const SEEN_WORDS_KEY = 'labour_ai_seen_words_v1';
const SEEN_MATH_KEY = 'labour_ai_seen_math_v1';
const SEEN_PAIRS_KEY = 'labour_ai_seen_pairs_v1';

function getSeenList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function recordSeenItems(key, items, maxKeep = 40) {
  try {
    const existing = getSeenList(key);
    const merged = [...items, ...existing].filter(Boolean);
    const unique = Array.from(new Set(merged)).slice(0, maxKeep);
    localStorage.setItem(key, JSON.stringify(unique));
  } catch {
    // ignore storage errors
  }
}

async function callGroqChat({ messages, temperature = 0.85, jsonMode = false }) {
  const payload = {
    model: GROQ_MODEL,
    temperature,
    messages,
  };
  if (jsonMode) {
    payload.response_format = { type: 'json_object' };
  }

  // 1. Try serverless proxy (/api/groq-ai) first in production so the key stays hidden on server
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
    try {
      const proxyRes = await fetch('/api/groq-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (proxyRes.ok) {
        return await proxyRes.json();
      }
    } catch {
      // Fall through to direct key if proxy isn't deployed
    }
  }

  // 2. Direct Groq API call (used during local dev or when VITE_GROQ_API_KEY is set)
  if (!GROQ_API_KEY) return null;
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  return await res.json();
}

async function callGroqJson(systemPrompt, userPrompt) {
  const data = await callGroqChat({
    temperature: 0.85,
    jsonMode: true,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });
  if (!data) return null;
  const rawText = data?.choices?.[0]?.message?.content || '';
  return JSON.parse(rawText);
}

// Supabase Shared AI Question Bank Cache (reuses verified AI questions across students)
async function fetchCachedQuestionsFromSupabase(topicKey, classRange, count, seenSet) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !topicKey) return null;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/ai_question_bank?topic_key=eq.${encodeURIComponent(topicKey)}&class_range=eq.${encodeURIComponent(classRange)}&select=*&limit=25`,
      {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length < count) return null;

    const unseen = rows
      .filter((r) => !seenSet.has(r.question_text))
      .sort(() => Math.random() - 0.5);

    if (unseen.length < count) return null;

    return unseen.slice(0, count).map((r) => ({
      q: r.question_text,
      options: Array.isArray(r.options) ? r.options : [],
      answer: Number(r.answer) || 0,
      hint: r.hint || '',
      explanation: r.explanation || '',
    }));
  } catch {
    return null;
  }
}

async function saveQuestionsToSupabaseBank(topicKey, classRange, questions) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !topicKey || !Array.isArray(questions)) return;
  try {
    const rows = questions.map((item) => ({
      topic_key: topicKey,
      class_range: classRange,
      question_text: item.q,
      options: item.options,
      answer: Number(item.answer) || 0,
      hint: item.hint || '',
      explanation: item.explanation || '',
    }));
    await fetch(`${SUPABASE_URL}/rest/v1/ai_question_bank?on_conflict=question_text`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates',
      },
      body: JSON.stringify(rows),
    });
  } catch {
    // Table may not be created yet; fail silently
  }
}

export const LEARNER_CLASSES = [
  'Basic 1',
  'Basic 2',
  'Basic 3',
  'Basic 4',
  'Basic 5',
  'Basic 6',
  'JHS 1',
  'JHS 2',
  'JHS 3',
  'SHS 1',
  'SHS 2',
  'SHS 3',
];

export const EARLY_GRADE_CLASSES = ['Basic 1', 'Basic 2', 'Basic 3'];

export function isEarlyGrade(schoolClass) {
  return EARLY_GRADE_CLASSES.includes(String(schoolClass || '').trim());
}

/**
 * Ghana Education Service (GES) / NaCCA Syllabus mapping by class band and subject.
 * Used both in AI prompts and in-game syllabus badges/generators.
 */
export const GHANA_SYLLABUS_MAP = {
  lowerPrimary: {
    bandLabel: 'NaCCA Lower Primary (Basic 1–3)',
    math: 'Number & Numeration (place value up to 1,000), addition & subtraction, basic multiplication (2×–5×), halves & quarters, 2D shapes, telling time, and Ghana Cedis/Pesewas',
    science: 'Living & non-living things, parts of plants & human body, personal hygiene, sources of water, weather, and basic light/sound',
    english: 'Phonics & word families, naming words (nouns), action words (verbs), describing words (adjectives), simple present/past tense, and punctuation',
    ghana: 'Our World Our People (OWOP): family & community, Ghana flag & national symbols, festivals, basic hygiene & road safety',
    ict: 'Parts of a computer (monitor, keyboard, mouse, system unit) and everyday technology tools at home and school',
    bece: 'Lower Primary GES mixed revision across Numeracy, Science, English, OWOP, and Computing basics',
  },
  upperPrimary: {
    bandLabel: 'NaCCA Upper Primary (Basic 4–6)',
    math: 'Multi-digit operations, factors/multiples (LCM & HCF), fractions/decimals/percentages, perimeter & area, angles, ratios, and simple averages',
    science: 'Human body systems (digestive, respiratory, circulatory), ecosystems, states of matter, mixtures, simple electric circuits, forces & solar system',
    english: 'Parts of speech, subject-verb agreement, verb tenses, synonyms & antonyms, idioms, and sentence construction',
    ghana: 'Our World Our People / Social Studies: Ghana’s 16 regions & capitals, major rivers & landmarks, 1957 Independence, civic duties & natural resources',
    ict: 'Input/output/storage devices, file management, word processing, spreadsheets introduction, and internet safety',
    bece: 'Upper Primary GES mixed revision across Mathematics, Science, English, OWOP, and Computing',
  },
  jhs: {
    bandLabel: 'NaCCA Common Core / BECE (JHS 1–3)',
    math: 'Sets & Venn diagrams, integers & number bases, algebraic expressions & linear equations, ratio/proportion/profit & loss/simple interest, angles & Pythagoras, mensuration, statistics & probability',
    science: 'Cells & osmosis, acids/bases/salts, chemical formulas, photosynthesis & respiration, electricity (Ohm’s law) & magnetism, light reflection, soil & crop science',
    english: 'Concord (subject-verb agreement), active & passive voice, clauses, figures of speech, vocabulary/register, and BECE comprehension',
    ghana: 'Social Studies: 1992 Constitution & governance of Ghana, colonial history & independence, ECOWAS/AU/UN, entrepreneurship, and environmental sustainability',
    ict: 'Computing: spreadsheets & formulas, algorithms & flowcharts, binary numbers, computer networks, HTML basics, and cybersecurity',
    bece: 'BECE Core Prep across Mathematics, Integrated Science, English Language, Social Studies, and Computing',
  },
  shs: {
    bandLabel: 'GES / WASSCE (SHS 1–3)',
    math: 'Core & Elective Math: indices & surds, logarithms, quadratic equations, simultaneous equations, functions, sequences & series, trigonometry, circle theorems, probability & statistics',
    science: 'Integrated Science: atomic structure & periodicity, mole concept & stoichiometry, genetics & cell division, kinematics & Newton’s laws, waves & optics, organic chemistry, ecology',
    english: 'WASSCE English: lexis & structure, literary devices, clauses & phrases, concord, idioms, and critical comprehension',
    ghana: 'Social Studies: national identity, democracy & rule of law, globalization, socio-economic development in Ghana, and conflict resolution',
    ict: 'ICT: relational databases, programming logic & pseudocode, networking topologies/IP addressing, and information security',
    bece: 'WASSCE Mixed Prep across Core Mathematics, Integrated Science, English Language, Social Studies, and ICT',
  },
};

export function getSyllabusBandKey(schoolClass) {
  const c = String(schoolClass || 'JHS 1').toUpperCase();
  if (c === 'BASIC 1' || c === 'BASIC 2' || c === 'BASIC 3') return 'lowerPrimary';
  if (c === 'BASIC 4' || c === 'BASIC 5' || c === 'BASIC 6') return 'upperPrimary';
  if (c.startsWith('SHS')) return 'shs';
  return 'jhs';
}

export function getGhanaSyllabusFocus(schoolClass, topicId = 'bece') {
  const bandKey = getSyllabusBandKey(schoolClass);
  const band = GHANA_SYLLABUS_MAP[bandKey] || GHANA_SYLLABUS_MAP.jhs;
  const key = String(topicId || 'bece').toLowerCase();
  return {
    bandKey,
    bandLabel: band.bandLabel,
    strands: band[key] || band.bece,
  };
}

function getSpellingGuidanceForClass(schoolClass) {
  const c = String(schoolClass || '').toUpperCase();
  if (c === 'BASIC 1' || c === 'BASIC 2' || c === 'BASIC 3') {
    return '4 to 6 letters long, Lower Primary GES NaCCA phonics, everyday, and classroom words';
  }
  if (c === 'BASIC 4' || c === 'BASIC 5' || c === 'BASIC 6') {
    return '5 to 8 letters long, Upper Primary GES NaCCA curriculum words from English, Science, and OWOP';
  }
  if (c.startsWith('SHS')) {
    return '7 to 11 letters long, Senior High School / WASSCE academic vocabulary';
  }
  return '6 to 10 letters long, Junior High School / BECE curriculum vocabulary';
}

function getMathGuidanceForClass(schoolClass) {
  const c = String(schoolClass || '').toUpperCase();
  if (c === 'BASIC 1') {
    return 'GES NaCCA Basic 1 math: addition and subtraction within 20, counting in 2s/5s, and simple place value (tens and ones)';
  }
  if (c === 'BASIC 2') {
    return 'GES NaCCA Basic 2 math: addition and subtraction within 50, 2× and 5× multiplication tables, and Ghana cedis/pesewas mental sums';
  }
  if (c === 'BASIC 3') {
    return 'GES NaCCA Basic 3 math: addition/subtraction within 100, multiplication tables (2×–10×), simple division, and halves/quarters';
  }
  if (c === 'BASIC 4') {
    return 'GES NaCCA Basic 4 math: multi-digit addition/subtraction, multiplication up to 12×12, clean division, factors/multiples, and simple fractions';
  }
  if (c === 'BASIC 5' || c === 'BASIC 6') {
    return 'GES NaCCA Upper Primary math: LCM/HCF, decimals & percentages, perimeter/area of rectangles, ratios, and clean division';
  }
  if (c.startsWith('SHS')) {
    return 'GES SHS / WASSCE quick mental math: linear & simple quadratic roots, indices/powers, surds/roots, percentages, ratios, basic trig values (sin/cos/tan), and algebraic evaluation with concise short answers';
  }
  return 'GES JHS / BECE quick mental math: integers, order of operations (BODMAS), squares/roots, percentages, profit/loss, simple linear equations (e.g. "2x + 4 = 12, x"), and fractions';
}

export const AI_TOPICS = [
  { id: 'math', label: 'Mathematics & Fractions' },
  { id: 'science', label: 'Integrated Science' },
  { id: 'english', label: 'English Grammar & Vocabulary' },
  { id: 'ghana', label: 'Ghana History & Regions' },
  { id: 'ict', label: 'Computing & ICT' },
  { id: 'bece', label: 'BECE Mixed Prep' },
];

const BUILTIN_BANK = {
  math: [
    {
      q: 'What is 3/4 + 1/4?',
      options: ['1/2', '1', '4/8', '3/8'],
      answer: 1,
      hint: 'When denominators are the same, add the numerators: 3 + 1 = 4, and 4/4 = 1.',
      explanation: '3/4 + 1/4 = 4/4 = 1 whole.',
    },
    {
      q: 'A classroom has 36 learners. If 1/3 are absent, how many learners are present?',
      options: ['12', '18', '24', '27'],
      answer: 2,
      hint: 'Find 1/3 of 36 first (36 ÷ 3 = 12), then subtract from 36.',
      explanation: '1/3 of 36 is 12 absent learners, leaving 36 − 12 = 24 present.',
    },
    {
      q: 'What is the perimeter of a rectangle with length 12 cm and width 5 cm?',
      options: ['17 cm', '34 cm', '60 cm', '24 cm'],
      answer: 1,
      hint: 'Perimeter = 2 × (length + width).',
      explanation: '2 × (12 + 5) = 2 × 17 = 34 cm.',
    },
    {
      q: 'Solve for x: 2x + 6 = 18',
      options: ['x = 4', 'x = 6', 'x = 8', 'x = 12'],
      answer: 1,
      hint: 'Subtract 6 from both sides, then divide by 2.',
      explanation: '2x = 18 − 6 = 12, so x = 12 ÷ 2 = 6.',
    },
    {
      q: 'Express 0.65 as a percentage.',
      options: ['6.5%', '65%', '0.65%', '650%'],
      answer: 1,
      hint: 'Multiply a decimal by 100 to convert it to a percentage.',
      explanation: '0.65 × 100 = 65%.',
    },
    {
      q: 'What is the Highest Common Factor (HCF) of 18 and 24?',
      options: ['3', '4', '6', '12'],
      answer: 2,
      hint: 'List the factors of 18 and 24 and pick the largest one in both lists.',
      explanation: 'Common factors of 18 and 24 are 1, 2, 3, and 6. The highest is 6.',
    },
  ],
  science: [
    {
      q: 'Which gas do green plants take in during photosynthesis?',
      options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'],
      answer: 2,
      hint: 'Plants absorb the gas that humans breathe out.',
      explanation: 'Plants use carbon dioxide, water, and sunlight to make glucose and release oxygen.',
    },
    {
      q: 'What is the basic unit of life in all living organisms?',
      options: ['Atom', 'Cell', 'Organ', 'Tissue'],
      answer: 1,
      hint: 'Tissues and organs are made up of millions of these tiny units.',
      explanation: 'The cell is the smallest structural and functional unit of life.',
    },
    {
      q: 'Which force pulls objects toward the centre of the Earth?',
      options: ['Friction', 'Magnetism', 'Gravity', 'Upthrust'],
      answer: 2,
      hint: 'It is why a ball thrown up always comes back down.',
      explanation: 'Gravity is the force of attraction between objects with mass, pulling objects toward Earth.',
    },
    {
      q: 'At what temperature does pure water boil at standard atmospheric pressure?',
      options: ['0°C', '50°C', '90°C', '100°C'],
      answer: 3,
      hint: 'Water freezes at 0°C and boils at a round number on the Celsius scale.',
      explanation: 'Pure water boils at 100°C at standard sea-level pressure.',
    },
    {
      q: 'Which organ pumps blood throughout the human body?',
      options: ['Lungs', 'Kidney', 'Heart', 'Liver'],
      answer: 2,
      hint: 'You can feel it beating on the left side of your chest.',
      explanation: 'The heart is a muscular organ that pumps oxygen-rich blood around the body.',
    },
  ],
  english: [
    {
      q: 'Choose the sentence with the correct subject-verb agreement:',
      options: [
        'Neither Kwame nor his friends was late.',
        'Neither Kwame nor his friends were late.',
        'Neither Kwame nor his friends is late.',
        'Neither Kwame nor his friends be late.',
      ],
      answer: 1,
      hint: 'With "neither...nor", the verb agrees with the noun closest to it ("friends").',
      explanation: '"Friends" is plural, so the correct plural verb is "were".',
    },
    {
      q: 'What is the opposite (antonym) of the word "GENEROUS"?',
      options: ['Kind', 'Stingy', 'Polite', 'Honest'],
      answer: 1,
      hint: 'A generous person loves to share; the opposite refuses to share.',
      explanation: '"Stingy" means unwilling to give or share, which is the opposite of generous.',
    },
    {
      q: 'Identify the adjective in: "The diligent student passed her exam."',
      options: ['student', 'passed', 'diligent', 'exam'],
      answer: 2,
      hint: 'An adjective describes a noun.',
      explanation: '"Diligent" describes the noun "student".',
    },
    {
      q: 'Choose the correct past tense of "teach":',
      options: ['Teached', 'Taught', 'Teaching', 'Teaches'],
      answer: 1,
      hint: 'It is an irregular verb that rhymes with "caught".',
      explanation: 'The past tense and past participle of "teach" is "taught".',
    },
    {
      q: 'Which punctuation mark ends an interrogative sentence?',
      options: ['Full stop (.)', 'Comma (,)', 'Question mark (?)', 'Colon (:)'],
      answer: 2,
      hint: 'An interrogative sentence asks a question.',
      explanation: 'Questions always end with a question mark (?).',
    },
  ],
  ghana: [
    {
      q: 'What is the regional capital of the Oti Region?',
      options: ['Kadjebi', 'Dambai', 'Jasikan', 'Nkwanta'],
      answer: 1,
      hint: 'It lies along the Oti River.',
      explanation: 'Dambai is the capital of the Oti Region.',
    },
    {
      q: 'In what year did Ghana gain independence?',
      options: ['1951', '1957', '1960', '1966'],
      answer: 1,
      hint: 'March 6 is celebrated every year to mark this historic day.',
      explanation: 'Ghana attained independence on 6th March 1957 under Dr. Kwame Nkrumah.',
    },
    {
      q: 'How many administrative regions are in Ghana today?',
      options: ['10', '12', '14', '16'],
      answer: 3,
      hint: 'Six new regions were added to the original 10 in 2019.',
      explanation: 'Ghana has 16 administrative regions.',
    },
    {
      q: 'Which river was dammed at Akosombo to create Lake Volta?',
      options: ['Pra River', 'Ankobra River', 'Volta River', 'Tano River'],
      answer: 2,
      hint: 'The lake shares its name with the river.',
      explanation: 'The Akosombo Dam was built across the Volta River.',
    },
    {
      q: 'What does the black star in the centre of Ghana’s flag represent?',
      options: ['Mineral wealth', 'African freedom and unity', 'Forests', 'Peaceful rivers'],
      answer: 1,
      hint: 'It is known as the Lodestar of African Freedom.',
      explanation: 'The Black Star symbolizes African emancipation and unity.',
    },
  ],
  ict: [
    {
      q: 'What does CPU stand for in a computer?',
      options: [
        'Central Processing Unit',
        'Computer Personal Utility',
        'Control Power Unit',
        'Central Program Upload',
      ],
      answer: 0,
      hint: 'It is often called the "brain" of the computer.',
      explanation: 'CPU stands for Central Processing Unit, which executes instructions.',
    },
    {
      q: 'Which of these is an INPUT device?',
      options: ['Monitor', 'Printer', 'Keyboard', 'Speaker'],
      answer: 2,
      hint: 'Think about which device sends data INTO the computer.',
      explanation: 'A keyboard sends typed characters into the computer; monitors, printers, and speakers are output devices.',
    },
    {
      q: 'Which keyboard shortcut is used to COPY selected text?',
      options: ['Ctrl + V', 'Ctrl + C', 'Ctrl + X', 'Ctrl + Z'],
      answer: 1,
      hint: 'Think of the first letter of the word "Copy".',
      explanation: 'Ctrl + C copies, Ctrl + V pastes, Ctrl + X cuts, and Ctrl + Z undoes.',
    },
    {
      q: 'What is the safe way to protect your online account?',
      options: [
        'Share your password with classmates',
        'Use "123456" as your password',
        'Use a strong, private password',
        'Leave your account logged in on public computers',
      ],
      answer: 2,
      hint: 'Good digital citizenship keeps passwords strong and secret.',
      explanation: 'A strong, unique password kept private protects accounts from unauthorized access.',
    },
    {
      q: 'Which software is best suited for calculating student scores in rows and columns?',
      options: ['Paint', 'Spreadsheet', 'Media Player', 'Notepad'],
      answer: 1,
      hint: 'Programs like Excel and Google Sheets belong to this category.',
      explanation: 'Spreadsheets organize numbers in rows and columns and perform automatic formulas.',
    },
  ],
};

// Build BECE mixed pool from all subjects
BUILTIN_BANK.bece = [
  ...BUILTIN_BANK.math.slice(0, 2),
  ...BUILTIN_BANK.science.slice(0, 2),
  ...BUILTIN_BANK.english.slice(0, 2),
  ...BUILTIN_BANK.ghana.slice(0, 2),
  ...BUILTIN_BANK.ict.slice(0, 2),
];

// Dedicated Early-Grade (Basic 1 - Basic 3) fallback bank with majority correlated visuals
const EARLY_GRADE_BANK = {
  math: [
    {
      q: 'Count the apples in the picture. How many apples are there altogether?',
      options: ['5', '6', '7', '8'],
      answer: 2,
      hint: 'Count the first group of 4 apples, then count 3 more.',
      explanation: '4 apples + 3 apples = 7 apples altogether.',
      visual: 'count:apple:4:+:3',
    },
    {
      q: 'Look at the mangoes. 3 mangoes were eaten. How many mangoes are left?',
      options: ['4', '5', '6', '7'],
      answer: 1,
      hint: 'Count only the mangoes that are NOT crossed out.',
      explanation: '8 mangoes minus 3 mangoes leaves 5 mangoes.',
      visual: 'count:mango:8:-:3',
    },
    {
      q: 'Look at the shape in the picture. How many sides does a triangle have?',
      options: ['2', '3', '4', '5'],
      answer: 1,
      hint: 'Count each straight edge of the triangle.',
      explanation: 'A triangle always has 3 straight sides and 3 corners.',
      visual: 'triangle',
    },
    {
      q: 'If you have 6 stars and you share them equally among 3 friends, how many stars does each friend get?',
      options: ['1', '2', '3', '4'],
      answer: 1,
      hint: 'Give one star to each of the 3 friends at a time until all 6 stars are shared.',
      explanation: '6 stars shared equally among 3 friends gives 2 stars to each friend (6 ÷ 3 = 2).',
      visual: 'share:star:6:3:child',
    },
    {
      q: 'Look at the groups of stars. What is 3 × 2?',
      options: ['4', '5', '6', '8'],
      answer: 2,
      hint: 'Count all the stars across the 3 equal groups.',
      explanation: '3 groups of 2 stars make 6 stars in total.',
      visual: 'count:star:3:×:2',
    },
    {
      q: 'Which number comes right after 19?',
      options: ['18', '20', '21', '10'],
      answer: 1,
      hint: 'Count forward: 17, 18, 19, ...',
      explanation: '20 comes right after 19 when counting forward.',
      visual: '',
    },
  ],
  science: [
    {
      q: 'Look at the plant in the picture. Which part grows down into the soil?',
      options: ['Leaves', 'Roots', 'Flower', 'Fruit'],
      answer: 1,
      hint: 'Look at the brown soil at the bottom of the plant.',
      explanation: 'Roots grow into the soil to hold the plant and absorb water.',
      visual: 'plant',
    },
    {
      q: 'Look at the picture. Which animal lives in water and swims with fins?',
      options: ['Fish', 'Bird', 'Cat', 'Dog'],
      answer: 0,
      hint: 'It has fins and breathes in water.',
      explanation: 'A fish lives in water and uses fins to swim.',
      visual: 'fish',
    },
    {
      q: 'Look at the picture. What gives us light and warmth during the day?',
      options: ['The Moon', 'The Sun', 'A Cloud', 'Rain'],
      answer: 1,
      hint: 'It shines brightly in the daytime sky.',
      explanation: 'The Sun gives Earth light and warmth every day.',
      visual: 'sun',
    },
    {
      q: 'Look at the picture. What do we drink every day to stay healthy and hydrated?',
      options: ['Sand', 'Clean water', 'Smoke', 'Stones'],
      answer: 1,
      hint: 'Look at the blue drop in the picture.',
      explanation: 'Clean water keeps our bodies healthy and hydrated.',
      visual: 'water',
    },
    {
      q: 'Which part of your body do you use to hear sounds?',
      options: ['Eyes', 'Nose', 'Ears', 'Hands'],
      answer: 2,
      hint: 'They are on both sides of your head.',
      explanation: 'We use our ears to listen and hear sounds.',
      visual: '',
    },
  ],
  english: [
    {
      q: 'Look at the picture. Which word names this animal?',
      options: ['Dog', 'Cat', 'Bird', 'Fish'],
      answer: 1,
      hint: 'It has whiskers and says "meow".',
      explanation: 'The picture shows a cat.',
      visual: 'cat',
    },
    {
      q: 'Look at the picture. What letter does the word "APPLE" start with?',
      options: ['B', 'A', 'P', 'E'],
      answer: 1,
      hint: 'Say the fruit name slowly: A-p-p-l-e.',
      explanation: 'Apple begins with the letter A.',
      visual: 'apple',
    },
    {
      q: 'Look at the picture. What do we use a book for?',
      options: ['Reading', 'Cooking', 'Driving', 'Swimming'],
      answer: 0,
      hint: 'It has pages filled with words and stories.',
      explanation: 'We read stories and learn new things from books.',
      visual: 'book',
    },
    {
      q: 'Look at the picture. Choose the correct spelling for this place where we live:',
      options: ['Hous', 'House', 'Howse', 'Huse'],
      answer: 1,
      hint: 'It starts with H and ends with -se.',
      explanation: 'House is spelled H-O-U-S-E.',
      visual: 'house',
    },
    {
      q: 'Which word is a polite word to say when someone helps you?',
      options: ['Thank you', 'Go away', 'Quiet', 'Never'],
      answer: 0,
      hint: 'We say it to show gratitude.',
      explanation: 'Saying "Thank you" shows good manners and kindness.',
      visual: '',
    },
  ],
  ghana: [
    {
      q: 'Look at the flag of Ghana. What colour is the star in the middle?',
      options: ['White', 'Blue', 'Black', 'Green'],
      answer: 2,
      hint: 'Look right at the centre of the gold stripe.',
      explanation: 'The Ghana flag has a Black Star in the middle of the gold stripe.',
      visual: 'ghana_flag',
    },
    {
      q: 'Look at the picture. Which traditional instrument is played during festivals in Ghana?',
      options: ['Drum', 'Book', 'Clock', 'Cup'],
      answer: 0,
      hint: 'People beat it with hands or sticks to make rhythm.',
      explanation: 'Drums are important traditional musical instruments in Ghana.',
      visual: 'drum',
    },
    {
      q: 'Look at the picture. Where do children in Ghana go to learn with their teachers?',
      options: ['School', 'River', 'Forest', 'Sea'],
      answer: 0,
      hint: 'It has classrooms, desks, and a chalkboard.',
      explanation: 'Children go to school to learn to read, write, and count.',
      visual: 'school',
    },
    {
      q: 'Look at the picture. Which sweet yellow fruit grows widely in Ghana?',
      options: ['Mango', 'Pencil', 'Clock', 'Car'],
      answer: 0,
      hint: 'It is juicy and orange-yellow when ripe.',
      explanation: 'Mangoes are sweet fruits grown in many parts of Ghana.',
      visual: 'mango',
    },
    {
      q: 'What is the capital city of Ghana?',
      options: ['Kumasi', 'Accra', 'Tamale', 'Takoradi'],
      answer: 1,
      hint: 'It starts with the letter A.',
      explanation: 'Accra is the capital city of Ghana.',
      visual: '',
    },
  ],
  ict: [
    {
      q: 'Look at the picture. What electronic machine is shown here?',
      options: ['Computer', 'Bicycle', 'Spoon', 'Basket'],
      answer: 0,
      hint: 'It has a screen and helps us type and learn.',
      explanation: 'The picture shows a computer.',
      visual: 'computer',
    },
    {
      q: 'Look at the picture. What helps us tell the time during the day?',
      options: ['Clock', 'Mango', 'Tree', 'Ball'],
      answer: 0,
      hint: 'It has hands that point to the hours and minutes.',
      explanation: 'A clock tells us the time.',
      visual: 'clock',
    },
    {
      q: 'Look at the picture. What tool do we use to write in our exercise book?',
      options: ['Pencil', 'Fish', 'Sun', 'Drum'],
      answer: 0,
      hint: 'It is yellow with an eraser on top.',
      explanation: 'We use a pencil to write and draw.',
      visual: 'pencil',
    },
    {
      q: 'Look at the picture. Which object has wheels and carries people on the road?',
      options: ['Car', 'Book', 'Cup', 'Flower'],
      answer: 0,
      hint: 'It drives on streets and highways.',
      explanation: 'A car travels on the road using its wheels.',
      visual: 'car',
    },
    {
      q: 'Should you touch a computer with wet hands?',
      options: ['Yes, always', 'No, keep hands dry', 'Only when raining', 'Yes, with soapy water'],
      answer: 1,
      hint: 'Water and electricity do not mix safely.',
      explanation: 'Always keep your hands dry before touching a computer.',
      visual: '',
    },
  ],
};

EARLY_GRADE_BANK.bece = [
  EARLY_GRADE_BANK.math[0],
  EARLY_GRADE_BANK.science[0],
  EARLY_GRADE_BANK.english[0],
  EARLY_GRADE_BANK.ghana[0],
  EARLY_GRADE_BANK.ict[4],
];

function isValidVisualSpec(raw) {
  const s = String(raw || '').trim();
  if (!s) return false;
  return (
    s.startsWith('share:') ||
    s.startsWith('story:') ||
    s.startsWith('count:') ||
    VISUAL_KEYS.includes(s.toLowerCase())
  );
}

function ensureMajorityVisuals(questions, earlyGrade) {
  if (!earlyGrade || !Array.isArray(questions) || questions.length === 0) return questions;
  const maxVisualCount = Math.max(1, questions.length - 1); // Keep at least 1 text-only ("majority, not all")
  let visualCount = 0;

  return questions.map((item) => {
    const rawVisual = String(item.visual || '').trim();
    const inferredRich = inferVisualFromText(`${item.q || ''}`);

    // If the question itself describes a sharing or multi-entity story, prefer the richer story/share scene over a single generic icon
    const preferredVisual =
      inferredRich && (inferredRich.startsWith('share:') || inferredRich.startsWith('story:'))
        ? inferredRich
        : isValidVisualSpec(rawVisual)
          ? rawVisual
          : inferredRich;

    if (preferredVisual && visualCount < maxVisualCount) {
      visualCount += 1;
      return { ...item, visual: preferredVisual };
    }

    return { ...item, visual: '' };
  });
}

/**
 * Generates a deterministic 5-question Daily Challenge based on today's date
 * so every learner gets the same daily challenge and has a reason to return each day.
 */
export function getDailyChallengeQuestions() {
  const all = [
    ...BUILTIN_BANK.math,
    ...BUILTIN_BANK.science,
    ...BUILTIN_BANK.english,
    ...BUILTIN_BANK.ghana,
    ...BUILTIN_BANK.ict,
  ];
  const today = new Date().toISOString().slice(0, 10);
  let seed = 0;
  for (let i = 0; i < today.length; i++) {
    seed = (seed * 31 + today.charCodeAt(i)) % 9973;
  }

  const picked = [];
  const used = new Set();
  for (let i = 0; i < 5; i++) {
    let idx = (seed + i * 7) % all.length;
    while (used.has(idx)) {
      idx = (idx + 1) % all.length;
    }
    used.add(idx);
    picked.push(all[idx]);
  }
  return { dateKey: today, questions: picked };
}

/**
 * Gets a fresh 5-question Daily Challenge via Groq AI tailored to the learner's class
 * (always refreshes with unseen Ghana GES syllabus questions).
 */
export async function getAiDailyChallenge(_forceNew = true, schoolClass = 'JHS 1') {
  const today = new Date().toISOString().slice(0, 10);
  const level = LEARNER_CLASSES.includes(schoolClass) ? schoolClass : 'JHS 1';
  const syllabus = getGhanaSyllabusFocus(level, 'bece');
  const early = isEarlyGrade(level);
  const recentQs = getSeenList(SEEN_QUESTIONS_KEY).slice(0, 18);
  const avoidClause =
    recentQs.length > 0 ? `\nDo NOT repeat or closely rephrase these recent questions: ${recentQs.join(' | ')}` : '';
  const varietyNonce = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

  try {
    const parsed = await callGroqJson(
      'You are a creative Ghanaian school teacher following the official Ghana Education Service (GES) / NaCCA syllabus. Always return valid JSON only.',
      `Generate a brand-new Daily Boss Challenge of exactly 5 mixed questions (1 Mathematics, 1 Integrated Science, 1 English Language, 1 Ghana Social Studies/OWOP, 1 Computing/ICT) strictly tailored for ${level} (${syllabus.bandLabel}). Focus strands: ${syllabus.strands}. Variety seed: ${varietyNonce}.${avoidClause}
Return ONLY a JSON object:
{"questions":[{"q":"question text","options":["A","B","C","D"],"answer":0,"hint":"short helpful hint","explanation":"clear 1-sentence explanation"}]}`
    );

    const list = Array.isArray(parsed?.questions) ? parsed.questions : null;
    if (list && list.length >= 3 && list[0].q && Array.isArray(list[0].options)) {
      const fresh = ensureMajorityVisuals(list.slice(0, 5), early);
      const result = { dateKey: today, source: 'groq', questions: fresh };
      recordSeenItems(SEEN_QUESTIONS_KEY, fresh.map((x) => x.q));
      return result;
    }
  } catch {
    // Fall back to deterministic local daily questions if offline
  }

  return { ...getDailyChallengeQuestions(), source: 'adaptive' };
}

/**
 * Generates 8 fresh Ghanaian curriculum spelling words with short clues via Groq AI,
 * tailored to the learner's selected class and avoiding recently played words.
 * For Basic 1 - Basic 3, majority of words include a correlated visual illustration key.
 */
export async function generateAiSpellingWords(level = 'Basic 4') {
  const recentWords = getSeenList(SEEN_WORDS_KEY).slice(0, 20);
  const avoidClause = recentWords.length > 0 ? ` Do NOT use any of these words: ${recentWords.join(', ')}.` : '';
  const guidance = getSpellingGuidanceForClass(level);
  const early = isEarlyGrade(level);
  const visualPromptPart = early
    ? `\nFor 5 or 6 out of the 8 words (majority, NOT all), pick words that directly match one of these picture keys [${VISUAL_KEYS.join(', ')}] and include "visual":"<matching_key>". For the remaining 2 or 3 words, set "visual":"".`
    : '';

  try {
    const parsed = await callGroqJson(
      'You are a Ghanaian school English & Science teacher (GES curriculum). Always return valid JSON only.',
      `Generate 8 fresh single English words (all uppercase A-Z only, no spaces or hyphens) that are ${guidance}, suitable for ${level} learners in Ghana, each with a short clear 1-sentence clue. Seed: ${Date.now()}.${avoidClause}${visualPromptPart}
Return ONLY a JSON object:
{"words":[{"word":"APPLE","clue":"A sweet red fruit that grows on trees.","visual":"apple"}]}`
    );

    const list = Array.isArray(parsed?.words) ? parsed.words : null;
    if (list && list.length >= 4) {
      let visualUsed = 0;
      const maxVisuals = Math.max(1, Math.floor(list.slice(0, 8).length * 0.75));
      const cleaned = list
        .map((item) => {
          const word = String(item.word || '').toUpperCase().replace(/[^A-Z]/g, '');
          const clue = String(item.clue || '').trim();
          let visual = '';
          if (early && visualUsed < maxVisuals) {
            const rawVis = String(item.visual || '').toLowerCase().trim();
            if (VISUAL_KEYS.includes(rawVis)) {
              visual = rawVis;
              visualUsed += 1;
            } else {
              const inferred = inferVisualFromText(`${word} ${clue}`);
              if (inferred && !inferred.startsWith('count:')) {
                visual = inferred;
                visualUsed += 1;
              }
            }
          }
          return { word, clue, visual };
        })
        .filter((item) => item.word.length >= 3 && item.word.length <= 12 && item.clue.length > 3)
        .slice(0, 8);

      if (cleaned.length >= 4) {
        recordSeenItems(SEEN_WORDS_KEY, cleaned.map((w) => w.word));
        return { source: 'groq', words: cleaned };
      }
    }
  } catch {
    // fallback handled by caller
  }

  return null;
}

/**
 * Generates quick-tap math questions tailored to the learner's selected class via Groq AI.
 * Each item has: { prompt: string, answer: string, choices: string[] (length 4), visual?: string }.
 */
export async function generateAiMathQuestions(schoolClass = 'Basic 4', count = 12) {
  const guidance = getMathGuidanceForClass(schoolClass);
  const early = isEarlyGrade(schoolClass);
  const recentMath = getSeenList(SEEN_MATH_KEY).slice(0, 20);
  const avoidClause = recentMath.length > 0 ? `\nDo NOT repeat these recent prompts: ${recentMath.join(' | ')}` : '';
  const visualPromptPart = early
    ? `\nFor about 8 or 9 of the ${count} questions (majority, NOT all), keep numbers small enough to count visually (for + use two numbers <= 10; for - use first number <= 12; for × use first <= 5 and second <= 6) and include "visual":"count:<item>:<a>:<op>:<b>" where <item> is one of apple, mango, star, ball, pencil, fish, flower (matching the exact numbers and operator in prompt). For the remaining 3 or 4 questions, set "visual":"".`
    : '';

  try {
    const parsed = await callGroqJson(
      'You are a Ghanaian school Mathematics teacher (GES curriculum). Always return valid JSON only and double-check every math calculation so the answer is 100% mathematically accurate.',
      `Create ${count} brand-new quick-tap math questions for ${schoolClass} learners in Ghana, covering ${guidance}. Seed: ${Date.now()}-${Math.floor(Math.random() * 100000)}.${avoidClause}${visualPromptPart}
Each question must have a short, clean prompt (without "= ?" at the end unless it is an equation like "2x = 10, x"), the exact correct answer as a short string (e.g. "24", "3/4", "7"), and an array of 4 distinct choice strings that includes the exact correct answer.
Return ONLY a JSON object:
{"questions":[{"prompt":"4 + 3","answer":"7","choices":["6","7","8","5"],"visual":"count:apple:4:+:3"}]}`
    );

    const list = Array.isArray(parsed?.questions) ? parsed.questions : null;
    if (list && list.length >= 4) {
      let visualCount = 0;
      const maxVisuals = Math.max(1, Math.floor(list.length * 0.75));
      const cleaned = list
        .map((item) => {
          const prompt = String(item.prompt || '').replace(/=\s*\?$/, '').trim();
          const answer = String(item.answer ?? '').trim();
          const rawChoices = Array.isArray(item.choices)
            ? Array.from(new Set(item.choices.map((c) => String(c).trim()).filter(Boolean)))
            : [];
          if (!prompt || !answer || !rawChoices.includes(answer) || rawChoices.length !== 4) {
            return null;
          }
          let visual = '';
          if (early && visualCount < maxVisuals) {
            const rawVis = String(item.visual || '').trim();
            if (isValidVisualSpec(rawVis)) {
              visual = rawVis;
              visualCount += 1;
            } else {
              const inferred = inferVisualFromText(prompt);
              if (inferred) {
                visual = inferred;
                visualCount += 1;
              }
            }
          }
          return {
            prompt,
            answer,
            choices: rawChoices.sort(() => Math.random() - 0.5),
            visual,
          };
        })
        .filter(Boolean);

      if (cleaned.length >= 4) {
        recordSeenItems(SEEN_MATH_KEY, cleaned.map((x) => x.prompt));
        return { source: 'groq', questions: cleaned };
      }
    }
  } catch {
    // fallback handled by caller
  }

  return null;
}

/**
 * Generates 6 fresh Ghana GES/NaCCA syllabus concept pairs via Groq AI for Concept Match Arena.
 */
export async function generateAiConceptPairs(schoolClass = 'JHS 1', subjectId = 'science') {
  const level = LEARNER_CLASSES.includes(schoolClass) ? schoolClass : 'JHS 1';
  const syllabus = getGhanaSyllabusFocus(level, subjectId);
  const recentPairs = getSeenList(SEEN_PAIRS_KEY).slice(0, 24);
  const avoidClause = recentPairs.length > 0 ? `\nDo NOT repeat these recent terms: ${recentPairs.join(', ')}` : '';

  try {
    const parsed = await callGroqJson(
      'You are a Ghanaian school teacher following the official Ghana GES / NaCCA syllabus. Always return valid JSON only.',
      `Create 6 fresh, distinct concept-match pairs for ${level} (${syllabus.bandLabel}) in subject "${subjectId}". Align to strands: ${syllabus.strands}. Keep each side very short (1 to 4 words max) so it fits neatly on a memory card! Seed: ${Date.now()}-${Math.floor(Math.random() * 100000)}.${avoidClause}
Return ONLY a JSON object:
{"pairs":[["Photosynthesis","Plants make food"],["Heart","Pumps blood"]]}`
    );

    const list = Array.isArray(parsed?.pairs) ? parsed.pairs : null;
    if (list && list.length >= 6) {
      const cleaned = list
        .map((p) => {
          if (!Array.isArray(p) || p.length < 2) return null;
          const left = String(p[0] || '').trim().slice(0, 30);
          const right = String(p[1] || '').trim().slice(0, 32);
          if (!left || !right || left.toLowerCase() === right.toLowerCase()) return null;
          return [left, right];
        })
        .filter(Boolean)
        .slice(0, 6);

      if (cleaned.length === 6) {
        recordSeenItems(SEEN_PAIRS_KEY, cleaned.map((p) => p[0]));
        return { source: 'groq', pairs: cleaned };
      }
    }
  } catch {
    // caller falls back to local syllabus pair bank
  }

  return null;
}

/**
 * Generates 12 fresh 3-lane Ghana GES/NaCCA syllabus gates via Groq AI for Bridge Dash Runner.
 */
export async function generateAiRunnerGates(schoolClass = 'JHS 1', count = 12) {
  const level = LEARNER_CLASSES.includes(schoolClass) ? schoolClass : 'JHS 1';
  const syllabus = getGhanaSyllabusFocus(level, 'bece');
  const recentQs = getSeenList(SEEN_QUESTIONS_KEY).slice(0, 20);
  const avoidClause = recentQs.length > 0 ? `\nDo NOT repeat these recent prompts: ${recentQs.join(' | ')}` : '';

  try {
    const parsed = await callGroqJson(
      'You are a Ghanaian school teacher following the official Ghana GES / NaCCA syllabus. Always return valid JSON only and ensure every answer is 100% accurate.',
      `Create ${count} super-short, fast-reflex quiz gates for ${level} (${syllabus.bandLabel}) mixing Math, Science, English, Ghana/Social Studies, and Computing. Strands: ${syllabus.strands}.
Each gate must have:
- "q": short question (max 42 characters)
- "a": exact correct answer (1 to 3 words max)
- "d": array of exactly 2 distinct wrong answers (1 to 3 words max)
- "tag": subject name (e.g. "Math", "Science", "Ghana", "English", "ICT")
Seed: ${Date.now()}-${Math.floor(Math.random() * 100000)}.${avoidClause}
Return ONLY a JSON object:
{"gates":[{"q":"Capital of Oti Region?","a":"Dambai","d":["Ho","Tamale"],"tag":"Ghana"}]}`
    );

    const list = Array.isArray(parsed?.gates) ? parsed.gates : null;
    if (list && list.length >= 4) {
      const cleaned = list
        .map((g) => {
          const q = String(g.q || '').trim();
          const a = String(g.a || '').trim();
          const d = Array.isArray(g.d)
            ? g.d.map((x) => String(x || '').trim()).filter((x) => x && x.toLowerCase() !== a.toLowerCase())
            : [];
          const tag = String(g.tag || 'GES').trim().slice(0, 12);
          if (!q || !a || d.length < 2) return null;
          return { q, a, d: d.slice(0, 2), tag };
        })
        .filter(Boolean);

      if (cleaned.length >= 4) {
        recordSeenItems(SEEN_QUESTIONS_KEY, cleaned.map((x) => x.q));
        return { source: 'groq', gates: cleaned };
      }
    }
  } catch {
    // caller falls back to local syllabus runner bank
  }

  return null;
}

/**
 * Generates a custom AI quiz for any topic, subject, and class range.
 * Calls Groq AI if VITE_GROQ_API_KEY is configured, avoiding recently seen
 * questions so every round delivers fresh content.
 */
export async function generateAiTopicQuiz(topicInput, level = 'JHS', subject = '', count = 5) {
  const cleanTopic = (topicInput || '').trim();
  const cleanSubject = (subject || '').trim();
  const questionCount = Math.min(10, Math.max(3, Number(count) || 5));
  const lookupText = `${cleanTopic} ${cleanSubject}`.toLowerCase();

  const matchedKey = Object.keys(BUILTIN_BANK).find(
    (k) =>
      k === cleanTopic.toLowerCase() ||
      lookupText.includes(k) ||
      AI_TOPICS.find((t) => t.id === k && t.label.toLowerCase().includes(cleanTopic.toLowerCase()))
  );

  const topicName = AI_TOPICS.find((t) => t.id === matchedKey)?.label || cleanTopic;
  const cacheKey = `${(cleanSubject || matchedKey || cleanTopic || 'general').toLowerCase().trim()}`;
  const seenList = getSeenList(SEEN_QUESTIONS_KEY);
  const seenSet = new Set(seenList);
  const early = isEarlyGrade(level);

  // 1. Always generate fresh unseen questions via Groq AI first (and save to Supabase bank)
  if (cleanTopic || cleanSubject) {
    try {
      const subjectPart = cleanSubject ? ` in ${cleanSubject}` : '';
      const topicPart = topicName ? ` on the topic "${topicName}"` : '';
      const recentQs = seenList.slice(0, 18);
      const avoidClause =
        recentQs.length > 0 ? `\nDo NOT repeat these recent questions: ${recentQs.join(' | ')}` : '';
      const visualClause = early
        ? `\nBecause this is for young learners (${level}), for ${Math.max(1, questionCount - 1)} out of ${questionCount} questions (majority, NOT all), make the "visual" field directly depict the exact scene described in the question:
- For sharing/division word problems (e.g. "If you have 6 stars and share them equally among 3 friends"), use "share:<item>:<total>:<recipients>:<child|basket>" (example: "share:star:6:3:child" shows 6 stars shared among 3 human friends).
- For two-group story problems (e.g. "There are 4 cats and 3 dogs"), use "story:<item1>:<n1>|<item2>:<n2>" (example: "story:cat:4|dog:3").
- For addition, subtraction, or equal groups, use "count:<item>:<a>:<+|-|×>:<b>" (items: apple, mango, banana, orange, star, ball, pencil, book, fish, bird, cat, dog, flower, cup; a,b <= 10 for +; a <= 12 for -; a <= 5 and b <= 6 for ×).
- For single concept/object questions, use one of [${VISUAL_KEYS.join(', ')}].
For 1 question, set "visual":"" so not every question has an image.`
        : '';

      const syllabus = getGhanaSyllabusFocus(level, matchedKey || 'bece');
      const parsed = await callGroqJson(
        'You are a creative Ghanaian school teacher following the official Ghana Education Service (GES) / NaCCA syllabus. Tailor every question, vocabulary level, and syllabus strand strictly to the exact student class specified. Always respond with valid JSON only.',
        `Create a fresh ${level} (${syllabus.bandLabel}) practice quiz${subjectPart}${topicPart}. Align strictly to the Ghana GES/NaCCA syllabus strands for ${level}: ${syllabus.strands}. Variety seed: ${Date.now()}-${Math.floor(Math.random() * 100000)}.${avoidClause}${visualClause}
Return ONLY a JSON object with a "questions" array of exactly ${questionCount} objects matching this schema:
{"questions":[{"q":"question text","options":["A","B","C","D"],"answer":0,"hint":"short helpful hint","explanation":"clear 1-sentence explanation"${early ? ',"visual":"apple"' : ''}}]}`
      );

      const list = Array.isArray(parsed) ? parsed : parsed?.questions;
      if (Array.isArray(list) && list.length >= 3 && list[0].q && Array.isArray(list[0].options)) {
        const sliced = ensureMajorityVisuals(list.slice(0, questionCount), early);
        recordSeenItems(SEEN_QUESTIONS_KEY, sliced.map((x) => x.q));
        if (!early) {
          saveQuestionsToSupabaseBank(cacheKey, level, sliced);
        }
        return {
          source: 'groq',
          topicLabel: topicName || cleanSubject,
          questions: sliced,
        };
      }
    } catch {
      // Gracefully fall back to Supabase bank or built-in curriculum bank
    }
  }

  // 2. Fallback to Supabase Shared AI Question Bank if live AI call failed
  if (!early) {
    const cached = await fetchCachedQuestionsFromSupabase(cacheKey, level, questionCount, seenSet);
    if (cached && cached.length >= questionCount) {
      recordSeenItems(SEEN_QUESTIONS_KEY, cached.map((x) => x.q));
      return {
        source: 'cache',
        topicLabel: topicName || cleanSubject,
        questions: cached,
      };
    }
  }

  // Built-in adaptive curriculum bank fallback
  const bank = early ? EARLY_GRADE_BANK : BUILTIN_BANK;
  const pool = matchedKey && bank[matchedKey] ? bank[matchedKey] : bank.bece;
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, questionCount);
  const label =
    AI_TOPICS.find((t) => t.id === matchedKey)?.label ||
    (cleanTopic ? `${cleanTopic}` : cleanSubject || 'BECE Mixed Prep');

  return {
    source: 'adaptive',
    topicLabel: label,
    questions: ensureMajorityVisuals(shuffled, early),
  };
}

/**
 * Generates personalized AI coach feedback after any round to motivate the learner
 * and recommend their next study step.
 */
export function getAiCoachSummary({ correct, total, topicLabel, streak, groupName, learnerName = '' }) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const firstName = String(learnerName || '').trim().split(/\s+/)[0];
  const who = firstName && firstName.toLowerCase() !== 'student' ? `, ${firstName}` : '';

  if (pct === 100) {
    return {
      headline: `Outstanding mastery${who}!`,
      message: `You scored ${correct}/${total} (100%) in ${topicLabel}${who}. Your accuracy boosted ${groupName} on the leaderboard! Try stepping up to a harder topic for bonus XP.`,
      nextAction: 'Try a harder topic to earn bonus XP',
    };
  }
  if (pct >= 70) {
    return {
      headline: `Strong progress${who}!`,
      message: `You got ${correct}/${total} (${pct}%) in ${topicLabel}${who}. Review the explanations on the questions you missed—you are one round away from mastering this topic.`,
      nextAction: 'Play one more round to hit 100%',
    };
  }
  if (pct >= 40) {
    return {
      headline: `Good effort${who}—keep building!`,
      message: `You scored ${correct}/${total} (${pct}%) in ${topicLabel}${who}. Use the MR. RAY Hint button before answering tricky questions so the concepts stick.`,
      nextAction: 'Retry this topic using MR. RAY Hints',
    };
  }
  return {
    headline: `Keep going${who}!`,
    message: `You scored ${correct}/${total} in ${topicLabel}${who}. Read each explanation carefully and try again—your streak (${streak} day${streak === 1 ? '' : 's'}) and points still help ${groupName}!`,
    nextAction: 'Review hints and retry for +XP',
  };
}

/**
 * Answers a learner's follow-up question when they get an answer wrong,
 * using Groq AI as a warm, patient Ghanaian teacher.
 */
export async function askAiTutorFollowUp({
  question,
  chosenAnswer,
  correctAnswer,
  baseExplanation,
  followUpPrompt,
  studentClass = '',
}) {
  const userAsk = (followUpPrompt || 'Explain this more simply step by step.').trim();
  const classContext = studentClass ? `in ${studentClass}` : 'in Primary or JHS';

  try {
    const data = await callGroqChat({
      temperature: 0.6,
      jsonMode: false,
      messages: [
        {
          role: 'system',
          content:
            `You are a kind, patient Ghanaian school teacher helping a student ${classContext} understand a question they missed. Explain clearly in 2 to 4 short, simple sentences suited for their class level. Avoid markdown symbols like ** or #.`,
        },
        {
          role: 'user',
          content: `Question: ${question}\nStudent chose: ${chosenAnswer}\nCorrect answer: ${correctAnswer}\nShort explanation: ${baseExplanation}\n\nStudent asks: ${userAsk}`,
        },
      ],
    });

    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (reply) return reply;
  } catch {
    // fall through to offline helper
  }

  return `The correct answer is "${correctAnswer}" rather than "${chosenAnswer}". ${baseExplanation}`;
}

/* ============================================================================
   LEVEL 1–9 JOURNEY AI TUTOR & DYNAMIC GES QUESTION GENERATORS
   ============================================================================ */

/**
 * Live "Ask Coach Ray" AI teacher inside any Level 1–9 teaching card.
 * Speaks in warm, simple Ghanaian teacher English (plain text, ideal for read-aloud).
 */
export async function askCoachRayLesson({
  track = 'english',
  level = 1,
  classLabel = 'Basic 1',
  cardTitle = '',
  cardBody = '',
  studentName = 'Champion',
  prompt = 'Give me another simple Ghanaian example.',
}) {
  const firstName = String(studentName || 'Champion').trim().split(/\s+/)[0] || 'Champion';
  const subjectName = track === 'english' ? 'English Language' : 'Mathematics';
  const cleanPrompt = String(prompt || '').trim() || 'Explain this more simply with another Ghanaian example.';

  try {
    const data = await callGroqChat({
      temperature: 0.65,
      jsonMode: false,
      messages: [
        {
          role: 'system',
          content:
            `You are Ayanuvi Godsway, a warm, encouraging Ghanaian male school teacher teaching ${subjectName} to ${firstName} in ${classLabel} (Level ${level} of the Ghana GES/NaCCA syllabus). Reply in 2 to 3 short, friendly, spoken-style sentences using everyday Ghanaian examples (like Kofi, Ama, mangoes, Accra, cedis, school). Do NOT use markdown symbols like **, *, #, or bullet points so your reply sounds natural when read aloud.`,
        },
        {
          role: 'user',
          content: `Current lesson card: "${cardTitle}"\nLesson summary: "${cardBody}"\n\n${firstName} asks: "${cleanPrompt}"`,
        },
      ],
    });

    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (reply) {
      return { ok: true, ai: true, reply: reply.replace(/[*#_`]+/g, '') };
    }
  } catch {
    // fall through to offline Coach Ray response
  }

  return {
    ok: true,
    ai: false,
    reply: `Great question, ${firstName}! Remember: ${cardBody} Try spotting examples of "${cardTitle}" right around your home or classroom today.`,
  };
}

/**
 * Ensures every lesson flashcard icon accurately matches its label.
 * Never shows US dollar symbols ($ / 💵 / 💰 / 💲) for Ghana Cedis or mismatched items!
 */
const ACCURATE_VISUAL_MAP = [
  [/\b(cedi|cedis|pesewa|pesewas|gh₵|money|change|price|profit|cost)\b/i, 'GH₵'],
  [/\b(mango|mangoes)\b/i, '🥭'],
  [/\b(banana|bananas|plantain)\b/i, '🍌'],
  [/\b(pineapple|pineapples)\b/i, '🍍'],
  [/\b(orange|oranges)\b/i, '🍊'],
  [/\b(apple|apples)\b/i, '🍎'],
  [/\b(coconut|coconuts)\b/i, '🥥'],
  [/\b(rice|jollof|waakye)\b/i, '🍚'],
  [/\b(bread)\b/i, '🍞'],
  [/\b(water)\b/i, '💧'],
  [/\b(goat|goats)\b/i, '🐐'],
  [/\b(dog|dogs)\b/i, '🐕'],
  [/\b(cat|cats)\b/i, '🐈'],
  [/\b(fish|fishes)\b/i, '🐟'],
  [/\b(chicken|hen|hens)\b/i, '🐓'],
  [/\b(cow|cows)\b/i, '🐄'],
  [/\b(bird|birds)\b/i, '🐦'],
  [/\b(lion|lions)\b/i, '🦁'],
  [/\b(elephant|elephants)\b/i, '🐘'],
  [/\b(book|books|textbook)\b/i, '📘'],
  [/\b(pencil|pencils)\b/i, '✏️'],
  [/\b(pen|pens)\b/i, '🖊️'],
  [/\b(bag|bags|backpack)\b/i, '🎒'],
  [/\b(ball|balls|football)\b/i, '⚽'],
  [/\b(cup|cups)\b/i, '🥤'],
  [/\b(chair|chairs)\b/i, '🪑'],
  [/\b(clock|time|hour)\b/i, '🕒'],
  [/\b(ruler|length)\b/i, '📏'],
  [/\b(school|classroom)\b/i, '🏫'],
  [/\b(hospital|clinic)\b/i, '🏥'],
  [/\b(market|shop|stall|store)\b/i, '🏪'],
  [/\b(house|home)\b/i, '🏠'],
  [/\b(church)\b/i, '⛪'],
  [/\b(mosque)\b/i, '🕌'],
  [/\b(bus|trotro)\b/i, '🚌'],
  [/\b(car|taxi)\b/i, '🚗'],
  [/\b(boat|ship|harbour)\b/i, '⛵'],
  [/\b(ghana)\b/i, '🇬🇭'],
  [/\b(accra|kumasi|tamale|takoradi|cape coast|city|town)\b/i, '🏙️'],
  [/\b(river|lake|sea|volta)\b/i, '🌊'],
  [/\b(farm|garden|tree|forest)\b/i, '🌳'],
  [/\b(teacher|headteacher)\b/i, '👩🏾‍🏫'],
  [/\b(doctor|nurse)\b/i, '👩🏾‍⚕️'],
  [/\b(farmer)\b/i, '👨🏾‍🌾'],
  [/\b(police|officer)\b/i, '👮🏾'],
  [/\b(mother|mum|mama|auntie|woman)\b/i, '👩🏾'],
  [/\b(father|dad|papa|uncle|man)\b/i, '👨🏾'],
  [/\b(boy|kofi|kwame|yaw|kojo|kwesi)\b/i, '👦🏾'],
  [/\b(girl|ama|esi|abena|akosua|efua|yaa)\b/i, '👧🏾'],
  [/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|march|january|december)\b/i, '📅'],
  [/\b(triangle)\b/i, '🔺'],
  [/\b(circle)\b/i, '⚪'],
  [/\b(square)\b/i, '🟦'],
];

const BANNED_CURRENCY_EMOJIS = /[💵💲💰💸💴💶💷]/;

function resolveAccurateVisual(label, rawEmoji) {
  const cleanLabel = String(label || '').trim();
  for (const [pattern, visual] of ACCURATE_VISUAL_MAP) {
    if (pattern.test(cleanLabel)) {
      return visual;
    }
  }
  const candidate = String(rawEmoji || '').trim();
  if (!candidate || BANNED_CURRENCY_EMOJIS.test(candidate)) {
    return '📘';
  }
  return candidate;
}

/**
 * Generates a brand-new set of 4 visual flashcards, a fresh worked example,
 * and conversational Ayanuvi Godsway teachLines for the current teaching card!
 */
export async function generateAiCardVariation({
  track = 'english',
  level = 1,
  classLabel = 'Basic 1',
  cardTitle = '',
  cardBody = '',
  previousLabels = [],
  studentName = 'Champion',
}) {
  const firstName = String(studentName || 'Champion').trim() || 'Champion';
  const subjectName = track === 'english' ? 'English Language' : 'Mathematics';
  const avoid = previousLabels.length > 0 ? previousLabels.join(', ') : 'none';
  const nonce = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  try {
    const parsed = await callGroqJson(
      `You are Ayanuvi Godsway, a warm Ghanaian ${subjectName} teacher for ${classLabel} (GES/NaCCA syllabus). Return ONLY valid JSON with no markdown.`,
      `Create a brand-new set of 4 visual example flashcards and a fresh worked example for this lesson card:
Card Title: "${cardTitle}"
Concept: "${cardBody}"
Student Name: ${firstName}
Do NOT reuse any of these previous examples: ${avoid}
Variety seed: ${nonce}

Use authentic Ghanaian everyday examples (people, places, fruits, school items, animals, Ghana Cedis).
CRITICAL VISUAL ACCURACY RULE:
- Every "emoji" MUST strictly and literally match its "label" (never pick a random or wrong picture!).
- NEVER use US dollar emojis (💵, 💰, 💲, 💸) for Ghana Cedis or money — use "GH₵" as the emoji string for any Cedi/money example!
- Pick concrete labels that have an exact, unmistakable emoji (e.g. Nurse 👩🏾‍⚕️, Hospital 🏥, Mango 🥭, Pineapple 🍍, Goat 🐐, Bus 🚌, School 🏫, Ghana 🇬🇭, Pencil ✏️, Football ⚽).
Each visualItem must have:
- "emoji": 1 fitting emoji
- "label": short 1-3 word example
- "tag": short 1-2 word category label
- "teachLine": 1 warm, conversational sentence Ayanuvi Godsway speaks to explain why this item fits the rule.

Return ONLY JSON:
{
  "visualItems": [
    {"emoji":"👩🏾‍⚕️","label":"Nurse","tag":"Person","teachLine":"Look at Nurse! A nurse is a person who cares for us, so Nurse is a noun."}
  ],
  "example": "A fresh Ghanaian example sentence showing the rule clearly.",
  "teachOutro": "1 warm spoken sentence explaining the example and inviting ${firstName} to try Quick Practice.",
  "tip": "1 short memorable tip."
}`
    );

    if (
      parsed &&
      Array.isArray(parsed.visualItems) &&
      parsed.visualItems.length >= 2 &&
      typeof parsed.example === 'string'
    ) {
      const cleanItems = parsed.visualItems.slice(0, 4).map((it) => {
        const cleanLabel = String(it.label || 'Example').trim();
        return {
          emoji: resolveAccurateVisual(cleanLabel, it.emoji),
          label: cleanLabel,
          tag: String(it.tag || 'Example').trim(),
          teachLine: String(it.teachLine || `Look at ${cleanLabel}. That is ${it.tag}.`)
            .replace(/[*#_`]+/g, '')
            .trim(),
        };
      });
      return {
        ok: true,
        ai: true,
        variation: {
          visualItems: cleanItems,
          example: String(parsed.example).replace(/[*#_`]+/g, '').trim(),
          teachOutro: String(parsed.teachOutro || parsed.example).replace(/[*#_`]+/g, '').trim(),
          tip: String(parsed.tip || '').replace(/[*#_`]+/g, '').trim(),
        },
      };
    }
  } catch {
    // fall through to offline variation
  }

  return { ok: false, ai: false, variation: null };
}

/**
 * Safely converts an AI question with { question, correctAnswer, wrongOptions, explanation }
 * into a verified 4-option multiple-choice item where the answer index is computed in code (never guessed by AI!).
 */
function buildVerifiedAiChoice(item) {
  if (!item) return null;
  const qText = String(item.q || item.question || '').trim();
  const correct = String(item.correctAnswer || '').trim();
  const rawWrongs = Array.isArray(item.wrongOptions) ? item.wrongOptions : [];
  if (!qText || !correct || rawWrongs.length < 3) return null;

  const seen = new Set([correct]);
  const wrongs = [];
  for (const w of rawWrongs) {
    const clean = String(w || '').trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      wrongs.push(clean);
    }
    if (wrongs.length === 3) break;
  }
  if (wrongs.length < 3) return null;

  const options = [correct, ...wrongs];
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  const answer = options.indexOf(correct);
  if (answer < 0) return null;

  const exp = String(item.explanation || `The correct answer is "${correct}".`)
    .replace(/[*#_`]+/g, '')
    .trim();

  return {
    q: qText,
    question: qText,
    options,
    answer,
    explanation: exp,
    hint: exp,
    aiGenerated: true,
  };
}

/**
 * Generates 1 brand-new Quick Check question strictly on the current teaching card.
 */
export async function generateAiCardPractice({
  track = 'english',
  level = 1,
  classLabel = 'Basic 1',
  cardTitle = '',
  cardBody = '',
  previousQuestion = '',
}) {
  const subjectName = track === 'english' ? 'English Language' : 'Mathematics';
  const nonce = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  try {
    const parsed = await callGroqJson(
      `You are a strict Ghanaian GES/NaCCA ${subjectName} teacher for ${classLabel}. Double-check your answer before responding. ONLY "correctAnswer" may be true, and ALL THREE "wrongOptions" MUST be unambiguously FALSE. Return ONLY valid JSON.`,
      `Create 1 brand-new, simple, 100% factually accurate multiple-choice practice question strictly testing this lesson card:
Title: "${cardTitle}"
Rule: "${cardBody}"
Class: ${classLabel} (Level ${level})
Do NOT repeat: "${previousQuestion}"
Seed: ${nonce}

Return ONLY JSON:
{"question":"...","correctAnswer":"the single right option","wrongOptions":["wrong1","wrong2","wrong3"],"explanation":"1 short encouraging teacher sentence explaining why correctAnswer is right."}`
    );

    const verified = buildVerifiedAiChoice(parsed);
    if (verified) {
      return { ok: true, ai: true, question: verified };
    }
  } catch {
    // ignore and return fallback indicator
  }
  return { ok: false, ai: false, question: null };
}

/**
 * Generates 6 fresh GES Level Boss questions for a specific Level (1–9) & Track (maths/english),
 * seamlessly falling back to the built-in syllabus bank if offline or invalid.
 */
export async function generateAiLevelBossQuestions({
  track = 'maths',
  level = 1,
  classLabel = 'Basic 1',
  topicTitle = '',
  gesStrands = '',
  fallbackQuestions = [],
}) {
  const subjectName = track === 'english' ? 'English Language' : 'Mathematics';
  const nonce = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

  try {
    const parsed = await callGroqJson(
      `You are a senior Ghanaian GES/NaCCA ${subjectName} examiner creating a Level ${level} (${classLabel}) Boss Exam. Double-check every calculation and grammar rule. ONLY "correctAnswer" may be true, and ALL THREE "wrongOptions" MUST be clearly FALSE. Return ONLY valid JSON.`,
      `Create 6 fresh, engaging multiple-choice questions for ${classLabel} (${subjectName}) covering: ${topicTitle}.
GES Strands: ${gesStrands}.
Use Ghanaian names and contexts (Kofi, Ama, GH₵ cedis, Accra, Kumasi) where natural. Keep questions concise and age-appropriate for ${classLabel}. Variety seed: ${nonce}.

Return ONLY JSON:
{"questions":[{"q":"...","correctAnswer":"exact right option","wrongOptions":["wrong1","wrong2","wrong3"],"explanation":"1 short clear teacher tip"}]}`
    );

    const raw = Array.isArray(parsed?.questions) ? parsed.questions : [];
    const valid = raw.map(buildVerifiedAiChoice).filter(Boolean);

    if (valid.length >= 4) {
      // Top up with fallback questions if AI returned 4 or 5 valid items
      const combined = [...valid, ...fallbackQuestions].slice(0, 6);
      return { questions: combined, isAi: true };
    }
  } catch {
    // fall back cleanly
  }

  return { questions: fallbackQuestions, isAi: false };
}

/**
 * Generates a brand-new complete Lesson Set (teaching cards + visual flashcards + verified Quick Checks)
 * under the exact same topic when a learner returns to Stage 1: Learn It.
 */
export async function generateAiLessonSet({
  track = 'maths',
  level = 1,
  classLabel = 'Basic 1',
  topicTitle = '',
  gesStrands = '',
  cardCount = 2,
  seenTitles = [],
  seenExamples = [],
  studentName = 'Champion',
  setNumber = 2,
}) {
  const firstName = String(studentName || 'Champion').trim() || 'Champion';
  const subjectName = track === 'english' ? 'English Language' : 'Mathematics';
  const count = Math.max(2, Math.min(4, Number(cardCount) || 2));
  const avoidTitles = seenTitles.length > 0 ? seenTitles.slice(0, 12).join(' | ') : 'none';
  const avoidExamples = seenExamples.length > 0 ? seenExamples.slice(0, 8).join(' | ') : 'none';
  const nonce = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  const includeVisualItems = level <= 3;

  try {
    const parsed = await callGroqJson(
      `You are Ayanuvi Godsway, a warm, strict Ghanaian GES/NaCCA ${subjectName} teacher for ${classLabel} (Level ${level}). Double-check every calculation and grammar rule. For every check question, ONLY "correctAnswer" may be true, and ALL THREE "wrongOptions" MUST be unambiguously FALSE. Return ONLY valid JSON with no markdown.`,
      `Create Lesson Set #${setNumber}: ${count} brand-new teaching cards under the EXACT SAME topic:
Topic: "${topicTitle}"
GES Strands: "${gesStrands}"
Class: ${classLabel} (Level ${level})
Student Name: ${firstName}
Do NOT repeat these previous card titles: ${avoidTitles}
Do NOT repeat these previous examples: ${avoidExamples}
Variety seed: ${nonce}

Use fresh, authentic Ghanaian everyday examples (Kofi, Ama, Kwame, Esi, mangoes, waakye, GH₵ cedis, Accra, Kumasi, Tamale, school, market).
CRITICAL RULES:
- Stay strictly inside "${topicTitle}" for ${classLabel}.
- Never use US dollar emojis (💵, 💰, 💲, 💸) — use "GH₵" for money.
- Avoid markdown symbols like **, *, #, or backticks so text reads aloud cleanly.
- Each card must include:
  - "icon": 1 fitting emoji
  - "title": fresh 3-7 word card title
  - "body": 1-2 short, clear teaching sentences
  - "teachIntro": 1 warm spoken intro sentence for ${firstName}
  ${includeVisualItems ? '- "visualItems": array of 4 objects {"emoji":"...","label":"short 1-3 words","tag":"1-2 word category","teachLine":"1 warm spoken sentence"}' : '- "visualItems": []'}
  - "example": 1 fresh worked Ghanaian example
  - "teachOutro": 1 warm spoken sentence inviting ${firstName} to tap Quick Practice
  - "tip": 1 short memorable tip
  - "check": {"question":"...","correctAnswer":"single right option","wrongOptions":["wrong1","wrong2","wrong3"],"explanation":"1 short encouraging sentence explaining why correctAnswer is right"}

Return ONLY JSON:
{"slides":[...]}`
    );

    const rawSlides = Array.isArray(parsed?.slides) ? parsed.slides : [];
    const cleanSlides = [];

    for (const raw of rawSlides.slice(0, count)) {
      const title = String(raw?.title || '').replace(/[*#_`]+/g, '').trim();
      const body = String(raw?.body || '').replace(/[*#_`]+/g, '').trim();
      const example = String(raw?.example || '').replace(/[*#_`]+/g, '').trim();
      const check = buildVerifiedAiChoice(raw?.check);

      if (!title || !body || !example || !check) continue;

      const rawItems = Array.isArray(raw?.visualItems) ? raw.visualItems : [];
      const visualItems = rawItems
        .slice(0, 4)
        .filter((it) => it && String(it.label || '').trim())
        .map((it) => {
          const cleanLabel = String(it.label).replace(/[*#_`]+/g, '').trim();
          return {
            emoji: resolveAccurateVisual(cleanLabel, it.emoji),
            label: cleanLabel,
            tag: String(it.tag || 'Example').replace(/[*#_`]+/g, '').trim(),
            teachLine: String(it.teachLine || `Look at ${cleanLabel}. That is ${it.tag || 'an example'}.`)
              .replace(/[*#_`]+/g, '')
              .trim(),
          };
        });

      cleanSlides.push({
        badge: `SET #${setNumber} • CARD ${cleanSlides.length + 1} OF ${count}`,
        icon: resolveAccurateVisual(title, raw?.icon),
        title,
        body,
        teachIntro: String(raw?.teachIntro || `${title}. ${body}`).replace(/[*#_`]+/g, '').trim(),
        visualItems: visualItems.length >= 2 ? visualItems : undefined,
        example,
        teachOutro: String(raw?.teachOutro || `For example: ${example}. Now tap Quick Practice!`)
          .replace(/[*#_`]+/g, '')
          .trim(),
        tip: String(raw?.tip || 'Take your time and apply the rule step by step.')
          .replace(/[*#_`]+/g, '')
          .trim(),
        check,
        aiGenerated: true,
      });
    }

    if (cleanSlides.length >= 2) {
      return {
        ok: true,
        ai: true,
        slides: cleanSlides.map((s, idx) => ({
          ...s,
          badge: `AI SET #${setNumber} • CARD ${idx + 1} OF ${cleanSlides.length}`,
        })),
      };
    }
  } catch {
    // fall through to offline generator
  }

  return { ok: false, ai: false, slides: null };
}
