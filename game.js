/* =========================================================
   game.js = PULSE RIDER, the little game inside your site
   Jump the spikes on the lifeline, catch hearts, keep your 3 lives.
   Jump:   Space, Arrow Up, click or tap (hold it to jump higher)
   Flip:   jump again while she's in the air, for extra points
   Change the numbers in RULES to make it easier or harder.
   ========================================================= */
const RULES = {
  lives: 3,
  startBeats: 72,        // speed at the start, in beats a minute
  topBeats: 190,         // fastest it can get
  speedUp: 1.5,          // how many beats faster every second
  jump: 1010,            // power of the first jump
  flip: 860,             // power of the second jump
  gravity: 2500,
  heartPoints: 10,
  flipPoints: 25
};

const gameBox = find("#game"), gameCanvas = find("#game-canvas"), gamePen = gameCanvas.getContext("2d");
const gameCard = find("#game-card"), gameWorld = new World();
let game = null, gameLast = 0, gameW = 0, gameH = 0, openedBy = null, best = 0;
try { best = Number(localStorage.getItem("pulse-best")) || 0; } catch { }

function gameSize() {
  const sharp = Math.min(devicePixelRatio || 1, 1.5);
  gameW = gameBox.clientWidth; gameH = gameBox.clientHeight;
  gameCanvas.width = gameW * sharp; gameCanvas.height = gameH * sharp;
  gamePen.setTransform(sharp, 0, 0, sharp, 0, 0);
}

function newGame() {
  game = {
    on: true, time: 0, far: 0, beats: RULES.startBeats, score: 0, lives: RULES.lives,
    up: 0, speedUp: 0, jumps: 0, holding: false, spin: -1, safe: 0, shake: 0, squash: 0,
    spikes: [], hearts: [], bits: [], words: [], nextSpike: 900
  };
  gameWorld.rider = new Rider();
  gameCard.hidden = true;
  gameBox.focus({ preventScroll: true });
  showScore();
}

function showScore() {
  find("#game-score").textContent = Math.floor(game.score);
  find("#game-beats").textContent = Math.round(game.beats);
  find("#game-lives").textContent = "♥".repeat(game.lives) + "♡".repeat(RULES.lives - game.lives);
  find("#game-lives").setAttribute("aria-label", game.lives + " lives left");
}

function say(text, x, y) { game.words.push({ text, x, y, born: game.time }); }
function burst(x, y, colour, amount) {
  for (let i = 0; i < amount; i++) { const a = Math.random() * TAU, v = 90 + Math.random() * 330; game.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, born: game.time, colour }); }
}

function pressJump() {
  if (!game || !game.on) return;
  game.holding = true;
  if (game.up <= 0) { game.speedUp = RULES.jump; game.jumps = 1; }
  else if (game.jumps < 2) { game.speedUp = RULES.flip; game.jumps = 2; game.spin = game.time; }
}
function releaseJump() { if (game) game.holding = false; }


