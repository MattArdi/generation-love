// SEEDS OF LOVE: all game content lives here.
//
// TEXT MARKUP (each string in `text` is one paragraph)
//   {word}                  yellow keyword; tooltip (and illustration, if any) from `glossary`,
//                           looked up by the word in lower case, e.g. {Heritage Recovery}
//   {word|@key}             same, but looked up under a different glossary key
//   {word|tooltip}          yellow keyword with the tooltip written inline
//   {word|tooltip|illoId}   same, and opens illustration `illoId` on click
//   [[label|actionId]]      green clickable [label] inside the text; runs scene.actions[actionId]
//
// SCENE FIELDS
//   image:          key from `images`
//   overlay:        optional { image: key, opacity: 0..1 } blended on top
//   ambient:        key from `audio` (looped), or null for silence
//   text:           array of paragraphs
//   actions:        { id: { effect, once, reveal, showChoices } }
//                     effect:      { type: "flash", image: key, sfx: audioKey }
//                     once:        true = the action can only be used once
//                     reveal:      paragraphs appended to the text when clicked
//                     showChoices: true = the choices appear after this action
//   choicesHidden:  true = choices stay hidden until an action with showChoices runs
//   choices:        [{ label, next }]        go to another scene
//                   [{ label, ending }]      go to an ending
//                   [{ label, reveal: [...] }]  add text, then the option disappears
//                   [{ label, reveal: [...], moment: true }]  the text appears alone, centred
//                                             on an empty screen; other options centred below
//
// ENDINGS have image, overlay, ambient, title and text.

export const story = {
  title: "SEEDS OF LOVE",
  description:
    "You are the GREEN MAN. You live in Valley, where farming the commercial seed is all that's left. " +
    "When you find free seed, will you sell it for a better life or grow it and take control of your own destiny?",
  start: "auntie-mollie",

  // All artwork. Swap a file by changing its path here.
  images: {
    commercialMountain: "img/commercial_mountain.png",
    commercialMountainThunder: "img/commercial_mountain_thunder.png",
    commercialHouse: "img/commercial_house.webp",
    commercialInterior: "img/commercial_interior.png",
    freeMountain: "img/free_mountain.png",
    freeHouse: "img/free_house.webp",
    forestGrave: "img/forest_grave.png",
    snowMountain: "img/snow_mountain.png",
    snowMountainTrees: "img/snow_mountain_trees.webp",
    // Earlier versions, still used by the poster mockups.
    gray: "img/landscape-gray.png",
    green: "img/landscape-green.png",
  },

  illustrations: {
    incubator: {
      src: "img/incubator.webp",
      caption: "PLACEHOLDER: incubator description.",
    },
    letter: {
      src: "img/letter.webp",
      caption: "PLACEHOLDER: letter description.",
    },
  },

  // Tooltips for {keywords}. Keys are lower case.
  glossary: {
    "incubator": { tip: "PLACEHOLDER: incubator tooltip.", illustration: "incubator" },
    "seeds": { tip: "PLACEHOLDER: seeds tooltip." },
    "purify": { tip: "PLACEHOLDER: purify tooltip." },
    "terrible": { tip: "PLACEHOLDER: terrible tooltip." },
    "let go": { tip: "PLACEHOLDER: let go tooltip." },
    "heritage recovery": { tip: "PLACEHOLDER: Heritage Recovery tooltip." },
    "old seed": { tip: "PLACEHOLDER: old seed tooltip." },
    "mountain-mad": { tip: "PLACEHOLDER: mountain-mad tooltip." },
    "letter": { tip: "PLACEHOLDER: letter tooltip.", illustration: "letter" },
  },

  // Looped ambient tracks and one-off sound effects. Drop the files into public/audio/.
  // Missing files fail silently, so the game runs without them.
  audio: {
    wind: "audio/wind.mp3",
    rain: "audio/rain.mp3",
    birdsong: "audio/birdsong.mp3",
    hum: "audio/incubator-hum.mp3",
    thunder: "audio/thunder.mp3",
  },

  scenes: {
    // ---------- Scene 1 ----------
    "auntie-mollie": {
      image: "commercialMountain",
      ambient: "wind",
      text: [
        "Right then auntie! Your {incubator}'s right as rain now. How's your harvest been this year, Auntie Mollie?",
        "Real bad, real bad. The storms've been killin' mah {seeds} like no other this year! How'm I to survive another year? I've barely got enough to ride out this winter, much less {purify} the next season's seeds.",
        "[[You can hear the distant thunder.|thunder]]",
        "Aw, well, ya better be heading home. Green Man be gone!",
        "Alright, Auntie Mollie. Stay safe. I'm sure we'll be able to chip in something.",
      ],
      actions: {
        thunder: {
          effect: { type: "flash", image: "commercialMountainThunder", sfx: "thunder" },
        },
      },
      choices: [
        { label: "Head home.", next: "porch" },
      ],
    },

    // ---------- Scene 2 ----------
    "porch": {
      image: "commercialHouse",
      ambient: "wind",
      text: [
        "Sigh.",
        "The crop's been absolutely {terrible} for the whole year. I'm running out of cash to purify my own seed, even with my duties as a Green. The rest of the village must be doing equally badly. We might have to {let go} of Auntie Mollie to survive the season.",
        "If only we had some of the seed vault stash left -- we could have sold it to {Heritage Recovery}. They're paying so much for {old seed} now. It's insane.",
      ],
      choices: [
        {
          label: "Sit and daydream on the porch.",
          moment: true,
          reveal: [
            "I miss mother... ever since she went {mountain-mad}, the whole village's been doing worse.",
          ],
        },
        { label: "Head in.", next: "interior" },
      ],
    },

    // ---------- Scene 3 ----------
    "interior": {
      image: "commercialInterior",
      ambient: "rain",
      text: [
        "This old house. Leaky when it rains, creaky floorboards. Nothing to eat other than grown seed, except when we let someone go.",
        "Eh, what's this under the floorboards?",
        "[[Pry up a floorboard.|pry]]",
      ],
      actions: {
        pry: {
          once: true,
          reveal: ["Oh, it's a {letter}."],
          showChoices: true,
        },
      },
      choicesHidden: true,
      choices: [
        { label: "To be continued.", ending: "to-be-continued" },
      ],
    },
  },

  endings: {
    "to-be-continued": {
      title: "TO BE CONTINUED",
      image: "commercialInterior",
      ambient: "rain",
      text: [
        "PLACEHOLDER: the story continues from the letter.",
      ],
    },
  },
};
