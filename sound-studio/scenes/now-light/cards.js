// Now Light 🎞️, its cards: every picture on the film, drawn. The five painted scenes, the song's words, the picture
// cards' stories (ALIVE), their guests (MORE) and their neon lines (LINES). What puts them on the film is film.js.
// A new picture card is a name in PICTURES, its story in ALIVE, its guests in MORE and its lines in LINES.
(function(root, node){
'use strict';
const parts = node ? require('./settings.js') : root.NowLightParts;   // (settings.js, read before this one, begins the list)
const { rng, clamp01, sstep, NOWLIGHT, coverRect } = parts;

// ---- The frames' little scenes (2D canvas) -------------------------------------
// Each is painted in a 400 x 300 space. paint(g, ph, v, m): the scene at phase
// ph (0..1, and 1 is 0 again: every motion in it goes round a whole number of
// times), in its variation v (0..3: its colours, which way it faces), at the
// moment m (below). line(g, v): the same scene as an outline, in white,
// painted once: the scene as it is before the light comes (ph 0, w 0).
const TAU = Math.PI*2;
// The moment a card is painted at:
//   a        0..1  how alive it is (the light on it); what is only there while it is alive fades with this
//   w        0..1  how far through its story (storyAt)
//   pulse    0..1  the bass, as the light's glow has it (so with the glow's limit: under three turns a second)
//   bloom    0..1  a solo
//   strings  four strings' light, each plucked in turn by the bass; quiet 0..1: no bass lately, they play by themselves
//   voice, rings, drop   the voice, the beats' rings and the last big drop (createMoments); not there: none
//   beats, beatAge  how many beats the light has counted, and how long ago the last was (seconds)
// STILL: nothing is happening (a card as it is before the light comes).
const STILL = { a: 0, w: 0, pulse: 0, bloom: 0, strings: [0, 0, 0, 0], quiet: 1 };
function sky(g, top, bottom){
  const gr = g.createLinearGradient(0, 0, 0, 300);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 400, 300);
}
function flipFor(g, v){ if(v % 2){ g.translate(400, 0); g.scale(-1, 1); } }
// The small things that make a scene alive. All of them are soft and slow: a
// swell that comes once each time round, a mote that wanders a few pixels.
function swell(x){ x = 0.5 + 0.5*Math.sin(TAU*x); return x*x*x*x; }      // quiet most of the time, up once a turn (about two seconds of the eight)
function glint(g, x, y, r, a){                                           // a four-rayed sparkle
  if(a <= 0.01) return;
  g.strokeStyle = g.fillStyle = 'rgba(255,250,236,' + a.toFixed(3) + ')'; g.lineWidth = 1; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke();
  g.beginPath(); g.arc(x, y, Math.max(0.7, r*0.17), 0, TAU); g.fill();
}
function moteList(seed, count, x0, x1, y0, y1){
  const r = rng(seed), list = [];
  for(let i = 0; i < count; i++) list.push({ x: x0 + (x1 - x0)*r(), y: y0 + (y1 - y0)*r(), p: r(), q: r(), s: 1.3 + 2*r()*r(), k: 1 + Math.floor(r()*2) });
  return list;
}
function motes(g, list, ph, rgb, level){                                 // motes in the air: each wanders round a small loop and breathes
  for(const m of list){
    const a = level*(0.3 + 0.7*(0.5 + 0.5*Math.sin(TAU*(ph + m.p + m.q))));
    g.fillStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')';
    g.beginPath(); g.arc(m.x + 11*Math.sin(TAU*(ph + m.p)), m.y + 7*Math.cos(TAU*(ph + m.q)), m.s, 0, TAU); g.fill();
  }
}
function softLight(g, x, y, r, rgb, a){                                       // a soft round light
  if(a <= 0.004) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, 'rgba(' + rgb + ',' + Math.min(1, a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2);
}
// A place along a smooth line through the points P, u 0..1 from its first to its last.
function along(P, u){
  const n = P.length - 1, t = clamp01(u)*n, i = Math.min(n - 1, Math.floor(t)), f = t - i;
  const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  const at = k => 0.5*(2*b[k] + (c[k] - a[k])*f + (2*a[k] - 5*b[k] + 4*c[k] - d[k])*f*f + (3*b[k] - a[k] - 3*c[k] + d[k])*f*f*f);
  return [at(0), at(1)];
}
// Dust that travels a line, a grain after another: each fades in, goes its way and fades out.
function dust(g, P, count, ph, rgb, a, size, spread){
  if(a <= 0.01) return;
  size = size || 1; spread = spread === undefined ? 3 : spread;
  for(let j = 0; j < count; j++){
    const u = (ph + j/count + 0.37*(j % 3)) % 1, p = along(P, u);
    const al = a*Math.sin(Math.PI*u)*(0.45 + 0.55*(0.5 + 0.5*Math.sin(TAU*(ph + j*0.618))));
    g.fillStyle = 'rgba(' + rgb + ',' + al.toFixed(3) + ')';
    g.beginPath(); g.arc(p[0] + spread*Math.sin(TAU*(ph + j*0.29)), p[1] + spread*Math.cos(TAU*(ph + j*0.43)), size*(0.7 + 0.9*((j*0.37) % 1)), 0, TAU); g.fill();
  }
}
// Stars that sparkle one after another. pts: [[x, y], ...]
function twinkles(g, pts, ph, a, size){
  if(a <= 0.01) return;
  size = size || 1;
  for(let j = 0; j < pts.length; j++){ const s = swell(ph + j/pts.length); glint(g, pts[j][0], pts[j][1], size*(2.5 + 4.5*s), 0.9*s*a); }
}
// A shooting star: u 0..1 along its way from (x0, y0) to (x1, y1), its tail behind it.
function shoot(g, x0, y0, x1, y1, u, a, tail){
  if(!(u > 0 && u < 1) || a <= 0.01) return;
  const x = x0 + (x1 - x0)*u, y = y0 + (y1 - y0)*u, L = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0)/L*tail, ty = (y1 - y0)/L*tail, al = a*Math.sin(Math.PI*u);
  const tr = g.createLinearGradient(x - tx, y - ty, x, y);
  tr.addColorStop(0, 'rgba(255,255,255,0)'); tr.addColorStop(1, 'rgba(255,250,235,' + (0.95*al).toFixed(3) + ')');
  g.strokeStyle = tr; g.lineWidth = 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - tx, y - ty); g.lineTo(x, y); g.stroke();
  glint(g, x, y, 5, 0.9*al);
}

// -- stars
const STAR_SKIES = [['#060a26', '#1c2c66'], ['#0a0a2c', '#2c2670'], ['#05102c', '#153c66'], ['#0c0828', '#3a2866']];
function hillsPath(g, v){
  g.beginPath(); g.moveTo(0, 300); g.lineTo(0, 262);
  g.bezierCurveTo(60, 232 - v*4, 120, 250, 180, 258);
  g.bezierCurveTo(250, 268, 300, 236 + v*5, 400, 252);
  g.lineTo(400, 300); g.closePath();
}
function starList(v){
  const r = rng(101 + v*17), list = [];
  for(let i = 0; i < 46; i++) list.push({ x: r()*400, y: r()*236, s: 0.7 + r()*r()*2.2, k: 1 + Math.floor(r()*2), p: r(), gold: r() < 0.22 });
  return list;
}
const STARS_OF = [0, 1, 2, 3].map(starList);
const GLINTS_OF = STARS_OF.map(l => l.slice().sort((a, b) => b.s - a.s).slice(7, 12));   // the stars that sparkle, one after another
const CONSTELLATION = [[92, 70], [150, 54], [196, 92], [262, 80], [286, 132], [214, 150], [196, 92]];
function moonPath(g){ g.beginPath(); g.arc(296, 74, 27, 0, TAU); }
function paintStars(g, ph, v, m){
  m = m || STILL;
  sky(g, STAR_SKIES[v][0], STAR_SKIES[v][1]);
  if(v === 3){                                             // a pale band of the Milky Way
    g.save(); g.translate(200, 130); g.rotate(-0.5);
    const b = g.createLinearGradient(0, -70, 0, 70);
    b.addColorStop(0, 'rgba(150,140,255,0)'); b.addColorStop(0.5, 'rgba(170,160,255,' + (0.2 + 0.05*Math.sin(TAU*ph)).toFixed(3) + ')'); b.addColorStop(1, 'rgba(150,140,255,0)');
    g.fillStyle = b; g.fillRect(-300, -70, 600, 140); g.restore();
  }
  for(const s of STARS_OF[v]){
    const a = 0.4 + 0.6*(0.5 + 0.5*Math.sin(TAU*(s.k*ph + s.p)));
    g.fillStyle = s.gold ? 'rgba(255,226,170,' + a.toFixed(3) + ')' : 'rgba(214,226,255,' + a.toFixed(3) + ')';
    g.beginPath(); g.arc(s.x, s.y, s.s, 0, TAU); g.fill();
    if(s.s > 2){                                           // a bright one has four fine rays
      g.strokeStyle = g.fillStyle; g.lineWidth = 0.8;
      const L = s.s*3.4*a;
      g.beginPath(); g.moveTo(s.x - L, s.y); g.lineTo(s.x + L, s.y); g.moveTo(s.x, s.y - L); g.lineTo(s.x, s.y + L); g.stroke();
    }
  }
  GLINTS_OF[v].forEach((s, j) => { const a = swell(ph + j/5); glint(g, s.x, s.y, 5 + 7*a + 3*m.pulse, 0.85*a); });   // a sparkle on one star, then on another (larger with the bass)
  if(v === 1){                                             // a crescent Moon, its halo breathing, and swelling with the bass
    softLight(g, 296, 74, 76 + 14*m.pulse, '244,236,208', 0.16 + 0.06*Math.sin(TAU*ph) + 0.12*m.pulse);
    g.fillStyle = '#f4ecd0'; moonPath(g); g.fill();
    g.fillStyle = STAR_SKIES[1][0]; g.beginPath(); g.arc(285, 67, 24, 0, TAU); g.fill();
  }
  if(v === 2){                                             // a constellation, its lines breathing
    g.strokeStyle = 'rgba(190,206,255,' + (0.3 + 0.2*Math.sin(TAU*ph)).toFixed(3) + ')'; g.lineWidth = 1.2;
    g.beginPath(); CONSTELLATION.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.fillStyle = '#eef2ff';
    for(const p of CONSTELLATION){ g.beginPath(); g.arc(p[0], p[1], 2.6, 0, TAU); g.fill(); }
  }
  shoot(g, 24, 44, 376, 150, ((ph % 1) - 0.18)/0.64, 0.85*m.a, 84);   // a comet crosses, slowly, once each time round
  // its story: one shooting star, half way through; in a solo a second one follows it
  shoot(g, 70 + v*14, 36, 260 + v*14, 120, (m.w - 0.4)/0.12, 1, 62 + 20*m.bloom);
  shoot(g, 196 - v*10, 22, 330 - v*10, 96, (m.w - 0.6)/0.1, m.bloom, 50);
  for(let j = 0; j < 2; j++){                              // a low mist over the hills, swaying
    const mx = 110 + j*190 + 55*Math.sin(TAU*(ph + j*0.4)) + 3*(m.tilt || 0), my = 238 - j*10;
    g.save(); g.translate(0, my); g.scale(1, 0.28); g.translate(0, -my);
    softLight(g, mx, my, 124, '170,186,255', 0.14);
    g.restore();
  }
  g.save(); g.translate(5*(m.tilt || 0), 0); g.fillStyle = '#05061a'; hillsPath(g, v); g.fill(); g.restore();
}
function starGlyph(g, x, y, r){
  g.beginPath();
  for(let i = 0; i < 8; i++){ const a = i*Math.PI/4 - Math.PI/2, rr = i % 2 ? r*0.36 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*rr, y + Math.sin(a)*rr); }
  g.closePath(); g.stroke();
}
function lineStars(g, v){
  const big = STARS_OF[v].slice().sort((a, b) => b.s - a.s).slice(0, 7);
  for(const s of big) starGlyph(g, s.x, s.y, 5 + s.s*2.4);
  if(v === 1){ moonPath(g); g.stroke(); }
  if(v === 2){ g.beginPath(); CONSTELLATION.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  g.beginPath(); g.moveTo(96, 62); g.lineTo(176, 98); g.stroke(); starGlyph(g, 180, 100, 9);   // the comet
  hillsPath(g, v); g.stroke();
}

// -- a bee, from flower to flower
const BEE_SKIES = [['#27627e', '#4f9a76'], ['#3a5a8a', '#7a8fb8'], ['#1f6a6e', '#6aa884'], ['#4a5486', '#9a86b4']];
const PETALS = ['#d77ad0', '#f0a04e', '#e86f9a', '#8f8cf0'];
// Its story: it waits on the tall flower, flies over to the small one, sits
// there and turns, and flies home again (lower), where it turns back.
const BEE_ON = [[110, 166], [318, 213]];                   // where it sits: over the tall flower, over the small one
function beeLeg(back, t){                                  // a place on one of its two flights, t 0..1
  const A = BEE_ON[back ? 1 : 0], B = BEE_ON[back ? 0 : 1], arc = back ? 34 : 62, fly = Math.sin(Math.PI*t);
  return { x: A[0] + (B[0] - A[0])*t, y: A[1] + (B[1] - A[1])*t - arc*fly, fly: fly,
           lean: 0.7*Math.min(1, fly*3)*Math.atan2((B[1] - A[1]) - arc*Math.PI*Math.cos(Math.PI*t), Math.abs(B[0] - A[0])) };
}
function beeAt(w){
  const back = w >= 0.52, b = beeLeg(back, back ? sstep(0.6, 0.93, w) : sstep(0.1, 0.44, w));
  b.face = 1 - 2*sstep(0.46, 0.58, w) + 2*sstep(0.93, 0.995, w);   // which way it looks: 1 right, -1 left; it turns round on each flower
  return b;
}
function flower(g, x, base, top, r, petal, line, sway){   // sway: how far its head leans just now (its foot stays)
  sway = sway || 0;
  const hx = x + sway;
  g.lineWidth = line ? g.lineWidth : Math.max(1.8, r*0.16); g.lineCap = 'round';
  if(!line) g.strokeStyle = '#1f4f3a';
  g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + 10 + sway*0.3, (base + top)/2, hx, top + r*0.4); g.stroke();
  for(let i = 0; i < 6; i++){
    const a = i*TAU/6 + 0.3 + sway*0.012;
    g.beginPath(); g.ellipse(hx + Math.cos(a)*r, top + Math.sin(a)*r, r*0.62, r*0.4, a, 0, TAU);
    if(line) g.stroke(); else { g.fillStyle = petal; g.fill(); }
  }
  g.beginPath(); g.arc(hx, top, r*0.5, 0, TAU);
  if(line) g.stroke(); else { g.fillStyle = '#f6cf5a'; g.fill(); }
}
function beeShape(g, b, wingA, line){
  g.save(); g.translate(b.x, b.y); g.scale(Math.abs(b.face) < 0.12 ? (b.face < 0 ? -0.12 : 0.12) : b.face, 1); g.rotate(b.lean);
  // wings: a soft blur that breathes (they are not flapped)
  for(const s of [-1, 1]){
    g.beginPath(); g.ellipse(-3 + s*4, -15, 13, 7.5, s*0.5 - 0.2, 0, TAU);
    if(line) g.stroke(); else { g.fillStyle = 'rgba(236,246,255,' + wingA.toFixed(3) + ')'; g.fill(); }
  }
  g.beginPath(); g.ellipse(0, 0, 18, 12.5, 0, 0, TAU);
  if(line) g.stroke();
  else {
    g.fillStyle = '#f2b632'; g.fill();
    g.save(); g.clip(); g.fillStyle = '#2a1c10'; g.fillRect(-9, -14, 6, 28); g.fillRect(3, -14, 6, 28); g.restore();
  }
  g.beginPath(); g.arc(17, -1.5, 7.5, 0, TAU);
  if(line) g.stroke(); else { g.fillStyle = '#2a1c10'; g.fill(); }
  g.beginPath(); g.moveTo(-18, 0); g.lineTo(-25, 1.5);
  if(!line){ g.strokeStyle = '#2a1c10'; g.lineWidth = 2; }
  g.stroke();
  g.restore();
}
function paintBee(g, ph, v, m){
  m = m || STILL;
  const w = m.w, b = beeAt(w);
  sky(g, BEE_SKIES[v][0], BEE_SKIES[v][1]);
  g.save(); flipFor(g, v);
  const near = 5*(m.tilt || 0);
  g.fillStyle = 'rgba(20,60,44,0.55)';                     // the meadow's edge
  g.beginPath(); g.moveTo(0, 300); g.lineTo(0, 268); g.quadraticCurveTo(200, 244, 400, 272); g.lineTo(400, 300); g.closePath(); g.fill();
  softLight(g, 66, 44, 176 + 20*m.pulse, '255,244,206', 0.17 + 0.05*Math.sin(TAU*ph) + 0.08*m.pulse);   // the day's light, breathing (and with the bass)
  // the flowers sway; the small one leans under the bee while it sits there, and the tall one nods as it comes home
  g.translate(near, 0);
  flower(g, 104, 300, 196, 21, PETALS[v], false, 6*Math.sin(TAU*ph) + 4*sstep(0.9, 0.95, w)*(1 - sstep(0.95, 1, w)));
  flower(g, 322, 300, 236, 13, PETALS[(v + 2) % 4], false, 4*Math.sin(TAU*ph + 2) - 4*Math.sin(2) - 5*sstep(0.42, 0.46, w)*(1 - sstep(0.58, 0.64, w)));
  for(let j = 0; j < 7; j++){                              // pollen rising from them, a grain at a time
    const u = (ph + j/7) % 1, far = j % 3 === 2, fx = far ? 322 : 104, top = far ? 236 : 196;
    g.fillStyle = 'rgba(255,232,150,' + (0.6*Math.sin(Math.PI*u)).toFixed(3) + ')';
    g.beginPath(); g.arc(fx - 22 + (j*17) % 44 + 8*Math.sin(TAU*(u + j*0.31)), top - 6 - 64*u, 1.3 + 0.9*((j*0.37) % 1), 0, TAU); g.fill();
  }
  // where it has just been: a dotted line, fading (only while it flies)
  if(b.fly > 0.02) for(let k = 1; k <= 9; k++){
    const p = beeAt(w - k*0.011);
    g.fillStyle = 'rgba(255,244,214,' + (0.5*(1 - k/10)*Math.min(1, b.fly*2)*Math.min(1, p.fly*4)).toFixed(3) + ')';
    g.beginPath(); g.arc(p.x, p.y + 4, 1.6, 0, TAU); g.fill();
  }
  b.y += 2.2*Math.sin(TAU*3*ph);                           // it is never quite still in the air
  beeShape(g, b, 0.5 + 0.2*Math.sin(TAU*4*ph));
  g.restore();
}
function lineBee(g, v){
  g.save(); flipFor(g, v);
  flower(g, 104, 300, 196, 21, '', true);
  flower(g, 322, 300, 236, 13, '', true);
  const b = beeAt(0);
  b.x += 34; b.y -= 46;                                    // just above its flower, so the two lines do not tangle
  beeShape(g, b, 0, true);
  g.restore();
}

// -- the ocean
const OCEAN_SKIES = [['#0a1238', '#2a4a86'], ['#3a2a66', '#e08a5a'], ['#16305e', '#7ab0c8'], ['#0c1c44', '#3a6a9a']];
const OCEAN_DISC = ['#f2ecd4', '#ffc878', '#fff0c8', '#dfe8ff'];
const OCEAN_WATER = [['#254f86', '#1b3d70', '#132c58', '#0c1e42'], ['#7a4a78', '#5a3a70', '#3c2a5e', '#241a46'],
                     ['#3a7a9a', '#2a6088', '#1c4670', '#122e54'], ['#2a5a94', '#1e467e', '#143262', '#0c2046']];
const OCEAN_STARS = moteList(77, 11, 8, 392, 8, 118), OCEAN_GLINTS = moteList(91, 9, 24, 376, 176, 288);
const WAVES = [{ y: 156, amp: 5, len: 130, n: 1 }, { y: 186, amp: 7, len: 170, n: -1 }, { y: 220, amp: 9, len: 210, n: 2 }, { y: 258, amp: 11, len: 260, n: -1 }];
function wavePath(g, w, ph, close){
  g.beginPath();
  for(let x = 0; x <= 400; x += 10){
    const y = w.y + w.amp*Math.sin(TAU*(x/w.len + w.n*ph)) + w.amp*0.35*Math.sin(TAU*(x/(w.len*0.37) - w.n*2*ph));
    if(x) g.lineTo(x, y); else g.moveTo(x, y);
  }
  if(close){ g.lineTo(400, 300); g.lineTo(0, 300); g.closePath(); }
}
function paintOcean(g, ph, v, m){
  m = m || STILL;
  sky(g, OCEAN_SKIES[v][0], OCEAN_SKIES[v][1]);
  g.save(); flipFor(g, v);
  const dx = 272, dy = v === 1 ? 128 : 92;
  if(v === 0 || v === 3) for(const s of OCEAN_STARS){      // by night: a few stars, twinkling
    g.fillStyle = 'rgba(224,234,255,' + (0.3 + 0.55*(0.5 + 0.5*Math.sin(TAU*(s.k*ph + s.p)))).toFixed(3) + ')';
    g.beginPath(); g.arc(s.x, s.y, s.s*0.55, 0, TAU); g.fill();
  }
  const hb = 0.5 + 0.5*Math.sin(TAU*ph) + 0.9*m.pulse;     // the disc's halo breathes, and swells with the bass
  softLight(g, dx, dy, 90 + 12*hb, '255,236,200', 0.32 + 0.1*hb);
  g.fillStyle = OCEAN_DISC[v]; g.beginPath(); g.arc(dx, dy, 24, 0, TAU); g.fill();
  WAVES.forEach((w, i) => {
    g.fillStyle = OCEAN_WATER[v][i]; wavePath(g, w, ph, true); g.fill();
    g.strokeStyle = 'rgba(220,236,255,0.28)'; g.lineWidth = 1.4; wavePath(g, w, ph, false); g.stroke();
    if(i === 0) for(let j = 0; j < 9; j++){                // the light's path on the water: it shimmers, wider and brighter with the bass
      const wd = (10 + j*4.5)*(0.55 + 0.45*Math.sin(TAU*(2*ph + j*0.17)))*(1 + 0.4*m.pulse);
      g.fillStyle = 'rgba(255,238,200,' + Math.min(1, 0.5 - j*0.04 + 0.3*m.pulse).toFixed(3) + ')';
      g.fillRect(dx - wd, 166 + j*14, wd*2, 2.4);
    }
  });
  for(const s of OCEAN_GLINTS){ const a = swell(s.k*ph + s.p); glint(g, s.x, s.y, (2.5 + 4.5*a)*(1 + 0.6*m.bloom), Math.min(1, 0.75*a*(1 + m.bloom))); }   // sparkles on the water, here and there (more in a solo)
  g.restore();
}
function lineOcean(g, v){
  g.save(); flipFor(g, v);
  g.beginPath(); g.arc(272, v === 1 ? 128 : 92, 24, 0, TAU); g.stroke();
  for(const w of WAVES){ wavePath(g, w, 0, false); g.stroke(); }
  g.restore();
}

// -- a butterfly
const FLY_SKIES = [['#3a2a6a', '#8a6ab0'], ['#1e3a6e', '#5a8ac0'], ['#2a4a5e', '#6ab09a'], ['#4a2a5e', '#c07a9a']];
const WING = [['#c66ae0', '#7a3ac0'], ['#5aa0f0', '#2a58c8'], ['#4ac8b0', '#1f8a8a'], ['#f09a5a', '#c85a7a']];
function wingPath(g){
  g.beginPath();
  g.moveTo(0, -5); g.bezierCurveTo(30, -56, 82, -50, 72, -9); g.bezierCurveTo(68, 10, 26, 10, 0, 3); g.closePath();
  g.moveTo(0, 3); g.bezierCurveTo(34, 9, 58, 34, 41, 53); g.bezierCurveTo(27, 63, 6, 36, 0, 13); g.closePath();
}
function flyAt(ph){ return { x: 200 + 78*Math.sin(TAU*ph), y: 138 + 30*Math.sin(TAU*(2*ph + 0.2)), tilt: 0.22*Math.sin(TAU*(ph + 0.25)) }; }
const FLY_REST = flyAt(0.06);                              // where it is before the light comes, and where it comes back to
function butterfly(g, p, open, v, line){
  g.save(); g.translate(p.x, p.y); g.rotate(p.tilt);
  for(const s of [-1, 1]){
    g.save(); g.scale(s*open, 1); wingPath(g);
    if(line) g.stroke();
    else {
      const wg = g.createLinearGradient(0, -50, 70, 50);
      wg.addColorStop(0, WING[v][0]); wg.addColorStop(1, WING[v][1]);
      g.fillStyle = wg; g.fill();
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.beginPath(); g.arc(50, -27, 6, 0, TAU); g.arc(33, 34, 4, 0, TAU); g.fill();
    }
    g.restore();
  }
  g.beginPath(); g.ellipse(0, 4, 3.4, 21, 0, 0, TAU);
  if(line) g.stroke(); else { g.fillStyle = '#1c1230'; g.fill(); g.strokeStyle = '#1c1230'; g.lineWidth = 1.6; }
  g.beginPath(); g.moveTo(-1, -15); g.quadraticCurveTo(-10, -32, -15, -36); g.moveTo(1, -15); g.quadraticCurveTo(10, -32, 15, -36); g.stroke();
  g.restore();
}
const FLY_MOTES = moteList(55, 8, 30, 370, 40, 226);
function grass(g, line, ph){
  for(const [x, h, lean0] of [[40, 70, 14], [58, 52, -8], [352, 78, -16], [334, 46, 10], [372, 56, 6]]){
    const lean = lean0 + (line ? 0 : 5*(Math.sin(TAU*(ph + x*0.013)) - Math.sin(TAU*x*0.013)));   // the blades sway, not together
    g.beginPath(); g.moveTo(x, 300); g.quadraticCurveTo(x + lean*0.3, 300 - h*0.6, x + lean, 300 - h);
    if(!line){ g.strokeStyle = 'rgba(16,30,48,0.7)'; g.lineWidth = 4; g.lineCap = 'round'; }
    g.stroke();
  }
}
function paintButterfly(g, ph, v, m){
  m = m || STILL;
  const w = m.w;
  sky(g, FLY_SKIES[v][0], FLY_SKIES[v][1]);
  softLight(g, 110, 80, 150 + 10*Math.sin(TAU*ph) + 18*m.pulse, '255,236,210', 0.3 + 0.08*Math.sin(TAU*ph) + 0.1*m.pulse);   // the sun's light, breathing (and with the bass)
  motes(g, FLY_MOTES, ph, '255,244,220', 0.4);             // seeds on the air
  grass(g, false, ph);
  flower(g, 92, 300, 264, 8, PETALS[(v + 1) % 4], false, 3.5*(Math.sin(TAU*(ph + 0.15)) - Math.sin(TAU*0.15)));   // two small flowers, swaying
  flower(g, 300, 300, 272, 6.5, PETALS[(v + 3) % 4], false, 3*(Math.sin(TAU*(ph + 0.6)) - Math.sin(TAU*0.6)));
  g.save(); flipFor(g, v);
  // its story: it folds its wings, slowly, opens them wide, and then they beat (five slow beats each time
  // round) and carry it off round its figure; toward the end it comes back and rests, wings open
  const fold = sstep(0, 0.07, w)*(1 - sstep(0.07, 0.16, w)), beat = sstep(0.16, 0.26, w)*(1 - sstep(0.88, 1, w));
  const away = sstep(0.16, 0.32, w)*(1 - sstep(0.8, 0.98, w)), p = flyAt(ph), R = FLY_REST;
  butterfly(g, { x: R.x + (p.x - R.x)*away, y: R.y + (p.y - R.y)*away, tilt: R.tilt + (p.tilt - R.tilt)*away },
            (0.95 - 0.73*fold)*(1 - beat) + beat*(0.3 + 0.7*(0.5 + 0.5*Math.cos(TAU*5*ph))), v);
  g.restore();
}
function lineButterfly(g, v){
  grass(g, true, 0);
  flower(g, 92, 300, 264, 8, '', true);
  flower(g, 300, 300, 272, 6.5, '', true);
  g.save(); flipFor(g, v);
  butterfly(g, FLY_REST, 0.95, v, true);
  g.restore();
}

// -- a guitar's silhouette
const DUSK = [['#3a2a6e', '#e88a5a', '#f6c878'], ['#22306e', '#b06aa0', '#f0a880'], ['#4a2a66', '#e0708a', '#f8c090'], ['#1e3466', '#6a8ac8', '#e8c8a0']];
function guitarBody(g){
  g.beginPath(); g.moveTo(0, 74);
  g.bezierCurveTo(60, 74, 66, 10, 34, -4); g.bezierCurveTo(52, -22, 44, -66, 0, -66);
  g.bezierCurveTo(-44, -66, -52, -22, -34, -4); g.bezierCurveTo(-66, 10, -60, 74, 0, 74); g.closePath();
}
function guitarNeck(g){
  g.beginPath(); g.moveTo(-7, -62); g.lineTo(-7, -170); g.lineTo(-12, -176); g.lineTo(-10, -204); g.lineTo(10, -204); g.lineTo(12, -176); g.lineTo(7, -170); g.lineTo(7, -62); g.closePath();
}
const STRINGS = [-4.5, -1.5, 1.5, 4.5];
const DUSK_MOTES = moteList(33, 7, 150, 384, 28, 150);
function guitarPlace(g, v){ g.translate(214, 186); g.rotate(-0.34 + 0.05*v); g.scale(0.78, 0.78); }
function note(g, x, y, s, line){
  g.beginPath(); g.ellipse(x, y, 5*s, 3.6*s, -0.4, 0, TAU);
  if(line) g.stroke(); else g.fill();
  g.beginPath(); g.moveTo(x + 4.4*s, y - 1); g.lineTo(x + 4.4*s, y - 20*s); g.quadraticCurveTo(x + 12*s, y - 17*s, x + 11*s, y - 9*s); g.stroke();
}
function paintGuitar(g, ph, v, m){
  m = m || STILL;
  const gr = g.createLinearGradient(0, 0, 0, 300);
  gr.addColorStop(0, DUSK[v][0]); gr.addColorStop(0.62, DUSK[v][1]); gr.addColorStop(1, DUSK[v][2]);
  g.fillStyle = gr; g.fillRect(0, 0, 400, 300);
  g.save(); flipFor(g, v);
  const lx = 96, ly = 208;                                 // the low sun behind it
  softLight(g, lx, ly, 124 + 10*Math.sin(TAU*ph) + 16*m.pulse, '255,238,196', Math.min(1, 0.56 + 0.1*Math.sin(TAU*ph) + 0.14*m.pulse));   // ...its halo breathing, and swelling with the bass
  motes(g, DUSK_MOTES, ph, '255,226,170', 0.5);            // fireflies in the dusk
  g.fillStyle = 'rgba(255,244,214,0.95)'; g.beginPath(); g.arc(lx, ly, 26, 0, TAU); g.fill();
  g.fillStyle = '#140c20';                                 // the ground
  g.beginPath(); g.moveTo(0, 300); g.lineTo(0, 262); g.quadraticCurveTo(200, 246, 400, 266); g.lineTo(400, 300); g.closePath(); g.fill();
  g.save(); guitarPlace(g, v);
  g.fillStyle = '#140c20'; guitarBody(g); g.fill(); guitarNeck(g); g.fill();
  for(const s of [-1, 1]) for(let k = 0; k < 2; k++){ g.beginPath(); g.arc(s*13, -183 - k*13, 3, 0, TAU); g.fill(); }   // the pegs
  // each turn of the bass upward plays the next string; with no bass they are played in turn anyway, softly
  const pluck = STRINGS.map((x, i) => clamp01(m.strings[i] + (0.2 + 0.6*m.quiet)*Math.pow(0.5 + 0.5*Math.cos(TAU*(ph - i/4)), 6)));
  g.fillStyle = 'rgba(255,214,160,' + (0.2 + 0.22*Math.max(m.pulse, m.quiet*Math.max.apply(null, pluck))).toFixed(3) + ')'; g.beginPath(); g.arc(0, -8, 14, 0, TAU); g.fill();   // the sound hole, warmer with the bass (or, with none, as a string sounds)
  STRINGS.forEach((x, i) => {                              // the strings: the one that sounds takes the light, and swings (a soft blur of where it goes, not a wobble)
    const p = pluck[i], a = 0.22 + 0.5*p, w = 0.5 + 2.6*p;
    g.fillStyle = 'rgba(255,232,190,' + (0.22*p).toFixed(3) + ')';
    g.beginPath(); g.moveTo(x, 36); g.quadraticCurveTo(x*0.9 + w, -67, x*0.8, -170); g.quadraticCurveTo(x*0.9 - w, -67, x, 36); g.fill();
    g.strokeStyle = 'rgba(255,232,190,' + a.toFixed(3) + ')'; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(x, 36); g.lineTo(x*0.8, -170); g.stroke();
  });
  g.restore();
  for(let k = 0; k < 3; k++){                              // three notes rising, one after another
    const u = (ph + k/3) % 1, a = Math.sin(Math.PI*u);
    g.fillStyle = g.strokeStyle = 'rgba(255,240,214,' + (0.8*a).toFixed(3) + ')'; g.lineWidth = 1.8;
    note(g, 276 + k*26 + 10*Math.sin(TAU*(u + k/3)), 170 - 120*u, 1.15 + 0.4*m.bloom);   // (larger in a solo)
  }
  g.restore();
}
function lineGuitar(g, v){
  g.save(); flipFor(g, v);
  g.beginPath(); g.arc(96, 208, 26, 0, TAU); g.stroke();
  g.save(); guitarPlace(g, v);
  g.lineWidth /= 0.78;
  guitarBody(g); g.stroke(); guitarNeck(g); g.stroke();
  g.beginPath(); g.arc(0, -8, 14, 0, TAU); g.stroke();
  g.restore();
  note(g, 290, 110, 1.15, true); note(g, 322, 70, 1.15, true);
  g.restore();
}

