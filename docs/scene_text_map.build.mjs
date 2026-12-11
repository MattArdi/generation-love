// Builds the filled scene text map from the game's own story.js.
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  BorderStyle, AlignmentType, ExternalHyperlink, LevelFormat, PageBreak, TableLayoutType,
} = require("docx");
const { story } = await import(process.argv[2]);
const OUT = process.argv[3];

// ---------- look ----------
const FONT = "Aptos";
const C = {
  ink: "1A1A1A", grey: "6B6B6B", rule: "BFC8BA",
  dark: "141414", green: "6CC24A", yellow: "E8B33A",
  section: "E6EFE1", sectionText: "2D5A1B", sub: "F4F6F2",
  keyword: "9A6B00", action: "2E7D1F", cue: "7A7A7A",
};
const W = 9016, C1 = 3005, C2 = 6011;
const border = { style: BorderStyle.SINGLE, size: 4, color: C.rule };
const borders = { top: border, bottom: border, left: border, right: border };
const pad = { top: 90, bottom: 90, left: 140, right: 140 };

const run = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size ?? 21, bold: o.bold, italics: o.italics, color: o.color ?? C.ink, allCaps: o.caps, characterSpacing: o.spacing });
const para = (children, o = {}) => new Paragraph({ children, spacing: { before: 0, after: o.after ?? 100, line: 276 }, indent: o.indent, numbering: o.numbering, keepNext: o.keepNext, alignment: o.align });

function cell(children, o = {}) {
  return new TableCell({
    children, borders, margins: pad,
    width: { size: o.width ?? W, type: WidthType.DXA },
    columnSpan: o.span,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
  });
}
const row = (cells, o = {}) => new TableRow({ children: cells, cantSplit: o.cantSplit ?? true, tableHeader: o.header });

// ---------- story markup -> runs ----------
const MARKUP = /\{([^}]+)\}|\[\[([^\]|]+)\|([^\]]+)\]\]|\[([^\]]+)\]\((https?:[^)]+)\)/g;
function keywordInfo(inner) {
  const [word, second, illo] = inner.split("|");
  let key = word.toLowerCase(), tip = null;
  if (second?.startsWith("@")) key = second.slice(1);
  else if (second) tip = second;
  const g = story.glossary[key] ?? {};
  return { word, key, tip: tip ?? g.tip ?? null, illustration: illo ?? g.illustration ?? null, action: g.action ?? null };
}
function inlineRuns(text, o = {}) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(MARKUP)) {
    if (m.index > last) out.push(run(text.slice(last, m.index), o));
    if (m[1]) out.push(run(keywordInfo(m[1]).word, { ...o, bold: true, color: C.keyword }));
    else if (m[2]) out.push(run(`[${m[2]}]`, { ...o, bold: true, color: C.action }));
    else out.push(new ExternalHyperlink({ link: m[5], children: [new TextRun({ text: m[4], font: FONT, size: o.size ?? 21, style: "Hyperlink" })] }));
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(run(text.slice(last), o));
  return out;
}
function keywordsIn(texts) {
  const found = [];
  for (const t of texts) for (const m of t.matchAll(/\{([^}]+)\}/g)) found.push(keywordInfo(m[1]));
  return found;
}

// ---------- building blocks ----------
const sectionRow = (label) => row([cell([para([run(label, { bold: true, caps: true, size: 18, color: C.sectionText, spacing: 30 })], { after: 0, keepNext: true })], { span: 2, fill: C.section })]);

function headerRow(kicker, title, meta, accent) {
  const kids = [
    para([run(kicker, { size: 17, color: "A6A6A6", caps: true, spacing: 40 })], { after: 20 }),
    para([run(title, { size: 30, bold: true, color: accent })], { after: meta ? 40 : 0 }),
  ];
  if (meta) kids.push(para([run(meta, { size: 17, color: "C9C9C9" })], { after: 0 }));
  return row([cell(kids, { span: 2, fill: C.dark })], { header: true });
}

