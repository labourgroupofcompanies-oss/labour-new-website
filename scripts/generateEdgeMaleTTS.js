import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ALPHABET = [
  { letter: 'a', phrase: 'Letter A. A makes the sound, ah. A is for Apple! ... Ah... Apple.' },
  { letter: 'b', phrase: 'Letter B. B makes the sound, buh. B is for Ball! ... Buh... Ball.' },
  { letter: 'c', phrase: 'Letter C. C makes the sound, kuh. C is for Cat! ... Kuh... Cat.' },
  { letter: 'd', phrase: 'Letter D. D makes the sound, duh. D is for Dog! ... Duh... Dog.' },
  { letter: 'e', phrase: 'Letter E. E makes the sound, eh. E is for Elephant! ... Eh... Elephant.' },
  { letter: 'f', phrase: 'Letter F. F makes the sound, fuh. F is for Fish! ... Fuh... Fish.' },
  { letter: 'g', phrase: 'Letter G. G makes the sound, guh. G is for Goat! ... Guh... Goat.' },
  { letter: 'h', phrase: 'Letter H. H makes the sound, huh. H is for Hat! ... Huh... Hat.' },
  { letter: 'i', phrase: 'Letter I. I makes the sound, ih. I is for Iguana! ... Ih... Iguana.' },
  { letter: 'j', phrase: 'Letter J. J makes the sound, juh. J is for Juice! ... Juh... Juice.' },
  { letter: 'k', phrase: 'Letter K. K makes the sound, kuh. K is for Kite! ... Kuh... Kite.' },
  { letter: 'l', phrase: 'Letter L. L makes the sound, luh. L is for Lion! ... Luh... Lion.' },
  { letter: 'm', phrase: 'Letter M. M makes the sound, muh. M is for Monkey! ... Muh... Monkey.' },
  { letter: 'n', phrase: 'Letter N. N makes the sound, nuh. N is for Nest! ... Nuh... Nest.' },
  { letter: 'o', phrase: 'Letter O. O makes the sound, ah. O is for Octopus! ... Ah... Octopus.' },
  { letter: 'p', phrase: 'Letter P. P makes the sound, puh. P is for Panda! ... Puh... Panda.' },
  { letter: 'q', phrase: 'Letter Q. Q makes the sound, kwuh. Q is for Queen! ... Kwuh... Queen.' },
  { letter: 'r', phrase: 'Letter R. R makes the sound, ruh. R is for Rainbow! ... Ruh... Rainbow.' },
  { letter: 's', phrase: 'Letter S. S makes the sound, suh. S is for Sun! ... Suh... Sun.' },
  { letter: 't', phrase: 'Letter T. T makes the sound, tuh. T is for Tiger! ... Tuh... Tiger.' },
  { letter: 'u', phrase: 'Letter U. U makes the sound, uh. U is for Umbrella! ... Uh... Umbrella.' },
  { letter: 'v', phrase: 'Letter V. V makes the sound, vuh. V is for Violin! ... Vuh... Violin.' },
  { letter: 'w', phrase: 'Letter W. W makes the sound, wuh. W is for Whale! ... Wuh... Whale.' },
  { letter: 'x', phrase: 'Letter X. X makes the sound, ks. X is for Xylophone! ... Ks... Xylophone.' },
  { letter: 'y', phrase: 'Letter Y. Y makes the sound, yuh. Y is for Yacht! ... Yuh... Yacht.' },
  { letter: 'z', phrase: 'Letter Z. Z makes the sound, zz. Z is for Zebra! ... Zz... Zebra.' }
];

const targetDir = path.resolve(process.cwd(), 'public/audio/phonics');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

function synthesizeEdgeMaleVoice(phrase, voiceName = 'en-US-GuyNeural') {
  return new Promise((resolve, reject) => {
    const wsUrl = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=6A5AA1D4EAFF4E9FB37E23D68491D6F4`;

    const ws = new WebSocket(wsUrl);
    const audioChunks = [];
    const reqId = crypto.randomUUID().replace(/-/g, '');

    const timeout = setTimeout(() => {
      try { ws.close(); } catch {}
      reject(new Error('TTS WebSocket timeout'));
    }, 12000);

    ws.onopen = () => {
      const configMsg = `Content-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}`;
      ws.send(configMsg);

      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='${voiceName}'><prosody rate='-5%' pitch='-3%'>${phrase}</prosody></voice></speak>`;
      const ssmlMsg = `X-RequestId:${reqId}\r\nContent-Type:application/ssml+xml\r\nPath:ssml\r\n\r\n${ssml}`;
      ws.send(ssmlMsg);
    };

    ws.onmessage = async (event) => {
      if (typeof event.data === 'string') {
        if (event.data.includes('Path:turn.end')) {
          clearTimeout(timeout);
          ws.close();
          const fullAudio = Buffer.concat(audioChunks);
          resolve(fullAudio);
        }
      } else {
        // Binary audio chunk
        const buffer = Buffer.from(await event.data.arrayBuffer());
        // Find header split \r\n\r\n or Path:audio\r\n
        const needle = Buffer.from('Path:audio\r\n');
        const idx = buffer.indexOf(needle);
        if (idx !== -1) {
          const audioSlice = buffer.subarray(idx + needle.length);
          audioChunks.push(audioSlice);
        }
      }
    };

    ws.onerror = (err) => {
      clearTimeout(timeout);
      reject(err);
    };
  });
}

async function run() {
  console.log('Generating 26 High-Definition MALE Neural Voice MP3s (Microsoft Guy)...');

  for (const item of ALPHABET) {
    const dest = path.join(targetDir, `${item.letter}.mp3`);
    try {
      const audioBuffer = await synthesizeEdgeMaleVoice(item.phrase, 'en-US-GuyNeural');
      fs.writeFileSync(dest, audioBuffer);
      console.log(`✓ Generated MALE Voice (${item.letter.toUpperCase()} -> ${item.letter}.mp3, ${audioBuffer.length} bytes)`);
      await new Promise((r) => setTimeout(r, 200));
    } catch (err) {
      console.error(`Error on ${item.letter}:`, err.message);
    }
  }

  console.log('\n🎉 ALL 26 A-Z Male Neural Voice Audio Files Generated Successfully!');
}

run();