// -- a photo of your own (and any card with no story of its own)
// Before the light comes it is the picture as it is. Under the light it draws
// slowly nearer (through its moment, and it stays there), a soft light comes
// up in its middle, more with the bass, and another crosses it once each time
// round. (Its sepia, like every frame's, is in the shader.)
function paintPhoto(g, img, ph, m){
  m = m || STILL;
  const N = NOWLIGHT, iw = img.naturalWidth || img.videoWidth || img.width, ih = img.naturalHeight || img.videoHeight || img.height;
  if(!iw || !ih){ g.fillStyle = '#0a0c18'; g.fillRect(0, 0, 400, 300); return; }
  const c = coverRect(iw, ih), near = sstep(0, 1, m.w);
  const z = 1 + N.PHOTO_ZOOM*(0.85*near + 0.15*m.a*(0.5 - 0.5*Math.cos(TAU*ph))), w = 400*z, h = 300*z, mx = (w - 400)/2, my = (h - 300)/2;
  g.drawImage(img, c.x, c.y, c.w, c.h, -mx + mx*0.6*Math.sin(TAU*ph), -my + my*0.6*Math.sin(TAU*ph + 1.1), w, h);
  if(m.a <= 0.004) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  softLight(g, 200, 150, 190 + 30*m.pulse, '255,226,180', m.a*N.PHOTO_GLOW*(0.5 + 0.5*m.pulse + 0.3*m.bloom));
  if(N.PHOTO_SWEEP > 0){
    const x = -150 + 700*((ph + 0.2) % 1), gr = g.createLinearGradient(x - 90, 0, x + 90, 60);
    gr.addColorStop(0, 'rgba(255,240,214,0)'); gr.addColorStop(0.5, 'rgba(255,240,214,' + (N.PHOTO_SWEEP*m.a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,240,214,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 400, 300);
  }
  g.restore();
}
// A picture of any shape made ready to be a frame: 4:3, PHOTO_W wide. One that
// lies on its side is cut to it; an upright one is kept whole, between soft
// wings of itself.
function fitPhoto(src, doc, width){
  doc = doc || root.document;
  const W = width || NOWLIGHT.PHOTO_W, H = Math.round(W*0.75);
  const sw = src.naturalWidth || src.videoWidth || src.width, sh = src.naturalHeight || src.videoHeight || src.height;
  if(!sw || !sh) throw new Error('Now Light: not a picture');
  const c = doc.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), r = coverRect(sw, sh);
  // On black first, so a picture with see-through parts (a cut-out PNG) is made solid: a frame's picture is read
  // as colour only, and Safari gets the colour of a nearly see-through pixel badly wrong (the glow's green specks).
  // It is also how the kept copy (a JPEG) comes back after a reload, so the photo looks the same both times.
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if(sw >= sh){ g.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, W, H); return c; }
  const tiny = doc.createElement('canvas'); tiny.width = 16; tiny.height = 12;
  tiny.getContext('2d').drawImage(src, r.x, r.y, r.w, r.h, 0, 0, 16, 12);
  const mid = doc.createElement('canvas'); mid.width = 96; mid.height = 72;
  const mg = mid.getContext('2d'); mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = 'high'; mg.drawImage(tiny, 0, 0, 96, 72);
  g.drawImage(mid, 0, 0, W, H);
  g.fillStyle = 'rgba(4,5,14,0.5)'; g.fillRect(0, 0, W, H);
  const w = H*sw/sh;
  g.drawImage(src, (W - w)/2, 0, w, H);
  return c;
}

// ---- The song's words, written on the film ----------------------------------------
// As each line is sung it is written onto the frame under the light, word by
// word, low on the card in a soft serif; a frame keeps its last WORDS.KEEP
// lines. They are painted into the frame's own picture, so the frame's look
// does the rest: full colour under the light, sepia once it has passed, and
// all of them up again in the ending.
//
// A line as the page hands it over (o.words): { id, text, k }: id new for each
// line of each song (a line is written once), k how many of its words are sung
// by now. null: nothing sung just now. false: the switch is off (none shown).
//
// How a line lies on the card: one row, as large as fits (SIZE down to MIN);
// longer than that, broken in two (and a third row, if it must, ends in …).
// measure(text, px): its width. Returns { px, rows: [[{ w, x }]] }, x where
// each word begins, the rows centred on the card's middle.
function wordsLayout(text, measure){
  const W = NOWLIGHT.WORDS, ws = String(text).split(/\s+/).filter(Boolean);
  if(!ws.length) return { px: W.SIZE, rows: [] };
  const lay = (row, px) => { const sp = measure(' ', px), widths = row.map(w => measure(w, px)), all = widths.reduce((a, b) => a + b, 0) + sp*(row.length - 1);
    let x = 200 - all/2; return row.map((w, j) => { const o = { w: w, x: x }; x += widths[j] + sp; return o; }); };
  for(let px = W.SIZE; px >= W.MIN; px--) if(measure(ws.join(' '), px) <= W.WIDE) return { px: px, rows: [lay(ws, px)] };
  const px = W.MIN, rows = [[]];                           // too long for one row: broken where the words run out of room
  for(const w of ws){ const row = rows[rows.length - 1]; if(row.length && measure(row.concat(w).join(' '), px) > W.WIDE) rows.push([w]); else row.push(w); }
  if(rows.length > 3){ const rest = rows.splice(2); rows[2] = rest[0].slice(0, -1).concat([rest[0][rest[0].length - 1] + '…']); }
  return { px: px, rows: rows.map(r => lay(r, px)) };
}
// How much of a word shows at time t: it was written at `at` (undefined: not yet).
function wordIn(at, t){ return at === undefined ? 0 : clamp01((t - at)/NOWLIGHT.WORDS.IN_S); }
// The lines of one frame, painted over its picture (g: its 400 x 300 space). lines: oldest first, each
// { lay, at: [when each word was written], out: when it began to fade away (or -1) }. blur: the canvas's
// pixels to a card unit (shadows do not follow the canvas's scale).
function paintWords(g, lines, t, reduce, blur){
  const W = NOWLIGHT.WORDS, font = px => W.FONT.replace('{px}', px);
  let rows = 0; for(const l of lines) rows += l.lay.rows.length;
  if(!rows) return;
  let y = 300 - 16, h = 0;
  for(const l of lines) h += l.lay.rows.length*l.lay.px*W.ROW;
  const top = y - h - 18, band = g.createLinearGradient(0, top, 0, 300);   // a soft dark under them, on the picture (the card stays solid)
  band.addColorStop(0, 'rgba(0,0,0,0)'); band.addColorStop(0.45, 'rgba(0,0,0,' + (W.BAND*0.7).toFixed(3) + ')'); band.addColorStop(1, 'rgba(0,0,0,' + W.BAND + ')');
  const shown = lines.reduce((m, l) => Math.max(m, wordIn(l.at[0], t)*(l.out < 0 ? 1 : 1 - clamp01((t - l.out)/W.OUT_S))), 0);   // (it comes with the first word, and goes with the last line)
  if(shown <= 0) return;
  g.save(); g.globalAlpha = shown; g.fillStyle = band; g.fillRect(0, top, 400, 300 - top); g.restore();
  g.save();
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = 5*blur; g.shadowOffsetY = 1*blur;
  for(let i = lines.length - 1; i >= 0; i--){             // the newest at the foot, the older ones above it
    const l = lines[i], lay = l.lay, gone = l.out < 0 ? 1 : 1 - clamp01((t - l.out)/W.OUT_S), level = (i === lines.length - 1 ? 1 : W.OLD)*gone;
    g.font = font(lay.px);
    let k = 0;
    const counted = lay.rows.map(r => { const from = k; k += r.length; return from; });
    for(let r = lay.rows.length - 1; r >= 0; r--){
      lay.rows[r].forEach((wd, j) => {
        const a = wordIn(l.at[counted[r] + j], t);
        if(a <= 0) return;
        const ease = a*a*(3 - 2*a);
        g.fillStyle = 'rgba(' + W.INK.join(',') + ',' + (level*ease).toFixed(3) + ')';
        g.fillText(wd.w, wd.x, y - (reduce ? 0 : W.RISE*(1 - ease)));
      });
      y -= lay.px*W.ROW;
    }
  }
  g.restore();
}
// Whether a frame's words are still moving (a word coming in, a line fading away): then it is painted again.
function wordsMoving(lines, t){
  const W = NOWLIGHT.WORDS;
  for(const l of lines){
    if(l.out >= 0 && t - l.out < W.OUT_S) return true;
    for(const at of l.at) if(t - at < W.IN_S) return true;
  }
  return false;
}

// ---- The picture cards, alive ---------------------------------------------------
// What moves in each picture card while the light is on it: ALIVE[name].
//   paint(g, ph, m, c)  draws over the picture (already drawn), in its own
//                       400 x 300 space, at the moment m (see STILL). With
//                       m = STILL and ph = 0 it adds nothing and moves
//                       nothing: the card is its picture, as its outline has it.
//   cut                 a card whose thing moves bodily names it here, and the
//                       card is cut in two when its picture arrives (cutOut):
//                       c.fg, the thing (thing() draws it, wherever the story
//                       has it), and c.bg, the picture without it (already
//                       drawn in the picture's place).
//                         box   [x0, y0, x1, y1] round the thing
//                         draw(g) fills what is cut out (how solid: opacity)
//                         dark  [lo, hi]: of that, only what is darker than this (a silhouette)
//                         light [lo, hi]: of that, only what is brighter than this (its lights)
//                         solid(g) more to cut out, whatever its light (after dark or light)
//                         grow  the hole is this much wider than the thing
//   glow                a card whose own lights brighten by themselves (the arch's
//                       runes) names them here, and they are lifted out of the
//                       picture when it arrives (glowOut): c.glow
//                         box   [x0, y0, x1, y1] round them
//                         draw(g) fills where they may be; of that, only what is warm or teal, and brighter than what is round it
//   zoom, rise          the whole picture draws this much nearer, and this far up, through its story
// ← to give a new card a story: an entry here under its name. Without one it
//   draws nearer and a soft light comes up in it (paintPhoto).
function lighter(g){ g.globalCompositeOperation = 'lighter'; }
function plain(g){ g.globalCompositeOperation = 'source-over'; }
function poly(g, pts){ g.moveTo(pts[0][0], pts[0][1]); for(let k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]); g.closePath(); }
// The thing cut out of a card, moved by (dx, dy) and turned about (px, py).
function thing(g, c, dx, dy, turn, px, py, alpha){
  if(!c.fg) return;
  const b = c.box;
  g.save();
  if(alpha !== undefined) g.globalAlpha = alpha;
  dx += c.near || 0;                                       // depth: the thing is nearer than what is behind it
  g.translate(px + dx, py + dy); if(Math.abs(turn) > 1e-9) g.rotate(turn); g.translate(-px, -py);
  g.drawImage(c.fg, b[0], b[1], b[2] - b[0], b[3] - b[1]);
  g.restore();
}
// Notes that rise along a line, one after another.
function notesAlong(g, P, count, ph, a, s){
  for(let k = 0; k < count; k++){
    const u = (ph + k/count) % 1, al = a*Math.sin(Math.PI*u);
    if(al <= 0.01) continue;
    const p = along(P, u);
    g.fillStyle = g.strokeStyle = 'rgba(255,232,170,' + (0.95*al).toFixed(3) + ')'; g.lineWidth = 1.4*s;
    note(g, p[0] + 5*Math.sin(TAU*(2*u + k/count)), p[1], s);
  }
}
// Rings that spread on water from (x, y), one after another.
function ripples(g, x, y, turns, ph, a, count, r0, r1, flat){
  g.lineWidth = 1;
  for(let k = 0; k < count; k++){
    const u = (turns*ph + k/count) % 1, al = a*(1 - u)*Math.min(1, u*5), r = r0 + (r1 - r0)*u;
    if(al <= 0.01) continue;
    g.strokeStyle = 'rgba(214,226,255,' + (0.5*al).toFixed(3) + ')';
    g.beginPath(); g.ellipse(x, y, r, r*flat, 0, 0, TAU); g.stroke();
  }
}
// A light's path on water, under (x): short bright lines that widen and narrow.
function waterLight(g, x, y, count, step, wide, ph, a, pulse){
  for(let j = 0; j < count; j++){
    const wd = (wide + j*wide*0.34)*(0.5 + 0.5*Math.sin(TAU*(2*ph + j*0.21)))*(1 + 0.4*pulse);
    g.fillStyle = 'rgba(255,240,206,' + Math.max(0, a*(0.32 - j*0.028)).toFixed(3) + ')'; g.fillRect(x - wd, y + j*step, wd*2, 1.5);
  }
}
const MOON = '255,240,200', GOLD = '255,226,160';
// a string's light: what the bass plucked, or (with no bass) its own soft turn
function stringLight(m, ph, i){ return clamp01(m.strings[i] + (0.2 + 0.6*m.quiet)*Math.pow(0.5 + 0.5*Math.cos(TAU*(ph - i/4)), 6)); }

const PIANO_DUST = [[250, 136], [264, 122], [282, 110], [300, 96], [314, 76]], PIANO_NOTES = [[256, 118], [246, 96], [254, 72], [244, 50], [252, 30]];
const CANDLE_SPARKS = [[201, 92], [204, 80], [215, 72], [234, 62], [258, 50], [286, 40]];
const DANCE_MOTES = moteList(303, 9, 110, 290, 150, 226);
const RAIN_LIGHTS = [[311, 56, 24, '255,226,170'], [33, 107, 15, '130,220,226'], [288, 92, 13, '130,220,226'], [188, 92, 11, '255,214,150'], [176, 192, 15, '255,214,150'], [138, 205, 14, '250,190,230'],
                     [151, 234, 14, '130,220,226'], [76, 220, 12, '255,214,150'], [356, 212, 14, '130,220,226'], [306, 180, 11, '255,214,150'], [346, 247, 14, '250,190,230'], [78, 160, 12, '250,190,230']];
const RAIN_DROPS = (function(){
  const r = rng(404), list = [];
  for(let j = 0; j < 10; j++){ const low = j % 4 > 1; list.push({ x: (j % 2 ? 214 : 20) + r()*168, y0: (low ? 150 : 16) + r()*26, y1: (low ? 270 : 130) - r()*10, p: r(), k: j % 3 ? 1 : 2 }); }
  return list;
})();
const RECORD_TRAIL = [[190, 172], [180, 152], [168, 128], [154, 102], [141, 78]];
const LAKE_BOAT = [[200, 173.5], [224, 219.5], [248, 219.5], [233, 241.5], [167, 241.5], [152, 219.5], [176, 219.5]];
const CLOUD_WAKE = [[92, 205, 20, '226,200,226', 0.2], [116, 196, 22, '236,210,230', 0.22], [140, 206, 19, '226,200,226', 0.2], [104, 182, 15, '150,130,170', 0.16], [130, 186, 16, '236,210,230', 0.14], [80, 190, 14, '150,130,170', 0.14]];
const MILKY = [[112, 200], [150, 168], [182, 140], [212, 118], [246, 92], [276, 70], [304, 50], [330, 28]];
const FLIES = (function(){                                 // the fireflies: where each begins in the jar, and where it goes
  const r = rng(1010), list = [];
  for(let j = 0; j < 10; j++) list.push({ sx: 176 + 50*r(), sy: 158 + 70*r(), mx: 190 + 22*r(), ex: 36 + 328*r(), ey: 28 + 112*r(), d: 0.04 + 0.05*j, p: r(), q: r(), k: 1 + (j % 2) });
  return list;
})();
const VIOLIN_NOTES = [[125.5, 100], [280, 97], [111, 140], [301, 149.5]], VIOLIN_RISE = [[214, 168], [232, 146], [226, 120], [242, 96], [236, 70]];
const PEAK_TRAIL = [[301, 36], [272, 51], [238, 68], [196, 90]];
const TAPE_SWIRL = [[212, 212], [250, 222], [285, 205], [302, 172], [288, 146], [256, 122], [238, 96], [246, 72], [272, 58], [300, 60]];
// the hourglass: its outline, and the two places beside its neck where the sky shows between glass and post
const HOURGLASS = [[131, 88], [134, 80.5], [144.5, 72.5], [163.5, 64], [186.5, 58], [210, 56.5], [227.5, 58], [234, 62.5], [235.2, 69], [232.5, 74.5], [232, 79], [234.5, 90], [238.5, 109], [242.5, 128], [247, 139], [248, 147],
                   [250, 162], [253.5, 181], [257.5, 200], [260.5, 208.5], [266.5, 212.5], [268, 216], [266.5, 224], [258.5, 232], [243, 240], [220, 246.5], [196.5, 249.5], [177, 248.5], [167, 243.5], [165, 237],
                   [167.5, 231], [168.5, 223.5], [164.5, 208.5], [159.5, 189], [155.8, 174], [152.8, 162], [149, 147], [145.3, 128], [141.8, 109], [139, 97.5], [138.5, 93], [132.5, 91.5]];
const HOURGLASS_GAPS = [[[153.8, 118], [157.1, 130], [159.8, 140], [164.2, 150], [166.8, 160], [168.3, 170], [169.6, 180], [171.3, 190], [172.4, 196], [173.8, 190], [176.5, 180], [182.2, 170], [190.5, 160], [193.2, 155], [191.5, 150], [179, 140], [166, 130], [157.6, 121]],
                        [[226.3, 114], [223.8, 120], [217.3, 130], [210.1, 140], [205.8, 150], [205.5, 155], [211.6, 160], [228.8, 170], [238.5, 178.5], [240.5, 172], [237.2, 160], [234.8, 150], [233.8, 140], [231.7, 130], [230, 120], [227.6, 112]]];
const HOURGLASS_WAVE = [[[56, 197], [98, 192], [134, 186], [160, 173], [186, 158]], [[214, 146], [234, 129], [262, 118], [298, 119], [336, 107], [352, 92]]];
const CLOUD_BOAT = [[73, 157], [129, 167.5], [152.5, 131], [176.5, 161], [225.5, 145], [199.5, 208], [178, 214.5], [154, 216.5], [127, 218.5], [110, 218.5]];
const BOAT_SWIRL = [[196, 150], [222, 128], [256, 132], [288, 127], [320, 117], [346, 94]];
const BALLOONS = [[71, 236, 30, '255,226,150'], [36.5, 193, 19, '236,180,236'], [126, 190, 19, '255,196,200'], [145, 242, 20, '150,230,226'], [196, 172, 14, '150,230,226'], [138.5, 133, 11.5, '150,226,230'], [242.3, 139.2, 12, '255,226,150'],
                  [175, 87, 7.5, '255,226,150'], [234.6, 86.2, 9.5, '150,226,230'], [348, 43.8, 10, '255,190,200'], [355.8, 75.8, 7, '200,170,240'], [325, 90.4, 8, '255,226,150'], [214.6, 120.8, 7.5, '240,180,220'], [278.8, 132.3, 7, '200,170,240'], [213, 220, 10, '255,226,150']];
const BOKEH = moteList(1616, 8, 30, 370, 60, 280);
const SKY13 = [[140, 50.5], [353, 39], [240.5, 33.5], [79.5, 35], [45, 53.5], [111, 80.5]];   // the stars the last four cards share
// the six cards after them (17-22)
const TRAIN_STEAM = [[242, 142], [230, 132], [212, 126], [190, 122], [164, 118], [138, 114]];
const TRAIN_WINDOWS = [[131, 151], [146, 151], [160, 151], [172, 151], [188, 151], [203, 151]];
const LAMP_MOTHS = moteList(1818, 6, 92, 124, 92, 126), MEADOW = moteList(1819, 7, 20, 230, 205, 262);
const SCOPE_STARS = [[192, 47], [224, 58], [248, 80], [288, 88], [279, 108], [247, 100], [248, 80]];
const PLANE = [[184, 127], [232, 116], [204, 145], [196, 141]];
const PLANE_TRAIL = [[200, 137], [180, 146], [158, 156], [134, 164], [108, 172], [84, 175], [62, 169], [54, 157], [70, 148], [90, 151]];
const SWING_MOTES = moteList(2222, 7, 150, 250, 120, 210);
// the shapes of the layers that stand nearer than their pictures' skies
const VIOLIN = [[112, 117], [119, 111], [131, 110], [143, 117], [178, 140], [190, 139], [201, 155], [224, 157], [241, 169], [245, 185], [239, 203], [227, 212], [210, 212], [198, 205], [192, 193], [172, 181], [159, 172], [121, 133], [112, 126]];
const TAPE = [[69, 123], [200, 95], [232, 171], [99, 217]];
const TAPE_RIBBON = [[152, 201], [161, 216], [150, 232], [148, 243], [158, 248], [180, 242], [200, 224], [214, 213], [234, 198], [251, 195], [261, 202], [255, 216], [228, 224], [208, 222], [195, 214], [184, 198], [183, 186]];
const TRAIN = [[123, 148], [209, 148], [210, 149], [213, 144], [225, 144], [225, 149], [240, 149], [240, 142], [247, 142], [247, 149], [251, 151], [251, 159], [123, 159]];

