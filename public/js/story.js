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
//                   [{ id, label, steps: [...], dim: true }]  each click adds the next line
//                                             (and darkens the picture); gone after the last.
//                                             A step can also be { text: "..." or [...], image: key }
//                                             to add several paragraphs and fade to another picture
//                   [{ label, requires: id, ... }]  only shown once option `id` has finished
//                   [{ label, hideAfter: id, ... }] hidden once option `id` has finished
//   moment:         true = the whole scene is text alone on a black screen
//   fadeToBlack:    true = after the last line, the picture slowly fades to black,
//                   then the options appear
//
// GLOSSARY entries: { tip, illustration, action }. `action` names an action of the
// current scene that runs when the keyword is clicked (after its illustration closes).
// Keywords with an illustration, or without a tip, show no tooltip; illustrated ones pulse.
//
// ILLUSTRATIONS: { src, caption } for a short caption, or { src, text: [...], letter: [...] }
// for narration plus a quoted document, typed out in a scrolling box.
//
// ENDINGS have image, overlay, ambient, title and text.

export const story = {
  title: "SEEDS OF LOVE",
  description:
    "You are the GREEN MAN. You live in Valley, where farming the commercial seed is all that's left. " +
    "When you find free seed, will you sell it for a better life or grow it and take control of your own destiny?",
  start: "auntie-mollie",

  // Scene 12, the final screen: these images fade from one to the next, in this order.
  finalSlides: ["snowMountainTrees", "forestGrave", "freeHouse", "freeMountain"],
  finalAmbient: "birdsong",

  // The [ACKNOWLEDGEMENTS] screen. Items are plain text, or { text, url } for a link.
  acknowledgements: [
    {
      heading: "Made by",
      items: ["PLACEHOLDER: your name."],
    },
    {
      heading: "Pixel art",
      items: ["PLACEHOLDER: credit the artist and licence of every image in public/img."],
    },
    {
      heading: "Music and sound",
      items: ["PLACEHOLDER: credit the source and licence of every file in public/audio."],
    },
    {
      heading: "Font",
      items: [{ text: "VT323 by Peter Hull, SIL Open Font License.", url: "https://fonts.google.com/specimen/VT323" }],
    },
    {
      heading: "Real-world sources",
      items: [
        { text: "GRAIN, Seeds, sovereignty, struggle (December 2024).", url: "https://grain.org/en/article/7214-seeds-sovereignty-struggle-the-ongoing-battle-against-upov-seed-privatisation" },
        { text: "The Guardian, plant patents and small breeders (January 2024).", url: "https://www.theguardian.com/environment/2024/jan/25/plant-patents-large-companies-intellectual-property-small-breeders" },
        { text: "Singapore Botanic Gardens Seed Bank.", url: "https://sbg.nparks.gov.sg/attractions/museums-and-galleries/seed-bank/" },
      ],
    },
  ],

  // All artwork. Swap a file by changing its path here.
  images: {
    commercialMountain: "img/commercial_mountain.png",
    commercialMountainThunder: "img/commercial_mountain_thunder.png",
    commercialHouse: "img/commercial_house.webp",
    commercialInterior: "img/commercial_interior.png",
    commercialHouseWinter: "img/commercial_house_winter.webp",
    mountainPeople: "img/mountain_people.webp",
    mountainPeopleDusk: "img/mountain_people_dusk.png",
    freeMountain: "img/free_mountain.png",
    freeHouse: "img/free_house.webp",
    forestGrave: "img/forest_grave.png",
    commercialSnowMountain: "img/commercial_snow_mountain.png",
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
      alt: "An open envelope full of golden seeds.",
      text: [
        "A bunch of seeds, golden seeds, spill out onto the ground. The letter's written on an old COVENANT contract. The copy we get every year, when we purify seeds. Reminding us that the grown seed can only be eaten, that replanting it won't work. A symbol of our servitude. I recognize Mother's scrawling writing -- her journals are on the wall.",
      ],
      letter: [
        "Son,",
        "I remember the days when we had our own seed. Before we sold them all to COVENANT. Before the incubator.",
        "These are the last of our free seed. It grows true. Won't be the best crop, but hardy. Lived through many a storm, in the old times. Fourteen generations of the family bred this seed. Use it well. The floorboards hide the seeds from the incubator.",
        "I'm going to go climb the mountain now. They say the Mountain People are free, that they breed seed like in our old days. I was born free. I'll die free or die trying.",
      ],
    },
  },

  // Tooltips for {keywords}. Keys are lower case.
  glossary: {
    "incubator": { illustration: "incubator", action: "incubator" },
    "thunder": { action: "thunder" },
    "seeds": { tip: "PLACEHOLDER: seeds tooltip." },
    "purify": { tip: "PLACEHOLDER: purify tooltip." },
    "green": { tip: "A Green keeps Valley's incubators running for COVENANT." },
    "terrible": { tip: "PLACEHOLDER: terrible tooltip." },
    "let go": { tip: "PLACEHOLDER: let go tooltip." },
    "heritage recovery": { tip: "PLACEHOLDER: Heritage Recovery tooltip." },
    "old seed": { tip: "PLACEHOLDER: old seed tooltip." },
    "mountain-mad": { tip: "PLACEHOLDER: mountain-mad tooltip." },
    "letter": { illustration: "letter", action: "readLetter" },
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
        "I close the panel. Auntie Mollie's incubator hums green again.",
        "Right then, Auntie! Your {incubator}'s right as rain now. How's your harvest been this year, Auntie Mollie?",
      ],
      actions: {
        // Runs when the player closes the incubator (see glossary "incubator").
        incubator: {
          once: true,
          reveal: [
            "Real bad, real bad. The storms've been killin' mah {seeds} like no other this year! How'm I to survive another year? I've barely got enough to ride out this winter, much less {purify} the next season's seeds.",
            "You can hear the distant {thunder}.",
            "Aw, well, ya better be heading home. Green Man be gone!",
            "Alright, Auntie Mollie. Stay safe. I'm sure we'll be able to chip in something.",
          ],
          showChoices: true,
        },
        // Runs every time "thunder" is clicked.
        thunder: {
          effect: { type: "flash", image: "commercialMountainThunder", sfx: "thunder" },
        },
      },
      choicesHidden: true,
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
        "The crop's been absolutely {terrible} for the whole year. I'm running out of cash to purify my own seed, even with my duties as a {Green}. The rest of the village must be doing equally badly. We might have to {let go} of Auntie Mollie to survive the season.",
        "If only we'd kept any of the family's old seed. We could have sold it to {Heritage Recovery}. They're paying so much for {old seed} now. It's insane.",
      ],
      choices: [
        {
          label: "Sit and daydream on the porch.",
          moment: true,
          reveal: [
            "I miss mother... ever since she went {mountain-mad}, this house has been doing worse.",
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
        },
        // Runs when the player closes the letter (see glossary "letter").
        readLetter: {
          once: true,
          reveal: [
            "The incubator next to me whirs to life. The screen on it reads \"UNREGISTERED GENETIC MATERIAL DETECTED. TURN IN TO HERITAGE RECOVERY WITHIN 24 HOURS. RICHES AWAIT.\"",
            "My breath catches. This could save Auntie Mollie. Or it could make me rich. I could trade for a new motorbike from COVENANT, at least. But what would Mother say?",
          ],
          showChoices: true,
        },
      },
      choicesHidden: true,
      choices: [
        { label: "Submit mother's seed.", ending: "heritage-recovered", hideAfter: "think" },
        { id: "think", label: "Think about it.", reveal: ["I'll think about it tomorrow. Let's make dinner."] },
        { label: "Continue.", requires: "think", next: "fence" },
      ],
    },

    // ---------- Scene 4 ----------
    "fence": {
      image: "commercialSnowMountain",
      ambient: "wind",
      text: [
        "Morning. There's a fence at the edge of the mountains. COVENANT built it, when they came to take over Valley. Plastered all over are signs: \"SERVICE AREA ENDS. DEATH AWAITS.\"",
        "Mother used to say COVENANT never bothered to claim these gods-damned mountains because no one could farm them. But they still bothered to brand the people who tried to climb the mountains '{mountain-mad}.'",
        "I could put the seeds back. Or I could submit. But I want to be free, and see Mother again. Plus, the seed will only help COVENANT oppress us more.",
      ],
      choices: [
        { label: "Submit mother's seed.", ending: "heritage-recovered" },
        { label: "Put the seeds back.", ending: "under-the-floorboards" },
        { label: "Climb in hope.", next: "climb" },
      ],
    },

    // ---------- Scene 5 ----------
    "climb": {
      image: "commercialSnowMountain",
      ambient: "wind",
      text: [
        "I climb the fence as the sun rises. In honor of Mother.",
      ],
      choices: [
        {
          id: "climb",
          label: "Climb.",
          dim: true,
          steps: [
            "It's cold.",
            "Valley looks so far away.",
            "The fields are glinting golden in the sun.",
            "I wonder what Auntie Mollie will think when she finds my house empty.",
            "Will COVENANT replace me?",
            "Just another Green Man.",
            "Good-night world.",
          ],
        },
        { label: "Wake up.", requires: "climb", next: "mountain-people" },
      ],
    },

    // ---------- Scene 6 ----------
    "mountain-people": {
      image: "mountainPeople",
      ambient: "birdsong",
      text: [
        "The sun is bloody blinding.",
        "Wait, I'm alive? I'm alive! I have a splitting headache, but I'm alive!",
        "Welcome back to the land of the living, Green Man.",
        "Where am I?",
        "You found the Mountain People. Or more accurately, the Mountain People found you, Green Man.",
        "I sit up. I'm in a colourful tent. The sun filters in through the gap. A burly man is cross-legged, making tea.",
        "The Mountain Man pushes a cup of tea into my hand. I take a sip. It tastes... heavenly. It tastes real, unlike the tea we make from the grown seed.",
        "We found your mother's letter in your pocket, Green Man. She passed, but her seed joined our seed. They brought flood and storm resistance just as the storms began to get real bad.",
        "I slump.",
        "Don't worry, Green Man. She lives on in the seed. In our shared heritage. Come and see.",
        "He stands, offers his hand, and I take it.",
      ],
      choices: [
        { label: "Leave the tent.", next: "seasons" },
      ],
    },

    // ---------- Scene 7 ----------
    "seasons": {
      image: "mountainPeople",
      ambient: "birdsong",
      text: [
        "I stay a time with the Mountain People. I learn their practices, their histories.",
      ],
      choices: [
        {
          id: "seasons",
          label: "Next season.",
          steps: [
            "Spring. The People keep their seed in hidden barns across the mountains. Each community knows the locations, and contributes where they can. If a community takes, they give back. I give Mother's seed -- her seed, back with her seed.",
            "Summer. The People farm the rough mountainsides with care, ensuring the fields aren't depleted. Each field is fallow for a time after planting, to allow the nutrients time to return.",
            "Fall. The People harvest. A time of renewing the community barns with the most successful seeds. A time of joy and celebration.",
            {
              image: "mountainPeopleDusk",
              text: [
                "Winter. The People conserve strength, and seed. Everyone goes a bit hungry, but everyone survives. A COVENANT buyer pays in bread if we sell seed, but the Mountain People would rather go hungry than submit.",
                "By the time my second Fall ends, I begin to think of Valley. Should I stay, or return with what I've learned? I could help Valley, but there's no telling what COVENANT would do to me if I return.",
              ],
            },
          ],
        },
        { label: "Stay with the Mountain People.", requires: "seasons", ending: "the-wall" },
        { label: "Return to Valley.", requires: "seasons", next: "return" },
      ],
    },

    // ---------- Scene 8 ----------
    "return": {
      image: "commercialHouse",
      ambient: "wind",
      text: [
        "The journey home is surprisingly easy. I took free seed from the community barns according to my right, and no more. It would be enough for Valley. The Mountain People gave me tea, too. How I love tea. I reach the fence just as the first snow falls.",
        "Home is... dilapidated and dusty. But miraculously, still standing. It's as if COVENANT, and Valley, have just forgotten about me. Almost.",
        "The incubator is still there, too. But the screen is red, and it says ACCOUNT FLAGGED: MOUNTAIN-MAD. PURIFICATION CAPABILITIES REVOKED.",
        "Suddenly, the screen flashes. It says HERITAGE RECOVERY WELCOMES YOU! RICHES AWAIT. FAILURE TO COMPLY MAY LEAD TO SERVICE REVOCATION FOR COMMUNITY.",
        "Auntie Mollie is the first to come by.",
        "Green Man, why have you come back?",
        "Auntie! I have learned so much from the Mountain People. I have seed -- as good or better than COVENANT's. Free seed.",
        "If only you'd come sooner. Valley's dying, Green Man. We have only a li'l grown seed left, and none left to trade for purification next seas'n. But you can feed us, now! Food for days!",
        "Every house has just enough grown seed left to feed its own, and not a grain to spare. I look down at my seed. It would be enough to feed me through the winter. Or enough to start a garden for every family in Valley.",
      ],
      choices: [
        { label: "Give to Heritage Recovery.", ending: "heritage-recovered", hideAfter: "spring" },
        {
          id: "spring",
          label: "Save for Spring.",
          reveal: [
            "I'm sorry, Auntie. If we eat it now, there'll be nothing to plant come spring.",
          ],
        },
        { label: "Continue.", requires: "spring", next: "winter" },
      ],
    },

    // ---------- Scene 9 ----------
    "winter": {
      image: "commercialHouseWinter",
      fadeToBlack: true,
      ambient: "wind",
      text: [
        "COVENANT make good on their threat. They switch off every single incubator in the village. No purification next season.",
        "I have just enough seed for everyone to plant, come spring. I fold them up into neat packets, using old COVENANT contracts that I'd kept for some unknown reason. Then I give them out.",
        "Only Auntie Mollie has the presence of mind to put two and two together. If I give out all my seed, what will I eat for winter?",
        "Auntie, I climbed the mountain expecting to die. The Mountain People saved me. I'm living on their time, and I've done everything I've wanted to do. So, this is the end of my story. But it's just the start of Valley's story.",
        "I only have one last wish, Auntie. Bury me here in Valley, so I'll always be with you all.",
      ],
      choices: [
        { label: "Continue.", next: "spring" },
      ],
    },

    // ---------- Scene 10 ----------
    "spring": {
      image: "freeMountain",
      ambient: "birdsong",
      text: [
        "Now, when spring comes to Valley, Valley greets it in green. Green! The color of the free seed!",
        "COVENANT cuts off commercial seed to Valley. But Valley's got the free seed, now. The first harvest of free seed is small; just enough to live. But the second is grand, and Valley fills the barn with seed. With each successive harvest, Valley celebrates the Green Man.",
      ],
      choices: [
        { label: "Visit the Green Man's grave.", next: "grave" },
      ],
    },

    // ---------- Scene 11 ----------
    "grave": {
      image: "forestGrave",
      ambient: "birdsong",
      text: [
        "They buried him on a shaded mound, facing COVENANT's great city. A reminder that while Valley might be free, the city isn't. Not yet.",
        "That's your job, journeyman.",
      ],
      choices: [
        {
          id: "meaning",
          label: "What do you mean?",
          reveal: [
            "Traditional farming practices are under threat across the world.",
            "COVENANT is a story. The rest of this is not.",
          ],
        },
        // Real-world cases. Sources: GRAIN, "Seeds, sovereignty, struggle" (Dec 2024),
        // https://grain.org/en/article/7214-seeds-sovereignty-struggle-the-ongoing-battle-against-upov-seed-privatisation
        // and The Guardian (25 Jan 2024),
        // https://www.theguardian.com/environment/2024/jan/25/plant-patents-large-companies-intellectual-property-small-breeders
        {
          id: "show",
          label: "Show me.",
          requires: "meaning",
          steps: [
            "Worldwide. Four major seed companies dominate the global commercial seed market. They lobby developing countries aggressively to use corporate seeds -- which farmers cannot replant and which often destroy the diversity of crops previously being used.",
            "Africa. Millions of African small-scale producers depend on having diverse varieties of crop. They are crucial to food sovereignty, nutrition, and sustainment of livelihoods. But the African Union is attempting to harmonise seed law, allowing seed companies to enter more areas, outcompete unprotected local varieties, and take away food sovereignty for millions.",
            "Latin America. Free trade agreements reinforce the passing of \"Monsanto Laws\" which make it illegal to save, share, or exchange seeds. Farmers' unions are fighting the laws, but it's a losing battle.",
            "Asia. Since the 1990s, SEAsian farmers have been fighting seed law. In Indonesia, a lawsuit brought by a seed company resulted in sentences after alleged IP infringement. Vietnam's seed industry, once dominated by hundreds of small 'seed clubs', has become controlled by a number of large MNCs.",
          ],
        },
        {
          id: "action",
          label: "What can I do?",
          requires: "show",
          steps: [
            "Support seed banks in your area, like the Singapore Botanic Gardens Seed Bank. They help protect and preserve biodiversity.",
            "Buy from farmers who save and share their own seed.",
            {
              text: [
                "Check your daily essentials. Find the companies that use sustainable practices and support biodiversification, and give your money to them.",
                "Borrow, grow, return.",
              ],
            },
          ],
        },
        { label: "Continue.", requires: "action", final: true },
      ],
    },
  },

  endings: {
    // ---------- Ending A ----------
    "heritage-recovered": {
      title: "HERITAGE RECOVERED",
      image: "commercialMountain",
      ambient: "hum",
      text: [
        "PLACEHOLDER: Ending A. You submit Mother's seed. Auntie Mollie eats this winter. Next season's COVENANT seed arrives with a new line on the sack: NOW WITH HERITAGE DROUGHT TOLERANCE.",
      ],
    },

    // ---------- Ending B ----------
    "under-the-floorboards": {
      title: "UNDER THE FLOORBOARDS",
      image: "commercialInterior",
      ambient: "rain",
      text: [
        "PLACEHOLDER: Ending B. You put the seeds back under the floorboard. Years later, another Green pries up the same board.",
      ],
    },

    // ---------- Ending C ----------
    "the-wall": {
      title: "THE WALL",
      image: "mountainPeopleDusk",
      ambient: "birdsong",
      text: [
        "PLACEHOLDER: Ending C. I stay with the Mountain People. The pass closes behind me. The mountain holds. Down in Valley, nothing changes.",
      ],
    },

  },
};
