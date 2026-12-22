// Now Light 🎞️, its ghost deer: a stag of moonlight glass and his fawn, walking slowly along the strip. Half way he stops, lifts
// his head and listens; and for a moment the strip under him is a forest floor, with small lights waking where he has walked and
// fireflies over the whole screen. How he walks, his painting, the forest, and where he has got to. (ghosts.js, read after this
// one, gives him his turns: he takes them with the train and the flame horse, never with the orca. DEER in settings.js.)
(function(root, node){
'use strict';
const parts = node ? require('./settings.js') : root.NowLightParts;   // (settings.js, read before this one, begins the list)
const { NOWLIGHT, rng, sstep } = parts;
const TAU = Math.PI*2, mix = (a, b, w) => a + (b - a)*w;

// ---- How he walks (no browser needed) -----------------------------------------------
// His own units: his height at the withers is 1, his hooves at 0, the middle of him at x = 0, facing right.
// The two of them: the stag, and the fawn (long legs, a short neck, a big head and ears for its size, no antlers).
const DEER_KIND = {
  stag: { fore: [0.35, 0.67, 0.335, 0.345], hind: [-0.34, 0.65, 0.34, 0.39], hindFoot: -0.46, neck: [0.34, 0.92, 0.52], head: 0.33, skull: 0.082, ear: 0.19, bulk: 1, antlers: true, spots: false },
  fawn: { fore: [0.29, 0.69, 0.345, 0.355], hind: [-0.29, 0.67, 0.35, 0.40], hindFoot: -0.38, neck: [0.29, 0.93, 0.36], head: 0.33, skull: 0.105, ear: 0.25, bulk: 0.86, antlers: false, spots: true }
};
const LEGS = [[0, true, false], [0.25, false, false], [0.5, true, true], [0.75, false, true]];   // a walk's four beats: near hind, near fore, far hind, far fore [when, hind, far]
// two bones from a to b, the first la long, the second lb: where they meet. bend: 1 it bends backward (a hock), -1 forward (a knee)
function joint(a, b, la, lb, bend){
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1e-4, Math.min(la + lb - 1e-4, Math.hypot(dx, dy))), m = Math.hypot(dx, dy) || 1, ux = dx/m, uy = dy/m;
  const x = (la*la - lb*lb + d*d)/(2*d), h = Math.sqrt(Math.max(0, la*la - x*x))*bend;
  return [a[0] + ux*x + uy*h, a[1] + uy*x - ux*h];
}
// His pose. gait: how far through his stride (0..1, it goes with how far he has walked, so his hooves do not slide); raise: how
// far his head is up (0 walking, 1 listening); reach: half of what a hoof covers while it is down.
function deerPose(gait, raise, kind, reach){
  const K = DEER_KIND[kind || 'stag'], W = NOWLIGHT.GHOST.DEER.WALK, R = reach || W.REACH, g = ((gait || 0) % 1 + 1) % 1, up = raise || 0;
  const bob = 0.012*Math.sin(g*TAU*2 + 0.6), nod = 0.05*Math.sin(g*TAU*2)*(1 - up);
  const legs = LEGS.map(([at, hind, far]) => {
    const p = (g + at) % 1, B = hind ? K.hind : K.fore, x0 = hind ? K.hindFoot : K.fore[0] + 0.02; let x, y = 0.02, air = 0;
    if(p < W.DOWN) x = R*(1 - 2*p/W.DOWN);                                // down: it goes back under him just as fast as he goes on
    else { const s = (p - W.DOWN)/(1 - W.DOWN); air = Math.sin(Math.PI*s); x = -R + 2*R*sstep(0, 1, s); y += W.LIFT*air*(1 - 0.5*up); }
    const top = [B[0], B[1] + bob], foot = [x0 + x + (far ? 0.05 : 0), y + (far ? 0.03 : 0)];
    return { hind: hind, far: far, down: p < W.DOWN, top: top, mid: joint(top, foot, B[2], B[3], hind ? 1 : -1), foot: foot, air: air };
  });
  const na = mix(0.78, 1.2, up) + nod, base = [K.neck[0], K.neck[1] + bob], poll = [base[0] + Math.cos(na)*K.neck[2], base[1] + Math.sin(na)*K.neck[2]];
  return { bob: bob, legs: legs, base: base, neck: na, poll: poll, face: mix(-0.52, -0.16, up) + nod*0.6, raise: up };
}

// ---- His painting (it needs a browser) ----------------------------------------------
const DEER_PX = 448, DEER_BOX = [-2.02, 1.18, -0.1, 2.5];                 // the picture's side (as the other painted ghosts'), and what of his own space it covers: x0, x1, y0, y1
// his antlers, from the top of his head: along his face, and up from it. The beam, then its tines
const ANTLER = [[[-0.03, 0.06], [-0.2, 0.15], [-0.4, 0.33], [-0.47, 0.58], [-0.38, 0.84]], [[-0.07, 0.09], [0.06, 0.13], [0.17, 0.27]], [[-0.22, 0.165], [-0.1, 0.25], [-0.03, 0.42]], [[-0.4, 0.33], [-0.27, 0.42], [-0.2, 0.6]], [[-0.46, 0.63], [-0.55, 0.73], [-0.57, 0.88]], [[-0.44, 0.72], [-0.3, 0.77], [-0.22, 0.91]]];
function deerPainter(doc, kit){
  const { dot, line, capsule, misted, col } = kit, D = NOWLIGHT.GHOST.DEER, PX = DEER_PX, S0 = PX/(DEER_BOX[1] - DEER_BOX[0]);
  // a smooth closed shape through these places (pixels), always laid the same way round, so that shapes that overlap are one
  function smooth(c, p){
    let area = 0; for(let i = 0; i < p.length; i++){ const a = p[i], b = p[(i + 1) % p.length]; area += a[0]*b[1] - b[0]*a[1]; }
    if(area < 0) p = p.slice().reverse();
    const n = p.length; c.moveTo(p[0][0], p[0][1]);
    for(let i = 0; i < n; i++){ const a = p[(i + n - 1) % n], b = p[i], d = p[(i + 1) % n], e = p[(i + 2) % n]; c.bezierCurveTo(b[0] + (d[0] - a[0])/6, b[1] + (d[1] - a[1])/6, d[0] - (e[0] - b[0])/6, d[1] - (e[1] - b[1])/6, d[0], d[1]); }
    c.closePath();
  }
  function curve(c, p){ c.moveTo(p[0][0], p[0][1]); for(let i = 0; i < p.length - 1; i++){ const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; c.bezierCurveTo(b[0] + (d[0] - a[0])/6, b[1] + (d[1] - a[1])/6, d[0] - (e[0] - b[0])/6, d[1] - (e[1] - b[1])/6, d[0], d[1]); } }
  // light gathers just inside its edge, and it is clearer in the middle: all that is not it, painted very small (so it is soft when it is
  // made large again), laid inside it. (Of the whole of it at once, so no part shows where it meets another.)
  const soft = [96, 40].map(n => { const c = doc.createElement('canvas'); c.width = c.height = n; return c; });
  let pen = null;
  function edgeLight(path, dim){
    const g = pen, W = g.canvas.width, H = g.canvas.height; g.save(); g.beginPath(); path(g); g.clip(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    soft.forEach((c, i) => { const q = c.getContext('2d'), n = c.width; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, n, n); q.fillStyle = i ? 'rgb(84,140,255)' : 'rgb(165,205,255)'; q.fillRect(0, 0, n, n);
      q.setTransform(n/W, 0, 0, n/H, 0, 0); q.globalCompositeOperation = 'destination-out'; q.beginPath(); path(q); q.fill(); g.globalAlpha = (i ? 0.62 : 0.5)*dim; g.drawImage(c, 0, 0, W, H); });
    g.restore();
  }
  // one of them: S pixels to a unit, its middle at x0 (pixels), its feet at y0. t: seconds (its ears and tail stir)
  function one(g, kind, pose, t, S, x0, y0){
    pen = g;
    const K = DEER_KIND[kind], big = K.antlers, z = big ? 1 : 0.62, B = K.bulk, P = (x, y) => [x0 + x*S, y0 - y*S], b = pose.bob;
    const ca = Math.cos(pose.face), sa = Math.sin(pose.face), H = (u, v) => P(pose.poll[0] + u*ca - v*sa, pose.poll[1] + u*sa + v*ca);   // a place on its head: along its face, and up from it
    const nx = -Math.sin(pose.neck), ny = Math.cos(pose.neck), Nk = (u, v) => P(pose.base[0] + (pose.poll[0] - pose.base[0])*u + nx*v, pose.base[1] + (pose.poll[1] - pose.base[1])*u + ny*v);   // ...and on its neck (v: toward its nape)
    const cap = (c, a, ra, d, rd) => { const p = P(a[0], a[1]), q = P(d[0], d[1]); capsule(c, p[0], p[1], ra*S, q[0], q[1], rd*S); };
    const leg = (c, l) => { const h = l.hind, m = l.mid, f = l.foot, ank = [mix(f[0], m[0], 0.2) - 0.012, mix(f[1], m[1], 0.2)];
      cap(c, l.top, (h ? 0.115 : 0.085)*B, m, (h ? 0.04 : 0.036)*B); cap(c, m, (h ? 0.038 : 0.034)*B, ank, 0.021); cap(c, ank, 0.023, [f[0] + 0.028, f[1] - 0.002], 0.026); };
    const ear = (c, back) => { const w = 0.05*Math.max(0, Math.sin(t*0.9 + (back ? 1.3 : 0)) - 0.6)*2, e = K.ear; smooth(c, [H(-0.03, 0.05), H(-0.09 - w, 0.05 + e*0.62), H(-0.15 - w + (back ? 0.05 : 0), 0.03 + e), H(-0.02 - w, 0.05 + e*0.72), H(0.03, 0.06)]); };
    const body = c => {
      smooth(c, [P(-0.57*B, 0.9 + b), P(-0.47*B, 1.0 + b), P(-0.2*B, 0.985 + b), P(0.08*B, 1.0 + b), P(0.28*B, 1.045 + b), P(0.44*B, 0.95 + b), P(0.5*B, 0.78 + b), P(0.41*B, 0.61 + b), P(0.18*B, 0.565 + b), P(-0.08*B, 0.6 + b), P(-0.3*B, 0.655 + b), P(-0.5*B, 0.69 + b), P(-0.58*B, 0.79 + b)]);
      // its neck: its nape from the withers, its throat down to the breast (his is shaggy)
      const sh = big ? 0.045 : 0; smooth(c, [P(0.14*B, 1.02 + b), Nk(0.35, 0.13*B), Nk(0.75, 0.085*B), Nk(1, 0.07), H(0.04, 0.03), H(0.06, -0.07), Nk(0.8, -0.085*B - sh*0.4), Nk(0.45, -0.145*B - sh), Nk(0.1, -0.2*B - sh*0.7), P(0.5*B, 0.75 + b), P(0.3*B, 0.76 + b)]);
      const L = K.head, r = K.skull; smooth(c, [H(-0.05, 0.03), H(0.02, r*0.86), H(L*0.42, r*0.6), H(L*0.8, r*0.3), H(L, r*0.1), H(L*1.03, -r*0.35), H(L*0.93, -r*0.72), H(L*0.6, -r*0.8), H(L*0.25, -r*1.15), H(-0.03, -r*0.95)]);
      ear(c, false);
      smooth(c, [P(-0.5*B, 0.955 + b), P(-0.585*B, 0.925 + b), P(-0.625*B - 0.015*Math.sin(t*1.1), 0.83 + b), P(-0.6*B - 0.02*Math.sin(t*1.1), 0.75 + b), P(-0.52*B, 0.82 + b)]);   // its short tail
      for(const l of pose.legs) if(!l.far) leg(c, l); };
    const far = c => { for(const l of pose.legs) if(l.far) leg(c, l); ear(c, true); };
    // antlers of light: a soft glow, then each beam and tine, thick at its root
    const antlers = (off, a) => { const M = (u, v) => H(u + off, v - off*0.25);
      for(const [w, al, ink] of [[13, 0.13, '120,165,255'], [5.4, 0.55, '165,200,255'], [2.2, 1, '240,247,255']]){ g.strokeStyle = col(ink, al*a); g.lineCap = g.lineJoin = 'round';
        ANTLER.forEach((br, i) => { g.lineWidth = w*(i ? 0.72 : 1); g.beginPath(); curve(g, br.map(q => M(q[0], q[1]))); g.stroke(); }); } };
    const glass = (path, dim) => {
      g.lineCap = g.lineJoin = 'round';
      for(const [w, a, ink] of [[24, 0.12, '70,120,255'], [12, 0.26, '96,150,255'], [4.6, 0.8, '150,196,255'], [1.8, 1, '238,247,255']]){ g.strokeStyle = col(ink, a*dim); g.lineWidth = w*(big ? 1 : 0.7); g.beginPath(); path(g); g.stroke(); }
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); path(g); g.fill(); g.globalCompositeOperation = 'source-over';   // (its edges drawn, then all inside cleared and filled: no line is left where one part meets another)
      const top = P(0, 1.08)[1], low = P(0, 0)[1], gr = g.createLinearGradient(0, top, 0, low);
      gr.addColorStop(0, 'rgba(96,150,255,' + 0.62*dim + ')'); gr.addColorStop(0.4, 'rgba(48,92,226,' + 0.46*dim + ')'); gr.addColorStop(1, 'rgba(36,66,190,' + 0.2*dim + ')'); g.fillStyle = gr; g.fill();
      edgeLight(path, dim); };
    if(big) antlers(0.085, 0.45);
    glass(far, 0.5); glass(body, 1);
    g.globalCompositeOperation = 'lighter';
    line(g, '205,228,255', 0.2, 5*z, c => curve(c, [P(-0.48*B, 0.955 + b), P(-0.15*B, 0.945 + b), P(0.2*B, 0.99 + b), Nk(0.45, 0.07*B), Nk(0.9, 0.035)]));   // moonlight along its back and its nape
    { const sh = P(0.33*B, 0.8 + b), hn = P(-0.36*B, 0.82 + b); dot(g, sh[0], sh[1], 0.2*S, '120,170,255', 0.26); dot(g, hn[0], hn[1], 0.24*S, '120,170,255', 0.28); }   // the round of its shoulder and its haunch, a little lighter
    if(big) line(g, '190,215,255', 0.17, 1.6, c => { for(let k = 0; k < 7; k++){ const u = 0.62 - 0.085*k, s = 0.02*Math.sin(t*0.8 + k*1.3); curve(c, [Nk(u + 0.2, -0.05 - 0.006*k), Nk(u + 0.08, -0.09 - 0.006*k), Nk(u - 0.05, -0.135 - 0.012*k + s)]); } });   // the long soft hair of his throat, stirring
    if(K.spots) for(let k = 0; k < 13; k++){ const u = k/12, q = P((-0.44 + 0.74*u)*B, 0.9 + b - 0.085*(k % 3) + 0.02*Math.sin(k*2.4)); dot(g, q[0], q[1], 0.034*S, '240,246,255', 0.85); }   // a fawn's spots
    g.globalCompositeOperation = 'source-over';
    { const e = H(K.head*0.3, K.skull*0.24), n = H(K.head*0.99, -K.skull*0.02); dot(g, e[0], e[1], 9*z, '200,225,255', 0.7); g.fillStyle = 'rgba(12,22,58,0.95)'; g.beginPath(); g.arc(e[0], e[1], 3.4*z, 0, TAU); g.fill(); dot(g, e[0] + 1.2*z, e[1] - 1.2*z, 2.2*z, '255,255,255', 1); dot(g, n[0], n[1], 4.5*z, '20,34,80', 0.9); }   // a dark, quiet eye with a light in it, and its nose
    if(big) antlers(0, 1);
  }
  // Their walks are painted once, a picture for each step of them the first time it is needed, and then only laid on (as the foal's
  // is: painted anew as they move, they were more than a phone could do). Only while the stag lifts and lowers his head, or takes
  // longer steps to keep up, is he painted as he is.
  const STEPS = 28, walks = { stag: [], fawn: [] }, own = {};
  const CUT = { stag: [0.8, 2, 0.1], fawn: [0.85, 1.9, 0.12] };                 // each one's picture: how far its middle is from its left side, how wide, and how much is under its feet (its own units)
  function paint(kind, S, pose, t, c){
    const K = CUT[kind], h = kind === 'stag' ? DEER_BOX[3] + K[2] : 1.9, foot = (h - K[2])*S; if(!c){ c = doc.createElement('canvas'); c.width = Math.ceil(S*K[1]); c.height = Math.ceil(S*h); }
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); one(g, kind, pose, t, S, S*K[0], foot); misted(g, PX);
    // (its legs thin into the mist it walks in)
    g.globalCompositeOperation = 'destination-out'; const gr = g.createLinearGradient(0, foot - 0.34*S, 0, foot + 0.05*S); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.5)'); g.fillStyle = gr; g.fillRect(0, foot - 0.34*S, c.width, c.height); g.globalCompositeOperation = 'source-over';
    return c;
  }
  const stepOf = gait => Math.floor(((gait % 1 + 1) % 1)*STEPS) % STEPS;
  const walking = (kind, S, i) => walks[kind][i] || (walks[kind][i] = paint(kind, S, deerPose((i + 0.5)/STEPS, kind === 'fawn' ? 0.35 : 0, kind), i*TAU/STEPS/1.1));
  // R: where they are in their walk (ghosts.deer); t: seconds; fresh: something else was in the picture. Says whether it has changed
  let was = '';
  function deer(g, R, t, fresh){
    const F = D.FAWN, i = stepOf(R.gait), k = stepOf(R.fawn), up = Math.round(R.raise*14)/14, wide = R.reach > D.WALK.REACH*1.03, live = up > 0 || wide, ear = up > 0.5 ? Math.round(8*Math.max(0, Math.sin(t*0.9) - 0.6)) : 0;
    const key = [i, k, up, ear, wide ? Math.round(R.gait*STEPS*2) : 0].join(); if(key === was && !fresh) return false; was = key;
    const c = live ? (own.stag = paint('stag', S0, deerPose(wide ? R.gait : (i + 0.5)/STEPS, up, 'stag', R.reach), ear ? Math.asin(Math.min(1, 0.6 + ear/8))/0.9 : 0, own.stag)) : walking('stag', S0, i);
    const y0 = DEER_BOX[3]*S0, x0 = -DEER_BOX[0]*S0, S = S0*F.SIZE; g.clearRect(0, 0, PX, PX);
    if(F.SIZE > 0){ const f = walking('fawn', S, k); g.drawImage(f, Math.round(x0 + F.AT*S0 - S*CUT.fawn[0]), Math.round(y0 - f.height + S*CUT.fawn[2])); }
    g.drawImage(c, Math.round(x0 - S0*CUT.stag[0]), 0); return true;
  }
  return { deer: deer };
}

