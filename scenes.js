/* =========================================================
   scenes.js = the moving worlds behind Nay Nay and the projects
   Each scene is a function that draws ONE frame. script.js calls it
   about 60 times a second, and that's all animation really is.
   c = the pen, w and h = the size, t = seconds since the start
   ========================================================= */
const SKY = {
  dark:  { sky: ["#090621", "#1c0f49", "#5a1a6b", "#c72e6b", "#ff8066"], moon: "#fff0df", far: "#3a1a5e", mid: "#1c0f3b", win: "#ffc46b", line: "#5df2ff", cloud: "#8e2a72", star: 1 },
  light: { sky: ["#3f8fe8", "#8cc4ff", "#d7e6ff", "#ffd3dc", "#ffa9a0"], moon: "#ffffff", far: "#b59fe0", mid: "#7a63b8", win: "#fff3c9", line: "#ff2e63", cloud: "#ffffff", star: 0 }
};
const random = (seed) => { let a = seed; return () => (a = (a * 16807) % 2147483647) / 2147483647; };

/* ---------- The heartbeat line ----------
   Given a distance from the middle of a beat, how high is the line? */
const spike = (u, at, wide, tall) => Math.max(0, 1 - Math.abs(u - at) / wide) * tall;
const softHills = (u) => -20 * Math.exp(-(((u + 118) / 24) ** 2)) - 30 * Math.exp(-(((u - 124) / 36) ** 2));
const heartbeat = (u) => softHills(u) + spike(u, -30, 14, 20) - spike(u, 0, 24, 150) + spike(u, 28, 16, 46);

