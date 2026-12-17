import fs from 'fs';
import path from 'path';
import https from 'https';
import * as googleTTS from 'google-tts-api';

const ALPHABET_WORDS = [
  { letter: 'A', word: 'Apple' },
  { letter: 'B', word: 'Ball' },
  { letter: 'C', word: 'Cat' },
  { letter: 'D', word: 'Dog' },
  { letter: 'E', word: 'Egg' },
  { letter: 'F', word: 'Fish' },
  { letter: 'G', word: 'Goat' },
  { letter: 'H', word: 'Hen' },
  { letter: 'I', word: 'Ink' },
  { letter: 'J', word: 'Jug' },
  { letter: 'K', word: 'Kite' },
  { letter: 'L', word: 'Lion' },
  { letter: 'M', word: 'Mango' },
  { letter: 'N', word: 'Nest' },
  { letter: 'O', word: 'Orange' },
  { letter: 'P', word: 'Pencil' },
  { letter: 'Q', word: 'Queen' },
  { letter: 'R', word: 'Rain' },
  { letter: 'S', word: 'Sun' },
  { letter: 'T', word: 'Tree' },
  { letter: 'U', word: 'Umbrella' },
  { letter: 'V', word: 'Van' },
  { letter: 'W', word: 'Water' },
  { letter: 'X', word: 'Xylophone' },
  { letter: 'Y', word: 'Yam' },
  { letter: 'Z', word: 'Zebra' },
];

const targetDir = path.resolve(process.cwd(), 'public/audio/b101-recognize');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

function downloadUrl(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https
      .get(url, (res) => {
        if (res.statusCode !== 200) {
          file.close(() => fs.unlink(dest, () => {}));
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        res.pipe(file);
        file.on('finish', () => file.close(resolve));
      })
      .on('error', (err) => {
        file.close(() => fs.unlink(dest, () => {}));
        reject(err);
      });
  });
}

async function run() {
  console.log('Generating 26 natural human British English (en-GB) MP3 prompts...');
  // Remove old robotic wav files
  for (const f of fs.readdirSync(targetDir)) {
    if (f.endsWith('.wav')) {
      fs.unlinkSync(path.join(targetDir, f));
    }
  }

  let ok = 0;
  for (const item of ALPHABET_WORDS) {
    const phrase = `Find and tap on letter ${item.letter}, as in ${item.word}.`;
    const dest = path.join(targetDir, `${item.letter.toLowerCase()}.mp3`);
    try {
      const url = googleTTS.getAudioUrl(phrase, {
        lang: 'en-GB',
        slow: false,
        host: 'https://translate.google.com',
      });
      await downloadUrl(url, dest);
      const size = fs.statSync(dest).size;
      console.log(`✓ ${item.letter}: ${size} bytes -> "${phrase}"`);
      ok += 1;
      await new Promise((r) => setTimeout(r, 120));
    } catch (err) {
      console.error(`✕ Failed ${item.letter}:`, err.message);
    }
  }
  console.log(`\nDone: ${ok}/${ALPHABET_WORDS.length} human en-GB MP3 files generated.`);
}

run();