// the five by the forest pond (23-27)
// The picture's own water inside box, its rows slid a little one against another: a slow ripple (more toward the near side).
function waterRows(g, pic, box, ph, amp){
  if(amp <= 0.01) return;
  const s = pic.width/400, sy = pic.height/300, st = pic.width > 400 ? 2.5 : 5, w = box[2] - box[0];   // (half the rows on a phone: each is a drawing of its own, and Safari takes its time over one)
  for(let y = box[1]; y < box[3]; y += st){
    const d = (y - box[1])/(box[3] - box[1]), dx = amp*(0.35 + 0.65*d)*Math.min(1, d*6)*(Math.sin(TAU*(2*ph + y*0.083)) + 0.5*Math.sin(TAU*(3*ph - y*0.137)));
    g.drawImage(pic, (box[0] - dx)*s, y*sy, w*s, st*sy, box[0], y, w, st + 0.3);
  }
}
// A ring on the water for each beat (rings: how old each is, in seconds).
function beatRings(g, x, y, rings, a, r0, r1, flat){
  if(!rings || a <= 0.01) return;
  for(const t of rings){
    const u = t/NOWLIGHT.MOMENT.RING_S, al = a*(1 - u)*Math.min(1, u*6), r = r0 + (r1 - r0)*u;
    if(al <= 0.01) continue;
    g.strokeStyle = 'rgba(226,232,255,' + (0.6*al).toFixed(3) + ')'; g.lineWidth = 1.3;
    g.beginPath(); g.ellipse(x, y, r, r*flat, 0, 0, TAU); g.stroke();
  }
}
// A few warm fireflies, slow: spots are [x, y, how far across, how far up, how many].
function warmFlies(g, ph, a, spots){
  if(a <= 0.01) return;
  lighter(g);
  spots.forEach((q, i) => { for(let j = 0; j < q[4]; j++){
    const o = i*0.31 + j*0.43, x = q[0] + q[2]*(0.5*Math.sin(TAU*(ph + o)) + 0.8*(frac(o*2.7) - 0.5)), y = q[1] + q[3]*(0.5*Math.cos(TAU*(ph + o*1.7)) + 0.8*(frac(o*3.9) - 0.5));
    const b = a*(0.45 + 0.55*(0.5 + 0.5*Math.sin(TAU*(ph + o*2.3))));
    softLight(g, x, y, 7, '255,165,50', 0.55*b); softLight(g, x, y, 2.4, '255,200,90', b);
  } });
  plain(g);
}
// One of several things on a card's cut-out layer (b: the box round it, in the card), moved by (dx, dy), z times its size.
function piece(g, c, b, dx, dy, z, al){
  const k = c.fg.width/(c.box[2] - c.box[0]), ky = c.fg.height/(c.box[3] - c.box[1]), w = b[2] - b[0], h = b[3] - b[1];
  g.save(); if(al !== undefined) g.globalAlpha = al;
  g.drawImage(c.fg, (b[0] - c.box[0])*k, (b[1] - c.box[1])*ky, w*k, h*ky, b[0] + dx, b[1] + dy, w*z, h*z); g.restore();
}
function boxOf(P, pad){ const x = P.map(p => p[0]), y = P.map(p => p[1]); return [Math.min.apply(null, x) - pad, Math.min.apply(null, y) - pad, Math.max.apply(null, x) + pad, Math.max.apply(null, y) + pad]; }
const DOCK_BOAT = [[-23.6, -7.6], [-10, -2], [0, -20.8], [10, -2], [23.6, -7.6], [13.4, 9.6], [-13.4, 9.6]].map(p => [312 + 1.12*p[0], 231 + 1.12*p[1]]);
const RUNES = [[135, 106, 7, 13], [143, 92, 8, 10], [157, 76, 10, 9], [176, 66, 9, 7], [200, 62, 10, 11], [224, 66, 9, 7], [238, 74, 10, 9], [257, 92, 8, 10], [265, 107, 7, 12]];
// The stone arch's door. ARCH_BANDS: its runes from the foot of the pillars up, a band at a time; ARCH_OPEN: the opening's edge, from its
// left foot up, over and down; ARCH_VINE: the vine that hangs in it, which stays in front of what is seen through it.
const ARCH_BANDS = [222, 200, 180, 160, 130, 99, 84, 69, 46];
const ARCH_OPEN = [[151.2, 219], [150.8, 173.6], [150.8, 138.5], [154.2, 134], [154.2, 128.6], [152.2, 122.2], [154.6, 110], [161.8, 98.4], [168.6, 93], [175.4, 86.8], [189.7, 82.2], [211, 82.4], [224.6, 86.2], [230, 90.2], [238.8, 97.8], [245, 109.4], [247.8, 122.2], [245.8, 128.4], [245.8, 134], [248.8, 138.5], [248.8, 219]];
const ARCH_VINE = [[217, 82], [221, 82], [223, 88], [227, 93.5], [232, 95.5], [239, 95], [241.5, 98], [240, 103], [235, 104.6], [233, 105.4], [233.4, 113.5], [231.8, 114], [230.6, 105.4], [226, 101], [224.4, 97], [220.6, 95.4], [219, 90]];
// The world behind the door, painted once: a night of violet and blue, a galaxy across it, many stars, a rose light where it meets the
// water; it thins to nothing there, so the pond is still the picture's.
let archWorld = null; const WORLD_BOX = [149, 80, 251, 178];
function archSky(doc){
  if(archWorld) return archWorld;
  const b = WORLD_BOX, k = 3, c = doc.createElement('canvas'); c.width = (b[2] - b[0])*k; c.height = (b[3] - b[1])*k; const g = c.getContext('2d'); g.scale(k, k); g.translate(-b[0], -b[1]);
  const hh = n => frac(Math.sin(n*127.1 + 311.7)*43758.5453);
  const gr = g.createLinearGradient(0, b[1], 0, b[3]); gr.addColorStop(0, 'rgb(18,14,58)'); gr.addColorStop(0.45, 'rgb(46,30,112)'); gr.addColorStop(0.75, 'rgb(128,72,168)'); gr.addColorStop(0.9, 'rgb(236,150,196)'); gr.addColorStop(1, 'rgb(255,206,190)'); g.fillStyle = gr; g.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
  lighter(g);
  for(let i = 0; i < 40; i++){ const u = i/39, x = 146 + 108*u + 9*(hh(i) - 0.5), y = 136 - 46*u + 16*(hh(i + 60) - 0.5); softLight(g, x, y, 6 + 8*hh(i + 9), ['190,110,255', '110,140,255', '255,130,215'][i % 3], 0.17); }   // the galaxy
  for(let i = 0; i < 120; i++){ const x = b[0] + (b[2] - b[0])*hh(i + 0.3), y = b[1] + 74*Math.pow(hh(i + 200.7), 1.2), z = hh(i + 91); softLight(g, x, y, 0.45 + 0.65*z*z, z > 0.7 ? '255,236,214' : '226,228,255', 0.5 + 0.5*z); }
  g.globalCompositeOperation = 'destination-out'; const low = g.createLinearGradient(0, 158, 0, b[3]); low.addColorStop(0, 'rgba(0,0,0,0)'); low.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = low; g.fillRect(b[0], 158, b[2] - b[0], b[3] - 158);
  return archWorld = c;
}
// The orca who swims by behind the door, very far away: the grandmother orca herself and her grandchild, of the same glass, painted by her own
// painter (whale, in ghosts.js) into ARCH_SWIM small pictures of one passage, each when it is first wanted and never more than one a frame;
// then only those are drawn. (Her painter, and its large canvas, are let go once they are all made.)
const ARCH_SWIM = 24, SWIM_PX = 144; let archSwim = null;
function farOrca(g, doc, u, x, y, long, a){
  if(!archSwim) archSwim = { pics: [], made: 0, c: null, paint: null };
  const Q = archSwim, make = i => {
    if(Q.pics[i] || !parts.ghostPainter) return !!Q.pics[i];
    if(!Q.paint){ Q.paint = parts.ghostPainter(doc); Q.c = doc.createElement('canvas'); Q.c.width = Q.c.height = parts.LIVE_PX; }
    Q.paint.whale(Q.c.getContext('2d'), 20 + 5*i/(ARCH_SWIM - 1), null);
    const c = doc.createElement('canvas'); c.width = c.height = SWIM_PX; const z = c.getContext('2d'); z.imageSmoothingEnabled = true; z.imageSmoothingQuality = 'high'; z.drawImage(Q.c, 0, 0, SWIM_PX, SWIM_PX);
    Q.pics[i] = c; if(++Q.made === ARCH_SWIM) Q.paint = Q.c = null;
    return true; };
  const f = clamp01(u)*(ARCH_SWIM - 1), i = Math.min(ARCH_SWIM - 2, Math.floor(f)), had = Q.made;
  if(!make(i)) return; if(Q.made === had) for(let k = 0; k < ARCH_SWIM; k++) if(!Q.pics[k]){ make(k); break; }
  if(a <= 0.01) return;
  const put = (c, al) => { if(c && al > 0.01){ g.globalAlpha = al; g.drawImage(c, x - long/2, y - long*0.36, long, long); } }, q = f - i;
  g.save(); put(Q.pics[i], a); if(Q.pics[i + 1]) put(Q.pics[i + 1], a*q); g.restore();
}
function archDoor(g, ph, m, pic, shut){
  const A = NOWLIGHT.ARCH, a = m.a, v = m.voice || 0, door = a*shut*sstep(A.CURTAIN[0], A.CURTAIN[1], m.w)*(0.8 + 0.2*v); if(door <= 0.004) return;
  const there = shut*a*sstep(A.WORLD[0], A.WORLD[1], m.w), b = WORLD_BOX, outline = () => { g.beginPath(); ARCH_OPEN.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  g.save(); outline(); g.clip();
  if(there > 0.004 && m.doc){
    g.globalAlpha = 0.94*there; g.drawImage(archSky(m.doc), b[0], b[1], b[2] - b[0], b[3] - b[1]); g.globalAlpha = 1;
    // she swims by, once, very far away, her grandchild over her back; and a trace of them in the pond
    const u = (m.w - A.ORCA[0])/(A.ORCA[1] - A.ORCA[0]);
    if(u <= 0) farOrca(g, m.doc, 0, 0, 0, 1, 0);   // (her pictures, made one a frame before she comes)
    else if(u < 1){ const x = 166 + 66*u, y = 134 - 7*Math.sin(Math.PI*u), al = there*sstep(0, 0.2, u)*(1 - sstep(0.8, 1, u));
      lighter(g); softLight(g, x, y, 0.7*A.LONG, '170,130,255', 0.3*al); plain(g);
      farOrca(g, m.doc, u, x, y, A.LONG, al);
      g.save(); g.translate(x + 0.6*Math.sin(TAU*(2*ph)), 336 - y); g.scale(1, 0.24); lighter(g); softLight(g, 0, 0, 0.6*A.LONG, '190,140,255', 0.34*al); plain(g); g.restore(); }
    // (the vine hangs in front)
    g.save(); g.beginPath(); ARCH_VINE.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip(); g.globalAlpha = there; g.drawImage(pic, 215*pic.width/400, 80*pic.height/300, 28*pic.width/400, 36*pic.height/300, 215, 80, 28, 36); g.restore();
  }
  // the curtain: soft folds of light, drifting; full as the door opens, then thin enough to see through
  lighter(g); const k = door*(1 - 0.72*there);
  for(let j = 0; j < 5; j++){ const x = 158 + 21*j + 5*Math.sin(TAU*(ph + j*0.23)), w = 18 + 4*Math.sin(TAU*(ph + j*0.41));
    g.save(); g.translate(x, 138); g.scale(1, 78/w); softLight(g, 0, 0, w, j % 2 ? '176,150,255' : '150,200,255', A.LIGHT*k*(0.3 + 0.09*Math.sin(TAU*(2*ph + j*0.37)))); g.restore(); }
  for(const [w, al] of [[7, 0.1], [3, 0.2]]){ const gr = g.createLinearGradient(0, 150, 0, 216); gr.addColorStop(0, 'rgba(206,190,255,' + (al*door).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(206,190,255,0)');   // (light along the stone's edge)
    g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); ARCH_OPEN.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  g.restore();
  // ...and it falls on the steps before it
  g.save(); g.translate(200, 249); g.scale(1, 0.22); softLight(g, 0, 0, 62, '190,165,255', 0.4*door); g.restore();
  for(let j = 0; j < 5; j++){ const u = frac(ph + j/5), x = 168 + 64*frac(j*0.618) + 5*Math.sin(TAU*(ph + j*0.3)); softLight(g, x, 232 - 74*u, 1.8 + 0.7*Math.sin(j*2.1), '236,226,255', 0.75*door*Math.sin(Math.PI*u)); }   // specks of it, rising
  plain(g);
}
const ARCH_POND = [152, 174, 248, 239];                   // the pond, as seen between its pillars
const POND_LANTERNS = [[[98, 232], [103, 227], [111, 225.3], [119, 227], [124.5, 232], [121.5, 255], [118, 259], [112, 261], [103, 259.5], [100.5, 255]],
                       [[165.6, 208], [170, 205], [176, 204], [181, 205.3], [184.8, 209], [182.2, 226], [176, 229.2], [169.8, 227.6], [168, 225]],
                       [[228.6, 239], [235, 234], [243, 232], [251, 234], [258.4, 240], [254.6, 264], [252.4, 268], [243, 270.3], [234.4, 268], [231.6, 264]],
                       [[277.4, 216], [282, 212], [288, 210.8], [294, 212.3], [298.6, 217], [296, 235], [293.6, 237.4], [288, 238.3], [281.6, 236.6], [279.4, 234]],
                       [[222.6, 191], [226, 188.3], [229, 187.5], [232.4, 188.4], [235.6, 191], [233.6, 201], [229, 202.8], [224.6, 201]]];
const POND_BOXES = POND_LANTERNS.map(P => boxOf(P, 1));
// The fish of light under the lanterns: a long-finned koi seen from above, all of it light in the water (nothing of it is painted over the
// picture: it is only added to it). Its way, in the card's units: out of the dark on the left, under the lanterns, round, and up to the mirrored Milky Way.
const FISH_WAY = [[-60, 232], [-8, 240], [44, 252], [96, 270], [148, 276], [198, 270], [248, 278], [292, 270], [306, 250], [284, 234], [254, 223], [228, 212], [211, 201], [203, 191], [199, 183]];
const FISH_FLAT = 0.56, FISH_LONG = 62, FISH_START = 0.27;   // how flat the pond lies; its length without its tail; how much of its way is already behind it as it comes
const FISH_WIDE = [[0, 0.1], [0.03, 0.42], [0.1, 0.74], [0.2, 0.96], [0.32, 1], [0.48, 0.84], [0.66, 0.54], [0.84, 0.27], [1, 0.17]];
const FISH_MARKS = [[0.09, 0.05, 4.2, 3.4], [0.31, 0.42, 7.4, 5], [0.42, -0.5, 5, 3.4], [0.63, 0.15, 6.4, 3.2], [0.86, 0, 3.6, 1.6]];   // its amber patches: how far down its back, to which side, how long and wide
let fishWay = null;
const fishSize = y => Math.max(0.16, Math.min(1.36, (y - 170)/74));
function fishTable(){                                       // its way in small steps, measured in its own lengths (it is smaller farther off, so a step there is longer)
  if(fishWay) return fishWay;
  const P = [], n = 420; let s = 0, t = 0;
  for(let i = 0; i <= n; i++){ const q = along(FISH_WAY, i/n), k = fishSize(q[1]); if(i){ const b = P[i - 1], d = Math.hypot(q[0] - b[0], (q[1] - b[1])/FISH_FLAT); s += d/k; t += d/Math.pow(k, 0.3); } P.push([q[0], q[1], k, s, t]); }   // (t: when it is there; it glides nearly evenly over the card, a little slower far off)
  return fishWay = P;
}
// Where the fish is at u 0..1 of its story: at(s, side) is the place on the card s behind its nose and side across it (its own units).
function pondFishAt(u, ph){
  const T = fishTable(), all = T[T.length - 1][3], when = T[T.length - 1][4]*(FISH_START + (1 - FISH_START)*Math.max(0, Math.min(1, u))), beat = TAU*NOWLIGHT.POND.BEATS*ph;
  const spot = s => { s = Math.max(0, Math.min(all - 0.01, s)); let a = 0, b = T.length - 1; while(b - a > 1){ const c = (a + b) >> 1; if(T[c][3] <= s) a = c; else b = c; }
    const p = T[a], q = T[b], f = (s - p[3])/Math.max(1e-6, q[3] - p[3]), dx = q[0] - p[0], dy = (q[1] - p[1])/FISH_FLAT, l = Math.hypot(dx, dy) || 1; return [p[0] + (q[0] - p[0])*f, p[1] + (q[1] - p[1])*f, p[2] + (q[2] - p[2])*f, dx/l, dy/l]; };
  let hi = 1; while(hi < T.length - 1 && T[hi][4] < when) hi++;
  const head = T[hi - 1][3] + (T[hi][3] - T[hi - 1][3])*Math.max(0, Math.min(1, (when - T[hi - 1][4])/Math.max(1e-6, T[hi][4] - T[hi - 1][4])));
  const at = (s, side) => { const q = spot(head - s), v = s/FISH_LONG, sw = (0.5 + 4.6*v*v/(1 + 0.35*v*v))*Math.sin(beat - 3.6*v) + (side || 0);   // (the stroke runs down it, wider toward its tail)
    return [q[0] - q[4]*sw*q[2], q[1] + q[3]*sw*q[2]*FISH_FLAT, q[2]]; };
  return { at: at, size: spot(head)[2], beat: beat };
}
// Draws it; back comes where its middle is and how much of it there is (the lanterns it passes under greet it).
function pondFish(g, ph, m){
  const Q = NOWLIGHT.POND, u = (m.w - Q.FISH[0])/(Q.FISH[1] - Q.FISH[0]), a = m.a*sstep(0, 0.14, u)*(1 - sstep(0.86, 1, u)); if(a <= 0.004) return null;
  const F = pondFishAt(u, ph), at = F.at, mid = at(FISH_LONG*0.35, 0), lit = a*Q.LIGHT*(0.82 + 0.18*(m.voice || 0)), rgba = (c, v) => 'rgba(' + c + ',' + Math.min(1, v*lit).toFixed(3) + ')';
  const wide = v => { let i = 1; while(i < FISH_WIDE.length - 1 && FISH_WIDE[i][0] < v) i++; const p = FISH_WIDE[i - 1], q = FISH_WIDE[i]; return 8.4*(p[1] + (q[1] - p[1])*Math.max(0, Math.min(1, (v - p[0])/(q[0] - p[0])))); };
  const blot = (r, v) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(255,174,88,' + v.toFixed(3) + ')'); gr.addColorStop(0.6, 'rgba(255,104,36,' + (0.92*v).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,100,50,0)'); g.fillStyle = gr; g.fillRect(-r, -r, 2*r, 2*r); };
  const line = pts => { g.moveTo(pts[0][0], pts[0][1]); for(let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0])/2, (pts[i][1] + pts[i + 1][1])/2); const z = pts[pts.length - 1]; g.lineTo(z[0], z[1]); };
  const fade = (p, q, ...c) => { const gr = g.createLinearGradient(p[0], p[1], q[0], q[1]); c.forEach((v, i) => gr.addColorStop(i/(c.length - 1), v)); return gr; };
  g.save(); g.lineCap = g.lineJoin = 'round'; const glow = () => { g.globalCompositeOperation = 'screen'; }; glow();   // (screened, not summed: over a lantern's own light on the water it does not burn out)
  // its light in the water round it
  for(const [s, r, v, c] of [[14, 34, 0.26, '110,130,255'], [36, 40, 0.26, '130,100,255'], [66, 36, 0.2, '100,96,240']]){ const p = at(s, 0); g.save(); g.translate(p[0], p[1]); g.scale(1, 0.6); softLight(g, 0, 0, r*p[2], c, v*lit); g.restore(); }
  // a fin: rays from a root out to a trailing edge, thin as silk between them
  const fin = (rays, c, v) => { const root = rays[0][0], mid_ = rays[rays.length >> 1], tip = mid_[mid_.length - 1];
    g.beginPath(); line(rays[0]); const ends = rays.map(r => r[r.length - 1]); ends.slice(1).forEach((q, i) => g.quadraticCurveTo((ends[i][0] + q[0])/2 + (q[0] - root[0])*0.05, (ends[i][1] + q[1])/2 + (q[1] - root[1])*0.05, q[0], q[1])); rays[rays.length - 1].slice().reverse().forEach(q => g.lineTo(q[0], q[1])); g.closePath();
    g.fillStyle = fade(root, tip, rgba(c, 0.46*v), rgba(c, 0.3*v), rgba(c, 0.02*v)); g.fill();
    g.strokeStyle = fade(root, tip, rgba('244,236,255', 0.22*v), rgba(c, 0.16*v), rgba(c, 0)); g.lineWidth = 0.4*F.size; g.beginPath(); rays.forEach(line); g.stroke(); };
  // its tail: two long veils, the middle of it short; and the two pairs of fins, opening and closing slowly
  { const L = FISH_LONG, rays = []; for(let j = 0; j <= 8; j++){ const r = j/4 - 1, far = 19 + 26*Math.pow(Math.abs(r), 0.7), pts = []; for(let i = 0; i <= 5; i++){ const q = i/5; pts.push(at(L - 3 + far*q, r*(1.2 + 19*Math.pow(q, 0.8)) + 2.2*q*Math.sin(F.beat - 3.6 - 2.4*q + 0.7*r))); } rays.push(pts); } fin(rays.slice(0, 5), '176,150,255', 1.2); fin(rays.slice(4), '176,150,255', 1.2); }
  for(const [s, w, len, back, v] of [[16, 6.6, 21, 0.8, 0.85], [37, 5, 12, 1.05, 0.65]]) for(const d of [-1, 1]){ const open = 0.16*Math.sin(TAU*2*ph + (d > 0 ? 0.5 : 0) + s), rays = [];
    for(let j = 0; j <= 4; j++){ const an = back + open - 0.62 + 0.3*j, l = len*(1 - 0.11*j), pts = []; for(let i = 0; i <= 3; i++){ const q = i/3; pts.push(at(s + j*0.7 + l*q*Math.sin(an + 0.35*q), d*(w - 1 + l*q*Math.cos(an + 0.35*q)))); } rays.push(pts); } fin(rays, '206,190,255', v); }
  // its body: pearl, warmer at its head; soft at its edge, bright down its back
  const n = 16, left = [], right = [], spine = []; for(let i = 0; i <= n; i++){ const v = i/n, w = wide(v); left.push(at(v*FISH_LONG, w)); right.push(at(v*FISH_LONG, -w)); spine.push(at(v*FISH_LONG, 0)); }
  const body = () => { g.beginPath(); line(left.concat(right.slice().reverse())); g.closePath(); }, h = spine[0], t = spine[n];
  body(); g.strokeStyle = rgba('170,160,255', 0.09); g.lineWidth = 5*F.size; g.stroke(); g.lineWidth = 2.2*F.size; g.stroke();
  body(); g.fillStyle = fade(h, t, rgba('240,220,226', 0.5), rgba('206,190,250', 0.42), rgba('170,150,250', 0.34)); g.fill();
  g.save(); body(); g.clip();
  for(const [v, side, l, w] of FISH_MARKS){ const p = at(v*FISH_LONG, side*wide(v)), q = at(v*FISH_LONG + 3, side*wide(v)), an = Math.atan2(q[1] - p[1], q[0] - p[0]); g.save(); g.translate(p[0], p[1]); g.rotate(an); g.scale(1, w/l); plain(g); blot(l*1.2*p[2], 0.95*lit); g.restore(); }   // its amber patches
  g.restore();
  for(const [w, v] of [[3.6, 0.1], [1.1, 0.26]]){ g.strokeStyle = fade(h, t, rgba('255,240,220', 0.5*v), rgba('255,248,236', v), rgba('214,204,255', 0.5*v)); g.lineWidth = w*F.size; g.beginPath(); line(spine.slice(2, -1)); g.stroke(); }   // (lit from inside)
  // the light it leaves behind: small stars, sinking away
  for(let j = 0; j < 7; j++){ const q = frac(ph*2 + j/7), p = at(FISH_LONG + 6 + 64*q, 11*Math.sin(j*2.4 + 2*q)); softLight(g, p[0], p[1], (1.1 + 1.1*frac(j*0.618))*p[2] + 0.3, '236,226,255', 0.9*lit*Math.sin(Math.PI*q)); }
  g.restore();
  return { x: mid[0], y: mid[1], a: a };
}
const POND_RISE = [[150, 172, 0.8, 0], [252, 170, 0.95, 1.6], [196, 172, 0.7, 3.2]];   // the lanterns a big drop lets go: from where on the water, their size, and how many seconds after it
// The observatory's dome. In the picture its curved shutter stands a little way open; while the light is on the card the shutter glides
// aside over the round of the dome (its foot goes far, its top hardly moves), more stars show, a brass telescope stands in the opening
// and the windows are warm; then a soft beam of starlight rises to the Milky Way, and the stars there wake. It all closes again before the
// light goes: at the beginning and the end of its story the card is its picture, just as it is.
const DOME = {
  SHUTTER: [[274.7, 125.3], [275, 116.1], [276.5, 109.8], [279.2, 103.3], [282.8, 98.2], [286.9, 94.6], [295.6, 94.3], [299.1, 95.8], [300.9, 99.4], [296.5, 97.7], [292.3, 99.1], [288.7, 102.4], [285.7, 107.1], [283.7, 113.1], [282.9, 119.6], [282.8, 125.6]],   // the shutter, in the picture: up its near edge (EDGE points of it), over its top, down its far edge
  EDGE: 6, INSIDE: [[263.7, 123.9], [264.6, 116.1], [266.7, 108.9], [270.3, 103], [275, 99.4], [281, 98.6]],   // ...and the opening's other side
  STARS: [[279, 118, 0.7], [283.5, 109, 0.9], [287, 119.5, 0.6], [281, 104.5, 0.5], [284.5, 114.5, 0.5], [288.5, 112, 0.45]],
  WINDOWS: [[293.3, 143.8, 2.1, 5.2], [310, 143.6, 1.4, 4.8], [254.2, 143.8, 0.8, 4.8]],
  WAKE: [[211, 42], [196, 57], [222, 33], [205, 28], [184, 66], [229, 49], [214, 61], [173, 78]],              // the stars that wake where the beam ends
};
function openDome(g, ph, m, pic){
  const D = NOWLIGHT.DOME, a = m.a, open = a*sstep(D.OPEN[0], D.OPEN[1], m.w)*(1 - sstep(D.SHUT[0], D.SHUT[1], m.w)); if(open <= 0.003) return;
  const beam = a*sstep(D.BEAM[0], D.BEAM[1], m.w)*(1 - sstep(D.BEAM[2], D.BEAM[3], m.w))*(0.86 + 0.14*(m.voice || 0));
  // the shutter glides: a lean, its top held nearly still
  const far = D.FAR*open, lean = far*0.88/31, slide = p => [p[0] + far*0.12 + lean*(p[1] - 94.5), p[1]];
  const to = (P, go) => P.forEach((p, i) => { i || go ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
  const edge = DOME.SHUTTER.slice(0, DOME.EDGE), now = edge.map(slide);
  // what it uncovers: the night behind it
  g.save(); g.beginPath(); to(edge.map(p => [p[0] - 1.5, p[1] - 0.5])); to(now.slice().reverse(), true); g.closePath(); g.clip();
  const sky = g.createLinearGradient(0, 95, 0, 126); sky.addColorStop(0, 'rgb(40,36,88)'); sky.addColorStop(1, 'rgb(29,24,68)'); g.fillStyle = sky; g.fillRect(262, 90, 60, 40);
  for(const q of DOME.STARS) softLight(g, q[0], q[1], 1.6, '235,232,255', q[2]);
  g.restore();
  // the opening: a glow from inside, and the telescope, coming up as it opens
  g.save(); g.beginPath(); to(DOME.INSIDE); to(now.slice().reverse(), true); g.closePath(); g.clip();
  lighter(g); softLight(g, 276, 127, 24, '255,196,120', 0.6*open); softLight(g, 274, 112, 22, '190,190,255', 0.5*beam); plain(g);
  { const up = 11*(1 - sstep(0.35, 1, open)); g.translate(282, 126 + up); g.rotate(-0.6);
    const tube = g.createLinearGradient(-1.8, 0, 1.8, 0); tube.addColorStop(0, 'rgb(196,150,92)'); tube.addColorStop(0.35, 'rgb(142,96,58)'); tube.addColorStop(1, 'rgb(52,34,38)');
    g.fillStyle = 'rgb(34,22,34)'; g.fillRect(-2.2, -12.4, 4.4, 15); g.fillRect(-1.7, -19.6, 3.4, 9); g.fillStyle = tube; g.fillRect(-1.8, -12, 3.6, 15); g.fillRect(-1.3, -19, 2.6, 8);
    g.fillStyle = 'rgb(52,34,38)'; g.fillRect(-1.9, -12.3, 3.8, 0.7); g.fillRect(-1.9, -5.5, 3.8, 0.6); g.fillStyle = 'rgb(206,164,108)'; g.fillRect(-1.7, -19.8, 3.4, 1.1); }
  g.restore();
  // the shutter itself, where it is now
  g.save(); g.transform(1, 0, lean, 1, far*0.12 - lean*94.5, 0); g.beginPath(); to(DOME.SHUTTER); g.closePath(); g.clip(); g.drawImage(pic, 262*pic.width/400, 90*pic.height/300, 44*pic.width/400, 40*pic.height/300, 262, 90, 44, 40); g.restore();
  lighter(g);
  for(const q of DOME.WINDOWS){ g.fillStyle = 'rgba(255,186,96,' + (0.6*open).toFixed(3) + ')'; g.beginPath(); g.moveTo(q[0] - q[2], q[1] + q[3]); g.lineTo(q[0] - q[2], q[1] - q[3] + q[2]); g.quadraticCurveTo(q[0] - q[2], q[1] - q[3], q[0], q[1] - q[3]); g.quadraticCurveTo(q[0] + q[2], q[1] - q[3], q[0] + q[2], q[1] - q[3] + q[2]); g.lineTo(q[0] + q[2], q[1] + q[3]); g.closePath(); g.fill(); softLight(g, q[0], q[1], 5 + 4*q[2], '255,160,70', 0.34*open); }
  // the beam: light in light, widest and faintest where it ends, leaning a very little to and fro
  if(beam > 0.004){
    g.save(); g.translate(277.5, 111); g.rotate(D.LEAN + 0.025*Math.sin(TAU*ph)); const L = D.LONG, n = 12, gr = g.createLinearGradient(0, 0, 0, -L), al = k => (k*beam*D.LIGHT).toFixed(3);
    gr.addColorStop(0, 'rgba(226,218,255,' + al(0.02) + ')'); gr.addColorStop(0.14, 'rgba(214,212,255,' + al(0.062) + ')'); gr.addColorStop(0.5, 'rgba(188,186,255,' + al(0.045) + ')'); gr.addColorStop(1, 'rgba(180,170,255,0)'); g.fillStyle = gr;
    for(let k = 1; k <= n; k++){ const w = k/n, w0 = 6*w, w1 = 34*Math.pow(w, 1.3); g.beginPath(); g.moveTo(-w0, 0); g.lineTo(-w1, -L); g.lineTo(w1, -L); g.lineTo(w0, 0); g.closePath(); g.fill(); }   // (twelve, one in another: too many to see an edge)
    for(let j = 0; j < 9; j++){ const u = frac(ph + j/9), sx = Math.sin(j*2.4)*(5 + 18*u) + 2*Math.sin(TAU*(ph + j*0.37)); softLight(g, sx, -8 - (L - 20)*u, 2.2 + 1.2*Math.sin(j*1.7), '240,236,255', 0.9*beam*Math.sin(Math.PI*u)); }   // specks of starlight, rising in it
    g.restore();
  }
  plain(g);
  twinkles(g, DOME.WAKE, ph, 0.9*beam, 0.9);
}
const PATH_LANTERNS = [[104, 250, 1, 0], [215, 220, 0.52, 0.37], [290, 199, 0.4, 0.71]];   // x, y, size, and where in its flicker each is
// The boat that goes under the lantern bridge: a small wooden rowing boat seen from behind, a lantern on a post at its bow. Painted once
// (in its own units: x from its middle, y up from its waterline, BOAT_BOX), then only drawn, smaller and smaller as it goes.
let rowBoat = null; const BOAT_BOX = [-28, -58, 28, 8];
function paintRowBoat(doc, pic){
  if(rowBoat) return rowBoat;
  const b = BOAT_BOX, k = 5, c = doc.createElement('canvas'); c.width = (b[2] - b[0])*k; c.height = (b[3] - b[1])*k; const g = c.getContext('2d'); g.scale(k, k); g.translate(-b[0], -b[1]); g.lineJoin = g.lineCap = 'round';
  const INK = 'rgba(20,14,26,0.9)', trace = pts => { g.beginPath(); g.moveTo(pts[0], pts[1]); for(let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); };
  const grad = (x0, y0, x1, y1, ...q) => { const gr = g.createLinearGradient(x0, y0, x1, y1); q.forEach((v, i) => gr.addColorStop(i/(q.length - 1), v)); return gr; };
  // a piece of it: its colour, the grain of the bridge's own timbers over that (cut from the picture: the long beam under the rail), a thin dark edge
  const wood = (pts, fill, lw, grain) => { trace(pts); g.closePath(); g.fillStyle = fill; g.fill(); g.save(); g.clip(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = grain; const s = pic.width/400, sy = pic.height/300;
    for(let q = -40; q < 8; q += 7) g.drawImage(pic, 184*s, 160.5*sy, 34*s, 5*sy, -26, q, 52, 7.2); g.restore(); if(lw){ trace(pts); g.closePath(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } };
  // its hull outside, its two sides swelling from the stern; the night's blue on it (all of the hull is drawn tall, and set lower and wider)
  g.save(); g.scale(1.16, 0.7);
  wood([-10.5, -9, -18, -13, -17, -21, -16, -8, -9, 2.4, 0, 4.4, 9, 2.4, 16, -8, 17, -21, 18, -13, 10.5, -9, 0, -7, -10.5, -9], grad(-17, 0, 17, 0, 'rgb(40,34,50)', 'rgb(66,52,56)', 'rgb(48,38,50)'), 0.6, 0.8);
  // inside it: dark near us, warm toward the bow, where the lantern is
  const rim = [-10.5, -9, -19, -15, -16.4, -25, -11.6, -35, -2, -40.5, 8.6, -35, 16.4, -25, 19, -15, 10.5, -9, 0, -7.4, -10.5, -9]; wood(rim, grad(0, -40, 0, -9, 'rgb(122,78,48)', 'rgb(58,40,40)', 'rgb(34,26,36)', 'rgb(24,18,32)'), 0.6, 0.6);
  g.save(); trace(rim); g.closePath(); g.clip();
  g.strokeStyle = 'rgba(18,12,22,0.55)'; g.lineWidth = 0.4; for(let i = -2; i <= 2; i++){ g.beginPath(); g.moveTo(i*4, -8); g.quadraticCurveTo(i*5, -25, -2 + i*0.5, -40); g.stroke(); }   // its boards
  for(const [y, h, a, z] of [[-24, 3, 'rgb(128,92,64)', 'rgb(84,60,50)']]){ g.fillStyle = 'rgba(12,8,18,0.6)'; g.fillRect(-22, y + h, 44, 2.2); g.fillStyle = grad(0, y, 0, y + h, a, z); g.fillRect(-22, y, 44, h); }   // its seat, and the dark under it
  softLight(g, 3, -36, 18, '255,170,84', 0.4);
  g.restore();
  // its edge, lit from the bow; then its stern board, in the dark, with its planks
  const edge = () => { g.beginPath(); g.moveTo(rim[0], rim[1]); for(let i = 2; i < rim.length - 4; i += 4) g.quadraticCurveTo(rim[i], rim[i + 1], rim[i + 2], rim[i + 3]); };
  edge(); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke(); edge(); g.strokeStyle = grad(0, -40, 0, -9, 'rgb(244,184,112)', 'rgb(206,152,100)', 'rgb(160,122,96)', 'rgb(132,108,104)'); g.lineWidth = 1.7; g.stroke();
  wood([-10.5, -9.4, 0, -7.6, 10.5, -9.4, 10.5, -3, 7.8, 2, 0, 3.8, -7.8, 2, -10.5, -3, -10.5, -9.4], grad(0, -10, 0, 4, 'rgb(92,74,66)', 'rgb(56,44,52)', 'rgb(36,30,44)'), 0.6, 0.9);
  g.strokeStyle = 'rgba(18,12,22,0.6)'; g.lineWidth = 0.45; for(const y of [-5, -1.4]){ g.beginPath(); g.moveTo(-9.8 - y*0.15, y); g.quadraticCurveTo(0, y + 1.7, 9.8 + y*0.15, y); g.stroke(); }
  g.strokeStyle = 'rgba(176,158,170,0.5)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-10, -9); g.quadraticCurveTo(0, -7.2, 10, -9); g.stroke();   // (the moonlight along its top)
  g.restore(); g.save(); g.translate(0, 10.5);
  // the post at its bow, and the lantern that hangs from it, as the bridge's own
  const post = () => { g.beginPath(); g.moveTo(-2, -39); g.quadraticCurveTo(-2.8, -50, -1.8, -58); g.quadraticCurveTo(-0.8, -62.4, 3, -61.6); g.quadraticCurveTo(4.6, -61.2, 4.6, -59.4); g.stroke(); };
  g.strokeStyle = INK; g.lineWidth = 1.9; post(); g.strokeStyle = grad(-3, 0, 4, 0, 'rgb(74,54,48)', 'rgb(168,118,72)'); g.lineWidth = 1; post();
  lighter(g); softLight(g, 4.6, -53, 13, '255,164,76', 0.5); plain(g);
  g.beginPath(); g.moveTo(1.2, -56.4); g.lineTo(4.6, -59.6); g.lineTo(8, -56.4); g.closePath(); g.fillStyle = 'rgb(62,44,40)'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.5; g.stroke();
  g.fillStyle = grad(0, -56.4, 0, -49.4, 'rgb(255,196,104)', 'rgb(255,238,186)', 'rgb(255,168,76)'); g.fillRect(2.2, -56.4, 4.8, 7); g.strokeStyle = 'rgb(62,42,36)'; g.lineWidth = 0.7; g.strokeRect(2.2, -56.4, 4.8, 7); g.lineWidth = 0.35; g.beginPath(); g.moveTo(4.6, -56.4); g.lineTo(4.6, -49.4); g.stroke();
  g.fillStyle = 'rgb(62,44,40)'; g.fillRect(1.6, -49.6, 6, 1.1);
  g.restore();
  return rowBoat = c;
}
// It comes in from the near side, goes slowly away under the bridge, and is lost in the mist far behind it (u 0..1 of its way): where it is
// and how large. Under the arch it is lower than the arch at every step, so nothing of the bridge is ever in front of it.
function rowBoatAt(u){
  const B = NOWLIGHT.BRIDGE, d = Math.exp(-B.AWAY*u*(0.7 + 0.3*u)), y = 172 + 196*d;
  return { x: 207 + 60*d, y: y, k: Math.min(1.25, (y - 172)/80), under: sstep(238, 224, y)*(1 - sstep(204, 194, y)) };
}
// Draws it, its light on the water and the ripples behind it; back comes how far it is under the arch, 0..1 (the bridge's lanterns greet it).
function boatUnderBridge(g, ph, m, pic){
  const B = NOWLIGHT.BRIDGE, u = (m.w - B.BOAT[0])/(B.BOAT[1] - B.BOAT[0]), a = m.a*sstep(0, 0.05, u)*(1 - sstep(0.84, 1, u));
  if(a <= 0.004 || !m.doc) return 0;
  const P = rowBoatAt(u), k = P.k, b = BOAT_BOX, x = P.x + 0.8*k*Math.sin(TAU*(ph + 0.2)), y = P.y + 0.7*k*Math.sin(TAU*2*ph), boat = paintRowBoat(m.doc, pic), w = (b[2] - b[0])*k, h = (b[3] - b[1])*k;
  // its wake: soft rings opening behind it (toward us); its own shape in the water, faint; its lantern's light there
  g.save(); g.lineCap = 'round'; for(let j = 0; j < 4; j++){ const q = frac(j/4 + 2*ph), r = (13 + 26*q)*k, al = 0.26*a*Math.sin(Math.PI*q); if(al < 0.01) continue; g.strokeStyle = 'rgba(206,204,255,' + al.toFixed(3) + ')'; g.lineWidth = 0.4 + 0.5*k; g.beginPath(); g.ellipse(x + 3*q*k, y + (1 + 13*q)*k, r, 0.3*r, 0, 0.12*Math.PI, 0.88*Math.PI); g.stroke(); } g.restore();
  g.save(); g.translate(x, y + 2*k); g.scale(1, 0.26); softLight(g, 0, 0, 25*k, '8,6,26', 0.75*a); g.restore();
  g.save(); g.globalAlpha = 0.16*a; g.translate(x + 0.8*k*Math.sin(TAU*(2*ph + 0.3)), y + 3*k); g.scale(1, -0.62); g.drawImage(boat, b[0]*k, b[1]*k, w, h); g.restore();
  lighter(g); for(let j = 0; j < 4; j++){ g.save(); g.translate(x + (4 + 1.6*Math.sin(TAU*(2*ph + j*0.31)))*k, y + (9 + 8*j)*k); g.scale(1, 0.34); softLight(g, 0, 0, (13 - 1.6*j)*k, '255,176,88', a*(0.5 - 0.09*j)); g.restore(); } plain(g);
  g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(0.022*Math.sin(TAU*(ph + 0.1))); g.drawImage(boat, b[0]*k, b[1]*k, w, h); g.restore();
  // its lantern, breathing; and its light on the bridge's timbers as it goes under
  lighter(g); const f = 0.86 + 0.14*Math.sin(TAU*(3*ph + 0.4))*Math.sin(TAU*(2*ph)), lx = x + 4.6*k, ly = y - 42.5*k;
  softLight(g, lx, ly, 10*k + 2, '255,206,120', 0.42*a*f); softLight(g, lx, ly, 40*k + 5, '255,140,60', 0.34*a*f);
  if(P.under > 0.01){ g.save(); g.translate(lx, 173); g.scale(1, 0.34); softLight(g, 0, 0, 58, '255,164,84', 0.5*a*P.under*f); g.restore(); }
  for(let j = 0; j < 3; j++){ const q = frac(ph + j/3); softLight(g, lx + (9*Math.sin(TAU*(ph + j*0.37)))*k, ly - (4 + 16*q)*k, 0.8 + 1.1*k, '255,226,150', 0.8*a*Math.sin(Math.PI*q)); }   // a few fireflies come along with it
  plain(g);
  return a*P.under;
}
const BRIDGE_LANTERNS = [[91.5, 147.5, 1], [119.5, 147.5, 1.1], [276, 149, 0.7], [307.6, 148.5, 0.95]], BRIDGE_MIRROR = [[91.5, 270, 0.9], [119.5, 282, 1], [306.5, 256, 0.8]];
const BRIDGE_WATER = [158, 206, 262, 241], BRIDGE_DEEP = [84, 241, 322, 296];   // the water under its arch, and the water before it, where its reflection lies

// the last ride (28): a Ferris wheel and a carousel in a snowy park, before the flats
const WHEEL = [261, 151.3, 50.3];                         // the rim's middle and its radius (the hub sits a little left of it: the wheel is seen a touch from the side)
const WHEEL_TURN = 15*Math.PI/180;                        // ← how far it turns while the light is on it (the whole story: about ten seconds at 62 BPM)
const WHEEL_CARS = [[263.2, 105.7], [280.3, 109.5], [294.5, 118.8], [305.5, 131.1], [312.2, 145.7], [313.2, 162.6], [308.6, 177.2], [299.4, 190.3], [286.8, 198.8], [272.5, 202.6],
                    [257.2, 203.4], [243.1, 198.8], [230.2, 190.3], [220.6, 180.3], [214, 166.5], [212.6, 152.6], [214.5, 138], [220.9, 124.9], [232.2, 114.2], [246.5, 106.9]];
const CAR_BOX = [-4, -4.6, 4, 4.4];                       // a car, round its middle (it hangs from the rim, and stays upright as the wheel turns)
const WHEEL_LEGS = [[[255.6, 150], [259, 150], [232.6, 211.5], [228.4, 211.5]], [[256.8, 152], [259.4, 152], [240.6, 202], [237.6, 202]],
                    [[257.6, 150], [260.6, 150], [279.4, 220.5], [275.6, 220.5]], [[258.4, 152], [261, 152], [283.6, 209.5], [280.6, 209.5]]];
const WHEEL_SPOKE = 2*Math.PI/20;                         // its twenty spokes: the chase steps one of them a beat
const CHASE_S = 0.6;                                      // seconds the chase glides a step (under the beats' shortest gap, two turns of the glow: so it never steps back)
const CAROUSEL = [127.5, 251.5, 33, 16.5];                // the ring of lights under its canopy
const RIDE_LAMPS = [[23.3, 277.5, 1, 0], [222.5, 240.6, 0.9, 0.37], [353.6, 246.5, 0.9, 0.71]];   // x, y, size, and where in its breath each is
// a few windows that go out, or come on, once each while the light is on the card: x0, y0, x1, y1, lit at first, when (in its story)
const RIDE_WINDOWS = [[344, 72.5, 349.6, 77, 1, 0.16], [355.8, 55.1, 361.6, 59.8, 0, 0.3], [64.2, 67.5, 68.4, 71.3, 1, 0.44], [363, 72.2, 368.2, 76.8, 0, 0.58], [56.1, 82, 58.9, 85, 0, 0.72], [358, 89.2, 362.2, 93.2, 1, 0.86]];
const SNOW = (function(){                                 // the flakes: three depths, and the extra ones a drop brings
  const r = rng(2828), list = [];
  const add = (n, size, fall, a, extra) => { for(let j = 0; j < n; j++) list.push({ x: r()*412 - 6, y: -8 + (fall < 300 ? r()*(300 - fall) : 0), fall: fall, s: size*(0.8 + 0.4*r()), a: a, p: r(), w: 2 + 3*r(), q: r(), extra: extra, small: j % 2 }); };
  add(16, 0.55, 120, 0.5, 0); add(14, 0.95, 210, 0.62, 0); add(10, 1.5, 318, 0.75, 0);
  add(16, 0.6, 140, 0.5, 1); add(14, 1, 230, 0.62, 1); add(10, 1.6, 318, 0.75, 1);
  return list;
})();
// Where the band of bulbs is (in spokes): one further a beat, gliding there over CHASE_S.
function chaseStep(beats, age){ return (beats || 0) - 1 + sstep(0, 1, (age === undefined ? 9 : age)/CHASE_S); }
// The wheel's turn: a point of it at (x, y), turned by t about its middle.
function wheelAt(x, y, t){ const dx = x - WHEEL[0], dy = y - WHEEL[1], c = Math.cos(t), s = Math.sin(t); return [WHEEL[0] + dx*c - dy*s, WHEEL[1] + dx*s + dy*c]; }
// The wheel's layers, made once from its cut: the rim and spokes without the cars, each car alone, and the legs (they stand in front and do not turn).
// The whale moon bay. In the picture the tail stands out of the water; under the light it slips slowly under, the bay is quiet, the whale comes
// up to breathe in the moonlight, and the tail rises where it was: at the beginning and the end of its story the card is its picture, just as it is.
const BAY_TAIL = [[187.4, 180.9], [190, 183.7], [193, 185.1], [198, 186.5], [203, 187.6], [208, 188.9], [213, 190.7], [216.5, 192.1], [219.2, 194.2], [222, 192.7], [226, 190.9], [231, 189.2], [237, 188], [243, 187.4], [249, 186.7], [253, 185], [256.3, 182.9],
  [256.5, 185], [255.3, 188], [253, 191.6], [250, 194.6], [245, 198.1], [240, 200.5], [235, 202.2], [230, 204], [226, 205.5], [223, 207.7], [221, 210.7], [220.3, 214], [220.3, 218], [221.4, 222], [223.1, 226], [224.6, 229], [214, 230.8], [203.4, 229],
  [205.4, 224], [207.9, 218], [209.4, 213], [210.2, 210], [209.9, 207.6], [208, 205.4], [204, 203.4], [199, 201.4], [194.5, 198.2], [190.5, 194.7], [187.9, 190.6], [186.5, 186]];
const BAY_DROPS = [[184.6, 180], [189, 181], [193, 183], [219, 192], [250, 184.4], [256.6, 181], [258.6, 184], [257, 200], [258.4, 219], [262, 224], [260, 230], [250, 232.6], [227, 233], [226, 250], [221, 262], [207, 262], [202, 250], [201, 233], [186, 232.6], [178.5, 229], [180, 222.5], [183.4, 218], [184, 200]];   // ...and all that comes off it: its drops, the foam at its foot, its shape in the water
const BAY_LINE = 228.6, BAY_LANTERNS = [[72.8, 179, 0.7], [52.6, 215.6, 1], [380, 177.8, 0.65], [352.2, 196, 0.85]], BAY_BREATH = [276.5, 213];
const BAY_STARS = [[131, 33], [196, 32], [156, 74], [259, 59], [105, 65], [296, 47], [164, 118], [236, 128], [318, 5], [140, 100]];
// how wide the tail is (from x, to x) at its own height y
function bayWide(y){ let a = 1e9, b = -1e9; for(let i = 0; i < BAY_TAIL.length; i++){ const p = BAY_TAIL[i], q = BAY_TAIL[(i + 1) % BAY_TAIL.length]; if((p[1] <= y) !== (q[1] <= y)){ const x = p[0] + (q[0] - p[0])*(y - p[1])/(q[1] - p[1]); a = Math.min(a, x); b = Math.max(b, x); } } return b > a ? [a, b] : null; }
// how far down the tail is (0 where the picture has it, 1 under) with the light w of the way over
function bayDown(w){ const Q = NOWLIGHT.WHALEBAY, ease = u => { u = Math.max(0, Math.min(1, u)); return u*u*(3 - 2*u); }; return ease((w - Q.SINK[0])/(Q.SINK[1] - Q.SINK[0])) - ease((w - Q.RISE[0])/(Q.RISE[1] - Q.RISE[0])); }
function bayTail(doc, c){                                  // the tail alone, cut out along its edge
  if(c.tail) return c.tail;
  const k = c.fg.width/(c.box[2] - c.box[0]), ky = c.fg.height/(c.box[3] - c.box[1]), t = doc.createElement('canvas'); t.width = c.fg.width; t.height = c.fg.height;
  const g = t.getContext('2d'); g.save(); g.setTransform(k, 0, 0, ky, -c.box[0]*k, -c.box[1]*ky); g.beginPath(); poly(g, BAY_TAIL); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.fg, 0, 0); g.restore();
  return c.tail = t;
}
// The water behind it: where the tail and its drops were, the card has only a soft fill; the picture's own water, from the open bay to the left, is
// laid over that once, its edges soft (from: how far to the left each piece of it is taken); and
// beside the moon's path, the path's own other side, turned round (from: null; low: how much lower
// it is taken, clear of the rocks there).
function bayWater(doc, back, bg){
  const W = back.width, H = back.height, s = W/400, sy = H/300;
  for(const [box, from, al, in_, out, low] of [[[174, 183.4, 246, 236], 58, 0.95, 0.14, 0.76], [[222, 183.4, 265, 235], 98, 0.95, 0.34, 0.84], [[242, 183.4, 267, 206], null, 1, 0.7, 0.86, 23], [[236, 200.5, 267, 236], null, 1, 0.6, 0.86, 0], [[194, 226, 236, 268], 52, 0.95, 0.16, 0.84]]){
    const t = doc.createElement('canvas'), w = box[2] - box[0], h = box[3] - box[1]; t.width = Math.ceil(w*s); t.height = Math.ceil(h*sy); const g = t.getContext('2d');
    if(from === null){ g.save(); g.translate(t.width, 0); g.scale(-1, 1); g.drawImage(back, (553 - box[2])*s, (box[1] + low)*sy, w*s, h*sy, 0, 0, t.width, t.height); g.restore(); }
    else g.drawImage(back, (box[0] - from)*s, box[1]*sy, w*s, h*sy, 0, 0, t.width, t.height);
    g.globalCompositeOperation = 'destination-in'; let gr = g.createLinearGradient(0, 0, t.width, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(in_, 'rgba(0,0,0,1)'); gr.addColorStop(out, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, t.width, t.height);
    gr = g.createLinearGradient(0, 0, 0, t.height); gr.addColorStop(0, 'rgba(0,0,0,' + (box[1] < 200 ? 1 : 0) + ')'); gr.addColorStop(0.14, 'rgba(0,0,0,1)'); gr.addColorStop(0.84, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, t.width, t.height);
    bg.save(); bg.setTransform(1, 0, 0, 1, 0, 0); bg.globalAlpha = al; bg.globalCompositeOperation = 'source-over'; bg.drawImage(t, box[0]*s, box[1]*sy); bg.restore(); t.width = t.height = 0;
  }
}
function whaleBay(g, ph, m, c){
  const Q = NOWLIGHT.WHALEBAY, a = m.a, w = m.w, gone = a*sstep(Q.STILL[0], Q.STILL[1], w)*(1 - sstep(Q.BACK[0], Q.BACK[1], w)), doc = m.doc || (typeof document !== 'undefined' ? document : null);
  if(gone <= 0.004 || !doc || !c.fg){ thing(g, c, 0, 0, 0, 214, 229); return; }
  const b = c.box, bw = b[2] - b[0], bh = b[3] - b[1], T = bayTail(doc, c), down = bayDown(w), dy = 53*down, L = BAY_LINE, lean = 0.05*down, rise = w > 0.5;
  // what comes off the tail, as the picture has it, thinning out (the tail itself stands where it is meanwhile)
  if(gone < 0.996) thing(g, c, 0, 0, 0, 214, 229, 1 - gone);
  const up = bayWide(L - dy), mid = up ? (up[0] + up[1])/2 : 214, half = up ? (up[1] - up[0])/2 : 0;
  const put = () => { g.translate(214, L + dy); g.rotate(lean); g.translate(-214, -L); g.drawImage(T, b[0], b[1], bw, bh); };
  if(down < 0.985){
    // its shape in the water, dark and broken by the ripples; then the tail, as much of it as is above
    g.save(); g.globalAlpha = 0.34*gone; g.beginPath(); g.rect(b[0] - 6, L + 1, bw + 12, 40); g.clip(); g.translate(0.9*Math.sin(TAU*2*ph), L*1.62); g.scale(1, -0.62); put(); g.restore();
    g.save(); g.beginPath(); g.moveTo(b[0] - 14, b[1] - 14); g.lineTo(b[2] + 14, b[1] - 14); g.lineTo(b[2] + 14, L); g.lineTo(mid + half + 1, L); g.quadraticCurveTo(mid, L + 1 + Math.min(3.4, half*0.2), mid - half - 1, L); g.lineTo(b[0] - 14, L); g.closePath(); g.clip(); put(); g.restore();
  }
  // the water round it: foam where it meets it, wider as the flukes go through; rings that go on opening after it is gone
  const go = Math.min(1, 4*down*(1 - down)), wet = gone*(0.4 + 0.6*go)*(1 - sstep(0.93, 1, down))*Math.min(1, 0.35 + half/16);
  lighter(g);
  if(half > 0) for(let j = 0; j < 34; j++){ const u = 2*frac(j*0.618) - 1, x = mid + u*(half + 4), y = L - 0.6 + (1 + 2.4*frac(j*0.382))*Math.sqrt(Math.max(0, 1 - u*u)) + 0.4*Math.sin(TAU*(3*ph + j*0.37)), s = Math.pow(0.5 + 0.5*Math.sin(TAU*(3*ph + j*0.29)), 2); g.fillStyle = 'rgba(224,232,255,' + (wet*(0.12 + 0.6*s)).toFixed(3) + ')'; g.beginPath(); g.ellipse(x, y, 0.5 + 1.5*frac(j*0.73), 0.32 + 0.2*s, 0, 0, TAU); g.fill(); }
  if(half > 0){ g.save(); g.translate(mid, L + 1.2); g.scale(1, 0.1); softLight(g, 0, 0, half + 8, '190,208,255', 0.3*wet); g.restore(); }
  // drops running off the flukes: a few going down, more as it comes up
  if(down < 0.97 && down > 0.004) for(let j = 0; j < 40; j++){
    const x0 = 188 + 67*frac(j*0.618), e = bayWide(200) ? BAY_TAIL.reduce((q, p) => p[1] > 190 && Math.abs(p[0] - x0) < Math.abs(q[0] - x0) ? p : q, [1e9, 0]) : [x0, 200], y0 = e[1] + dy, room = L - y0; if(room < 3) continue;
    const u = frac((5 + j % 3)*ph + j*0.382), y = y0 + room*u*u, al = gone*(rise ? 0.7 : 0.36)*(0.4 + 0.6*frac(j*0.27))*Math.min(1, 8*u)*(1 - 0.6*u), z = 0.2 + 0.18*frac(j*0.47); g.fillStyle = 'rgba(226,234,255,' + al.toFixed(3) + ')'; g.beginPath(); g.ellipse(x0, y, z, z*(1.4 + 3*u), 0, 0, TAU); g.fill(); }
  plain(g);
  ripples(g, 214, L + 1.5, 1, ph, gone*(0.26 + 0.3*go), 3, 8, 66, 0.17);
  // the whale's breath: its back shows, dark in the moon's path, and a soft plume goes up and drifts off
  const v = (w - Q.BREATH[0])/(Q.BREATH[1] - Q.BREATH[0]);
  if(v > 0 && v < 1){
    const x = BAY_BREATH[0], y = BAY_BREATH[1], back = a*sstep(0, 0.22, v)*(1 - sstep(0.6, 0.95, v)), h = 3.7*back;
    g.save(); g.translate(x, y + 1.6); g.scale(1, 0.13); softLight(g, 0, 0, 21, '14,18,58', 0.8*back); g.restore();   // (its dark on the water)
    ripples(g, x, y + 1, 1, ph + 0.4, 0.8*back, 2, 9, 30, 0.17);
    g.save(); g.beginPath(); g.rect(x - 24, y - 12, 48, 12.4); g.clip(); const gr = g.createLinearGradient(0, y - 5, 0, y + 1); gr.addColorStop(0, 'rgba(58,74,150,' + back.toFixed(3) + ')'); gr.addColorStop(0.35, 'rgba(22,30,84,' + back.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(12,16,52,' + back.toFixed(3) + ')');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - 20, y + 1); g.quadraticCurveTo(x - 8, y - 1.5*h, x + 2, y - 0.86*h); g.quadraticCurveTo(x + 5, y - 1.2*h, x + 7, y - 0.62*h); g.quadraticCurveTo(x + 12, y - 0.3*h, x + 19, y + 1); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(226,232,255,' + (0.75*back).toFixed(3) + ')'; g.lineWidth = 0.55; g.beginPath(); g.moveTo(x - 14, y - 0.35*h); g.quadraticCurveTo(x - 6, y - 1.42*h, x + 2, y - 0.9*h); g.stroke(); g.restore();
    g.globalCompositeOperation = 'screen'; for(let j = 0; j < 9; j++){ const q = (v - 0.2 - 0.018*j)/0.62; if(q <= 0 || q >= 1) continue; const e = 1 - Math.pow(1 - q, 2.4), sp = (j/8 - 0.5); softLight(g, x - 13 + 15*sp*e - 17*q, y - 3 - (8 + 2*j)*e, 1.4 + (3.6 + j)*e, '222,230,255', a*Q.MIST*Math.min(1, 3*q)*Math.pow(1 - q, 1.2)); } plain(g);
  }
}
function wheelParts(doc, c){
  if(c.ride) return c.ride;
  const k = c.fg.width/(c.box[2] - c.box[0]), ky = c.fg.height/(c.box[3] - c.box[1]);
  const ring = doc.createElement('canvas'); ring.width = c.fg.width; ring.height = c.fg.height;
  const rg = ring.getContext('2d'); rg.drawImage(c.fg, 0, 0);
  rg.globalCompositeOperation = 'destination-out';
  for(const q of WHEEL_CARS) rg.fillRect((q[0] + CAR_BOX[0] - c.box[0])*k, (q[1] + CAR_BOX[1] - c.box[1])*ky, (CAR_BOX[2] - CAR_BOX[0])*k, (CAR_BOX[3] - CAR_BOX[1])*ky);
  const lb = [226, 148, 286, 222], s = c.bg.width/400, sy = c.bg.height/300;
  const legs = doc.createElement('canvas'); legs.width = Math.ceil((lb[2] - lb[0])*s); legs.height = Math.ceil((lb[3] - lb[1])*sy);
  const lg = legs.getContext('2d');
  lg.drawImage(c.bg, lb[0]*s, lb[1]*sy, legs.width, legs.height, 0, 0, legs.width, legs.height);
  lg.drawImage(c.fg, (c.box[0] - lb[0])*s, (c.box[1] - lb[1])*sy, (c.box[2] - c.box[0])*s, (c.box[3] - c.box[1])*sy);   // (the picture as it was there: its healed place is paler)
  lg.globalCompositeOperation = 'destination-in'; lg.setTransform(s, 0, 0, sy, -lb[0]*s, -lb[1]*sy);
  lg.beginPath(); WHEEL_LEGS.forEach(P => poly(lg, P)); lg.fill();
  const cars = doc.createElement('canvas'); cars.width = c.fg.width; cars.height = c.fg.height;
  const cg = cars.getContext('2d'), cw = (CAR_BOX[2] - CAR_BOX[0])*k, ch = (CAR_BOX[3] - CAR_BOX[1])*ky;
  for(const q of WHEEL_CARS){
    const x = (q[0] - c.box[0])*k, y = (q[1] - c.box[1])*ky, gr = cg.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.62, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    cg.save(); cg.translate(x, y + 0.2*ky); cg.scale(cw*0.56, ch*0.56); cg.fillStyle = gr; cg.fillRect(-1, -1, 2, 2); cg.restore();
  }
  cg.globalCompositeOperation = 'source-in'; cg.drawImage(c.fg, 0, 0);
  c.ride = { ring: ring, cars: cars, legs: legs, legBox: lb };
  return c.ride;
}

const ALIVE = {
  // a piano on a cloud: a light runs along its keys, gold dust and notes rise from its strings toward the Moon
  '01-piano-on-cloud': { paint: function(g, ph, m){
    const a = m.a, p = m.pulse, k = 0.5 - 0.5*Math.cos(TAU*2*ph);
    lighter(g);
    softLight(g, 320, 62, 52 + 16*p, MOON, a*(0.1 + 0.22*p));                          // the Moon's halo, with the bass
    softLight(g, 121 + 63*k, 160.5 + 14.5*k, 13 + 5*p, '255,236,196', a*(0.3 + 0.4*p));   // along the keys, there and back
    softLight(g, 262, 122, 34 + 12*p, '255,206,140', a*(0.12 + 0.22*p));               // the warmth under the lid
    plain(g);
    dust(g, PIANO_DUST, 9, ph, GOLD, a);
    notesAlong(g, PIANO_NOTES, 3, ph, a, 1.1 + 0.3*m.bloom);                           // (larger in a solo)
    softLight(g, 200, 236, 120, '255,206,170', a*(0.05 + 0.07*(0.5 - 0.5*Math.cos(TAU*ph)) + 0.08*p));   // the cloud breathes under it
    twinkles(g, [[45, 54.5], [140, 50.5], [240.5, 33.5], [92, 88], [357, 87.5], [241.5, 107]], ph, a);
  } },
  // a candle on a cloud: its flame leans this way and that, its light swells with the bass, sparks rise along its smoke
  '02-candle-on-cloud': {
    cut: { box: [184, 84, 216, 134], draw: function(g){
      g.save(); g.translate(200, 110); g.scale(1, 2.1);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 10.5); gr.addColorStop(0, '#fff'); gr.addColorStop(0.55, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(-11, -11, 22, 22); g.restore();
    } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, lean = 0.15*Math.sin(TAU*3*ph) + 0.08*Math.sin(TAU*5*ph), tall = 1 + 0.12*Math.sin(TAU*2*ph) + 0.1*p*a, breathe = 0.5 - 0.5*Math.cos(TAU*ph);
      if(c.fg){ const b = c.box; g.save(); g.translate(200, 126); g.transform(1, 0, -lean, tall, 0, 0); g.translate(-200, -126); g.drawImage(c.fg, b[0], b[1], b[2] - b[0], b[3] - b[1]); g.restore(); }   // the flame, leaning from its foot
      lighter(g);
      softLight(g, 200 + 16*lean, 112, 52 + 30*breathe + 20*p, '255,206,140', a*(0.08 + 0.12*breathe + 0.24*p));   // its light breathes, and swells with the bass
      softLight(g, 200, 214, 100, '255,214,160', a*(0.05 + 0.14*breathe + 0.1*p));     // ...on the cloud under it
      softLight(g, 321, 57, 44 + 10*p, MOON, a*(0.07 + 0.12*p));
      plain(g);
      dust(g, CANDLE_SPARKS, 12, ph, '255,236,196', a, 1.2, 4);
      twinkles(g, [[56.5, 23.5], [201, 44.5], [298, 22.5], [95, 117.5], [352.5, 17], [228.5, 57]], ph, a);
    } },
  // a dance in the moonlight: the two sway, a slow waltz (one sway in four seconds); the Moon swells with the bass
  '03-moonlight-dance': {
    cut: { box: [166, 134, 250, 226], dark: [60, 130], grow: 1.5, draw: function(g){
      const gr = g.createLinearGradient(0, 219, 0, 225.5); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(166, 134, 84, 92);                                  // (their feet stay on the hill)
    } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse;
      lighter(g);
      const breathe = 0.5 - 0.5*Math.cos(TAU*ph);
      softLight(g, 200, 130, 100 + 26*breathe + 12*p, MOON, a*(0.05 + 0.09*breathe + 0.12*p + 0.1*m.bloom));
      plain(g);
      thing(g, c, 0, 0, 0.034*Math.sin(TAU*2*ph), 204, 228);
      motes(g, DANCE_MOTES, ph, '255,240,206', 0.85*a);                                // fireflies about them
      twinkles(g, [[132, 62.5], [32, 82.5], [236.5, 60.5], [373, 79.5], [58.5, 104]], ph, a);
    } },
  // rain on a window: drops run down the glass, the lights beyond it swell one after another, and with the bass
  '04-rain-on-window': { paint: function(g, ph, m){
    const a = m.a, p = m.pulse;
    lighter(g);
    RAIN_LIGHTS.forEach((b, j) => softLight(g, b[0], b[1], b[2]*(1.5 + 0.3*p), b[3], a*(0.07 + 0.2*swell(ph + j/RAIN_LIGHTS.length) + 0.16*m.strings[j % 4] + 0.1*p)));
    plain(g);
    for(const d of RAIN_DROPS){
      const u = (d.k*ph + d.p) % 1, y = d.y0 + (d.y1 - d.y0)*(0.25*u + 0.75*u*u), x = d.x + 0.8*Math.sin(TAU*(3*u + d.p)), al = a*Math.min(1, u*6)*Math.min(1, (1 - u)*4);
      if(al <= 0.01) continue;
      const tr = g.createLinearGradient(d.x, y - 14, d.x, y);
      tr.addColorStop(0, 'rgba(220,232,255,0)'); tr.addColorStop(1, 'rgba(220,232,255,' + (0.5*al).toFixed(3) + ')');
      g.strokeStyle = tr; g.lineWidth = 1.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(d.x, y - 14); g.lineTo(x, y); g.stroke();
      g.fillStyle = 'rgba(240,246,255,' + (0.85*al).toFixed(3) + ')'; g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill();
    }
  } },
  // a record player in the sky: the record turns (two soft glints go round on it), notes and gold dust rise from it
  '05-record-player-in-the-sky': { paint: function(g, ph, m){
    const a = m.a, p = m.pulse;
    lighter(g);
    softLight(g, 67, 52, 44 + 10*p, MOON, a*(0.07 + 0.12*p));
    softLight(g, 200, 240, 84, '226,206,255', a*(0.04 + 0.12*p));                      // the cloud under it, with the bass
    g.save(); g.translate(194.5, 187); g.scale(1, 11.2/52);
    g.beginPath(); g.arc(0, 0, 51, 0, TAU); g.arc(0, 0, 10.5, 0, TAU, true); g.clip('evenodd');
    g.rotate(TAU*((2*ph) % 1));
    for(const s of [0, Math.PI]) for(const [half, al] of [[0.34, 0.24], [0.1, 0.3]]){
      g.fillStyle = 'rgba(255,244,224,' + (al*a).toFixed(3) + ')'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 52, s - half, s + half); g.closePath(); g.fill();
    }
    g.restore();
    plain(g);
    dust(g, RECORD_TRAIL, 8, ph, GOLD, a);
    notesAlong(g, RECORD_TRAIL, 3, ph, a, 1.2 + 0.3*m.bloom);
    g.fillStyle = 'rgba(255,240,200,' + (0.85*a).toFixed(3) + ')'; g.beginPath(); g.arc(195 + 38*Math.cos(TAU*2*ph), 187 + 8*Math.sin(TAU*2*ph), 2, 0, TAU); g.fill();   // a glint going round on the record
    twinkles(g, [[293, 95], [82, 15.5], [186.5, 100], [38.5, 37], [285.5, 39.5], [120, 58.5]], ph, a);
  } },
  // a lighthouse: its beam swings a little about where it is painted, lamp and beam brighter with the bass; the Moon's path on the sea shimmers
  '06-lighthouse-night': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse, breathe = 0.5 - 0.5*Math.cos(TAU*2*ph);
    lighter(g);
        shimmer(g, 6, 222, 228, 292, ph, a*(0.8 + 0.4*p), 30, '190,214,255');              // the sea shimmers
    const ang = Math.PI + 0.27 + 0.14*Math.sin(TAU*ph), ex = 301.5 + 300*Math.cos(ang), ey = 99 + 300*Math.sin(ang), sx = -Math.sin(ang)*24, sy = Math.cos(ang)*24;
    const gr = g.createLinearGradient(301.5, 99, ex, ey);
    gr.addColorStop(0, 'rgba(255,236,180,' + (a*(0.1 + 0.22*p)).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,236,180,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(301.5, 96); g.lineTo(ex + sx, ey + sy); g.lineTo(ex - sx, ey - sy); g.lineTo(301.5, 102); g.closePath(); g.fill();
    softLight(g, 301.5, 100, 24 + 14*breathe + 16*p, '255,232,160', a*(0.3 + 0.2*breathe + 0.4*p));   // the lamp breathes
    softLight(g, 68, 50, 44 + 8*p, MOON, a*(0.06 + 0.1*p));
    waterLight(g, 75, 228, 8, 7.4, 5, ph, a, p);
    plain(g);
    twinkles(g, [[304, 46], [374.5, 92], [36.5, 94.5], [24, 47.5], [348.5, 68], [139.5, 15]], ph, a);
  } },
  // a paper boat on a moonlit lake: it sails across, rings spread from it, the Moon's path on the water shimmers
  '07-paper-boat-moon-lake': {
    cut: { box: [149, 170, 251, 245], grow: 4, rows: true, draw: function(g){ g.beginPath(); poly(g, LAKE_BOAT); g.fill(); } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, go = c.fg ? sstep(0.06, 0.96, m.w) : 0, x = 66*go;
      lighter(g);
      softLight(g, 200, 82, 60 + 14*p, MOON, a*(0.08 + 0.18*p));
      waterLight(g, 200, 246, 7, 6.5, 9, ph, a, p);
      for(let j = 0; j < 6; j++){                                                       // ...and where the boat lay, once it has sailed on (so the water it leaves is water)
        const wd = (4 + j*1.6)*(0.55 + 0.45*Math.sin(TAU*(2*ph + j*0.27)));
        g.fillStyle = 'rgba(255,240,206,' + (0.2*Math.min(1, go*5)).toFixed(3) + ')'; g.fillRect(200 + 5*Math.sin(j*2.3) - wd, 187 + j*9.5, wd*2, 1.4);
      }
      plain(g);
      ripples(g, 200 + x, 242, 2, ph, a, 3, 30, 78, 0.11);
      for(let k = 0; k < 5; k++){                                                       // its wake: short lines on the water behind it, while it is under way
        const u = (2*ph + k/5) % 1;
        g.fillStyle = 'rgba(214,226,255,' + (1.6*a*go*(1 - go)*(1 - u)).toFixed(3) + ')'; g.fillRect(153 + x - 34*u - k*5, 238 + (k % 3)*3, 14, 1.1);
      }
      thing(g, c, x, 1.3*Math.sin(TAU*2*ph), 0.02*Math.sin(TAU*3*ph), 200, 232);       // the boat, bobbing
      twinkles(g, [[191, 24], [73, 96.5], [294, 100.5], [317, 54.5], [95.5, 214], [275.5, 228]], ph, a);
    } },
  // a hot-air balloon at dusk: it rises, gently, and sways; its burner glows with the bass
  '08-hot-air-balloon-dusk': {
    cut: { box: [127, 39, 247, 209], grow: 5, rows: true, draw: function(g){
      g.beginPath(); g.moveTo(187, 41); g.bezierCurveTo(220, 41, 244, 68, 244, 102); g.bezierCurveTo(244, 135, 216, 160, 205, 176); g.lineTo(198.5, 190); g.lineTo(198.5, 207); g.lineTo(175, 207); g.lineTo(175, 190); g.lineTo(169.5, 176);
      g.bezierCurveTo(158, 160, 129.5, 137, 129.5, 104); g.bezierCurveTo(129.5, 68, 154, 41, 187, 41); g.closePath(); g.fill();
    } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, x = c.fg ? 4.5*Math.sin(TAU*ph) : 0, y = c.fg ? -30*sstep(0.05, 0.97, m.w) : 0, turn = c.fg ? 0.04*Math.sin(TAU*ph) : 0;
      thing(g, c, x, y, turn, 187, 104);
      lighter(g);
      softLight(g, 187 + x - 79*turn, 181 + y, 15 + 10*p, '255,196,120', a*(0.25 + 0.5*p));   // the burner
      softLight(g, 187 + x, 108 + y, 62, '255,226,180', a*(0.04 + 0.14*p));            // ...lights it from inside
      plain(g);
      twinkles(g, [[199, 26.5], [111, 83], [351, 83.5], [258.5, 58], [43, 78.5], [252, 141], [334.5, 193.5]], ph, a);
    } },
  // a telescope under the Milky Way: a shooting star crosses it, half way through (in a solo, a second); its stars sparkle
  '09-telescope-milky-way': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse, k = along(MILKY, 0.5 - 0.5*Math.cos(TAU*ph));
    lighter(g);
    softLight(g, k[0], k[1], 60 + 14*p, '206,190,255', a*(0.1 + 0.14*p));              // a soft light travels up the Milky Way and back
    plain(g);
    MILKY.forEach((q, j) => { const s = swell(ph + 0.5 + j/MILKY.length); glint(g, q[0] + 9*Math.sin(j*2.4), q[1] + 7*Math.cos(j*1.7), 2 + 7*s, 0.95*s*a); });
    shoot(g, 40, 20, 170, 100, ((ph % 1) - 0.3)/0.4, a, 58);                            // a meteor each time round
    shoot(g, 118, 34, 322, 128, (m.w - 0.4)/0.12, a, 54 + 22*m.bloom);
    shoot(g, 176, 18, 356, 92, (m.w - 0.62)/0.1, a*m.bloom, 44);
    glint(g, 291.5, 150.5, 3 + 5*p, a*(0.25 + 0.6*p));                                 // the telescope's glass catches the light
    twinkles(g, [[87.5, 138], [209, 33.5], [373, 145], [342, 80], [360, 32.5], [99.5, 40]], ph, a);
  } },
  // fireflies in a jar: one after another they leave it and wander off, each blinking slowly; the jar's light swells with the bass
  '10-fireflies-in-a-jar': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse, breathe = 0.5 - 0.5*Math.cos(TAU*ph);
    lighter(g);
    softLight(g, 200, 190, 62 + 22*breathe + 12*p, '255,232,160', a*(0.05 + 0.09*breathe + 0.15*p));
    softLight(g, 323, 47, 40, MOON, a*0.07);
    for(const f of FLIES){
      const t = sstep(f.d, f.d + 0.42, m.w), q = along([[f.sx, f.sy], [f.mx, 150], [f.mx, 118], [f.ex, f.ey]], t);
      const b = a*(0.3 + 0.7*(0.5 + 0.5*Math.sin(TAU*(f.k*ph + f.p)))), x = q[0] + (2 + 4*t)*Math.sin(TAU*(ph + f.q)), y = q[1] + (2 + 3*t)*Math.cos(TAU*(ph + f.p));
      softLight(g, x, y, 7 + 3*m.bloom, '255,236,150', 0.55*b);
      g.fillStyle = 'rgba(255,250,214,' + b.toFixed(3) + ')'; g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill();
    }
    plain(g);
    twinkles(g, [[135.5, 18.5], [168, 55], [337.5, 133.5], [28, 134]], ph, a);
  } },
  // a violin on a cloud: each turn of the bass sounds its next string, its notes glow one after another, new ones rise from it
  '11-violin-on-cloud': {
    cut: { box: [108, 106, 290, 230], grow: 2, rows: true, draw: function(g){ g.beginPath(); poly(g, VIOLIN); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(151, 226); g.lineTo(285, 136); g.stroke(); } },
    paint: function(g, ph, m, c){
    const a = m.a, p = m.pulse, rock = c.fg ? 0.033*Math.sin(TAU*2*ph) : 0, lift = c.fg ? -2*Math.sin(TAU*ph) : 0;
    thing(g, c, 0, lift, rock, 205, 195);                                               // it rocks on its cloud, as if played
    g.save(); g.translate(205 + (c.near || 0), 195 + lift); g.rotate(rock); g.translate(-205, -195);
    lighter(g);
    softLight(g, 60, 50, 44 + 10*p, MOON, a*(0.07 + 0.12*p));
    softLight(g, 207, 178, 50 + 12*p, '255,196,130', a*(0.05 + 0.16*p));               // its own warmth, with the bass
    VIOLIN_NOTES.forEach((q, j) => softLight(g, q[0], q[1], 13, '255,226,150', a*(0.5*swell(ph + j/4) + 0.3*m.strings[j])));
    g.lineCap = 'round';
    for(let i = 0; i < 4; i++){
      const s = stringLight(m, ph, i), o = i - 1.5;
      g.strokeStyle = 'rgba(255,226,170,' + (a*(0.1 + 0.6*s)).toFixed(3) + ')'; g.lineWidth = 0.5 + 0.7*s;
      g.beginPath(); g.moveTo(131 - 0.544*o, 125 + 0.84*o); g.lineTo(236 - 0.544*o, 193 + 0.84*o); g.stroke();
    }
    g.restore();
    plain(g);
    notesAlong(g, VIOLIN_RISE, 3, ph, a, 0.8 + 0.3*m.bloom);
    twinkles(g, [[175.5, 110.5], [271.5, 120.5], [266.5, 33], [15, 54.5]], ph, a);
  } },
  // a shooting star over mountains: mist drifts between the ranges, sparks fall back along the star's tail, and a second star crosses beside it
  '12-shooting-star-mountains': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse;
    lighter(g);
    g.save(); g.translate(0, 190); g.scale(1, 0.3); g.translate(0, -190);
    softLight(g, 210, 190, 170, '255,170,190', a*(0.06 + 0.14*p));                     // the last light on the horizon, with the bass
    g.restore();
    plain(g);
    for(let j = 0; j < 3; j++){
      const my = 200 + j*24, mx = 70 + j*130 + 75*Math.sin(TAU*(ph + j*0.37));
      g.save(); g.translate(0, my); g.scale(1, 0.2); g.translate(0, -my); softLight(g, mx, my, 130, '226,210,255', 0.3*a); g.restore();
    }
    shoot(g, 372, 20, 60, 150, ((ph % 1) - 0.22)/0.56, a, 92);                         // a comet crosses, slowly
    dust(g, PEAK_TRAIL, 8, ph, '255,250,235', a, 0.9, 1.5);
    glint(g, 300, 36.5, 5 + 6*p, a*(0.35 + 0.55*p));                                   // its head flares with the bass
    shoot(g, 30, 98, 136, 44, (m.w - 0.42)/0.12, a, 46 + 24*m.bloom);                  // (longer in a solo)
    twinkles(g, [[119.5, 44], [53, 42.5], [169, 17], [386, 15.5], [328, 93]], ph, a);
  } },
  // a cassette: its reels turn, gold dust travels its ribbon of sound toward the Moon
  '13-cassette-ribbon': {
    cut: { box: [66, 92, 265, 251], grow: 2, draw: function(g){
      g.beginPath(); poly(g, TAPE); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); TAPE_RIBBON.forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke();
    } },
    paint: function(g, ph, m, c){
    const a = m.a, p = m.pulse, lift = c.fg ? -4*Math.sin(TAU*ph) : 0, tip = c.fg ? 0.03*Math.sin(TAU*2*ph) : 0;
    thing(g, c, 0, lift, tip, 150, 155);                                                // it floats
    lighter(g);
    softLight(g, 315, 62, 46 + 10*p, MOON, a*(0.07 + 0.14*p));
    g.save(); g.translate(150 + (c.near || 0), 155 + lift); g.rotate(tip); g.translate(-150, -155);
    for(const [cx, cy, r] of [[125.4, 153.1, 23], [178.3, 137.7, 18]]){
      g.save(); g.translate(cx, cy); g.rotate(TAU*(ph % 1));
      g.strokeStyle = 'rgba(255,226,180,' + (0.2*a).toFixed(3) + ')'; g.lineWidth = r - 12.5;
      for(const s of [0, Math.PI]){ g.beginPath(); g.arc(0, 0, (r + 12.5)/2, s - 0.4, s + 0.4); g.stroke(); }   // light going round on the spool
      g.fillStyle = 'rgba(255,244,220,' + (0.5*a).toFixed(3) + ')';
      for(let k = 0; k < 6; k++){ g.rotate(TAU/6); g.fillRect(6.4, -0.9, 3.4, 1.8); }                            // ...and the hub's teeth
      g.restore();
    }
    softLight(g, 152, 146, 40, '255,220,170', a*0.14*p);                               // its window, with the bass
    g.restore();
    plain(g);
    dust(g, TAPE_SWIRL, 14, ph, GOLD, a, 1.1, 2.5);
    twinkles(g, SKY13.concat([[271, 190], [312, 142.5]]), ph, a);
  } },
  // an hourglass among the stars: its sand runs; it turns over, slowly; the sand finds its place and runs again
  '14-hourglass-stars': {
    cut: { box: [128, 53, 271, 252], grow: 2, draw: function(g){ g.beginPath(); poly(g, HOURGLASS); poly(g, HOURGLASS_GAPS[0]); poly(g, HOURGLASS_GAPS[1]); g.fill('evenodd'); } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, w = m.w;
      const turn = c.fg ? Math.PI*sstep(0.1, 0.44, w) : 0, settle = sstep(0.44, 0.6, w);   // half a turn about its neck; then, as it is the same shape either way up, the picture itself fades back in: the sand is where it belongs
      const up = c.fg ? 1 - sstep(0.07, 0.12, w) + sstep(0.44, 0.52, w) : 1;               // it stands upright: the sand can run
      const more = sstep(0.44, 0.5, w)*(1 - sstep(0.6, 0.78, w));                          // just turned: it pours
      lighter(g); softLight(g, 318, 62, 46 + 10*p, MOON, a*(0.07 + 0.14*p)); plain(g);
      for(const P of HOURGLASS_WAVE) dust(g, P, 7, ph, GOLD, a, 1, 2.5);               // gold dust along the wave of sound behind it
      if(settle < 1) thing(g, c, 0, 0, turn, 200, 152);
      if(settle > 0) thing(g, c, 0, 0, 0, 200, 152, settle);
      for(let j = 0; j < 11; j++){                                                      // star-sand: grains fall from the neck to the pile
        if(j > 5 && more < 0.05) break;
        const u = (3*ph + j/11 + 0.31*(j % 2)) % 1, fall = 0.35*u + 0.65*u*u, al = a*up*(j > 5 ? more : 1)*Math.min(1, u*8)*(1 - 0.6*u);
        g.fillStyle = (j % 3 ? 'rgba(255,236,180,' : 'rgba(255,255,255,') + al.toFixed(3) + ')';
        g.beginPath(); g.arc(200.6 + 7.6*fall + 1.1*Math.sin(TAU*(2*u + j*0.3)), 156 + 36*fall, 0.6 + 0.5*((j*0.37) % 1), 0, TAU); g.fill();
      }
      twinkles(g, [[205, 196], [215, 200], [197, 202], [224, 204], [209, 207]], ph, a*up*(0.7 + 0.3*more), 0.55);   // the pile glitters
      twinkles(g, [[178, 122], [197, 129], [212, 120]], ph + 0.5, a*up*0.6, 0.55);                           // ...and the sand still to run
      lighter(g); softLight(g, 207, 104, 30, '255,244,214', a*0.16*p); softLight(g, 224, 180, 26, '255,244,214', a*0.14*p); plain(g);   // the glass, with the bass
      twinkles(g, SKY13.concat([[284.5, 144], [67, 96]]), ph, a);
    } },
  // a paper boat on the clouds: it sails on, over a swell of cloud; gold dust travels the music it trails
  '15-paper-boat-clouds': {
    cut: { box: [70, 128, 229, 222], grow: 4, rows: 9, draw: function(g){
      g.beginPath(); poly(g, CLOUD_BOAT); g.fill();
      const gr = g.createLinearGradient(110 - 0.1165*8, 218.5 - 0.993*8, 110, 218.5); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000');   // its foot fades, so it sits in the cloud wherever it sails
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(60, 120, 180, 110); g.globalCompositeOperation = 'source-over';
    } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, go = c.fg ? sstep(0.06, 0.96, m.w) : 0, x = 50*go, y = -5*Math.sin(Math.PI*go) + (c.fg ? 1.5*Math.sin(TAU*2*ph) : 0);
      lighter(g); softLight(g, 315, 64, 46 + 10*p, MOON, a*(0.07 + 0.14*p)); plain(g);
      dust(g, BOAT_SWIRL, 12, ph, GOLD, a, 1.1, 2.5);
      if(go > 0) for(const q of CLOUD_WAKE) softLight(g, q[0], q[1], q[2], q[3], 0.45*q[4]*Math.min(1, go*4));   // the cloud closes where it lay
      thing(g, c, x, y, 0.026*Math.sin(TAU*2*ph), 150, 200);
      for(let k = 0; k < 5; k++)                                                        // the cloud at its foot, rolling, once it is under way
        softLight(g, 116 + x + k*19 + 3*Math.sin(TAU*(2*ph + k*0.23)), 218.5 - k*2.4 + y*0.4 + 1.2*Math.cos(TAU*(2*ph + k*0.31)), 12, '238,214,236', 0.3*Math.min(1, go*6));
      lighter(g); softLight(g, 150 + x, 180 + y, 60, '255,214,150', a*(0.04 + 0.14*p)); plain(g);   // its own gold, with the bass
      twinkles(g, SKY13.concat([[270.5, 150.5], [284.5, 118]]), ph, a);
    } },
  // glowing balloons: they glow one after another, a few together with each turn of the bass, all of them in a solo; the picture rises a little
  '16-glowing-balloons': { zoom: 0.05, rise: 5, paint: function(g, ph, m){
    const a = m.a, p = m.pulse;
    lighter(g);
    softLight(g, 252, 49, 34 + 10*p, '255,244,206', a*(0.1 + 0.2*p));
    BALLOONS.forEach((b, j) => softLight(g, b[0], b[1], b[2]*1.8, b[3], a*(0.08 + 0.26*swell(ph + j/BALLOONS.length) + 0.3*m.strings[j % 4] + 0.25*m.bloom)));
    plain(g);
    motes(g, BOKEH, ph, '255,236,214', 0.3*a);                                          // small lights adrift among them
    twinkles(g, SKY13, ph, a);
  } },
  // a night train on a viaduct: a light runs along its windows and back, its lamp glows with the bass, its steam drifts away behind it
  '17-night-train-viaduct': {
    cut: { box: [120, 140, 254, 161], grow: 2, rows: true, draw: function(g){ g.beginPath(); poly(g, TRAIN); g.fill(); } },
    paint: function(g, ph, m, c){
    const a = m.a, p = m.pulse, k = 0.5 - 0.5*Math.cos(TAU*ph), at = along(TRAIN_WINDOWS, k), x = c.fg ? -26 + 52*sstep(0.04, 0.96, m.w) : 0;
    if(c.fg){ const b = c.box; g.drawImage(c.fg, b[0] + x*sstep(0, 0.04, m.w), b[1], b[2] - b[0], b[3] - b[1]); }   // the train, on its way over (it stays on its rails: no depth of its own)
    const dx = c.fg ? x*sstep(0, 0.04, m.w) : 0;
    lighter(g);
    softLight(g, 340, 37, 40 + 10*p, MOON, a*(0.07 + 0.12*p));                         // the Moon's halo, with the bass
    TRAIN_WINDOWS.forEach((q, j) => softLight(g, q[0] + dx, q[1], 8, '255,214,140', a*(0.16 + 0.24*swell(ph + j/TRAIN_WINDOWS.length))));   // the windows, one after another
    softLight(g, at[0] + dx, at[1], 14 + 4*p, '255,232,180', a*(0.28 + 0.3*p));        // ...and a light along them, there and back
    softLight(g, 249 + dx, 153, 12 + 9*p, '255,226,160', a*(0.24 + 0.36*p));          // its lamp
    softLight(g, 190, 176, 80, '226,206,255', a*(0.05 + 0.1*p));                       // the arches catch it
    shimmer(g, 212, 258, 268, 292, ph, a, 9, '220,226,255');                           // the river below
    plain(g);
    g.save(); g.translate(dx, 0); dust(g, TRAIN_STEAM, 14, ph, '236,230,255', 0.65*a, 1.3, 4); g.restore();   // its steam, drifting back
    twinkles(g, [[35, 16], [64, 30], [118, 32], [247, 55], [283, 34], [372, 22], [15, 79]], ph, a);
  } },
  // a lamp post in a field: its lantern breathes with the bass, moths circle it, meteors fall as the light goes by (more in a solo)
  '18-lamp-post-meteors': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse, breathe = 0.5 - 0.5*Math.cos(TAU*ph);
    lighter(g);
    softLight(g, 107, 108, 36 + 38*breathe + 18*p, '255,206,130', a*(0.14 + 0.24*breathe + 0.3*p));   // the lantern breathes
    softLight(g, 110, 232, 70 + 40*breathe, '255,214,150', a*(0.05 + 0.14*breathe + 0.1*p));          // ...on the grass at its foot
    plain(g);
    motes(g, LAMP_MOTHS, ph, '255,236,200', 0.85*a);   // moths about the light
    motes(g, MEADOW, ph, '255,240,190', 0.55*a);                                        // fireflies in the grass
    shoot(g, 262, 34, 180, 82, (m.w - 0.3)/0.12, a, 40 + 20*m.bloom);
    shoot(g, 360, 22, 280, 68, (m.w - 0.5)/0.12, a, 40 + 20*m.bloom);
    shoot(g, 322, 78, 250, 120, (m.w - 0.68)/0.1, a*m.bloom, 36);                      // (a third in a solo)
    twinkles(g, [[150, 44], [31, 18], [226, 37], [279, 102], [365, 128], [47, 117], [330, 151]], ph, a);
  } },
  // a lone tree under a galaxy: stars go slowly round its arms, its heart glows with the bass, a comet crosses as the light goes by
  '19-lone-tree-galaxy': {
    cut: { box: [84, 22, 316, 168], draw: function(g){
      g.translate(200, 95); g.scale(1, 0.62);
      const gr = g.createRadialGradient(0, 0, 70, 0, 0, 114); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(-116, -116, 232, 232);
    } },
    paint: function(g, ph, m, c){
    const a = m.a, p = m.pulse;
    if(c.fg){                                                                           // the galaxy turns, slowly, in its own tilted plane
      const b = c.box, turn = 0.42*sstep(0, 1, m.w);
      g.save(); g.translate(200 + (c.near || 0)*0.4, 95); g.scale(1, 0.62); g.rotate(turn); g.scale(1, 1/0.62); g.translate(-200, -95); g.drawImage(c.fg, b[0], b[1], b[2] - b[0], b[3] - b[1]); g.restore();
    }
    lighter(g);
    softLight(g, 200, 90, 30 + 16*p, '255,236,200', a*(0.18 + 0.36*p));                 // the galaxy's heart
    softLight(g, 200, 92, 110, '196,170,255', a*(0.04 + 0.08*p));
    g.save(); g.translate(0, 252); g.scale(1, 0.25); g.translate(0, -252);
    softLight(g, 200, 252, 190, '255,170,200', a*(0.05 + 0.1*p)); g.restore();          // the last light on the horizon
    plain(g);
    for(let arm = 0; arm < 2; arm++) for(let j = 0; j < 9; j++){                       // stars going round the two arms, a whole turn a story
      const r = 18 + j*9.5, th = TAU*ph + arm*Math.PI + 1.15*Math.log(r/18) + j*0.07;
      const x = 200 + r*1.45*Math.cos(th), y = 90 + r*0.62*Math.sin(th), s = swell(ph + j/9 + arm*0.5);
      g.fillStyle = 'rgba(255,244,230,' + (a*(0.25 + 0.55*s)*(1 - j/12)).toFixed(3) + ')';
      g.beginPath(); g.arc(x, y, 0.8 + 0.9*s, 0, TAU); g.fill();
    }
    glint(g, 310, 137, 3 + 5*p, a*(0.3 + 0.5*p));                                      // the comet's head
    shoot(g, 40, 40, 150, 12, (m.w - 0.42)/0.14, a, 46 + 20*m.bloom);
    twinkles(g, [[73, 13], [140, 70], [356, 85], [50, 170], [270, 180], [117, 192], [365, 45]], ph, a);
  } },
  // a telescope under a constellation: the constellation's lines are drawn star to star as the light goes by, its stars flare as they are reached; the glass catches the bass
  '20-telescope-constellation': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse, n = SCOPE_STARS.length - 1, run = n*sstep(0.12, 0.82, m.w);
    lighter(g);
    softLight(g, 52, 37, 38 + 10*p, MOON, a*(0.07 + 0.12*p));
    softLight(g, 250, 160, 14 + 10*p, '255,226,160', a*(0.2 + 0.45*p));        // the glass
    { const u = (ph % 1)*n, j = Math.min(n - 1, Math.floor(u)), b = SCOPE_STARS[j], d = SCOPE_STARS[j + 1], f = u - j, x = b[0] + (d[0] - b[0])*f, y = b[1] + (d[1] - b[1])*f, al = a*Math.min(1, (ph % 1)*8, (1 - ph % 1)*8);
      softLight(g, x, y, 17, '255,236,190', 0.75*al); glint(g, x, y, 7, al); }            // a bead of light runs its lines
    shoot(g, 386, 120, 180, 196, ((ph % 1) - 0.4)/0.4, 0.8*a, 56);                      // and a meteor goes by, low
    plain(g);
    if(run > 0 && a > 0.01){
      g.strokeStyle = 'rgba(255,236,190,' + (0.9*a).toFixed(3) + ')'; g.lineWidth = 2.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(SCOPE_STARS[0][0], SCOPE_STARS[0][1]);
      for(let j = 0; j < n && j < run; j++){ const b = SCOPE_STARS[j], c = SCOPE_STARS[j + 1], f = Math.min(1, run - j); g.lineTo(b[0] + (c[0] - b[0])*f, b[1] + (c[1] - b[1])*f); }
      g.stroke();
    }
    SCOPE_STARS.forEach((q, j) => { const near = Math.max(0, 1 - Math.abs(run - j)), s = swell(ph + j/n); glint(g, q[0], q[1], 3 + 5*s + 6*near, a*(0.55*s + 0.6*near)); });
    twinkles(g, [[135, 81], [33, 134], [323, 22], [370, 51], [148, 210], [55, 146], [366, 148]], ph, a);
  } },
  // a paper plane in the stars: it bobs on the air, gold dust runs back along its swirl of a trail
  '21-paper-plane-stars': {
    cut: { box: [182, 113, 235, 147], grow: 2, rows: true, draw: function(g){ g.beginPath(); poly(g, PLANE); g.fill(); } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, y = c.fg ? 4.5*Math.sin(TAU*2*ph) : 0, x = c.fg ? 4*Math.sin(TAU*ph) : 0;
      lighter(g); softLight(g, 335, 45, 38 + 10*p, MOON, a*(0.07 + 0.12*p)); plain(g);
      dust(g, PLANE_TRAIL, 18, ph, GOLD, a, 1.5, 3);
      thing(g, c, x, y, 0.09*Math.sin(TAU*2*ph + 0.6) - 0.09*Math.sin(0.6), 208, 130);   // the plane, bobbing
      lighter(g); softLight(g, 210 + x, 130 + y, 36, '255,236,200', a*(0.05 + 0.15*p)); plain(g);
      twinkles(g, [[35, 84], [134, 81], [371, 103], [283, 176], [88, 113], [149, 21], [268, 65]], ph, a);
    } },
  // a swing from the Moon: it sways, more with the bass; the Moon glows, motes drift about it
  '22-moon-swing': {
    cut: { box: [170, 90, 228, 227], grow: 2, rows: true, draw: function(g){
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(185, 99); g.lineTo(179, 214); g.moveTo(213, 94); g.lineTo(217, 214); g.stroke();
      g.fillRect(172, 212, 52, 13);
    } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, turn = c.fg ? (0.055 + 0.03*p)*Math.sin(TAU*2*ph) : 0;
      lighter(g);
      softLight(g, 190, 62, 70 + 18*p, MOON, a*(0.08 + 0.18*p + 0.1*m.bloom));          // the Moon, with the bass
      softLight(g, 199, 240, 80, '255,214,170', a*(0.03 + 0.1*p));                     // ...on the clouds
      plain(g);
      thing(g, c, 0, 0, turn, 199, 96);
      motes(g, SWING_MOTES, ph, '255,240,206', 0.45*a);
      twinkles(g, [[69, 42], [272, 63], [307, 39], [119, 98], [287, 151], [31, 141], [348, 79]], ph, a);
    } },
  // a paper boat by a dock: it drifts, slowly, its candle's light breathes in the paper, and each beat leaves a soft ring round it
  '23-paper-boat-dock': {
    cut: { box: [282, 204, 342, 245], grow: 3, rows: true, draw: function(g){ g.beginPath(); poly(g, DOCK_BOAT); g.fill(); } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, go = c.fg ? sstep(0.04, 0.98, m.w) : 0, x = 312 - 19*go, y = -5*go, breathe = 0.5 - 0.5*Math.cos(TAU*ph);
      lighter(g);
      softLight(g, 243, 80, 40 + 10*p, MOON, a*(0.1 + 0.2*p));                          // the Moon's halo, with the bass
      waterLight(g, 238, 206, 4, 3, 3, ph, 0.5*a, 0);
      for(let j = 0; j < 7; j++){                                                       // the candle's light on the water
        const wd = (9 - j*0.7)*(0.6 + 0.4*Math.sin(TAU*(2*ph + j*0.23)));
        g.fillStyle = 'rgba(255,206,120,' + (a*(0.42 - j*0.05)*(0.6 + 0.4*breathe)).toFixed(3) + ')'; g.fillRect(x - wd, 243 + y + j*3, wd*2, 1.5);
      }
      plain(g);
      beatRings(g, x, 240 + y, m.rings, a, 22, 40, 0.2);
      thing(g, c, x - 312, y + 0.9*a*Math.sin(TAU*2*ph), 0.03*a*Math.sin(TAU*ph), 312, 240);
      lighter(g);
      softLight(g, x, 224 + y, 40 + 8*breathe + 6*p, '255,170,80', a*(0.2 + 0.14*breathe + 0.1*p));
      softLight(g, x, 228 + y, 15, '255,190,90', a*(0.2 + 0.14*breathe));
      plain(g);
    } },
  // a stone arch before a pond: its runes glow as the voice sings, and the pond seen through it ripples; and once in its story they light
  // one after another, from the foot of the pillars to the top, and the arch is a door into another world (archDoor)
  '24-stone-arch': {
    glow: { box: [120, 46, 280, 222], draw: function(g){ for(const q of RUNES){ g.beginPath(); g.ellipse(q[0], q[1], q[2], q[3], 0, 0, TAU); g.fill(); } g.fillRect(124, 139, 13.5, 80); g.fillRect(262, 139, 13, 80); } },
    paint: function(g, ph, m, c, pic){
      const a = m.a, v = m.voice || 0, A = NOWLIGHT.ARCH, shut = 1 - sstep(A.SHUT[0], A.SHUT[1], m.w);
      waterRows(g, pic, ARCH_POND, ph, 1.1*a);
      g.save(); g.beginPath(); g.rect(ARCH_POND[0], ARCH_POND[1], ARCH_POND[2] - ARCH_POND[0], ARCH_POND[3] - ARCH_POND[1]); g.clip();   // (a box, not the pond's exact shape: that costs a phone twice as much)
      ripples(g, 231, 224, 1, ph, a, 3, 5, 46, 0.22); ripples(g, 190, 208, 1, ph + 0.4, 0.7*a, 2, 3, 30, 0.2);
      lighter(g); waterLight(g, 232, 203, 5, 3.2, 4, ph, 0.7*a, 0); plain(g);
      g.restore();
      archDoor(g, ph, m, pic, shut);
      lighter(g);
      if(c.glow && a > 0.01){ const b = c.glow.box, w = b[2] - b[0], h = b[3] - b[1];
        g.save();
        // the runes themselves, and their halo: by the voice, and each band of them, once its turn has come, by the door
        const kx = c.glow.sharp.width/w, ky = c.glow.sharp.height/h, qx = c.glow.soft.width/w, qy = c.glow.soft.height/h, n = ARCH_BANDS.length - 1;
        const lit = i => A.RUNE*shut*sstep(0, 1, ((m.w - A.RUNES[0])/(A.RUNES[1] - A.RUNES[0])*(n + 1.5) - i)/2.5), one = lit(0) === lit(n - 1);
        for(let i = 0; i < (one ? 1 : n); i++){ const y1 = one ? b[3] : ARCH_BANDS[i], y0 = one ? b[1] : ARCH_BANDS[i + 1], l = lit(i), sharp = v + (1 - v)*l, dy = y0 - b[1], dh = y1 - y0;
          g.globalAlpha = 0.75*a*(0.06 + 0.94*sharp); g.drawImage(c.glow.sharp, 0, dy*ky, w*kx, dh*ky, b[0], y0, w, dh);
          g.globalAlpha = 0.42*a*sharp; g.drawImage(c.glow.soft, 0, dy*qy, w*qx, dh*qy, b[0], y0, w, dh); }
        g.restore(); }
      softLight(g, 131, 178, 50, '255,180,90', 0.26*a*v); softLight(g, 269, 178, 50, '255,180,90', 0.26*a*v);   // ...and warm the stone round them
      plain(g);
    } },
  // lanterns on a pond: the near ones bob, each in its own time; a fish of light swims under them (pondFish); a big drop lets a few small ones go, and they rise, slowly
  '25-lantern-pond': {
    cut: { box: [94, 184, 302, 273], grow: 2, rows: true, draw: function(g){ g.beginPath(); POND_LANTERNS.forEach(P => poly(g, P)); g.fill(); } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse;
      if(a <= 0.01){ thing(g, c, -(c.near || 0), 0, 0, 200, 230); return; }
      const fish = pondFish(g, ph, m);                      // (under the lanterns: they are drawn over it)
      POND_BOXES.forEach((b, j) => {
        const x = (b[0] + b[2])/2, foot = b[3], r = (b[2] - b[0])/2, dy = c.fg ? a*(0.5 + 0.11*r)*Math.sin(TAU*(2*ph + j*0.23)) : 0, dx = c.fg ? a*0.5*Math.sin(TAU*(ph + j*0.4)) : 0;
        const hi = fish ? NOWLIGHT.POND.GREET*fish.a*Math.exp(-(Math.pow(fish.x - x, 2) + Math.pow((fish.y - foot)*1.7, 2))/900) : 0;
        ripples(g, x, foot - 2, 1, ph + j*0.2, 0.8*a, 2, r*0.9, r*2.9, 0.2);
        if(c.fg) piece(g, c, b, dx, dy, 1);
        lighter(g);
        softLight(g, x + dx, foot - 1.1*r + dy, r*(2 + 0.4*p), '255,150,60', a*(0.16 + 0.5*hi + 0.22*p + 0.06*Math.sin(TAU*(ph + j*0.3))));
        for(let k = 0; k < 4; k++){ const wd = r*(0.8 - 0.1*k)*(0.6 + 0.4*Math.sin(TAU*(2*ph + k*0.27 + j*0.2))); g.fillStyle = 'rgba(255,206,120,' + (a*(0.3 - 0.06*k)).toFixed(3) + ')'; g.fillRect(x - wd, foot + 3 + k*r*0.36, wd*2, 1.2); }
        plain(g);
      });
      if(c.fg && m.drop >= 0) POND_RISE.forEach((q, j) => {
        const u = (m.drop - q[3])/(NOWLIGHT.MOMENT.DROP_S - POND_RISE[2][3]); if(u <= 0 || u >= 1) return;
        const b = POND_BOXES[4], z = q[2]*(1 - 0.35*u), al = a*Math.min(1, u*8)*Math.min(1, (1 - u)*3), x = q[0] + 5*Math.sin(TAU*(u + j*0.3)), y = q[1] - 4 - 104*sstep(-0.15, 1.15, u);
        piece(g, c, b, x - b[0], y - b[1], z, al);
        lighter(g); softLight(g, x + 7*z, y + 10*z, 22*z, '255,190,100', 0.4*al); plain(g);
      });
    } },
  // an observatory on a hill: the lanterns by its path flicker as candles do, slowly, and light the stones; its dome opens, lets a beam
  // of starlight out and closes again (openDome); one shooting star crosses
  '26-observatory': { paint: function(g, ph, m, c, pic){
    const a = m.a, p = m.pulse;
    lighter(g);
    for(const q of PATH_LANTERNS){
      const f = 0.72 + 0.16*Math.sin(TAU*(2*ph + q[3])) + 0.12*Math.sin(TAU*(3*ph + q[3]*2.3));
      softLight(g, q[0], q[1], (20 + 5*f + 5*p)*q[2], '255,168,70', a*(0.3*f + 0.12*p));   // (amber, and close about the glass: a wide pale light over grass is a green one)
      softLight(g, q[0], q[1], 66*q[2], '255,120,40', 0.17*a*f);
      g.save(); g.translate(q[0] + 34*q[2], q[1] + 16*q[2]); g.scale(1, 0.34); softLight(g, 0, 0, 58*q[2], '255,130,50', 0.24*a*f); g.restore();   // ...on the stones
    }
    plain(g);
    openDome(g, ph, m, pic);
    shoot(g, 236, 30, 148, 96, (m.w - 0.45)/0.16, a, 60);
    twinkles(g, [[219, 19], [147, 112], [216, 108], [269, 115], [380, 85]], ph, 0.7*a, 0.7);
  } },
  // a bridge with lanterns: they swell with the bass, all together, and so do their lights on the water; the bridge's reflection ripples;
  // and a small boat with a lantern goes slowly under it (boatUnderBridge)
  '27-lantern-bridge': { paint: function(g, ph, m, c, pic){
    const a = m.a, p = m.pulse;
    waterRows(g, pic, BRIDGE_DEEP, ph, 1.5*a); waterRows(g, pic, BRIDGE_WATER, ph, a);
    ripples(g, 238, 229, 1, ph, a, 3, 8, 52, 0.2); ripples(g, 156, 224, 1, ph + 0.5, 0.6*a, 2, 5, 26, 0.2);
    const e = Math.min(1.2, 0.35 + 0.65*p + NOWLIGHT.BRIDGE.GREET*boatUnderBridge(g, ph, m, pic));   // (they greet the boat as it goes under)
    lighter(g);
    for(const q of BRIDGE_LANTERNS){ softLight(g, q[0], q[1], (12 + 6*p)*q[2], '255,180,80', 0.34*a*e); softLight(g, q[0], q[1], (34 + 10*p)*q[2], '255,130,50', 0.24*a*e); }
    BRIDGE_MIRROR.forEach((q, j) => { g.save(); g.translate(q[0] + 0.8*Math.sin(TAU*(2*ph + j*0.3)), q[1]); g.scale(1, 1.3); softLight(g, 0, 0, 18*q[2], '255,150,60', a*(0.14 + 0.3*p)); g.restore(); });
    plain(g);
  } },
  // a bay under a full moon: the whale's tail slips under, she breathes in the moonlight, and it rises again (whaleBay); the moon breathes with the
  // voice, its path on the water glitters with the bass, the lanterns on the shore as candles do
  '29-whale-moon-bay': {
    cut: { box: [166, 176, 271, 274], wide: 4, grow: 1.2, rows: true, draw: function(g){ g.beginPath(); poly(g, BAY_DROPS); poly(g, BAY_TAIL); g.fill('nonzero'); }, back: bayWater },
    paint: function(g, ph, m, c, pic){
      const a = m.a, p = m.pulse;
      if(a > 0.01){ waterRows(g, c.bg || pic, [262, 186, 294, 234], ph, 0.8*a); waterRows(g, c.bg || pic, [128, 236, 322, 297], ph, 1.3*a); }
      whaleBay(g, ph, m, c);
      if(a <= 0.01) return;
      lighter(g);
      softLight(g, 277.7, 132, 62, '206,204,255', a*(0.03 + 0.13*(m.voice || 0)));
      for(let j = 0; j < 16; j++){ const y = 188 + 104*Math.pow(j/15, 1.15), s = Math.pow(0.5 + 0.5*Math.sin(TAU*(2*ph + j*0.618)), 2), x = 276.5 + (3 + 0.07*(y - 184))*Math.sin(TAU*(ph + j*0.382)), r = (3.5 + 0.05*(y - 184))*(0.7 + 0.5*s); g.save(); g.translate(x, y); g.scale(1, 0.24); softLight(g, 0, 0, r*1.7, '255,250,236', a*s*(0.3 + 0.5*p)); g.restore(); }
      BAY_LANTERNS.forEach((q, j) => { const f = 0.8 + 0.2*Math.sin(TAU*(3*ph + j*0.31))*Math.sin(TAU*(ph + j*0.17)); softLight(g, q[0], q[1], 8*q[2], '255,214,140', 0.4*a*f); softLight(g, q[0], q[1], 30*q[2], '255,140,60', 0.3*a*f); });
      plain(g);
      twinkles(g, BAY_STARS, ph, 0.7*a, 0.6);
    } },
  // the last ride: the wheel turns, very slowly, and a band of its bulbs steps round it on the beat; the carousel's lights
  // swell with the bass; snow falls, more after a drop; the lamps breathe; a few windows go out, or come on
  '28-last-ride': {
    cut: { box: [204, 96, 320, 210], grow: 0.8, light: [125, 185],
           draw: function(g){ g.beginPath(); g.arc(WHEEL[0], WHEEL[1], WHEEL[2] + 2.6, 0, TAU); g.fill(); },
           solid: function(g){ for(const q of WHEEL_CARS) g.fillRect(q[0] + CAR_BOX[0], q[1] + CAR_BOX[1], CAR_BOX[2] - CAR_BOX[0], CAR_BOX[3] - CAR_BOX[1]); } },
    paint: function(g, ph, m, c, pic){
      const a = m.a, p = m.pulse, small = pic.width <= 400;
      // the windows (behind everything else)
      if(a > 0.01) for(const q of RIDE_WINDOWS){
        const u = sstep(q[5], q[5] + 0.05, m.w), lit = q[4] ? 1 - u : u, x = q[0], y = q[1], w = q[2] - q[0], h = q[3] - q[1];
        if(q[4]){ if(u > 0.01){ g.fillStyle = rgba('30,32,62', 0.92*u*a); g.fillRect(x - 0.3, y - 0.3, w + 0.6, h + 0.6); } }
        else if(lit > 0.01){
          g.fillStyle = rgba('236,196,150', 0.9*lit*a); g.fillRect(x, y, w, h);
          g.fillStyle = rgba('120,92,84', 0.7*lit*a); g.fillRect(x + w/2 - 0.3, y, 0.6, h); g.fillRect(x, y + h*0.45, w, 0.5);
          lighter(g); softLight(g, x + w/2, y + h/2, 6, '255,190,120', 0.22*lit*a); plain(g);
        }
      }
      // the wheel: its rim and spokes turn, its cars ride round upright, its legs stand in front
      const t = WHEEL_TURN*sstep(0, 1, m.w);
      if(a <= 0.01){ thing(g, c, -(c.near || 0), 0, 0, WHEEL[0], WHEEL[1]); return; }   // (still: the wheel as the picture has it)
      const doc = m.doc || (typeof document !== 'undefined' ? document : null);   // (the scene's own, so its layers are kept where the card is painted)
      if(c.fg && doc && c.bg){
        const P = wheelParts(doc, c), b = c.box;
        g.save(); g.translate(c.near || 0, 0);
        g.save(); g.translate(WHEEL[0], WHEEL[1]); g.rotate(t); g.translate(-WHEEL[0], -WHEEL[1]);
        g.drawImage(P.ring, b[0], b[1], b[2] - b[0], b[3] - b[1]); g.restore();
        for(const q of WHEEL_CARS){ const at = wheelAt(q[0], q[1], t), cb = [q[0] + CAR_BOX[0], q[1] + CAR_BOX[1], q[0] + CAR_BOX[2], q[1] + CAR_BOX[3]]; piece(g, { fg: P.cars, box: b }, cb, at[0] - q[0], at[1] - q[1], 1); }
        g.drawImage(P.legs, P.legBox[0], P.legBox[1], P.legBox[2] - P.legBox[0], P.legBox[3] - P.legBox[1]);
        g.restore();
      }
      else thing(g, c, 0, 0, t, WHEEL[0], WHEEL[1]);      // (no page to make its layers in: it turns whole)
      lighter(g);
      // ...and a band of its bulbs, a spoke further on each beat (gliding there), the spoke under it lit to the hub
      const step = chaseStep(m.beats, m.beatAge), at0 = -TAU/4 + 0.3 + t + WHEEL_SPOKE*step;
      const nb = small ? 5 : 9;
      for(let k = 0; k < nb; k++){
        const d = (k - (nb - 1)/2)/((nb - 1)/2), wgt = Math.exp(-2.2*d*d), an = at0 + d*0.42, x = WHEEL[0] + WHEEL[2]*Math.cos(an), y = WHEEL[1] + WHEEL[2]*Math.sin(an);
        softLight(g, x, y, 5, '255,200,240', 0.2*a*wgt*(0.7 + 0.3*p)); softLight(g, x, y, 1.8, '255,246,228', 0.6*a*wgt);
      }
      for(let k = 1; k <= (small ? 3 : 6); k++){ const r = WHEEL[2]*k/(small ? 4 : 7), x = WHEEL[0] - 2.5*(1 - r/WHEEL[2]) + r*Math.cos(at0), y = WHEEL[1] + r*Math.sin(at0); softLight(g, x, y, 1.8, '255,240,226', 0.3*a*(0.4 + 0.6*r/WHEEL[2])); }
      // the carousel, with the bass
      const e = 0.25 + 0.75*p;
      softLight(g, CAROUSEL[0], CAROUSEL[1] - 4, 50, '214,170,255', a*(0.05 + 0.2*p));
      g.save(); g.translate(CAROUSEL[0], CAROUSEL[1] + 20); g.scale(1, 0.4); softLight(g, 0, 0, 70, '255,196,196', a*(0.06 + 0.18*p)); g.restore();
      const nc = small ? 12 : 22;
      for(let k = 0; k < nc; k++){
        const an = TAU*k/nc, sn = Math.sin(an); if(sn < -0.35) continue;
        softLight(g, CAROUSEL[0] + CAROUSEL[2]*Math.cos(an), CAROUSEL[1] + CAROUSEL[3]*sn, 2.2 + 0.8*p, '255,232,214', a*(0.12 + 0.36*e)*(0.6 + 0.4*sn));
      }
      // the lamps, breathing (amber, and close about the glass)
      for(const q of RIDE_LAMPS){
        const f = 0.5 + 0.5*Math.sin(TAU*(ph + q[3]));
        softLight(g, q[0], q[1], 6*q[2], '255,214,150', a*(0.4 + 0.3*f)); softLight(g, q[0], q[1], (16 + 6*f)*q[2], '255,150,60', a*(0.12 + 0.16*f));
        g.save(); g.translate(q[0], q[1] + 13*q[2]); g.scale(1, 0.3); softLight(g, 0, 0, 22*q[2], '255,150,70', a*(0.06 + 0.1*f)); g.restore();
      }
      plain(g);
    } },
};
// ---- More life under the light ------------------------------------------------
// Two things on top of a card's own story. ARRIVAL: the few seconds after the
// light lands on it (a sheen passes, a ring opens, little stars burst out, its
// own lights come on one after another, and its outline catches gold, which
// the frame's shader does). MORE: its guests while the light stays: birds,
// boats, fireflies, falling stars... Every guest goes round in whole turns of
// ph (so nothing jumps), fades with m.a, is warm gold or soft blue, and is
// never quick.
const frac = x => x - Math.floor(x);
const rgba = (rgb, a) => 'rgba(' + rgb + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
const WARM = '255,224,160', PEACH = '255,196,170', SKYBLUE = '188,212,255', LILAC = '214,190,255', NIGHT = '18,14,38';
function dot(g, x, y, r, rgb, a){ if(a <= 0.01) return; g.fillStyle = rgba(rgb, a); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
// a falling star, once each time round, `at` in it
function meteor(g, ph, at, x0, y0, x1, y1, a, tail){ shoot(g, x0, y0, x1, y1, frac(ph - at)/0.18, a, tail || 52); }
// Things that drift up (turns > 0) or down (< 0) through a box [x0, y0, x1, y1], swaying.
function floaters(g, ph, a, box, count, turns, kind, rgb, size){
  if(a <= 0.01) return;
  for(let j = 0; j < count; j++){
    const u = frac(ph*Math.abs(turns) + j*0.618), al = a*Math.min(1, 2.2*Math.sin(Math.PI*u));
    if(al <= 0.02) continue;
    const x = box[0] + (box[2] - box[0])*frac(j*0.381 + 0.13) + 9*Math.sin(TAU*(u + j*0.29));
    const y = turns > 0 ? box[3] - (box[3] - box[1])*u : box[1] + (box[3] - box[1])*u;
    kind(g, x, y, size*(0.8 + 0.45*frac(j*0.73)), al, rgb, TAU*(u + j*0.17));
  }
}
function aSpark(g, x, y, s, a, rgb){ dot(g, x, y, 1.5*s, rgb, a); dot(g, x, y, 3.6*s, rgb, 0.18*a); }
function aPetal(g, x, y, s, a, rgb, turn){
  g.fillStyle = rgba(rgb, 0.85*a);
  g.beginPath(); g.ellipse(x, y, 4.2*s, 2.1*s*(0.45 + 0.55*Math.abs(Math.cos(turn))), turn, 0, TAU); g.fill();
}
function aLeaf(g, x, y, s, a, rgb, turn){
  g.save(); g.translate(x, y); g.rotate(turn);
  g.fillStyle = rgba(rgb, 0.85*a);
  g.beginPath(); g.moveTo(-5*s, 0); g.quadraticCurveTo(0, -3.2*s, 5*s, 0); g.quadraticCurveTo(0, 3.2*s, -5*s, 0); g.fill();
  g.restore();
}
function aHeart(g, x, y, s, a, rgb){
  g.fillStyle = rgba(rgb, 0.85*a);
  g.beginPath(); g.moveTo(x, y + 4*s);
  g.bezierCurveTo(x - 8*s, y - 2*s, x - 3.5*s, y - 7*s, x, y - 2.5*s);
  g.bezierCurveTo(x + 3.5*s, y - 7*s, x + 8*s, y - 2*s, x, y + 4*s); g.fill();
}
function aNote(g, x, y, s, a, rgb){ g.fillStyle = g.strokeStyle = rgba(rgb, 0.95*a); g.lineWidth = 1.5*s; note(g, x, y, s); }
function aLantern(g, x, y, s, a, rgb){
  softLight(g, x, y, 15*s, rgb, 0.55*a);
  g.fillStyle = rgba(rgb, 0.88*a); g.beginPath(); g.moveTo(x - 3.2*s, y + 4*s);
  g.bezierCurveTo(x - 6.8*s, y - 1*s, x - 4.8*s, y - 7.5*s, x, y - 7.5*s);
  g.bezierCurveTo(x + 4.8*s, y - 7.5*s, x + 6.8*s, y - 1*s, x + 3.2*s, y + 4*s); g.closePath(); g.fill();
  dot(g, x, y + 1.4*s, 2*s, '255,244,214', 0.95*a);
}
const BALLOON_HUES = ['255,214,150', '188,212,255', '214,190,255', '255,196,170'];
function aBalloon(g, x, y, s, a, rgb, turn){
  const hue = BALLOON_HUES[Math.floor(Math.abs(x)) % 4];
  softLight(g, x, y, 15*s, hue, 0.3*a);
  g.fillStyle = rgba(hue, 0.82*a); g.beginPath(); g.ellipse(x, y, 6*s, 7.4*s, 0, 0, TAU); g.fill();
  dot(g, x - 2*s, y - 2.6*s, 1.5*s, '255,255,255', 0.6*a);
  g.strokeStyle = rgba(hue, 0.55*a); g.lineWidth = 0.8;
  g.beginPath(); g.moveTo(x, y + 7.4*s); g.quadraticCurveTo(x + 4*s*Math.sin(turn), y + 14*s, x, y + 20*s); g.stroke();
}
// Fireflies wandering about (cx, cy), each on its own loop.
function fireflies(g, ph, a, cx, cy, rx, ry, count, rgb){
  if(a <= 0.01) return;
  for(let j = 0; j < count; j++){
    const k = 1 + (j % 2), x = cx + rx*(0.5*(frac(j*0.71) - 0.5)*2 + 0.5*Math.sin(TAU*(k*ph + j*0.61))), y = cy + ry*(0.4*(frac(j*0.37) - 0.5)*2 + 0.6*Math.sin(TAU*((3 - k)*ph + j*0.43)));
    const b = a*(0.35 + 0.65*(0.5 + 0.5*Math.sin(TAU*(ph*2 + j*0.23))));
    softLight(g, x, y, 7.5, rgb, 0.6*b); dot(g, x, y, 1.4, '255,250,224', b);
  }
}
// A little flight of birds, from (x0, y0) to (x1, y1) once each time round.
function birds(g, ph, a, x0, y0, x1, y1, count, s, rgb){
  const u = frac(ph + 0.07), al = a*Math.min(1, 2.4*Math.sin(Math.PI*u));
  if(al <= 0.02) return;
  const dir = x1 > x0 ? 1 : -1;
  g.strokeStyle = rgba(rgb, 0.9*al); g.lineWidth = 1.5*s; g.lineCap = 'round'; g.lineJoin = 'round';
  for(let j = 0; j < count; j++){
    const x = x0 + (x1 - x0)*u - dir*j*15*s, y = y0 + (y1 - y0)*u + (j % 2 ? 1 : -1)*j*5*s + 3*Math.sin(TAU*(2*ph + j*0.3)), f = Math.sin(TAU*(11*ph + j*0.27));
    g.beginPath(); g.moveTo(x - 7*s, y - 3.4*s*f); g.quadraticCurveTo(x - 3*s, y - 2*s - 2*s*f, x, y); g.quadraticCurveTo(x + 3*s, y - 2*s - 2*s*f, x + 7*s, y - 3.4*s*f); g.stroke();
  }
}
// A small butterfly (or moth) at (x, y): open 0..1 is how wide its wings are just now.
function flit(g, x, y, s, open, rgb, a){
  if(a <= 0.02) return;
  const w = 0.25 + 0.75*open;
  softLight(g, x, y, 11*s, rgb, 0.28*a);
  for(const d of [-1, 1]){
    g.fillStyle = rgba(rgb, 0.9*a); g.beginPath(); g.ellipse(x + d*4.4*s*w, y - 2*s, 4.6*s*w, 3.6*s, d*-0.5, 0, TAU); g.fill();
    g.fillStyle = rgba(rgb, 0.7*a); g.beginPath(); g.ellipse(x + d*3*s*w, y + 2.6*s, 2.9*s*w, 2.4*s, d*0.4, 0, TAU); g.fill();
  }
  g.strokeStyle = rgba(NIGHT, 0.8*a); g.lineWidth = 1.2*s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 3.4*s); g.lineTo(x, y + 3.6*s); g.stroke();
}
// ...fluttering round a loop
function flutter(g, ph, a, cx, cy, rx, ry, s, rgb, off){
  const x = cx + rx*Math.sin(TAU*(ph + off)), y = cy + ry*Math.sin(TAU*(2*ph + off*1.7)) + 3*Math.sin(TAU*(6*ph + off));
  flit(g, x, y, s, 0.5 + 0.5*Math.cos(TAU*(17*ph + off)), rgb, a);
}
// A fish leaps out of the water at (x, y), once each time round, and leaves rings.
function leap(g, ph, at, x, y, a, s){
  if(a <= 0.01) return;
  const u = frac(ph - at)/0.2;
  for(const end of [0, 1]){
    const v = frac(ph - at - 0.2*end)/0.24;
    if(v < 1){
      g.strokeStyle = rgba(SKYBLUE, 0.7*a*(1 - v)*Math.min(1, v*6)); g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(x + 40*s*end, y, (4 + 22*v)*s, (1.5 + 5*v)*s, 0, 0, TAU); g.stroke();
    }
  }
  if(u > 0 && u < 1){
    const fx = x + 40*s*u, fy = y - 36*s*Math.sin(Math.PI*u), tip = Math.atan2(-36*Math.PI*Math.cos(Math.PI*u), 40), al = a*Math.min(1, 5*Math.sin(Math.PI*u));
    g.save(); g.translate(fx, fy); g.rotate(tip);
    g.fillStyle = rgba('226,236,255', al); g.beginPath(); g.ellipse(0, 0, 7*s, 2.8*s, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-6*s, 0); g.lineTo(-11*s, -3.6*s); g.lineTo(-11*s, 3.6*s); g.closePath(); g.fill();
    g.restore();
    for(let k = 1; k < 4; k++) dot(g, fx - 8*k*s, fy + 4*k*s, 1.1*s, SKYBLUE, al*(0.6 - 0.14*k));
  }
}
// A little sail boat with a lantern, crossing from x0 to x1 once each time round.
function sailing(g, ph, a, x0, x1, y, s){
  const u = frac(ph + 0.12), al = a*Math.min(1, 3*Math.sin(Math.PI*u));
  if(al <= 0.02) return;
  const x = x0 + (x1 - x0)*u, by = y + 1.4*Math.sin(TAU*3*ph);
  g.fillStyle = rgba(NIGHT, 0.92*al);
  g.beginPath(); g.moveTo(x - 13*s, by); g.lineTo(x + 13*s, by); g.lineTo(x + 8*s, by + 5*s); g.lineTo(x - 8*s, by + 5*s); g.closePath(); g.fill();
  g.fillStyle = rgba('224,230,255', 0.9*al);
  g.beginPath(); g.moveTo(x, by - 20*s); g.lineTo(x + 10*s, by - 2*s); g.lineTo(x, by - 2*s); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(x - 2*s, by - 16*s); g.lineTo(x - 9*s, by - 2*s); g.lineTo(x - 2*s, by - 2*s); g.closePath(); g.fill();
  softLight(g, x + 9*s, by - 3*s, 13*s, WARM, 0.75*al); dot(g, x + 9*s, by - 3*s, 1.6*s, '255,250,224', al);
  for(let j = 0; j < 4; j++){ g.fillStyle = rgba(WARM, 0.4*al*(1 - j/4)); g.fillRect(x + 9*s - (2 + j*2)*s + 2*Math.sin(TAU*(3*ph + j*0.3)), by + (8 + j*4)*s, (4 + j*4)*s, 1.2); }
}
// Curtains of soft light, slowly waving: thin rays side by side, one gradient.
function aurora(g, ph, a, x0, x1, y, h, rgb, off){
  if(a <= 0.01) return;
  const gr = g.createLinearGradient(0, -h*0.55, 0, h*0.55), n = 50, step = (x1 - x0)/n;
  gr.addColorStop(0, rgba(rgb, 0)); gr.addColorStop(0.68, rgba(rgb, 0.34*a)); gr.addColorStop(1, rgba(rgb, 0));
  for(let k = 0; k < n; k++){
    const x = x0 + step*(k + 0.5), wave = y + 12*Math.sin(TAU*(ph + x/240 + off)) + 6*Math.sin(TAU*(2*ph - x/130 + off));
    g.save(); g.fillStyle = gr;
    g.globalAlpha = (0.62 + 0.23*Math.sin(TAU*(x/53 + ph + off)) + 0.15*Math.sin(TAU*(x/31 - 2*ph)))*Math.min(1, 3*Math.sin(Math.PI*(k + 0.5)/n));
    g.translate(x, wave); g.fillRect(-step/2, -h*0.55, step, h*1.1);
    g.restore();
  }
}
// A ribbon of sound flowing along P: a waving line, with beads of light on it.
function soundLine(g, ph, a, P, amp, waves, rgb, width){
  if(a <= 0.01) return;
  const at = u => { const p = along(P, u), w = amp*Math.sin(TAU*(waves*u - 2*ph))*Math.sin(Math.PI*u); return [p[0], p[1] + w]; };
  g.strokeStyle = rgba(rgb, 0.6*a); g.lineWidth = width; g.lineCap = 'round';
  g.beginPath(); for(let k = 0; k <= 36; k++){ const q = at(k/36); g[k ? 'lineTo' : 'moveTo'](q[0], q[1]); } g.stroke();
  for(let j = 0; j < 4; j++){ const u = frac(ph + j/4), q = at(u), al = a*Math.sin(Math.PI*u); softLight(g, q[0], q[1], 9, rgb, 0.7*al); dot(g, q[0], q[1], 1.7, '255,252,236', al); }
}
// Rings of light that spread from (x, y) (flat: how much they are seen side on).
function halos(g, ph, a, x, y, r0, r1, flat, count, rgb, turns){
  if(a <= 0.01) return;
  for(let k = 0; k < count; k++){
    const u = frac(turns*ph + k/count), al = a*(1 - u)*Math.min(1, u*5), r = r0 + (r1 - r0)*u;
    if(al <= 0.01) continue;
    g.strokeStyle = rgba(rgb, 0.55*al); g.lineWidth = 1.6;
    g.beginPath(); g.ellipse(x, y, r, r*flat, 0, 0, TAU); g.stroke();
  }
}
// Specks going round (cx, cy) on a tilted ring, the near side brighter.
function orbit(g, ph, a, cx, cy, rx, ry, tilt, count, rgb){
  if(a <= 0.01) return;
  const c = Math.cos(tilt), s = Math.sin(tilt);
  for(let j = 0; j < count; j++){
    const th = TAU*(ph + j/count), u = rx*Math.cos(th), v = ry*Math.sin(th), near = 0.5 + 0.5*Math.sin(th);
    const x = cx + u*c - v*s, y = cy + u*s + v*c;
    dot(g, x, y, 0.9 + 1.4*near, rgb, a*(0.3 + 0.6*near));
    if(j % 5 === 0) glint(g, x, y, 3 + 3*near, a*near);
  }
}
// A drifting wisp of cloud light.
function wisps(g, ph, a, y, rgb){
  for(let j = 0; j < 2; j++){
    const u = frac(ph + j*0.5), x = -70 + 540*u, al = a*Math.sin(Math.PI*u);
    if(al <= 0.02) continue;
    g.save(); g.translate(0, y + j*16); g.scale(1, 0.24); g.translate(0, -(y + j*16)); softLight(g, x, y + j*16, 88, rgb, 0.3*al); g.restore();
  }
}
// Stars hung on a thread from (x, y), swinging.
function hung(g, ph, a, x, y, len, r, off){
  if(a <= 0.01) return;
  const th = 0.16*Math.sin(TAU*(2*ph + off)), ex = x + len*Math.sin(th), ey = y + len*Math.cos(th);
  g.strokeStyle = rgba(WARM, 0.45*a); g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
  softLight(g, ex, ey + r, r*2.6, WARM, 0.45*a);
  g.strokeStyle = g.fillStyle = rgba('255,236,186', 0.95*a); g.lineWidth = 1; starGlyph(g, ex, ey + r, r); g.fill();
}
const CASSIOPEIA = [[46, 96], [72, 122], [96, 100], [120, 126], [146, 104]];

