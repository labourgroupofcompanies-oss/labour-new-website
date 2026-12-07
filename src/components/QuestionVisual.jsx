import React from 'react';

export const VISUAL_KEYS = [
  'apple',
  'mango',
  'banana',
  'orange',
  'cat',
  'dog',
  'fish',
  'bird',
  'butterfly',
  'sun',
  'moon',
  'rain',
  'rainbow',
  'plant',
  'tree',
  'flower',
  'water',
  'earth',
  'heart',
  'book',
  'pencil',
  'school',
  'clock',
  'ball',
  'car',
  'house',
  'computer',
  'cup',
  'circle',
  'square',
  'triangle',
  'star',
  'ghana_flag',
  'drum',
];

const COUNT_ITEMS = ['apple', 'mango', 'star', 'ball', 'pencil', 'fish', 'flower'];

const SCENE_META = {
  apple: { bg: '#fef2f2', border: '#fecaca', label: 'Apple' },
  mango: { bg: '#fffbeb', border: '#fde68a', label: 'Mango' },
  banana: { bg: '#fefce8', border: '#fef08a', label: 'Banana' },
  orange: { bg: '#fff7ed', border: '#fed7aa', label: 'Orange' },
  cat: { bg: '#fff7ed', border: '#fed7aa', label: 'Cat' },
  dog: { bg: '#fef3c7', border: '#fcd34d', label: 'Dog' },
  fish: { bg: '#ecfeff', border: '#a5f3fc', label: 'Fish' },
  bird: { bg: '#eff6ff', border: '#bfdbfe', label: 'Bird' },
  butterfly: { bg: '#fdf4ff', border: '#f5d0fe', label: 'Butterfly' },
  sun: { bg: '#fefce8', border: '#fde047', label: 'Sun' },
  moon: { bg: '#eef2ff', border: '#c7d2fe', label: 'Moon' },
  rain: { bg: '#eff6ff', border: '#bfdbfe', label: 'Rain' },
  rainbow: { bg: '#f0f9ff', border: '#bae6fd', label: 'Rainbow' },
  plant: { bg: '#f0fdf4', border: '#bbf7d0', label: 'Plant' },
  tree: { bg: '#f0fdf4', border: '#bbf7d0', label: 'Tree' },
  flower: { bg: '#fdf2f8', border: '#fbcfe8', label: 'Flower' },
  water: { bg: '#ecfeff', border: '#a5f3fc', label: 'Water' },
  earth: { bg: '#eff6ff', border: '#bfdbfe', label: 'Earth' },
  heart: { bg: '#fef2f2', border: '#fecaca', label: 'Heart' },
  book: { bg: '#eff6ff', border: '#bfdbfe', label: 'Book' },
  pencil: { bg: '#fefce8', border: '#fde68a', label: 'Pencil' },
  school: { bg: '#eff6ff', border: '#bfdbfe', label: 'School' },
  clock: { bg: '#f8fafc', border: '#cbd5e1', label: 'Clock' },
  ball: { bg: '#f0fdf4', border: '#bbf7d0', label: 'Ball' },
  car: { bg: '#fef2f2', border: '#fecaca', label: 'Car' },
  house: { bg: '#fff7ed', border: '#fed7aa', label: 'House' },
  computer: { bg: '#f5f3ff', border: '#ddd6fe', label: 'Computer' },
  cup: { bg: '#eff6ff', border: '#bfdbfe', label: 'Cup' },
  circle: { bg: '#eff6ff', border: '#bfdbfe', label: 'Circle' },
  square: { bg: '#f0fdf4', border: '#bbf7d0', label: 'Square' },
  triangle: { bg: '#fffbeb', border: '#fde68a', label: 'Triangle' },
  star: { bg: '#fefce8', border: '#fde047', label: 'Star' },
  ghana_flag: { bg: '#fffbeb', border: '#fde68a', label: 'Ghana Flag' },
  drum: { bg: '#fff7ed', border: '#fed7aa', label: 'Drum' },
};

