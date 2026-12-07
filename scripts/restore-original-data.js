import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const originalFile = path.join(rootDir, 'temp-labourlearn', 'src', 'data', 'alphabetSongData.ts');
const targetFile = path.join(rootDir, 'src', 'pages', 'LabourLearn', 'data', 'alphabetSongData.ts');

let content = fs.readFileSync(originalFile, 'utf8');

// Replace ALL_PHONICS_SONGS to only contain phonics-ballad
const songsStart = content.indexOf('export const ALL_PHONICS_SONGS: PhonicsSongConfig[] = [');
const presetsStart = content.indexOf('export const CARD_MUSH_PRESETS: CardMushPreset[] = [');

if (songsStart !== -1 && presetsStart !== -1) {
  const phonicsBalladEntry = `export const ALL_PHONICS_SONGS: PhonicsSongConfig[] = [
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

  content = content.substring(0, songsStart) + phonicsBalladEntry;
}

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Restored original PHONICS_SONG_DATA timestamps with only the Phonics Ballad track!');
