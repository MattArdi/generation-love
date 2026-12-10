// SEEDS OF LOVE: screen flow and scene rendering.
// Flow: splash -> game scenes -> ending -> (play again) splash.

import { story } from "./story.js";
import { AudioManager } from "./audio.js";

const $ = (id) => document.getElementById(id);

const screens = {
  splash: $("screen-splash"),
  game: $("screen-game"),
  ending: $("screen-ending"),
  final: $("screen-final"),
  ack: $("screen-ack"),
};

const audio = new AudioManager(story.audio);
let activeScreen = "splash";
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

// Move focus to the first option only for keyboard players, so mouse players
// don't see a highlighted option on every new screen.
let usingKeyboard = false;
document.addEventListener("keydown", () => { usingKeyboard = true; }, true);
document.addEventListener("pointerdown", () => { usingKeyboard = false; }, true);

function focusFirstOption(screen) {
  if (usingKeyboard) screen.querySelector(".option")?.focus({ preventScroll: true });
}

// ---------- Text markup ----------

function escapeHtml(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// [[label|actionId]]  or  {word}  {word|@key}  {word|tooltip}  {word|tooltip|illustrationId}
// ...and [label](https://...) for a link (used on the acknowledgements screen).
const MARKUP = /\[\[([^\]|]+)\|([^\]]+)\]\]|\{([^|{}]+)(?:\|([^|{}]+))?(?:\|([^|{}]+))?\}|\[([^\[\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

function keywordData(word, tip, illo) {
  if (tip === undefined || tip.startsWith("@")) {
    const key = (tip ? tip.slice(1) : word).trim().toLowerCase();
    const entry = story.glossary?.[key];
    if (!entry) console.warn(`No glossary entry for "${key}"`);
    return { tip: entry?.tip ?? "", illo: entry?.illustration, then: entry?.action };
  }
  return { tip, illo };
}

// Renders the markup in one paragraph, without the <p> around it.
function renderInline(text) {
  let html = "";
  let last = 0;
  for (const m of text.matchAll(MARKUP)) {
    html += escapeHtml(text.slice(last, m.index));
    const [, actLabel, actId, word, tip, illo, linkLabel, linkUrl] = m;
    if (linkLabel) {
      html += `<a href="${escapeHtml(linkUrl)}" target="_blank" rel="noopener">${escapeHtml(linkLabel)}</a>`;
    } else if (actLabel) {
      html += `<button type="button" class="act" data-action="${escapeHtml(actId.trim())}">[${escapeHtml(actLabel)}]</button>`;
    } else {
      const k = keywordData(word, tip?.trim(), illo?.trim());
      let illoAttr = k.illo ? ` data-illustration="${escapeHtml(k.illo)}"` : "";
      // A keyword whose glossary entry names an action of the current scene runs that
      // action when clicked (after its illustration closes, if it has one).
      if (k.then && current?.scene.actions?.[k.then]) {
        illoAttr += ` data-then="${escapeHtml(k.then)}"`;
      }
      html += `<button type="button" class="kw" data-tip="${escapeHtml(k.tip)}"${illoAttr}>${escapeHtml(word)}</button>`;
    }
    last = m.index + m[0].length;
    // Keep punctuation straight after a keyword or link on the same line as it
    // (otherwise "free seed" can end a line and ". It grows" start the next).
    const punct = text.slice(last).match(/^[^\s{[]+/);
    if (punct) {
      const lastTag = html.lastIndexOf("<button") > html.lastIndexOf("<a ") ? html.lastIndexOf("<button") : html.lastIndexOf("<a ");
      html = `${html.slice(0, lastTag)}<span class="nowrap">${html.slice(lastTag)}${escapeHtml(punct[0])}</span>`;
      last += punct[0].length;
    }
  }
  html += escapeHtml(text.slice(last));
  return html;
}

function renderParagraph(text, extraClass = "") {
  // "1. ...", "2. ..." become numbered items with a hanging indent.
  if (/^\d+\.\s/.test(text)) extraClass = `${extraClass} numbered`.trim();
  return `<p${extraClass ? ` class="${extraClass}"` : ""}>${renderInline(text)}</p>`;
}

// Both return the new <p> elements so they can be typed out.
function renderText(container, paragraphs) {
  container.innerHTML = paragraphs.map((t) => renderParagraph(t)).join("");
  return Array.from(container.children);
}

function appendText(container, paragraphs) {
  const before = container.children.length;
  container.insertAdjacentHTML("beforeend", paragraphs.map((t) => renderParagraph(t)).join(""));
  return Array.from(container.children).slice(before);
}

// ---------- Typewriter ----------
// Text is typed out a character at a time, with a longer pause between paragraphs.
// Clicking the page or pressing Space/Enter shows the rest at once.

const TYPE_MS = 28;          // per character
const PARAGRAPH_PAUSE_MS = 650; // between paragraphs
const START_DELAY_MS = 350;  // before the first paragraph of a new screen

let typing = null;

function textNodesOf(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  return nodes;
}

// Types out `paragraphs` (elements already in the page), then calls onDone.
function typeOut(container, paragraphs, { delay = 0, keepSpace = false } = {}, onDone) {
  // If something is still typing, fill it in at once (without its follow-up) before starting.
  typing?.complete();
  const items = paragraphs.map((p) => {
    const nodes = textNodesOf(p);
    const texts = nodes.map((n) => n.nodeValue);
    nodes.forEach((n) => { n.nodeValue = ""; });
    if (!keepSpace) p.hidden = true;
    return { p, nodes, texts };
  });

  let pi = 0, ni = 0, ci = 0, timer = null, finished = false;
  container.setAttribute("aria-busy", "true");

  const complete = () => {
    if (finished) return false;
    finished = true;
    clearTimeout(timer);
    for (const it of items) {
      it.p.hidden = false;
      it.nodes.forEach((n, i) => { n.nodeValue = it.texts[i]; });
    }
    container.removeAttribute("aria-busy");
    followText(container);
    typing = null;
    return true;
  };

  // The options appear in onDone and shrink the text box, so keep the end in view after.
  const finish = () => {
    if (!complete()) return;
    onDone?.();
    followText(container);
  };

  const step = () => {
    if (pi >= items.length) return finish();
    const it = items[pi];
    it.p.hidden = false;
    if (ni >= it.nodes.length) {
      pi += 1; ni = 0; ci = 0;
      timer = setTimeout(step, pi < items.length ? PARAGRAPH_PAUSE_MS : 0);
      return;
    }
    const full = it.texts[ni];
    if (ci >= full.length) { ni += 1; ci = 0; return step(); }
    ci += 1;
    it.nodes[ni].nodeValue = full.slice(0, ci);
    followText(container);
    timer = setTimeout(step, TYPE_MS);
  };

  typing = {
    finish,
    complete,
    cancel() { finished = true; clearTimeout(timer); container.removeAttribute("aria-busy"); typing = null; },
  };

  if (reducedMotionQuery.matches) finish();
  else timer = setTimeout(step, delay);
}

function cancelTyping() { typing?.cancel(); }

// Long text scrolls inside its own box; keep the newest line in view while typing.
function followText(container) {
  if (container.scrollHeight > container.clientHeight) container.scrollTop = container.scrollHeight;
}

// Skip: click anywhere except links and buttons, or press Space / Enter.
document.addEventListener("click", (e) => {
  if (typing && !e.target.closest("button, a")) typing.finish();
});
document.addEventListener("keydown", (e) => {
  if (typing && (e.key === " " || e.key === "Enter")) {
    e.preventDefault();
    typing.finish();
  }
}, true);

// ---------- Images ----------

function setImages(baseEl, overlayEl, scene) {
  baseEl.src = story.images[scene.image] ?? "";
  if (scene.overlay) {
    overlayEl.src = story.images[scene.overlay.image] ?? "";
    overlayEl.style.opacity = String(scene.overlay.opacity ?? 1);
  } else {
    overlayEl.style.opacity = "0";
  }
}

// ---------- Screens ----------

function showScreen(name, render) {
  const from = screens[activeScreen];
  const to = screens[name];
  hideTooltip();

  const swap = () => {
    from.hidden = true;
    from.classList.remove("fading");
    render?.();
    to.hidden = false;
    activeScreen = name;
    window.scrollTo(0, 0);
    focusFirstOption(to);
  };

  if (from === to) {
    // Scene to scene on the game screen: re-trigger the fade-in.
    render?.();
    to.style.animation = "none";
    void to.offsetHeight;
    to.style.animation = "";
    window.scrollTo(0, 0);
    focusFirstOption(to);
    return;
  }

  from.classList.add("fading");
  setTimeout(swap, 300);
}

// State of the scene on screen: which actions and reveal-options were used.
let current = null;

function goToScene(id) {
  const scene = story.scenes[id];
  if (!scene) {
    console.error(`Unknown scene: ${id}`);
    return;
  }
  current = {
    scene,
    done: new Set(),          // actions already used
    usedChoices: new Set(),   // reveal / steps options that are finished
    stepIndex: new Map(),     // how far each steps option has got
    choicesShown: !scene.choicesHidden,
  };
  preloadEffects(scene);
  showScreen("game", () => {
    flashTimers.forEach(clearTimeout);
    $("scene-flash-image").style.opacity = "0";
    setImages($("scene-image"), $("scene-overlay"), scene);
    clearTimeout(fadeTimer);
    $("scene-dim").style.transition = "";
    $("scene-dim").style.opacity = "0";
    screens.game.classList.toggle("moment", Boolean(scene.moment));
    $("scene-options").innerHTML = "";
    const text = $("scene-text");
    const ps = renderText(text, scene.text);
    text.scrollTop = 0;
    typeOut(text, ps, { delay: START_DELAY_MS }, () => {
      if (scene.fadeToBlack) fadeSceneToBlack(showChoicesAfterTyping);
      else showChoicesAfterTyping();
    });
    audio.playAmbient(scene.ambient ?? null);
  });
}

// The scene the player left for an ending, kept exactly as it was, so
// [Back to last page.] can return to it without replaying it.
let lastPage = null;

function goToEnding(id) {
  const ending = story.endings[id];
  if (!ending) {
    console.error(`Unknown ending: ${id}`);
    return;
  }
  typing?.complete();
  lastPage = activeScreen === "game" && current ? {
    state: current,
    html: $("scene-text").innerHTML,
    image: $("scene-image").src,
    overlay: { src: $("scene-overlay").src, opacity: $("scene-overlay").style.opacity },
    dim: $("scene-dim").style.opacity,
    moment: screens.game.classList.contains("moment"),
  } : null;
  const back = $("ending-back");
  showScreen("ending", () => {
    setImages($("ending-image"), $("ending-overlay"), ending);
    $("ending-title").textContent = ending.title;
    $("restart").hidden = true;
    back.hidden = true;
    const text = $("ending-text");
    const ps = renderText(text, ending.text);
    text.scrollTop = 0;
    typeOut(text, ps, { delay: START_DELAY_MS }, () => {
      $("restart").hidden = false;
      back.hidden = !lastPage;
      focusFirstOption(screens.ending);
    });
    audio.playAmbient(ending.ambient ?? null);
  });
}

function backToLastPage() {
  if (!lastPage) return;
  const page = lastPage;
  cancelTyping();
  current = page.state;
  showScreen("game", () => {
    $("scene-image").src = page.image;
    $("scene-overlay").src = page.overlay.src;
    $("scene-overlay").style.opacity = page.overlay.opacity;
    $("scene-dim").style.transition = "";
    $("scene-dim").style.opacity = page.dim;
    screens.game.classList.toggle("moment", page.moment);
    $("scene-text").innerHTML = page.html;
    renderChoices();
    followText($("scene-text"));
    audio.playAmbient(current.scene.ambient ?? null);
  });
}

function renderChoices() {
  const box = $("scene-options");
  box.innerHTML = "";
  if (!current || !current.choicesShown) return;
  const choices = current.scene.choices ?? [];
  choices.forEach((choice, i) => {
    if (current.usedChoices.has(i)) return;
    if (choice.requires) {
      const needed = choices.findIndex((c) => c.id === choice.requires);
      if (needed >= 0 && !current.usedChoices.has(needed)) return;
    }
    if (choice.hideAfter) {
      const after = choices.findIndex((c) => c.id === choice.hideAfter);
      if (after >= 0 && current.usedChoices.has(after)) return;
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.textContent = `[${choice.label}]`;
    btn.addEventListener("click", () => {
      if (choice.final) goToFinal();
      else if (choice.ending) goToEnding(choice.ending);
      else if (choice.next) goToScene(choice.next);
      else if (choice.steps) runStep(choice, i);
      else if (choice.reveal) {
        current.usedChoices.add(i);
        if (choice.moment) showMoment(choice.reveal);
        else revealText(choice.reveal);
      }
    });
    box.appendChild(btn);
  });
}

// A steps option (e.g. [Climb.]) adds its next line each time it is clicked, and can
// darken the picture a little more each time. It disappears after its last line.
// A step is a line of text, or { text: "..." or [...], image: key } to add several
// paragraphs and fade the picture to another image.
function runStep(choice, i) {
  const n = current.stepIndex.get(i) ?? 0;
  const step = choice.steps[n];
  current.stepIndex.set(i, n + 1);
  if (n + 1 >= choice.steps.length) current.usedChoices.add(i);
  if (choice.dim) $("scene-dim").style.opacity = String((n + 1) / choice.steps.length);
  const lines = typeof step === "string" ? [step] : [].concat(step.text);
  if (step.image) fadeToImage(step.image);
  revealText(lines);
}

// After the last line of a scene with fadeToBlack, the picture slowly fades to
// black, then the options appear.
const FADE_TO_BLACK_MS = 4000;
let fadeTimer = null;

function fadeSceneToBlack(done) {
  const dim = $("scene-dim");
  const ms = reducedMotionQuery.matches ? 0 : FADE_TO_BLACK_MS;
  dim.style.transition = `opacity ${ms}ms ease-in`;
  void dim.offsetWidth;
  dim.style.opacity = "1";
  clearTimeout(fadeTimer);
  fadeTimer = setTimeout(done, ms + 300);
}

// Fades the scene picture to another image (through the overlay layer).
function fadeToImage(key) {
  const overlay = $("scene-overlay");
  overlay.src = story.images[key] ?? "";
  overlay.style.opacity = "1";
}

function showChoicesAfterTyping() {
  renderChoices();
  followText($("scene-text")); // the options take space; keep the last line in view
  focusFirstOption(screens.game);
}

// Adds paragraphs to the scene, types them out, then shows the choices again.
function revealText(paragraphs) {
  $("scene-options").innerHTML = "";
  const text = $("scene-text");
  typeOut(text, appendText(text, paragraphs), { delay: PARAGRAPH_PAUSE_MS / 2 }, showChoicesAfterTyping);
}

// A "moment": the picture and earlier text step aside, the new text sits alone in the
// middle of the screen, and the remaining options are centred at the bottom.
function showMoment(paragraphs) {
  hideTooltip();
  $("scene-options").innerHTML = "";
  const game = screens.game;
  game.classList.add("moment");
  game.style.animation = "none";
  void game.offsetHeight;
  game.style.animation = "";
  const text = $("scene-text");
  const ps = renderText(text, paragraphs);
  text.scrollTop = 0;
  typeOut(text, ps, { delay: START_DELAY_MS + 200 }, showChoicesAfterTyping);
}

// ---------- In-text actions ----------

function runAction(button) {
  runActionById(button.dataset.action, button);
}

function runActionById(id, button) {
  if (!current) return;
  const action = current.scene.actions?.[id];
  if (!action) {
    console.error(`Unknown action: ${id}`);
    return;
  }
  if (action.once && current.done.has(id)) return;
  current.done.add(id);

  if (action.effect) runEffect(action.effect);
  if (action.once && button?.classList.contains("act")) {
    button.classList.add("done");
    button.setAttribute("aria-disabled", "true");
  }
  if (action.showChoices) current.choicesShown = true;
  if (action.reveal) revealText(action.reveal);
  else if (action.showChoices) showChoicesAfterTyping();
}

document.addEventListener("click", (e) => {
  const act = e.target.closest(".act");
  if (act) runAction(act);
});

// ---------- Effects ----------

let flashTimers = [];

function preloadEffects(scene) {
  const keys = Object.values(scene.actions ?? {}).map((a) => a.effect?.image);
  for (const choice of scene.choices ?? []) {
    for (const step of choice.steps ?? []) keys.push(step?.image);
  }
  for (const key of keys) {
    if (key && story.images[key]) new Image().src = story.images[key];
  }
}

function runEffect(effect) {
  if (effect.type !== "flash") return;

  const img = $("scene-flash-image");
  const flash = $("scene-flash");
  flashTimers.forEach(clearTimeout);
  flashTimers = [];
  img.src = story.images[effect.image] ?? "";

  if (reducedMotionQuery.matches) {
    // No flicker: show the lightning once, briefly.
    img.style.opacity = "1";
    flashTimers.push(setTimeout(() => { img.style.opacity = "0"; }, 700));
    return;
  }

  // Lightning strikes twice, with a white flash.
  flash.classList.remove("on");
  void flash.offsetWidth;
  flash.classList.add("on");
  const steps = [[0, 1], [120, 0], [200, 1], [480, 0]];
  for (const [t, o] of steps) {
    flashTimers.push(setTimeout(() => { img.style.opacity = String(o); }, t));
  }
}

// ---------- Tooltip ----------

const tooltip = $("tooltip");

function showTooltip(target) {
  tooltip.textContent = target.dataset.tip;
  tooltip.hidden = false;
  const r = target.getBoundingClientRect();
  const t = tooltip.getBoundingClientRect();
  let left = r.left + r.width / 2 - t.width / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - t.width - 8));
  let top = r.top - t.height - 8;
  if (top < 8) top = r.bottom + 8;
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function hideTooltip() {
  tooltip.hidden = true;
}

// Keywords with an illustration (incubator, letter) or without tooltip text
// (thunder) show no tooltip: clicking them does something instead.
function hasTooltip(kw) {
  return Boolean(kw.dataset.tip) && !kw.dataset.illustration;
}

document.addEventListener("mouseover", (e) => {
  const kw = e.target.closest(".kw");
  if (kw && hasTooltip(kw)) showTooltip(kw);
});
document.addEventListener("mouseout", (e) => {
  if (e.target.closest(".kw")) hideTooltip();
});
document.addEventListener("focusin", (e) => {
  const kw = e.target.closest(".kw");
  if (kw && hasTooltip(kw)) showTooltip(kw);
  else hideTooltip();
});
window.addEventListener("scroll", hideTooltip, { passive: true });
document.querySelectorAll(".scene-text").forEach((el) => el.addEventListener("scroll", hideTooltip, { passive: true }));

// ---------- Illustration pop-up ----------

const illoBox = $("illustration");
let illoReturnFocus = null;

let illoThen = null;

// An illustration has either a short `caption`, or longer `text` (narration) and
// `letter` (a quoted document), which are typed out in a scrolling box.
function openIllustration(id, from) {
  const illo = story.illustrations[id];
  if (!illo) return;
  hideTooltip();
  typing?.complete();
  const long = Boolean(illo.text || illo.letter);
  illoBox.classList.toggle("has-text", long);
  $("illustration-image").src = illo.src;
  $("illustration-image").alt = illo.alt ?? illo.caption ?? "";
  const caption = $("illustration-caption");
  const box = $("illustration-text");
  caption.textContent = illo.caption ?? "";
  caption.hidden = !illo.caption;
  box.hidden = !long;
  box.innerHTML = "";
  illoReturnFocus = from;
  illoThen = from?.dataset.then ?? null;
  illoBox.hidden = false;
  $("illustration-close").focus({ preventScroll: true });

  if (long) {
    const narration = (illo.text ?? []).map((t) => renderParagraph(t)).join("");
    const letter = illo.letter ? `<div class="letter">${illo.letter.map((t) => renderParagraph(t)).join("")}</div>` : "";
    box.innerHTML = narration + letter;
    box.scrollTop = 0;
    typeOut(box, Array.from(box.querySelectorAll("p")), { delay: 300 });
  }
}

function closeIllustration() {
  typing?.complete();
  illoBox.hidden = true;
  illoReturnFocus?.focus({ preventScroll: true });
  // A keyword that unlocks an action (e.g. reading the letter) runs it once closed.
  if (illoThen) {
    const id = illoThen;
    illoThen = null;
    runActionById(id);
  }
}

document.addEventListener("click", (e) => {
  const kw = e.target.closest(".kw");
  if (!kw) return;
  if (kw.dataset.illustration) {
    openIllustration(kw.dataset.illustration, kw);
  } else if (kw.dataset.then) {
    runActionById(kw.dataset.then);
  } else if (hasTooltip(kw)) {
    // Touch screens have no hover: a tap toggles the tooltip.
    if (tooltip.hidden) showTooltip(kw);
    else hideTooltip();
  }
});

$("illustration-close").addEventListener("click", closeIllustration);
illoBox.addEventListener("click", (e) => {
  if (e.target === illoBox) closeIllustration();
});

// ---------- Keyboard ----------

document.addEventListener("keydown", (e) => {
  if (!illoBox.hidden) {
    if (e.key === "Escape") closeIllustration();
    return;
  }
  if (activeScreen === "game" && /^[1-9]$/.test(e.key)) {
    const options = $("scene-options").querySelectorAll(".option");
    options[Number(e.key) - 1]?.click();
  }
});

// ---------- Sound toggle ----------

const soundBtn = $("sound-toggle");

function updateSoundLabel() {
  soundBtn.textContent = audio.muted ? "[SOUND: OFF]" : "[SOUND: ON]";
  soundBtn.setAttribute("aria-pressed", String(!audio.muted));
}

soundBtn.addEventListener("click", () => {
  audio.setMuted(!audio.muted);
  updateSoundLabel();
});

// ---------- Start ----------

// Splash: type the description, then show the hint and the buttons. Their space is
// reserved first, so the title stays where it ends up.
async function startSplash() {
  const tagline = $("splash-tagline");
  const later = [$("splash-hint"), $("splash-buttons")];
  tagline.textContent = story.description;
  later.forEach((el) => { el.style.visibility = "hidden"; });
  try { await document.fonts?.ready; } catch { /* use the fallback font's size */ }
  tagline.style.minHeight = `${tagline.offsetHeight}px`;
  typeOut(screens.splash, [tagline], { delay: 600, keepSpace: true }, () => {
    later.forEach((el) => { el.style.visibility = ""; });
    tagline.style.minHeight = "";
  });
}

// ---------- Final screen: slideshow and thanks ----------

const SLIDE_MS = 4500;
let slideTimer = null;

function goToFinal() {
  const keys = story.finalSlides ?? [];
  const layers = [$("final-a"), $("final-b")];
  let i = 0;
  let front = 0;
  clearInterval(slideTimer);
  showScreen("final", () => {
    layers.forEach((l) => l.classList.remove("on"));
    layers[0].src = story.images[keys[0]] ?? "";
    layers[0].classList.add("on");
    audio.playAmbient(story.finalAmbient ?? null);
  });
  keys.forEach((k) => { new Image().src = story.images[k]; });
  slideTimer = setInterval(() => {
    i = (i + 1) % keys.length;
    const back = 1 - front;
    layers[back].src = story.images[keys[i]] ?? "";
    layers[back].classList.add("on");
    layers[front].classList.remove("on");
    front = back;
  }, SLIDE_MS);
}

// ---------- Acknowledgements ----------

let ackReturn = "splash";

function renderAcknowledgements() {
  const box = $("ack-list");
  if (box.childElementCount) return;
  for (const section of story.acknowledgements ?? []) {
    const h = document.createElement("h3");
    h.textContent = section.heading;
    box.appendChild(h);
    // `text`: paragraphs with no bullets. `items`: a bulleted list.
    if (section.text) {
      box.insertAdjacentHTML("beforeend", section.text.map((t) => renderParagraph(t)).join(""));
    }
    if (section.items) {
      const ul = document.createElement("ul");
      for (const item of section.items) {
        const li = document.createElement("li");
        if (item.url) {
          if (item.text) li.append(`${item.text} `);
          const a = document.createElement("a");
          a.href = item.url;
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = item.url;
          li.appendChild(a);
        } else {
          li.innerHTML = renderInline(item.text ?? item);
        }
        ul.appendChild(li);
      }
      box.appendChild(ul);
    }
  }
}

function showAcknowledgements() {
  ackReturn = activeScreen;
  audio.playAmbient(story.menuAmbient ?? null);
  showScreen("ack", renderAcknowledgements);
}

$("splash-ack").addEventListener("click", showAcknowledgements);
$("final-ack").addEventListener("click", showAcknowledgements);
$("ack-back").addEventListener("click", () => showScreen(ackReturn));
$("final-restart").addEventListener("click", () => {
  clearInterval(slideTimer);
  audio.playAmbient(story.menuAmbient ?? null);
  cancelTyping();
  showScreen("splash");
});
startSplash();
document.title = story.title;

// Start-page music: browsers only allow sound after the player's first click or key
// press, so the track is queued now and starts on that first interaction.
audio.playAmbient(story.menuAmbient ?? null);
const unlockAudio = () => {
  audio.unlock();
  document.removeEventListener("pointerdown", unlockAudio, true);
  document.removeEventListener("keydown", unlockAudio, true);
};
document.addEventListener("pointerdown", unlockAudio, true);
document.addEventListener("keydown", unlockAudio, true);
updateSoundLabel();

$("begin").addEventListener("click", () => {
  audio.unlock();
  goToScene(story.start);
});

$("ending-back").addEventListener("click", backToLastPage);

$("restart").addEventListener("click", () => {
  audio.playAmbient(story.menuAmbient ?? null);
  cancelTyping();
  showScreen("splash");
});

