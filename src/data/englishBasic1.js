// Basic 1 – Building the Foundation (English Language • Beginner Level)
// 18 structured progressive lessons (B1.01 – B1.18) + Basic 1 Mastery Project
// Every lesson has visual teaching cards and mandatory practice questions before moving on.

function shuffleOptions(correctText, distractors) {
  const correctStr = String(correctText).trim();
  const unique = [correctStr];
  for (const d of distractors) {
    const clean = String(d).trim();
    if (clean && !unique.includes(clean)) {
      unique.push(clean);
    }
    if (unique.length >= 4) break;
  }
  // Deterministic-feeling spread without mutating caller
  const opts = [...unique];
  for (let i = opts.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return {
    options: opts,
    answer: opts.indexOf(correctStr),
  };
}

function makePractice(question, correctText, distractors, explanation) {
  const { options, answer } = shuffleOptions(correctText, distractors);
  return {
    question,
    q: question,
    options,
    answer,
    explanation,
    hint: explanation,
  };
}

export const BASIC1_ENGLISH_META = {
  level: 1,
  title: 'Basic 1 – Building the Foundation',
  levelTag: 'Beginner Level',
  expectedOutcome:
    'The learner can recognise letters, pronounce simple words, read short sentences and write basic information.',
  masteryProjectSummary:
    'Read a short passage, answer simple questions, and write five meaningful sentences about yourself.',
};

export const BASIC1_ENGLISH_LESSONS = [
  {
    code: 'B1.01',
    title: 'Recognising the English alphabet (A–Z)',
    shortDesc: 'Watch the A–Z Alphabet Songs, identify letter cards, match big & small letters, sort A–Z, then trace!',
    icon: '🎬',
    accent: 'linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)',
    slides: [
      {
        badge: 'B1.01 • PART 1 OF 2',
        icon: '🔤',
        title: 'The 26 Letters of the Alphabet',
        body: 'The English alphabet has 26 letters in order, starting with A and ending with Z: A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y, Z.',
        teachIntro:
          'Welcome to your very first Basic 1 English lesson! The English alphabet has 26 letters from A to Z. Let us look at the start and end of the alphabet.',
        visualItems: [
          { emoji: '🍎', label: 'A – Apple', tag: '1st Letter', teachLine: 'A is the very first letter of the alphabet, like A for Apple.' },
          { emoji: '⚽', label: 'B – Ball', tag: '2nd Letter', teachLine: 'B comes right after A, like B for Ball.' },
          { emoji: '🐈', label: 'C – Cat', tag: '3rd Letter', teachLine: 'C comes after B, like C for Cat.' },
          { emoji: '🦓', label: 'Z – Zebra', tag: '26th Letter', teachLine: 'Z is the very last letter of the alphabet, like Z for Zebra.' },
        ],
        example: 'Alphabet order: A, B, C, D, E, F, G ... X, Y, Z.',
        teachOutro: 'Sing the A B C song slowly in your head! Now tap Quick Practice to answer your question.',
        tip: 'There are 26 letters in the English alphabet — A is first and Z is last.',
        check: makePractice(
          'Which letter comes right AFTER the letter D in the alphabet?',
          'E',
          ['C', 'F', 'B'],
          'Very good! In alphabetical order we say A, B, C, D, E — so E comes right after D.'
        ),
      },
      {
        badge: 'B1.01 • PART 2 OF 2',
        icon: '⭐',
        title: 'Vowels and Consonants in A–Z',
        body: 'Five special letters in the alphabet are called VOWELS: A, E, I, O, U. All the other 21 letters are called CONSONANTS.',
        teachIntro: 'Inside the 26 letters, five special letters are called vowels: A, E, I, O, and U!',
        visualItems: [
          { emoji: '🅰️', label: 'A, E', tag: 'Vowels', teachLine: 'A and E are vowels.' },
          { emoji: 'ℹ️', label: 'I, O, U', tag: 'Vowels', teachLine: 'I, O, and U are also vowels. Five vowels in all!' },
          { emoji: '📘', label: 'B, C, D', tag: 'Consonants', teachLine: 'Letters like B, C, and D are consonants.' },
          { emoji: '🇬🇭', label: 'G, H, N', tag: 'Consonants', teachLine: 'G, H, and N are consonants too.' },
        ],
        example: 'The 5 vowels are: A, E, I, O, U.',
        teachOutro: 'Count the five vowels on one hand: A, E, I, O, U! Let us do your Quick Practice.',
        tip: 'Hold up 5 fingers and name one vowel on each finger: A, E, I, O, U!',
        check: makePractice(
          'How many letters are in the English alphabet altogether?',
          '26',
          ['20', '24', '30'],
          'Spot on! The English alphabet has 26 letters from A to Z.'
        ),
      },
    ],
  },
  {
    code: 'B1.02',
    title: 'Phonemic awareness & letter sounds (A–Z)',
    shortDesc: 'Watch the ABC Phonics videos, then test your ability to identify A–Z letter sounds!',
    icon: '🎬',
    accent: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
    slides: [
      {
        badge: 'B1.02 • PART 1 OF 2',
        icon: '🔠',
        title: 'Big Letters (Uppercase) & Small Letters (Lowercase)',
        body: 'Every letter has two forms: a BIG uppercase (capital) letter like A, B, G and a SMALL lowercase letter like a, b, g.',
        teachIntro: 'Every letter in the alphabet has a big form and a small form. Big letters are uppercase, and small letters are lowercase.',
        visualItems: [
          { emoji: '🅰️', label: 'A and a', tag: 'Big & Small', teachLine: 'Big A and small a are the same letter!' },
          { emoji: '🅱️', label: 'B and b', tag: 'Big & Small', teachLine: 'Big B and small b belong together.' },
          { emoji: '🇬🇭', label: 'G and g', tag: 'Big & Small', teachLine: 'Big G starts Ghana, and small g is its lowercase partner.' },
          { emoji: '🥭', label: 'M and m', tag: 'Big & Small', teachLine: 'Big M and small m both make the mmm sound.' },
        ],
        example: 'Uppercase: K, O, F, I  →  Lowercase: k, o, f, i.',
        teachOutro: 'Look closely at how big letters and small letters match. Now try Quick Practice!',
        tip: 'We use an UPPERCASE letter at the start of a name (Kofi) and the start of a sentence.',
        check: makePractice(
          'Which small (lowercase) letter matches the big letter G?',
          'g',
          ['q', 'p', 'd'],
          'Very good! Lowercase "g" is the small partner of uppercase "G".'
        ),
      },
      {
        badge: 'B1.02 • PART 2 OF 2',
        icon: '✏️',
        title: 'When Do We Use Uppercase Letters?',
        body: 'Use an uppercase (capital) letter at the beginning of a person’s name, a place name, and the first word of a sentence.',
        teachIntro: 'When do we use big uppercase letters? At the start of names and at the start of every sentence!',
        visualItems: [
          { emoji: '👧🏾', label: 'Ama', tag: 'Capital A', teachLine: 'Ama starts with a big capital A.' },
          { emoji: '🏙️', label: 'Accra', tag: 'Capital A', teachLine: 'Accra is a city, so it starts with a big capital A.' },
          { emoji: '👦🏾', label: 'Kofi', tag: 'Capital K', teachLine: 'Kofi starts with a big capital K.' },
          { emoji: '🇬🇭', label: 'Ghana', tag: 'Capital G', teachLine: 'Ghana starts with a big capital G.' },
        ],
        example: 'Correct: "Ama lives in Ghana." (Big A and big G!)',
        teachOutro: 'Always start your own name with a big uppercase letter! Tap Quick Practice.',
        tip: 'Check the first letter of every name — it must be UPPERCASE!',
        check: makePractice(
          'Which pair shows the CORRECT uppercase and lowercase match?',
          'B and b',
          ['B and d', 'D and b', 'P and q'],
          'Well done! Big B matches small b.'
        ),
      },
    ],
  },
  {
    code: 'B1.03',
    title: 'Letter blending (CVC words)',
    shortDesc: 'Slide letter sounds together, blend to pick pictures, fill missing sounds, and build words!',
    icon: '🧩',
    accent: 'linear-gradient(135deg, #16a34a 0%, #10b981 100%)',
    slides: [
      {
        badge: 'B1.03 • PART 1 OF 2',
        icon: '🔊',
        title: 'Every Letter Makes a Sound',
        body: 'Letters have names AND sounds! Saying the letter sound helps us read new words clearly.',
        teachIntro: 'Every letter has its own special sound. Listen carefully to each letter sound!',
        visualItems: [
          { emoji: '🍎', label: 'a says /a/', tag: 'as in ant', teachLine: 'Letter a says a, a, ant, apple!' },
          { emoji: '⚽', label: 'b says /b/', tag: 'as in ball', teachLine: 'Letter b says b, b, ball, bag!' },
          { emoji: '🥭', label: 'm says /m/', tag: 'as in mango', teachLine: 'Letter m says mmm, mango, mat!' },
          { emoji: '☀️', label: 's says /s/', tag: 'as in sun', teachLine: 'Letter s says sss, sun, sit!' },
        ],
        example: 'Say the sounds aloud: /s/ for sun, /m/ for mango, /b/ for book.',
        teachOutro: 'Practice saying each letter sound clearly! Now tap Quick Practice.',
        tip: 'Keep consonant sounds short and crisp: say "/b/", not "buh"!',
        check: makePractice(
          'Which letter makes the /m/ sound at the start of "mango"?',
          'm',
          ['n', 'w', 'b'],
          'Very good! The letter "m" makes the /m/ sound in "mango".'
        ),
      },
      {
        badge: 'B1.03 • PART 2 OF 2',
        icon: '🗣️',
        title: 'Short Vowel Sounds (a, e, i, o, u)',
        body: 'The five vowels each have a short sound: a (cat), e (pen), i (sit), o (pot), u (cup).',
        teachIntro: 'Now let us hear the short sounds of our five vowels inside simple words.',
        visualItems: [
          { emoji: '🐈', label: 'a in cat', tag: 'Short a', teachLine: 'Short a says a, as in cat.' },
          { emoji: '🖊️', label: 'e in pen', tag: 'Short e', teachLine: 'Short e says eh, as in pen.' },
          { emoji: '🐟', label: 'i in fish', tag: 'Short i', teachLine: 'Short i says ih, as in fish.' },
          { emoji: '🥤', label: 'u in cup', tag: 'Short u', teachLine: 'Short u says uh, as in cup.' },
        ],
        example: 'cat (/a/), pen (/e/), sit (/i/), dog (/o/), cup (/u/).',
        teachOutro: 'Hearing vowel sounds makes spelling easy! Let us try Quick Practice.',
        tip: 'Listen to the middle sound of a 3-letter word to hear its vowel.',
        check: makePractice(
          'Which vowel sound do you hear in the middle of the word "CUP"?',
          'u',
          ['a', 'e', 'i'],
          'Spot on! In C-U-P, the middle vowel sound is short "u".'
        ),
      },
    ],
  },
  {
    code: 'B1.04',
    title: 'Beginning sounds in words',
    shortDesc: 'Listen for the very first sound at the start of any word.',
    icon: '👂',
    accent: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)',
    slides: [
      {
        badge: 'B1.04 • PART 1 OF 2',
        icon: '👂',
        title: 'Spot the First Sound',
        body: 'The beginning sound is the very first sound your mouth makes when you say a word.',
        teachIntro: 'Listen closely to the very first sound you hear when you say each word!',
        visualItems: [
          { emoji: '🐟', label: 'Fish → /f/', tag: 'Starts with F', teachLine: 'Fish starts with the fff sound, letter F!' },
          { emoji: '🐐', label: 'Goat → /g/', tag: 'Starts with G', teachLine: 'Goat starts with the guh sound, letter G!' },
          { emoji: '📘', label: 'Book → /b/', tag: 'Starts with B', teachLine: 'Book starts with the buh sound, letter B!' },
          { emoji: '✏️', label: 'Pencil → /p/', tag: 'Starts with P', teachLine: 'Pencil starts with the puh sound, letter P!' },
        ],
        example: '"Ball" and "Bag" both start with the /b/ sound!',
        teachOutro: 'Say the word slowly and stretch the first sound! Ready for Quick Practice?',
        tip: 'Say the word out loud and feel what your lips do first.',
        check: makePractice(
          'Which word starts with the SAME beginning sound as "BALL"?',
          'Book',
          ['Cat', 'Sun', 'Pen'],
          'Very good! "Ball" and "Book" both begin with the /b/ sound.'
        ),
      },
      {
        badge: 'B1.04 • PART 2 OF 2',
        icon: '🎯',
        title: 'Matching Words by Beginning Sound',
        body: 'Words that begin with the same letter often share the same opening sound: sun & sit (/s/), dog & drum (/d/).',
        teachIntro: 'Let us match more everyday words that share the same starting sound.',
        visualItems: [
          { emoji: '🐕', label: 'Dog', tag: 'Starts with D', teachLine: 'Dog starts with /d/.' },
          { emoji: '🥁', label: 'Drum', tag: 'Starts with D', teachLine: 'Drum also starts with /d/!' },
          { emoji: '☀️', label: 'Sun', tag: 'Starts with S', teachLine: 'Sun starts with /s/.' },
          { emoji: '🏫', label: 'School', tag: 'Starts with S', teachLine: 'School starts with /s/ too!' },
        ],
        example: 'Mango and Market both start with the /m/ sound.',
        teachOutro: 'Great listening! Now tap Quick Practice to match a beginning sound.',
        tip: 'Stretch the very first sound: "M-m-mango", "M-m-market"!',
        check: makePractice(
          'What beginning sound do you hear at the start of "GOAT"?',
          '/g/ (G)',
          ['/b/ (B)', '/t/ (T)', '/s/ (S)'],
          'Awesome! "Goat" begins with the /g/ sound (letter G).'
        ),
      },
    ],
  },
  {
    code: 'B1.05',
    title: 'Rhyming words',
    shortDesc: 'Discover words that end with the same musical sound.',
    icon: '🎵',
    accent: 'linear-gradient(135deg, #0891b2 0%, #2563eb 100%)',
    slides: [
      {
        badge: 'B1.05 • PART 1 OF 2',
        icon: '🎵',
        title: 'What Are Rhyming Words?',
        body: 'Rhyming words are words that have the SAME ending sound, like cat and hat, or sun and run!',
        teachIntro: 'Rhyming words sound like music because they end with the exact same sound! Listen to these pairs.',
        visualItems: [
          { emoji: '🐈', label: 'Cat – Hat', tag: '-at family', teachLine: 'Cat and Hat rhyme! Both end with at.' },
          { emoji: '☀️', label: 'Sun – Run', tag: '-un family', teachLine: 'Sun and Run rhyme! Both end with un.' },
          { emoji: '🖊️', label: 'Pen – Hen', tag: '-en family', teachLine: 'Pen and Hen rhyme! Both end with en.' },
          { emoji: '🐕', label: 'Dog – Log', tag: '-og family', teachLine: 'Dog and Log rhyme! Both end with og.' },
        ],
        example: 'Mat, Bat, Cat, and Hat all rhyme because they end in "-at"!',
        teachOutro: 'Listen to the END of each word to hear if they rhyme! Tap Quick Practice.',
        tip: 'Beginning sounds can be different — rhyming words match at the END!',
        check: makePractice(
          'Which word rhymes with "SUN"?',
          'Run',
          ['Sit', 'Bag', 'Red'],
          'Very good! "Sun" and "Run" both end with the "-un" sound.'
        ),
      },
      {
        badge: 'B1.05 • PART 2 OF 2',
        icon: '🎶',
        title: 'Spotting Word Families',
        body: 'When you know one rhyming family like "-ig" (big, pig, dig), you can read many new words fast!',
        teachIntro: 'Word families help you read faster! Change only the first letter to make a new rhyming word.',
        visualItems: [
          { emoji: '🎒', label: 'Bag – Tag', tag: '-ag family', teachLine: 'Bag and Tag end in ag.' },
          { emoji: '🥤', label: 'Cup – Pup', tag: '-up family', teachLine: 'Cup and Pup end in up.' },
          { emoji: '🛏️', label: 'Bed – Red', tag: '-ed family', teachLine: 'Bed and Red end in ed.' },
          { emoji: '📘', label: 'Book – Look', tag: '-ook family', teachLine: 'Book and Look end in ook.' },
        ],
        example: 'Change the first letter of "pen" to "t" → "ten"! Pen and ten rhyme.',
        teachOutro: 'You are a rhyming star! Tap Quick Practice to finish this lesson.',
        tip: 'Say the two words side by side — if their endings sound alike, they rhyme!',
        check: makePractice(
          'Which word rhymes with "CAT"?',
          'Mat',
          ['Cup', 'Dog', 'Fish'],
          'Spot on! "Cat" and "Mat" both end with "-at".'
        ),
      },
    ],
  },
  {
    code: 'B1.06',
    title: 'Simple two-letter and three-letter words',
    shortDesc: 'Read and recognise everyday 2-letter and 3-letter words.',
    icon: '🧱',
    accent: 'linear-gradient(135deg, #d97706 0%, #ea580c 100%)',
    slides: [
      {
        badge: 'B1.06 • PART 1 OF 2',
        icon: '🧱',
        title: 'Everyday Two-Letter Words',
        body: 'Short two-letter words appear in almost every sentence: in, on, at, is, it, to, go, we, me, up.',
        teachIntro: 'Two-letter words are tiny building blocks we use in almost every sentence! Look at four common ones.',
        visualItems: [
          { emoji: '📦', label: 'in', tag: '2 letters', teachLine: 'i-n spells in. The mango is in the bag.' },
          { emoji: '🪑', label: 'on', tag: '2 letters', teachLine: 'o-n spells on. The book is on the desk.' },
          { emoji: '🏃🏾', label: 'go', tag: '2 letters', teachLine: 'g-o spells go. We go to school.' },
          { emoji: '⬆️', label: 'up', tag: '2 letters', teachLine: 'u-p spells up. Stand up tall!' },
        ],
        example: 'Read aloud: "We go up."  |  "It is in a bag."',
        teachOutro: 'Spot these little 2-letter words every time you open a book! Tap Quick Practice.',
        tip: 'Practice reading 2-letter words smoothly without stopping.',
        check: makePractice(
          'Which of these is a TWO-LETTER word that means moving to a place?',
          'go',
          ['cat', 'sun', 'book'],
          'Well done! "go" has 2 letters (g-o) and means to move to a place.'
        ),
      },
      {
        badge: 'B1.06 • PART 2 OF 2',
        icon: '📦',
        title: 'Simple Three-Letter Words (CVC)',
        body: 'Many three-letter words have a consonant, a vowel in the middle, and a consonant at the end: bag, cup, pen, mat, sun, dog.',
        teachIntro: 'Now let us read simple three-letter words! Each one has a vowel right in the middle.',
        visualItems: [
          { emoji: '🎒', label: 'bag', tag: 'b-a-g', teachLine: 'b-a-g spells bag.' },
          { emoji: '🥤', label: 'cup', tag: 'c-u-p', teachLine: 'c-u-p spells cup.' },
          { emoji: '🖊️', label: 'pen', tag: 'p-e-n', teachLine: 'p-e-n spells pen.' },
          { emoji: '☀️', label: 'sun', tag: 's-u-n', teachLine: 's-u-n spells sun.' },
        ],
        example: 'Read aloud: "A red pen is in my bag."',
        teachOutro: 'Look at all the 3-letter words you can already read! Try Quick Practice.',
        tip: 'Count the letters: 1, 2, 3 — Consonant, Vowel, Consonant!',
        check: makePractice(
          'Choose the correctly spelled 3-letter word for something you drink water from:',
          'cup',
          ['cp', 'cuup', 'kup'],
          'Very good! C-U-P spells cup.'
        ),
      },
    ],
  },
  {
    code: 'B1.07',
    title: 'Blending sounds to form words',
    shortDesc: 'Push letter sounds smoothly together to read whole words.',
    icon: '🧩',
    accent: 'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
    slides: [
      {
        badge: 'B1.07 • PART 1 OF 2',
        icon: '🧩',
        title: 'Slide the Sounds Together!',
        body: 'Blending means saying each letter sound slowly and then sliding them smoothly together to hear the whole word: /c/ - /a/ - /t/ → cat!',
        teachIntro: 'Blending is like a magic reading superpower! Say each sound, then slide them together into one word.',
        visualItems: [
          { emoji: '🐈', label: 'c-a-t → cat', tag: 'Blend!', teachLine: 'c, a, t ... slide them together: cat!' },
          { emoji: '🐕', label: 'd-o-g → dog', tag: 'Blend!', teachLine: 'd, o, g ... slide them together: dog!' },
          { emoji: '🚌', label: 'b-u-s → bus', tag: 'Blend!', teachLine: 'b, u, s ... slide them together: bus!' },
          { emoji: '🐓', label: 'h-e-n → hen', tag: 'Blend!', teachLine: 'h, e, n ... slide them together: hen!' },
        ],
        example: '/m/ + /a/ + /t/ → mat!   /p/ + /e/ + /n/ → pen!',
        teachOutro: 'Remember: say the sounds, then slide them together fast! Tap Quick Practice.',
        tip: 'If you get stuck on a new word, tap each letter sound and blend them together.',
        check: makePractice(
          'Blend these sounds together: /b/ + /u/ + /s/. What word do they form?',
          'bus',
          ['bat', 'sun', 'box'],
          'Brilliant! Sliding /b/ + /u/ + /s/ together makes the word "bus".'
        ),
      },
      {
        badge: 'B1.07 • PART 2 OF 2',
        icon: '🚀',
        title: 'Blending Four-Letter Words Too!',
        body: 'You can blend four sounds the same way: /f/ - /r/ - /o/ - /g/ → frog, or /h/ - /a/ - /n/ - /d/ → hand!',
        teachIntro: 'Let us blend a few more words smoothly from left to right.',
        visualItems: [
          { emoji: '✋', label: 'h-a-n-d → hand', tag: '4 sounds', teachLine: 'h, a, n, d blends into hand!' },
          { emoji: '🐟', label: 'f-i-sh → fish', tag: 'Blend!', teachLine: 'f, i, sh blends into fish!' },
          { emoji: '🥁', label: 'd-r-u-m → drum', tag: '4 sounds', teachLine: 'd, r, u, m blends into drum!' },
          { emoji: '🥛', label: 'm-i-l-k → milk', tag: '4 sounds', teachLine: 'm, i, l, k blends into milk!' },
        ],
        example: '/s/ + /i/ + /t/ → sit!   /d/ + /r/ + /u/ + /m/ → drum!',
        teachOutro: 'You can blend any simple word now! Tap Quick Practice.',
        tip: 'Always blend from LEFT to RIGHT, one sound after another.',
        check: makePractice(
          'Blend these sounds together: /p/ + /e/ + /n/. What word do you get?',
          'pen',
          ['pan', 'pin', 'pot'],
          'Spot on! /p/ + /e/ + /n/ blends into "pen".'
        ),
      },
    ],
  },
  {
    code: 'B1.08',
    title: 'Naming people, animals and objects',
    shortDesc: 'Identify the names of people, animals, and everyday objects around us.',
    icon: '👨‍👩‍👧‍👦',
    accent: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
    slides: [
      {
        badge: 'B1.08 • PART 1 OF 2',
        icon: '👨‍👩‍👧‍👦',
        title: 'Names of People & Animals',
        body: 'Everything around us has a name! People have names like Mother, Teacher, and Kofi. Animals have names like Goat, Dog, and Fish.',
        teachIntro: 'Look around your home and school. Every person and every animal has a name!',
        visualItems: [
          { emoji: '👩🏾‍🏫', label: 'Teacher', tag: 'Person', teachLine: 'Teacher names a person who helps us learn.' },
          { emoji: '👩🏾‍⚕️', label: 'Nurse', tag: 'Person', teachLine: 'Nurse names a person who cares for us.' },
          { emoji: '🐐', label: 'Goat', tag: 'Animal', teachLine: 'Goat names an animal.' },
          { emoji: '🐟', label: 'Fish', tag: 'Animal', teachLine: 'Fish names an animal that lives in water.' },
        ],
        example: 'People: Father, Sister, Doctor.  Animals: Cat, Hen, Cow.',
        teachOutro: 'Can you name a person and an animal right now? Tap Quick Practice!',
        tip: 'Ask: Is it a person or an animal? Then name it clearly!',
        check: makePractice(
          'Which word names an ANIMAL?',
          'Goat',
          ['Chair', 'Teacher', 'Pencil'],
          'Very good! "Goat" is the name of an animal.'
        ),
      },
      {
        badge: 'B1.08 • PART 2 OF 2',
        icon: '🎒',
        title: 'Names of Everyday Objects',
        body: 'Objects are things we can see, hold, or use at home and school — like a book, chair, mango, or cup.',
        teachIntro: 'Now let us name four everyday objects you can see or touch!',
        visualItems: [
          { emoji: '📘', label: 'Book', tag: 'Object', teachLine: 'Book is an object we read.' },
          { emoji: '🪑', label: 'Chair', tag: 'Object', teachLine: 'Chair is an object we sit on.' },
          { emoji: '🥭', label: 'Mango', tag: 'Object', teachLine: 'Mango is a sweet fruit you can hold and eat.' },
          { emoji: '✏️', label: 'Pencil', tag: 'Object', teachLine: 'Pencil is an object we write with.' },
        ],
        example: 'At school we use a desk, chalk, ruler, bag, and pencil.',
        teachOutro: 'Awesome job naming people, animals, and objects! Tap Quick Practice.',
        tip: 'If you can point to a thing and hold it, its name is an object word.',
        check: makePractice(
          'Which word names an OBJECT you use in the classroom?',
          'Pencil',
          ['Farmer', 'Dog', 'Hen'],
          'Great job! "Pencil" is an everyday object you use to write.'
        ),
      },
    ],
  },
  {
    code: 'B1.09',
    title: 'Common action words',
    shortDesc: 'Learn doing words (verbs) that show what people and animals do.',
    icon: '🏃🏾',
    accent: 'linear-gradient(135deg, #ea580c 0%, #e11d48 100%)',
    slides: [
      {
        badge: 'B1.09 • PART 1 OF 2',
        icon: '🏃🏾',
        title: 'Action Words Show What We Do!',
        body: 'An action word (verb) tells us what a person or animal is DOING — like run, jump, eat, read, clap, or sing.',
        teachIntro: 'Action words are exciting because you can act them out! Watch these four action words.',
        visualItems: [
          { emoji: '🏃🏾', label: 'Run', tag: 'Action', teachLine: 'Run! You move fast with your legs — run is an action word.' },
          { emoji: '📖', label: 'Read', tag: 'Action', teachLine: 'Read! Looking at words in a book is an action.' },
          { emoji: '✍️', label: 'Write', tag: 'Action', teachLine: 'Write! Using your pencil to form letters is an action.' },
          { emoji: '👏🏾', label: 'Clap', tag: 'Action', teachLine: 'Clap! Putting your hands together makes a sound — clap is an action word.' },
        ],
        example: 'In "Kofi runs fast", the action word is "runs".',
        teachOutro: 'Try acting out one action word right now! Then tap Quick Practice.',
        tip: 'Ask: "Can I DO this with my body?" If yes, it is an action word!',
        check: makePractice(
          'Which word is an ACTION word (something you can do)?',
          'Jump',
          ['Table', 'Mango', 'School'],
          'Very good! "Jump" is an action you can do with your body.'
        ),
      },
      {
        badge: 'B1.09 • PART 2 OF 2',
        icon: '⚽',
        title: 'Finding Action Words in Sentences',
        body: 'Every sentence has an action word telling us what happens: "Ama eats rice." "The boy kicks the ball."',
        teachIntro: 'Let us spot the action word inside short sentences!',
        visualItems: [
          { emoji: '🍚', label: 'Eat', tag: 'Action', teachLine: 'Ama eats rice. Eats is the action word.' },
          { emoji: '⚽', label: 'Kick', tag: 'Action', teachLine: 'Yaw kicks the ball. Kicks is the action word.' },
          { emoji: '🎵', label: 'Sing', tag: 'Action', teachLine: 'We sing a song. Sing is the action word.' },
          { emoji: '😴', label: 'Sleep', tag: 'Action', teachLine: 'The baby sleeps. Sleeps is the action word.' },
        ],
        example: 'In "The bird flies high", the action word is "flies".',
        teachOutro: 'You are great at spotting action words! Tap Quick Practice.',
        tip: 'Ask "What is the person or animal DOING?" to find the action word.',
        check: makePractice(
          'Find the action word in this sentence: "Ama reads her book."',
          'reads',
          ['Ama', 'her', 'book'],
          'Spot on! "reads" tells us what Ama is doing.'
        ),
      },
    ],
  },
  {
    code: 'B1.10',
    title: 'Naming words (nouns)',
    shortDesc: 'Understand that all naming words for people, places, animals, and things are nouns.',
    icon: '🏷️',
    accent: 'linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)',
    slides: [
      {
        badge: 'B1.10 • PART 1 OF 2',
        icon: '🏷️',
        title: 'A Noun Is a Naming Word',
        body: 'A NOUN is a naming word for any person, place, animal, or thing. Kofi, School, Goat, and Book are all nouns!',
        teachIntro: 'All naming words have one special grammar name: NOUNS! A noun names a person, place, animal, or thing.',
        visualItems: [
          { emoji: '👦🏾', label: 'Kofi', tag: 'Person (Noun)', teachLine: 'Kofi is a person, so Kofi is a noun.' },
          { emoji: '🏫', label: 'School', tag: 'Place (Noun)', teachLine: 'School is a place, so School is a noun.' },
          { emoji: '🐈', label: 'Cat', tag: 'Animal (Noun)', teachLine: 'Cat is an animal, so Cat is a noun.' },
          { emoji: '📘', label: 'Book', tag: 'Thing (Noun)', teachLine: 'Book is a thing, so Book is a noun.' },
        ],
        example: 'In "Ama went to Accra with her bag", Ama, Accra, and bag are all NOUNS!',
        teachOutro: 'Remember: Person, Place, Animal, or Thing = NOUN! Tap Quick Practice.',
        tip: 'Count the 4 noun groups on your fingers: Person, Place, Animal, Thing!',
        check: makePractice(
          'Which word is a NOUN (a naming word)?',
          'Market',
          ['Run', 'Happy', 'Fast'],
          'Very good! "Market" is the name of a place, so it is a noun.'
        ),
      },
      {
        badge: 'B1.10 • PART 2 OF 2',
        icon: '📚',
        title: 'One Noun vs. Many Nouns (+s)',
        body: 'A noun can name ONE thing (book, cup) or MANY things (books, cups). We usually add "-s" for more than one!',
        teachIntro: 'When we have more than one noun, we usually add the letter S at the end!',
        visualItems: [
          { emoji: '✏️', label: '1 pencil', tag: 'One', teachLine: 'One pencil — no S at the end.' },
          { emoji: '✏️✏️', label: '2 pencils', tag: 'Many (+s)', teachLine: 'Two pencils! Add S for many.' },
          { emoji: '🎒', label: '1 bag', tag: 'One', teachLine: 'One school bag.' },
          { emoji: '🎒🎒', label: '3 bags', tag: 'Many (+s)', teachLine: 'Three school bags! Add S.' },
        ],
        example: '1 mango → 4 mangoes.   1 chair → 5 chairs.',
        teachOutro: 'One becomes many when we add S! Tap Quick Practice.',
        tip: 'Check if there is 1 or more than 1 before choosing the noun.',
        check: makePractice(
          'Complete the sentence: "Kofi has 1 cup. Ama has 3 ___."',
          'cups',
          ['cup', 'cupping', 'cupped'],
          'Well done! More than one cup becomes "cups".'
        ),
      },
    ],
  },
  {
    code: 'B1.11',
    title: 'Using I, you, he, she and it',
    shortDesc: 'Use short helper words (pronouns) in place of names.',
    icon: '👉',
    accent: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
    slides: [
      {
        badge: 'B1.11 • PART 1 OF 2',
        icon: '👉',
        title: 'Meet I, You, He, She, and It',
        body: 'We use "I" for myself, "you" for the person I am talking to, "he" for a boy or man, "she" for a girl or woman, and "it" for an animal or thing!',
        teachIntro: 'Instead of repeating names over and over, we use five helpful words: I, you, he, she, and it!',
        visualItems: [
          { emoji: '🙋🏾', label: 'I', tag: 'Myself', teachLine: 'Use I when talking about yourself: I am happy! Always write capital I.' },
          { emoji: '👦🏾', label: 'He', tag: 'Boy / Man', teachLine: 'Use He for a boy or man, like Kofi: He is tall.' },
          { emoji: '👧🏾', label: 'She', tag: 'Girl / Woman', teachLine: 'Use She for a girl or woman, like Ama: She is kind.' },
          { emoji: '🐶', label: 'It', tag: 'Animal / Thing', teachLine: 'Use It for an animal or thing, like a ball or dog: It is big.' },
        ],
        example: 'Kofi is my friend. He likes football.  |  Ama is my sister. She loves reading.',
        teachOutro: 'Remember: He for a boy, She for a girl, It for a thing or animal! Tap Quick Practice.',
        tip: 'The word "I" is ALWAYS written with a big capital letter!',
        check: makePractice(
          'Fill in the blank: "Ama is in Basic 1. ___ likes to read."',
          'She',
          ['He', 'It', 'You'],
          'Very good! Ama is a girl, so we use "She".'
        ),
      },
      {
        badge: 'B1.11 • PART 2 OF 2',
        icon: '🤝',
        title: 'Using I am, You are, He/She/It is',
        body: 'Match each word with its right partner: "I am", "You are", "He is", "She is", and "It is".',
        teachIntro: 'Listen to how smoothly these pairs sound together: I am, You are, He is, She is, It is!',
        visualItems: [
          { emoji: '🙋🏾', label: 'I am', tag: 'Myself', teachLine: 'Say: I am a pupil.' },
          { emoji: '🫵🏾', label: 'You are', tag: 'Talking to you', teachLine: 'Say: You are my friend.' },
          { emoji: '👦🏾', label: 'He is', tag: 'Boy', teachLine: 'Say: He is running.' },
          { emoji: '📘', label: 'It is', tag: 'Thing', teachLine: 'Say: It is my book.' },
        ],
        example: '"I am Kofi. You are my friend. It is a sunny day."',
        teachOutro: 'Say them aloud once more: I am, You are, He is, She is, It is! Tap Quick Practice.',
        tip: '"I" always goes with "am" — never say "I is"!',
        check: makePractice(
          'Choose the correct word: "This is my red bag. ___ is on the desk."',
          'It',
          ['He', 'She', 'I'],
          'Spot on! A bag is a thing, so we use "It".'
        ),
      },
    ],
  },
  {
    code: 'B1.12',
    title: 'Simple greetings and introductions',
    shortDesc: 'Greet politely at different times of day and introduce yourself.',
    icon: '👋🏾',
    accent: 'linear-gradient(135deg, #16a34a 0%, #0d9488 100%)',
    slides: [
      {
        badge: 'B1.12 • PART 1 OF 2',
        icon: '👋🏾',
        title: 'Polite Greetings Every Day',
        body: 'We greet people politely depending on the time of day: "Good morning", "Good afternoon", "Good evening", and "Hello!"',
        teachIntro: 'Good manners begin with a warm greeting! Let us learn when to say each greeting.',
        visualItems: [
          { emoji: '🌅', label: 'Good morning', tag: 'Morning', teachLine: 'When you wake up and come to school, say: Good morning!' },
          { emoji: '☀️', label: 'Good afternoon', tag: 'Afternoon', teachLine: 'After midday when the sun is high, say: Good afternoon!' },
          { emoji: '🌆', label: 'Good evening', tag: 'Evening', teachLine: 'When the sun goes down, say: Good evening!' },
          { emoji: '🙏🏾', label: 'Thank you', tag: 'Polite', teachLine: 'Always say Please and Thank you to show kindness!' },
        ],
        example: '"Good morning, Sir! How are you?" → "I am fine, thank you!"',
        teachOutro: 'A warm greeting brings smiles everywhere! Tap Quick Practice.',
        tip: 'Always greet elders and teachers with a smile and polite words.',
        check: makePractice(
          'What should you say when you meet your teacher at school at 8:00 a.m.?',
          'Good morning, teacher!',
          ['Good night, teacher!', 'Good evening, teacher!', 'Go away!'],
          'Very good! At 8:00 a.m. it is morning, so we say "Good morning, teacher!".'
        ),
      },
      {
        badge: 'B1.12 • PART 2 OF 2',
        icon: '🎤',
        title: 'Introducing Yourself Clearly',
        body: 'To introduce yourself, share your name, your class, and where you live: "Hello! My name is Ama. I am in Basic 1."',
        teachIntro: 'Let us practice how to introduce yourself politely to a new friend!',
        visualItems: [
          { emoji: '👋🏾', label: 'Hello!', tag: 'Step 1', teachLine: 'Start with a friendly Hello or Good morning.' },
          { emoji: '🏷️', label: 'My name is...', tag: 'Step 2', teachLine: 'Tell your name: My name is Kofi.' },
          { emoji: '🏫', label: 'I am in Basic 1.', tag: 'Step 3', teachLine: 'Tell your class: I am in Basic 1.' },
          { emoji: '😊', label: 'Nice to meet you!', tag: 'Step 4', teachLine: 'End warmly: Nice to meet you!' },
        ],
        example: '"Hello! My name is Kwame. I am six years old. I am in Basic 1."',
        teachOutro: 'Practice introducing yourself aloud right now! Then tap Quick Practice.',
        tip: 'Speak clearly and look at the person when introducing yourself.',
        check: makePractice(
          'Which sentence is the BEST way to introduce yourself to a new classmate?',
          'Hello! My name is Esi. I am in Basic 1.',
          ['Name Esi Basic 1.', 'You are Esi.', 'Good night Esi.'],
          'Great job! "Hello! My name is Esi. I am in Basic 1." is polite and clear.'
        ),
      },
    ],
  },
  {
    code: 'B1.13',
    title: 'Making simple sentences',
    shortDesc: 'Join a naming word and an action word to express a complete thought.',
    icon: '✍️',
    accent: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)',
    slides: [
      {
        badge: 'B1.13 • PART 1 OF 2',
        icon: '✍️',
        title: 'What Makes a Complete Sentence?',
        body: 'A sentence is a group of words that makes COMPLETE sense! It tells us WHO (or what) + WHAT THEY DO, starts with a capital letter, and ends with a mark.',
        teachIntro: 'Now we can put words together to make complete sentences! Every sentence must make full sense.',
        visualItems: [
          { emoji: '👦🏾', label: 'Kofi', tag: 'Who?', teachLine: 'First we need WHO: Kofi.' },
          { emoji: '🏃🏾', label: 'runs.', tag: 'Does what?', teachLine: 'Then WHAT he does: runs. Together: Kofi runs.' },
          { emoji: '👧🏾', label: 'Ama', tag: 'Who?', teachLine: 'WHO: Ama.' },
          { emoji: '📖', label: 'reads a book.', tag: 'Does what?', teachLine: 'Together: Ama reads a book.' },
        ],
        example: 'Complete sentence: "The boy kicks the ball." (Makes full sense!)',
        teachOutro: 'Check every sentence: does it start with a capital letter and make full sense? Tap Quick Practice!',
        tip: 'Read your sentence aloud — if it sounds unfinished (like "The red bag"), add an action!',
        check: makePractice(
          'Which group of words is a COMPLETE simple sentence?',
          'The dog runs fast.',
          ['Runs fast dog.', 'The big red.', 'In the bag.'],
          'Very good! "The dog runs fast." has a naming word, an action word, a capital letter, and a full stop.'
        ),
      },
      {
        badge: 'B1.13 • PART 2 OF 2',
        icon: '🧱',
        title: 'Putting Words in the Right Order',
        body: 'Word order matters! Put the person/thing first, then the action word, then the rest: "I like mangoes." (not "Mangoes like I").',
        teachIntro: 'Let us put jumbled words into the right order so the sentence makes sense!',
        visualItems: [
          { emoji: '🙋🏾', label: 'I', tag: '1st', teachLine: 'Start with I.' },
          { emoji: '❤️', label: 'like', tag: '2nd', teachLine: 'Next is the action: like.' },
          { emoji: '🥭', label: 'mangoes.', tag: '3rd', teachLine: 'Finish with mangoes. I like mangoes.' },
          { emoji: '✅', label: 'I like mangoes.', tag: 'Sentence!', teachLine: 'That makes complete sense!' },
        ],
        example: 'Jumbled: "school / go / to / We" → Correct: "We go to school."',
        teachOutro: 'You can build clear sentences all by yourself now! Tap Quick Practice.',
        tip: 'Order: [Who] + [Action] + [What/Where].',
        check: makePractice(
          'Put these words in the right order: "to / go / I / school"',
          'I go to school.',
          ['School go to I.', 'Go I school to.', 'To school I go.'],
          'Spot on! "I go to school." is in the right order and makes clear sense.'
        ),
      },
    ],
  },
  {
    code: 'B1.14',
    title: 'Using a full stop and question mark',
    shortDesc: 'End telling sentences with a full stop (.) and asking sentences with a question mark (?).',
    icon: '❓',
    accent: 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)',
    slides: [
      {
        badge: 'B1.14 • PART 1 OF 2',
        icon: '🛑',
        title: 'The Full Stop (.) for Telling Sentences',
        body: 'When a sentence TELLS us something (a statement), we put a FULL STOP (.) at the end so the reader knows to pause.',
        teachIntro: 'Every sentence needs a stop sign at the end! Telling sentences end with a full stop.',
        visualItems: [
          { emoji: '🏫', label: 'I go to school.', tag: 'Full stop (.)', teachLine: 'I go to school. This tells us a fact, so it ends with a full stop.' },
          { emoji: '🥭', label: 'The mango is sweet.', tag: 'Full stop (.)', teachLine: 'The mango is sweet. It tells us something, so put a full stop.' },
          { emoji: '👧🏾', label: 'My name is Ama.', tag: 'Full stop (.)', teachLine: 'My name is Ama. Ends with a full stop!' },
          { emoji: '🛑', label: 'Dot (.)', tag: 'Stop sign', teachLine: 'Think of the full stop as a tiny stop sign at the end of a sentence.' },
        ],
        example: 'Telling: "Kofi has a blue pen." (Ends with a full stop .)',
        teachOutro: 'Never forget the full stop at the end of a telling sentence! Tap Quick Practice.',
        tip: 'If the sentence tells you a fact, end it with a full stop (.).',
        check: makePractice(
          'Which punctuation mark belongs at the end of: "My school is in Ghana___"',
          '. (Full stop)',
          ['? (Question mark)', ', (Comma)', 'No mark needed'],
          'Very good! "My school is in Ghana." tells us a fact, so it ends with a full stop (.).'
        ),
      },
      {
        badge: 'B1.14 • PART 2 OF 2',
        icon: '❓',
        title: 'The Question Mark (?) for Asking Sentences',
        body: 'When a sentence ASKS something (often starting with Who, What, Where, When, Why, How, Is, or Do), we end it with a QUESTION MARK (?).',
        teachIntro: 'When you ask a question and want an answer, put a question mark at the end!',
        visualItems: [
          { emoji: '❓', label: 'What is your name?', tag: 'Asks!', teachLine: 'What is your name? That asks a question, so it ends with a question mark.' },
          { emoji: '🗺️', label: 'Where do you live?', tag: 'Asks!', teachLine: 'Where do you live? Question mark at the end!' },
          { emoji: '🤔', label: 'How old are you?', tag: 'Asks!', teachLine: 'How old are you? Put a question mark!' },
          { emoji: '🎒', label: 'Is this your bag?', tag: 'Asks!', teachLine: 'Is this your bag? That asks for yes or no — question mark!' },
        ],
        example: 'Asking: "Where is my book?" (Ends with a question mark ?)',
        teachOutro: 'Telling gets a dot (.), asking gets a question mark (?)! Tap Quick Practice.',
        tip: 'Look for question starter words: What, Where, Who, When, Why, How!',
        check: makePractice(
          'Which mark belongs at the end of: "What is your name___"',
          '? (Question mark)',
          ['. (Full stop)', ', (Comma)', ': (Colon)'],
          'Awesome! "What is your name?" asks a question, so it ends with a question mark (?).'
        ),
      },
    ],
  },
  {
    code: 'B1.15',
    title: 'Reading short sentences',
    shortDesc: 'Read short sentences smoothly and understand what they mean.',
    icon: '📖',
    accent: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    slides: [
      {
        badge: 'B1.15 • PART 1 OF 2',
        icon: '📖',
        title: 'Read Smoothly from Left to Right',
        body: 'Point under each word with your finger from left to right. Blend any tricky word, and picture what the sentence means in your head!',
        teachIntro: 'Now you are ready to read full short sentences! Follow each word from left to right.',
        visualItems: [
          { emoji: '☀️', label: 'The sun is hot.', tag: 'Sentence 1', teachLine: 'Read with me: The sun is hot.' },
          { emoji: '🐈', label: 'A cat sits on a mat.', tag: 'Sentence 2', teachLine: 'Next sentence: A cat sits on a mat.' },
          { emoji: '👦🏾', label: 'Kofi has a red cap.', tag: 'Sentence 3', teachLine: 'Next: Kofi has a red cap.' },
          { emoji: '🏫', label: 'We love our school.', tag: 'Sentence 4', teachLine: 'And: We love our school.' },
        ],
        example: 'Read aloud: "Ama has a big blue bag. Her book is in the bag."',
        teachOutro: 'Reading is fun when you picture the story in your mind! Tap Quick Practice.',
        tip: 'Pause slightly at every full stop (.) so your reading sounds clear and smooth.',
        check: makePractice(
          'Read this sentence: "Yaw has a green cup." What colour is Yaw’s cup?',
          'Green',
          ['Red', 'Blue', 'Yellow'],
          'Very good! The sentence clearly says Yaw has a green cup.'
        ),
      },
      {
        badge: 'B1.15 • PART 2 OF 2',
        icon: '🌟',
        title: 'Understanding What You Read',
        body: 'Good readers do not just say the words — they understand WHO is in the sentence and WHAT is happening!',
        teachIntro: 'Let us read two short sentences and understand every detail.',
        visualItems: [
          { emoji: '👧🏾', label: 'Esi eats a mango.', tag: 'Who & What', teachLine: 'Esi eats a mango. Who? Esi. What? A mango.' },
          { emoji: '🐕', label: 'The dog runs to Papa.', tag: 'Who & Where', teachLine: 'The dog runs to Papa.' },
          { emoji: '🌧️', label: 'It is raining today.', tag: 'Weather', teachLine: 'It is raining today.' },
          { emoji: '🚌', label: 'The bus is yellow.', tag: 'Colour', teachLine: 'The bus is yellow.' },
        ],
        example: 'Read: "The hen laid two eggs in the nest." → Who? The hen. How many eggs? Two!',
        teachOutro: 'You are reading like a champion! Tap Quick Practice.',
        tip: 'After reading a sentence, ask yourself: "What did I just see in my mind?"',
        check: makePractice(
          'Read this sentence: "The hen is on the mat." Where is the hen?',
          'On the mat',
          ['In the bus', 'Under the bed', 'In the bag'],
          'Spot on! The sentence says the hen is on the mat.'
        ),
      },
    ],
  },
  {
    code: 'B1.16',
    title: 'Answering simple questions about a story',
    shortDesc: 'Read a tiny story and find the exact answers inside it.',
    icon: '📚',
    accent: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)',
    slides: [
      {
        badge: 'B1.16 • PART 1 OF 2',
        icon: '📚',
        title: 'Mini-Story: Kofi’s Little Dog',
        body: 'Story: "Kofi has a small brown dog. The dog’s name is Bingo. Every afternoon, Kofi and Bingo play with a ball in the yard. Bingo loves to jump and bark!"',
        teachIntro: 'Listen carefully to this short story about Kofi and his dog! Every answer is hiding right inside the story.',
        visualItems: [
          { emoji: '👦🏾', label: 'Kofi', tag: 'Character', teachLine: 'Kofi is the boy in the story.' },
          { emoji: '🐕', label: 'Bingo', tag: 'Brown dog', teachLine: 'Bingo is Kofi’s small brown dog.' },
          { emoji: '⚽', label: 'Ball', tag: 'Toy', teachLine: 'They play with a ball.' },
          { emoji: '🏠', label: 'In the yard', tag: 'Where', teachLine: 'They play together in the yard.' },
        ],
        example: 'Question: What is the dog’s name? → Look back at the story: "Bingo"!',
        teachOutro: 'Always look back at the story to check your answer! Tap Quick Practice.',
        tip: 'Story detective rule: the answer is almost always right there in the sentences!',
        check: makePractice(
          'In the story about Kofi’s dog, what is the dog’s name?',
          'Bingo',
          ['Ama', 'Mango', 'Kofi'],
          'Very good! The story says: "The dog’s name is Bingo."'
        ),
      },
      {
        badge: 'B1.16 • PART 2 OF 2',
        icon: '🥭',
        title: 'Mini-Story: Ama’s Market Trip',
        body: 'Story: "On Saturday, Ama went to the market with her mother. They bought five ripe mangoes and fresh bread. Ama carried the basket home and smiled."',
        teachIntro: 'Now let us read a second short story about Ama going to the market with her mother!',
        visualItems: [
          { emoji: '📅', label: 'Saturday', tag: 'When', teachLine: 'They went on Saturday.' },
          { emoji: '👩🏾', label: 'Mother', tag: 'Who with', teachLine: 'Ama went with her mother.' },
          { emoji: '🥭', label: '5 mangoes', tag: 'Bought', teachLine: 'They bought five ripe mangoes.' },
          { emoji: '🍞', label: 'Fresh bread', tag: 'Bought', teachLine: 'And they also bought fresh bread.' },
        ],
        example: 'Who did Ama go with? Her mother!  When did they go? On Saturday!',
        teachOutro: 'Great reading comprehension! Now tap Quick Practice.',
        tip: 'Look for Who, What, Where, and When clues inside every story.',
        check: makePractice(
          'In the story about Ama’s market trip, who did Ama go to the market with?',
          'Her mother',
          ['Her teacher', 'Her dog', 'Her uncle'],
          'Well done! The story says Ama went to the market with her mother.'
        ),
      },
    ],
  },
  {
    code: 'B1.17',
    title: 'Writing letters, words and simple sentences',
    shortDesc: 'Check neat spacing, capital letters, spelling, and full stops when writing.',
    icon: '📝',
    accent: 'linear-gradient(135deg, #0284c7 0%, #16a34a 100%)',
    slides: [
      {
        badge: 'B1.17 • PART 1 OF 2',
        icon: '📝',
        title: 'The 3 Golden Rules of Neat Writing',
        body: 'When writing words and sentences: (1) Start with a CAPITAL letter, (2) Leave a small finger-space between words, and (3) End with a full stop (.) or question mark (?).',
        teachIntro: 'Writing clearly is easy when you remember three golden rules: capital letter, finger spaces, and an end mark!',
        visualItems: [
          { emoji: '🔠', label: 'Capital Start', tag: 'Rule 1', teachLine: 'Rule 1: Always start your sentence with a big capital letter.' },
          { emoji: '👆🏾', label: 'Finger Space', tag: 'Rule 2', teachLine: 'Rule 2: Leave a neat space between every word so it is easy to read.' },
          { emoji: '🛑', label: 'End Mark (. ?)', tag: 'Rule 3', teachLine: 'Rule 3: Finish every sentence with a full stop or question mark.' },
          { emoji: '✨', label: 'I am happy.', tag: 'Great!', teachLine: 'Look at: I am happy. Capital I, neat spaces, and a full stop!' },
        ],
        example: 'Good: "My name is Kofi."   Not good: "mynameiskofi"',
        teachOutro: 'Use all three golden rules every time you write! Tap Quick Practice.',
        tip: 'Check your sentence from start to finish: Capital? Spaces? Full stop?',
        check: makePractice(
          'Which sentence is written CORRECTLY with a capital letter, spaces, and a full stop?',
          'I like my school.',
          ['i like my school', 'Ilikemyschool.', 'i Like my school'],
          'Brilliant! "I like my school." has a capital I, neat spaces, and ends with a full stop.'
        ),
      },
      {
        badge: 'B1.17 • PART 2 OF 2',
        icon: '💬',
        title: 'Writing Basic Information About Yourself',
        body: 'You can write simple sentences about yourself using patterns: "My name is ___.", "I am in Basic 1.", "I live in ___.", "I like ___."',
        teachIntro: 'Writing about yourself is fun and gets you ready for your Basic 1 Mastery Project!',
        visualItems: [
          { emoji: '🏷️', label: 'My name is...', tag: 'Sentence 1', teachLine: 'Write: My name is followed by your name.' },
          { emoji: '🏫', label: 'I am in Basic 1.', tag: 'Sentence 2', teachLine: 'Write your class: I am in Basic 1.' },
          { emoji: '🏠', label: 'I live in...', tag: 'Sentence 3', teachLine: 'Write your town or city: I live in Accra.' },
          { emoji: '🥭', label: 'I like...', tag: 'Sentence 4', teachLine: 'Write what you enjoy: I like mangoes and reading.' },
        ],
        example: '"My name is Esi. I am six years old. I live in Kumasi. I like reading."',
        teachOutro: 'You are almost ready for your Mastery Project! Tap Quick Practice.',
        tip: 'Remember to capitalize your own name and the name of your town or city!',
        check: makePractice(
          'Which sentence about yourself is written CORRECTLY?',
          'I live in Accra.',
          ['i live in accra', 'I live in accra', 'i live in Accra.'],
          'Spot on! Both "I" and "Accra" start with capital letters, and the sentence ends with a full stop.'
        ),
      },
    ],
  },
  {
    code: 'B1.18',
    title: 'Listening to and retelling simple stories',
    shortDesc: 'Listen closely and retell the Beginning, Middle, and End of a story.',
    icon: '🎧',
    accent: 'linear-gradient(135deg, #d97706 0%, #7c3aed 100%)',
    slides: [
      {
        badge: 'B1.18 • PART 1 OF 2',
        icon: '🎧',
        title: 'Beginning, Middle, and End',
        body: 'Every good story has three parts: (1) BEGINNING (who and where), (2) MIDDLE (what happens), and (3) END (how it finishes).',
        teachIntro: 'Congratulations on reaching Lesson 18! When you listen to a story, remember three parts: Beginning, Middle, and End.',
        visualItems: [
          { emoji: '1️⃣', label: 'Beginning', tag: 'First', teachLine: 'First, the Beginning introduces who is in the story.' },
          { emoji: '2️⃣', label: 'Middle', tag: 'Next', teachLine: 'Next, the Middle tells what happened.' },
          { emoji: '3️⃣', label: 'End', tag: 'Finally', teachLine: 'Finally, the End tells how the story finishes.' },
          { emoji: '🗣️', label: 'Retell it!', tag: 'In order', teachLine: 'Use First, Next, and Finally to retell any story in your own words!' },
        ],
        example: 'First, Yaw planted a mango seed. Next, he watered it every day. Finally, it grew into a tall tree!',
        teachOutro: 'Use "First, Next, Finally" to retell stories clearly! Tap Quick Practice.',
        tip: 'Listen with both ears and picture the 3 steps: First → Next → Finally!',
        check: makePractice(
          'In what order should you retell a story?',
          'Beginning, Middle, End',
          ['End, Beginning, Middle', 'Middle, End, Beginning', 'End only'],
          'Very good! We always retell a story in order: Beginning, Middle, and End.'
        ),
      },
      {
        badge: 'B1.18 • PART 2 OF 2',
        icon: '🌳',
        title: 'Listen & Retell: The Kind Little Bird',
        body: 'Story: "First, a little bird saw a thirsty ant by a river. Next, the bird dropped a green leaf into the water for the ant to climb on. Finally, the ant reached the dry bank safely and said thank you!"',
        teachIntro: 'Listen to this short story about a kind bird and an ant, and notice what happened first, next, and finally!',
        visualItems: [
          { emoji: '🐦', label: 'First: Saw ant', tag: 'Beginning', teachLine: 'First, the little bird saw the ant by the river.' },
          { emoji: '🍃', label: 'Next: Dropped leaf', tag: 'Middle', teachLine: 'Next, the bird dropped a green leaf for the ant.' },
          { emoji: '🐜', label: 'Finally: Ant safe', tag: 'End', teachLine: 'Finally, the ant reached the bank safely and said thank you!' },
          { emoji: '🏆', label: 'Ready!', tag: 'Mastery Next', teachLine: 'You finished all 18 Basic 1 lessons! Your Mastery Project is next!' },
        ],
        example: 'Retelling: "First the bird saw an ant, next it dropped a leaf, and finally the ant was safe!"',
        teachOutro: 'Amazing work! Answer this final Quick Practice to unlock your Basic 1 Mastery Project!',
        tip: 'Kindness and careful listening make you a wonderful storyteller.',
        check: makePractice(
          'In "The Kind Little Bird", what happened NEXT (in the middle of the story)?',
          'The bird dropped a green leaf for the ant.',
          ['The ant flew into the sky.', 'The bird went to sleep.', 'It started to snow.'],
          'Fantastic! In the middle of the story, the bird dropped a green leaf so the ant could climb on.'
        ),
      },
    ],
  },
];

