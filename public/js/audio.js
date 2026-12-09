// Ambient audio: one looped track at a time, crossfaded between scenes.
// Browsers block sound until the player interacts, so call unlock() from a click.

const FADE_MS = 1500;
const STORAGE_KEY = "gl-muted";

// Music sits at near-ambient level; one-off effects (thunder) are louder.
const MUSIC_VOLUME = 0.15;
const SFX_VOLUME = 0.5;

export class AudioManager {
  constructor(tracks, volume = MUSIC_VOLUME) {
    this.tracks = tracks;
    this.volume = volume;
    this.muted = localStorage.getItem(STORAGE_KEY) === "1";
    this.unlocked = false;
    this.currentKey = null;
    this.current = null;
  }

  // Call from a click or key press. Starts whatever track was asked for before then.
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    const key = this.currentKey;
    this.currentKey = null;
    this.playAmbient(key);
  }

  // Start a looped track, fading out whatever is playing. Pass null for silence.
  playAmbient(key) {
    if (key === this.currentKey) return;
    this.currentKey = key ?? null;

    if (this.current) this.#fadeOutAndStop(this.current);
    this.current = null;

    if (!key || !this.tracks[key] || !this.unlocked) return;

    const el = new Audio(this.tracks[key]);
    el.loop = true;
    el.volume = 0;
    el.addEventListener("error", () => {
      // Missing or unreadable file: stay silent rather than break the game.
      if (this.current === el) this.current = null;
    });
    this.current = el;
    if (!this.muted) {
      el.play().then(() => this.#fade(el, this.volume)).catch(() => {});
    }
  }

  // Play a one-off sound effect (e.g. thunder) over the ambient track.
  playSfx(key) {
    if (!key || !this.tracks[key] || !this.unlocked || this.muted) return;
    const el = new Audio(this.tracks[key]);
    el.volume = SFX_VOLUME;
    el.play().catch(() => {});
  }

  setMuted(muted) {
    this.muted = muted;
    localStorage.setItem(STORAGE_KEY, muted ? "1" : "0");
    if (!this.current) {
      // Nothing loaded yet (e.g. first unmute): retry the current track.
      const key = this.currentKey;
      this.currentKey = null;
      this.playAmbient(key);
      return;
    }
    if (muted) {
      this.#fade(this.current, 0, () => this.current?.pause());
    } else {
      this.current.play().then(() => this.#fade(this.current, this.volume)).catch(() => {});
    }
  }

  #fadeOutAndStop(el) {
    this.#fade(el, 0, () => {
      el.pause();
      el.removeAttribute("src");
      el.load();
    });
  }

  #fade(el, target, done) {
    if (!el) return;
    clearInterval(el._fadeTimer);
    const start = el.volume;
    const steps = 30;
    let i = 0;
    el._fadeTimer = setInterval(() => {
      i += 1;
      el.volume = Math.min(1, Math.max(0, start + (target - start) * (i / steps)));
      if (i >= steps) {
        clearInterval(el._fadeTimer);
        done?.();
      }
    }, FADE_MS / steps);
  }
}
