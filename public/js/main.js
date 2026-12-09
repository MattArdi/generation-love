// SEEDS OF LOVE: screen flow and scene rendering.
// Flow: splash -> game scenes -> ending -> (play again) splash.

import { story } from "./story.js";
import { AudioManager } from "./audio.js";

const $ = (id) => document.getElementById(id);

const screens = {
  splash: $("screen-splash"),
  game: $("screen-game"),
  ending: $("screen-ending"),
};

const audio = new AudioManager(story.audio);
let activeScreen = "splash";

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
const MARKUP = /\[\[([^\]|]+)\|([^\]]+)\]\]|\{([^|{}]+)(?:\|([^|{}]+))?(?:\|([^|{}]+))?\}/g;

function keywordData(word, tip, illo) {
  if (tip === undefined || tip.startsWith("@")) {
    const key = (tip ? tip.slice(1) : word).trim().toLowerCase();
    const entry = story.glossary?.[key];
    if (!entry) console.warn(`No glossary entry for "${key}"`);
    return { tip: entry?.tip ?? "", illo: entry?.illustration };
  }
  return { tip, illo };
}

function renderParagraph(text, extraClass = "") {
  let html = "";
  let last = 0;
  for (const m of text.matchAll(MARKUP)) {
    html += escapeHtml(text.slice(last, m.index));
    const [, actLabel, actId, word, tip, illo] = m;
    if (actLabel) {
      html += `<button type="button" class="act" data-action="${escapeHtml(actId.trim())}">[${escapeHtml(actLabel)}]</button>`;
    } else {
      const k = keywordData(word, tip?.trim(), illo?.trim());
      const illoAttr = k.illo ? ` data-illustration="${escapeHtml(k.illo)}"` : "";
      html += `<button type="button" class="kw" data-tip="${escapeHtml(k.tip)}"${illoAttr}>${escapeHtml(word)}</button>`;
    }
    last = m.index + m[0].length;
  }
  html += escapeHtml(text.slice(last));
  return `<p${extraClass ? ` class="${extraClass}"` : ""}>${html}</p>`;
}

function renderText(container, paragraphs) {
  container.innerHTML = paragraphs.map((t) => renderParagraph(t)).join("");
}

function appendText(container, paragraphs) {
  container.insertAdjacentHTML("beforeend", paragraphs.map((t) => renderParagraph(t, "revealed")).join(""));
}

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
  current = { scene, done: new Set(), usedChoices: new Set(), choicesShown: !scene.choicesHidden };
  preloadEffects(scene);
  showScreen("game", () => {
    flashTimers.forEach(clearTimeout);
    $("scene-flash-image").style.opacity = "0";
    setImages($("scene-image"), $("scene-overlay"), scene);
    renderText($("scene-text"), scene.text);
    renderChoices();
    audio.playAmbient(scene.ambient ?? null);
  });
}

function goToEnding(id) {
  const ending = story.endings[id];
  if (!ending) {
    console.error(`Unknown ending: ${id}`);
    return;
  }
  showScreen("ending", () => {
    setImages($("ending-image"), $("ending-overlay"), ending);
    $("ending-title").textContent = ending.title;
    renderText($("ending-text"), ending.text);
    audio.playAmbient(ending.ambient ?? null);
  });
}

function renderChoices() {
  const box = $("scene-options");
  box.innerHTML = "";
  if (!current || !current.choicesShown) return;
  (current.scene.choices ?? []).forEach((choice, i) => {
    if (current.usedChoices.has(i)) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.textContent = `[${choice.label}]`;
    btn.addEventListener("click", () => {
      if (choice.ending) goToEnding(choice.ending);
      else if (choice.next) goToScene(choice.next);
      else if (choice.reveal) {
        current.usedChoices.add(i);
        appendText($("scene-text"), choice.reveal);
        renderChoices();
        focusFirstOption(screens.game);
      }
    });
    box.appendChild(btn);
  });
}

// ---------- In-text actions ----------

function runAction(button) {
  if (!current) return;
  const id = button.dataset.action;
  const action = current.scene.actions?.[id];
  if (!action) {
    console.error(`Unknown action: ${id}`);
    return;
  }
  if (action.once && current.done.has(id)) return;
  current.done.add(id);

  if (action.effect) runEffect(action.effect);
  if (action.reveal) appendText($("scene-text"), action.reveal);
  if (action.once) {
    button.classList.add("done");
    button.setAttribute("aria-disabled", "true");
  }
  if (action.showChoices && !current.choicesShown) {
    current.choicesShown = true;
    renderChoices();
  }
}

document.addEventListener("click", (e) => {
  const act = e.target.closest(".act");
  if (act) runAction(act);
});

// ---------- Effects ----------

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let flashTimers = [];

function preloadEffects(scene) {
  for (const action of Object.values(scene.actions ?? {})) {
    const key = action.effect?.image;
    if (key && story.images[key]) new Image().src = story.images[key];
  }
}

function runEffect(effect) {
  if (effect.sfx) audio.playSfx(effect.sfx);
  if (effect.type !== "flash") return;

  const img = $("scene-flash-image");
  const flash = $("scene-flash");
  flashTimers.forEach(clearTimeout);
  flashTimers = [];
  img.src = story.images[effect.image] ?? "";

  if (reducedMotion.matches) {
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

document.addEventListener("mouseover", (e) => {
  const kw = e.target.closest(".kw");
  if (kw) showTooltip(kw);
});
document.addEventListener("mouseout", (e) => {
  if (e.target.closest(".kw")) hideTooltip();
});
document.addEventListener("focusin", (e) => {
  const kw = e.target.closest(".kw");
  if (kw) showTooltip(kw);
  else hideTooltip();
});
window.addEventListener("scroll", hideTooltip, { passive: true });

// ---------- Illustration pop-up ----------

const illoBox = $("illustration");
let illoReturnFocus = null;

function openIllustration(id, from) {
  const illo = story.illustrations[id];
  if (!illo) return;
  hideTooltip();
  $("illustration-image").src = illo.src;
  $("illustration-image").alt = illo.caption ?? "";
  $("illustration-caption").textContent = illo.caption ?? "";
  illoReturnFocus = from;
  illoBox.hidden = false;
  $("illustration-close").focus();
}

function closeIllustration() {
  illoBox.hidden = true;
  illoReturnFocus?.focus({ preventScroll: true });
}

document.addEventListener("click", (e) => {
  const kw = e.target.closest(".kw");
  if (!kw) return;
  if (kw.dataset.illustration) {
    openIllustration(kw.dataset.illustration, kw);
  } else {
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

$("splash-tagline").textContent = story.description;
document.title = story.title;
updateSoundLabel();

$("begin").addEventListener("click", () => {
  audio.unlock();
  goToScene(story.start);
});

$("restart").addEventListener("click", () => {
  audio.playAmbient(null);
  showScreen("splash");
});

