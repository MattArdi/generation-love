// Ambient audio: one looped track at a time, crossfaded between scenes.
// Browsers block sound until the player interacts, so call unlock() from a click.

const FADE_MS = 1500;
const STORAGE_KEY = "gl-muted";

// Music sits at near-ambient level.
const MUSIC_VOLUME = 0.15;

export class AudioManager {
  constructor(tracks, volume = MUSIC_VOLUME) {
    this.tracks = tracks;
    this.volume = volume;
    this.muted = localStorage.getItem(STORAGE_KEY) === "1";
    this.unlocked = false;
    this.currentKey = null;
    this.current = null;
    this.live = new Set(); // every element still making sound, including ones fading out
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
    el.muted = this.muted;
    el.addEventListener("error", () => {
      // Missing or unreadable file: stay silent rather than break the game.
      this.live.delete(el);
      if (this.current === el) this.current = null;
    });
    this.current = el;
    this.live.add(el);
    if (!this.muted) this.#start(el);
  }

  // Sound off stops everything at once; sound on fades the current track back in.
  setMuted(muted) {
    this.muted = muted;
    localStorage.setItem(STORAGE_KEY, muted ? "1" : "0");
    for (const el of this.live) {
      el.muted = muted;
      if (muted) {
        clearInterval(el._fadeTimer);
        el.pause();
      }
    }
    if (muted) return;

    if (this.current) {
      this.#start(this.current);
    } else {
      // Nothing loaded yet: start the track that was asked for.
      const key = this.currentKey;
      this.currentKey = null;
      this.playAmbient(key);
    }
  }

  // Play, then fade in, but only if the track is still wanted when playback actually begins
  // (play() is asynchronous, and the player may have muted or moved on meanwhile).
  #start(el) {
    el.play()
      .then(() => {
        if (this.muted || this.current !== el) {
          el.pause();
          return;
        }
        this.#fade(el, this.volume);
      })
      .catch(() => {});
  }

  #fadeOutAndStop(el) {
    this.#fade(el, 0, () => {
      el.pause();
      el.removeAttribute("src");
      el.load();
      this.live.delete(el);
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