// ---- The forest under him -----------------------------------------------------------
// Ferns and grass, painted once: a strip that joins its own other end. Red: their edges, lit; green: all of them.
function fernTile(doc){
  const c = doc.createElement('canvas'), W = c.width = 1024, H = c.height = 256, g = c.getContext('2d'), q = rng(1907);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  const wrap = draw => { for(const o of [-W, 0, W]){ g.save(); g.translate(o, 0); draw(); g.restore(); } };
  const stroke = (col, w, p) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); };
  for(let i = 0; i < 70; i++){ const x = q()*W, h = 20 + 70*q()*q(), b = (q() - 0.5)*44, a = 0.3 + 0.35*q(); wrap(() => { stroke('rgba(0,255,0,' + a + ')', 2.6, [x, H, x + b*0.2, H - h*0.6, x + b, H - h]); stroke('rgba(255,0,0,' + a*0.45 + ')', 1.2, [x, H, x + b*0.2, H - h*0.6, x + b, H - h]); }); }
  for(let i = 0; i < 8; i++){
    const x = (i + 0.25 + 0.5*q())*W/8, size = 120 + 105*q(), n = 5 + Math.floor(q()*2), fr = []; for(let k = 0; k < n; k++) fr.push([(k/(n - 1) - 0.5)*2.3 + 0.22*(q() - 0.5), size*(0.78 + 0.3*q())]);
    wrap(() => { for(const [lean, L] of fr){
      const at = u => { const a = lean*(0.3 + 0.95*u), y = L*(u - 0.3*Math.abs(lean)*u*u); return [x + Math.sin(a)*L*u*0.85, H - 2 - Math.max(0, y)]; };   // a frond: up, over, and down at its tip
      for(let j = 0; j < 24; j++){ const u = 0.12 + 0.86*j/23, p = at(u), p2 = at(u + 0.02), dx = p2[0] - p[0], dy = p2[1] - p[1], m = Math.hypot(dx, dy) || 1, l = L*0.135*Math.pow(Math.sin(Math.PI*Math.min(1, 0.18 + 0.82*(1 - u))), 0.8) + 1.5;
        for(const s of [-1, 1]){ const ex = p[0] + (-dy*s*0.9 + dx*0.5)/m*l, ey = p[1] + (dx*s*0.9 + dy*0.5)/m*l; stroke('rgba(0,170,0,0.95)', 6.4*(1 - 0.5*u), [p[0], p[1], (p[0] + ex)/2 + dx/m*2, (p[1] + ey)/2 + dy/m*2, ex, ey]); if(s*lean <= 0 || j % 2) stroke('rgba(255,0,0,' + (0.1 + 0.25*u) + ')', 1.8, [p[0], p[1], (p[0] + ex)/2 + dx/m*2, (p[1] + ey)/2 + dy/m*2, ex, ey]); } }
      g.strokeStyle = 'rgba(190,90,0,0.5)'; g.lineWidth = 2; g.beginPath(); for(let j = 0; j <= 16; j++){ const p = at(j/16); j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); } });
  }
  return c;
}
// The forest floor, held to the strip (so it goes back under him as he walks on): ferns and grass along its top, in two rows; moss
// under them, moonlight in pools on it, deeper down open space and stars, tinted by the Nebula; low mist; and where he has walked, small
// flowers of light that wake as he passes and fade behind him. (X, Y: his own units, his hooves at 0)
const FOREST_FS = ['precision mediump float; uniform float uT, uRun, uO, uDim, uNeb; uniform vec4 uBox; uniform vec2 uScr; uniform sampler2D tNeb, tFern; varying vec2 vUv;',
  'float hsh(float n){ return fract(sin(n)*43758.5453); }',
  'float vn2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); float n = i.x + i.y*57.0; return mix(mix(hsh(n), hsh(n + 1.0), f.x), mix(hsh(n + 57.0), hsh(n + 58.0), f.x), f.y); }',
  'vec2 fern(float x, float y, float h){ float v = y/h; return texture2D(tFern, vec2(x*0.25, clamp(v, 0.004, 0.996))).rg*step(0.004, v)*smoothstep(0.996, 0.97, v); }',
  'void main(){',
  '  float X = mix(uBox.x, uBox.y, vUv.x), Y = mix(uBox.z, uBox.w, vUv.y), x = X + uRun;',   // (x: where on the strip)
  '  float top = 0.02*sin(x*1.7) + 0.012*sin(x*4.1 + 1.0), d = top - Y;',
  '  vec3 n = uNeb > 0.5 ? texture2D(tNeb, gl_FragCoord.xy/uScr).rgb : vec3(0.2, 0.12, 0.3); vec3 nt = n/(max(n.r, max(n.g, n.b)) + 0.12);',
  '  vec3 col = vec3(0.0); float a = 0.0;',
  '  if(d > 0.0){',
  '    float q = vn2(vec2(x*1.3, Y*2.2))*0.6 + vn2(vec2(x*3.7 + 5.0, Y*5.1))*0.4, deep = smoothstep(0.2, 1.7, d);',
  '    vec3 moss = mix(vec3(0.008, 0.03, 0.05), vec3(0.05, 0.27, 0.24), smoothstep(0.3, 0.85, q));',
  '    float pool = smoothstep(0.55, 0.95, vn2(vec2(x*0.7 + 3.0, 1.5)))*smoothstep(0.75, 0.0, d);',   // (moonlight, in pools)
  '    vec3 c = mix(moss, vec3(0.012, 0.018, 0.06) + nt*0.07*q, deep) + vec3(0.42, 0.6, 0.9)*pool*(0.12 + 0.3*q);',
  '    c += vec3(0.35, 0.75, 0.7)*smoothstep(0.05, 0.0, d)*0.4;',   // (its top, lit)
  '    vec2 sg = vec2(x, Y)*13.0; float sr = hsh(floor(sg.x)*7.3 + floor(sg.y)*19.1);',
  '    c += mix(vec3(0.7, 0.85, 1.0), vec3(1.0, 0.9, 0.7), step(0.96, sr))*step(0.92, sr)*smoothstep(0.12, 0.0, length(fract(sg) - 0.5))*(0.6 + 0.4*sin(uT*0.6 + sr*30.0))*smoothstep(0.4, 1.0, d);',   // (stars, deep down)
  '    col = c; a = 0.92*smoothstep(2.3, 1.4, d); }',
  '  float sway = 0.018*sin(uT*0.55 + x*1.3)*max(0.0, Y + 0.05)*3.0;',
  '  vec2 f2 = fern(x*0.86 + 1.7 + sway*0.6, Y + 0.04, 0.7), f1 = fern(x + sway, Y + 0.1, 0.6);',   // (the far row, and the near one)
  '  float hi = smoothstep(-0.1, 0.45, Y); vec3 leaf = mix(mix(vec3(0.015, 0.1, 0.12), vec3(0.09, 0.46, 0.42), hi), nt*0.35, 0.2);',
  '  col = mix(col, leaf*0.42 + vec3(0.02, 0.05, 0.13), f2.g*0.75) + vec3(0.16, 0.3, 0.5)*f2.r*0.35; a = max(a, f2.g*0.55);',
  '  col = mix(col, leaf, f1.g*0.9) + vec3(0.42, 0.78, 0.85)*f1.r*(0.15 + 0.7*hi); a = max(a, f1.g*0.9);',
  '  float m = vn2(vec2(x*0.9 - uT*0.06, Y*2.4 + 9.0))*0.65 + vn2(vec2(x*2.1 + uT*0.05, Y*4.0))*0.35, band = smoothstep(0.62, 0.05, Y)*smoothstep(-0.55, -0.05, Y);',   // (low mist, drifting)
  '  float mi = band*smoothstep(0.35, 0.8, m)*0.42; col = mix(col, vec3(0.42, 0.55, 0.85) + nt*0.12, mi); a = max(a, mi*0.6);',
  '  float cell = floor(x/0.36), h = hsh(cell*3.17), cx = (cell + 0.5 + 0.5*(hsh(cell*5.3) - 0.5))*0.36, Xc = cx - uRun;',   // (his lights: each wakes as a whole, once he has passed it)
  '  float wake = step(0.25, h)*smoothstep(0.55, -0.15, Xc)*exp(min(0.0, Xc)*0.3); vec2 p = vec2(x - cx, Y + 0.05 + 0.16*hsh(cell*7.7)); float r = length(p), an = atan(p.y, p.x);',
  '  float petal = smoothstep(0.012, 0.0, r - (0.034 + 0.018*cos(an*5.0 + h*6.0))*(0.6 + 0.4*wake));',
  '  col += (mix(vec3(0.55, 0.85, 1.0), vec3(1.0, 0.86, 0.6), step(0.75, h))*(petal*0.9 + smoothstep(0.02, 0.0, r)*0.6) + vec3(0.2, 0.6, 0.75)*exp(-r*r*60.0)*0.5)*wake; a = max(a, petal*wake);',
  '  float fade = smoothstep(0.0, 0.2, vUv.x)*smoothstep(1.0, 0.8, vUv.x);',
  '  a *= fade; col *= fade;',
  '  gl_FragColor = vec4(col*uO, a*min(1.0, uO*1.3)*uDim); }'].join('\n');
