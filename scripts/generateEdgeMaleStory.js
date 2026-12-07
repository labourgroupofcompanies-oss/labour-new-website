import fs from 'fs';
import path from 'path';
import { EdgeTTS } from '@andresaya/edge-tts';

const ALPHABET = [
  { letter: 'a', phrase: 'The name of our first letter is A. We also call it ah! A is for Apple. ah, Apple. The red apple is sweet and juicy.' },
  { letter: 'b', phrase: 'The name of this letter is B. We also call it buh! B is for Ball. buh, Ball. Bounce the big blue ball high.' },
  { letter: 'c', phrase: 'The name of this letter is C. We also call it kuh! C is for Cat. kuh, Cat. The cute cat loves to play with yarn.' },
  { letter: 'd', phrase: 'The name of this letter is D. We also call it duh! D is for Dog. duh, Dog. The friendly dog wags its tail happily.' },
  { letter: 'e', phrase: 'The name of this letter is E. We also call it eh! E is for Elephant. eh, Elephant. The giant elephant drinks cool water.' },
  { letter: 'f', phrase: 'The name of this letter is F. We also call it fuh! F is for Fish. fuh, Fish. The colorful fish swims quickly in the pond.' },
  { letter: 'g', phrase: 'The name of this letter is G. We also call it guh! G is for Goat. guh, Goat. The little goat hops on the green hill.' },
  { letter: 'h', phrase: 'The name of this letter is H. We also call it huh! H is for Hat. huh, Hat. Put on your sunny yellow hat.' },
  { letter: 'i', phrase: 'The name of this letter is I. We also call it ih! I is for Iguana. ih, Iguana. The green iguana sits on a warm rock.' },
  { letter: 'j', phrase: 'The name of this letter is J. We also call it juh! J is for Juice. juh, Juice. A cup of cold orange juice is yummy.' },
  { letter: 'k', phrase: 'The name of this letter is K. We also call it kuh! K is for Kite. kuh, Kite. The diamond kite flies high in the sky.' },
  { letter: 'l', phrase: 'The name of this letter is L. We also call it luh! L is for Lion. luh, Lion. The brave lion roars across the savanna.' },
  { letter: 'm', phrase: 'The name of this letter is M. We also call it muh! M is for Monkey. muh, Monkey. The playful monkey swings from tree to tree.' },
  { letter: 'n', phrase: 'The name of this letter is N. We also call it nuh! N is for Nest. nuh, Nest. The mother bird builds a soft cozy nest.' },
  { letter: 'o', phrase: 'The name of this letter is O. We also call it ah! O is for Octopus. ah, Octopus. The smart octopus has eight wiggly arms.' },
  { letter: 'p', phrase: 'The name of this letter is P. We also call it puh! P is for Panda. puh, Panda. The cute panda munches on green bamboo.' },
  { letter: 'q', phrase: 'The name of this letter is Q. We also call it kwuh! Q is for Queen. kwuh, Queen. The kind queen wears a shiny golden crown.' },
  { letter: 'r', phrase: 'The name of this letter is R. We also call it ruh! R is for Rainbow. ruh, Rainbow. A bright rainbow shines after the rain.' },
  { letter: 's', phrase: 'The name of this letter is S. We also call it suh! S is for Sun. suh, Sun. The golden sun warms the earth every morning.' },
  { letter: 't', phrase: 'The name of this letter is T. We also call it tuh! T is for Tiger. tuh, Tiger. The striped tiger walks silently through the jungle.' },
  { letter: 'u', phrase: 'The name of this letter is U. We also call it uh! U is for Umbrella. uh, Umbrella. Open the colorful umbrella when it starts to rain.' },
  { letter: 'v', phrase: 'The name of this letter is V. We also call it vuh! V is for Violin. vuh, Violin. She plays a sweet melody on the wooden violin.' },
  { letter: 'w', phrase: 'The name of this letter is W. We also call it wuh! W is for Whale. wuh, Whale. The gentle whale swims in the deep blue ocean.' },
  { letter: 'x', phrase: 'The name of this letter is X. We also call it ks! X is for Xylophone. ks, Xylophone. Tap the colorful keys on the bright xylophone.' },
  { letter: 'y', phrase: 'The name of this letter is Y. We also call it yuh! Y is for Yacht. yuh, Yacht. The sleek white yacht sails smoothly in the bay.' },
  { letter: 'z', phrase: 'The name of this letter is Z. We also call it zz! Z is for Zebra. zz, Zebra. The striped zebra gallops across the open grassy plains.' }
];

const targetDir = path.resolve(process.cwd(), 'public/audio/phonics');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

async function run() {
  console.log('Generating 26 Complete Storytelling & Sentence Neural Male Voice MP3s...');

  for (const item of ALPHABET) {
    const dest = path.join(targetDir, `${item.letter}.mp3`);
    try {
      const tts = new EdgeTTS();
      await tts.synthesize(item.phrase, 'en-US-GuyNeural', {
        rate: 0,
        pitch: 0,
        outputFormat: 'audio-24khz-48kbitrate-mono-mp3'
      });

      const buffer = tts.toBuffer();
      fs.writeFileSync(dest, buffer);
      console.log(`✓ Saved ${item.letter.toUpperCase()} (${buffer.length} bytes) -> ${item.phrase}`);
      await new Promise((r) => setTimeout(r, 150));
    } catch (err) {
      console.error(`Error on ${item.letter}:`, err.message);
    }
  }

  console.log('\n✨ Neural Male Teacher Voice (with Full Storytelling & Sentence Reading) successfully generated!');
}

run();
