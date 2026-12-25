/* =========================================================
   character.js = NAY NAY HERSELF, drawn with code
   Nothing here is a picture. Every frame, the computer redraws her,
   which is how her braids, eyes and body can really move.
   Change HER to change how she looks.
   ========================================================= */
const HER = {
  skin: "#9b5a3f", shade: "#5f302d", light: "#c07a55",
  hair: "#170b1f", plait: "#4a2656", tips: "#ff2e63", tipPlait: "#ff9ab4",
  eye: "#5df2ff", eyeDark: "#0d5a78",
  jacket: "#f4eef6", jacketShade: "#b9a8cf", trim: "#ff2e63",
  trousers: "#2b2350", trousersShade: "#1a1436",
  ink: "#0b0616", gold: "#ffc46b", glow: "#5df2ff"
};
const TAU = Math.PI * 2;
const lerp = (a, b, k) => a + (b - a) * k;          // a point part-way from a to b
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- BRAIDS ----------
   Each braid is a chain of dots joined by sticks. Wind and gravity
   push the dots, then the sticks pull them back together. */
class Braid {
  constructor(count, stick) { this.stick = stick; this.dots = Array.from({ length: count }, () => ({ x: 0, y: 0, ox: 0, oy: 0 })); this.fresh = true; }
  move(x, y, windX, windY) {
    const d = this.dots;
    if (this.fresh || Math.hypot(d[0].x - x, d[0].y - y) > 260) {
      d.forEach((p, i) => { p.x = p.ox = x + Math.sign(windX) * i * this.stick * .6; p.y = p.oy = y + i * this.stick * .7; }); this.fresh = false;
    }
    d[0].x = x; d[0].y = y;
    for (let i = 1; i < d.length; i++) {
      const p = d[i], vx = (p.x - p.ox) * .93, vy = (p.y - p.oy) * .93;
      p.ox = p.x; p.oy = p.y;
      p.x += vx + windX; p.y += vy + windY;
    }
    for (let k = 0; k < 4; k++) for (let i = 1; i < d.length; i++) {
      const a = d[i - 1], b = d[i], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, off = (len - this.stick) / len;
      if (i === 1) { b.x -= dx * off; b.y -= dy * off; }
      else { a.x += dx * off * .5; a.y += dy * off * .5; b.x -= dx * off * .5; b.y -= dy * off * .5; }
    }
  }
  path(c, from, to) {
    const d = this.dots; c.beginPath(); c.moveTo(d[from].x, d[from].y);
    for (let i = from + 1; i < to; i++) c.quadraticCurveTo(d[i].x, d[i].y, (d[i].x + d[i + 1].x) / 2, (d[i].y + d[i + 1].y) / 2);
    c.lineTo(d[to].x, d[to].y);
  }
  draw(c, width, cuff) {
    const end = this.dots.length - 1, cut = Math.floor(end * .58);
    const part = (a, b, base, plait, w) => {
      c.setLineDash([]); c.strokeStyle = HER.ink; c.lineWidth = w + width * .28; this.path(c, a, b); c.stroke();
      c.strokeStyle = base; c.lineWidth = w; c.stroke();
      c.strokeStyle = plait; c.lineWidth = w * .5; c.lineCap = "butt"; c.setLineDash([width * .22, width * .5]); c.stroke(); c.setLineDash([]); c.lineCap = "round";
    };
    c.lineCap = c.lineJoin = "round";
    part(cut, end, HER.tips, HER.tipPlait, width * .8);
    part(0, cut, HER.hair, HER.plait, width);
    if (cuff) { const p = this.dots[cut], q = this.dots[cut + 1]; c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(q.y - p.y, q.x - p.x)); c.fillStyle = HER.gold; c.fillRect(-width * .5, -width * .62, width, width * 1.24); c.restore(); }
  }
}

