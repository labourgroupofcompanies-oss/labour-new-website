import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const timestampsPath = path.join(rootDir, 'src', 'pages', 'LabourLearn', 'data', 'phonics_timestamps.json');
const dataFilePath = path.join(rootDir, 'src', 'pages', 'LabourLearn', 'data', 'alphabetSongData.ts');

const timestamps = JSON.parse(fs.readFileSync(timestampsPath, 'utf8'));

// Build complete exact PHONICS_SONG_DATA
const phonicsMetadata = [
  { char: 'A', charIndex: 1, word: 'Apple', emoji: '🍎', soundName: '/æ/', spokenSound: 'ah', rhymeBeat: 'Open mouth: /æ/ for crunchy red apple!', bgColor: 'from-rose-500 via-red-500 to-amber-500', accentColor: 'border-rose-400', textColor: 'text-rose-600', badgeBg: 'bg-rose-100 text-rose-800' },
  { char: 'B', charIndex: 2, word: 'Ball', emoji: '⚽', soundName: '/b/', spokenSound: 'buh', rhymeBeat: 'Lips pop: /b/ bounce that big round ball!', bgColor: 'from-blue-500 via-indigo-500 to-sky-500', accentColor: 'border-blue-400', textColor: 'text-blue-600', badgeBg: 'bg-blue-100 text-blue-800' },
  { char: 'C', charIndex: 3, word: 'Cat', emoji: '🐱', soundName: '/k/', spokenSound: 'kuh', rhymeBeat: 'Crisp click: /k/ purring playful cat!', bgColor: 'from-amber-500 via-orange-500 to-yellow-500', accentColor: 'border-amber-400', textColor: 'text-amber-600', badgeBg: 'bg-amber-100 text-amber-800' },
  { char: 'D', charIndex: 4, word: 'Dog', emoji: '🐶', soundName: '/d/', spokenSound: 'duh', rhymeBeat: 'Tongue tap: /d/ happy wagging dog!', bgColor: 'from-emerald-500 via-teal-500 to-green-500', accentColor: 'border-emerald-400', textColor: 'text-emerald-600', badgeBg: 'bg-emerald-100 text-emerald-800' },
  { char: 'E', charIndex: 5, word: 'Elephant', emoji: '🐘', soundName: '/ɛ/', spokenSound: 'eh', rhymeBeat: 'Smile lips: /ɛ/ huge friendly elephant!', bgColor: 'from-purple-500 via-violet-500 to-indigo-500', accentColor: 'border-purple-400', textColor: 'text-purple-600', badgeBg: 'bg-purple-100 text-purple-800' },
  { char: 'F', charIndex: 6, word: 'Fish', emoji: '🐟', soundName: '/f/', spokenSound: 'fff', rhymeBeat: 'Teeth on lip: /f/ swimming shiny fish!', bgColor: 'from-cyan-500 via-teal-500 to-blue-500', accentColor: 'border-cyan-400', textColor: 'text-cyan-600', badgeBg: 'bg-cyan-100 text-cyan-800' },
  { char: 'G', charIndex: 7, word: 'Gorilla', emoji: '🦍', soundName: '/ɡ/', spokenSound: 'guh', rhymeBeat: 'Throat sound: /ɡ/ big strong gorilla!', bgColor: 'from-emerald-600 via-green-600 to-teal-600', accentColor: 'border-emerald-500', textColor: 'text-emerald-700', badgeBg: 'bg-emerald-100 text-emerald-900' },
  { char: 'H', charIndex: 8, word: 'Hat', emoji: '🎩', soundName: '/h/', spokenSound: 'hhh', rhymeBeat: 'Warm breath: /h/ magic top hat!', bgColor: 'from-yellow-500 via-amber-500 to-orange-500', accentColor: 'border-yellow-400', textColor: 'text-yellow-600', badgeBg: 'bg-yellow-100 text-yellow-800' },
  { char: 'I', charIndex: 9, word: 'Igloo', emoji: '❄️', soundName: '/ɪ/', spokenSound: 'ih', rhymeBeat: 'Teeth apart: /ɪ/ cozy snow igloo!', bgColor: 'from-sky-500 via-blue-500 to-indigo-500', accentColor: 'border-sky-400', textColor: 'text-sky-600', badgeBg: 'bg-sky-100 text-sky-800' },
  { char: 'J', charIndex: 10, word: 'Juice', emoji: '🧃', soundName: '/dʒ/', spokenSound: 'juh', rhymeBeat: 'Lips out: /dʒ/ sweet fruit juice!', bgColor: 'from-orange-500 via-amber-500 to-red-500', accentColor: 'border-orange-400', textColor: 'text-orange-600', badgeBg: 'bg-orange-100 text-orange-800' },
  { char: 'K', charIndex: 11, word: 'Kangaroo', emoji: '🦘', soundName: '/k/', spokenSound: 'kuh', rhymeBeat: 'Back tongue: /k/ jumping kangaroo!', bgColor: 'from-amber-600 via-orange-600 to-yellow-600', accentColor: 'border-amber-500', textColor: 'text-amber-700', badgeBg: 'bg-amber-100 text-amber-900' },
  { char: 'L', charIndex: 12, word: 'Lion', emoji: '🦁', soundName: '/l/', spokenSound: 'lll', rhymeBeat: 'Tongue up: /l/ mighty brave lion!', bgColor: 'from-yellow-500 via-orange-500 to-amber-500', accentColor: 'border-yellow-400', textColor: 'text-yellow-600', badgeBg: 'bg-yellow-100 text-yellow-800' },
  { char: 'M', charIndex: 13, word: 'Monkey', emoji: '🐵', soundName: '/m/', spokenSound: 'mmm', rhymeBeat: 'Lips closed: /m/ swinging happy monkey!', bgColor: 'from-amber-700 via-orange-700 to-yellow-700', accentColor: 'border-amber-600', textColor: 'text-amber-800', badgeBg: 'bg-amber-100 text-amber-900' },
  { char: 'N', charIndex: 14, word: 'No', emoji: '🛑', soundName: '/n/', spokenSound: 'nnn', rhymeBeat: 'Tongue flat: /n/ shake head say no!', bgColor: 'from-rose-600 via-red-600 to-pink-600', accentColor: 'border-rose-400', textColor: 'text-rose-700', badgeBg: 'bg-rose-100 text-rose-900' },
  { char: 'O', charIndex: 15, word: 'Octopus', emoji: '🐙', soundName: '/ɒ/', spokenSound: 'aw', rhymeBeat: 'Round mouth: /ɒ/ eight-arm octopus!', bgColor: 'from-indigo-500 via-purple-500 to-pink-500', accentColor: 'border-indigo-400', textColor: 'text-indigo-600', badgeBg: 'bg-indigo-100 text-indigo-800' },
  { char: 'P', charIndex: 16, word: 'Pig', emoji: '🐷', soundName: '/p/', spokenSound: 'puh', rhymeBeat: 'Pop lips: /p/ cheerful pink pig!', bgColor: 'from-pink-500 via-rose-500 to-purple-500', accentColor: 'border-pink-400', textColor: 'text-pink-600', badgeBg: 'bg-pink-100 text-pink-800' },
  { char: 'Q', charIndex: 17, word: 'Question', emoji: '❓', soundName: '/kw/', spokenSound: 'kwuh', rhymeBeat: 'Lips curl: /kw/ curious question mark!', bgColor: 'from-violet-500 via-purple-500 to-indigo-500', accentColor: 'border-violet-400', textColor: 'text-violet-600', badgeBg: 'bg-violet-100 text-violet-800' },
  { char: 'R', charIndex: 18, word: 'Ring', emoji: '💍', soundName: '/r/', spokenSound: 'rrr', rhymeBeat: 'Tongue roll: /r/ shiny golden ring!', bgColor: 'from-amber-400 via-yellow-400 to-orange-400', accentColor: 'border-amber-300', textColor: 'text-amber-600', badgeBg: 'bg-amber-100 text-amber-800' },
  { char: 'S', charIndex: 19, word: 'Sun', emoji: '☀️', soundName: '/s/', spokenSound: 'sss', rhymeBeat: 'Hissing sound: /s/ warm shining sun!', bgColor: 'from-yellow-400 via-amber-400 to-orange-400', accentColor: 'border-yellow-300', textColor: 'text-yellow-600', badgeBg: 'bg-yellow-100 text-yellow-800' },
  { char: 'T', charIndex: 20, word: 'Train', emoji: '🚂', soundName: '/t/', spokenSound: 'tuh', rhymeBeat: 'Tap teeth: /t/ chugga chugga train!', bgColor: 'from-blue-600 via-indigo-600 to-slate-600', accentColor: 'border-blue-400', textColor: 'text-blue-600', badgeBg: 'bg-blue-100 text-blue-800' },
  { char: 'U', charIndex: 21, word: 'Umbrella', emoji: '☂️', soundName: '/ʌ/', spokenSound: 'uh', rhymeBeat: 'Open jaw: /ʌ/ rain umbrella!', bgColor: 'from-purple-500 via-pink-500 to-rose-500', accentColor: 'border-purple-400', textColor: 'text-purple-600', badgeBg: 'bg-purple-100 text-purple-800' },
  { char: 'V', charIndex: 22, word: 'Van', emoji: '🚐', soundName: '/v/', spokenSound: 'vvv', rhymeBeat: 'Vibrate lip: /v/ drive the big blue van!', bgColor: 'from-sky-600 via-blue-600 to-indigo-600', accentColor: 'border-sky-400', textColor: 'text-sky-600', badgeBg: 'bg-sky-100 text-sky-800' },
  { char: 'W', charIndex: 23, word: 'Watch', emoji: '⌚', soundName: '/w/', spokenSound: 'wuh', rhymeBeat: 'Round lips: /w/ ticking wrist watch!', bgColor: 'from-teal-500 via-cyan-500 to-sky-500', accentColor: 'border-teal-400', textColor: 'text-teal-600', badgeBg: 'bg-teal-100 text-teal-800' },
  { char: 'X', charIndex: 24, word: 'Box', emoji: '📦', soundName: '/ks/', spokenSound: 'ks', rhymeBeat: 'Double tap: /ks/ end sound in cardboard box!', bgColor: 'from-indigo-600 via-blue-600 to-cyan-600', accentColor: 'border-indigo-400', textColor: 'text-indigo-700', badgeBg: 'bg-indigo-100 text-indigo-900' },
  { char: 'Y', charIndex: 25, word: 'Yellow', emoji: '💛', soundName: '/j/', spokenSound: 'yuh', rhymeBeat: 'Glide sound: /j/ sunshine cheerful yellow!', bgColor: 'from-yellow-400 via-amber-400 to-orange-400', accentColor: 'border-yellow-300', textColor: 'text-yellow-700', badgeBg: 'bg-yellow-100 text-yellow-900' },
  { char: 'Z', charIndex: 26, word: 'Zoo', emoji: '🦁', soundName: '/z/', spokenSound: 'zzz', rhymeBeat: 'Buzzy bee sound: /zzz/ animals at the zoo!', bgColor: 'from-slate-700 via-zinc-800 to-slate-900', accentColor: 'border-slate-500', textColor: 'text-slate-800', badgeBg: 'bg-slate-200 text-slate-900' },
];

