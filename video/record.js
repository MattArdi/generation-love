// Records the showcase video: title cards (video/cards.html) and a scripted demo of the game.
// Serve the repo root first:  python3 -m http.server 8765   (from the repo root)
// Usage: node video/record.js <output dir>
// Writes <out>/frames/*.jpg, <out>/frames/list.ffconcat (only the kept parts) and <out>/timeline.json.
const { chromium } = require('playwright');
const fs = require('fs');

const BASE = 'http://localhost:8765';
const OUT = process.argv[2];
const FR = `${OUT}/frames`;

(async () => {
  fs.rmSync(FR, { recursive: true, force: true });
  fs.mkdirSync(FR, { recursive: true });
  const b = await chromium.launch({ args: ['--force-device-scale-factor=1.5'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });

  // A pixel arrow that follows the (otherwise invisible) headless mouse.
  await ctx.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => {
      const c = document.createElement('div');
      c.style.cssText = 'position:fixed;left:-100px;top:-100px;width:18px;height:27px;z-index:2147483647;pointer-events:none;' +
        "background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 15 22' shape-rendering='crispEdges'%3E" +
        "%3Cpath d='M1 1v17l4-4 3 7 3-1-3-7h6z' fill='%23fff' stroke='%23000' stroke-width='1.5' stroke-linejoin='miter'/%3E%3C/svg%3E\") no-repeat;background-size:100% 100%;";
      document.body.appendChild(c);
      addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    });
  });

  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  const frames = [];
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const n = String(frames.length).padStart(6, '0');
    fs.writeFileSync(`${FR}/${n}.jpg`, Buffer.from(data, 'base64'));
    frames.push({ file: `${n}.jpg`, t: metadata.timestamp });
    try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch {}
  });
  const startCast = () => cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  const stopCast = () => cdp.send('Page.stopScreencast').catch(() => {});

  // ---- helpers ----
  const now = () => Date.now() / 1000;
  const ranges = [], marks = {};
  const on = () => ranges.push([now(), null]);
  const off = () => { ranges.at(-1)[1] = now(); };
  const sleep = (ms) => p.waitForTimeout(ms);
  const glide = (x, y, steps = 24) => p.mouse.move(x, y, { steps });
  const offscreen = () => p.mouse.move(1320, 760);
  const center = async (sel) => {
    const bx = await p.locator(sel).first().boundingBox();
    return { x: bx.x + Math.min(bx.width / 2, 90), y: bx.y + bx.height / 2 };
  };
  const hover = async (sel, hold = 600) => { const c = await center(sel); await glide(c.x, c.y); await sleep(hold); };
  const tap = async (sel, hold = 400) => { await hover(sel, hold); await p.mouse.down(); await sleep(90); await p.mouse.up(); };
  const park = () => glide(1180, 660, 18);
  // Scroll the text box (smoothly, like a reader would) so a word is in view before hovering it.
  const reveal = async (sel) => { await p.locator(sel).first().evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'center' })); await sleep(700); };
  const busy = (sel) => p.evaluate((s) => document.querySelector(s)?.hasAttribute('aria-busy'), sel);
  const doneTyping = (sel = '#scene-text') => p.waitForFunction((s) => !document.querySelector(s).hasAttribute('aria-busy'), sel, { timeout: 120000 });
  // Off camera: finish whatever is typing (Space is the game's own skip key).
  const skip = async (sel = '#scene-text') => { await sleep(150); while (await busy(sel)) { await p.keyboard.press(' '); await sleep(120); } };
  const option = (label) => `#scene-options .option:text-is("[${label}]")`;
  const choose = async (label) => { // off camera
    await p.waitForSelector(option(label), { timeout: 60000 });
    await p.locator(option(label)).click(); await sleep(700); await skip();
  };
  const card = async (id, hold) => { await p.evaluate((i) => window.play(i), id); await sleep(hold); await p.evaluate((i) => window.hide(i), id); };

  // ---- cards: hook, title, features ----
  await p.goto(`${BASE}/video/cards.html`);
  await p.evaluate(() => document.fonts.ready);
  await offscreen();
  await startCast(); await sleep(500);
  on();
  await sleep(300);
  await p.evaluate(() => window.play('hook'));
  await sleep(700);
  await hover('#hook .kw', 2500);            // the tooltip, as in the game
  await glide(1320, 760, 20);
  await sleep(900);
  await p.evaluate(() => window.hide('hook'));
  await card('title', 2400);
  await card('features', 1800);
  off();
  await stopCast();

  // ---- demo ----
  await p.goto(`${BASE}/public/`);
  await p.waitForFunction(() => getComputedStyle(document.getElementById('splash-buttons')).visibility === 'visible', null, { timeout: 30000 });
  await offscreen();
  await startCast(); await sleep(600);

  // Splash -> Scene 1
  on();
  await sleep(500);
  await tap('#begin', 700); await park();
  await sleep(600); await doneTyping(); await sleep(500);
  await tap('.kw[data-illustration="incubator"]', 700); await park();
  await sleep(1700);
  off(); await skip('#illustration-text'); on();
  await sleep(300);
  await tap('#illustration-close', 400); await park();
  await sleep(2000);
  off(); await skip(); await p.waitForSelector(option('Head home.')); on();
  await hover('#scene-text .kw:text-is("seed")', 2000);
  await tap('#scene-text .kw:text-is("thunder")', 400);
  await sleep(1300);
  off();

  // Scene 2: the daydream, and what "let go" means
  await choose('Head home.');
  on();
  await hover('#scene-text .kw:text-is("let go")', 2600);
  await tap(option('Sit and daydream on the porch.'), 300); await park();
  await sleep(2400);
  off();
  await skip();
  await choose('Head in.');
  await sleep(400);
  on();
  await tap('#scene-text .act', 500); await park();
  await sleep(900);
  await tap('.kw[data-illustration="letter"]', 700); await park();
  await sleep(2400);
  off();
  await p.waitForFunction(() => [...document.querySelectorAll('#illustration-text .letter p')].some((x) => x.textContent.trim()), null, { timeout: 60000 });
  on();
  await sleep(4500);
  off(); await skip('#illustration-text'); on();
  await tap('#illustration-close', 400); await park();
  await sleep(4600);
  off(); await skip();

  // Scenes 3-4 off camera, then the climb
  await choose('Think about it.');
  await choose('Continue.');
  await choose('Climb in hope.');
  await p.waitForSelector(option('Climb.'));
  on();
  for (let i = 0; i < 4; i++) { await tap(option('Climb.'), 200); await sleep(1100); }
  await park(); await sleep(300);
  off();
  for (let i = 0; i < 4; i++) { await p.locator(option('Climb.')).click(); await sleep(500); await skip(); }
  await choose('Wake up.');
  await p.waitForSelector(option('Leave the tent.'));

  // Scene 6: the seed ritual, then Scene 7: spring, and winter at dusk
  on();
  await reveal('#scene-text .kw:text-is("joined our seed")');
  await hover('#scene-text .kw:text-is("joined our seed")', 2400);
  await tap(option('Leave the tent.'), 400); await park();
  await sleep(700); await doneTyping(); await sleep(300);
  await tap(option('Next season.'), 400); await park();
  await sleep(2400);
  off(); await skip();
  for (let i = 0; i < 2; i++) { await p.locator(option('Next season.')).click(); await sleep(400); await skip(); }
  on();
  await tap(option('Next season.'), 400); await park();
  await sleep(4300);
  off(); await skip();

  // Scene 8 off camera, Scene 9 fades to black, Scene 10 in green, Scene 11
  await p.locator(option('Return to Valley.')).click();
  await p.waitForFunction(() => document.querySelector('#scene-text').textContent.includes('The incubator is still there'), null, { timeout: 60000 });
  on();
  await sleep(5200);
  off(); await skip();
  await choose('Save for spring.');
  await p.locator(option('Continue.')).click();
  await sleep(700); await skip();
  on();
  await p.waitForSelector(option('Continue.'), { timeout: 30000 });
  await sleep(600);
  await tap(option('Continue.'), 400); marks.spring = now(); await park();
  await sleep(3600);
  off(); await skip();
  await p.waitForSelector(option("Visit the Green Man's grave."));
  on();
  await tap(option("Visit the Green Man's grave."), 400); await park();
  await sleep(600); await doneTyping(); await sleep(700);
  off();
  await p.locator(option('What do you mean?')).click(); await sleep(300); await skip();
  await p.waitForSelector(option('Show me.'));
  on();
  await tap(option('Show me.'), 400); await park();
  await sleep(4800);
  off();
  await stopCast();

  // ---- cards: key messages, QR ----
  await p.goto(`${BASE}/video/cards.html`);
  await p.evaluate(() => document.fonts.ready);
  await offscreen();
  await startCast(); await sleep(500);
  on();
  await sleep(300);
  await card('messages', 6000);
  marks.qr = now();
  await p.evaluate(() => window.play('qr'));
  await sleep(11500);
  off();
  await stopCast();

  // ---- keep only the recorded ranges; each frame lasts until the next ----
  frames.sort((a, b) => a.t - b.t);
  let list = 'ffconcat version 1.0\n', total = 0;
  const outTime = (t) => { let acc = 0; for (const [a, z] of ranges) { if (t >= a && t <= z) return acc + (t - a); acc += z - a; } return null; };
  for (const [a, z] of ranges) {
    const inside = frames.filter((f) => f.t > a && f.t < z);
    const before = frames.filter((f) => f.t <= a).at(-1);
    const seq = (before ? [{ ...before, t: a }] : []).concat(inside);
    seq.forEach((f, i) => {
      const end = i + 1 < seq.length ? seq[i + 1].t : z;
      const d = Math.max(0, end - f.t);
      if (d > 0) { list += `file '${f.file}'\nduration ${d.toFixed(4)}\n`; total += d; }
    });
  }
  list += `file '${frames.at(-1).file}'\n`;
  fs.writeFileSync(`${FR}/list.ffconcat`, list);
  const timeline = { total, spring: outTime(marks.spring), qr: outTime(marks.qr), ranges: ranges.map(([a, z]) => +(z - a).toFixed(2)) };
  fs.writeFileSync(`${OUT}/timeline.json`, JSON.stringify(timeline, null, 1));
  console.log(JSON.stringify(timeline));
  await b.close();
})();