// dialogue: array of strings (paragraphs) or { cue } entries
function dialogueRow(items) {
  const kids = [];
  for (const it of items) {
    if (typeof it === "string") {
      const num = it.match(/^(\d+)\.\s/);
      if (num) kids.push(para(inlineRuns(it.slice(num[0].length)), { numbering: { reference: "numbers-" + numberList(), level: 0 } }));
      else kids.push(para(inlineRuns(it)));
    } else if (it.cue) {
      kids.push(para([run(it.cue, { italics: true, color: C.cue, size: 19 })], { after: 60 }));
    } else if (it.letter) {
      for (const p of it.letter) kids.push(para(inlineRuns(p, { italics: true }), { indent: { left: 360 } }));
    }
  }
  return row([cell(kids, { span: 2 })], { cantSplit: false });
}
let listCount = 0, currentList = null;
function numberList() { if (currentList === null) currentList = ++listCount; return currentList; }

function tooltipRows(entries) {
  if (!entries.length) return [row([cell([para([run("None in this scene.", { italics: true, color: C.grey })], { after: 0 })], { span: 2 })])];
  const rows = [row([
    cell([para([run("Object", { bold: true, size: 19 })], { after: 0, keepNext: true })], { width: C1, fill: C.sub }),
    cell([para([run("Description", { bold: true, size: 19 })], { after: 0, keepNext: true })], { width: C2, fill: C.sub }),
  ])];
  for (const e of entries) {
    const desc = e.desc.map((d, i) => typeof d === "string"
      ? para(inlineRuns(d), { after: i === e.desc.length - 1 ? 0 : 100 })
      : d);
    rows.push(row([
      cell([para([run(e.word, { bold: true, color: C.keyword })], { after: 0 })], { width: C1 }),
      cell(desc, { width: C2 }),
    ], { cantSplit: e.desc.length < 4 }));
  }
  return rows;
}

// interactions: [{ label, kind: "button" | "keyword" | "action", result }]
function interactionRow(items) {
  const kids = items.map((it, i) => {
    const label = it.kind === "keyword"
      ? run(`"${it.label}"`, { bold: true, color: C.keyword })
      : run(`[${it.label}]`, { bold: true, color: C.action });
    const r = [label, run(`: ${it.result}`)];
    if (it.note) r.push(run(` (${it.note})`, { italics: true, color: C.cue }));
    return para(r, { after: i === items.length - 1 ? 0 : 80 });
  });
  return row([cell(kids, { span: 2 })]);
}

function sceneTable({ kicker, title, meta, accent = C.green, dialogue, tooltips, interactions }) {
  currentList = null;
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: [C1, C2], layout: TableLayoutType.FIXED,
    rows: [
      headerRow(kicker, title, meta, accent),
      sectionRow("Key Dialogue"), dialogueRow(dialogue),
      sectionRow("Tooltips"), ...tooltipRows(tooltips),
      sectionRow("Interactions"), interactionRow(interactions),
    ],
  });
}

// tooltip entries for every keyword in these texts, in order, once each
function tips(texts, extra = {}) {
  const seen = new Set(), out = [];
  for (const k of keywordsIn(texts)) {
    if (seen.has(k.key)) continue;
    seen.add(k.key);
    let desc;
    if (extra[k.key]) desc = extra[k.key];
    else if (k.illustration) {
      const il = story.illustrations[k.illustration];
      desc = [{ type: "note", text: "Opens a picture with text (no tooltip)." }, ...(il.text ?? [il.caption])];
      if (il.letter) desc.push(...il.letter.map((p) => ({ letterLine: p })));
    } else if (k.tip) desc = [k.tip];
    else desc = ["No tooltip."];
    out.push({ word: k.word, desc: desc.map(toDescPara) });
  }
  return out;
}
function toDescPara(d) {
  if (typeof d === "string") return d;
  if (d.type === "note") return para([run(d.text, { italics: true, color: C.cue, size: 19 })], { after: 80 });
  if (d.letterLine) return para(inlineRuns(d.letterLine, { italics: true }), { indent: { left: 280 }, after: 80 });
  return d;
}

// ---------- content ----------
const S = story.scenes, E = story.endings, A = (s, id) => s.actions[id].reveal;
const chooseLabel = (s, i) => s.choices[i].label;
const MUSIC = { corpo: "COVENANT theme", climb: "MOUNTAIN CLIMB theme", mountainPeople: "MOUNTAIN PEOPLE theme", springtime: "SPRINGTIME theme" };
const meta = (picture, music) => `Picture: ${picture}   |   Music: ${music}`;