// Each card's guests, by its name.
const MORE = {
  stars: function(g, ph, m){ const a = m.a;
    aurora(g, ph, a, 0, 400, 150, 60, '120,190,255', 0);
    meteor(g, ph, 0.04, 380, 30, 250, 96, a); meteor(g, ph, 0.52, 40, 24, 190, 96, a);
    fireflies(g, ph, a, 100, 246, 80, 22, 6, WARM); fireflies(g, ph + 0.4, a, 310, 240, 70, 20, 5, WARM);
  },
  bee: function(g, ph, m){ const a = m.a;
    flutter(g, ph, a, 214, 112, 96, 34, 1.5, SKYBLUE, 0.1);
    floaters(g, ph, a, [0, 0, 400, 270], 12, -1, aPetal, PEACH, 1.2);
    birds(g, ph, a, -40, 70, 440, 40, 3, 1.1, '255,250,236');
  },
  ocean: function(g, ph, m){ const a = m.a;
    sailing(g, ph, a, 30, 250, 160, 0.95);
    leap(g, ph, 0.22, 70, 246, a, 1.2); leap(g, ph, 0.68, 286, 268, a, 1);
    birds(g, ph + 0.45, a, 430, 96, -40, 66, 3, 1, '226,236,255');
  },
  butterfly: function(g, ph, m){ const a = m.a;
    flutter(g, ph, a, 126, 150, 62, 40, 1.6, WARM, 0.35); flutter(g, ph, a, 282, 176, 54, 34, 1.2, SKYBLUE, 0.8);
    floaters(g, ph, a, [0, 0, 400, 300], 16, -1, aPetal, '255,214,230', 1.1);
  },
  guitar: function(g, ph, m){ const a = m.a;
    if(a > 0.01) for(let j = 0; j < 7; j++){                                    // the low sun's rays, slowly swaying
      const th = -Math.PI*0.5 + TAU*j/7 + 0.3*Math.sin(TAU*ph), w = 0.09;
      g.fillStyle = rgba('255,230,180', 0.09*a); g.beginPath(); g.moveTo(96, 208); g.lineTo(96 + 230*Math.cos(th - w), 208 + 230*Math.sin(th - w)); g.lineTo(96 + 230*Math.cos(th + w), 208 + 230*Math.sin(th + w)); g.closePath(); g.fill();
    }
    birds(g, ph, a, -40, 86, 440, 40, 5, 1.1, NIGHT);
    floaters(g, ph, a, [150, 40, 250, 190], 5, 1, aNote, '255,232,190', 0.95);
    fireflies(g, ph, a, 320, 246, 70, 18, 5, WARM);
  },
  '01-piano-on-cloud': function(g, ph, m){ const a = m.a;
    floaters(g, ph, a, [58, 30, 180, 170], 5, 1, aNote, '255,222,160', 1);
    floaters(g, ph, a, [20, 10, 380, 230], 12, -1, aSpark, WARM, 1);
    meteor(g, ph, 0.1, 30, 22, 150, 76, a);
    halos(g, ph, a, 196, 176, 24, 150, 0.34, 3, WARM, 2);
    wisps(g, ph, a, 254, '255,206,190');
  },
  '02-candle-on-cloud': function(g, ph, m){ const a = m.a;
    flutter(g, ph, a, 202, 98, 44, 18, 1, '255,232,196', 0); flutter(g, ph, a, 200, 116, 62, 26, 0.8, SKYBLUE, 0.55);
    floaters(g, ph, a, [178, 20, 228, 98], 8, 2, aSpark, '255,190,120', 1);
    halos(g, ph, a, 201, 201, 40, 130, 0.26, 2, WARM, 1);
    meteor(g, ph, 0.3, 40, 26, 150, 84, a);
    wisps(g, ph, a, 256, '226,200,255');
  },
  '03-moonlight-dance': function(g, ph, m){ const a = m.a;
    floaters(g, ph, a, [132, 50, 276, 190], 6, 1, aHeart, PEACH, 1);
    floaters(g, ph, a, [0, 0, 400, 240], 14, -1, aPetal, '255,214,230', 1);
    halos(g, ph, a, 204, 228, 30, 160, 0.14, 3, WARM, 2);
    meteor(g, ph, 0.18, 30, 24, 140, 78, a); meteor(g, ph, 0.66, 384, 30, 290, 92, a);
  },
  '04-rain-on-window': function(g, ph, m){ const a = m.a;
    if(a <= 0.01) return;
    for(let j = 0; j < 2; j++){                                                  // a car goes by in the street: its lamps, out of focus
      const u = frac(ph + j*0.5), x = j ? 460 - 520*u : -60 + 520*u, al = a*Math.sin(Math.PI*u), y = 236 + j*22;
      softLight(g, x, y, 34, j ? '255,150,130' : '255,226,170', 0.55*al); softLight(g, x + (j ? 30 : -30), y, 30, j ? '255,150,130' : '255,226,170', 0.45*al);
    }
    for(let j = 0; j < 16; j++){                                                 // more drops, running down the glass
      const u = frac((1 + j % 2)*ph + j*0.381), x = 14 + 376*frac(j*0.618 + 0.21), y0 = 10 + (j % 2)*136, y = y0 + 122*u*u + 4*u, al = a*Math.min(1, u*6)*Math.min(1, (1 - u)*5);
      if(al <= 0.02) continue;
      g.strokeStyle = rgba('220,232,255', 0.24*al); g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 6 - 14*u); g.lineTo(x, y); g.stroke();
      g.fillStyle = rgba('240,246,255', 0.82*al); g.beginPath(); g.ellipse(x, y, 1.5, 2.3, 0, 0, TAU); g.fill();
    }
    for(let j = 0; j < 7; j++){                                                  // splashes on the sill
      const u = frac(3*ph + j*0.277)/0.5;
      if(u < 1){ g.strokeStyle = rgba('226,236,255', 0.7*a*(1 - u)); g.lineWidth = 1; g.beginPath(); g.ellipse(24 + 352*frac(j*0.618), 284, 2 + 11*u, 0.8 + 3*u, 0, 0, TAU); g.stroke(); }
    }
  },
  '05-record-player-in-the-sky': function(g, ph, m){ const a = m.a;
    halos(g, ph, a, 195, 180, 34, 150, 0.42, 4, WARM, 2);
    floaters(g, ph, a, [232, 30, 346, 172], 5, 1, aNote, '255,222,160', 1);
    floaters(g, ph, a, [20, 10, 380, 220], 10, -1, aSpark, SKYBLUE, 1);
    meteor(g, ph, 0.2, 384, 22, 270, 80, a);
    wisps(g, ph, a, 258, '226,200,255');
  },
  '06-lighthouse-night': function(g, ph, m){ const a = m.a;
    sailing(g, ph, a, 10, 236, 238, 1.15);
    birds(g, ph + 0.3, a, -40, 130, 440, 92, 3, 1.1, '226,232,255');
    meteor(g, ph, 0.6, 130, 14, 244, 68, a);
    leap(g, ph, 0.46, 150, 278, a, 0.9);
  },
  '07-paper-boat-moon-lake': function(g, ph, m){ const a = m.a;
    fireflies(g, ph, a, 62, 164, 66, 20, 7, WARM); fireflies(g, ph + 0.5, a, 336, 166, 62, 20, 7, WARM);
    leap(g, ph, 0.16, 56, 252, a, 1.2); leap(g, ph, 0.62, 312, 270, a, 1);
    meteor(g, ph, 0.04, 30, 18, 140, 74, a); meteor(g, ph, 0.5, 372, 24, 280, 80, a);
    floaters(g, ph, a, [20, 196, 380, 296], 7, 1, aLantern, '255,190,120', 0.95);
  },
  '08-hot-air-balloon-dusk': function(g, ph, m){ const a = m.a;
    birds(g, ph, a, -50, 240, 450, 208, 5, 1.1, NIGHT);
    floaters(g, ph, a, [160, 196, 216, 300], 8, -1, aPetal, '255,226,170', 0.9);
    floaters(g, ph, a, [26, 60, 110, 290], 2, 1, aBalloon, WARM, 1.15);
    wisps(g, ph, a, 262, '255,224,210');
    meteor(g, ph, 0.4, 376, 16, 288, 58, a);
  },
  '09-telescope-milky-way': function(g, ph, m){ const a = m.a;
    meteor(g, ph, 0.05, 250, 20, 384, 96, a); meteor(g, ph, 0.56, 24, 70, 132, 148, a);
    { const u = frac(ph + 0.2), al = a*Math.sin(Math.PI*u), x = -10 + 420*u, y = 118 - 76*u;   // a satellite, steady, going over
      for(let k = 0; k < 5; k++) dot(g, x - k*6, y + k*1.1, 1.8 - k*0.28, SKYBLUE, al*(1 - k/5)); softLight(g, x, y, 9, SKYBLUE, 0.6*al); }
    fireflies(g, ph, a, 78, 252, 70, 18, 7, '214,255,190'); fireflies(g, ph + 0.3, a, 338, 254, 56, 18, 5, '214,255,190');
  },
  '10-fireflies-in-a-jar': function(g, ph, m){ const a = m.a;
    floaters(g, ph, a, [14, 190, 386, 296], 16, 1, aSpark, '255,236,150', 1.1);
    fireflies(g, ph, a, 200, 176, 96, 62, 7, '255,236,150');
    meteor(g, ph, 0.36, 40, 20, 156, 78, a);
    halos(g, ph, a, 200, 190, 40, 120, 0.9, 2, '255,236,160', 1);
  },
  '11-violin-on-cloud': function(g, ph, m){ const a = m.a;
    soundLine(g, ph, a, [[228, 196], [276, 178], [308, 138], [346, 118], [392, 78]], 11, 2.2, WARM, 1.6);
    soundLine(g, ph + 0.5, a, [[150, 140], [112, 160], [78, 138], [44, 152], [6, 122]], 10, 2, LILAC, 1.4);
    floaters(g, ph, a, [120, 40, 214, 150], 4, 1, aHeart, PEACH, 0.85);
    floaters(g, ph, a, [20, 10, 380, 220], 10, -1, aSpark, WARM, 1);
    meteor(g, ph, 0.45, 372, 20, 262, 74, a);
    wisps(g, ph, a, 262, '226,200,255');
  },
  '12-shooting-star-mountains': function(g, ph, m){ const a = m.a;
    aurora(g, ph, a, 0, 400, 74, 74, '130,230,220', 0); aurora(g, ph, a, 0, 400, 100, 58, '180,160,255', 0.4);
    birds(g, ph + 0.5, a, 440, 176, -40, 140, 5, 1, NIGHT);
    meteor(g, ph, 0.08, 40, 18, 176, 74, a); meteor(g, ph, 0.72, 196, 12, 96, 66, a);
    floaters(g, ph, a, [10, 228, 390, 296], 9, 1, aSpark, WARM, 0.9);
  },
  '13-cassette-ribbon': function(g, ph, m){ const a = m.a;
    soundLine(g, ph, a, [[74, 150], [54, 128], [32, 142], [14, 108], [0, 118]], 9, 2, SKYBLUE, 1.5);
    soundLine(g, ph + 0.3, a, [[222, 176], [262, 172], [306, 188], [350, 166], [398, 176]], 10, 2.4, WARM, 1.6);
    floaters(g, ph, a, [64, 16, 196, 108], 4, 1, aNote, '255,222,160', 1);
    meteor(g, ph, 0.25, 30, 16, 142, 64, a);
    orbit(g, ph, a, 150, 156, 112, 34, -0.24, 22, WARM);
  },
  '14-hourglass-stars': function(g, ph, m){ const a = m.a;
    orbit(g, ph, a, 200, 154, 112, 30, -0.22, 30, WARM);
    orbit(g, 1 - ph, a, 200, 150, 92, 22, 0.3, 18, SKYBLUE);
    meteor(g, ph, 0.14, 30, 30, 134, 86, a); meteor(g, ph, 0.64, 388, 92, 300, 140, a);
    floaters(g, ph, a, [20, 10, 380, 230], 10, -1, aSpark, WARM, 1);
  },
  '15-paper-boat-clouds': function(g, ph, m){ const a = m.a;
    floaters(g, ph, a, [240, 40, 386, 250], 5, 1, aLantern, '255,190,120', 1);
    floaters(g, ph, a, [14, 60, 92, 220], 3, 1, aLantern, '255,190,120', 0.8);
    leap(g, ph, 0.2, 290, 256, a, 1.2); leap(g, ph, 0.7, 34, 268, a, 1);
    meteor(g, ph, 0.42, 36, 24, 152, 74, a);
    wisps(g, ph, a, 266, '255,214,220');
  },
  '16-glowing-balloons': function(g, ph, m){ const a = m.a;
    floaters(g, ph, a, [20, 24, 380, 300], 9, 1, aBalloon, WARM, 1.1);
    floaters(g, ph, a, [0, 0, 400, 260], 18, -1, aPetal, '255,226,190', 0.75);
    meteor(g, ph, 0.33, 24, 18, 136, 66, a);
  },
  '17-night-train-viaduct': function(g, ph, m){ const a = m.a, x = -26 + 52*sstep(0.04, 0.96, m.w);
    if(a > 0.01) for(let j = 0; j < 8; j++){                                     // its steam, rolling up and back
      const u = frac(2*ph + j/8), al = a*(1 - u)*Math.min(1, u*6);
      softLight(g, 243 + x - 92*u, 140 - 34*u - 4*Math.sin(TAU*(u + j*0.3)), 5 + 17*u, '232,228,255', 0.5*al);
    }
    if(a > 0.01){ const bx = 251 + x, gr = g.createLinearGradient(bx, 154, bx + 90, 154); gr.addColorStop(0, rgba(WARM, 0.45*a)); gr.addColorStop(1, rgba(WARM, 0));
      g.fillStyle = gr; g.beginPath(); g.moveTo(bx, 153); g.lineTo(bx + 90, 142); g.lineTo(bx + 90, 168); g.closePath(); g.fill(); }   // the lamp's beam ahead of it
    birds(g, ph, a, -40, 76, 440, 104, 4, 0.95, '214,214,255');
    fireflies(g, ph, a, 62, 232, 58, 30, 6, WARM); fireflies(g, ph + 0.5, a, 340, 236, 52, 30, 6, WARM);
    meteor(g, ph, 0.12, 60, 14, 176, 72, a); meteor(g, ph, 0.62, 300, 22, 208, 76, a);
  },
  '18-lamp-post-meteors': function(g, ph, m){ const a = m.a;
    fireflies(g, ph, a, 196, 244, 160, 26, 10, WARM);
    floaters(g, ph, a, [0, 0, 400, 270], 10, -1, aLeaf, '255,206,140', 1);
    meteor(g, ph, 0.06, 254, 80, 176, 126, a, 40); meteor(g, ph, 0.4, 390, 70, 296, 124, a, 40); meteor(g, ph, 0.74, 210, 14, 130, 62, a, 40);
    halos(g, ph, a, 107, 232, 14, 92, 0.2, 3, WARM, 1);
  },
  '19-lone-tree-galaxy': function(g, ph, m){ const a = m.a;
    fireflies(g, ph, a, 199, 228, 78, 34, 10, WARM);
    floaters(g, ph, a, [150, 222, 252, 292], 7, -1, aLeaf, '255,196,160', 0.9);
    floaters(g, ph, a, [20, 180, 380, 262], 10, 1, aSpark, LILAC, 0.9);
    meteor(g, ph, 0.14, 30, 46, 152, 108, a); meteor(g, ph, 0.58, 390, 150, 284, 204, a);
  },
  '20-telescope-constellation': function(g, ph, m){ const a = m.a, run = (CASSIOPEIA.length - 1)*sstep(0.24, 0.9, m.w);
    if(a > 0.01){
      const sweep = 0.11*Math.sin(TAU*ph), th = -2.05 + sweep, gr = g.createLinearGradient(250, 160, 250 + 130*Math.cos(th), 160 + 130*Math.sin(th));
      gr.addColorStop(0, rgba(WARM, 0.34*a)); gr.addColorStop(1, rgba(WARM, 0));                    // the glass searches the sky
      g.fillStyle = gr; g.beginPath(); g.moveTo(250, 160); g.lineTo(250 + 140*Math.cos(th - 0.12), 160 + 140*Math.sin(th - 0.12)); g.lineTo(250 + 140*Math.cos(th + 0.12), 160 + 140*Math.sin(th + 0.12)); g.closePath(); g.fill();
      if(run > 0){                                                                                   // a second constellation draws itself
        g.strokeStyle = rgba(SKYBLUE, 0.85*a); g.lineWidth = 1.8; g.lineCap = 'round';
        g.beginPath(); g.moveTo(CASSIOPEIA[0][0], CASSIOPEIA[0][1]);
        for(let j = 0; j < CASSIOPEIA.length - 1 && j < run; j++){ const b = CASSIOPEIA[j], c = CASSIOPEIA[j + 1], f = Math.min(1, run - j); g.lineTo(b[0] + (c[0] - b[0])*f, b[1] + (c[1] - b[1])*f); }
        g.stroke();
      }
      CASSIOPEIA.forEach((q, j) => { const s = swell(ph + j/5 + 0.3); glint(g, q[0], q[1], 3 + 5*s, a*(0.35 + 0.6*s)); });
    }
    meteor(g, ph, 0.7, 388, 40, 300, 112, a);
    fireflies(g, ph, a, 322, 262, 66, 20, 7, WARM);
  },
  '21-paper-plane-stars': function(g, ph, m){ const a = m.a;
    for(const [off, y, s, dip] of [[0.15, 74, 0.55, 26], [0.62, 216, 0.75, -22]]){                   // two more planes pass
      const u = frac(ph + off), al = a*Math.min(1, 3*Math.sin(Math.PI*u)), x = -40 + 480*u, py = y + dip*Math.sin(TAU*u);
      if(al <= 0.02) continue;
      for(let k = 1; k <= 7; k++){ const v = u - k*0.022; dot(g, -40 + 480*v, y + dip*Math.sin(TAU*v) + 2, 1.5*s + 0.5, WARM, al*(0.7 - k*0.085)); }
      g.save(); g.translate(x, py); g.rotate(Math.atan2(dip*TAU*Math.cos(TAU*u), 480)); g.scale(s, s);
      g.fillStyle = rgba('255,244,228', 0.95*al); g.beginPath(); g.moveTo(24, 0); g.lineTo(-18, -11); g.lineTo(-8, 0); g.closePath(); g.fill();
      g.fillStyle = rgba('214,200,226', 0.95*al); g.beginPath(); g.moveTo(24, 0); g.lineTo(-8, 0); g.lineTo(-14, 9); g.closePath(); g.fill();
      g.restore();
    }
    meteor(g, ph, 0.36, 60, 20, 180, 80, a);
    floaters(g, ph, a, [20, 10, 380, 200], 10, -1, aSpark, WARM, 1);
  },
  '22-moon-swing': function(g, ph, m){ const a = m.a;
    hung(g, ph, a, 160, 78, 62, 8, 0); hung(g, ph, a, 229, 90, 40, 6, 0.3); hung(g, ph, a, 156, 62, 118, 5, 0.6);
    floaters(g, ph, a, [150, 90, 240, 250], 12, -1, aSpark, WARM, 0.9);
    meteor(g, ph, 0.22, 36, 22, 134, 82, a); meteor(g, ph, 0.68, 386, 70, 292, 136, a);
    wisps(g, ph, a, 254, '255,206,200');
  },
  // (the five by the forest pond are calm ones: a few slow fireflies, and no more)
  '23-paper-boat-dock': function(g, ph, m){ warmFlies(g, ph, m.a, [[90, 226, 50, 18, 2], [326, 190, 34, 18, 2]]); },
  '24-stone-arch': function(g, ph, m){ warmFlies(g, ph, m.a, [[200, 200, 40, 24, 2], [60, 226, 30, 18, 1], [338, 236, 30, 18, 1]]); },
  '25-lantern-pond': function(g, ph, m){ warmFlies(g, ph, m.a, [[60, 210, 34, 20, 2], [338, 214, 34, 20, 2]]); },
  '26-observatory': function(g, ph, m){ warmFlies(g, ph, m.a, [[140, 224, 34, 18, 2], [300, 240, 36, 20, 3]]); },
  '27-lantern-bridge': function(g, ph, m){ warmFlies(g, ph, m.a, [[172, 214, 30, 14, 1], [290, 226, 30, 18, 2], [60, 220, 30, 18, 1]]); },
  '29-whale-moon-bay': function(g, ph, m){ warmFlies(g, ph, m.a, [[66, 204, 34, 20, 2], [362, 200, 26, 16, 1]]); },
  // the last ride: its snow, three depths, slow; after a drop, more of it for a while (fewer flakes on a phone)
  '28-last-ride': function(g, ph, m, c){ const a = m.a, small = !!(c && c.bg && c.bg.width <= 400);
    if(a <= 0.01) return;
    const heavy = m.drop >= 0 ? sstep(0, 1.5, m.drop)*(1 - sstep(6, NOWLIGHT.MOMENT.DROP_S, m.drop)) : 0;
    const more = heavy*30;
    let j = 0;
    for(const f of SNOW){
      if(small && f.small) continue;
      let al = a*f.a;
      if(f.extra){ al *= clamp01(more - j++); if(al <= 0.01) continue; }
      const u = frac(ph + f.p), y = f.y + f.fall*u, x = f.x + 5*u + f.w*Math.sin(TAU*(u + f.q));
      dot(g, x, y, f.s, '236,238,255', al*Math.min(1, u*8)*Math.min(1, (1 - u)*8));
    }
  },
};