// A flat ribbon for the scarf
function drawRibbon(c, chain, w0, w1, colour, shade) {
  const d = chain.dots, L = [], R = [];
  d.forEach((p, i) => { const q = d[Math.min(i + 1, d.length - 1)], o = d[Math.max(i - 1, 0)], a = Math.atan2(q.y - o.y, q.x - o.x) + Math.PI / 2, w = lerp(w0, w1, i / d.length) / 2; L.push([p.x + Math.cos(a) * w, p.y + Math.sin(a) * w]); R.unshift([p.x - Math.cos(a) * w, p.y - Math.sin(a) * w]); });
  c.beginPath(); [...L, ...R].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
  c.fillStyle = colour; c.strokeStyle = HER.ink; c.lineWidth = w0 * .16; c.lineJoin = "round"; c.stroke(); c.fill();
  c.beginPath(); d.forEach((p, i) => { const [x, y] = R[R.length - 1 - i]; const mx = lerp(p.x, x, .45), my = lerp(p.y, y, .45); i ? c.lineTo(mx, my) : c.moveTo(mx, my); }); c.strokeStyle = shade; c.lineWidth = w0 * .22; c.stroke();
}

const shape = (c, d, fill, line, width) => { const p = new Path2D(d); if (line) { c.strokeStyle = line; c.lineWidth = width; c.lineJoin = c.lineCap = "round"; c.stroke(p); } if (fill) { c.fillStyle = fill; c.fill(p); } };


/* ---------- NAY NAY ON HER BOARD ---------- */
class Rider {
  constructor() {
    this.braids = Array.from({ length: 10 }, (_, i) => new Braid(11, 15 + (i % 3) * 2));
    this.scarf = [new Braid(12, 15), new Braid(10, 14)];
    this.blink = 0;
  }
  draw(c, x, y, size, angle, crouch, t, wind) {
    const s = size, cos = Math.cos(angle), sin = Math.sin(angle), mid = -95;
    const put = (px, py) => [x + s * (cos * px - sin * (py - mid)), y + s * (mid + sin * px + cos * (py - mid))];
    const sway = Math.sin(t * 2.1) * 4, dip = crouch * 30;
    const hip = [-10, -88 + dip], neck = [14 + crouch * 14, -156 + dip * 1.35 + sway * .3], head = [neck[0] + 9, neck[1] - 33];
    const gust = Math.sin(t * 3.3) * .5;

    // hair and scarf that hang behind her
    c.save();
    this.scarf.forEach((r, i) => { const [ax, ay] = put(neck[0] - 8, neck[1] + 2 + i * 5); r.stick = (15 - i) * s; r.move(ax, ay, (-wind * .9 - gust * .4) * s, (.12 + Math.sin(t * 5 + i * 1.4) * .5) * s); drawRibbon(c, r, 19 * s, 30 * s, HER.tips, "#b0144a"); });
    this.braids.forEach((b, i) => { const a = 2.5 + i * .19, [ax, ay] = put(head[0] + Math.cos(a) * 31 - 2, head[1] + Math.sin(a) * -1 * -30 - 8); b.stick = (14 + (i % 3) * 2.4) * s; b.move(ax, ay, (-wind * .62 - gust * .3) * s, (.3 + Math.sin(t * 4 + i) * .32) * s); b.draw(c, 8.4 * s, i % 2); });
    c.restore();

    c.save();
    c.translate(x, y + s * mid); c.rotate(angle); c.scale(s, s); c.translate(0, -mid);
    c.lineCap = c.lineJoin = "round";
    const limb = (pts, w, colour, shade) => {
      const go = (k) => { c.beginPath(); c.moveTo(...pts[0]); c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); c.lineWidth = k; c.stroke(); };
      c.strokeStyle = HER.ink; go(w + 6); c.strokeStyle = colour; go(w);
      if (shade) { c.save(); c.translate(-w * .16, w * .16); c.strokeStyle = shade; go(w * .5); c.restore(); }
    };

    // the board, with its glow
    c.globalCompositeOperation = "lighter";
    for (let i = 3; i > 0; i--) { c.globalAlpha = .13; c.strokeStyle = HER.glow; c.lineWidth = 9 * i; c.beginPath(); c.moveTo(-64, 7); c.lineTo(66, 7); c.stroke(); }
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    shape(c, "M-92-10C-80-1-62 0-50 0H56C74 0 90-6 100-18 98 2 82 12 58 12H-54C-76 12-90 4-92-10Z", "#1b1238", HER.ink, 5);
    shape(c, "M-84-1C-72 7-60 7-52 7H56C72 7 84 3 93-6 88 6 76 12 58 12H-54C-70 12-80 7-84-1Z", HER.glow);

