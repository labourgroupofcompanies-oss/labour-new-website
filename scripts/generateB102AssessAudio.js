import fs from 'fs';
import path from 'path';
import https from 'https';
import * as googleTTS from 'google-tts-api';

const PHONICS_BANK = [
  { letter: 'A', words: ['Apple', 'Ant'] },
  { letter: 'B', words: ['Ball', 'Bear'] },
  { letter: 'C', words: ['Cat', 'Car'] },
  { letter: 'D', words: ['Dog', 'Duck'] },
  { letter: 'E', words: ['Egg', 'Elephant'] },
  { letter: 'F', words: ['Fish', 'Frog'] },
  { letter: 'G', words: ['Goat', 'Grapes'] },
  { letter: 'H', words: ['Hat', 'House'] },
  { letter: 'I', words: ['Ink', 'Iguana'] },
  { letter: 'J', words: ['Jug', 'Juice'] },
  { letter: 'K', words: ['Kite', 'Key'] },
  { letter: 'L', words: ['Lion', 'Leaf'] },
  { letter: 'M', words: ['Mango', 'Monkey'] },
  { letter: 'N', words: ['Nest', 'Nut'] },
  { letter: 'O', words: ['Orange', 'Octopus'] },
  { letter: 'P', words: ['Pencil', 'Pig'] },
  { letter: 'Q', words: ['Queen', 'Quilt'] },
  { letter: 'R', words: ['Rain', 'Rabbit'] },
  { letter: 'S', words: ['Sun', 'Snake'] },
  { letter: 'T', words: ['Tree', 'Tiger'] },
  { letter: 'U', words: ['Umbrella', 'Up'] },
  { letter: 'V', words: ['Van', 'Violin'] },
  { letter: 'W', words: ['Water', 'Watch'] },
  { letter: 'X', words: ['Box', 'Fox'], isEndingSound: true },
  { letter: 'Y', words: ['Yam', 'Yo-yo'] },
  { letter: 'Z', words: ['Zebra', 'Zipper'] },
];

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
  const size = fs.statSync(dest).size;
  return { filename, size };
}

async function run() {
  const jobs = [];
  for (const item of PHONICS_BANK) {
    const ltr = item.letter.toLowerCase();
    const [w1, w2] = item.words;
    const positionWord = item.isEndingSound ? 'ending' : 'beginning';

    jobs.push({
      filename: `prompt-${ltr}.mp3`,
      phrase: `Listen to these two words: ${w1}, and ${w2}. Which letter makes their ${positionWord} sound?`,
    });
    jobs.push({
      filename: `word-${ltr}-0.mp3`,
      phrase: `${w1}.`,
    });
    jobs.push({
      filename: `word-${ltr}-1.mp3`,
      phrase: `${w2}.`,
    });
    jobs.push({
      filename: `correct-${ltr}.mp3`,
      phrase: `Yes! ${w1} and ${w2} match letter ${item.letter}.`,
    });
  }

  console.log(`Generating ${jobs.length} human en-GB MP3 clips into public/audio/b102-assess/ ...`);
  let ok = 0;
  let failed = 0;
  const CONCURRENCY = 4;

  for (let i = 0; i < jobs.length; i += CONCURRENCY) {
    const batch = jobs.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(
      batch.map((job) => generateClip(job.filename, job.phrase))
    );
    for (let j = 0; j < results.length; j += 1) {
      const res = results[j];
      const job = batch[j];
      if (res.status === 'fulfilled') {
        ok += 1;
      } else {
        failed += 1;
        console.error(`✕ Failed ${job.filename}:`, res.reason?.message || res.reason);
      }
    }
    if ((i / CONCURRENCY) % 5 === 0 || i + CONCURRENCY >= jobs.length) {
      console.log(`Progress: ${ok}/${jobs.length} generated (${failed} failed)`);
    }
    await new Promise((r) => setTimeout(r, 80));
  }

  console.log(`\nDone: ${ok}/${jobs.length} B1.02 human en-GB MP3 files generated.`);
  if (failed > 0) process.exitCode = 1;
}

run();