const blocks = [];

// Title screen
blocks.push(sceneTable({
  kicker: "Start", title: "Title Screen", meta: meta("none, black screen", MUSIC[story.menuAmbient]),
  dialogue: [
    { cue: "Shown:" },
    story.title,
    { cue: "Typed out:" },
    story.description,
    { cue: "Then shown:" },
    "Click words in {yellow|@yellow demo} as you read.",
    "Best played with sound.",
  ],
  tooltips: [{ word: "yellow", desc: ["Like this! Some open a picture, some do something stranger."] }],
  interactions: [
    { label: "BEGIN", result: "Go to Scene 1." },
    { label: "ACKNOWLEDGEMENTS", result: "Go to Acknowledgements." },
    { label: "SOUND: ON", result: "Turns all sound off; reads [SOUND: OFF] until clicked again.", note: "top corner of every screen" },
  ],
}));

// Scene 1
{
  const s = S["auntie-mollie"];
  blocks.push(sceneTable({
    kicker: "Scene 1", title: "Auntie Mollie", meta: meta("commercial mountain", MUSIC.corpo),
    dialogue: [...s.text, { cue: "After the incubator picture is closed:" }, ...A(s, "incubator")],
    tooltips: tips([...s.text, ...A(s, "incubator")], { thunder: ["No tooltip. Clicking flashes lightning across the picture."] }),
    interactions: [
      { kind: "keyword", label: "incubator", result: "Opens the incubator picture. Closing it reveals Auntie Mollie's reply and the choices." },
      { kind: "keyword", label: "thunder", result: "Lightning flashes across the picture.", note: "every click" },
      { label: chooseLabel(s, 0), result: "Go to Scene 2." },
    ],
  }));
}

// Scene 2
{
  const s = S.porch;
  blocks.push(sceneTable({
    kicker: "Scene 2", title: "Sitting on the Porch", meta: meta("commercial house", MUSIC.corpo),
    dialogue: [...s.text, { cue: `After [${chooseLabel(s, 0)}]:` }, ...s.choices[0].reveal],
    tooltips: tips([...s.text, ...s.choices[0].reveal]),
    interactions: [
      { label: chooseLabel(s, 0), result: "Adds the daydream line; the option disappears." },
      { label: chooseLabel(s, 1), result: "Go to Scene 3." },
    ],
  }));
}

// Scene 3
{
  const s = S.interior;
  const letter = story.illustrations.letter;
  blocks.push(sceneTable({
    kicker: "Scene 3", title: "Finding the Free Seed", meta: meta("commercial interior", MUSIC.corpo),
    dialogue: [
      ...s.text,
      { cue: "After [Pry up a floorboard.]:" }, ...A(s, "pry"),
      { cue: "The letter picture opens with this text, then the letter:" }, ...letter.text, { letter: letter.letter },
      { cue: "After the letter is closed:" }, ...A(s, "readLetter"),
      { cue: `After [${chooseLabel(s, 1)}]:` }, ...s.choices[1].reveal,
    ],
    tooltips: tips([...s.text, ...A(s, "pry"), ...letter.letter, ...A(s, "readLetter"), ...s.choices[1].reveal], {
      letter: [{ type: "note", text: "Opens a picture with text (no tooltip)." }, "Mother's letter: the narration and letter shown in Key Dialogue above."],
    }),
    interactions: [
      { label: "Pry up a floorboard.", result: "Reveals the letter.", note: "inside the text, once" },
      { kind: "keyword", label: "letter", result: "Opens mother's letter. Closing it wakes the incubator and shows the choices." },
      { label: chooseLabel(s, 0), result: "Go to Ending A.", note: `hidden after [${chooseLabel(s, 1)}]` },
      { label: chooseLabel(s, 1), result: "Adds the dinner line; the option disappears." },
      { label: chooseLabel(s, 2), result: "Go to Scene 4.", note: `appears after [${chooseLabel(s, 1)}]` },
    ],
  }));
}

