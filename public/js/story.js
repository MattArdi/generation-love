// GENERATION LOVE: all game content lives here.
//
// TEXT MARKUP
//   {word|tooltip}                 yellow keyword, tooltip on hover
//   {word|tooltip|illustrationId}  yellow keyword, tooltip on hover, illustration on click
//   Each string in `text` is one paragraph.
//
// SCENE FIELDS
//   image:    key from `images` (the main picture)
//   overlay:  { image: key, opacity: 0..1 } drawn on top; used for the gray-to-green blend
//   ambient:  key from `audio` (looped background track), or null for silence
//   text:     array of paragraphs
//   choices:  [{ label, next }] to go to a scene, or [{ label, ending }] to end the game
//
// ENDINGS have the same fields as scenes, plus `title`, and no choices.

export const story = {
  title: "GENERATION LOVE",
  tagline: "A letter from his mother holds the only seeds in the valley that don't need permission to grow.",
  start: "activation-day",

  images: {
    gray: "img/landscape-gray.png",
    green: "img/landscape-green.png",
  },

  illustrations: {
    incubator: {
      src: "img/incubator.png",
      caption: "Covenant household incubator. Leased, never sold.",
    },
    letter: {
      src: "img/letter.png",
      caption: "Your mother's handwriting. Seeds that need nothing but soil and time.",
    },
  },

  // Looped ambient tracks. Drop the files into public/audio/.
  // Missing files fail silently, so the game runs without them.
  audio: {
    wind: "audio/wind.mp3",
    hum: "audio/incubator-hum.mp3",
    birdsong: "audio/birdsong.mp3",
  },

  scenes: {
    "activation-day": {
      image: "gray",
      ambient: "wind",
      text: [
        "Activation Day. You are the village technician, so you service Odile's {incubator|Leased, never sold. Property of COVENANT.|incubator} before your own.",
        "Her card goes in. The light turns red. ACTIVATION WITHHELD.",
      ],
      choices: [
        { label: "CHECK YOUR OWN", next: "own-incubator" },
      ],
    },

    "own-incubator": {
      image: "gray",
      ambient: "hum",
      text: [
        "Your own unit hums, thinks, and answers in the same red. ACCOUNT IN ARREARS.",
        "The season's {grain|Yellow, uniform, dormant. Without activation it is gravel.} sits in its sack, waiting for permission.",
      ],
      choices: [
        { label: "GO HOME", next: "letter" },
      ],
    },

    "letter": {
      image: "gray",
      ambient: "wind",
      text: [
        "That night, an envelope under the door. The handwriting is your {mother's|You were told she died when you were six.}.",
        "Inside: {seeds|Not yellow. Not uniform. Every one different.|letter}, a pressed {flower|The first one you have ever held.}, and one line.",
        "Over the mountain. Borrow, grow, return.",
      ],
      choices: [
        { label: "PUT IT DOWN", next: "detection" },
      ],
    },

    "detection": {
      image: "gray",
      ambient: "hum",
      text: [
        "You set the letter on the table. Beside it, the {incubator|It has never spoken without being asked.|incubator} wakes.",
        "UNREGISTERED GENETIC MATERIAL DETECTED. {HERITAGE RECOVERY|Covenant's reward programme for surrendered seed.} REWARD: ARREARS CLEARED. ONE NEIGHBOUR'S RATION ACTIVATED.",
        "The intake slot glows. It does not insist. It waits. Someone knocks. It is Odile.",
      ],
      choices: [
        { label: "SUBMIT THE LETTER", ending: "surrender" },
        { label: "TELL ODILE", next: "odile" },
      ],
    },

    "odile": {
      image: "gray",
      ambient: "wind",
      text: [
        "She listens. She does not ask you to stay.",
        "\"Bring something back.\"",
      ],
      choices: [
        { label: "WALK TO THE MOUNTAIN", next: "crossing-1" },
      ],
    },

    "crossing-1": {
      image: "gray",
      overlay: { image: "green", opacity: 0.25 },
      ambient: "wind",
      text: [
        "The path climbs. The dust thins. Somewhere above you, a sound you do not recognise.",
      ],
      choices: [
        { label: "KEEP CLIMBING", next: "crossing-2" },
      ],
    },

    "crossing-2": {
      image: "gray",
      overlay: { image: "green", opacity: 0.6 },
      ambient: "birdsong",
      text: [
        "Over the ridge: a {hedgerow|A living fence. Nobody planted it in rows.}. The sound is birds.",
      ],
      choices: [
        { label: "GO DOWN", next: "library" },
      ],
    },

    "library": {
      image: "green",
      ambient: "birdsong",
      text: [
        "The {Library|Steep land Covenant never wanted. Forty years of hands.} is not a welcome party. It is a season of work: terraces, compost, a hungry month before harvest.",
        "Your mother is old now. She teaches you to fold {seed papers|Borrow, grow, return.|letter}.",
      ],
      choices: [
        { label: "STAY THE SEASON", next: "harvest" },
      ],
    },

    "harvest": {
      image: "green",
      ambient: "birdsong",
      text: [
        "Harvest. The slopes are loud with things you cannot name yet.",
        "Some here want to close the passes and keep all this safe. They call themselves {the Wall|The Library's own escapists.}. Your mother calls them tired.",
      ],
      choices: [
        { label: "BORROW SEED AND GO BACK", ending: "return" },
        { label: "STAY BEHIND THE WALL", ending: "wall" },
      ],
    },
  },

  endings: {
    surrender: {
      title: "HERITAGE RECOVERED",
      image: "gray",
      ambient: "hum",
      text: [
        "Both incubators hum. Odile eats this year.",
        "Next season's sack arrives with a new line on the label: NOW WITH HERITAGE DROUGHT TOLERANCE.",
      ],
    },

    return: {
      title: "BORROW, GROW, RETURN",
      image: "gray",
      overlay: { image: "green", opacity: 0.2 },
      ambient: "birdsong",
      text: [
        "You come down into the gray with a pocket full of letters.",
        "At Odile's door, one small square of green.",
        "It will take as long as it took to break. Longer. Start.",
      ],
    },

    wall: {
      title: "THE WALL",
      image: "green",
      ambient: "birdsong",
      text: [
        "You stay. The passes close. The green holds.",
        "On the other side of the mountain, nothing changes.",
      ],
    },
  },
};
