import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const tempDir = path.join(rootDir, 'temp-labourlearn');
const tempSrcDir = path.join(tempDir, 'src');
const targetAudioDir = path.join(rootDir, 'public', 'audio');
const targetPagesDir = path.join(rootDir, 'src', 'pages', 'LabourLearn');

console.log('Starting full sync from temp-labourlearn...');

// 1. Copy public/audio files
const tempAudioDir = path.join(tempDir, 'public', 'audio');
if (fs.existsSync(tempAudioDir)) {
  if (!fs.existsSync(targetAudioDir)) {
    fs.mkdirSync(targetAudioDir, { recursive: true });
  }
  const audioFiles = fs.readdirSync(tempAudioDir);
  for (const file of audioFiles) {
    const src = path.join(tempAudioDir, file);
    const dest = path.join(targetAudioDir, file);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, dest);
      console.log(`Copied audio: ${file}`);
    }
  }
}

// 2. Copy root json timing files if any into src/pages/LabourLearn/data
const jsonFiles = [
  'accurate_phonics_data.json',
  'm_to_z.json',
  'm_to_z_lite.json',
  'metadata.json',
  'part2_timestamps.json',
  'phonics_timestamps.json'
];
const targetDataDir = path.join(targetPagesDir, 'data');
if (!fs.existsSync(targetDataDir)) {
  fs.mkdirSync(targetDataDir, { recursive: true });
}
for (const jf of jsonFiles) {
  const src = path.join(tempDir, jf);
  if (fs.existsSync(src)) {
    const dest = path.join(targetDataDir, jf);
    fs.copyFileSync(src, dest);
    console.log(`Copied data json: ${jf}`);
  }
}

// 3. Helper to recursively copy directories
function copyDirSync(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
      console.log(`Copied: ${destPath}`);
    }
  }
}

// Copy components, data, services, types
if (fs.existsSync(tempSrcDir)) {
  // Copy types.ts
  if (fs.existsSync(path.join(tempSrcDir, 'types.ts'))) {
    fs.copyFileSync(path.join(tempSrcDir, 'types.ts'), path.join(targetPagesDir, 'types.ts'));
    console.log('Copied types.ts');
  }

  // Copy services
  if (fs.existsSync(path.join(tempSrcDir, 'services'))) {
    copyDirSync(path.join(tempSrcDir, 'services'), path.join(targetPagesDir, 'services'));
  }

  // Copy data
  if (fs.existsSync(path.join(tempSrcDir, 'data'))) {
    copyDirSync(path.join(tempSrcDir, 'data'), path.join(targetPagesDir, 'data'));
  }

  // Copy components
  if (fs.existsSync(path.join(tempSrcDir, 'components'))) {
    copyDirSync(path.join(tempSrcDir, 'components'), path.join(targetPagesDir, 'components'));
  }

  // Copy App.tsx as LabourLearnApp.tsx
  if (fs.existsSync(path.join(tempSrcDir, 'App.tsx'))) {
    fs.copyFileSync(path.join(tempSrcDir, 'App.tsx'), path.join(targetPagesDir, 'LabourLearnApp.tsx'));
    console.log('Copied App.tsx as LabourLearnApp.tsx');
  }
}

console.log('All files synchronized successfully!');
