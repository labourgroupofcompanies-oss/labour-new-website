import fs from 'fs';
import path from 'path';
import https from 'https';
import * as googleTTS from 'google-tts-api';

const CVC_WORDS = [
  'cat', 'bag', 'hat', 'mat', 'van',
  'pen', 'hen', 'bed', 'net',
  'pig', 'pin', 'lip',
  'dog', 'pot', 'box',
  'sun', 'cup', 'bus',
];

const targetDir = path.resolve(process.cwd(), 'public/audio/b103-blending');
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

async function generateClip(filename, phrase) {
  const dest = path.join(targetDir, filename);
  const url = googleTTS.getAudioUrl(phrase, {
    lang: 'en-GB',
    slow: false,
    host: 'https://translate.google.com',
  });
  await downloadUrl(url, dest);
  return fs.statSync(dest).size;
}

async function run() {
  const jobs = [
    {
      filename: 'intro-learn.mp3',
      phrase: 'Listen to each letter sound, then slide them together to read the word.',
    },
    {
      filename: 'intro-pick.mp3',
      phrase: 'Listen to the three sounds, blend them together, and tap the matching picture.',
    },
    {
      filename: 'intro-missing.mp3',
      phrase: 'Listen to the word and tap the missing letter sound to complete it.',
    },
    {
      filename: 'intro-build.mp3',
      phrase: 'Listen to the word and tap the letter tiles in order to build it.',
    },
    ...CVC_WORDS.map((w) => ({
      filename: `word-${w}.mp3`,
      phrase: `${w}.`,
    })),
  ];

  console.log(`Generating ${jobs.length} B1.03 human en-GB MP3 clips...`);
  let ok = 0;
  const CONCURRENCY = 4;
  for (let i = 0; i < jobs.length; i += CONCURRENCY) {
    const batch = jobs.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(
      batch.map((job) => generateClip(job.filename, job.phrase))
    );
    results.forEach((res, idx) => {
      if (res.status === 'fulfilled') ok += 1;
      else console.error(`✕ Failed ${batch[idx].filename}:`, res.reason?.message || res.reason);
    });
    await new Promise((r) => setTimeout(r, 80));
  }
  console.log(`Done: ${ok}/${jobs.length} B1.03 MP3 files generated.`);
}

run();