class World {
  constructor() { this.rider = new Rider(); this.trick = -1; this.petals = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), z: .4 + Math.random(), r: Math.random() * 6 })); this.sparks = []; this.city = {}; }

  // The city is drawn once onto a hidden canvas, then slid along
  makeCity(mode, layer) {
    const key = mode + layer; if (this.city[key]) return this.city[key];
    const P = SKY[mode], can = document.createElement("canvas"); can.width = 1600; can.height = 420; const c = can.getContext("2d"), r = random(layer * 97 + 11);
    c.fillStyle = layer ? P.mid : P.far;
    for (let x = 0; x < 1600;) {
      const bw = 46 + r() * 80, bh = (layer ? 90 : 150) + r() * (layer ? 170 : 220), wd = Math.min(bw, 1600 - x); c.fillStyle = layer ? P.mid : P.far; c.fillRect(x, 420 - bh, wd + 1, bh);
      if (r() > .6) c.fillRect(x + wd * .4, 420 - bh - 34, 4, 34);
      if (r() > .72) { c.fillRect(x + 8, 420 - bh - 26, 30, 18); c.fillRect(x + 12, 420 - bh - 9, 4, 9); c.fillRect(x + 30, 420 - bh - 9, 4, 9); }
      c.fillStyle = P.win; for (let wy = 420 - bh + 14; wy < 410; wy += 19) for (let wx = x + 8; wx < x + wd - 10; wx += 15) if (r() > .62) { c.globalAlpha = (layer ? .85 : .35) * (.5 + r() * .5); c.fillRect(wx, wy, 6, 9); }
      c.globalAlpha = 1; x += bw;
    }
    if (layer) for (const [x, word, col] of [[210, "コード", "#5df2ff"], [690, "病院", "#ff2e63"], [1180, "夜食", "#ffc46b"], [1480, "開発", "#5df2ff"]]) {
      c.fillStyle = "#0b0616"; c.fillRect(x, 212, 34, 28 * word.length + 12); c.strokeStyle = col; c.lineWidth = 3; c.strokeRect(x, 212, 34, 28 * word.length + 12); c.fillStyle = col; c.font = "700 22px 'Zen Kaku Gothic New', sans-serif"; c.textAlign = "center"; [...word].forEach((ch, i) => c.fillText(ch, x + 17, 238 + i * 28));
    }
    return this.city[key] = can;
  }

  back(c, w, h, t, mode, big) {
    const P = SKY[mode], g = c.createLinearGradient(0, 0, 0, h); P.sky.forEach((k, i) => g.addColorStop(i / 4, k)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (P.star) { const r = random(5); c.fillStyle = "#fff"; for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h * .6; c.globalAlpha = .25 + .75 * Math.abs(Math.sin(t * (.4 + r()) + i)); c.fillRect(x, y, 1 + r() * 2, 1 + r() * 2); } c.globalAlpha = 1; const k = (t % 5) / .7; if (k < 1) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.globalAlpha = 1 - k; c.beginPath(); c.moveTo(w * (.9 - k * .5), h * (.05 + k * .3)); c.lineTo(w * (.9 - k * .5) + 110, h * (.05 + k * .3) - 66); c.stroke(); c.globalAlpha = 1; } }
    const mr = Math.min(w, h) * (big ? .36 : .3), mx = big ? w * (w < 760 ? .6 : .76) : w * .7, my = big ? (w < 760 ? h - 330 : h * .5) : h * .36;
    c.fillStyle = P.moon; for (let i = 4; i > 0; i--) { c.globalAlpha = .06; c.beginPath(); c.arc(mx, my, mr * (1 + i * .13 + Math.sin(t + i) * .015), 0, TAU); c.fill(); } c.globalAlpha = 1; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
    if (P.star) { c.fillStyle = "rgba(199,46,107,.13)"; for (const [a, b, q] of [[-.4, -.3, .22], [.3, .1, .3], [-.2, .45, .16], [.45, -.45, .12]]) { c.beginPath(); c.arc(mx + a * mr, my + b * mr, q * mr, 0, TAU); c.fill(); } }
    c.fillStyle = P.cloud; const r = random(9);
    for (let i = 0; i < 7; i++) { const z = .3 + r(), len = 260 + r() * 300, x = ((r() * 3000 - t * 26 * z) % (w + 700) + w + 700) % (w + 700) - 500, y = h * (.3 + r() * .36); c.globalAlpha = P.star ? .5 : .8; c.beginPath(); c.roundRect(x, y, len, 15, 8); c.roundRect(x + len * .2, y - 12, len * .5, 14, 7); c.roundRect(x + len * .34, y + 13, len * .5, 10, 5); c.fill(); } c.globalAlpha = 1;
    for (const layer of [0, 1]) { const can = this.makeCity(mode, layer), k = clamp(h / 800, .62, 1.1), W = 1600 * k, H = 420 * k; for (let x = -((t * (layer ? 110 : 42)) % W); x < w; x += W) c.drawImage(can, x, h - H - (layer ? 0 : 46 * k), W + 1, H); }
  }

  front(c, w, h, t, mode, options = {}) {
    const P = SKY[mode], phone = w < 760, speed = phone ? 300 : 430, gap = phone ? 640 : 900, size = options.size || (phone ? clamp(h / 800, .7, .95) : clamp(h / 640, .8, 1.32));
    const ground = h * (options.ground || (phone ? .7 : .86)), rx = w * (options.at || (phone ? .52 : .74)), run = t * speed;
    const from = (x) => { const u = (run + x) % gap; return u - gap / 2; };
    c.clearRect(0, 0, w, h);

    // speed streaks
    const r = random(31); c.strokeStyle = mode === "dark" ? "#fff" : "#fff"; for (let i = 0; i < 16; i++) { const z = 1 + r() * 2, len = 90 + r() * 190, x = ((r() * 4000 - t * 900 * z) % (w + 600) + w + 600) % (w + 600) - 300, y = h * (.12 + r() * .8); c.globalAlpha = .1 + r() * .22; c.lineWidth = 1 + r() * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke(); } c.globalAlpha = 1;

    // the glowing heartbeat road
    c.fillStyle = mode === "dark" ? "#0a0519" : "#33205f"; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 6; x += 6) c.lineTo(x, ground + heartbeat(from(x)) * size * .9 + 8); c.lineTo(w, h); c.fill();
    c.lineJoin = "round"; for (const [wide, see] of [[26, .1], [14, .2], [6, 1]]) { c.globalAlpha = see; c.strokeStyle = P.line; c.lineWidth = wide; c.beginPath(); for (let x = -6; x <= w + 6; x += 4) { const y = ground + heartbeat(from(x)) * size * .9; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1;
    c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();

    // Nay Nay: she sees the spike coming and jumps it
    const u = from(rx), reach = 235, k = clamp(u / reach, -1, 1), beatNumber = Math.floor((run + rx) / gap);
    let up = Math.max(0, 1 - k * k) * (phone ? 175 : 245) * size, turn = (1 - Math.abs(k)) * -.28 * Math.sign(-k || 1), crouch = Math.max(0, 1 - Math.abs(Math.abs(u) - reach) / 90) * .9;
    if (Math.abs(k) < 1 && beatNumber % 2) { const p = (k + 1) / 2; turn = -TAU * (p * p * (3 - 2 * p)); crouch = .55; }
    if (this.trick >= 0) { const p = (t - this.trick) / .95; if (p >= 1) this.trick = -1; else { up = Math.max(up, 4 * p * (1 - p) * (phone ? 215 : 290) * size); turn = TAU * (p * p * (3 - 2 * p)); crouch = .6; } }
    const y = ground + softHills(u) * size * .9 - up - 12 * size + Math.sin(t * 6) * 1.5;
    if (up < 6) for (let i = 0; i < 2; i++) this.sparks.push({ x: rx - 70 * size, y: ground, vx: -260 - Math.random() * 300, vy: -60 - Math.random() * 220, born: t });
    this.sparks = this.sparks.filter((q) => t - q.born < .5 && t >= q.born).slice(-70); c.strokeStyle = P.line; c.lineWidth = 2.5; this.sparks.forEach((q) => { const a = t - q.born, x = q.x + q.vx * a, yy = q.y + q.vy * a + 500 * a * a; c.globalAlpha = 1 - a * 2; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + 12, yy + 3); c.stroke(); }); c.globalAlpha = 1;
    this.rider.draw(c, rx, y, size, turn, crouch, t, 2.1);

    // petals in the wind
    c.fillStyle = "#ff6f94"; this.petals.forEach((p) => { const x = ((p.x * w - t * 210 * p.z) % (w + 60) + w + 60) % (w + 60) - 30, yy = (p.y * h + t * 34 * p.z + Math.sin(t * 2 + p.r) * 18) % h; c.save(); c.translate(x, yy); c.rotate(t * 2 * p.z + p.r); c.scale(1, .3 + .7 * Math.abs(Math.sin(t * 3 + p.r))); c.beginPath(); c.ellipse(0, 0, 8 * p.z, 5 * p.z, 0, 0, TAU); c.fill(); c.restore(); });
  }
}