// Scene 4
{
  const s = S.fence;
  blocks.push(sceneTable({
    kicker: "Scene 4", title: "At the Mountains", meta: meta("snowy commercial mountain", MUSIC.climb),
    dialogue: [...s.text],
    tooltips: tips(s.text),
    interactions: [
      { label: chooseLabel(s, 0), result: "Go to Ending A." },
      { label: chooseLabel(s, 1), result: "Go to Ending B." },
      { label: chooseLabel(s, 2), result: "Go to Scene 5." },
    ],
  }));
}

// Scene 5
{
  const s = S.climb;
  blocks.push(sceneTable({
    kicker: "Scene 5", title: "Climbing the Mountains", meta: meta("snowy commercial mountain, darkening with each step", MUSIC.climb),
    dialogue: [...s.text, { cue: "Each [Climb.] adds one line and darkens the picture:" }, ...s.choices[0].steps],
    tooltips: tips([...s.text, ...s.choices[0].steps]),
    interactions: [
      { label: chooseLabel(s, 0), result: "Adds the next line and darkens the picture; gone after the last line.", note: `${s.choices[0].steps.length} clicks` },
      { label: chooseLabel(s, 1), result: "Go to Scene 6.", note: "appears after the last climb" },
    ],
  }));
}

// Scene 6
{
  const s = S["mountain-people"];
  blocks.push(sceneTable({
    kicker: "Scene 6", title: "The Mountain People", meta: meta("Mountain People camp", MUSIC.mountainPeople),
    dialogue: [...s.text],
    tooltips: tips(s.text),
    interactions: [{ label: chooseLabel(s, 0), result: "Go to Scene 7." }],
  }));
}

// Scene 7
{
  const s = S.seasons;
  const steps = s.choices[0].steps.flatMap((st) => typeof st === "string" ? [st] : [{ cue: "The picture fades to the camp at dusk:" }, ...st.text]);
  blocks.push(sceneTable({
    kicker: "Scene 7", title: "Traditions", meta: meta("Mountain People camp, then the camp at dusk", MUSIC.mountainPeople),
    dialogue: [...s.text, { cue: "Each [Next season.] adds one season:" }, ...steps],
    tooltips: tips([...s.text, ...steps.filter((x) => typeof x === "string")]),
    interactions: [
      { label: chooseLabel(s, 0), result: "Adds the next season; gone after winter.", note: "4 clicks" },
      { label: chooseLabel(s, 1), result: "Go to Ending C.", note: "appears after winter" },
      { label: chooseLabel(s, 2), result: "Go to Scene 8.", note: "appears after winter" },
    ],
  }));
}

// Scene 8
{
  const s = S.return;
  blocks.push(sceneTable({
    kicker: "Scene 8", title: "The Return", meta: meta("commercial house", MUSIC.corpo),
    dialogue: [...s.text, { cue: `After [${chooseLabel(s, 1)}]:` }, ...s.choices[1].reveal],
    tooltips: tips([...s.text, ...s.choices[1].reveal]),
    interactions: [
      { label: chooseLabel(s, 0), result: "Go to Ending A.", note: `hidden after [${chooseLabel(s, 1)}]` },
      { label: chooseLabel(s, 1), result: "Adds the Green Man's answer; the option disappears." },
      { label: chooseLabel(s, 2), result: "Go to Scene 9.", note: `appears after [${chooseLabel(s, 1)}]` },
    ],
  }));
}

// Scene 9
{
  const s = S.winter;
  blocks.push(sceneTable({
    kicker: "Scene 9", title: "Winter", meta: meta("commercial house in winter, slowly fading to black", MUSIC.corpo),
    dialogue: [...s.text, { cue: "After the last line, the picture slowly fades to black." }],
    tooltips: tips(s.text),
    interactions: [{ label: chooseLabel(s, 0), result: "Go to Scene 10.", note: "appears once the screen is black" }],
  }));
}

// Scene 10
{
  const s = S.spring;
  blocks.push(sceneTable({
    kicker: "Scene 10", title: "Spring", meta: meta("green mountain", MUSIC.springtime),
    dialogue: [...s.text],
    tooltips: tips(s.text),
    interactions: [{ label: chooseLabel(s, 0), result: "Go to Scene 11." }],
  }));
}