// For the scene that is being made (rig: what now-light.js lends each part). step(level): once a frame, after the eye has been
// placed; level: how much of a ghost is to be seen now. Both are built the first time he comes, while he is still faint.
const FLAT_VS = 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }';
function createForest(rig, ghosts){
  const { THREE, doc, renderer, scene, camera, small } = rig, GH = NOWLIGHT.GHOST, D = GH.DEER, FO = D.FOREST, FF = D.FIREFLIES; let made = null;
  const blend = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide };
  function make(){
    const B = FO.BOX, tex = new THREE.CanvasTexture(fernTile(doc)); tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping; tex.minFilter = THREE.LinearMipmapLinearFilter;
    const geo = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(12), 3); pos.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', pos); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2)); geo.setIndex([0, 1, 2, 2, 1, 3]);
    const mat = new THREE.ShaderMaterial(Object.assign({ vertexShader: FLAT_VS, fragmentShader: FOREST_FS, uniforms: { uT: { value: 0 }, uRun: { value: 0 }, uO: { value: 0 }, uDim: { value: GH.DIM_BEHIND }, uBox: { value: new THREE.Vector4(B[0], B[1], B[2], B[3]) }, uScr: { value: new THREE.Vector2(1, 1) }, tNeb: { value: null }, uNeb: { value: 0 }, tFern: { value: tex } } }, blend));
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2.5; mesh.visible = false; scene.add(mesh);   // (over the tape, under the pictures)
    // the fireflies: over the whole screen, a few large and most small, rising slowly, each glowing and dimming in its own slow time
    const n = small ? FF.SMALL : FF.COUNT, q = rng(83), at = new Float32Array(n*3), ph = new Float32Array(n*3);
    for(let i = 0; i < n; i++){ const b = q(); at[i*3] = q()*2.2 - 1.1; at[i*3 + 1] = q()*2.4 - 1.2; at[i*3 + 2] = FF.SIZE[0] + (FF.SIZE[1] - FF.SIZE[0])*b*b*b; ph[i*3] = q()*TAU; ph[i*3 + 1] = mix(FF.RISE[0], FF.RISE[1], q()); ph[i*3 + 2] = mix(FF.GLOW_HZ[0], FF.GLOW_HZ[1], q())*TAU; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(at, 3)); pg.setAttribute('ph', new THREE.BufferAttribute(ph, 3));
    const pm = new THREE.ShaderMaterial(Object.assign({}, blend, { uniforms: { uT: { value: 0 }, uA: { value: 0 }, uPx: { value: 1 }, tNeb: { value: null }, uNeb: { value: 0 }, uTint: { value: FF.TINT } },
      vertexShader: 'attribute vec3 ph; uniform float uT, uPx; varying float vL; varying vec2 vC;\nvoid main(){ float y = mod(position.y + 1.2 + uT*ph.y*2.0, 2.4) - 1.2, x = position.x + 0.05*sin(uT*0.31 + ph.x) + 0.02*sin(uT*0.83 + ph.x*2.3); y += 0.02*sin(uT*0.47 + ph.x*1.7);\n  float s = 0.5 + 0.5*sin(uT*ph.z + ph.x*3.0); vL = 0.12 + 0.88*s*s; vC = vec2(x, y)*0.5 + 0.5; gl_PointSize = position.z*uPx; gl_Position = vec4(x, y, 0.0, 1.0); }',
      fragmentShader: 'precision mediump float; uniform float uA, uNeb, uTint; uniform sampler2D tNeb; varying float vL; varying vec2 vC;\nvoid main(){ float r = length(gl_PointCoord - 0.5)*2.0; if(r > 1.0) discard;\n  vec3 n = uNeb > 0.5 ? texture2D(tNeb, clamp(vC, 0.0, 1.0)).rgb : vec3(0.3, 0.2, 0.5); n = n/(max(n.r, max(n.g, n.b)) + 0.05);\n  float halo = (1.0 - r)*(1.0 - r), core = 1.0 - smoothstep(0.05, 0.22, r); vec3 c = mix(vec3(1.0, 0.8, 0.38), n, uTint)*halo*0.55 + vec3(1.0, 0.94, 0.74)*core; gl_FragColor = vec4(c*vL*uA, 0.0); }' }));
    const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; pts.renderOrder = 6; pts.visible = false; scene.add(pts);
    made = { pos: pos, mat: mat, mesh: mesh, pts: pts, pm: pm };
    mesh.visible = pts.visible = true; renderer.compile(scene, camera); mesh.visible = pts.visible = false;   // (made ready now: the moment itself then blooms in with no hitch)
  }
  function step(level){
    const R = ghosts.deer, on = ghosts.active && ghosts.kind === 'deer' && R.on; if(on && !made) make();
    const a = on ? level*R.forest : 0;
    if(!(a > 0.002)){ if(made) made.mesh.visible = made.pts.visible = false; return; }
    const B = FO.BOX, P = made.pos.array, U = made.mat.uniforms, V = made.pm.uniforms, t = ghosts.still ? 2 : ghosts.t, neb = !!(rig.neb.rt && rig.neb.on > 0.01), nt = neb ? rig.neb.rt.texture : null;
    U.uT.value = V.uT.value = t; U.uRun.value = ghosts.still ? 0 : R.run/R.k; renderer.getDrawingBufferSize(U.uScr.value); U.uNeb.value = V.uNeb.value = neb ? 1 : 0; U.tNeb.value = V.tNeb.value = nt;
    for(let c = 0; c < 4; c++){ const X = (c & 1 ? B[1] : B[0])*R.k, Y = (c & 2 ? B[3] : B[2])*R.k; for(let i = 0; i < 3; i++) P[c*3 + i] = R.o[i] + R.x[i]*X + R.y[i]*Y; }
    made.pos.needsUpdate = true; U.uO.value = Math.min(1, a*FO.LIGHT); made.mesh.visible = true;
    V.uA.value = Math.min(1, a*FF.LIGHT); V.uPx.value = renderer.getPixelRatio(); made.pts.visible = true;
  }
  return { step: step };
}