export const BASIC1_MASTERY_PROJECT = {
  title: 'Basic 1 Mastery Project: Read, Answer & Write About Yourself',
  subtitle:
    'Show everything you learned from B1.01 to B1.18! Read the short passage, answer the questions, and write 5 meaningful sentences about yourself.',
  passageTitle: 'Abena’s Bright Morning',
  passageLines: [
    'Abena is a happy girl in Basic 1. She lives in a neat house with her mother and brother, Kojo.',
    'Every morning, Abena wakes up early and greets her mother, "Good morning, Mama!"',
    'She packs her blue bag with a book and a yellow pencil. Then Abena and Kojo walk to school together.',
    'At school, Abena reads short sentences aloud and shares sweet mangoes with her friends.',
  ],
  questions: [
    makePractice(
      '1. What class is Abena in?',
      'Basic 1',
      ['Basic 3', 'Basic 5', 'JHS 1'],
      'Correct! The passage says: "Abena is a happy girl in Basic 1."'
    ),
    makePractice(
      '2. What is the name of Abena’s brother?',
      'Kojo',
      ['Kwame', 'Yaw', 'Fiifi'],
      'Correct! Her brother’s name is Kojo.'
    ),
    makePractice(
      '3. What does Abena say to her mother every morning?',
      'Good morning, Mama!',
      ['Good night, Mama!', 'Good evening, Mama!', 'See you next week!'],
      'Correct! Abena politely greets her mother: "Good morning, Mama!"'
    ),
    makePractice(
      '4. What two items does Abena pack in her blue bag?',
      'A book and a yellow pencil',
      ['A football and a drum', 'A goat and a fish', 'A chair and a table'],
      'Spot on! She packs a book and a yellow pencil in her blue bag.'
    ),
  ],
  writingPrompts: [
    {
      id: 'name',
      label: 'Sentence 1 — Your Name',
      placeholder: 'My name is ...',
      hint: 'Start with a capital letter and end with a full stop (.). Example: My name is Kofi Mensah.',
    },
    {
      id: 'class',
      label: 'Sentence 2 — Your Class or Age',
      placeholder: 'I am in Basic 1.',
      hint: 'Tell your class or how old you are. Example: I am six years old and I am in Basic 1.',
    },
    {
      id: 'place',
      label: 'Sentence 3 — Where You Live',
      placeholder: 'I live in ...',
      hint: 'Remember to start the name of your town or city with a capital letter! Example: I live in Accra.',
    },
    {
      id: 'like',
      label: 'Sentence 4 — Something You Like',
      placeholder: 'I like ...',
      hint: 'Write a fruit, game, or school activity you enjoy. Example: I like reading books and eating mangoes.',
    },
    {
      id: 'family',
      label: 'Sentence 5 — Your Family, Friend, or School',
      placeholder: 'My best friend is ... / I love my school.',
      hint: 'Write one more meaningful sentence about your family, friend, or school.',
    },
  ],
};

export function getBasic1LessonByCode(code) {
  return BASIC1_ENGLISH_LESSONS.find((l) => l.code === code) || BASIC1_ENGLISH_LESSONS[0];
}