// The light lands on a card: its lines draw themselves over the picture, t
// seconds after it did. How far the drawing has got, and how bright it is: it
// comes up softly, holds, and fades. (The frame's shader draws it, in one of
// ARRIVE's styles: a pen along the strokes, from one side, out from the heart,
// poured from the top, dust gathering, a bead running the strokes.)
// d: how long this drawing takes (smartLines chooses it).
function traceAt(t, d){ return t >= 0 ? sstep(0, 1, t/(d || NOWLIGHT.ARRIVE.DRAW_S)) : 0; }
function goldAt(t, d){ const A = NOWLIGHT.ARRIVE, end = (d || A.DRAW_S) + A.HOLD; return t >= 0 ? sstep(0, 0.5, t)*(1 - sstep(end, end + A.FADE_S, t)) : 0; }
// How the next drawing goes, from what the song is doing as the light lands.
// s: { bpm (0: none), pace (the light's frames a second; 0: still), warm (the
// song has been read), energy (how big it is just now, 0..1), phrase: null, or
// { next: seconds till a sung line starts (-1: none), len: its length, left:
// seconds left of the line being sung }, turn: how many landings before this }.
// Returns { wait, draw, style, gold }.
function smartLines(s){
  const A = NOWLIGHT.ARRIVE, turn = s.turn || 0, p = s.phrase;
  let draw = s.bpm > 0 ? A.BEATS*60/s.bpm : A.DRAW_S, wait = 0;
  if(p && p.next >= 0 && p.next <= A.WAIT_S && p.len > 0){ wait = p.next; draw = p.len; }   // a line is about to start: drawn with it
  else if(p && p.left >= A.DRAW[0]) draw = p.left;                                          // one is being sung: finished as it ends
  draw = Math.max(A.DRAW[0], Math.min(A.DRAW[1], draw));
  if(s.pace > 0){ const room = A.SHARE*NOWLIGHT.STORY/s.pace; draw = Math.max(1.2, Math.min(draw, room - A.HOLD - wait)); }   // a fast song leaves the card time for its story
  const loud = s.energy >= A.LOUD, list = loud ? A.WARM : A.CALM;
  return { wait: wait, draw: draw, style: s.warm ? list[turn % list.length] : turn % A.STYLES, gold: s.warm ? A.GOLD[loud ? 1 : 0] : (A.GOLD[0] + A.GOLD[1])/2 };
}
// While its lines draw, a card holds the pose they were drawn from (its loop and
// its story at the start), so nothing is seen twice; then it eases into motion.
// move: how fast its loop goes, t seconds after the light landed. storyFrom: its
// story, s along its way, told from where it was when the holding ended.
function moveAt(t, d){ const A = NOWLIGHT.ARRIVE, end = (d || A.DRAW_S) + A.HOLD; return t >= 0 ? sstep(end, end + A.FADE_S, t) : 0; }
function storyFrom(s, from){ return clamp01((s - from)/Math.max(0.05, 1 - from)); }
// A painted scene's lines are of it at rest. Where a part of it moves (the
// waves, the bee, the butterfly), only the still part is drawn on: from this
// height to that one (0 the card's bottom, 1 its top). (The bee is drawn just
// above its flower, not on itself, so it is left out.)
const STILL_PART = { bee: [-1, 0.43] };
for(const k in MORE) if(ALIVE[k]) ALIVE[k].more = MORE[k];

