/* =========================================================
   script.js = the brain. It connects the buttons, your details
   and the drawings.
   ========================================================= */
const find = (name) => document.querySelector(name);
const page = document.documentElement;
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");

function make(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}


/* ---------- 1. JAPANESE GREETING ---------- by the visitor's own clock */
const hour = new Date().getHours();
const [greetJapanese, greetEnglish] =
  hour >= 5 && hour < 11 ? ["おはよう", "Ohayō! Good morning."] :
  hour >= 11 && hour < 17 ? ["こんにちは", "Konnichiwa! Good afternoon."] :
  ["こんばんは", "Konbanwa! Good evening."];
find("#greet-japanese").textContent = greetJapanese;
find("#greet-english").textContent = greetEnglish;
if (hour >= 21 || hour < 5) { find("#bye-japanese").textContent = "おやすみ"; find("#bye-english").textContent = "Oyasumi! Good night."; }


/* ---------- 2. LIGHT AND DARK ---------- */
const mode = () => page.dataset.theme === "light" ? "light" : "dark";
try { const saved = localStorage.getItem("theme"); if (saved) page.dataset.theme = saved; } catch { }
find("#theme-button").addEventListener("click", () => {
  page.dataset.theme = mode() === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", page.dataset.theme); } catch { }
  drawOnce();
});


/* ---------- 3. THE ANIMATION ENGINE ----------
   Every canvas joins this list. Many times a second, we redraw the
   ones on screen and skip the rest, so phones stay fast. */
const stage = [];
let gaming = false;                        // true while the game is open, so the page can rest
let paused = lessMotion.matches, clock = 3, before = 0;

function animate(canvas, draw) {
  const item = { canvas, draw, seen: false, w: 0, h: 0, pen: canvas.getContext("2d") };
  new IntersectionObserver(([e]) => { item.seen = e.isIntersecting; drawOnce(); }, { rootMargin: "60px" }).observe(canvas);
  new ResizeObserver(() => {
    const sharp = Math.min(devicePixelRatio || 1, 1.5);
    item.w = canvas.clientWidth; item.h = canvas.clientHeight;
    canvas.width = item.w * sharp; canvas.height = item.h * sharp;
    item.pen.setTransform(sharp, 0, 0, sharp, 0, 0); drawOnce();
  }).observe(canvas);
  stage.push(item);
}
function drawAll(step) { for (const s of stage) if (s.seen && s.w) { s.pen.save(); s.draw(s.pen, s.w, s.h, clock, step); s.pen.restore(); } }
let waiting = false;
function drawOnce() { if (!paused || waiting) return; waiting = true; requestAnimationFrame(() => { waiting = false; drawAll(0); }); }

function frame(now) {
  const step = Math.min((now - before) / 1000, .05); before = now;
  if (!paused && !gaming) { clock += step; drawAll(step); moveStrips(step); }
  requestAnimationFrame(frame);
}

function setPaused(value) {
  paused = value; page.classList.toggle("still", paused);
  const b = find("#motion-button"); b.setAttribute("aria-pressed", paused); b.setAttribute("aria-label", paused ? "Play animations" : "Pause animations"); drawOnce();
}
find("#motion-button").addEventListener("click", () => setPaused(!paused));
lessMotion.addEventListener("change", () => setPaused(lessMotion.matches));


/* ---------- 4. HERO, PROFILE AND CLOSING ---------- */
const world = new World(), lastWorld = new World(), portrait = new Portrait(), vessel = new Vessel();
animate(find("#sky"), (c, w, h, t) => world.back(c, w, h, t, mode()));
animate(find("#ride"), (c, w, h, t) => world.front(c, w, h, t, mode()));
animate(find("#end-sky"), (c, w, h, t) => lastWorld.back(c, w, h, t, mode(), true));
animate(find("#end-ride"), (c, w, h, t) => lastWorld.front(c, w, h, t, mode(), { at: w < 760 ? .56 : .74, ground: .86, size: w < 760 ? .62 : .8 }));

const flip = () => { if (!paused && world.trick < 0) world.trick = clock; };
find("#hero").addEventListener("click", (e) => { if (!e.target.closest("a, button")) flip(); });