function renderMiniItem(item, size = 28) {
  switch (item) {
    case 'mango':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M34 10 C48 12 54 28 46 44 C40 54 24 58 18 48 C12 38 18 14 34 10 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2.5" />
          <path d="M26 20 C22 28 22 38 26 44" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M34 10 Q40 4 46 8 Q41 14 34 10 Z" fill="#16a34a" />
        </svg>
      );
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <polygon
            points="32,6 39,23 58,24 43,36 48,54 32,44 16,54 21,36 6,24 25,23"
            fill="#facc15"
            stroke="#ca8a04"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ball':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="32,20 42,27 38,39 26,39 22,27" fill="#0f172a" />
          <line x1="32" y1="8" x2="32" y2="20" stroke="#0f172a" strokeWidth="2.2" />
          <line x1="54" y1="24" x2="42" y2="27" stroke="#0f172a" strokeWidth="2.2" />
          <line x1="10" y1="24" x2="22" y2="27" stroke="#0f172a" strokeWidth="2.2" />
          <line x1="46" y1="50" x2="38" y2="39" stroke="#0f172a" strokeWidth="2.2" />
          <line x1="18" y1="50" x2="26" y2="39" stroke="#0f172a" strokeWidth="2.2" />
        </svg>
      );
    case 'pencil':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <g transform="rotate(-35 32 32)">
            <rect x="25" y="12" width="14" height="34" rx="2" fill="#facc15" stroke="#a16207" strokeWidth="2.2" />
            <rect x="25" y="8" width="14" height="7" rx="2" fill="#f472b6" stroke="#be185d" strokeWidth="2" />
            <polygon points="25,46 39,46 32,58" fill="#fde68a" stroke="#a16207" strokeWidth="2" />
            <polygon points="29.5,53 34.5,53 32,58" fill="#1e293b" />
          </g>
        </svg>
      );
    case 'fish':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <polygon points="16,32 6,20 6,44" fill="#0284c7" />
          <ellipse cx="35" cy="32" rx="21" ry="14" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" />
          <circle cx="46" cy="29" r="3" fill="#0f172a" />
          <circle cx="47" cy="28" r="1" fill="#ffffff" />
          <path d="M30 22 Q34 32 30 42" stroke="#0284c7" strokeWidth="2.2" fill="none" />
        </svg>
      );
    case 'flower':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="18" r="10" fill="#f472b6" />
          <circle cx="46" cy="28" r="10" fill="#ec4899" />
          <circle cx="40" cy="44" r="10" fill="#f472b6" />
          <circle cx="24" cy="44" r="10" fill="#ec4899" />
          <circle cx="18" cy="28" r="10" fill="#f472b6" />
          <circle cx="32" cy="32" r="9" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
        </svg>
      );
    case 'apple':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 18 C22 14 12 22 14 36 C16 48 24 56 32 53 C40 56 48 48 50 36 C52 22 42 14 32 18 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="2.5" />
          <path d="M32 18 L34 9" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          <path d="M34 11 Q44 6 46 14 Q38 18 34 11 Z" fill="#16a34a" />
          <ellipse cx="23" cy="28" rx="3.5" ry="6" fill="#fca5a5" opacity="0.7" />
        </svg>
      );
  }
}