const NO_CUT = {};
// A picture card at the moment m. pic: its picture (4:3); alive: its entry in
// ALIVE, or none; cut: its layers (cutOut), or none.
function paintCard(g, pic, alive, cut, ph, m){
  m = m || STILL;
  if(!alive) return paintPhoto(g, pic, ph, m);
  const c = cut || NO_CUT;
  g.save();
  if(alive.zoom){ const near = sstep(0, 1, m.w), z = 1 + alive.zoom*near; g.translate(200, 150 - (alive.rise || 0)*near); g.scale(z, z); g.translate(-200, -150); }
  const lean = deepen(g, m);
  if(c !== NO_CUT) c.near = NOWLIGHT.DEPTH.NEAR*lean;
  g.drawImage(c.bg || pic, 0, 0, 400, 300);
  alive.paint(g, ph, m, c, c.bg || pic);
  if(m.a > 0.01){
    if(alive.more) alive.more(g, m.gph === undefined ? ph : m.gph, m, c);
    sparkle(g, m.pops, m.a);
    g.save(); g.translate(NOWLIGHT.DEPTH.MOTES*lean, 0); motes(g, NEAR_MOTES, ph, '255,236,214', NOWLIGHT.DEPTH.MOTE_LEVEL*m.a); g.restore();
  }
  g.restore();
}
// The depth's base: the whole card a touch nearer as it comes alive, the far
// layer leaning one way. Returns how far the card leans (-1..1, 0 when still).
function deepen(g, m){
  const D = NOWLIGHT.DEPTH, lean = Math.max(-1, Math.min(1, (m.tilt || 0)))*m.a, z = 1 + D.ZOOM*m.a;
  if(z !== 1){ g.translate(200, 150); g.scale(z, z); g.translate(-200 - D.BACK*lean, -150); }
  return lean;
}
// A card cut in two for its story. pic: its picture, a canvas. Returns
// { fg, bg, box }: the thing (cropped to its box, see-through round it), and
// the picture without it (where it was, filled from what is beside it: row by
// row if cut.rows, else from all round; cut.back(doc, bg, its context) may mend
// that further; cut.wide takes the whole box along with the thing). Browser only.
function cutOut(doc, pic, cut){
  const W = pic.width, H = pic.height, s = W/400, sy = H/300;
  const mk = (w, h, read) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', read ? { willReadFrequently: true } : undefined)]; };
  const b = cut.box, bx = Math.max(0, Math.floor(b[0]*s)), by = Math.max(0, Math.floor(b[1]*sy)), bw = Math.min(W, Math.ceil(b[2]*s)) - bx, bh = Math.min(H, Math.ceil(b[3]*sy)) - by;
  // the matte: what is cut out, as opacity
  const [mc, mg] = mk(W, H, !!(cut.dark || cut.light));
  mg.save(); mg.setTransform(s, 0, 0, sy, 0, 0); mg.fillStyle = '#fff'; cut.draw(mg); mg.restore();
  if(cut.dark || cut.light){                               // ...of that, only what is dark (light: only what is bright)
    const [, rg] = mk(bw, bh, true);
    rg.drawImage(pic, bx, by, bw, bh, 0, 0, bw, bh);
    const src = rg.getImageData(0, 0, bw, bh).data, im = mg.getImageData(bx, by, bw, bh), d = im.data;
    for(let k = 0; k < d.length; k += 4){ const l = 0.299*src[k] + 0.587*src[k + 1] + 0.114*src[k + 2]; d[k + 3] = Math.round(d[k + 3]*(cut.light ? sstep(cut.light[0], cut.light[1], l) : 1 - sstep(cut.dark[0], cut.dark[1], l))); }
    mg.putImageData(im, bx, by);
  }
  if(cut.solid){ mg.save(); mg.setTransform(s, 0, 0, sy, 0, 0); mg.fillStyle = '#fff'; cut.solid(mg); mg.restore(); }   // ...and all of these, however bright
  const [fg, fgc] = mk(bw, bh);
  fgc.drawImage(pic, bx, by, bw, bh, 0, 0, bw, bh);
  fgc.globalCompositeOperation = 'destination-in';
  if(cut.wide) for(const [x, y, e] of [[bw, 0, cut.wide*s/bw], [0, bh, cut.wide*sy/bh]]){   // (the whole box, soft for so much at its edges: what is mended lies wholly under it)
    const gr = fgc.createLinearGradient(0, 0, x, y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(e, '#000'); gr.addColorStop(1 - e, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); fgc.fillStyle = gr; fgc.fillRect(0, 0, bw, bh);
  } else fgc.drawImage(mc, bx, by, bw, bh, 0, 0, bw, bh);
  const [bg, bgc] = mk(W, H);
  bgc.drawImage(pic, 0, 0);
  bgc.globalCompositeOperation = 'destination-out';
  bgc.drawImage(mc, 0, 0);
  const grow = (cut.grow || 0)*s;
  if(grow) for(let k = 0; k < 8; k++) bgc.drawImage(mc, Math.cos(k*Math.PI/4)*grow, Math.sin(k*Math.PI/4)*grow);
  // ...filled from what is next to it (a patch a little larger than the hole is healed by itself, so the far parts of the picture do not tint it)
  const pad = Math.ceil(grow + 7*s), hx = Math.max(0, bx - pad), hy = Math.max(0, by - pad), hw = Math.min(W, bx + bw + pad) - hx, hh = Math.min(H, by + bh + pad) - hy;
  const [patch, pc] = mk(hw, hh, !!cut.rows);
  pc.drawImage(bg, hx, hy, hw, hh, 0, 0, hw, hh);
  if(cut.rows) fillRows(pc, hw, hh, Math.max(2, Math.round(3*s)), Math.max(2, Math.round((cut.rows === true ? 3 : cut.rows)*sy)));
  heal(doc, patch);
  bgc.globalCompositeOperation = 'destination-over'; bgc.drawImage(patch, hx, hy);
  if(cut.back) cut.back(doc, bg, bgc);                     // ...and what the card itself has to lay there
  mc.width = mc.height = patch.width = patch.height = 0;
  return { fg: fg, bg: bg, box: [bx/s, by/sy, (bx + bw)/s, (by + bh)/sy] };
}
// A card's own lights, lifted out of it: what is warm or teal and
// brighter than what is round it, inside glow.draw's shapes. Returns
// { sharp, soft, box }: they themselves, and a small copy of them that is a
// soft halo drawn large. Browser only.
function glowOut(doc, pic, glow){
  const s = pic.width/400, sy = pic.height/300, b = glow.box, w = Math.round((b[2] - b[0])*s), h = Math.round((b[3] - b[1])*sy);
  const mk = (cw, ch, read) => { const c = doc.createElement('canvas'); c.width = cw; c.height = ch; return [c, c.getContext('2d', read ? { willReadFrequently: true } : undefined)]; };
  const [read, g] = mk(w, h, true), [mc, mg] = mk(w, h, true), [sharp, sg] = mk(w, h);
  g.drawImage(pic, b[0]*s, b[1]*sy, w, h, 0, 0, w, h);
  mg.setTransform(s, 0, 0, sy, -b[0]*s, -b[1]*sy); mg.fillStyle = '#fff'; glow.draw(mg);
  const tw = Math.max(1, Math.round(w/(10*s))), th = Math.max(1, Math.round(h/(10*sy))), [tiny, tg] = mk(tw, th), [round, rg] = mk(w, h, true);
  tg.imageSmoothingEnabled = rg.imageSmoothingEnabled = true; tg.imageSmoothingQuality = 'high'; tg.drawImage(read, 0, 0, tw, th); rg.drawImage(tiny, 0, 0, w, h);   // what is round each place, on the whole
  const im = g.getImageData(0, 0, w, h), d = im.data, m = mg.getImageData(0, 0, w, h).data, o = rg.getImageData(0, 0, w, h).data;
  for(let k = 0; k < d.length; k += 4){                    // (brighter than that, and warm or teal: a light, not lit stone)
    const warm = sstep(4, 34, d[k] - o[k])*sstep(22, 52, d[k] - d[k + 2]), teal = sstep(6, 36, d[k + 1] - o[k + 1])*sstep(10, 40, d[k + 2] - d[k]);
    d[k + 3] = Math.round(m[k + 3]*Math.max(warm, teal));
    const lift = 235/Math.max(60, d[k], d[k + 1], d[k + 2]); d[k] *= lift; d[k + 1] *= lift; d[k + 1] *= 1 - 0.14*warm; d[k + 2] *= lift*(1 - 0.5*warm);   // its own colour at its full light, the gold a little warmer
  }
  tiny.width = tiny.height = round.width = round.height = 0;
  g.putImageData(im, 0, 0); sg.drawImage(read, 0, 0);       // (kept on a canvas that is not read from: Safari draws one that is slowly)
  let from = sharp, cw = w, ch = h;                        // halved and halved again, so nothing of it is skipped
  for(let cut = pic.width > 400 ? 3 : 2; cut > 0; cut--){
    cw = Math.max(1, Math.round(cw/2)); ch = Math.max(1, Math.round(ch/2));
    const [half, hg] = mk(cw, ch); hg.imageSmoothingEnabled = true; hg.drawImage(from, 0, 0, cw, ch);
    if(from !== sharp) from.width = from.height = 0;
    from = half;
  }
  mc.width = mc.height = read.width = read.height = 0;
  return { sharp: sharp, soft: from, box: b };
}
function insideBox(b, p){ return p.x >= b[0] && p.x <= b[2] && p.y >= b[1] && p.y <= b[3]; }
// Fills what is see-through in a canvas row by row: across each row, from the
// colour at the hole's left to the colour at its right. For a thing that lay on
// water or in a sky, whose colours run level: the horizon stays a line, the
// water under it stays dark (healing from all round would grey them together,
// and leave the thing's ghost). k: how many pixels each side is read from;
// soft: how far up and down the fill is then smoothed (more for a bank of
// cloud, which has no level lines to keep: it becomes a mist). What has no
// side to read from is left for heal().
function fillRows(g, w, h, k, soft){
  const im = g.getImageData(0, 0, w, h), d = im.data, filled = new Uint8Array(w*h);
  const side = (y, x, step) => {                           // the mean of the k whole pixels from x on, going step
    let r = 0, gr = 0, b = 0, c = 0;
    for(let j = 0; j < k; j++){ const xx = x + j*step; if(xx < 0 || xx >= w) break; const o = (y*w + xx)*4; if(d[o + 3] < 250) break; r += d[o]; gr += d[o + 1]; b += d[o + 2]; c++; }
    return c ? [r/c, gr/c, b/c] : null;
  };
  for(let y = 0; y < h; y++){
    let x = 0;
    while(x < w){
      if(d[(y*w + x)*4 + 3] >= 250){ x++; continue; }
      let x1 = x; while(x1 < w && d[(y*w + x1)*4 + 3] < 250) x1++;
      const A = side(y, x - 1, -1), B = side(y, x1, 1), L = A || B, R = B || A;
      if(L) for(let xx = x; xx < x1; xx++){
        const o = (y*w + xx)*4, t = (xx - x + 0.5)/(x1 - x), a = d[o + 3]/255;
        for(let c = 0; c < 3; c++) d[o + c] = d[o + c]*a + (L[c] + (R[c] - L[c])*t)*(1 - a);
        d[o + 3] = 255; filled[y*w + xx] = 1;
      }
      x = x1;
    }
  }
  const src = new Uint8ClampedArray(d);                    // ...then smoothed up and down, so no row stands out as a streak
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
    if(!filled[y*w + x]) continue;
    let r = 0, gr = 0, b = 0, c = 0;
    for(let j = -soft; j <= soft; j++){ const yy = y + j; if(yy < 0 || yy >= h || !filled[yy*w + x]) continue; const o = (yy*w + x)*4; r += src[o]; gr += src[o + 1]; b += src[o + 2]; c++; }
    const o = (y*w + x)*4; d[o] = r/c; d[o + 1] = gr/c; d[o + 2] = b/c;
  }
  g.putImageData(im, 0, 0);
}
// Fills what is see-through in a canvas from what is round it: the picture is
// made smaller and smaller (each time a hole's edge creeps inward), and the
// small ones are laid back under the large, the smallest first. Soft, and
// right at a hole's edge, which is what shows when the thing over it moves.
function heal(doc, c){
  const levels = [c];
  let w = c.width, h = c.height;
  while(w > 1 || h > 1){
    w = Math.max(1, Math.ceil(w/2)); h = Math.max(1, Math.ceil(h/2));
    const d = doc.createElement('canvas'); d.width = w; d.height = h;
    const g = d.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(levels[levels.length - 1], 0, 0, w, h);
    levels.push(d);
  }
  for(let i = levels.length - 2; i >= 0; i--){
    const g = levels[i].getContext('2d');
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.imageSmoothingEnabled = true;
    g.drawImage(levels[i + 1], 0, 0, levels[i].width, levels[i].height);
    g.restore();
  }
  const g = c.getContext('2d');                            // what is still a little see-through is closed with itself
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over';
  for(let k = 0; k < 3; k++) g.drawImage(c, 0, 0);
  g.restore();
  for(let i = 1; i < levels.length; i++) levels[i].width = levels[i].height = 0;
}