/* ---------- One step of the game ---------- */
function gameStep(step, size, wide) {
  const g = game;
  g.time += step;
  g.beats = Math.min(RULES.topBeats, g.beats + RULES.speedUp * step);
  const speed = (4.6 * g.beats + 60) * wide;
  g.far += speed * step;
  g.score += step * g.beats / 12;

  // Jumping. Letting go early pulls her down sooner, so short taps = short jumps
  if (g.up > 0 || g.speedUp > 0) {
    const pull = g.speedUp > 0 && !g.holding ? 1.75 : 1;
    g.speedUp -= RULES.gravity * pull * step;
    g.up += g.speedUp * step;
    if (g.up <= 0) { g.up = 0; g.speedUp = 0; g.jumps = 0; g.spin = -1; g.squash = 1; }
  }
  g.squash = Math.max(0, g.squash - step * 4);

  // New spikes. The gap grows with speed, so there is always time to land
  while (g.nextSpike < g.far + gameW + 400) {
    const hard = clamp((g.beats - 80) / 90, 0, 1), tall = (95 + Math.random() * (45 + 45 * hard)) * size;
    g.spikes.push({ x: g.nextSpike, tall, wide: 30 * size });
    let end = g.nextSpike;
    if (hard > .25 && Math.random() < .2 + hard * .25) { end += 105 * size; g.spikes.push({ x: end, tall: tall * .8, wide: 28 * size }); }
    if (Math.random() < .62) for (let i = -1; i < 2; i++) g.hearts.push({ x: (g.nextSpike + end) / 2 + i * 74 * size, up: tall + (128 - Math.abs(i) * 34) * size });
    else g.hearts.push({ x: end + speed * .62, up: 74 * size });
    g.nextSpike = end + speed * (1.12 + Math.random() * .75);
  }

  const me = g.far + gameW * .24, feet = g.up * size;
  g.spikes = g.spikes.filter((s) => s.x > g.far - 200);
  g.hearts = g.hearts.filter((q) => q.x > g.far - 200 && !q.got);

  for (const s of g.spikes) {
    // How tall is this spike under her board? Being kind: small touches don't count
    const near = Math.max(0, Math.abs(s.x - me) - 30 * size), height = s.tall * Math.max(0, 1 - near / s.wide);
    if (!s.done && g.time > g.safe && height > feet + 16 * size) {
      s.done = true; g.lives--; g.safe = g.time + 1.5; g.shake = 1; burst(gameW * .24, gameH * .8 - feet - 50 * size, "#ff2e63", 26); showScore();
      if (g.lives <= 0) return endGame();
    }
    if (!s.done && s.x < me - 60 * size) { s.done = true; if (g.jumps === 2) { g.score += RULES.flipPoints; say("+" + RULES.flipPoints + " flip!", gameW * .24, gameH * .8 - feet - 210 * size); } }
  }
  for (const q of g.hearts) if (Math.abs(q.x - me) < 58 * size && Math.abs(q.up - feet - 88 * size) < 108 * size) {
    q.got = true; g.score += RULES.heartPoints; burst(q.x - g.far, gameH * .8 - q.up, "#5df2ff", 9);
  }
  showScore();
}

function endGame() {
  game.on = false;
  const score = Math.floor(game.score), record = score > best;
  if (record) { best = score; try { localStorage.setItem("pulse-best", best); } catch { } }
  find("#game-title").textContent = record ? "New best score!" : "Good ride";
  find("#game-text").textContent = `You scored ${score}. Your best is ${best}.`;
  find("#game-start").firstChild.textContent = "Ride again ";
  find("#game-start span").textContent = "もう一回";
  gameCard.hidden = false; find("#game-start").focus();
}