function renderSceneSvg(key) {
  switch (key) {
    case 'apple':
    case 'mango':
    case 'star':
    case 'ball':
    case 'pencil':
    case 'fish':
    case 'flower':
      return renderMiniItem(key, 96);

    case 'banana':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M22 64 C36 74 66 64 74 28 C76 22 72 18 68 22 C58 46 40 54 24 54 C18 54 17 60 22 64 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
          <path d="M70 21 L75 15" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'orange':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="48" cy="52" r="28" fill="#fb923c" stroke="#c2410c" strokeWidth="3" />
          <path d="M48 24 L48 16" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M48 18 Q62 12 66 22 Q56 26 48 18 Z" fill="#16a34a" />
          <circle cx="38" cy="42" r="2.5" fill="#fed7aa" />
          <circle cx="34" cy="50" r="2" fill="#fed7aa" />
        </svg>
      );

    case 'cat':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <polygon points="24,42 26,18 42,32" fill="#fb923c" stroke="#9a3412" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="72,42 70,18 54,32" fill="#fb923c" stroke="#9a3412" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="48" cy="52" r="26" fill="#fdba74" stroke="#9a3412" strokeWidth="2.5" />
          <circle cx="39" cy="48" r="3.5" fill="#0f172a" />
          <circle cx="57" cy="48" r="3.5" fill="#0f172a" />
          <polygon points="48,54 44,58 52,58" fill="#ec4899" />
          <path d="M42 62 Q48 67 54 62" stroke="#9a3412" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <line x1="16" y1="54" x2="32" y2="56" stroke="#9a3412" strokeWidth="2" />
          <line x1="16" y1="60" x2="32" y2="60" stroke="#9a3412" strokeWidth="2" />
          <line x1="80" y1="54" x2="64" y2="56" stroke="#9a3412" strokeWidth="2" />
          <line x1="80" y1="60" x2="64" y2="60" stroke="#9a3412" strokeWidth="2" />
        </svg>
      );

    case 'dog':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <ellipse cx="22" cy="52" rx="10" ry="20" fill="#92400e" />
          <ellipse cx="74" cy="52" rx="10" ry="20" fill="#92400e" />
          <circle cx="48" cy="50" r="26" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
          <ellipse cx="48" cy="58" rx="14" ry="11" fill="#fef3c7" />
          <circle cx="38" cy="44" r="3.5" fill="#0f172a" />
          <circle cx="58" cy="44" r="3.5" fill="#0f172a" />
          <ellipse cx="48" cy="54" rx="5.5" ry="4" fill="#0f172a" />
          <path d="M43 62 Q48 67 53 62" stroke="#78350f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'bird':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <ellipse cx="46" cy="54" rx="24" ry="18" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2.5" />
          <circle cx="64" cy="38" r="13" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2.5" />
          <polygon points="76,36 88,40 76,44" fill="#f59e0b" />
          <circle cx="67" cy="36" r="2.8" fill="#0f172a" />
          <path d="M36 52 Q46 40 58 54 Q46 62 36 52 Z" fill="#1d4ed8" />
          <polygon points="22,52 10,44 12,60" fill="#1d4ed8" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <ellipse cx="30" cy="40" rx="18" ry="16" fill="#c084fc" stroke="#7e22ce" strokeWidth="2.5" />
          <ellipse cx="66" cy="40" rx="18" ry="16" fill="#c084fc" stroke="#7e22ce" strokeWidth="2.5" />
          <ellipse cx="34" cy="62" rx="13" ry="12" fill="#f472b6" stroke="#be185d" strokeWidth="2.5" />
          <ellipse cx="62" cy="62" rx="13" ry="12" fill="#f472b6" stroke="#be185d" strokeWidth="2.5" />
          <rect x="44" y="28" width="8" height="44" rx="4" fill="#1e293b" />
          <path d="M46 28 Q40 16 34 18" stroke="#1e293b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M50 28 Q56 16 62 18" stroke="#1e293b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'sun':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="48"
              y1="10"
              x2="48"
              y2="20"
              stroke="#f59e0b"
              strokeWidth="4.5"
              strokeLinecap="round"
              transform={`rotate(${deg} 48 48)`}
            />
          ))}
          <circle cx="48" cy="48" r="22" fill="#fde047" stroke="#eab308" strokeWidth="3" />
          <circle cx="41" cy="44" r="2.5" fill="#92400e" />
          <circle cx="55" cy="44" r="2.5" fill="#92400e" />
          <path d="M41 53 Q48 59 55 53" stroke="#92400e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'moon':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M58 18 A28 28 0 1 0 74 68 A22 22 0 1 1 58 18 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
          <circle cx="68" cy="30" r="3" fill="#6366f1" />
          <circle cx="78" cy="44" r="2" fill="#6366f1" />
        </svg>
      );

    case 'rain':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M26 52 H70 A14 14 0 0 0 70 24 A18 18 0 0 0 36 20 A14 14 0 0 0 26 52 Z" fill="#94a3b8" stroke="#475569" strokeWidth="2.5" />
          <path d="M32 62 L28 76" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
          <path d="M48 62 L44 76" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
          <path d="M64 62 L60 76" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'rainbow':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M12 68 A36 36 0 0 1 84 68" fill="none" stroke="#ef4444" strokeWidth="7" strokeLinecap="round" />
          <path d="M19 68 A29 29 0 0 1 77 68" fill="none" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" />
          <path d="M26 68 A22 22 0 0 1 70 68" fill="none" stroke="#22c55e" strokeWidth="7" strokeLinecap="round" />
          <path d="M33 68 A15 15 0 0 1 63 68" fill="none" stroke="#3b82f6" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'plant':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <rect x="18" y="70" width="60" height="14" rx="6" fill="#92400e" />
          <path d="M48 70 L48 34" stroke="#15803d" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M48 54 Q26 48 26 34 Q42 34 48 54 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2.2" />
          <path d="M48 46 Q70 40 70 26 Q54 26 48 46 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2.2" />
          <path d="M48 70 L40 82 M48 70 L48 83 M48 70 L56 82" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'tree':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <rect x="41" y="54" width="14" height="30" rx="3" fill="#92400e" />
          <circle cx="48" cy="36" r="22" fill="#16a34a" />
          <circle cx="32" cy="46" r="15" fill="#22c55e" />
          <circle cx="64" cy="46" r="15" fill="#22c55e" />
        </svg>
      );

    case 'water':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M48 14 C48 14 22 46 22 62 A26 26 0 0 0 74 62 C74 46 48 14 48 14 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="3" />
          <path d="M35 60 A12 12 0 0 0 46 74" stroke="#e0f2fe" strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'earth':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="48" cy="48" r="32" fill="#38bdf8" stroke="#0369a1" strokeWidth="3" />
          <path d="M36 24 C46 26 52 34 46 44 C40 50 42 64 34 70 C24 62 22 42 36 24 Z" fill="#22c55e" />
          <path d="M56 34 C66 36 72 48 64 58 C56 58 52 46 56 34 Z" fill="#16a34a" />
        </svg>
      );

    case 'heart':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M48 80 C48 80 14 58 14 34 A18 18 0 0 1 48 26 A18 18 0 0 1 82 34 C82 58 48 80 48 80 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="3" />
        </svg>
      );

    case 'book':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M14 24 Q32 20 48 28 L48 76 Q32 68 14 72 Z" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2.5" />
          <path d="M82 24 Q64 20 48 28 L48 76 Q64 68 82 72 Z" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2.5" />
          <line x1="22" y1="38" x2="40" y2="40" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="22" y1="48" x2="40" y2="50" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="56" y1="40" x2="74" y2="38" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'school':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <polygon points="14,44 48,18 82,44" fill="#dc2626" stroke="#991b1b" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="20" y="44" width="56" height="36" fill="#fef3c7" stroke="#b45309" strokeWidth="2.5" />
          <rect x="41" y="58" width="14" height="22" fill="#92400e" />
          <rect x="26" y="52" width="10" height="10" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.5" />
          <rect x="60" y="52" width="10" height="10" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.5" />
        </svg>
      );

    case 'clock':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="48" cy="48" r="32" fill="#ffffff" stroke="#1d4ed8" strokeWidth="4" />
          <circle cx="48" cy="48" r="3.5" fill="#0f172a" />
          <line x1="48" y1="48" x2="48" y2="26" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="48" y1="48" x2="64" y2="48" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
          <circle cx="48" cy="21" r="2" fill="#64748b" />
          <circle cx="75" cy="48" r="2" fill="#64748b" />
          <circle cx="48" cy="75" r="2" fill="#64748b" />
          <circle cx="21" cy="48" r="2" fill="#64748b" />
        </svg>
      );

    case 'car':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M22 50 L30 32 H66 L74 50 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
          <rect x="14" y="48" width="68" height="20" rx="6" fill="#dc2626" stroke="#991b1b" strokeWidth="2.5" />
          <rect x="33" y="36" width="13" height="11" rx="2" fill="#bfdbfe" />
          <rect x="50" y="36" width="13" height="11" rx="2" fill="#bfdbfe" />
          <circle cx="29" cy="68" r="9" fill="#1e293b" />
          <circle cx="29" cy="68" r="4" fill="#cbd5e1" />
          <circle cx="67" cy="68" r="9" fill="#1e293b" />
          <circle cx="67" cy="68" r="4" fill="#cbd5e1" />
        </svg>
      );

    case 'house':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <polygon points="16,46 48,18 80,46" fill="#ea580c" stroke="#9a3412" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="24" y="46" width="48" height="34" fill="#ffedd5" stroke="#c2410c" strokeWidth="2.5" />
          <rect x="42" y="58" width="12" height="22" fill="#9a3412" />
          <rect x="29" y="53" width="9" height="9" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" />
          <rect x="58" y="53" width="9" height="9" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" />
        </svg>
      );

    case 'computer':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <rect x="16" y="20" width="64" height="44" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="22" y="26" width="52" height="32" rx="2" fill="#38bdf8" />
          <rect x="41" y="64" width="14" height="10" fill="#64748b" />
          <rect x="28" y="74" width="40" height="6" rx="3" fill="#475569" />
        </svg>
      );

    case 'cup':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M24 30 H64 V64 A14 14 0 0 1 50 78 H38 A14 14 0 0 1 24 64 Z" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="3" />
          <path d="M64 38 H72 A8 8 0 0 1 72 56 H64" fill="none" stroke="#1d4ed8" strokeWidth="4" />
        </svg>
      );

    case 'circle':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="48" cy="48" r="30" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="4" />
        </svg>
      );

    case 'square':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <rect x="20" y="20" width="56" height="56" rx="4" fill="#22c55e" stroke="#15803d" strokeWidth="4" />
        </svg>
      );

    case 'triangle':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <polygon points="48,16 80,76 16,76" fill="#f59e0b" stroke="#b45309" strokeWidth="4" strokeLinejoin="round" />
        </svg>
      );

    case 'ghana_flag':
      return (
        <svg width="112" height="78" viewBox="0 0 112 78" aria-hidden="true">
          <rect x="2" y="2" width="108" height="24.6" fill="#ce1126" />
          <rect x="2" y="26.6" width="108" height="24.6" fill="#fcd116" />
          <rect x="2" y="51.2" width="108" height="24.8" fill="#006b3f" />
          <polygon points="56,28 59.5,37 69,37 61.5,42.5 64.5,51 56,45.8 47.5,51 50.5,42.5 43,37 52.5,37" fill="#0f172a" />
          <rect x="2" y="2" width="108" height="74" rx="4" fill="none" stroke="#334155" strokeWidth="2.5" />
        </svg>
      );

    case 'drum':
      return (
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M24 24 H72 L64 76 H32 Z" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
          <ellipse cx="48" cy="24" rx="24" ry="8" fill="#fef3c7" stroke="#78350f" strokeWidth="2.5" />
          <path d="M28 32 L38 74 M48 32 L48 74 M68 32 L58 74" stroke="#fde68a" strokeWidth="2.5" />
        </svg>
      );

    default:
      return null;
  }
}