// ---- The picture cards' neon lines ---------------------------------------------------
// What a picture card to come shows: its main shapes only, traced by hand over
// the painting (no stars, no dust, no bokeh), in the card's own 400 x 300.
// A stroke is a string of points "x,y x,y ...": a smooth line through them;
// begun with L: straight from point to point; with O: an oval, "O cx,cy rx,ry"
// (one radius: a circle). They are listed in the order they are drawn in.
// A card with none here (one added later) has its picture's strongest edges.
function moonLines(outer, inner){ return [outer, inner]; }
const MOON_R = moonLines('309,43 321,50 328,65 322,79 309,86 296,84 287,76', '287,76 300,75 311,66 314,55 309,43');   // the Moon four of the paintings share
function balloonLines(list){
  const out = [];
  for(const b of list){
    const x = b[0], y = b[1], rx = +(b[2]*0.9).toFixed(1), ry = +(b[2]*1.08).toFixed(1), k = y + ry;
    out.push('O ' + x + ',' + y + ' ' + rx + ',' + ry);
    if(b[2] > 9 && k + 18 <= 306) out.push(x + ',' + k.toFixed(1) + ' ' + (x - 2.5) + ',' + (k + 9).toFixed(1) + ' ' + (x + 1) + ',' + (k + 18).toFixed(1));
  }
  return out;
}
function archLines(list){                                  // [x0, x1, foot] of each arch of the viaduct
  return list.map(a => { const x0 = a[0], x1 = a[1], f = a[2], m = (x0 + x1)/2; return x0 + ',' + f + ' ' + x0 + ',182 ' + (x0 + 6) + ',172 ' + m + ',168.5 ' + (x1 - 6) + ',172 ' + x1 + ',182 ' + x1 + ',' + f; });
}
// the two trees the forest pond's cards stand between, and the far shore
const FOREST = ['40,0 44,40 49,75 45,110 36,140 18,160 0,167', '88,18 80,50 72,76 67,110 63,140 70,164 88,178 106,188', '73,66 95,49 118,35 142,24 167,17', '353,20 366,55 372,90 377,132 388,155 400,167', '334,62 344,85 352,106 356,139 347,166 323,177 299,193', '333,57 318,47 303,43 278,26'];
const FAR_SHORE = ['108,170 135,166 160,172 190,171', '252,172 280,168 310,166'];
const LANTERN = (x, y, k) => ['L ' + [[-4, 5], [-5, -4], [5, -4], [4, 5], [-4, 5]].map(p => (x + p[0]*k) + ',' + (y + p[1]*k)).join(' '), 'L ' + [[-6.5, -4], [0, -9], [6.5, -4], [-6.5, -4]].map(p => (x + p[0]*k) + ',' + (y + p[1]*k)).join(' ')];
const PAPER_LANTERN = (x, y, w, h) => ['L ' + [[-0.5, -0.32], [-0.3, -0.48], [0, -0.5], [0.3, -0.48], [0.5, -0.32], [0.36, 0.45], [0, 0.5], [-0.36, 0.45], [-0.5, -0.32]].map(p => (x + p[0]*w).toFixed(1) + ',' + (y + p[1]*h).toFixed(1)).join(' ')];
const LINES = {
  '01-piano-on-cloud': [
    '163,120 192,92 220,65', '220,65 237,62 253,64', '253,64 240,80 250,88 270,93 276,103 266,114 248,124 236,128', 'L 212,82 240,146',
    'L 150,135 155,120 196,125 198,142 150,135', 'L 125,147 125,133 150,133', '198,132 240,128 268,129 282,134 283,158 264,164 244,176 232,189 212,190 188,188',
    'L 125,147 200,164 188,175 110,156 125,147', 'L 110,156 110,166 188,188 188,175', 'L 117,156 190,174',
    'L 133,174 135,208 141,208 142,178', 'L 208,190 210,232 218,232 221,188', 'L 259,167 260,202 267,202 268,165', 'L 167,185 168,218 178,219 180,188', 'L 160,221 188,222',
    '56,222 66,202 92,188 112,188 128,196', '272,188 292,180 312,190 330,204 348,226 338,240 312,244 296,258 272,262 248,272 216,278 188,276 166,264 140,266 118,262 102,250 82,246 62,234 56,222',
    '92,222 112,208 134,214', '150,248 178,234 200,244', '226,236 250,222 276,230',
    '314,38 328,42 334,58 329,73 314,81 300,80 294,73', '294,73 307,73 317,64 320,51 314,38'],
  '02-candle-on-cloud': [
    '200,95 196,107 195,118 200,125 205,119 204,107 200,95', 'L 200,125 200,132', 'O 200,134 16,4', 'L 184,134 184,198', 'L 216,134 216,198', 'O 199,201 45,10',
    '88,252 97,240 117,230 122,215 137,203 154,200', '244,206 247,230 272,231 307,239 322,252 312,265 282,268 242,264 212,266 187,265 167,260 157,266 127,268 92,265 88,252',
    '122,215 142,217 157,228', '167,260 165,245 180,240 196,246', '247,230 232,236 226,250',
    '205,90 219,72 240,60 263,52 286,40',
    '326,36 338,43 342,57 337,71 322,78 309,75 300,66', '300,66 315,67 325,59 328,47 326,36'],
  '03-moonlight-dance': [
    'O 184,154.5 6.5', 'O 216,158 6', 'O 222,155.5 3',
    'L 177,165 191,165 189,195 179,195 177,165', 'L 190,166 200,151 202,142', 'L 177,166 173,183 176,197', 'L 180,195 175,230', 'L 186,195 192,228',
    'L 214,168 204,145 202,142', 'L 214,170 193,176', 'L 212,166 220,167 219,184', '219,184 228,201 236,214 244,221', '244,221 228,227 210,228 192,226', '192,226 204,211 213,193 214,170',
    'O 200,143 66.5',
    '0,244 60,233 130,226 200,224 270,226 340,233 400,244'],
  '04-rain-on-window': [
    'L 11,11 196,11 196,136 11,136 11,11', 'L 205,11 390,11 390,136 205,136 205,11', 'L 11,145 196,145 196,279 11,279 11,145', 'L 205,145 390,145 390,279 205,279 205,145',
    'O 309,56 21',
    '37,14 35,50 39,82 36,108', 'O 36,111 2.5', '122,30 124,60 120,92', 'O 120,95 2.5', '162,80 159,108 163,126', 'O 163,129 2', '240,14 243,44 239,80 242,100', 'O 242,103 2.5',
    '352,40 349,70 353,102', 'O 353,105 2', '66,150 69,190 65,232', 'O 65,235 2.5', '150,160 147,190 151,216 148,240', 'O 148,243 2.5', '236,156 239,190 235,214', 'O 235,217 2',
    '332,150 330,186 334,220 331,248', 'O 331,251 2.5'],
  '05-record-player-in-the-sky': [
    'L 144,174 263,174 283,201 123,201 144,174', 'L 123,201 123,217 283,217 283,201', 'O 195,187 52,11.5', 'O 195,186 10,2.5', 'L 254,179 219,185', 'O 254,179 4,3', 'L 213,184 220,183 221,188 214,189 213,184',
    'O 140,83 3.5,3', 'L 143,83 143,70', 'O 157,110 3.5,3', 'L 160,110 160,97', 'O 173,143 3.5,3', 'L 176,143 176,130 180,134', 'O 203,120 3.5,3', 'L 206.5,120 206.5,107 211,111',
    '64,274 65,256 80,240 100,237 116,240 130,248 143,246', '143,246 134,232 135,218', '283,218 293,233 292,250 280,258 268,259 274,274', '296,274 297,256 310,245 324,247 334,258 336,274', 'L 64,275 336,275',
    '104,258 118,244 140,249 146,262', '208,219 214,240 240,246 256,232 254,219',
    '68,33 56,38 49,52 52,64 62,73 76,73 87,66', '87,66 74,66 66,58 63,47 68,33'],
  '06-lighthouse-night': [
    'L 292,114 288,204', 'L 311,114 316,204', 'L 287,111 317,111 317,114 287,114 287,111', 'L 293.5,111 293.5,91 310,91 310,111', 'L 302,91 302,111', 'L 290,91 301.5,77 313,91 290,91', 'O 301.5,74.5 2',
    'L 291,127.5 312,127.5', 'L 290.5,143.5 312.5,143.5', 'L 290,160 313,160', 'L 289,176.5 314,176.5', 'L 288.5,193.5 315,193.5',
    '231,298 240,238 262,212 277,205 337,200 377,204 400,210',
    'L 291,96 76,26', 'L 291,102 92,49',
    'L 0,214 249,214', 'L 58,238 88,238', 'L 50,251 92,251', 'L 62,263 98,263', 'L 52,276 106,276', 'L 64,286 100,286', '150,232 160,229 170,232', '118,258 128,255 138,258', '178,272 188,269 198,272',
    '67,31 56,37 51,50 55,62 65,68.5 76,68 84.5,62', '84.5,62 72,62 64,54 62,43 67,31'],
  '07-paper-boat-moon-lake': [
    'L 154,220 246,220 232,240 168,240 154,220', 'L 177,220 200,175.5 223,220', 'L 200,175.5 200,220', 'L 196,220 168,240',
    'O 200,83.5 33.5',
    '0,170 75,168 150,173 200,175 300,176 400,179', 'L 0,183 148,184', 'L 250,184 400,185',
    '140,240 150,246 170,249', '262,240 250,246 230,249',
    'L 172,252 228,252', 'L 160,264 236,264', 'L 178,276 216,276', 'L 150,289 250,289'],
  '08-hot-air-balloon-dusk': [
    '174.5,175.5 161,158 141,132 130,104 132,82 142,62 160,47 187,42 214,47 232,62 242,82 243,104 233,132 214,158 199.5,175.5',
    '187,42 165,60 151,95 154,130 166,157 178,175', '187,42 177,65 174,100 178,140 184,175', '187,42 198,65 200,100 196,140 189,175', '187,42 211,60 222,95 219,130 206,157 195,175',
    'L 175,176 179,190', 'L 199,176 195,190', 'L 176,190 198,190 197,206 177,206 176,190', 'L 176,198 197,198',
    '318,93.5 308,80 303.5,68 307,58 320,51.5 333,58 337,68 332,80 322,93.5', '320,52 313,70 318,93', 'L 317,99 323,99 323,104 317,104 317,99',
    '0,272 22,260 46,242 67,247 97,262 127,267 152,277 162,297', '232,298 247,285 267,280 292,262 297,247 322,245 347,246 377,252 400,262', '46,242 56,255 76,257', '322,246 330,258 350,258'],
  '09-telescope-milky-way': [
    'L 219,189 288,147 296,156 228,200 219,189', 'O 292,152 4,6', 'L 233,180 241,191', 'L 264,161 272,173', 'L 219,189 214,194 222,204 228,200',
    'L 252,188 237,226', 'L 254,188 259,228', 'L 255,188 277,224',
    '0,250 50,240 100,233 160,228 200,226 300,227 400,233',
    '40,232 80,192 110,160 150,130 185,95 228,62 265,25 288,0', '112,232 150,200 190,176 222,136 265,106 300,72 345,46 400,4',
    'L 42,73 100,40', 'L 94,40 106,40', 'L 100,34 100,46'],
  '10-fireflies-in-a-jar': [
    'L 170.5,122.5 229.5,122.5 229.5,133 170.5,133 170.5,122.5', '173,133 172,142 165,151 164.5,162 164.5,224 169,235 181,240 200,241 221,240 231,235 235.5,224 235.5,162 235,151 228,142 227,133', 'L 174.5,153 174.5,227',
    '0,195 47,192 97,195 162,189', '238,189 297,187 347,182 400,173',
    '20,300 24,282 31,269', '50,300 46,280 40,271', '88,300 95,276', '300,300 305,278 314,269', '340,300 336,281', '370,300 377,273',
    '322,29 333,35 338,47 334,59 323,65 313,64 306,58.5', '306,58.5 318,58 326,50 327,40 322,29'],
  '11-violin-on-cloud': [
    '160,160 166,146 180,141 193,146 199,156 208,158 222,159 236,168 242,182 238,198 226,208 212,210 200,204 195,192 186,184 172,178 162,172 160,160',
    'L 125,127 177,161', 'L 130,121 182,155', 'O 119,122 6,5', 'L 126,118 131,112', 'L 134,124 141,119', 'L 122,133 117,138', 'L 180,160 228,192', 'L 219,184 235,194 229,201 214,191 219,184', 'L 213,175 205,188',
    '202,165 210,169 220,172', '190,182 197,189 205,198', 'L 151,225 284,137',
    '62,267 68,252 85,242 102,240 108,222 130,217 150,222 164,214', '232,210 250,207 275,219 288,237 300,247 320,246 338,257 340,270 330,278 200,279 70,279 62,267', '108,222 113,240 130,250', '200,262 215,248 238,252', '288,237 273,244 267,258',
    'O 126.5,99.5 3.5,3', 'L 130,99.5 130,87', 'O 280,99.5 3.5,3', 'L 283.5,99.5 283.5,87', 'O 110,140 3.5,3', 'L 113.5,140 113.5,128 117,131', 'O 300,150 3.5,3', 'L 303.5,150 303.5,138 307,141',
    '61,30.5 50,37 44,50 47,62 56,69 69,70 80,64', '80,64 67,63 59,55 56,43 61,30.5'],
  '12-shooting-star-mountains': [
    'L 300,36 192,92', 'L 300,36 214,88', 'L 292,36 308,36', 'L 300,28 300,44',
    '0,197 32,197 62,190 97,174 127,157 157,139.5 177,154 200,167 227,170',
    '0,207 32,200 67,192 92,182 122,190 141,199.5 167,197 187,176 212,170 237,160 262,182 282,200 307,202 347,187 400,157',
    '0,236 37,247 77,237 137,212 172,222 222,225 252,232 297,222 322,207 357,210 400,212',
    '0,272 32,262 72,275 117,280 162,272 222,282 272,272 322,280 400,272'],
  '13-cassette-ribbon': [
    'L 71.5,125 199,98 229,170 100,214 71.5,125', 'L 85,132 192,108 213,152 103,185 85,132', 'O 123.5,152.5 23', 'O 123.5,152.5 9', 'O 178,139 22', 'O 178,139 9', 'L 122,197 210,172 216,185 129,210',
    '152,201 161,216 150,232 148,243 158,248 180,242 200,224 214,213 234,198 251,195 261,202 255,216 228,224 208,222 195,214 184,198 183,186',
    '215,212 250,222 285,206 303,175 290,148 258,122 238,98 248,72 272,58 294,58',
    '0,70 30,62 45,52 70,60 90,70 130,76', '292,116 318,108 335,112 352,92 372,84 400,90',
    '0,175 20,166 45,172 60,192', '300,196 322,178 345,183 362,166 400,170', '0,250 30,236 55,244 85,236 115,255 150,262', '250,268 280,248 305,254 335,232 370,240 400,225'
  ].concat(MOON_R),
  '14-hourglass-stars': [
    '134,81 145,72 170,62 200,57 228,57 236,63 232,72 214,82 188,89 160,94 141,96 133,89 134,81',
    '165,233 180,226 205,218 240,210 262,209 268,216 262,228 238,240 205,248 180,249 167,243 165,233',
    '157,97 155,112 162,126 178,137 193,147 198,153 195,162 182,173 176,188 178,205 188,218', '222,86 224,102 219,116 210,128 205,140 206,152 214,162 229,170 241,184 243,200 238,212',
    '162,121 180,118 205,112 219,107', '180,212 194,198 204,192 216,200 233,205',
    'L 142,96 171,226', 'L 148,96 177,224', 'L 228,80 253,209', 'L 233,79 259,208',
    '56,197 98,192 134,186 160,173 188,158', '214,146 234,129 262,118 298,119 336,107 352,92',
    '0,176 18,159 40,151 52,168 72,175 95,200', '300,205 320,183 345,188 362,161 385,150 400,156', '0,262 40,248 80,260 120,255', '280,262 320,248 360,262 400,240'
  ].concat(MOON_R),
  '15-paper-boat-clouds': [
    'L 73,157 129,167.5 152.5,131 176.5,161 225.5,145 199.5,208 110,218.5 73,157', 'L 74,158 156,192 225,146', 'L 110,218 156,192 199,208', 'L 152.5,131 157,192', 'L 129,168 156,182 176.5,161',
    '196,150 222,128 256,132 288,127 320,117 346,94 362,82', '198,159 226,141 261,146 296,138 330,119',
    '0,190 20,172 45,166 62,182 75,196', '32,232 68,218 100,227 132,233 172,228', '200,214 225,196 250,200 270,184 300,188 320,172 345,160 370,170 400,150', '0,258 35,244 70,252 105,246 140,262', '230,258 262,244 290,250 330,236 370,246 400,232', '92,224 130,231 172,223 212,212'
  ].concat(MOON_R),
  '16-glowing-balloons': balloonLines([[71, 236, 28], [36.5, 193, 19], [126, 190, 19], [145, 242, 20], [196, 172, 14], [138.5, 133, 12], [242, 139, 12], [175, 87, 8], [234.5, 86, 10], [348, 44, 10], [356, 76, 7], [325, 90, 8], [214.5, 121, 8], [279, 132, 7], [213, 220, 11], [15, 268, 18], [101, 282, 19]])
    .concat(['O 252,53.5 16', '232,256 260,234 290,242 320,216 350,222 400,196', '0,150 25,130 52,134 72,114']),
  '17-night-train-viaduct': [
    'L 124,149 165,149 165,158 124,158 124,149', 'L 167.5,149 209,149 209,158 167.5,158 167.5,149', 'L 210,150 214,145.5 224,145.5 224,150 241,150 241,143.5 246,143.5 246,150 250,152 250,158 210,158 210,150',
    'L 130,153 135,153', 'L 143,153 148,153', 'L 156,153 160,153', 'L 173,153 178,153', 'L 186,153 191,153', 'L 199,153 203,153', 'L 215,152 220,152',
    '243,141 236,134 222,130 204,124 180,122 160,114 135,112 112,103',
    'L 52,160 360,160', 'L 58,166 352,166'
  ].concat(archLines([[89, 121, 198], [133.5, 166.5, 212], [177.5, 211.5, 222], [224, 256, 216], [268.5, 300, 198]]), [
    '0,120 20,114 45,131 75,142 100,147', '300,150 330,137 357,127 380,131 400,143',
    '0,145 30,165 65,188 100,215 150,245 200,262 238,272', '400,198 360,215 320,240 280,262 252,290',
    '341,28 345.5,36 342,44 336,47 330,46.5', '330,46.5 337,43 340,37 341,28']),
  '18-lamp-post-meteors': [
    'L 94.5,104 101,95 107.5,92 114,95 120,104 94.5,104', 'L 107.5,85 107.5,92', 'L 97,105 101,123 114,123 118,105', 'L 107.5,105 107.5,123', 'L 101,123 103,128 112,128 114,123',
    'L 105.5,129 104,196 102,228', 'L 110,129 111,196 113,228', 'L 103,134 112.5,134', 'L 101.5,190 113.5,190', 'L 99,228 116,228 118,233 97,233 99,228',
    '0,222 22,219.5 57,217 97,225', '119,230 167,237 222,247 272,259.5 322,269.5 400,287',
    'L 138,70 162,57', 'L 309,57 352,29', 'L 211,117 247,93', 'L 300,137.5 324,122.5',
    '0,150 22,152 47,172 77,184 100,182', '124,194 135,189 160,196 195,204 230,196 260,206 285,194 312,188 330,170 352,166 370,150 400,146',
    '30,241 34,226 40,218', '55,237 54,223 50,214', '130,246 135,232', '10,263 14,249 20,240'],
  '19-lone-tree-galaxy': [
    '191,236 177,239 166,234 163,224 168,214 172,205 182,200 190,194 202,193 211,197 221,200 228,208 234,217 233,228 224,235 212,234 205,238', 'L 197,236 196,253', 'L 203,236 204,253', 'L 199,242 191,232', 'L 201,242 211,230',
    '0,279.5 50,277 125,267 165,255 200,251 240,255 280,265 350,277 400,284',
    'O 200,95 9,6',
    '209,93 214,103 200,111 179,108 169,93 180,76 209,67 247,70 275,86 284,108 268,132', '191,97 186,87 200,79 221,82 231,97 220,115 191,126 153,122 125,106 116,84 133,62',
    '102,122 132,141 176,147', '250,46 284,60 298,85',
    'L 309,139.5 360,117',
    '0,262 30,259 60,267 95,268', '300,262 330,268 365,261 400,268'],
  '20-telescope-constellation': [
    'L 192,47.5 224.5,59 248,80.5 288,88 279,108.5 247,99.5 248,80.5',
    'L 187,47.5 197,47.5', 'L 192,42.5 192,52.5', 'L 219.5,59 229.5,59', 'L 224.5,54 224.5,64', 'L 243,80.5 253,80.5', 'L 248,75.5 248,85.5', 'L 283,88 293,88', 'L 288,83 288,93', 'L 274,108.5 284,108.5', 'L 279,103.5 279,113.5', 'L 242,99.5 252,99.5', 'L 247,94.5 247,104.5',
    'L 248,164 255,156.5 300,192 295,199 248,164', 'O 251,160 5,6', 'L 286,175 303,188', 'L 271,184 271,197', 'L 269,196 251,264', 'L 272,198 274,262', 'L 275,196 297,263', 'L 260,232 285,232',
    '0,292 47,282 97,277 147,267 197,259.5 247,249.5', '299,245 347,244.5 400,252',
    '0,184 22,179.5 52,197 87,217 122,222 147,229.5 167,242', '297,222 322,212 352,197 377,184.5 400,179.5',
    '52,24.5 45,30 43.5,39 47,46 55,48 63,47', '63,47 55,43 50,36 49,30 52,24.5'],
  '21-paper-plane-stars': [
    'L 185,129 231.5,116.5 209,142 201.5,136 197.5,144.5 194,134 185,129', 'L 194,134 231.5,116.5', 'L 201.5,136 231.5,116.5',
    '194,137 180,146 158,156 134,164 108,172 84,175 62,169 54,157 70,148 90,151',
    '0,157 20,165 50,187 80,200 120,220 165,230 200,235 240,230 280,220 320,210 345,185 365,165 380,150 400,142',
    '0,215 30,222 60,235 100,250 150,256', '250,262 280,245 310,248 340,228 370,232 400,215',
    '337,33 343,39 345,47 340,54 332,58 324,56.5', '324,56.5 332,53 337,47 338.5,40 337,33'],
  '22-moon-swing': [
    '199.5,15 176,23 160,38 153,60 157,80 172,96 192,103 214,99 233,82.5', '233,82.5 212,91 192,88 178,76 172,58 176,38 186,25 199.5,15',
    'L 186,100 180,214', 'L 212,94 216,214', 'L 174.5,214.5 222,214.5 222,222 174.5,222 174.5,214.5',
    '0,187 22,180 57,190 97,215 127,225 167,232 197,247 247,242 287,232 307,215 332,210 357,195 400,185', '0,245 40,235 80,250 120,262 170,262', '240,265 290,255 330,262 370,240 400,245'],
  '23-paper-boat-dock': [
    'L ' + DOCK_BOAT.concat([DOCK_BOAT[0]]).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '), 'L 300.8,228.8 312,232 323.2,228.8', 'L 312,207.7 312,232', 'L 297,241.8 312,232 327,241.8',
    'L 0,285 60,263 97,252 135,234 189,217', 'L 189,217 252,220', 'L 252,224 194,262 137,300',
    'L 180,220 180,202.5 188,202.5 188,217', 'L 132,237 132,219 142,219 142,235', 'L 58,262 58,240 73,240 73,257', 'L 252,250 252,205 260,205 260,250', 'L 223,278 223,229 234,229 234,278', 'L 174,300 174,257 191,257 191,300',
    '241,67 250,74 251,85 243,92 228,88', '228,88 239,87 245,79 241,67'
  ].concat(FAR_SHORE, FOREST),
  '24-stone-arch': [
    '122,118 127,96 138,78 155,63 172,53 185,48', 'L 185,47 214,47 209,81 191,81 185,47', '214,48 232,54 250,66 262,80 271,96 278,118', '152,110 160,97 175,85 191,81', '209,81 226,86 239,98 247,110',
    'L 113,121 147,121 154,127 153,133 147,136 113,133 113,121', 'L 253,121 287,121 287,133 253,136 246,132 246,126 253,121',
    'L 117,136 115,222 108,228 108,250', 'L 150,136 150,218 154,222 153,250', 'L 250,136 250,218 246,222 246,250', 'L 283,136 284,222 290,228 290,250',
    '127,147 131,141 136,146 133,153 130,160 134,167 128,173', '134,186 128,193 134,199 130,206 126,201 129,213', '273,147 269,141 264,146 267,153 270,160 266,167 272,173', '266,186 272,193 266,199 270,206 274,201 271,213',
    'O 135,112.5 3.2', 'O 265,112.5 3.2', '133,107 135,101 140,103', '267,107 265,101 260,103', '170,68 174,63 178,68 182,64', '230,68 226,63 222,68 218,64',
    'L 153,250 178,242 220,242 246,250'
  ].concat(FOREST),
  '25-lantern-pond': POND_LANTERNS.map(P => 'L ' + P.concat([P[0]]).map(p => p.join(',')).join(' ')).concat(
    ['L 112,233 112,259', 'L 176,208 176,228', 'L 244,240 244,269', 'L 288,216 288,237', 'O 112,259 26,6', 'O 243,268 30,7', 'O 176,228 22,5', 'O 288,236 22,5'],
    PAPER_LANTERN(156, 189, 10, 12), PAPER_LANTERN(190, 184, 8, 9), PAPER_LANTERN(266, 188, 9, 11), PAPER_LANTERN(214, 180, 6, 8), PAPER_LANTERN(222, 150, 11, 14), PAPER_LANTERN(244, 83, 8, 10), PAPER_LANTERN(240, 132, 5, 7), FAR_SHORE, FOREST),
  '26-observatory': [
    '251,127 252,112 262,100 280,94 297,95 308,104 314,116 316,127', 'L 250,127 317,127 317,131 250,131 250,127', '263,124 266,108 278,97', '275,124 278,106 288,96', 'L 252,131 252,164', 'L 314,131 314,158', 'L 264,165 264,145 267,139 270,137 273,139 276,145 276,165',
    'L 207,115 237,132 233,139 204,121 207,115', 'L 235,134 243,137', 'L 221,140 212,166', 'L 224,140 224,167', 'L 227,140 235,166',
    '193,161 205,157 228,155 250,155', 'L 193,161 193,173 215,178 243,179 243,168', '193,161 205,167 225,168 243,168', 'L 266,168 266,180 312,171',
    '104,274 140,256 175,245 210,234 240,222 256,210 257,200 247,187 241,179', '205,280 215,258 250,240 272,222 287,208 282,196 272,187 262,178',
    '88,200 125,199 150,191 170,180 192,170', '95,148 130,146 165,151 205,147 245,145'
  ].concat(LANTERN(104, 250, 2.1), LANTERN(215, 220, 1.1), LANTERN(290, 199, 0.8),
    ['10,0 16,50 30,80 32,130 14,180 0,200', '70,20 62,70 55,110 52,150 62,196 85,212 110,224', '64,66 90,46 120,30 160,18 194,12', '375,40 377,100 387,160 400,194', '340,62 352,110 361,160 348,194 326,207 302,227', '338,62 310,45 281,31']),
  '27-lantern-bridge': [
    '124,153 150,143 175,137 200,134 224,133 250,136 268,140 290,149 303,154', '124,172 150,160 175,152 200,148 224,147 250,149 268,153 290,162 304,169', '128,189 150,178 175,167 200,161 224,159 250,162 268,167 290,176 305,183', '136,206 150,190 170,178 195,172 224,170 250,174 265,186 271,198',
    'L 114,190 114,155 124,155 125,190', 'L 87,182 87,153 96,153 96,180', 'L 302,180 302,155 311,155 311,180', 'L 173,178 173,138 179,138 179,178', 'L 221,170 221,133 227,133 227,170', 'L 264,174 264,139 269,139 269,174', '96,156 120,147 150,139 185,135', '96,170 112,165'
  ].concat(LANTERN(91.5, 148, 1), LANTERN(119.5, 148, 1.1), LANTERN(276, 149, 0.7), LANTERN(307.6, 148.5, 0.95),
    ['104,252 140,262 180,272 224,273 260,268 290,256 312,244', '126,272 160,279 200,283 240,279 268,272', 'L 115,245 115,274', 'L 173,250 173,284', 'L 221,250 221,281'], FOREST),
  '29-whale-moon-bay': [
    'O 277.7,132 23.2', 'L ' + BAY_TAIL.slice(0, 17).map(p => p.join(',')).join(' '), 'L ' + BAY_TAIL.slice(16, 33).map(p => p.join(',')).join(' '), 'L ' + BAY_TAIL.slice(34).concat([BAY_TAIL[0]]).map(p => p.join(',')).join(' '), '218.4,196 215,201 212.6,208 210,217',
    'O 214,228 34,5', 'O 214,228.5 58,9', 'L 98,184 182,184', 'L 262,184 312,184', '92,165 104,168 116,172 128,164 142,166 158,175 178,182', '256,182 270,176 286,169 300,167 316,172',
    'L 268,192 286,192', 'L 266,204 288,204', 'L 270,218 285,218', 'L 266,246 288,246', 'L 268,262 286,262', 'L 264,280 290,280',
    '0,60 16,40 26,10 30,0', '26,20 58,26 84,32 112,46', '70,226 92,234 110,243', '60,232 72,262 78,300', '92,184 100,202 116,212', '292,197 306,188 318,176 322,150', '322,150 334,128 344,100 360,70 372,52', '316,210 334,204 352,204', '352,206 366,212 400,206'
  ].concat(LANTERN(72.8, 179, 0.7), LANTERN(52.6, 215.6, 1), LANTERN(380, 177.8, 0.65), LANTERN(352.2, 196, 0.85)),
  '28-last-ride': [
    'O 261,151.3 50.3', 'O 259.5,151.5 34', 'L 258.5,151.5 258.5,101', 'L 258.5,151.5 308,135', 'L 258.5,151.5 291,192', 'L 258.5,151.5 226,192', 'L 258.5,151.5 213,135',
    'L 257,151 230.5,211.5', 'L 259.5,151 277.5,220.5', 'L 240,204 276,204 276,214 240,214 240,204',
    'O 127.5,250.5 33,17', 'L 126.7,229 95,255', 'L 126.7,229 127.5,267.5', 'L 126.7,229 160.5,248', 'O 128.5,271 28,9',
    'L 23.3,279 25,299', 'L 222.5,242 222.5,262', 'L 353.6,248 352.8,266',
    'L 0,62.5 87.5,62.5 87.5,126', 'L 173,36 329,36 329,108', 'L 333,42 400,42', 'L 0,37 170,37',
    'L 193,190 230,206 236,206', 'L 292,207 318,214 318,226', '160,300 190,276 214,256 230,240'],
};
// A stroke's points, close enough together to be drawn a piece at a time.
function strokePoints(s){
  const parts = s.trim().split(/\s+/), kind = parts[0] === 'L' || parts[0] === 'O' ? parts.shift() : '', P = parts.map(p => p.split(',').map(Number)), out = [];
  if(kind === 'O'){
    const rx = P[1][0], ry = P[1].length > 1 ? P[1][1] : rx;
    for(let k = 0; k <= 32; k++) out.push([P[0][0] + rx*Math.cos(TAU*k/32 - TAU/4), P[0][1] + ry*Math.sin(TAU*k/32 - TAU/4)]);
  } else if(kind === 'L'){
    out.push(P[0]);
    for(let j = 1; j < P.length; j++){
      const a = P[j - 1], b = P[j], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])/12));
      for(let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0])*k/n, a[1] + (b[1] - a[1])*k/n]);
    }
  } else {
    const n = (P.length - 1)*6;
    for(let k = 0; k <= n; k++) out.push(along(P, k/n));
  }
  return out;
}
// The lines, on a canvas filled black (the card's 400 x 300): red is how strong
// a line is, and green over red is when it is drawn (0 first, 1 last), which the
// frame's shader reads to draw them in as the light comes near. A soft halo
// first, then the bright thread: they look like thin neon.
function neonDraw(g, list){
  g.save();
  g.globalCompositeOperation = 'lighten';
  g.lineCap = g.lineJoin = 'round';
  const all = list.map(strokePoints), n = all.length;
  for(const pass of [[7, 0.1], [4.4, 0.24], [2.1, 1]]){
    g.lineWidth = pass[0];
    all.forEach((pts, k) => {
      for(let j = 1; j < pts.length; j++){
        const when = 0.03 + 0.67*k/n + 0.3*j/(pts.length - 1), v = 255*pass[1];
        g.strokeStyle = 'rgb(' + Math.round(v) + ',' + Math.round(v*when) + ',0)';
        g.beginPath(); g.moveTo(pts[j - 1][0], pts[j - 1][1]); g.lineTo(pts[j][0], pts[j][1]); g.stroke();
      }
    });
  }
  g.restore();
}
// Where a painting has its own small lights (its stars, lamps, sparks): the
// places a beat can sparkle. lum: w*h brightnesses (0..255). Returns up to
// `most` places, [x, y] in pixels of lum, the strongest first, none near another.
function brightSpots(lum, w, h, most){
  const found = [], R = 4;
  for(let y = R; y < h - R; y += 1) for(let x = R; x < w - R; x += 1){
    const v = lum[y*w + x];
    if(v < 130) continue;
    let top = true, sum = 0, n = 0, lit = 0;
    for(let j = -R; j <= R && top; j++) for(let i = -R; i <= R; i++){
      const o = lum[(y + j)*w + x + i];
      if(o > v){ top = false; break; }
      if(Math.max(Math.abs(i), Math.abs(j)) === R){ sum += o; n++; if(o > v - 45) lit++; }   // the ground round it
    }
    if(top && v - sum/n > 45 && lit <= n*0.15) found.push([x, y, v - sum/n]);
  }
  found.sort((a, b) => b[2] - a[2]);
  const out = [], apart = w/10;
  for(const s of found){
    if(out.length >= (most || 10)) break;
    if(out.every(o => Math.hypot(o[0] - s[0], o[1] - s[1]) > apart)) out.push([s[0], s[1]]);
  }
  return out;
}
// The sparkles of the last beats. pops: [{ x, y, e }], e how bright just now.
function sparkle(g, pops, a){
  if(!pops || !pops.length || a <= 0.01) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  for(const p of pops){
    const e = p.e*a;
    if(e <= 0.01) continue;
    softLight(g, p.x, p.y, 8 + 6*p.e, '255,232,190', 0.45*e);
    glint(g, p.x, p.y, 3 + 5*p.e, 0.85*e);
  }
  g.restore();
}
// How bright a sparkle is, `t` seconds after its beat: a soft rise, a slow letting go.
function popLevel(t){ return t < 0 ? 0 : t < 0.18 ? sstep(0, 0.18, t) : Math.exp(-(t - 0.18)/0.4); }
// Glints of light on water, within a box: short level lines that come and go.
function shimmer(g, x0, y0, x1, y1, ph, a, count, rgb){
  if(a <= 0.01) return;
  for(let j = 0; j < count; j++){
    const u = (j*0.618 + 0.07) % 1, v = (j*0.381 + 0.11) % 1, al = a*(0.12 + 0.6*swell(ph + j*0.137));
    const x = x0 + (x1 - x0)*u + 7*Math.sin(TAU*(ph + j*0.21)), y = y0 + (y1 - y0)*v, wd = 3 + 7*v;
    g.fillStyle = 'rgba(' + rgb + ',' + al.toFixed(3) + ')'; g.fillRect(x - wd, y, wd*2, 1.5);
  }
}
// Depth: a few soft specks in front of the picture, which move the most.
const NEAR_MOTES = moteList(4040, 5, 20, 380, 40, 270);

