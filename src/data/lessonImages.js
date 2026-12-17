// Strict 1-to-1 mapping from lesson labels to exact custom-illustrated images in /assets/lessons/
// Only maps when the illustration literally matches the exact item name and count!

export const TEACHER_AVATAR_IMG = '/assets/lessons/teacher.jpg';

const EXACT_LESSON_IMAGES = [
  [/\b(ghana\s*cedi|cedi|cedis|gh₵)\b/i, '/assets/lessons/ghana-cedi.jpg'],
  [/^\s*(kofi|boy|schoolboy)\s*$/i, '/assets/lessons/kofi.jpg'],
  [/^\s*(ama|girl|schoolgirl)\s*$/i, '/assets/lessons/ama.jpg'],
  [/\b(teacher|headteacher|ayanuvi|godsway)\b/i, '/assets/lessons/teacher.jpg'],
  [/^\s*school\s*$/i, '/assets/lessons/school.jpg'],
  [/^\s*accra\s*$/i, '/assets/lessons/accra.jpg'],
  [/^\s*ghana\s*$/i, '/assets/lessons/ghana.svg'],
  [/^\s*(goat|a goat)\s*$/i, '/assets/lessons/goat.jpg'],
  [/^\s*(fish|tilapia|a fish)\s*$/i, '/assets/lessons/fish.jpg'],
  [/^\s*(mango|mangoes|2 mangoes)\s*$/i, '/assets/lessons/mango.jpg'],
  [/^\s*(book|books|textbook|notebook)\s*$/i, '/assets/lessons/book.jpg'],
  [/^\s*2\s*pencils\s*$/i, '/assets/lessons/pencil.jpg'],
  [/^\s*pencils\s*$/i, '/assets/lessons/pencil.jpg'],
  [/^\s*(1\s*pencil|pencil)\s*$/i, '/assets/lessons/one-pencil.jpg'],
  [/^\s*(1\s*bag|bag|school bag)\s*$/i, '/assets/lessons/bag.jpg'],
];

// Only return paths for files we actually have in public/assets/lessons/
const AVAILABLE_FILES = new Set([
  '/assets/lessons/ghana-cedi.jpg',
  '/assets/lessons/kofi.jpg',
  '/assets/lessons/ama.jpg',
  '/assets/lessons/teacher.jpg',
  '/assets/lessons/school.jpg',
  '/assets/lessons/accra.jpg',
  '/assets/lessons/ghana.svg',
  '/assets/lessons/goat.jpg',
  '/assets/lessons/fish.jpg',
  '/assets/lessons/mango.jpg',
  '/assets/lessons/book.jpg',
  '/assets/lessons/pencil.jpg',
  '/assets/lessons/one-pencil.jpg',
  '/assets/lessons/bag.jpg',
]);

export function getLessonImageForLabel(label) {
  const clean = String(label || '').trim();
  if (!clean) return null;
  for (const [pattern, imgPath] of EXACT_LESSON_IMAGES) {
    if (pattern.test(clean) && AVAILABLE_FILES.has(imgPath)) {
      return imgPath;
    }
  }
  return null;
}
