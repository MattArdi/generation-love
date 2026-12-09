// GENERATION LOVE: screen flow and scene rendering.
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

// {word|tooltip} or {word|tooltip|illustrationId}
const KEYWORD = /\{([^|{}]+)\|([^|{}]+)(?:\|([^|{}]+))?\}/g;

function renderParagraph(text) {
  let html = "";
  let last = 0;
  for (const m of text.matchAll(KEYWORD)) {
    html += escapeHtml(text.slice(last, m.index));
    const [, word, tip, illo] = m;
    const illoAttr = illo ? ` data-illustration="${escapeHtml(illo.trim())}"` : "";
    html += `<button type="button" class="kw" data-tip="${escapeHtml(tip.trim())}"${illoAttr}>${escapeHtml(word)}</button>`;
    last = m.index + m[0].length;
  }
  html += escapeHtml(text.slice(last));
  return `<p>${html}</p>`;
}

function renderText(container, paragraphs) {
  container.innerHTML = paragraphs.map(renderParagraph).join("");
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

function goToScene(id) {
  const scene = story.scenes[id];
  if (!scene) {
    console.error(`Unknown scene: ${id}`);
    return;
  }
  showScreen("game", () => {
    setImages($("scene-image"), $("scene-overlay"), scene);
    renderText($("scene-text"), scene.text);
    renderChoices(scene.choices ?? []);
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

function renderChoices(choices) {
  const box = $("scene-options");
  box.innerHTML = "";
  choices.forEach((choice) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.textContent = `[${choice.label}]`;
    btn.addEventListener("click", () => {
      if (choice.ending) goToEnding(choice.ending);
      else goToScene(choice.next);
    });
    box.appendChild(btn);
  });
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

$("splash-tagline").textContent = story.tagline;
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

