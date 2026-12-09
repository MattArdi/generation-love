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
    "You are the Green Man. You live in Valley, where farming the commercial seed is all that's left. " +
    "When you find free seed, will you sell it for a better life or grow it and take control of your own destiny?",
  start: "auntie-mollie",

  // Scene 12, the final screen: these images fade from one to the next, in this order.
  finalSlides: ["freeMountain", "forestGrave", "freeHouse", "snowMountainTrees"],
  finalAmbient: "springtime",

  // The [ACKNOWLEDGEMENTS] screen. A section has `text` (paragraphs, no bullets) and/or
  // `items` (a bulleted list). Both take the usual markup, plus [label](https://...) links.
  // Items can also be { text, url } to show the address itself.
  acknowledgements: [
    {
      heading: "Made by",
      text: ["Matthew Ardian Sugiarto (1008060) for 02.180DH Worldbuilding, Fall'26 run."],
    },
    {
      heading: "Pixel art",
      items: [
        "Backgrounds created by [ansimuz](https://opengameart.org/users/ansimuz) under the CC0 license.",
        "Additional pixel art from [CraftPix](https://opengameart.org/users/craftpixnet-2d-game-assets) under the CC-BY 3.0 license.",
        "Pixel art of key game assets {Incubator|@incubator art} and {Free Seed from Mother|@letter art} created by Matthew.",
      ],
    },
    {
      heading: "Music",
      items: [
        "COVENANT theme: [City of Rain](https://opengameart.org/content/city-of-rain) by Scott Elliott under the CC-BY 4.0 license.",
        "MOUNTAIN CLIMB theme: [awesomeness](https://opengameart.org/content/menu-music) by mrpoly under the CC0 license.",
        "MOUNTAIN PEOPLE theme: [TownTheme](https://opengameart.org/content/town-theme-rpg) by cynicmusic under the CC0 license.",
        "SPRINGTIME theme: [Springtime Morning Birdsong](https://opengameart.org/content/springtime-morning-birdsong) by brylie under the CC-BY 4.0 license.",
      ],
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
    {
      heading: "Special thanks",
      items: [
        "My father, who raised me to be socially aware, and my mother, who raised me to never be silent about my convictions.",
        "Sam, whose chicken drumsticks kept me alive while I wrote this textgame 2 hours before the presentation.",
        "Prof. Debbie, whose mod is probably the most enjoyable mod I've taken in SUTD.",
        "My horrific sore throat on 8-10 Dec 2026, which led me to lay in... fugue... for two whole days and allowed me to ideate this textgame fully.",
      ],
    },
    {
      heading: "How and why this topic?",
      text: [
        "Mark Rosewater, head designer of the first trading card game Magic: The Gathering, once said that ['restrictions breed creativity'](https://youtu.be/QHHg99hwQGY?t=3204) and I wholeheartedly agree. I decided to set 3 key restrictions:",
        "1. A textgame. I write very long, so I wanted to try to fix that.",
        "2. Public or Creative Commons pixel art only. No AI art, images, pixelart, etc!",
        "3. The story is mine. I used an AI assistant (Claude) to build the website's code, research the real-world sources, and suggest edits and a few short lines, which I reviewed and chose whether to keep.",
        "Then I went looking for causes. In the end I settled on farming. It started because I wanted to write about a world without copyright (Aaron Swartz is a personal hero of mine). I then realized that this would be jumping the gun -- I should write about how copyright and IP causes sorrow to the world: it takes away cultural innovations that originally benefit the many, and places them in the hands of a few. So I thought close to my heart. At home in Indonesia, I'm a farmer. So why not write about farming?",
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
    // Picture-only versions, for the acknowledgements screen.
    "incubator-art": { src: "img/incubator.webp", caption: "Incubator, by Matthew." },
    "letter-art": { src: "img/letter.webp", caption: "Free Seed from Mother, by Matthew." },
    incubator: {
      src: "img/incubator.webp",
      alt: "A COVENANT incubator full of golden seed.",
      text: [
        "Leased from COVENANT, the global agri-conglomerate. Every household in Valley has one. Commercial seed is distributed in a dormant state by COVENANT -- the incubator purifies the seed, allowing it to grow. It grows for a whole year and must be harvested on time.",
        "Grown seed can be used in two ways. It can be eaten for sustenance, or returned to COVENANT in exchange for cash to activate the incubators. Exorbitant amounts of cash can also be used to buy minor luxuries.",
      ],
    },
    letter: {
      src: "img/letter.webp",
      alt: "An open envelope full of golden seed.",
      text: [
        "A bunch of seed, golden seed, spills out onto the ground. The letter's written on an old COVENANT contract. The copy we get every year, when we purify seed. Reminding us that the grown seed can only be eaten, that replanting it won't work. A symbol of our servitude. I recognise mother's scrawling writing -- her journals are on the wall.",
      ],
      letter: [
        "Son,",
        "I remember the days when we had our own seed. Before we sold it all to COVENANT. Before the incubator.",
        "These are the last of our {free seed}. It grows true. Won't be the best crop, but hardy. Lived through many a storm, in the old times. Fourteen generations of the family bred this seed. Use it well. I've taken half with me. The floorboards hide the seed from the incubator.",
        "I'm going to go climb the mountain now. They say the {Mountain People|@mountain people, as told in valley} are free, that they breed seed like in our old days. I was born free. I'll die free or die trying.",
      ],
    },
  },

  // Tooltips for {keywords}. Keys are lower case.
  glossary: {
    "incubator": { illustration: "incubator", action: "incubator" },
    "thunder": { action: "thunder" },
    // Scene 1
    "seed": { tip: "Commercial seed is Fungusproof®, Quattro-Vita-Enhanced®, and Droughtstrong®. But the storms are something else." },
    "purify": { tip: "Activation of commercial seed through viral gene editing." },
    // Scene 2
    "green": { tip: "Fixer of incubators, essential to the community." },
    "let go": { tip: "When Valley can't feed every mouth, the cultural tradition is to push the least productive into the mountains to die by exposure." },
    "heritage recovery": { tip: "COVENANT's scheme to recover old seed that still has valuable genetic characteristics. These genetic characteristics are then incorporated into commercial seed." },
    "old seed": { tip: "Seed from before COVENANT. Also known as free seed." },
    "mountain-mad": { tip: "COVENANT's term for those who head up into the mountains surrounding Valley." },
    // Scene 3 (the first two appear inside mother's letter)
    "free seed": { tip: "Seed that grows without needing to be purified by COVENANT, containing desirable genetic characteristics." },
    "mountain people, as told in valley": { tip: "Legendary people that live in the mountains, adhering to barbarous practices. At least according to COVENANT textbooks." },
    "dinner": { tip: "Grown seed, boiled, mashed, fried, steamed." },
    // Scene 4
    "mountains": { tip: "They ring Valley, hemming it in." },
    // Scene 6
    "mountain people": { tip: "The people who escaped COVENANT, heading up into the 'unfarmable' mountains. They survive through community strength. Their respective communities, like Valley, let them go." },
    "tent": { tip: "The Mountain People have mastered the art of weaving the fibres of seed stalks into sturdy tents." },
    "tea": { tip: "A drink made from the seed. Evidently, free seed tea tastes better." },
    "joined our seed": { tip: "A Mountain People ritual. The community barns are opened, a new variety is added, and the contributor is celebrated." },
    "letter": { illustration: "letter", action: "readLetter" },
    // Acknowledgements screen
    "incubator art": { illustration: "incubator-art" },
    "letter art": { illustration: "letter-art" },
  },

  // Looped ambient tracks and one-off sound effects. Drop the files into public/audio/.
  // Missing files fail silently, so the game runs without them.
  audio: {
    corpo: "audio/corpo_theme.ogg",                     // scenes 1, 2, 3, 8, 9
    climb: "audio/mountainclimb.ogg",                   // scenes 4, 5
    mountainPeople: "audio/mountain_people_theme.ogg",  // scenes 6, 7
    springtime: "audio/springtime.ogg",                 // everything else
    thunder: "audio/thunder.mp3",                       // sound effect, not added yet
  },
  // Music for the start page and the acknowledgements screen.
  menuAmbient: "springtime",

  scenes: {
    // ---------- Scene 1 ----------
    "auntie-mollie": {
      image: "commercialMountain",
      ambient: "corpo",
      text: [
        "I close the panel. Auntie Mollie's incubator hums green again.",
        "Right then, Auntie! Your {incubator}'s right as rain now. How's your harvest been this year, Auntie Mollie?",
      ],
      actions: {
        // Runs when the player closes the incubator (see glossary "incubator").
        incubator: {
          once: true,
          reveal: [
            "Real bad, real bad. The storms've been killin' mah {seed} like no other this year! How'm I to survive another year? I've barely got enough to ride out this winter, much less {purify} the next season's seed.",
            "I can hear the distant {thunder}.",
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
      ambient: "corpo",
      text: [
        "Sigh.",
        "The crop's been absolutely terrible for the whole year. I'm running out of cash to purify my own seed, even with my extra pay as a {Green}. The rest of the village must be doing equally badly. We might have to {let go} of Auntie Mollie to survive the season.",
        "If only we'd kept any of the family's old seed. We could have sold it to {Heritage Recovery}. They're paying so much for {old seed} now. It's insane.",
      ],
      choices: [
        {
          label: "Sit and daydream on the porch.",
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
      ambient: "corpo",
      text: [
        "This old house. Leaky when it rains, creaky floorboards. Nothing to eat other than grown seed.",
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
            "My breath catches. This could save Auntie Mollie. Or it could make me rich. I could trade for a new motorbike from COVENANT, at least. But what would mother say?",
          ],
          showChoices: true,
        },
      },
      choicesHidden: true,
      choices: [
        { label: "Submit mother's seed.", ending: "heritage-recovered", hideAfter: "think" },
        { id: "think", label: "Think about it.", reveal: ["I'll think about it tomorrow. Let's make {dinner}."] },
        { label: "Continue.", requires: "think", next: "fence" },
      ],
    },

    // ---------- Scene 4 ----------
    "fence": {
      image: "commercialSnowMountain",
      ambient: "climb",
      text: [
        "Morning. There's a fence at the edge of the {mountains}. COVENANT built it, when they came to take over Valley. Plastered all over are signs: \"SERVICE AREA ENDS. DEATH AWAITS.\"",
        "Mother used to say COVENANT never bothered to claim these gods-damned mountains because no one could farm them. But they still bothered to brand the people who tried to climb the mountains {'mountain-mad'|@mountain-mad}.",
        "I could put the seed back. Or I could submit. But I want to be free, and see mother again. Plus, the seed will only help COVENANT oppress us more.",
      ],
      choices: [
        { label: "Submit mother's seed.", ending: "heritage-recovered" },
        { label: "Put the seed back.", ending: "under-the-floorboards" },
        { label: "Climb in hope.", next: "climb" },
      ],
    },

    // ---------- Scene 5 ----------
    "climb": {
      image: "commercialSnowMountain",
      ambient: "climb",
      text: [
        "I climb the fence as the sun rises. In honour of mother.",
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
            "Is that COVENANT's great city, glinting from afar?",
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
      ambient: "mountainPeople",
      text: [
        "The sun is bloody blinding.",
        "Wait, I'm alive? I'm alive! I have a splitting headache, but I'm alive!",
        "Welcome back to the land of the living, Green Man.",
        "Where am I?",
        "You found the {Mountain People}. Or more accurately, the Mountain People found you, Green Man.",
        "I sit up. I'm in a colourful {tent}. The sun filters in through the gap. A burly man is cross-legged, making {tea}.",
        "The Mountain Man pushes a cup of tea into my hand. I take a sip. It tastes... heavenly. It tastes real, unlike the tea we make from the commercial seed.",
        "We found your mother's letter in your pocket, Green Man. Along with your badge. She passed, but her seed {joined our seed}. They brought flood and storm resistance just as the storms began to get real bad.",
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
      ambient: "mountainPeople",
      text: [
        "I stay a time with the Mountain People. I learn their practices, their histories.",
      ],
      choices: [
        {
          id: "seasons",
          label: "Next season.",
          steps: [
            "Spring. The People keep their seed in hidden barns across the mountains. Each community knows the locations, and contributes where they can. If a community takes, they give back. I give mother's seed -- her seed, back with her seed.",
            "Summer. The People farm the rough mountainsides with care, ensuring the fields aren't depleted. Each field is fallow for a time after planting, to allow the nutrients time to return.",
            "Fall. The People harvest. A time of renewing the community barns with the most successful seed. A time of joy and celebration.",
            {
              image: "mountainPeopleDusk",
              text: [
                "Winter. The People conserve strength, and seed. Everyone goes a bit hungry, but everyone survives. A COVENANT buyer pays in bread if we sell seed, but the Mountain People would rather go hungry than submit.",
                "By the time my second fall ends, I begin to think of Valley. Should I stay, or return with what I've learned? I could help Valley, but there's no telling what COVENANT would do to me if I return.",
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
      ambient: "corpo",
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
          label: "Save for spring.",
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
      ambient: "corpo",
      text: [
        "COVENANT make good on their threat. They switch off every single incubator in the village. No purification next season.",
        "I have just enough seed for everyone to plant, come spring. I fold it up into neat packets, using old COVENANT contracts that I've kept for some unknown reason. Then I give them out.",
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
      ambient: "springtime",
      text: [
        "Now, when spring comes to Valley, Valley greets it in green. Green! The colour of the free seed!",
        "COVENANT cuts off commercial seed to Valley. But Valley's got the free seed, now. The first harvest of free seed is small; just enough to live. But the second is grand enough that Valley can build a seed barn. Slowly, they fill that barn with seed, and build another. With each successive harvest, Valley celebrates the Green Man.",
      ],
      choices: [
        { label: "Visit the Green Man's grave.", next: "grave" },
      ],
    },

    // ---------- Scene 11 ----------
    "grave": {
      image: "forestGrave",
      ambient: "springtime",
      text: [
        "He lies buried on a shaded mound, facing COVENANT's great city. A reminder that while Valley might be free, the city isn't. Not yet.",
        "That's your job. Yes, you, the person reading now.",
      ],
      choices: [
        {
          id: "meaning",
          label: "What do you mean?",
          reveal: [
            "While COVENANT is just a story, biodiverse farming practices are under threat in the real world as well.",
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
            "Worldwide. Four major seed companies dominate the global commercial seed market. They lobby developing countries aggressively to use corporate seed -- which farmers cannot replant and which often destroys the diversity of crops previously grown.",
            "Africa. Millions of African small-scale producers depend on having diverse varieties of crop. They are crucial to food sovereignty, nutrition, and sustaining livelihoods. But the African Union is attempting to harmonise seed law, allowing seed companies to enter more areas, outcompete unprotected local varieties, and take away food sovereignty for millions.",
            "Latin America. Free trade agreements reinforce the passing of \"Monsanto Laws\" which make it illegal to save, share, or exchange seed. Farmers' unions are fighting the laws, but it's a losing battle.",
            {
              text: [
                "Asia. Since the 1990s, Southeast Asian farmers have been fighting seed law. In Indonesia, a lawsuit brought by a seed company resulted in sentences after alleged intellectual property infringement. Vietnam's seed industry, once dominated by hundreds of small 'seed clubs', has become controlled by a number of large multinational companies.",
                "Here's what you can do.",
              ],
            },
          ],
        },
        {
          id: "action",
          label: "What can I do?",
          requires: "show",
          // Paragraphs starting with "1. ", "2. " ... are shown as a numbered list.
          reveal: [
            "1. Support seed banks in your area, like the Singapore Botanic Gardens Seed Bank. They help protect and preserve biodiversity.",
            "2. Buy from farmers who save and share their own seed.",
            "3. Check your daily essentials. Find the companies that use sustainable practices and support biodiversity, and give your money to them.",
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
      ambient: "springtime",
      text: [
        "I submit the seed. We eat this winter! Next season's commercial seed arrives with a new trait on the sack: Floodbreaker®.",
      ],
    },

    // ---------- Ending B ----------
    "under-the-floorboards": {
      title: "UNDER THE FLOORBOARDS",
      image: "commercialInterior",
      ambient: "springtime",
      text: [
        "I put the seed back. One day, when I grow old, I'll head up into those mountains and find mother. But not today.",
      ],
    },

    // ---------- Ending C ----------
    "the-wall": {
      title: "THE WALL",
      image: "mountainPeopleDusk",
      ambient: "springtime",
      text: [
        "I stay with the Mountain People. I honour the heritage and keep the seed. Down in Valley, nothing changes.",
      ],
    },

  },
};