// Her eyes follow the pointer. With no pointer, she looks around by herself.
const face = find("#portrait"), eyes = { x: 0, y: 0, last: -9 }; let happyUntil = 0;
addEventListener("pointermove", (e) => { const b = face.getBoundingClientRect(); eyes.x = clamp((e.clientX - b.left - b.width / 2) / (innerWidth * .4), -1, 1); eyes.y = clamp((e.clientY - b.top - b.height * .42) / (innerHeight * .5), -1, 1); eyes.last = clock; }, { passive: true });
face.addEventListener("click", () => { happyUntil = clock + 2.2; });
animate(face, (c, w, h, t) => {
  c.clearRect(0, 0, w, h);
  const s = Math.min(w / 500, h / 720), x = w * .52, y = Math.max(h * .4, h - 455 * s);
  c.save(); c.translate(x, y); c.fillStyle = "#ff2e63"; c.beginPath(); c.arc(0, 0, 235 * s, 0, TAU); c.fill();
  c.strokeStyle = "#ff2e63"; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU + t * .12, len = 22 + 26 * Math.max(0, Math.sin(t * 5.2 - (i % 12) * .3)); c.lineWidth = 5 * s; c.beginPath(); c.moveTo(Math.cos(a) * 252 * s, Math.sin(a) * 252 * s); c.lineTo(Math.cos(a) * (252 + len) * s, Math.sin(a) * (252 + len) * s); c.stroke(); } c.restore();
  const alone = t - eyes.last > 3, target = alone ? { x: Math.sin(t * .7) * .8, y: Math.sin(t * .5) * .35 } : eyes;
  portrait.draw(c, x, y + 20 * s, s, t, target, t < happyUntil);
});


/* ---------- 5. PROJECTS ---------- built from my-details.js */
function describe(project) {
  const p = make("p", "", project.about);
  if (project.draft) p.append(" ", make("span", "draft", "Draft text"));
  return p;
}
function linkFor(project) {
  if (!project.link) return make("span", "soon", "Link coming soon");
  const a = make("a", "button", "Open project"); a.href = project.link; a.setAttribute("aria-label", "Open " + project.name); return a;
}
mainProjects.forEach((project) => {
  const card = make("article", "project"), canvas = make("canvas"), words = make("div", "project-words");
  canvas.setAttribute("aria-hidden", "true");
  words.append(make("h3", "", project.name), describe(project), linkFor(project));
  card.append(canvas, words); find("#main-projects").append(card);
  animate(canvas, projectScenes[project.scene] || projectScenes.social);
});

document.fonts.load("900 40px 'Big Shoulders Display'").catch(() => { }).finally(() => contributions.forEach((project, i) => {
  const row = make("li"), canvas = make("canvas"), words = make("div"), dots = new DotLetter(project.name[0], i); let mouse = null;
  canvas.setAttribute("aria-hidden", "true");
  canvas.addEventListener("pointermove", (e) => { mouse = { x: e.offsetX, y: e.offsetY }; }); canvas.addEventListener("pointerleave", () => { mouse = null; });
  words.append(make("h3", "", project.name), describe(project), linkFor(project)); row.append(canvas, words); find("#contributions").append(row);
  if (paused) dots.dots.forEach((d) => { d.x = d.hx; d.y = d.hy; });
  animate(canvas, (c, w, h, t) => dots.draw(c, w, h, t, mouse));
}));


/* ---------- CONTACT LINKS ---------- also from my-details.js */
for (const s of socials) {
  if (!s.link && !s.soon) continue;
  const row = make("li"), inside = make(s.link ? "a" : "div");
  if (s.link) inside.href = s.link;
  inside.append(make("b", "", s.name), make("span", "", s.link ? s.words : "Coming soon"));
  row.append(inside); find("#socials").append(row);
}


/* ---------- 6. DID YOU KNOW? ---------- */
let beats = 72, factNumber = 0;
animate(find("#vessel"), (c, w, h, t, step) => { const push = vessel.draw(c, w, h, t, step, beats); find("#beats").style.scale = 1 + push * .09; });
find("#heart-buttons").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; beats = Number(b.dataset.beats); find("#beats").textContent = beats;
  for (const o of find("#heart-buttons").children) o.setAttribute("aria-pressed", o === b);
});
function showFact() { const f = facts[factNumber % facts.length]; find("#fact-top").textContent = f.top; find("#fact-big").textContent = f.big; find("#fact-small").textContent = f.small; }
showFact();
find("#fact-button").addEventListener("click", () => {
  const card = find("#fact"); factNumber++; if (paused) { showFact(); return; }
  card.classList.remove("in"); card.classList.add("out");
  setTimeout(() => { showFact(); card.classList.replace("out", "in"); }, 220);
});