/**
 * Infers a matching visual key from question text or spelling word
 * when a structured visual key isn't already provided.
 */
export function inferVisualFromText(text = '') {
  const lower = String(text || '').toLowerCase();
  if (!lower) return '';

  // Check simple math expressions first (e.g., "3 + 4", "7 - 2", "3 × 4")
  const mathMatch = lower.match(/\b(\d{1,2})\s*([+\-−×x*])\s*(\d{1,2})\b/);
  if (mathMatch) {
    const a = Number(mathMatch[1]);
    const rawOp = mathMatch[2];
    const b = Number(mathMatch[3]);
    const op = rawOp === '−' ? '-' : rawOp === 'x' || rawOp === '*' ? '×' : rawOp;
    if (op === '+' && a <= 10 && b <= 10) return `count:apple:${a}:+:${b}`;
    if (op === '-' && a <= 12 && b < a) return `count:mango:${a}:-:${b}`;
    if (op === '×' && a <= 5 && b <= 6) return `count:star:${a}:×:${b}`;
  }

  const keywordMap = [
    ['ghana_flag', ['ghana flag', 'flag of ghana', 'black star', 'red, gold', 'red, yellow']],
    ['butterfly', ['butterfly', 'caterpillar']],
    ['triangle', ['triangle', '3 sides', 'three sides']],
    ['square', ['square', '4 equal sides', 'four equal sides']],
    ['circle', ['circle', 'round shape']],
    ['computer', ['computer', 'monitor', 'keyboard', 'laptop', 'ict']],
    ['rainbow', ['rainbow']],
    ['plant', ['plant', 'roots', 'leaf', 'leaves', 'photosynthesis', 'soil']],
    ['tree', ['tree', 'forest']],
    ['flower', ['flower', 'petal']],
    ['mango', ['mango', 'mangoes']],
    ['banana', ['banana', 'bananas']],
    ['orange', ['orange', 'oranges']],
    ['apple', ['apple', 'apples']],
    ['school', ['school', 'classroom', 'teacher']],
    ['pencil', ['pencil', 'write']],
    ['book', ['book', 'books', 'read']],
    ['clock', ['clock', 'time', 'o\'clock', 'hour']],
    ['house', ['house', 'home', 'roof']],
    ['water', ['water', 'drink', 'liquid', 'river']],
    ['earth', ['earth', 'planet', 'world']],
    ['heart', ['heart', 'blood']],
    ['rain', ['rain', 'cloud', 'umbrella']],
    ['moon', ['moon', 'night']],
    ['sun', ['sun', 'sunlight', 'daytime', 'bright']],
    ['fish', ['fish', 'swim', 'gills']],
    ['bird', ['bird', 'wings', 'feathers', 'fly']],
    ['cat', ['cat', 'kitten', 'meow']],
    ['dog', ['dog', 'puppy', 'bark']],
    ['ball', ['ball', 'football', 'kick']],
    ['car', ['car', 'bus', 'wheel', 'road']],
    ['drum', ['drum', 'music']],
    ['star', ['star', 'stars']],
    ['cup', ['cup', 'mug']],
  ];

  for (const [key, words] of keywordMap) {
    if (words.some((w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower))) {
      return key;
    }
  }
  return '';
}

