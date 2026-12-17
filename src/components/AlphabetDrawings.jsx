import React from 'react';

/**
 * Colorful, kid-friendly hand-drawn SVG illustrations for all 26 A–Z examples
 * in B1.01 (Apple, Ball, Cat, Dog, Egg, Fish, Goat, Hen, Ink, Jug, Kite, Lion,
 * Mango, Nest, Orange, Pencil, Queen, Rain, Sun, Tree, Umbrella, Van, Water,
 * Xylophone, Yam, Zebra).
 */
export default function AlphabetDrawing({ letter, size = 76 }) {
  const key = String(letter || 'A').toUpperCase();

  const renderArt = () => {
    switch (key) {
      case 'A': // Apple
        return (
          <>
            <path d="M50 28 C34 26 22 40 24 58 C26 76 38 86 50 82 C62 86 74 76 76 58 C78 40 66 26 50 28 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
            <path d="M50 28 C50 18 55 12 60 11" fill="none" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            <path d="M53 20 C62 12 72 15 70 24 C63 26 56 24 53 20 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2.5" />
            <ellipse cx="38" cy="46" rx="5" ry="9" fill="#fca5a5" opacity="0.65" transform="rotate(-15 38 46)" />
          </>
        );
      case 'B': // Ball
        return (
          <>
            <circle cx="50" cy="50" r="34" fill="#ffffff" stroke="#1e293b" strokeWidth="3.5" />
            <polygon points="50,34 62,43 57,57 43,57 38,43" fill="#1e293b" />
            <path d="M50 34 L50 16 M62 43 L80 38 M57 57 L70 76 M43 57 L30 76 M38 43 L20 38" stroke="#1e293b" strokeWidth="3" />
            <path d="M36 19 C45 15 55 15 64 19 L50 24 Z" fill="#2563eb" opacity="0.85" />
            <path d="M77 32 C84 42 84 54 79 64 L71 53 Z" fill="#2563eb" opacity="0.85" />
            <path d="M23 32 C16 42 16 54 21 64 L29 53 Z" fill="#2563eb" opacity="0.85" />
          </>
        );
      case 'C': // Cat
        return (
          <>
            <polygon points="24,42 26,18 44,30" fill="#fb923c" stroke="#9a3412" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="76,42 74,18 56,30" fill="#fb923c" stroke="#9a3412" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="28,36 29,24 39,31" fill="#fed7aa" />
            <polygon points="72,36 71,24 61,31" fill="#fed7aa" />
            <ellipse cx="50" cy="56" rx="28" ry="25" fill="#fb923c" stroke="#9a3412" strokeWidth="3" />
            <circle cx="39" cy="52" r="4.5" fill="#1e293b" />
            <circle cx="61" cy="52" r="4.5" fill="#1e293b" />
            <circle cx="37.5" cy="50.5" r="1.5" fill="#ffffff" />
            <circle cx="59.5" cy="50.5" r="1.5" fill="#ffffff" />
            <polygon points="46,60 54,60 50,65" fill="#f43f5e" />
            <path d="M50 65 Q45 71 41 68 M50 65 Q55 71 59 68" fill="none" stroke="#7c2d12" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M16 56 L30 58 M16 64 L30 63 M84 56 L70 58 M84 64 L70 63" stroke="#7c2d12" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'D': // Dog
        return (
          <>
            <ellipse cx="22" cy="52" rx="10" ry="22" fill="#92400e" stroke="#451a03" strokeWidth="3" transform="rotate(14 22 52)" />
            <ellipse cx="78" cy="52" rx="10" ry="22" fill="#92400e" stroke="#451a03" strokeWidth="3" transform="rotate(-14 78 52)" />
            <ellipse cx="50" cy="54" rx="27" ry="25" fill="#d97706" stroke="#451a03" strokeWidth="3" />
            <ellipse cx="50" cy="64" rx="15" ry="11" fill="#fde68a" />
            <circle cx="39" cy="48" r="4.5" fill="#1e293b" />
            <circle cx="61" cy="48" r="4.5" fill="#1e293b" />
            <ellipse cx="50" cy="59" rx="6" ry="4.5" fill="#1e293b" />
            <path d="M50 63 L50 69 M44 70 Q50 75 56 70" fill="none" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M46 72 Q50 81 54 72 Z" fill="#f43f5e" />
          </>
        );
      case 'E': // Egg
        return (
          <>
            <ellipse cx="50" cy="83" rx="22" ry="5" fill="#cbd5e1" />
            <path d="M50 15 C68 15 76 42 76 60 C76 76 65 84 50 84 C35 84 24 76 24 60 C24 42 32 15 50 15 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="3.5" />
            <ellipse cx="40" cy="40" rx="6" ry="11" fill="#ffffff" opacity="0.85" transform="rotate(-14 40 40)" />
            <circle cx="58" cy="58" r="3" fill="#f59e0b" opacity="0.45" />
            <circle cx="63" cy="66" r="2" fill="#f59e0b" opacity="0.45" />
          </>
        );
      case 'F': // Fish
        return (
          <>
            <polygon points="70,50 89,33 89,67" fill="#0ea5e9" stroke="#0369a1" strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="45" cy="50" rx="29" ry="20" fill="#38bdf8" stroke="#0369a1" strokeWidth="3" />
            <path d="M42 31 Q52 20 60 32" fill="#0284c7" stroke="#0369a1" strokeWidth="2.5" />
            <path d="M46 69 Q54 78 60 68" fill="#0284c7" stroke="#0369a1" strokeWidth="2.5" />
            <circle cx="29" cy="45" r="4.5" fill="#ffffff" />
            <circle cx="28" cy="45" r="2.5" fill="#0f172a" />
            <path d="M18 54 Q24 58 28 54" fill="none" stroke="#0369a1" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M45 38 Q51 50 45 62 M55 40 Q60 50 55 60" fill="none" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'G': // Goat
        return (
          <>
            <path d="M38 30 Q30 14 22 18" fill="none" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
            <path d="M62 30 Q70 14 78 18" fill="none" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="22" cy="42" rx="11" ry="5" fill="#d6d3d1" stroke="#57534e" strokeWidth="2.5" transform="rotate(-18 22 42)" />
            <ellipse cx="78" cy="42" rx="11" ry="5" fill="#d6d3d1" stroke="#57534e" strokeWidth="2.5" transform="rotate(18 78 42)" />
            <path d="M30 34 C30 24 70 24 70 34 L65 68 C63 76 37 76 35 68 Z" fill="#f5f5f4" stroke="#57534e" strokeWidth="3" />
            <path d="M43 74 L50 88 L57 74 Z" fill="#a8a29e" stroke="#57534e" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="40" cy="48" r="3.8" fill="#1e293b" />
            <circle cx="60" cy="48" r="3.8" fill="#1e293b" />
            <path d="M45 63 L50 67 L55 63" fill="none" stroke="#57534e" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'H': // Hen
        return (
          <>
            <path d="M40 24 C40 16 48 16 49 22 C52 15 60 17 58 24 C63 20 68 25 63 31" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
            <ellipse cx="52" cy="60" rx="27" ry="21" fill="#fef3c7" stroke="#b45309" strokeWidth="3" />
            <circle cx="48" cy="39" r="15" fill="#fef3c7" stroke="#b45309" strokeWidth="3" />
            <polygon points="34,38 22,43 34,46" fill="#f59e0b" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="43" cy="36" r="3.2" fill="#1e293b" />
            <path d="M44 58 Q56 50 67 60 Q56 70 44 58 Z" fill="#fde68a" stroke="#b45309" strokeWidth="2.5" />
            <path d="M44 80 L44 90 M58 80 L58 90" stroke="#d97706" strokeWidth="3.5" strokeLinecap="round" />
          </>
        );
      case 'I': // Ink bottle
        return (
          <>
            <rect x="37" y="16" width="26" height="14" rx="4" fill="#1e293b" />
            <rect x="41" y="30" width="18" height="9" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
            <path d="M26 46 C26 40 34 38 50 38 C66 38 74 40 74 46 L76 78 C76 83 71 86 65 86 L35 86 C29 86 24 83 24 78 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3" />
            <rect x="33" y="53" width="34" height="20" rx="4" fill="#ffffff" stroke="#1e3a8a" strokeWidth="2" />
            <path d="M41 63 L59 63 M44 68 L56 68" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'J': // Jug
        return (
          <>
            <path d="M64 36 C82 36 84 68 65 68" fill="none" stroke="#0369a1" strokeWidth="6" strokeLinecap="round" />
            <path d="M32 26 L66 26 L62 36 C71 45 73 66 64 82 L36 82 C27 66 29 45 38 36 L26 28 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="3" strokeLinejoin="round" />
            <path d="M35 55 Q50 61 65 55" fill="none" stroke="#bae6fd" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M37 67 Q50 73 63 67" fill="none" stroke="#bae6fd" strokeWidth="3.5" strokeLinecap="round" />
          </>
        );
      case 'K': // Kite
        return (
          <>
            <path d="M50 72 Q58 82 48 88 Q42 93 52 96" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="50,12 78,42 50,74 22,42" fill="#facc15" stroke="#a16207" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="50,12 78,42 50,42" fill="#ef4444" />
            <polygon points="50,42 22,42 50,74" fill="#3b82f6" />
            <path d="M50 12 L50 74 M22 42 L78 42" stroke="#ffffff" strokeWidth="2.5" />
            <polygon points="44,82 54,84 48,90" fill="#ef4444" />
          </>
        );
      case 'L': // Lion
        return (
          <>
            <circle cx="50" cy="50" r="34" fill="#c2410c" stroke="#7c2d12" strokeWidth="3" strokeDasharray="10 4" />
            <circle cx="50" cy="50" r="24" fill="#fbbf24" stroke="#92400e" strokeWidth="3" />
            <circle cx="33" cy="31" r="7" fill="#fbbf24" stroke="#92400e" strokeWidth="2.5" />
            <circle cx="67" cy="31" r="7" fill="#fbbf24" stroke="#92400e" strokeWidth="2.5" />
            <circle cx="41" cy="46" r="3.8" fill="#1e293b" />
            <circle cx="59" cy="46" r="3.8" fill="#1e293b" />
            <polygon points="45,54 55,54 50,60" fill="#7c2d12" />
            <path d="M50 60 Q45 66 41 63 M50 60 Q55 66 59 63" fill="none" stroke="#7c2d12" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'M': // Mango
        return (
          <>
            <path d="M55 24 C74 26 80 48 70 68 C61 84 36 86 28 74 C21 63 26 42 38 30 C44 24 49 23 55 24 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="3" />
            <path d="M38 30 C52 24 68 34 71 50 C63 42 50 38 38 30 Z" fill="#ef4444" opacity="0.65" />
            <path d="M50 24 C50 16 54 12 58 11" fill="none" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M52 19 C64 13 75 18 71 26 C63 27 56 24 52 19 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2.5" />
          </>
        );
      case 'N': // Nest with eggs
        return (
          <>
            <ellipse cx="42" cy="48" rx="9" ry="12" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
            <ellipse cx="58" cy="48" rx="9" ry="12" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
            <path d="M18 54 C18 76 32 84 50 84 C68 84 82 76 82 54 C68 62 32 62 18 54 Z" fill="#b45309" stroke="#78350f" strokeWidth="3" />
            <path d="M24 63 Q50 72 76 63 M28 73 Q50 80 72 73" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'O': // Orange
        return (
          <>
            <circle cx="50" cy="54" r="30" fill="#f97316" stroke="#c2410c" strokeWidth="3" />
            <path d="M50 24 L50 15" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            <path d="M51 20 C61 13 71 16 69 24 C62 26 55 24 51 20 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2.5" />
            <circle cx="38" cy="46" r="2" fill="#fed7aa" />
            <circle cx="44" cy="40" r="2" fill="#fed7aa" />
            <circle cx="35" cy="55" r="2" fill="#fed7aa" />
            <circle cx="62" cy="60" r="2" fill="#ea580c" />
            <circle cx="58" cy="68" r="2" fill="#ea580c" />
          </>
        );
      case 'P': // Pencil
        return (
          <>
            <g transform="rotate(-35 50 50)">
              <rect x="40" y="16" width="20" height="12" rx="4" fill="#f472b6" stroke="#be185d" strokeWidth="2.5" />
              <rect x="40" y="27" width="20" height="7" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
              <rect x="40" y="34" width="20" height="36" fill="#facc15" stroke="#a16207" strokeWidth="2.5" />
              <polygon points="40,70 60,70 50,88" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.5" strokeLinejoin="round" />
              <polygon points="47,82 53,82 50,88" fill="#1e293b" />
            </g>
          </>
        );
      case 'Q': // Queen crown
        return (
          <>
            <polygon points="18,74 14,34 34,52 50,24 66,52 86,34 82,74" fill="#facc15" stroke="#a16207" strokeWidth="3" strokeLinejoin="round" />
            <rect x="18" y="70" width="64" height="10" rx="4" fill="#eab308" stroke="#a16207" strokeWidth="2.5" />
            <circle cx="14" cy="31" r="4.5" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <circle cx="50" cy="21" r="5.5" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2" />
            <circle cx="86" cy="31" r="4.5" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <circle cx="50" cy="58" r="5" fill="#ec4899" />
          </>
        );
      case 'R': // Rain cloud
        return (
          <>
            <path d="M28 54 C18 54 14 42 22 35 C22 23 38 18 48 25 C56 17 74 22 75 35 C84 38 84 54 72 54 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="3" strokeLinejoin="round" />
            <path d="M32 64 L27 78 M46 64 L41 82 M60 64 L55 78 M72 64 L67 80" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case 'S': // Sun
        return (
          <>
            <g stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round">
              <line x1="50" y1="10" x2="50" y2="20" />
              <line x1="50" y1="80" x2="50" y2="90" />
              <line x1="10" y1="50" x2="20" y2="50" />
              <line x1="80" y1="50" x2="90" y2="50" />
              <line x1="22" y1="22" x2="29" y2="29" />
              <line x1="71" y1="71" x2="78" y2="78" />
              <line x1="78" y1="22" x2="71" y2="29" />
              <line x1="29" y1="71" x2="22" y2="78" />
            </g>
            <circle cx="50" cy="50" r="23" fill="#fde047" stroke="#d97706" strokeWidth="3" />
            <circle cx="42" cy="46" r="2.8" fill="#92400e" />
            <circle cx="58" cy="46" r="2.8" fill="#92400e" />
            <path d="M42 56 Q50 63 58 56" fill="none" stroke="#92400e" strokeWidth="2.8" strokeLinecap="round" />
          </>
        );
      case 'T': // Tree
        return (
          <>
            <rect x="42" y="56" width="16" height="32" rx="4" fill="#92400e" stroke="#451a03" strokeWidth="3" />
            <circle cx="50" cy="36" r="22" fill="#22c55e" stroke="#15803d" strokeWidth="3" />
            <circle cx="32" cy="46" r="16" fill="#22c55e" stroke="#15803d" strokeWidth="3" />
            <circle cx="68" cy="46" r="16" fill="#22c55e" stroke="#15803d" strokeWidth="3" />
            <circle cx="50" cy="44" r="18" fill="#22c55e" />
            <circle cx="40" cy="38" r="3.5" fill="#ef4444" />
            <circle cx="60" cy="44" r="3.5" fill="#ef4444" />
          </>
        );
      case 'U': // Umbrella
        return (
          <>
            <path d="M50 18 L50 76 C50 84 62 84 62 76" fill="none" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M16 52 C18 26 82 26 84 52 Q72 44 62 52 Q50 44 38 52 Q27 44 16 52 Z" fill="#8b5cf6" stroke="#5b21b6" strokeWidth="3" strokeLinejoin="round" />
            <path d="M50 26 C40 34 38 44 38 52 M50 26 C60 34 62 44 62 52" fill="none" stroke="#ddd6fe" strokeWidth="2.5" />
          </>
        );
      case 'V': // Van
        return (
          <>
            <path d="M14 66 L14 40 C14 35 18 32 24 32 L62 32 L78 46 L86 50 L86 66 Z" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="3" strokeLinejoin="round" />
            <rect x="22" y="38" width="18" height="14" rx="3" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="2" />
            <polygon points="46,38 61,38 71,48 46,48" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="30" cy="68" r="9.5" fill="#1e293b" />
            <circle cx="30" cy="68" r="4" fill="#cbd5e1" />
            <circle cx="70" cy="68" r="9.5" fill="#1e293b" />
            <circle cx="70" cy="68" r="4" fill="#cbd5e1" />
          </>
        );
      case 'W': // Water droplet
        return (
          <>
            <path d="M50 14 C50 14 24 44 24 62 C24 77 36 86 50 86 C64 86 76 77 76 62 C76 44 50 14 50 14 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M36 62 C36 70 41 75 47 76" fill="none" stroke="#e0f2fe" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case 'X': // Xylophone
        return (
          <>
            <line x1="16" y1="36" x2="84" y2="42" stroke="#78350f" strokeWidth="4" />
            <line x1="16" y1="68" x2="84" y2="62" stroke="#78350f" strokeWidth="4" />
            <rect x="18" y="24" width="11" height="54" rx="4" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <rect x="33" y="28" width="11" height="47" rx="4" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
            <rect x="48" y="31" width="11" height="41" rx="4" fill="#facc15" stroke="#a16207" strokeWidth="2" />
            <rect x="63" y="34" width="11" height="35" rx="4" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
            <rect x="78" y="37" width="10" height="29" rx="4" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="2" />
          </>
        );
      case 'Y': // Yam
        return (
          <>
            <path d="M22 66 C18 52 34 30 56 24 C72 20 82 28 78 44 C74 62 56 76 38 78 C29 79 24 73 22 66 Z" fill="#a16207" stroke="#451a03" strokeWidth="3" />
            <path d="M36 48 Q46 52 54 44 M46 62 Q58 64 66 56 M32 62 L38 58" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          </>
        );
      case 'Z': // Zebra
        return (
          <>
            <ellipse cx="50" cy="54" rx="26" ry="28" fill="#ffffff" stroke="#1e293b" strokeWidth="3" />
            <ellipse cx="32" cy="26" rx="7" ry="12" fill="#ffffff" stroke="#1e293b" strokeWidth="3" transform="rotate(-18 32 26)" />
            <ellipse cx="68" cy="26" rx="7" ry="12" fill="#ffffff" stroke="#1e293b" strokeWidth="3" transform="rotate(18 68 26)" />
            <path d="M26 42 L40 46 M74 42 L60 46 M24 54 L38 56 M76 54 L62 56 M46 27 L50 39 L54 27" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
            <circle cx="40" cy="48" r="3.5" fill="#1e293b" />
            <circle cx="60" cy="48" r="3.5" fill="#1e293b" />
            <ellipse cx="50" cy="69" rx="14" ry="10" fill="#334155" />
            <circle cx="44" cy="68" r="2.2" fill="#cbd5e1" />
            <circle cx="56" cy="68" r="2.2" fill="#cbd5e1" />
          </>
        );
      default:
        return <circle cx="50" cy="50" r="30" fill="#3b82f6" />;
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Example picture clue"
      style={{ display: 'block', flexShrink: 0 }}
    >
      {renderArt()}
    </svg>
  );
}