/* ---------- 7. PHOTOS AND TOOL ROWS ---------- both slide by themselves */
const gallery = find("#gallery"); let holding = false, slid = 0;
photos.forEach((photo, i) => {
  const frameBox = make("figure", "photo"), box = make("div");
  // No photo yet? Show a little moving scene in the frame.
  const empty = () => { const canvas = make("canvas"); canvas.setAttribute("aria-hidden", "true"); box.replaceChildren(canvas); const small = new World(); animate(canvas, (c, w, h, t) => { small.back(c, w, h, t + i * 40, i % 2 ? "light" : "dark", i % 3 === 0); }); };
  if (photo.file) { const img = make("img"); img.src = photo.file; img.alt = photo.words; img.onerror = empty; box.append(img); } else empty();
  frameBox.append(box, make("figcaption", "", photo.words)); gallery.append(frameBox);
});
for (const e of ["pointerenter", "touchstart", "focusin"]) gallery.addEventListener(e, () => { holding = true; }, { passive: true });
for (const e of ["pointerleave", "touchend", "focusout"]) gallery.addEventListener(e, () => { holding = false; slid = gallery.scrollLeft; }, { passive: true });

let way = 1, lastScroll = scrollY, rush = 0;
const bands = [...document.querySelectorAll(".band")].map((b) => ({ row: b.firstElementChild, way: Number(b.dataset.way), x: 0 }));
bands.forEach((b) => b.row.append(...[...b.row.children].map((x) => { const y = x.cloneNode(true); y.setAttribute("aria-hidden", "true"); return y; })));
function moveStrips(step) {
  if (!holding && gallery.scrollWidth > gallery.clientWidth) { slid += way * 38 * step; const end = gallery.scrollWidth - gallery.clientWidth; if (slid > end) way = -1; if (slid < 0) way = 1; gallery.scrollLeft = slid; }
  const moved = scrollY - lastScroll; lastScroll = scrollY; rush = lerp(rush, clamp(moved, -60, 60), .12);
  bands.forEach((b) => { const half = b.row.scrollWidth / 2; b.x = (b.x + b.way * (70 * step + Math.abs(rush) * 1.1)) % half; b.row.style.transform = `translateX(${b.way < 0 ? b.x : b.x - half}px) skewX(${-rush * .35}deg)`; });
}


/* ---------- 8. MENU ---------- */
const menu = find("#menu"), menuButton = find("#menu-button");
function setMenu(open) { menu.hidden = !open; menuButton.setAttribute("aria-expanded", open); page.classList.toggle("locked", open); find("#top").inert = open; }
menuButton.addEventListener("click", () => setMenu(menu.hidden));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuButton.focus(); } });


/* ---------- SMALL TOUCHES ----------
   The line at the top follows your scroll, and the big name drifts with your mouse */
addEventListener("scroll", () => { find("#progress").style.transform = `scaleX(${scrollY / Math.max(1, page.scrollHeight - innerHeight)})`; }, { passive: true });
find("#hero").addEventListener("pointermove", (e) => {
  if (paused || e.pointerType === "touch") return;
  find("#hero h1").style.transform = `translate(${(e.clientX / innerWidth - .5) * -34}px, ${(e.clientY / innerHeight - .5) * -18}px)`;
});


/* ---------- 9. HEADINGS WIPE IN ---------- */
if (!lessMotion.matches) {
  // A hidden title can't be "seen", so we watch the box around it instead
  const titles = new Map();
  const watch = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { titles.get(e.target).classList.remove("wait"); watch.unobserve(e.target); } }), { rootMargin: "0px 0px -18% 0px" });
  document.querySelectorAll("h2").forEach((h) => { if (h.getBoundingClientRect().top > innerHeight) { h.classList.add("wait"); titles.set(h.parentElement, h); watch.observe(h.parentElement); } });
}


/* ---------- 10. THE OPENING ---------- */
const intro = find("#intro"), site = find("#site");
function closeIntro() { intro.remove(); site.inert = false; page.classList.remove("locked"); }
if (location.hash) closeIntro();
else {
  intro.hidden = false; site.inert = true; page.classList.add("locked");
  find("#open-button").addEventListener("click", () => {
    find("#open-button").disabled = true;
    if (lessMotion.matches) return closeIntro();
    intro.classList.add("go"); setTimeout(closeIntro, 1750); setTimeout(flip, 1500);
  });
  find("#open-button").focus({ focusVisible: false });
}

setPaused(paused);
requestAnimationFrame(frame);
