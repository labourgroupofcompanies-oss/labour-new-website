import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const srcFile = path.join(rootDir, 'temp-labourlearn', 'src', 'components', 'student', 'MusicalAlphabetPlayer.tsx');
const destFile = path.join(rootDir, 'src', 'pages', 'LabourLearn', 'components', 'student', 'MusicalAlphabetPlayer.tsx');

let code = fs.readFileSync(srcFile, 'utf8');

// 1. Add latencyOffset state
code = code.replace(
  "const [musicVolume, setMusicVolume] = useState<number>(0.9);",
  `const [musicVolume, setMusicVolume] = useState<number>(0.9);
  // Audio sync calibration offset in seconds (e.g. -0.2s or +0.2s to match audio latency perfectly)
  const [syncOffset, setSyncOffset] = useState<number>(0.0);`
);

// 2. Use syncOffset in the sync loop
code = code.replace(
  "const time = audio.currentTime;",
  "const time = Math.max(0, audio.currentTime + syncOffset);"
);

fs.writeFileSync(destFile, code, 'utf8');
console.log('Restored MusicalAlphabetPlayer.tsx with syncOffset calibration support!');