const phonicsItems = phonicsMetadata.map((meta) => {
  const ts = timestamps.find(t => t.char.toUpperCase() === meta.char.toUpperCase());
  const startTime = ts ? ts.startTime : 0;
  const wordPhaseTime = ts ? ts.wordPhaseTime : startTime + 1.2;
  const endTime = ts ? ts.endTime : startTime + 3.0;
  const wordLower = meta.word.toLowerCase();
  
  return {
    ...meta,
    line1: `${meta.char} is for ${meta.word}`,
    line2: `${meta.spokenSound}, ${meta.spokenSound}, ${wordLower}!`,
    spokenLyrics: `${meta.char} is for ${meta.word}, ${meta.spokenSound}, ${meta.spokenSound}, ${wordLower}!`,
    startTime,
    wordPhaseTime,
    vocalEndTime: endTime - 0.2,
    endTime,
  };
});

const content = `export interface AlphabetSongItem {
  char: string;
  charIndex: number;
  word: string;
  emoji: string;
  soundName: string;
  spokenSound: string;
  line1: string;
  line2: string;
  spokenLyrics: string;
  rhymeBeat: string;
  bgColor: string;
  accentColor: string;
  textColor: string;
  badgeBg: string;
  startTime: number;
  endTime: number;
  wordPhaseTime?: number;
  vocalEndTime?: number;
}

/**
 * PRIMARY PHONICS BALLAD DATASET
 * Aligned with the real human vocalist in /audio/phonics_song_real_human.mp3
 */
export const PHONICS_SONG_DATA: AlphabetSongItem[] = ${JSON.stringify(phonicsItems, null, 2)};

export const PHONICS_FINALE_TIMESTAMPS = {
  lyrics1: { start: 128.80, end: 135.00, text: 'So many things for you to learn about, so many ways to sing your song.' },
  lyrics2: { start: 135.00, end: 142.00, text: 'So many things for you to learn about, so many ways to sing your song.' },
  songEnd: 142.00,
  fullDuration: 179.8,
};

export interface CardMushPreset {
  word: string;
  letters: string[];
  emoji: string;
  phonemes: string[];
  phonemeSpoken: string[];
  meaning: string;
  rhymeHint: string;
}

export interface PhonicsSongConfig {
  id: string;
  title: string;
  subtitle: string;
  audioSrc: string;
  duration: number;
  genreTag: string;
  icon: string;
  color: string;
  description: string;
  themeTag: string;
  dataset: AlphabetSongItem[];
  finale: {
    lyrics1: { start: number; end: number; text: string };
    lyrics2: { start: number; end: number; text: string };
    songEnd: number;
    fullDuration: number;
  };
  mushPresets: CardMushPreset[];
  initialMushTray: string[];
  rhythmGroups?: { name: string; letters: string[]; tempoRush?: boolean; held?: boolean }[];
}

export const PHONICS_BALLAD_MUSH_PRESETS: CardMushPreset[] = [
  { word: 'CAT', letters: ['C', 'A', 'T'], emoji: '🐱', phonemes: ['/k/', '/æ/', '/t/'], phonemeSpoken: ['kuh', 'ah', 'tuh'], meaning: 'A furry purring pet', rhymeHint: 'C is for Cat, a, a, apple, t, t, train!' },
  { word: 'DOG', letters: ['D', 'O', 'G'], emoji: '🐶', phonemes: ['/d/', '/aw/', '/ɡ/'], phonemeSpoken: ['duh', 'aw', 'guh'], meaning: 'A playful wagging puppy', rhymeHint: 'D is for Dog, o, o, octopus, g, g, gorilla!' },
  { word: 'SUN', letters: ['S', 'U', 'N'], emoji: '☀️', phonemes: ['/s/', '/uh/', '/n/'], phonemeSpoken: ['sss', 'uh', 'nnn'], meaning: 'Bright star in the sky', rhymeHint: 'S is for Sun, u, u, umbrella, n, n, no!' },
  { word: 'BAT', letters: ['B', 'A', 'T'], emoji: '🦇', phonemes: ['/b/', '/æ/', '/t/'], phonemeSpoken: ['buh', 'ah', 'tuh'], meaning: 'Flies at night or hits a ball', rhymeHint: 'B is for Ball, a, a, apple, t, t, train!' },
  { word: 'PIG', letters: ['P', 'I', 'G'], emoji: '🐷', phonemes: ['/p/', '/ih/', '/ɡ/'], phonemeSpoken: ['puh', 'ih', 'guh'], meaning: 'Friendly pink farm animal', rhymeHint: 'P is for Pig, i, i, igloo, g, g, gorilla!' },
  { word: 'VAN', letters: ['V', 'A', 'N'], emoji: '🚐', phonemes: ['/v/', '/æ/', '/n/'], phonemeSpoken: ['vvv', 'ah', 'nnn'], meaning: 'Rolling ride down the road', rhymeHint: 'V is for Van, a, a, apple, n, n, no!' },
  { word: 'BOX', letters: ['B', 'O', 'X'], emoji: '📦', phonemes: ['/b/', '/aw/', '/ks/'], phonemeSpoken: ['buh', 'aw', 'ks'], meaning: 'Cardboard container', rhymeHint: 'B is for Ball, o, o, octopus, x, x, box!' },
  { word: 'HAT', letters: ['H', 'A', 'T'], emoji: '🎩', phonemes: ['/h/', '/æ/', '/t/'], phonemeSpoken: ['hhh', 'ah', 'tuh'], meaning: 'Worn on top of your head', rhymeHint: 'H is for Hat, a, a, apple, t, t, train!' },
];

export const ALL_PHONICS_SONGS: PhonicsSongConfig[] = [
  {
    id: 'phonics-ballad',
    title: 'A for Apple Phonics Ballad',
    subtitle: 'Human Vocal & Acoustic Guitar',
    audioSrc: '/audio/phonics_song_real_human.mp3',
    duration: 179.8,
    genreTag: 'Phonics Ballad',
    icon: '🍎',
    color: 'from-rose-500 to-amber-500',
    description: 'The complete phonics ballad singing letter names and acoustic sounds ("A is for Apple, a, a, apple").',
    themeTag: 'Phonics Sounds & Letter Words',
    dataset: PHONICS_SONG_DATA,
    finale: PHONICS_FINALE_TIMESTAMPS,
    mushPresets: PHONICS_BALLAD_MUSH_PRESETS,
    initialMushTray: ['C', 'A', 'T'],
  },
];

export const CARD_MUSH_PRESETS: CardMushPreset[] = [
  ...PHONICS_BALLAD_MUSH_PRESETS,
  { word: 'FOX', letters: ['F', 'O', 'X'], emoji: '🦊', phonemes: ['/f/', '/aw/', '/ks/'], phonemeSpoken: ['fff', 'aw', 'ks'], meaning: 'Clever woodland animal', rhymeHint: 'Mashes with box, ox, rocks!' },
  { word: 'CUP', letters: ['C', 'U', 'P'], emoji: '🥤', phonemes: ['/k/', '/uh/', '/p/'], phonemeSpoken: ['kuh', 'uh', 'puh'], meaning: 'Holds warm cocoa or cold water', rhymeHint: 'Mashes with pup, up, sup!' },
  { word: 'BUS', letters: ['B', 'U', 'S'], emoji: '🚌', phonemes: ['/b/', '/uh/', '/s/'], phonemeSpoken: ['buh', 'uh', 'sss'], meaning: 'Big yellow ride to school', rhymeHint: 'Mashes with plus, fuss, gus!' },
  { word: 'ZIP', letters: ['Z', 'I', 'P'], emoji: '🤐', phonemes: ['/z/', '/ih/', '/p/'], phonemeSpoken: ['zzz', 'ih', 'puh'], meaning: 'Fast fastener on coat', rhymeHint: 'Mashes with dip, rip, tip!' },
];

export const ALPHABET_SONG_DATA = PHONICS_SONG_DATA;
export const ALPHABET_FINALE_TIMESTAMPS = PHONICS_FINALE_TIMESTAMPS;
`;

fs.writeFileSync(dataFilePath, content, 'utf8');
console.log('Successfully updated alphabetSongData.ts with zero-latency timestamps!');
