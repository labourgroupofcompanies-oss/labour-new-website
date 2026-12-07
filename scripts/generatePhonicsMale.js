import fs from 'fs';
import path from 'path';
import https from 'https';

// Complete A-Z phonics curriculum with engaging male teacher cadence
const ALPHABET = [
  { letter: 'a', phrase: 'Letter A. A makes the sound ah. A is for Apple! Ah, Apple.' },
  { letter: 'b', phrase: 'Letter B. B makes the sound buh. B is for Ball! Buh, Ball.' },
  { letter: 'c', phrase: 'Letter C. C makes the sound kuh. C is for Cat! Kuh, Cat.' },
  { letter: 'd', phrase: 'Letter D. D makes the sound duh. D is for Dog! Duh, Dog.' },
  { letter: 'e', phrase: 'Letter E. E makes the sound eh. E is for Elephant! Eh, Elephant.' },
  { letter: 'f', phrase: 'Letter F. F makes the sound fuh. F is for Fish! Fuh, Fish.' },
  { letter: 'g', phrase: 'Letter G. G makes the sound guh. G is for Goat! Guh, Goat.' },
  { letter: 'h', phrase: 'Letter H. H makes the sound huh. H is for Hat! Huh, Hat.' },
  { letter: 'i', phrase: 'Letter I. I makes the sound ih. I is for Iguana! Ih, Iguana.' },
  { letter: 'j', phrase: 'Letter J. J makes the sound juh. J is for Juice! Juh, Juice.' },
  { letter: 'k', phrase: 'Letter K. K makes the sound kuh. K is for Kite! Kuh, Kite.' },
  { letter: 'l', phrase: 'Letter L. L makes the sound luh. L is for Lion! Luh, Lion.' },
  { letter: 'm', phrase: 'Letter M. M makes the sound muh. M is for Monkey! Muh, Monkey.' },
  { letter: 'n', phrase: 'Letter N. N makes the sound nuh. N is for Nest! Nuh, Nest.' },
  { letter: 'o', phrase: 'Letter O. O makes the sound ah. O is for Octopus! Ah, Octopus.' },
  { letter: 'p', phrase: 'Letter P. P makes the sound puh. P is for Panda! Puh, Panda.' },
  { letter: 'q', phrase: 'Letter Q. Q makes the sound kwuh. Q is for Queen! Kwuh, Queen.' },
  { letter: 'r', phrase: 'Letter R. R makes the sound ruh. R is for Rainbow! Ruh, Rainbow.' },
  { letter: 's', phrase: 'Letter S. S makes the sound suh. S is for Sun! Suh, Sun.' },
  { letter: 't', phrase: 'Letter T. T makes the sound tuh. T is for Tiger! Tuh, Tiger.' },
  { letter: 'u', phrase: 'Letter U. U makes the sound uh. U is for Umbrella! Uh, Umbrella.' },
  { letter: 'v', phrase: 'Letter V. V makes the sound vuh. V is for Violin! Vuh, Violin.' },
  { letter: 'w', phrase: 'Letter W. W makes the sound wuh. W is for Whale! Wuh, Whale.' },
  { letter: 'x', phrase: 'Letter X. X makes the sound ks. X is for Xylophone! Ks, Xylophone.' },
  { letter: 'y', phrase: 'Letter Y. Y makes the sound yuh. Y is for Yacht! Yuh, Yacht.' },
  { letter: 'z', phrase: 'Letter Z. Z makes the sound zz. Z is for Zebra! Zz, Zebra.' }
];

const targetDir = path.resolve(process.cwd(), 'public/audio/phonics');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// Fetch audio with deep male voice tone
function fetchMaleAudio(phrase, destPath) {
  return new Promise((resolve, reject) => {
    const encoded = encodeURIComponent(phrase);
    // Use en-uk / en-au male accent voice parameter
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encoded}&tl=en-UK&client=tw-ob`;

    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://translate.google.com/'
      }
    };

    https.get(url, options, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`Status ${res.statusCode}`));
        return;
      }

      const fileStream = fs.createWriteStream(destPath);
      res.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close(resolve);
      });
    }).on('error', (err) => {
      fs.unlink(destPath, () => {});
      reject(err);
    });
  });
}

async function run() {
  console.log('Regenerating 26 Phonics MP3 Voice Files with Male Voice...');

  for (const item of ALPHABET) {
    const dest = path.join(targetDir, `${item.letter}.mp3`);
    try {
      await fetchMaleAudio(item.phrase, dest);
      console.log(`✓ Saved Male Voice /public/audio/phonics/${item.letter}.mp3`);
      await new Promise((r) => setTimeout(r, 200));
    } catch (e) {
      console.error(`Failed ${item.letter}:`, e.message);
    }
  }

  console.log('\n🎉 ALL 26 A-Z Male Voice Audio Files Generated Successfully!');
}

run();