    // legs, back one first
    limb([[hip[0] - 6, hip[1]], [-46 - crouch * 10, -58 + dip * .5], [-38, -16]], 27, HER.trousersShade);
    limb([[hip[0] + 10, hip[1]], [50 + crouch * 14, -66 + dip * .5], [40, -16]], 29, HER.trousers, HER.trousersShade);
    c.strokeStyle = HER.trim; c.lineWidth = 3; c.beginPath(); c.moveTo(hip[0] + 18, hip[1] + 6); c.quadraticCurveTo(57 + crouch * 14, -66 + dip * .5, 50, -22); c.stroke();
    for (const fx of [-38, 40]) { shape(c, `M${fx - 17}-20h26c4 8 12 9 21 12 5 2 5 8 0 8h-47Z`, HER.jacket, HER.ink, 5); shape(c, `M${fx - 17}-4h49v4h-49Z`, HER.trim); }

    // back arm, for balance
    const flap = Math.sin(t * 2.7) * 9;
    limb([[neck[0] - 12, neck[1] + 16], [neck[0] - 48, neck[1] + 34], [neck[0] - 78, neck[1] + 10 + flap]], 20, HER.jacketShade);
    c.fillStyle = HER.shade; c.strokeStyle = HER.ink; c.lineWidth = 4; c.beginPath(); c.arc(neck[0] - 86, neck[1] + 7 + flap, 8, 0, TAU); c.stroke(); c.fill();

    // body and cropped jacket
    c.strokeStyle = HER.ink; c.lineWidth = 40; c.beginPath(); c.moveTo(...hip); c.lineTo(neck[0] - 4, neck[1] + 30); c.stroke();
    c.strokeStyle = "#141026"; c.lineWidth = 34; c.stroke();
    const jx = neck[0], jy = neck[1], hx = lerp(hip[0], jx, .34), hy = lerp(hip[1], jy, .34);
    shape(c, `M${jx - 24} ${jy + 8}C${jx - 40} ${jy + 28} ${hx - 34} ${hy - 12} ${hx - 28} ${hy + 5}L${hx + 28} ${hy + 1}C${hx + 36} ${hy - 20} ${jx + 34} ${jy + 24} ${jx + 21} ${jy + 7}Z`, HER.jacket, HER.ink, 6);
    shape(c, `M${jx - 24} ${jy + 8}C${jx - 40} ${jy + 28} ${hx - 34} ${hy - 12} ${hx - 28} ${hy + 5}L${hx - 6} ${hy + 3}C${hx - 10} ${hy - 22} ${jx - 14} ${jy + 26} ${jx - 8} ${jy + 9}Z`, HER.jacketShade);
    c.strokeStyle = HER.trim; c.lineWidth = 5; c.beginPath(); c.moveTo(hx - 27, hy + 1); c.lineTo(hx + 27, hy - 3); c.stroke();
    c.strokeStyle = HER.ink; c.lineWidth = 2.5; c.beginPath(); c.moveTo(jx + 6, jy + 12); c.lineTo(hx + 10, hy); c.stroke();

    // front arm
    limb([[neck[0] + 8, neck[1] + 18], [neck[0] + 40, neck[1] + 44], [neck[0] + 70, neck[1] + 16 - flap]], 21, HER.jacket, HER.jacketShade);
    shape(c, `M${neck[0] + 68} ${neck[1] + 8 - flap}l16-8 6 2-5 5 8 2-3 5-14 5-7-3Z`, HER.skin, HER.ink, 4);

    // neck and scarf knot
    c.strokeStyle = HER.ink; c.lineWidth = 20; c.beginPath(); c.moveTo(neck[0], neck[1] + 8); c.lineTo(neck[0] + 4, neck[1] - 12); c.stroke(); c.strokeStyle = HER.shade; c.lineWidth = 15; c.stroke();
    shape(c, `M${jx - 20} ${jy - 2}C${jx - 8} ${jy + 10} ${jx + 10} ${jy + 9} ${jx + 21} ${jy - 5}L${jx + 24} ${jy + 9}C${jx + 10} ${jy + 22} ${jx - 12} ${jy + 22} ${jx - 24} ${jy + 10}Z`, HER.tips, HER.ink, 5);