// Scene 11
{
  const s = S.grave;
  const [meaning, show, action, cont] = s.choices;
  const showSteps = show.steps.flatMap((st) => typeof st === "string" ? [st] : st.text);
  blocks.push(sceneTable({
    kicker: "Scene 11", title: "Grave of the Green Man", meta: meta("forest grave", MUSIC.springtime),
    dialogue: [
      ...s.text,
      { cue: `After [${meaning.label}]:` }, ...meaning.reveal,
      { cue: `Each [${show.label}] adds one region:` }, ...showSteps,
      { cue: `After [${action.label}] (a numbered list):` }, ...action.reveal,
    ],
    tooltips: tips([...s.text, ...meaning.reveal, ...showSteps, ...action.reveal]),
    interactions: [
      { label: meaning.label, result: "Adds the real-world line; the option disappears." },
      { label: show.label, result: "Adds the next region; gone after Asia.", note: `appears after [${meaning.label}], 4 clicks` },
      { label: action.label, result: "Adds the three actions; the option disappears.", note: `appears after [${show.label}]` },
      { label: cont.label, result: "Go to Scene 12.", note: `appears after [${action.label}]` },
    ],
  }));
}

// Scene 12
{
  const names = { freeMountain: "green mountain", forestGrave: "forest grave", freeHouse: "green house", snowMountainTrees: "snowy mountain with trees" };
  blocks.push(sceneTable({
    kicker: "Scene 12", title: "Thank You for Playing", meta: meta("slideshow", MUSIC[story.finalAmbient]),
    dialogue: [
      { cue: `The pictures fade one into the next, on a loop: ${story.finalSlides.map((k) => names[k]).join(", ")}.` },
      "Thank You for Playing!",
    ],
    tooltips: [],
    interactions: [
      { label: "PLAY AGAIN", result: "Go to Title Screen." },
      { label: "ACKNOWLEDGEMENTS", result: "Go to Acknowledgements." },
    ],
  }));
}

// Endings
const endingInfo = [
  ["heritage-recovered", "Ending A", "Turn In the Seed", "commercial mountain", "Scene 3 [Submit mother's seed.], Scene 4 [Submit mother's seed.], Scene 8 [Give to Heritage Recovery.]"],
  ["under-the-floorboards", "Ending B", "Hide the Seed", "commercial interior", "Scene 4 [Put the seed back.]"],
  ["the-wall", "Ending C", "Stay in the Mountains", "Mountain People camp at dusk", "Scene 7 [Stay with the Mountain People.]"],
];
for (const [key, kicker, title, picture, from] of endingInfo) {
  const e = E[key];
  blocks.push(sceneTable({
    kicker, title, accent: C.yellow, meta: meta(picture, MUSIC[e.ambient]),
    dialogue: [{ cue: `Reached from ${from}.` }, { cue: "Title:" }, e.title, { cue: "Text:" }, ...e.text],
    tooltips: tips(e.text),
    interactions: [
      { label: "Back to last page.", result: "Return to the scene the choice was made in." },
      { label: "PLAY AGAIN", result: "Go to Title Screen." },
    ],
  }));
}

