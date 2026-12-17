import fs from 'fs';
import path from 'path';
import https from 'https';
import * as googleTTS from 'google-tts-api';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWYZ'.split(''); // All 25 beginning-sound letters (excluding X)

const targetDir = path.resolve(process.cwd(), 'public/audio/b102-assess');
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
      filename: 'odd-intro.mp3',
      phrase: 'Listen to the three pictures. Tap the one that starts with a different sound.',
    },
    {
      filename: 'connect-intro.mp3',
      phrase: 'Match each letter sound on the left to its picture on the right.',
    },
    ...LETTERS.map((ltr) => ({
      filename: `stp-${ltr.toLowerCase()}.mp3`,
      phrase: `Which picture starts with letter ${ltr}? Tap the matching picture.`,
    })),
  ];

  console.log(`Generating ${jobs.length} extra B1.02 human en-GB MP3 clips...`);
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
  console.log(`Done: ${ok}/${jobs.length} extra B1.02 MP3 files generated.`);
}

run();