    // head
    c.translate(head[0], head[1]); c.rotate(-angle * .15 + Math.sin(t * 1.7) * .04 - crouch * .12);
    shape(c, "M30-10C28-42-6-52-28-36-46-22-44 10-28 22-18 24-12 14-10 4Z", HER.hair, HER.ink, 6);
    shape(c, "M-10-22C6-33 28-26 29-8 30 0 28 4 32 10L28 14C29 20 26 27 20 31 11 35-1 29-8 18-15 7-16-10-10-22Z", HER.skin, HER.ink, 5);
    shape(c, "M-10-22C-16-10-15 7-8 18-1 29 11 35 20 31 8 27 0 14-1-2-1-12-6-18-10-22Z", HER.shade);
    const blink = (t % 3.7) < .12 ? .12 : 1;
    for (const [ex, w] of [[13, 1], [26, .62]]) {
      c.save(); c.translate(ex, 1); c.scale(w, blink);
      shape(c, "M-7 3C-6-8 6-9 8-1 7 9-4 10-7 3Z", "#fff"); c.beginPath(); c.ellipse(2, 0, 4.4, 6.4, 0, 0, TAU); c.fillStyle = HER.eyeDark; c.fill(); c.beginPath(); c.ellipse(2, 2.4, 3.2, 3.4, 0, 0, TAU); c.fillStyle = HER.eye; c.fill(); c.beginPath(); c.arc(.6, -2.6, 1.8, 0, TAU); c.fillStyle = "#fff"; c.fill();
      c.restore(); c.save(); c.translate(ex, 1); c.scale(w, 1); shape(c, "M-9 0C-6-11 7-12 10-2 5-7-3-7-9 0Z", HER.ink); shape(c, "M-7-15C-2-19 6-19 10-15", null, HER.ink, 2.6); c.restore();
    }
    shape(c, "M14 20C19 24 24 22 26 18", null, "#4a1420", 2.8);
    shape(c, "M31-10C20-24 2-22-9-6-14-20-6-38 10-40 24-38 32-26 31-10Z", HER.hair, HER.ink, 4);
    for (const d of ["M10-39C24-34 30-24 31-11", "M4-39C16-32 22-26 23-17", "M-4-37C4-32 10-26 12-19", "M-14-33C-8-28-6-22-7-10"]) shape(c, d, null, HER.plait, 1.8);
    c.strokeStyle = HER.ink; c.lineWidth = 10; c.beginPath(); c.arc(-3, -6, 35, -2.75, -1.1); c.stroke(); c.strokeStyle = HER.jacket; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.ellipse(-12, 4, 10, 13, 0, 0, TAU); c.fillStyle = HER.jacket; c.strokeStyle = HER.ink; c.lineWidth = 5; c.stroke(); c.fill(); c.beginPath(); c.ellipse(-12, 4, 5, 7.5, 0, 0, TAU); c.fillStyle = HER.glow; c.fill();
    c.restore();
  }
}


/* ---------- NAY NAY UP CLOSE ----------
   Her face is made of layers. When she looks at your mouse, the front
   layers slide further than the back ones, so a flat drawing feels 3D. */