// The cards (more than the strip has frames: see FRAMES). First the five painted here...
const PAINTED = [
  { name: 'stars',     paint: paintStars,     line: lineStars },
  { name: 'bee',       paint: paintBee,       line: lineBee },
  { name: 'ocean',     paint: paintOcean,     line: lineOcean },
  { name: 'butterfly', paint: paintButterfly, line: lineButterfly },
  { name: 'guitar',    paint: paintGuitar,    line: lineGuitar },
];
PAINTED.forEach(s => { s.more = MORE[s.name]; });
// ...then the picture cards: the paintings in now-light-frames/ (name.webp),
// in their numbers' order.
// ← to add one: its picture in that folder, its name here, then python3 tools/now_light_frames.py
const PICTURES = [
  '01-piano-on-cloud',
  '02-candle-on-cloud',
  '03-moonlight-dance',
  '04-rain-on-window',
  '05-record-player-in-the-sky',
  '06-lighthouse-night',
  '07-paper-boat-moon-lake',
  '08-hot-air-balloon-dusk',
  '09-telescope-milky-way',
  '10-fireflies-in-a-jar',
  '11-violin-on-cloud',
  '12-shooting-star-mountains',
  '13-cassette-ribbon',
  '14-hourglass-stars',
  '15-paper-boat-clouds',
  '16-glowing-balloons',
  '17-night-train-viaduct',
  '18-lamp-post-meteors',
  '19-lone-tree-galaxy',
  '20-telescope-constellation',
  '21-paper-plane-stars',
  '22-moon-swing',
  '23-paper-boat-dock',
  '24-stone-arch',
  '25-lantern-pond',
  '26-observatory',
  '27-lantern-bridge',
  '28-last-ride',
  '29-whale-moon-bay',
];
const PAINTED_SPOTS = { stars: [[92, 70], [196, 92], [286, 132], [150, 54], [262, 80]], bee: [[104, 196], [322, 236], [66, 44], [214, 150]], ocean: [[286, 196], [236, 228], [330, 262], [96, 210]], butterfly: [[120, 90], [300, 70], [340, 170], [60, 150]], guitar: [[290, 110], [322, 70], [110, 214], [214, 150]] };
const PICTURE_PACK = 'now-light-frames.js';   // their pixels, as data URLs: window.NOW_LIGHT_FRAMES[name]
const SCENES = PAINTED.concat(PICTURES.map(name => ({ name: name, picture: name, alive: ALIVE[name] || null })));
// The strip's frames: the cards in turn, and round again in the painted scenes' next colours.
function sceneOf(i){ return { scene: SCENES[i % SCENES.length], v: Math.floor(i/SCENES.length) % 4 }; }


// The order the picture cards' pictures are made ready in. film: the picture
// name on each frame (none for a painted scene); at: where the light is. Those on
// the film come first, the nearest ahead of the light first, and then all the
// rest: the film holds fewer cards than there are, and a later one is dealt them.
function pictureOrder(film, at){
  const n = film.length, ahead = i => ((i - at) % n + n) % n, names = [];
  const add = name => { if(name && names.indexOf(name) < 0) names.push(name); };
  film.map((name, i) => i).sort((a, b) => ahead(a) - ahead(b)).forEach(i => add(film[i]));
  PICTURES.forEach(add);
  return names;
}

Object.assign(parts, { STILL, paintPhoto, fitPhoto, wordsLayout, wordIn, paintWords, wordsMoving, chaseStep, ALIVE, MORE, traceAt, goldAt, smartLines, moveAt, storyFrom,
                       STILL_PART, paintCard, deepen, cutOut, glowOut, insideBox, LINES, strokePoints, neonDraw, brightSpots, sparkle, popLevel, PAINTED, PICTURES,
                       PAINTED_SPOTS, PICTURE_PACK, SCENES, sceneOf, pictureOrder, rowBoatAt, BOAT_BOX, pondFishAt, FISH_LONG, bayDown, BAY_TAIL });
})(typeof window !== 'undefined' ? window : this, typeof module === 'object' && !!module.exports);