/* ---------- Drawing ---------- */
function gameDraw(size) {
  const c = gamePen, w = gameW, h = gameH, g = game, ground = h * .8, P = SKY[mode()], t = g.time, x = w * .24, feet = g.up * size;
  c.save();
  if (g.shake > 0 && !lessMotion.matches) c.translate(Math.sin(t * 90) * 9 * g.shake, Math.cos(t * 70) * 7 * g.shake);
  gameWorld.back(c, w, h, g.far / 300 + 4, mode());

  // The lifeline: flat, with a jump up and a small dip for each spike
  const line = (px) => { let y = 0; for (const s of g.spikes) { const d = px + g.far - s.x; if (d > -s.wide * 2 && d < s.wide * 3) y += spike(d, 0, s.wide, s.tall) - spike(d, s.wide * 1.2, s.wide * .6, s.tall * .24); } return ground - y; };
  const road = () => { c.beginPath(); for (let px = -8; px <= w + 8; px += 4) px < 0 ? c.moveTo(px, line(px)) : c.lineTo(px, line(px)); };
  road(); c.lineTo(w + 8, h + 20); c.lineTo(-8, h + 20); c.fillStyle = mode() === "dark" ? "#0a0519" : "#33205f"; c.fill();
  road(); c.lineJoin = "round"; c.strokeStyle = P.line; for (const [wide, see] of [[24, .12], [13, .22], [6, 1]]) { c.globalAlpha = see; c.lineWidth = wide; c.stroke(); } c.globalAlpha = 1; c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();

  for (const q of g.hearts) if (!q.got) { const hx = q.x - g.far, hy = ground - q.up + Math.sin(t * 5 + q.x) * 5, s = 13 * size * (1 + Math.max(0, Math.sin(t * 7)) * .16); glow(c, hx, hy, 40 * size, "rgba(255,46,99,.55)"); c.fillStyle = "#ff2e63"; heartPath(c, hx, hy, s); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.stroke(); }

  // Nay Nay. She blinks in and out for a moment after a hit
  const p = g.spin >= 0 ? clamp((t - g.spin) / .5, 0, 1) : 0, turn = g.spin >= 0 ? -TAU * (p * p * (3 - 2 * p)) : g.up > 0 ? clamp(-g.speedUp / 3600, -.3, .3) : 0;
  if (g.time > g.safe || Math.floor(t * 14) % 2) gameWorld.rider.draw(c, x, ground - feet - 12 * size, size, turn, g.up > 0 ? .35 : .12 + g.squash * .6, t, 1.4 + g.beats / 90);

  g.bits = g.bits.filter((b) => t - b.born < .7); g.bits.forEach((b) => { const a = t - b.born; c.globalAlpha = 1 - a / .7; c.fillStyle = b.colour; c.fillRect(b.x + b.vx * a, b.y + b.vy * a + 420 * a * a, 7, 7); });
  g.words = g.words.filter((q) => t - q.born < 1); c.textAlign = "center"; c.font = `900 ${Math.round(40 * Math.max(size, .7))}px 'Big Shoulders Display', Impact, sans-serif`; g.words.forEach((q) => { const a = t - q.born; c.globalAlpha = 1 - a; c.lineWidth = 7; c.strokeStyle = "#0b0616"; c.fillStyle = "#fff"; c.strokeText(q.text, q.x + 40, q.y - a * 60); c.fillText(q.text, q.x + 40, q.y - a * 60); }); c.globalAlpha = 1;
  c.restore();
  if (g.shake > 0) { c.fillStyle = `rgba(255,46,99,${g.shake * .3})`; c.fillRect(0, 0, w, h); }
}

function gameLoop(now) {
  if (!gaming) return;
  const step = Math.min((now - gameLast) / 1000, .034); gameLast = now;
  const size = clamp(Math.min(gameH / 760, gameW / 720), .5, 1.1), wide = clamp(gameW / 1150, .66, 1.1);
  game.shake = Math.max(0, game.shake - step * 2.6);
  if (game.on) gameStep(step, size, wide);
  gameDraw(size);
  requestAnimationFrame(gameLoop);
}


/* ---------- Opening and closing the game ---------- */
function openGame(event) {
  openedBy = event.currentTarget; setMenu(false);
  gaming = true; gameBox.hidden = false; site.inert = true; page.classList.add("locked");
  gameSize(); newGame(); game.on = false; gameCard.hidden = false;
  find("#game-title").textContent = "Pulse Rider";
  find("#game-text").textContent = "Jump the spikes on the lifeline and catch the hearts. Press Space or tap to jump, and again in the air to flip. Hold it to jump higher.";
  find("#game-start").focus(); gameLast = performance.now(); requestAnimationFrame(gameLoop);
}
function closeGame() {
  gaming = false; gameBox.hidden = true; site.inert = false; page.classList.remove("locked"); if (openedBy) openedBy.focus({ preventScroll: true });
}

document.querySelectorAll(".play-game").forEach((b) => b.addEventListener("click", openGame));
find("#game-start").addEventListener("click", () => { gameLast = performance.now(); newGame(); });
find("#game-close").addEventListener("click", closeGame);
gameCanvas.addEventListener("pointerdown", (e) => { e.preventDefault(); pressJump(); });
addEventListener("pointerup", releaseJump); addEventListener("pointercancel", releaseJump);
addEventListener("resize", () => { if (gaming) gameSize(); });
addEventListener("blur", releaseJump);
addEventListener("keydown", (e) => {
  if (!gaming) return;
  if (e.key === "Escape") return closeGame();
  if ((e.code === "Space" || e.key === "ArrowUp") && game.on && e.target.id !== "game-close") { e.preventDefault(); if (!e.repeat) pressJump(); }
});
addEventListener("keyup", (e) => { if (e.code === "Space" || e.key === "ArrowUp") releaseJump(); });