/* ---------- PROJECT SCENES ---------- */
const glow = (c, x, y, r, colour) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, "transparent"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const pop = (k) => { k = clamp(k, 0, 1); return 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; };         // lands with a little bounce
const heartPath = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.6, y - s * .2, x - s * .8, y - s * 1.2, x, y - s * .35); c.bezierCurveTo(x + s * .8, y - s * 1.2, x + s * 1.6, y - s * .2, x, y + s * .9); };

const projectScenes = {
  // Drops of light cross a bridge between two hearts
  bridge(c, w, h, t) {
    c.fillStyle = "#1a0212"; c.fillRect(0, 0, w, h); const beat = Math.max(0, Math.sin(t * 5.2)) ** 6, deck = h * .5, L = w * .1, R = w * .9, tw = [w * .28, w * .72], top = h * .13;
    glow(c, w * .5, deck, Math.max(w, h) * .6, "#7a0c36"); const wave = c.createLinearGradient(0, deck, 0, h); wave.addColorStop(0, "#5c0a2c"); wave.addColorStop(1, "#140110"); c.fillStyle = wave; c.fillRect(0, deck + 26, w, h);
    c.lineWidth = 2; for (let i = 0; i < 16; i++) { const y = deck + 40 + i * i * 1.7; c.strokeStyle = `rgba(255,70,110,${.5 - i * .028})`; c.beginPath(); for (let x = 0; x <= w; x += 14) { const yy = y + Math.sin(x * .02 + t * 1.6 + i) * (2 + i * .6); x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
    const cable = (x) => { if (x < tw[0]) return lerp(deck, top, (x - 0) / tw[0]); if (x > tw[1]) return lerp(top, deck, (x - tw[1]) / (w - tw[1])); const k = (x - tw[0]) / (tw[1] - tw[0]) * 2 - 1; return lerp(deck - 26, top, k * k); };
    c.strokeStyle = "#ff5c85"; for (let x = 0; x <= w; x += w / 44) { c.globalAlpha = .35 + .65 * Math.max(0, Math.sin(x * .012 - t * 4)); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, cable(x)); c.lineTo(x, deck); c.stroke(); } c.globalAlpha = 1;
    c.lineWidth = 6; c.strokeStyle = "#ff2e63"; c.beginPath(); for (let x = 0; x <= w; x += 8) x ? c.lineTo(x, cable(x)) : c.moveTo(x, cable(x)); c.stroke();
    for (const x of tw) { c.fillStyle = "#0b0208"; c.fillRect(x - 13, top - 26, 26, h * .62); c.fillStyle = "#ff2e63"; c.fillRect(x - 13, top - 26, 4, h * .62); c.beginPath(); c.arc(x, top - 34, 6 + beat * 4, 0, TAU); c.fill(); }
    c.fillStyle = "#0b0208"; c.fillRect(0, deck, w, 24); c.fillStyle = "#ff2e63"; c.fillRect(0, deck, w, 4);
    for (let i = 0; i < 9; i++) { const k = ((t * .11 + i / 9) % 1), x = lerp(-20, w + 20, k), y = deck - 24 - Math.abs(Math.sin(t * 4 + i)) * 9, s = 13; glow(c, x, y, 56, "rgba(255,90,130,.55)"); c.fillStyle = "#ffdfe6"; c.beginPath(); c.moveTo(x, y - s * 1.7); c.bezierCurveTo(x + s * 1.3, y - s * .1, x + s, y + s, x, y + s); c.bezierCurveTo(x - s, y + s, x - s * 1.3, y - s * .1, x, y - s * 1.7); c.fill(); }
    for (const x of [L, R]) { const s = Math.min(w, h) * (.075 + beat * .014), y = h * .25; glow(c, x, y, s * 3.4, "rgba(255,46,99,.5)"); c.fillStyle = "#ff2e63"; heartPath(c, x, y, s); c.fill(); c.strokeStyle = "#ffdfe6"; c.lineWidth = 3; c.stroke(); }
  },
  // Stamps slam onto a floating passport
  passport(c, w, h, t) {
    c.fillStyle = "#06182c"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(93,242,255,.16)"; c.lineWidth = 1.5; for (let i = 1; i < 16; i++) { c.beginPath(); c.arc(w * .62, h * .4, i * 62 + (t * 30) % 62, 0, TAU); c.stroke(); }
    for (let i = 0; i < 7; i++) { const a = t * .3 + i * .9, R = Math.min(w, h) * .56; c.save(); c.translate(w * .62 + Math.cos(a) * R * 1.3, h * .4 + Math.sin(a) * R * .55); c.fillStyle = i % 2 ? "#5df2ff" : "#ff2e63"; c.font = `800 ${22 + i * 3}px monospace`; c.fillText(["</>", "{ }", "=>", "( )", "#", "[ ]", "&&"][i], 0, 0); c.restore(); }
    const loop = 6.4, q = t % loop, n = Math.floor(q / 1.4), hit = q % 1.4, shake = n < 4 && hit > .28 && hit < .5 ? (0.5 - hit) * 60 : 0;
    const S = Math.min(w * .84, h * .8) / 520; c.save(); c.translate(w * (w < 760 ? .5 : .66) + Math.sin(t * 60) * shake * .5, h * (w < 760 ? .32 : .43) + Math.cos(t * 1.3) * 9 + shake); c.rotate(-.1 + Math.sin(t * .7) * .03); c.scale(S, S);
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.roundRect(-250, -150, 520, 340, 16); c.fill(); c.fillStyle = "#c4174f"; c.beginPath(); c.roundRect(-262, -172, 524, 344, 16); c.fill();
    c.fillStyle = "#fff6ec"; c.beginPath(); c.roundRect(-250, -160, 246, 320, 8); c.roundRect(4, -160, 246, 320, 8); c.fill(); c.strokeStyle = "#ead3cc"; c.lineWidth = 2; for (let y = -130; y < 150; y += 22) { c.beginPath(); for (let x = -240; x < 244; x += 10) { const yy = y + Math.sin(x * .05 + y) * 4; x > -240 ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
    const marks = [[-176, -80, "築", "#ff2e63", -.2], [-80, 60, "済", "#0c7f9b", .16], [84, -76, "航", "#5b2ab8", .1], [170, 66, "夢", "#ff2e63", -.14]];
    marks.forEach(([x, y, word, col, a], i) => { if (i > n || (i === n && hit < .28)) return; c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = c.fillStyle = col; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 48, 0, TAU); c.stroke(); c.font = "700 54px 'Zen Kaku Gothic New', sans-serif"; c.textAlign = "center"; c.fillText(word, 0, 19); c.restore(); if (i === n && hit < .9) { const k = (hit - .28) / .62; c.strokeStyle = col; c.globalAlpha = 1 - k; c.lineWidth = 8; c.beginPath(); c.arc(x, y, 58 + k * 150, 0, TAU); c.stroke(); c.globalAlpha = 1; } });
    if (n < 4) { const [x, y] = marks[n], z = hit < .28 ? 1 - (hit / .28) ** 3 : Math.min(1, (hit - .28) / .6), H = z * 260; c.fillStyle = `rgba(6,24,44,${.4 - z * .3})`; c.beginPath(); c.ellipse(x + H * .3, y + 12, 60, 26, 0, 0, TAU); c.fill(); c.fillStyle = "#0b0616"; c.beginPath(); c.roundRect(x - 58, y - H - 34, 116, 36, 8); c.fill(); c.fillStyle = "#5df2ff"; c.fillRect(x - 58, y - H - 10, 116, 6); c.fillStyle = "#2a1c4d"; c.beginPath(); c.roundRect(x - 15, y - H - 112, 30, 80, 8); c.fill(); c.beginPath(); c.arc(x, y - H - 120, 27, 0, TAU); c.fill(); }
    c.restore();
  },
  // A house builds itself, block by block, then the lights come on
  house(c, w, h, t) {
    const loop = 9, q = t % loop, out = clamp((q - 7.8) / 1.1, 0, 1), lit = clamp((q - 3.6) / .5, 0, 1) * (1 - out); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0f1238"); g.addColorStop(1, "#6a2a6e"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = random(3); c.fillStyle = "#ffe7d0"; for (let i = 0; i < 60; i++) { c.globalAlpha = .3 + .7 * Math.abs(Math.sin(t + i)); c.fillRect(r() * w, r() * h * .7, 2, 2); } c.globalAlpha = 1;
    const U = Math.min(w * .095, h * .072), cx = w * (w < 760 ? .5 : .68), cy = h * (w < 760 ? .44 : .7); if (lit) glow(c, cx, cy - U * 2, U * 9, `rgba(255,190,110,${.42 * lit})`);
    const iso = (x, y, z) => [cx + (x - y) * U * .87, cy + (x + y) * U * .5 - z * U];
    const quad = (pts, col) => { c.fillStyle = col; c.strokeStyle = "#140b2b"; c.lineWidth = 2; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); c.stroke(); };
    const box = (x, y, z, a, b, k, top, left, right) => { quad([iso(x, y, z + k), iso(x + a, y, z + k), iso(x + a, y + b, z + k), iso(x, y + b, z + k)], top); quad([iso(x, y + b, z + k), iso(x + a, y + b, z + k), iso(x + a, y + b, z), iso(x, y + b, z)], left); quad([iso(x + a, y, z + k), iso(x + a, y + b, z + k), iso(x + a, y + b, z), iso(x + a, y, z)], right); };
    let order = 0; const place = (fn) => { const start = order++ * .062, k = pop((q - start) / .5); if (q < start) return; c.globalAlpha = clamp((q - start) * 6, 0, 1) * (1 - out); fn((1 - k) * 6 + out * out * 9); c.globalAlpha = 1; };
    for (let y = -4; y < 4; y += 2) for (let x = -4; x < 4; x += 2) place((d) => box(x, y, -.4 + d, 2, 2, .4, (x + y) % 4 ? "#3b8f86" : "#45a598", "#22605f", "#1b4c50"));
    const win = lit ? "#ffd58a" : "#2a2b62"; for (let z = 0; z < 3; z++) for (let y = -2; y < 2; y += 2) for (let x = -2; x < 2; x += 2) place((d) => { box(x, y, z + d, 2, 2, 1, "#fff1ea", "#f0c9c4", "#c98fa8"); if (y === 0 && z !== 1) quad([iso(x + .5, y + 2, z + d + .8), iso(x + 1.5, y + 2, z + d + .8), iso(x + 1.5, y + 2, z + d + .2), iso(x + .5, y + 2, z + d + .2)], win); if (x === 0 && z !== 1) quad([iso(x + 2, y + .5, z + d + .8), iso(x + 2, y + 1.5, z + d + .8), iso(x + 2, y + 1.5, z + d + .2), iso(x + 2, y + .5, z + d + .2)], win); });
    for (let i = 0; i < 3; i++) place((d) => { const e = 2.5 - i * .85; box(-e, -e, 3 + i * .5 + d, e * 2, e * 2, .5, "#ff4f7b", "#d3245a", "#9c1749"); });
    place((d) => box(1.05, -1.6, 3.6 + d, .6, .6, 1.1, "#5df2ff", "#2ba7bd", "#1b7691"));
    if (lit) for (let i = 0; i < 5; i++) { const k = (t * .35 + i / 5) % 1, [x, y] = iso(1.35, -1.3, 5 + k * 3); c.fillStyle = `rgba(255,240,230,${.5 * (1 - k) * lit})`; c.beginPath(); c.arc(x + Math.sin(k * 6) * 10, y, 6 + k * 16, 0, TAU); c.fill(); }
    if (lit) for (let i = 0; i < 14; i++) { const a = i * 2.4 + t * .5, [x, y] = iso(Math.cos(a) * 3.4, Math.sin(a) * 3.4, .6 + Math.sin(t * 2 + i) * .4); glow(c, x, y, 14, `rgba(255,225,120,${.9 * lit})`); }
  },
  // Posts and hearts burst out of a phone
  social(c, w, h, t) {
    c.fillStyle = "#2a0b52"; c.fillRect(0, 0, w, h); const cx = w * (w < 760 ? .5 : .67), cy = h * (w < 760 ? .33 : .46), S = Math.min(w * .9, h * .9) / 620;
    c.save(); c.translate(cx, cy); for (let i = 0; i < 28; i++) { c.rotate(TAU / 28); c.fillStyle = i % 2 ? "#36106a" : "#2a0b52"; c.beginPath(); c.moveTo(0, 0); c.lineTo(2400, -270 + Math.sin(t) * 20); c.lineTo(2400, 0); c.fill(); } c.restore(); glow(c, cx, cy, 420 * S, "rgba(255,46,99,.55)");
    const cols = [["#ff2e63", "#ffc46b"], ["#5df2ff", "#5b2ab8"], ["#ffc46b", "#ff2e63"], ["#c9b6ff", "#ff2e63"]];
    const fly = (front) => { for (let i = 0; i < 12; i++) { const k = (t * .16 + i / 12) % 1, a = i * 2.399 + 1, z = k * k; if ((i % 2 === 0) !== front) continue; const x = cx + Math.cos(a) * z * w * .56, y = cy + Math.sin(a) * z * h * .56 - k * 30, s = S * (.18 + k * 1.05); c.save(); c.globalAlpha = clamp(k * 6, 0, 1) * clamp((1 - k) * 5, 0, 1); c.translate(x, y); c.rotate(Math.sin(t + i) * .22); c.scale(s, s); c.fillStyle = "#fff"; c.beginPath(); c.roundRect(-62, -80, 124, 160, 12); c.fill(); const [p, q] = cols[i % 4]; c.fillStyle = p; c.fillRect(-52, -70, 104, 104); c.fillStyle = q; c.beginPath(); i % 3 ? c.arc(0, -10, 30, 0, TAU) : c.moveTo(-40, 34), i % 3 || (c.lineTo(0, -40), c.lineTo(40, 34)); c.fill(); c.fillStyle = "#ff2e63"; heartPath(c, -38, 56, 11 + Math.max(0, Math.sin(t * 6 + i)) * 3); c.fill(); c.fillStyle = "#d9cfe6"; c.fillRect(-18, 50, 60, 9); c.restore(); } };
    fly(false);
    c.save(); c.translate(cx, cy); c.rotate(Math.sin(t * .9) * .08); c.scale(S * (1 + Math.max(0, Math.sin(t * 6)) ** 8 * .03), S); c.fillStyle = "#0b0616"; c.beginPath(); c.roundRect(-112, -220, 224, 440, 34); c.fill(); c.strokeStyle = "#8d6bd6"; c.lineWidth = 5; c.stroke(); c.save(); c.beginPath(); c.roundRect(-98, -204, 196, 408, 22); c.clip(); c.fillStyle = "#fff4f7"; c.fillRect(-98, -204, 196, 408);
    for (let i = -1; i < 4; i++) { const y = i * 178 - 204 + 178 - (t * 90) % 178, [p, q] = cols[((i + Math.floor(t * 90 / 178)) % 4 + 4) % 4]; c.fillStyle = p; c.fillRect(-88, y + 8, 176, 124); c.fillStyle = q; c.beginPath(); c.arc(30, y + 80, 34, 0, TAU); c.fill(); c.fillStyle = "#ff2e63"; heartPath(c, -72, y + 150, 10); c.fill(); c.fillStyle = "#decfe4"; c.fillRect(-52, y + 145, 90, 9); } c.restore(); c.restore();
    fly(true);
    for (let i = 0; i < 16; i++) { const k = (t * .24 + i * .137) % 1; c.fillStyle = i % 3 ? "#ff2e63" : "#ffc46b"; c.globalAlpha = 1 - k; heartPath(c, cx + Math.sin(i * 7 + t) * 180 * S, cy + (200 - k * 620) * S, (7 + i % 4 * 4) * S); c.fill(); } c.globalAlpha = 1;
  }
};


/* ---------- LETTERS MADE OF DOTS ----------
   Dots fly into the first letter of a project and scatter from the mouse */
class DotLetter {
  constructor(letter, i) { this.colour = ["#ff2e63", "#1fb6c9", "#8a5cf0", "#ff9a3d"][i % 4]; const can = document.createElement("canvas"); can.width = can.height = 100; const c = can.getContext("2d", { willReadFrequently: true }); c.font = "900 104px 'Big Shoulders Display', Impact, sans-serif"; c.textAlign = "center"; c.fillText(letter, 50, 88); const px = c.getImageData(0, 0, 100, 100).data; this.dots = []; for (let y = 2; y < 100; y += 4) for (let x = 2; x < 100; x += 4) if (px[(y * 100 + x) * 4 + 3] > 120) this.dots.push({ hx: x / 100 - .5, hy: y / 100 - .5, x: Math.random() - .5, y: Math.random() - .5, vx: 0, vy: 0, s: Math.random() }); }
  draw(c, w, h, t, mouse) {
    c.clearRect(0, 0, w, h); const S = Math.min(w, h) * .92, mx = mouse ? (mouse.x - w / 2) / S : 9, my = mouse ? (mouse.y - h / 2) / S : 9, burst = (t % 6) < .06;
    this.dots.forEach((d) => { if (burst) { d.vx += (Math.random() - .5) * .16; d.vy += (Math.random() - .5) * .16; } const dx = d.x - mx, dy = d.y - my, far = dx * dx + dy * dy; if (far < .05) { d.vx += dx * .06; d.vy += dy * .06; } const wob = Math.sin(t * 2 + d.hy * 9 + d.hx * 5) * .018; d.vx = (d.vx + (d.hx + wob - d.x) * .035) * .87; d.vy = (d.vy + (d.hy - d.y) * .035) * .87; d.x += d.vx; d.y += d.vy; c.fillStyle = this.colour; c.beginPath(); c.arc(w / 2 + d.x * S, h / 2 + d.y * S, S * (.011 + d.s * .009), 0, TAU); c.fill(); });
  }
}


/* ---------- INSIDE A BLOOD VESSEL ----------
   Rings and cells get bigger as they get closer, so it feels like flying */
class Vessel {
  constructor() { this.go = 0; const r = random(77); this.cells = Array.from({ length: 58 }, (_, i) => ({ a: r() * TAU, d: .16 + r() * .56, z: r(), spin: r() * 6, white: i % 19 === 0 })); }
  draw(c, w, h, t, step, beatsPerMinute) {
    const phase = (this.beat = (this.beat || 0) + step * beatsPerMinute / 60) % 1, push = Math.exp(-phase * 6); this.go += step * (.05 + push * .5) * (.6 + beatsPerMinute / 130);
    const cx = w / 2 + Math.sin(this.go * 1.7) * w * .1, cy = h / 2 + Math.cos(this.go * 1.3) * h * .1, R = Math.hypot(w, h) * .62; c.fillStyle = "#1d0210"; c.fillRect(0, 0, w, h);
    const N = 15; for (let i = 0; i < N; i++) { const z = 1 - ((i + (this.go * 3) % 1) / N), near = 1 - z, s = R * (.05 + near ** 2.6 * 1.3) * (1 + push * .05), bx = lerp(cx, w / 2, near), by = lerp(cy, h / 2, near); c.beginPath(); for (let a = 0; a <= 96; a++) { const q = a / 96 * TAU, wob = 1 + .045 * Math.sin(q * 5 + i * 1.7 + this.go) + .03 * Math.sin(q * 9 - i); const x = bx + Math.cos(q) * s * wob, y = by + Math.sin(q) * s * wob * .92; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); const lum = near * 30 + 7 + push * 5; c.lineWidth = s * .3; c.strokeStyle = `hsl(341 78% ${lum}%)`; c.stroke(); c.lineWidth = Math.max(1, s * .022); c.strokeStyle = `hsl(346 90% ${lum + 18}%)`; c.stroke(); }
    glow(c, cx, cy, R * .34, "rgba(255,150,150,.5)");
    this.cells.map((q) => ({ q, near: (q.z + this.go * .62) % 1 })).sort((a, b) => a.near - b.near).forEach(({ q, near }) => { const k = near ** 2.2, s = R * (.012 + k * .2), dist = R * (.04 + k * 1.25) * q.d, a = q.a + this.go * .3, x = lerp(cx, w / 2, near) + Math.cos(a) * dist, y = lerp(cy, h / 2, near) + Math.sin(a) * dist * .92, turn = q.spin + this.go * 3; if (near > .9) return; c.save(); c.globalAlpha = clamp(near * 7, 0, 1) * clamp((.9 - near) * 12, 0, 1); c.translate(x, y); c.rotate(turn * .5);
      if (q.white) { c.fillStyle = "#efe4ff"; c.beginPath(); for (let i = 0; i <= 26; i++) { const e = i / 26 * TAU, rr = s * (.95 + .13 * Math.sin(e * 7 + t * 2)); i ? c.lineTo(Math.cos(e) * rr, Math.sin(e) * rr) : c.moveTo(rr, 0); } c.fill(); c.fillStyle = "#a48ad8"; c.beginPath(); c.arc(-s * .2, -s * .1, s * .34, 0, TAU); c.arc(s * .24, s * .12, s * .3, 0, TAU); c.fill(); }
      else { const flat = .42 + .5 * Math.abs(Math.sin(turn)); c.scale(1, flat); c.fillStyle = "#7c0b2b"; c.beginPath(); c.arc(0, s * .16, s, 0, TAU); c.fill(); c.fillStyle = "#e0274f"; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); c.fillStyle = "#a81238"; c.beginPath(); c.arc(0, s * .04, s * .5, 0, TAU); c.fill(); c.strokeStyle = "#ff8ca4"; c.lineWidth = s * .09; c.beginPath(); c.arc(0, 0, s * .82, 3.5, 5.2); c.stroke(); } c.restore(); });
    return push;
  }
}
