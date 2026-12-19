/* ============================================================================
   THE 18 YEARS OF HER — CENTRAL CONFIGURATION
   ----------------------------------------------------------------------------
   This is the ONE file you edit to personalize the whole website.
   Names, the intro video, background audio, all 18 age milestones,
   the letters, the finale and the celebration all live here.
   ============================================================================ */

const SITE = {

  /* ------------------------------------------------------------------
     BASICS
  ------------------------------------------------------------------ */
  siteTitle: "18 Years of Her — Shreejita Basnet",
  herName: "Shreejita Basnet",          // Full name, used in dedication + letter
  nameShort: "Shreejita",               // Used in hero eyebrow + final letter
  senderName: "With all our love",      // Signature used under the letters

  /* ------------------------------------------------------------------
     INTRO VIDEO
     Drop your video into:  assets/video/
     The path below already matches the exact file you supplied.
     (Tip: renaming the file to  intro.mp4  and setting the path to
      "assets/video/intro.mp4" is more URL-friendly, but not required.)
     If the file is missing, the website gracefully skips the intro.
  ------------------------------------------------------------------ */
  introVideo: "assets/video/Its my birthday YAAAAY_#explore #fyp #beybladeburst #foryou #animation.mp4",

  /* ------------------------------------------------------------------
     OPTIONAL BACKGROUND MUSIC
     Drop a music file into assets/audio/ and set the path here,
     e.g. "assets/audio/music.mp3".  Leave "" for no music
     (the sound toggle stays hidden automatically).
  ------------------------------------------------------------------ */
  backgroundAudio: "",

  /* ------------------------------------------------------------------
     HERO SECTION
  ------------------------------------------------------------------ */
  hero: {
    eyebrow: "A CINEMATIC MEMORY BOOK",
    titleLines: [
      "18 YEARS.",
      "A MILLION MEMORIES.",
      "ONE <em>BEAUTIFUL SOUL.</em>"
    ],
    subtitle: "Every little moment made you who you are. And this is the story of you.",
    dedication: "For <strong>{name}</strong> — on your 18th birthday",
    scrollCue: "SCROLL TO BEGIN HER STORY"
  },

  /* ------------------------------------------------------------------
     STORY HEAD (above the timeline)
  ------------------------------------------------------------------ */
  storyHead: {
    eyebrow: "THE STORY OF HER",
    title: "Growing up, <em>year by year.</em>",
    subtitle: "Eighteen chapters. Eighteen little worlds. Scroll slowly — memories deserve time."
  },

  /* ------------------------------------------------------------------
     THE 18 AGE MILESTONES  (1 – 18)
     photo: set to the FILENAME of a photograph placed inside
            assets/photos/  —  e.g. photo: "age-01.jpg"
            Leave null to show the beautiful age-number pixel art instead.
            The pixel-mini version is generated automatically from the photo.
  ------------------------------------------------------------------ */
  ages: [
    {
      age: 1,
      title: "THE LITTLE BEGINNING",
      text: "Once upon a time, a tiny little smile entered the world and began a story that would become so special.",
      photo: null,
      alt: "A photograph from age one"
    },
    {
      age: 2,
      title: "TINY DISCOVERIES",
      text: "Little fingers found the world one wonder at a time, and every small discovery became a whole new adventure.",
      photo: null,
      alt: "A photograph from age two"
    },
    {
      age: 3,
      title: "LITTLE DREAMS",
      text: "The days were soft and slow — filled with giggles, afternoon naps, and a laughter that could light up any room.",
      photo: null,
      alt: "A photograph from age three"
    },
    {
      age: 4,
      title: "BLOSSOMING",
      text: "Like the first flowers of spring, she bloomed — a little braver, a little brighter, with every passing day.",
      photo: null,
      alt: "A photograph from age four"
    },
    {
      age: 5,
      title: "LITTLE MOMENTS",
      text: "Every little step, every little smile, every new discovery became another beautiful memory.",
      photo: null,
      alt: "A photograph from age five"
    },
    {
      age: 6,
      title: "CURIOUS HEART",
      text: "Why is the sky blue? Why do butterflies fly? A curious little heart was growing, asking the sweetest questions.",
      photo: null,
      alt: "A photograph from age six"
    },
    {
      age: 7,
      title: "SUNSHINE DAYS",
      text: "Some years are made of sunshine. This one sparkled with playtime laughter and skies that never seemed to end.",
      photo: null,
      alt: "A photograph from age seven"
    },
    {
      age: 8,
      title: "LITTLE STAR",
      text: "Somewhere between the games and the giggles, a quiet little star began to shine a little brighter.",
      photo: null,
      alt: "A photograph from age eight"
    },
    {
      age: 9,
      title: "ALMOST TEN",
      text: "The final year of the single digits — still small enough to dream wildly, already big enough to wonder.",
      photo: null,
      alt: "A photograph from age nine"
    },
    {
      age: 10,
      title: "GROWING UP",
      text: "Time moved forward, but those little moments stayed forever.",
      photo: null,
      alt: "A photograph from age ten"
    },
    {
      age: 11,
      title: "BRIGHT & BRAVE",
      text: "Eleven brought new books, new questions, new dreams — and a heart that grew braver with every single one.",
      photo: null,
      alt: "A photograph from age eleven"
    },
    {
      age: 12,
      title: "A DOZEN WISHES",
      text: "Twelve candles, twelve wishes, and a thousand little moments in between that made the whole year glow.",
      photo: null,
      alt: "A photograph from age twelve"
    },
    {
      age: 13,
      title: "A NEW CHAPTER",
      text: "Thirteen arrived quietly, turning the page into something new. And she walked into it beautifully.",
      photo: null,
      alt: "A photograph from age thirteen"
    },
    {
      age: 14,
      title: "DREAMING BIGGER",
      text: "The dreams grew bigger. The playlists grew louder. And the world started to feel full of doors waiting to open.",
      photo: null,
      alt: "A photograph from age fourteen"
    },
    {
      age: 15,
      title: "BECOMING HERSELF",
      text: "Somewhere between childhood and growing up, a beautiful personality began to shine.",
      photo: null,
      alt: "A photograph from age fifteen"
    },
    {
      age: 16,
      title: "SWEET SIXTEEN",
      text: "Sixteen — golden afternoons, inside jokes, big first dreams, and little moments that felt like movies.",
      photo: null,
      alt: "A photograph from age sixteen"
    },
    {
      age: 17,
      title: "ALMOST EIGHTEEN",
      text: "One last year of being seventeen — looking back at how far she had come, and forward to everything ahead.",
      photo: null,
      alt: "A photograph from age seventeen"
    },
    {
      age: 18,
      title: "THE BEAUTIFUL NOW",
      text: "Eighteen years later, look at the person you have become. And the best chapters are still waiting to be written.",
      photo: null,   // <- your best current photograph, e.g. "age-18.jpg"
      alt: "A recent photograph of Shreejita at eighteen"
    }
  ],

  /* ------------------------------------------------------------------
     LETTERS BETWEEN THE TIMELINE
     after: the age milestone this letter appears after.
     variant: "ivory" | "blush" | "midnight"
  ------------------------------------------------------------------ */
  letters: [
    {
      id: "letter-1",
      after: 3,
      variant: "ivory",
      eyebrow: "A LETTER · CHAPTER ONE",
      title: "TO THE LITTLE GIRL WHO GREW UP…",
      lines: [
        "Time has a beautiful way of moving forward.",
        "The tiny hands, the innocent smiles,",
        "the little dreams, and all those moments",
        "slowly became memories.",
        "And somehow, through every passing year,",
        "you became someone worth celebrating."
      ],
      signature: "— from everyone who watched you grow"
    },
    {
      id: "letter-2",
      after: 8,
      variant: "blush",
      eyebrow: "A LETTER · CHAPTER TWO",
      title: "LOOK HOW FAR YOU HAVE COME.",
      lines: [
        "From your first little steps",
        "to the person standing here today,",
        "every version of you",
        "deserves to be remembered.",
        "And every version of you is loved."
      ],
      signature: "— with pride, always"
    },
    {
      id: "letter-3",
      after: 13,
      variant: "midnight",
      eyebrow: "A LETTER · CHAPTER THREE",
      title: "DEAR YOU…",
      lines: [
        "Never forget how special your existence is.",
        "Never stop smiling, dreaming, growing,",
        "and discovering everything beautiful",
        "that life still has waiting for you.",
        "The world is softer with you in it."
      ],
      signature: "— with all our love"
    },
    {
      id: "letter-4",
      after: 16,
      variant: "ivory",
      eyebrow: "A LETTER · CHAPTER FOUR",
      title: "ALMOST EIGHTEEN…",
      lines: [
        "One year left of being the girl you were.",
        "One year until the girl you are becoming.",
        "So here is to the in-between —",
        "to the growing, the glowing,",
        "and the becoming."
      ],
      signature: "— we are so proud of you"
    }
  ],

  /* ------------------------------------------------------------------
     AGE 18 FINALE (the cinematic dark chapter)
  ------------------------------------------------------------------ */
  finale: {
    eyebrow: "THE FINAL CHAPTER",
    titleTop: "AND JUST LIKE THAT…",
    titleMain: "SHE'S <em>18.</em>",
    lines: [
      "Eighteen years of little moments,",
      "beautiful memories, lessons, laughter,",
      "and countless reasons to smile.",
      "Today, we celebrate you."
    ]
  },

  /* ------------------------------------------------------------------
     FINAL CELEBRATION
  ------------------------------------------------------------------ */
  celebration: {
    title: "HAPPY <em>18TH</em> BIRTHDAY!",
    subtitle: "May your next chapter be even more beautiful than everything that brought you here.",
    replayButton: "REPLAY OUR LITTLE JOURNEY",
    letterButton: "READ ONE LAST LETTER"
  },

  /* ------------------------------------------------------------------
     THE LAST LETTER (revealed by the button — no backend needed)
  ------------------------------------------------------------------ */
  finalLetter: {
    eyebrow: "ONE LAST LETTER",
    title: "BEFORE THE CANDLES…",
    lines: [
      "Eighteen years ago, the world quietly received",
      "its most beautiful gift — you.",
      "",
      "Since then, you have been the smile in our hardest days,",
      "and the light in our ordinary ones.",
      "",
      "May you carry every memory like a lantern,",
      "and every dream like wings.",
      "",
      "Fly gently. Fly bravely. Fly beautifully.",
      "This is eighteen — and it is already yours."
    ],
    signature: "Happy birthday, {name}. We love you — today and always."
  },

  /* ------------------------------------------------------------------
     THE FOREVER BLOOM — the code-grown bouquet section
     (all copy for the animated flower experience lives here)
  ------------------------------------------------------------------ */
  bloom: {
    eyebrow: "A GIFT THAT NEVER FADES",
    title: "THE FOREVER <em>BLOOM</em>",
    subtitle: "Every petal here was grown from pure code — a bouquet that will never wilt, made for a girl who never stops blooming.",
    hint: "touch the bouquet · it blooms for you"
  },

  /* ------------------------------------------------------------------
     FOOTER
  ------------------------------------------------------------------ */
  footer: {
    line1: "Made with love, butterflies and pixel memories",
    line2: "{name} · 18 years of magic"
  }
};