/**
 * Renders either a counting math scene (`count:<item>:<a>:<op>:<b>`)
 * or a correlated concept/object SVG illustration (`<key>`).
 */
export default function QuestionVisual({ visual, compact = false }) {
  if (!visual) return null;

  const str = String(visual).trim();

  // 1. Visual Math Counting Scene: count:<item>:<a>:<op>:<b>
  if (str.startsWith('count:')) {
    const [, rawItem, rawA, rawOp, rawB] = str.split(':');
    const item = COUNT_ITEMS.includes(rawItem) ? rawItem : 'apple';
    const a = Math.min(12, Math.max(1, Number(rawA) || 0));
    const b = Math.min(12, Math.max(0, Number(rawB) || 0));
    const op = rawOp === '−' ? '-' : rawOp;
    const itemSize = compact ? 24 : 28;

    if (op === '+') {
      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '0.65rem',
            padding: compact ? '0.65rem 0.75rem' : '0.85rem 1rem',
            borderRadius: '14px',
            backgroundColor: '#f8fafc',
            border: '2px dashed #cbd5e1',
            marginBottom: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '170px', justifyContent: 'center', backgroundColor: '#ffffff', padding: '0.4rem 0.55rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            {Array.from({ length: a }).map((_, i) => (
              <span key={`a-${i}`} style={{ display: 'inline-flex' }}>{renderMiniItem(item, itemSize)}</span>
            ))}
          </div>
          <span style={{ fontSize: '1.35rem', fontWeight: 900, color: '#1d4ed8' }}>+</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '170px', justifyContent: 'center', backgroundColor: '#ffffff', padding: '0.4rem 0.55rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            {Array.from({ length: b }).map((_, i) => (
              <span key={`b-${i}`} style={{ display: 'inline-flex' }}>{renderMiniItem(item, itemSize)}</span>
            ))}
          </div>
        </div>
      );
    }

    if (op === '-') {
      return (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: compact ? '0.65rem 0.75rem' : '0.85rem 1rem',
            borderRadius: '14px',
            backgroundColor: '#fffbeb',
            border: '2px dashed #fcd34d',
            marginBottom: '0.85rem',
          }}
        >
          {Array.from({ length: a }).map((_, i) => {
            const crossed = i >= a - b;
            return (
              <span
                key={`s-${i}`}
                style={{
                  position: 'relative',
                  display: 'inline-flex',
                  opacity: crossed ? 0.35 : 1,
                }}
              >
                {renderMiniItem(item, itemSize)}
                {crossed && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#dc2626',
                      fontWeight: 900,
                      fontSize: '1.35rem',
                      lineHeight: 1,
                    }}
                  >
                    ✕
                  </span>
                )}
              </span>
            );
          })}
        </div>
      );
    }

    if (op === '×') {
      const groups = Math.min(5, a);
      const perGroup = Math.min(6, b);
      return (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.55rem',
            padding: compact ? '0.65rem 0.75rem' : '0.85rem 1rem',
            borderRadius: '14px',
            backgroundColor: '#f0fdf4',
            border: '2px dashed #86efac',
            marginBottom: '0.85rem',
          }}
        >
          {Array.from({ length: groups }).map((_, gIdx) => (
            <div
              key={`g-${gIdx}`}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '3px',
                maxWidth: '94px',
                justifyContent: 'center',
                padding: '0.35rem 0.45rem',
                borderRadius: '10px',
                backgroundColor: '#ffffff',
                border: '1.5px solid #86efac',
              }}
            >
              {Array.from({ length: perGroup }).map((__, iIdx) => (
                <span key={`gi-${iIdx}`} style={{ display: 'inline-flex' }}>
                  {renderMiniItem(item, compact ? 20 : 22)}
                </span>
              ))}
            </div>
          ))}
        </div>
      );
    }

    return null;
  }

  // 2. Named Scene Illustration
  const svg = renderSceneSvg(str.toLowerCase());
  if (!svg) return null;
  const meta = SCENE_META[str.toLowerCase()] || { bg: '#f8fafc', border: '#cbd5e1' };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: compact ? '0.7rem' : '0.95rem',
        borderRadius: '14px',
        backgroundColor: meta.bg,
        border: `2px solid ${meta.border}`,
        marginBottom: '0.9rem',
      }}
    >
      {svg}
    </div>
  );
}