// ---- Where he has got to (no browser needed) ----------------------------------------
// h: what createGhosts lends him (its puffs, its strip, its random numbers).
function createDeerWalk(h){
  const { G, base, r, frameAt, showing, appear, hold, free, slot, lastU } = h, N = NOWLIGHT.GHOST, D = N.DEER, W = D.WALK, L = D.LISTEN, f = { o: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0], lean: 0 };
  const S = { on: false, phase: 'run', bt: 0, head: 0, head0: 0, to: 0, pace: 0, age: 0, size: 1, motes: 0, speed: 0 }, FRONT = 0.62;   // (FRONT: his breast, ahead of his middle)
  const P = G.deer = { on: false, o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], k: 0, a: 0, gait: 0, fawn: 0, raise: 0, reach: W.REACH, forest: 0, run: 0 };
  // where his puffs are as he breaks up: over him and his fawn [x0, y0, x1, y1, how wide, how many of a hundred]
  const OVER = [[-0.45, 0.82, 0.4, 0.82, 0.16, 30], [0.36, 0.95, 0.7, 1.35, 0.1, 13], [0.7, 1.4, 0.95, 1.3, 0.05, 6], [0.62, 1.55, 0.55, 2.25, 0.16, 16], [0.36, 0.6, 0.38, 0.05, 0.04, 8], [-0.42, 0.62, -0.46, 0.05, 0.04, 8], [-1.6, 0.42, -1.05, 0.42, 0.1, 13], [-1.1, 0.5, -0.95, 0.72, 0.06, 6]];
  function clear(){ S.on = false; P.on = false; P.a = 0; P.forest = 0; }
  function begin(o, share){
    const short = o.right - o.left < N.TRAIN.SHORT_VIEW; S.size = (short ? D.SHORT.SIZE : 1)*N.DEPTH.deer.SIZE;
    // (where the tape curls far off, the view counts many more frames on the right: he does not go out there after them)
    const right = Math.min(o.right, o.c + D.NEAR); S.pace = short ? D.SHORT.PACE : Math.max(D.PACE[0], Math.min(D.PACE[1], (right - o.left)/D.RUN_S));
    const k = base.filmH*D.SIZE*S.size, first = base.U0 + 0.4 + (FRONT + 2)*k/base.pitch;                    // (the first place he can be with all of him, and his fawn, on the strip)
    S.on = true; S.phase = 'run'; S.bt = 0; S.age = 0; S.motes = 0; S.speed = S.pace; P.gait = P.fawn = 0.1; P.raise = G.still ? 1 : 0; P.reach = W.REACH; P.run = 0;
    const to = o.c + (short ? D.SHORT.TO : D.TO)*(right - o.c);
    S.head = Math.min(lastU - 0.2, Math.max(first, G.still ? o.c + 0.25*(right - o.c) + k/base.pitch : to - S.pace*D.WALK_S)); S.head0 = S.head; S.to = Math.max(S.head + 0.5, to);
    let i = 0; const n = Math.round(D.SPRAY*share);
    for(let j = 0; j < n; j++){ let w = (j + 0.5)/n*100, b = OVER[0]; for(const q of OVER){ if(w < q[5]){ b = q; break; } w -= q[5]; }
      const u = r(), X = mix(b[0], b[2], u) + (r() - 0.5)*2*b[4], Y = mix(b[1], b[3], u) + (r() - 0.5)*2*b[4]; hold(i++, 0, X, Math.max(0.03, Y), (r() - 0.5)*0.08, mix(D.PUFF[0], D.PUFF[1], r()), 0.3, Math.max(0, Math.min(1, (1.1 - X)/2.9))); }
    G.bound = i;
  }
  function step(dt, along){
    if(!appear(D.IN_S)) return;
    const k = base.filmH*D.SIZE*S.size, still = G.still, perFrame = k/base.pitch; S.age += dt;
    // he walks, stops to listen, and walks on. (He goes along with the eye, as the others do; but while he stands he stands on the
    // strip, unless the eye is going by too quickly for that.) His stride goes with the way he has gone, so his hooves do not slide.
    const listen = still ? 1 : sstep(L.AT, L.AT + L.IN, S.age)*(1 - sstep(L.AT + L.IN + L.HOLD, L.AT + L.IN + L.HOLD + L.OUT, S.age));
    if(!still){
      const eye = dt > 0 ? along/dt : 0, stay = listen*(1 - sstep(L.EYE[0], L.EYE[1], eye)), go = S.pace*dt*(1 - stay) + along*(1 - stay), was = S.head;
      S.to += along; S.head = Math.min(lastU, S.head + go); const way = (S.head - was)/perFrame;               // (in his own units)
      if(dt > 0) S.speed += (way/dt - S.speed)*(1 - Math.exp(-dt/0.6)); P.reach = W.REACH*(1 + W.LONGER*sstep(W.QUICK[0], W.QUICK[1], S.speed));
      const stride = 2*P.reach/W.DOWN; P.gait = (P.gait + way/stride) % 1; P.fawn = (P.fawn + way/(2*W.REACH/W.DOWN*D.FAWN.SIZE)) % 1;
      if(S.phase === 'run' && (S.age >= D.WALK_S + L.HOLD + L.IN || S.head >= lastU - 0.3)){ S.phase = 'break'; S.bt = 0; }
      if(S.phase === 'break') S.bt += dt;
    }
    P.raise = listen;
    G.head = S.head; G.to = S.to; G.pace = S.pace; G.phase = S.phase; G.bt = S.bt; G.U = S.head;
    frameAt(S.head - FRONT*perFrame, D.ACROSS, f); for(let c = 0; c < 3; c++) f.o[c] -= f.z[c]*D.BACK;
    const shown = showing(dt, f.lean), lit = G.show*shown, at3 = (i, X, Y, Z) => { for(let n = 0; n < 3; n++) G.pos[i*3 + n] = f.o[n] + f.x[n]*X*k + f.y[n]*Y*k + f.z[n]*Z*k; };
    for(let i = 0; i < G.bound; i++){
      if(G.mode[i] !== 1) continue;
      at3(i, G.lx[i], G.ly[i], h.lz[i]); G.size[i] = h.s0[i]*k; G.alpha[i] = 0;
      if(S.phase === 'break' && S.bt >= D.BREAK_S*h.order[i]){ const j = 0.1, c = S.speed*k*D.CARRY;
        free(i, f.x[0]*c + (r() - 0.5)*j, f.x[1]*c + (r() - 0.5)*j, f.x[2]*c + (r() - 0.5)*j, f.y[0]*D.RISE, f.y[1]*D.RISE, f.y[2]*D.RISE, mix(D.DUST_S[0], D.DUST_S[1], r()), 0.5, D.GOLD); h.a0[i] = D.DUST_LIGHT*lit; h.s0[i] = G.size[i]; }
    }
    // little lights let go from the ground where he has walked, rising slowly
    if(!still && S.phase === 'run'){ const M = D.MOTES; S.motes += M.RATE*dt;
      while(S.motes >= 1){ S.motes -= 1; const i = slot(); if(i < 0) break; at3(i, 0.45 - 2.3*r(), 0.02 + 0.12*r(), (r() - 0.5)*0.05);
        G.gold[i] = M.GOLD; h.a0[i] = M.LIGHT*lit; h.s0[i] = mix(M.SIZE[0], M.SIZE[1], r())*k; G.size[i] = h.s0[i]; G.alpha[i] = 0; const up = mix(M.RISE[0], M.RISE[1], r());
        free(i, 0, 0, 0, f.y[0]*up, f.y[1]*up, f.y[2]*up, mix(M.LIFE[0], M.LIFE[1], r()), 0.6, M.GOLD); } }
    G.quads = 0; P.on = true; for(let c = 0; c < 3; c++){ P.o[c] = f.o[c]; P.x[c] = f.x[c]; P.y[c] = f.y[c]; }
    const whole = still || S.phase === 'run' ? 1 : 1 - sstep(0, D.BREAK_S, S.bt), FO = D.FOREST, s1 = FO.AT + FO.IN + FO.HOLD;
    P.k = k; P.a = lit*D.BODY*whole; P.run = (S.head - S.head0)*base.pitch;                                    // (how far he has walked: the forest keeps its place on the strip)
    P.forest = G.show*sstep(FO.AT, FO.AT + FO.IN, S.age)*(1 - sstep(s1, s1 + FO.OUT, S.age))*whole;
  }
  return { state: S, begin: begin, step: step, clear: clear, over: () => !S.on || (S.phase === 'break' && S.bt >= D.BREAK_S) };
}

Object.assign(parts, { DEER_KIND, DEER_BOX, deerPose, deerPainter, createForest, createDeerWalk });
})(typeof window !== 'undefined' ? window : this, typeof module === 'object' && !!module.exports);