class Portrait {
  constructor() {
    this.back = Array.from({ length: 16 }, () => new Braid(15, 30));
    this.front = Array.from({ length: 6 }, () => new Braid(13, 30));
    this.look = { x: 0, y: 0 }; this.smile = 0; this.nextBlink = 2; 
  }
  draw(c, x, y, s, t, target, happy) {
    const L = this.look; L.x = lerp(L.x, target.x, .07); L.y = lerp(L.y, target.y, .07); this.smile = lerp(this.smile, happy ? 1 : 0, .1);
    const breathe = Math.sin(t * 1.5) * 3, tilt = L.x * .05 + Math.sin(t * .8) * .012, S = (a, b) => [x + s * a, y + s * b];
    const wind = Math.sin(t * .9) * .35 + .5 + Math.sin(t * 2.3) * .2;
    c.lineCap = c.lineJoin = "round";

    // braids behind
    this.back.forEach((b, i) => { const k = i / 15, a = Math.PI * (1.08 - k * 1.16); const [ax, ay] = S(Math.cos(a) * 112 - L.x * 6, -26 - Math.sin(a) * 60 + (i % 2) * 14 + breathe * .5); b.stick = (29 + (i * 7 % 5) * 2) * s; b.move(ax, ay, (wind * 1.1 + Math.sin(t * 2 + i) * .12) * s, 1.15 * s); b.draw(c, 22 * s, i % 3 === 0); });

    c.save(); c.translate(x, y); c.scale(s, s);
    // shoulders, jacket, stethoscope
    c.save(); c.translate(L.x * 2, breathe);
    shape(c, "M-40 110V196C-60 224-66 240-70 260H70C66 240 60 224 40 196V110Z", HER.skin, HER.ink, 7);
    shape(c, "M-40 118C-24 156 30 170 40 118V200C60 230 64 250 66 262L0 250C-14 214-34 186-40 160Z", HER.shade);
    shape(c, "M-52 206C-150 226-214 250-236 440H236C214 250 150 226 52 206L0 330Z", HER.jacket, HER.ink, 8);
    shape(c, "M52 206C150 226 214 250 236 440H40L0 330Z", HER.jacketShade);
    shape(c, "M-52 206C-74 236-70 300-34 440H34C70 300 74 236 52 206 34 250 10 262 0 262-10 262-34 250-52 206Z", "#181130", HER.ink, 6);
    shape(c, "M-56 200C-92 246-86 312-52 440", null, HER.trim, 12); shape(c, "M56 200C92 246 86 312 52 440", null, "#b0144a", 12);
    shape(c, "M-60 214C-66 300-40 336-6 352M60 214C66 290 44 330 22 346", null, HER.ink, 15); shape(c, "M-60 214C-66 300-40 336-6 352M60 214C66 290 44 330 22 346", null, HER.glow, 8);
    c.beginPath(); c.arc(8, 364, 21, 0, TAU); c.fillStyle = "#e9e2f2"; c.strokeStyle = HER.ink; c.lineWidth = 6; c.stroke(); c.fill(); c.beginPath(); c.arc(8, 364, 10 + Math.max(0, Math.sin(t * 7.5)) * 3, 0, TAU); c.fillStyle = HER.trim; c.fill();
    c.restore();

    c.rotate(tilt); c.translate(L.x * 5, breathe * .6 + L.y * 3);
    // hair cap, ears, face
    shape(c, "M0-172C-92-172-132-104-124-10-120 40-104 60-92 66L92 66C104 60 120 40 124-10 132-104 92-172 0-172Z", HER.hair, HER.ink, 8);
    for (const e of [-1, 1]) { c.save(); c.translate(-L.x * 5, 0); c.scale(e, 1); shape(c, "M88 8C106-2 114 18 104 40 98 52 90 50 86 44Z", e < 0 ? HER.skin : HER.shade, HER.ink, 6); c.strokeStyle = HER.ink; c.lineWidth = 9; c.beginPath(); c.arc(101, 76, 19, 0, TAU); c.stroke(); c.strokeStyle = HER.gold; c.lineWidth = 5; c.stroke(); c.restore(); }
    const face = "M-92-20C-94 40-80 84-46 118-26 138-12 146 0 146 12 146 26 138 46 118 80 84 94 40 92-20 92-86 60-124 0-124-60-124-92-86-92-20Z";
    shape(c, face, HER.skin, HER.ink, 7);
    c.save(); c.clip(new Path2D(face));
    const sx = L.x * 9; shape(c, `M${16 + sx}-130C${30 + sx}-60 ${14 + sx}-20 ${12 + sx} 34L${22 + sx} 66 ${6 + sx} 74C${16 + sx} 92 ${8 + sx} 112 ${12 + sx} 160H110V-130Z`, HER.shade);
    shape(c, "M-100-130H100V-34C60-76 30-84 0-84-34-84-70-70-100-20Z", "rgba(40,12,30,.5)");
    shape(c, "M-84 30C-80 74-62 100-40 118", null, HER.trim, 5);
    c.restore();

    // everything on the face moves the most
    c.translate(L.x * 11, L.y * 8);
    if (t > this.nextBlink + .16) this.nextBlink = t + 1.6 + Math.random() * 3.4;
    const shut = t > this.nextBlink ? Math.sin((t - this.nextBlink) / .16 * Math.PI) : 0, open = clamp(1 - shut - this.smile * .28, .04, 1);
    for (const e of [-1, 1]) {
      c.save(); c.translate(e * 43, 14); c.scale(e, 1);
      const white = new Path2D("M-26 7C-18-20 14-25 30-7 24 15-10 20-26 7Z");
      c.save(); c.translate(0, 8); c.scale(1, open); c.translate(0, -8);
      c.fillStyle = e < 0 ? "#fff" : "#cfc3da"; c.fill(white); c.clip(white);
      const ix = e * (L.x * 8) + 2, iy = L.y * 5 - 2, g = c.createLinearGradient(0, iy - 18, 0, iy + 18); g.addColorStop(0, "#06263c"); g.addColorStop(.45, HER.eyeDark); g.addColorStop(1, HER.eye);
      c.beginPath(); c.ellipse(ix, iy, 15.5, 19, 0, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = "#06182c"; c.stroke();
      c.beginPath(); c.ellipse(ix, iy - 1, 6.5, 9, 0, 0, TAU); c.fillStyle = "#04101f"; c.fill();
      c.beginPath(); c.ellipse(ix - e * 5, iy - 8, 5, 6, 0, 0, TAU); c.arc(ix + e * 6, iy + 9, 2.6, 0, TAU); c.fillStyle = "#fff"; c.fill();
      c.restore();
      c.save(); c.translate(0, (1 - open) * 17); c.scale(1, lerp(-.35, 1, open));
      shape(c, "M-30 5C-20-24 14-31 33-10L46-18 40-6 47-6 34 3C16-19-14-15-30 5Z", HER.ink); c.restore();
      shape(c, "M-16 17C-4 21 14 19 24 10", null, "#3a1522", 2.6);
      c.save(); c.translate(0, -this.smile * 5 - L.y * 2); shape(c, "M-20-22C-4-34 16-34 32-24", null, "#3a1522", 2.6); shape(c, "M-27-40C-8-56 18-55 40-42L38-37C18-46-6-45-26-33Z", HER.ink); c.restore();
      for (const k of [0, 9, 18]) shape(c, `M${2 + k} 38l5-9`, null, "rgba(255,60,110,.75)", 3);
      c.restore();
    }
    shape(c, "M-4 36L-6 62", null, HER.light, 5); shape(c, "M-9 71C-3 76 5 76 10 70", null, "#3a1522", 4);
    const m = this.smile;
    if (m > .15) { shape(c, `M-27 92C-12 98 14 98 28 91C26 ${100 + 22 * m} 12 ${106 + 22 * m} 0 ${106 + 22 * m}C-12 ${106 + 22 * m}-24 ${100 + 22 * m}-27 92Z`, "#4d0f26", HER.ink, 4); shape(c, "M-21 95C-8 99 10 99 22 94L19 101C8 104-8 104-18 101Z", "#fff"); }
    else { shape(c, "M-25 95C-14 90-6 87 0 90 7 87 15 89 27 93 14 99-12 100-25 95Z", "#7b2140"); shape(c, "M-19 98C-6 101 10 101 21 97 14 109 7 111 0 111-8 111-14 108-19 98Z", "#d2476c"); shape(c, "M-6 105C-2 106 3 106 7 105", null, "#ff9ab4", 2.6); }
    c.translate(-L.x * 11, -L.y * 8);

    // front hair: parted, sweeping round the face
    c.translate(L.x * 3, 0);
    shape(c, "M-8-132C-60-128-96-84-100-4-112-20-128-50-116-96-100-150-50-170-8-168Z", HER.hair, HER.ink, 6); shape(c, "M-8-132C44-128 94-88 100-4 114-22 128-50 116-96 100-150 50-172-8-168Z", HER.hair, HER.ink, 6);
    for (let i = 0; i < 5; i++) { const k = i * 13; shape(c, `M-10 ${-138 - k * .5}C${-54 - k * .5} ${-132 - k * .5} ${-94 - k * .35} ${-90 - k * .5} ${-101 - k * .4} ${-14 - k * .7}`, null, HER.plait, 3); shape(c, `M-6 ${-138 - k * .5}C${50 + k * .5} ${-134 - k * .5} ${94 + k * .35} ${-92 - k * .5} ${101 + k * .4} ${-14 - k * .7}`, null, HER.plait, 3); }
    shape(c, "M-113-88C-104-130-70-156-36-163", null, HER.trim, 5);
    c.restore();

    this.front.forEach((b, i) => { const e = i < 3 ? -1 : 1, k = i % 3, [ax, ay] = S(e * (101 + k * 7) + L.x * 9 - tilt * 10, -8 - k * 20 + breathe * .6 + L.y * 3 + e * tilt * 100); b.stick = (27 + k * 3) * s; b.move(ax, ay, (wind * .8 + Math.sin(t * 2.4 + i) * .16) * s, 1.3 * s); b.draw(c, 21 * s, true); });
  }
}