// ---------- Acknowledgements: its own design ----------
const A1 = 2300, A2 = W - A1;
const ackBorder = { style: BorderStyle.SINGLE, size: 4, color: "E3D3A8" };
const ackNone = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const ackCell = (children, o = {}) => new TableCell({
  children, width: { size: o.width, type: WidthType.DXA }, columnSpan: o.span,
  margins: { top: 120, bottom: 120, left: 160, right: 160 },
  borders: { top: ackNone, left: ackNone, right: ackNone, bottom: o.last ? ackNone : ackBorder },
  shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
  verticalAlign: o.valign,
});
function ackContent(section) {
  const out = [];
  for (const t of section.text ?? []) {
    const num = t.match(/^(\d+)\.\s/);
    if (num) out.push(para(inlineRuns(t.slice(num[0].length)), { numbering: { reference: "ack-numbers", level: 0 } }));
    else out.push(para(inlineRuns(t)));
  }
  for (const it of section.items ?? []) {
    const kids = typeof it === "string" ? inlineRuns(it) : [run(it.text + " "), new ExternalHyperlink({ link: it.url, children: [new TextRun({ text: it.url, font: FONT, size: 19, style: "Hyperlink" })] })];
    out.push(para(kids, { numbering: { reference: "ack-bullets", level: 0 } }));
  }
  return out;
}
const ackRows = [
  new TableRow({ tableHeader: true, children: [ackCell([
    para([run("Screen", { size: 17, color: "5C4300", caps: true, spacing: 40 })], { after: 20 }),
    para([run("Acknowledgements", { size: 30, bold: true, color: C.dark })], { after: 40 }),
    para([run(meta("none, black screen", MUSIC[story.menuAmbient]), { size: 17, color: "5C4300" })], { after: 0 }),
  ], { span: 2, width: W, fill: C.yellow })] }),
];
const ackSections = [
  ...story.acknowledgements.map((s) => ({ heading: s.heading, content: ackContent(s) })),
  { heading: "Pop-ups", content: tips(["{Incubator|@incubator art}", "{Free Seed from Mother|@letter art}"]).map((t) =>
      para([run(t.word, { bold: true, color: C.keyword }), run(`: opens the picture with the caption "${story.illustrations[t.word.startsWith("Incubator") ? "incubator-art" : "letter-art"].caption}"`)])) },
  { heading: "Interactions", content: [
      para([run("[BACK]", { bold: true, color: C.action }), run(": return to the screen that opened it (Title Screen or Scene 12).")]),
      para([run("[CLOSE]", { bold: true, color: C.action }), run(": closes a pop-up.")]),
    ] },
];
ackSections.forEach((s, i) => {
  const last = i === ackSections.length - 1;
  ackRows.push(new TableRow({ cantSplit: s.content.length < 5, children: [
    ackCell([para([run(s.heading, { bold: true, size: 20, color: "5C4300" })], { after: 0 })], { width: A1, fill: "FBF5E6", last }),
    ackCell(s.content, { width: A2, last }),
  ] }));
});
const ackTable = new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: [A1, A2], layout: TableLayoutType.FIXED, rows: ackRows,
  borders: { top: { style: BorderStyle.SINGLE, size: 12, color: C.yellow }, bottom: { style: BorderStyle.SINGLE, size: 12, color: C.yellow }, left: ackNone, right: ackNone, insideHorizontal: ackBorder, insideVertical: ackNone },
});

// ---------- document ----------
const legend = para([
  run("Legend: ", { bold: true, size: 19, color: C.grey }),
  run("keyword", { bold: true, size: 19, color: C.keyword }), run(" = yellow word in the game;  ", { size: 19, color: C.grey }),
  run("[option]", { bold: true, size: 19, color: C.action }), run(" = clickable option;  ", { size: 19, color: C.grey }),
  run("grey italics", { italics: true, size: 19, color: C.cue }), run(" = what triggers the next text.", { size: 19, color: C.grey }),
], { after: 280 });

const body = [
  para([run("SEEDS OF LOVE", { bold: true, size: 40, color: C.action, spacing: 60 })], { after: 40 }),
  para([run("Scene Text Map", { size: 26, color: C.ink })], { after: 40 }),
  para([run("Matthew Ardian Sugiarto (1008060) for 02.180DH Worldbuilding, Fall'26", { size: 19, color: C.grey })], { after: 160 }),
  legend,
];
const PAGE = { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } };
const sections = [{ properties: PAGE, children: [...body, blocks[0]] }];
for (const t of blocks.slice(1)) sections.push({ properties: PAGE, children: [t, new Paragraph({ children: [] })] });
sections.push({ properties: PAGE, children: [ackTable, new Paragraph({ children: [] })] });
sections[0].children.push(new Paragraph({ children: [] }));

const numbering = { config: [
  { reference: "ack-bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 300, hanging: 220 } } } }] },
  { reference: "ack-numbers", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 300 } } } }] },
  ...Array.from({ length: Math.max(listCount, 1) }, (_, i) => ({ reference: "numbers-" + (i + 1), levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 300 } } } }] })),
] };

const doc = new Document({
  creator: "Matthew Ardian Sugiarto", title: "SEEDS OF LOVE: Scene Text Map",
  styles: {
    default: { document: { run: { font: FONT, size: 21 } } },
    characterStyles: [{ id: "Hyperlink", name: "Hyperlink", run: { color: "1F5FAD", underline: { type: "single" } } }],
  },
  numbering,
  sections,
});
fs.writeFileSync(OUT, await Packer.toBuffer(doc));
console.log("wrote", OUT);
