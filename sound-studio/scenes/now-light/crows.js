// Now Light 🎞️, its ghost crows: black crows with a violet-blue edge that fly in from the far sky and land on the top edge of the
// tape, one by one. In the air they are wings, body and tail, with no head: the face forms out of the glow once they are down, and
// goes back into it before they leave. They ride the tape as it moves, and live there as crows do: a hop, a fluff, a shift of the feet, a tilt of the
// head, a silent caw; and now and then one turns its head and looks at you. When their turn is over they take off and fly out of
// the scene, one by one. Where they are (no browser needed), their painting, and how they are drawn. (ghosts.js, read after this
// one, gives them their turns. CROWS in settings.js.)
(function(root, node){
'use strict';
const parts = node ? require('./settings.js') : root.NowLightParts;   // (settings.js, read before this one, begins the list)
const { NOWLIGHT, rng, sstep, clamp01 } = parts;
const TAU = Math.PI*2, mix = (a, b, w) => a + (b - a)*w;

// the pictures on the sheet: six of the wings' beat, a sitting body (and one with its feet shifted), its head from the side,
// half turned, facing you and cawing, a puff of smoke and a feather
const CROW_CELL = { FLAPS: 6, BODY: 6, PUFF: 7, BODY2: 8, FEATHER: 9, HEAD: 10, TURN: 11, FACE: 12, CAW: 13 };
const CROW_LIFT = [-0.45, -0.15, 0.15, 0.45, 0.72, 1];
const NECK = [0.075, -0.33];   // where a sitting crow's head turns, from its feet

// ---- Where they are (no browser needed) ----------------------------------------------
// start(o) begins a visit; o: { reduce, small, last } (last: the song's last flock). step(dt, env) once a frame while one is
// there; env: { W, H (the screen, y down), unit (the tape's height on the screen, at the eye), spot(U) => { x, y, unit, rot }
// (the tape's top edge at place U along it: where that is on the screen, how tall the tape looks there and how it slopes),
// place(share) => U (the place on the tape now at that share of the screen's width; null: none), level (0..1: the sheen),
// leaving }. beat() on a beat of the song. What is to be drawn is in `sprites`:
// { x, y, size, rot, flip, cell, alpha, sheen, z, front (0 behind the tape .. 1 in front), kind (0 crow, 1 smoke) }, farthest first.
function createCrowFlock(seed){
  const K = NOWLIGHT.GHOST.CROWS, r = rng(seed || 20261222);
  const S = { active: false, still: false, age: 0, sheen: 0, len: 0, max: 0, came: 0, gap: 0, off: 0, beat: false, beatAt: -1e9, last: false, crows: [], puffs: [], sprites: [], events: 0 };
  const between = a => a[0] + (a[1] - a[0])*r();
  function start(o){
    o = o || {};
    S.active = true; S.still = !!o.reduce; S.last = !!o.last; S.age = 0; S.sheen = 0; S.came = 0; S.gap = K.FIRST_S; S.off = 0; S.beat = false; S.beatAt = -1e9;
    S.len = S.last ? K.LAST_S : K.VISIT_S; S.max = o.small ? K.SMALL : K.COUNT; S.crows.length = 0; S.puffs.length = 0; S.sprites.length = 0; S.events++;
  }
  function beat(){ if(S.active && !S.still){ S.beat = true; S.beatAt = S.age; } }
  function clear(){ S.active = false; S.sprites.length = 0; S.puffs.length = 0; S.crows.length = 0; }
  const widthAt = sp => sp.unit*K.PERCH*0.8;                  // how much of the tape a sitting crow takes
  // a free place on the tape, between these shares of the screen: not on another crow's
  function freeSpot(env, lo, hi, self){
    for(let n = 0; n < 14; n++){
      const U = env.place(lo + (hi - lo)*r()); if(U === null || U === undefined) continue;
      const sp = env.spot(U); if(sp.x < env.W*K.EDGE*1.6 || sp.x > env.W*(1 - K.EDGE*1.6) || sp.y < env.H*0.1 || sp.y > env.H*0.92) continue;
      if(S.crows.every(c => c === self || c.state === 'off' || c.state === 'gone' || Math.abs(env.spot(c.U).x - sp.x) > widthAt(sp)*(n < 9 ? 1 : 0.7))) return U;
    }
    return null;
  }
  function newCrow(U){
    const c = { state: 'in', U: U, t: 0, dur: between(K.ARRIVE_S), x: 0, y: 0, z: 2.4, dir: r() < 0.5 ? -1 : 1, act: '', want: '', face: 0, actT: 0, actDur: 0, next: 0.6 + between(K.ACT_GAP_S), look: between(K.LOOK_GAP_S)*0.6, looking: -1, lookDur: 0,
                hop: 0, from: U, to: U, phase: r()*TAU, flap: between(K.FLAP), u: r(), v: r(), w: r(), puff: 0, order: r() };
    S.crows.push(c); S.came++; return c;
  }
  const smoke = (x, y, size, z, alpha, cell, vy) => { if(S.puffs.length >= K.PUFFS) S.puffs.shift();
    S.puffs.push({ x: x, y: y, z: z, size: size, alpha: alpha, cell: cell, age: 0, life: between(cell === CROW_CELL.FEATHER ? K.FEATHER_S : K.SMOKE_S), vx: (r() - 0.5)*size*0.3, vy: vy + (r() - 0.5)*size*0.2, rot: r()*TAU, turn: (r() - 0.5)*1.6 }); };
  // a breath of mist about a crow's neck, as its face forms or goes
  function mist(c, sp){ const B = sp.unit*K.PERCH; for(let n = 0; n < 4; n++) smoke(sp.x + (NECK[0]*c.dir + (r() - 0.5)*0.2)*B, sp.y + (NECK[1] - 0.06 + (r() - 0.5)*0.14)*B, B*(0.22 + 0.16*r()), c.z, 0.5, CROW_CELL.PUFF, -B*0.08); }
  function takeOff(c, env, sp){
    c.state = 'off'; c.t = 0; c.dur = between(K.OFF_S); c.sx = sp.x; c.sy = sp.y; c.su = sp.unit; c.sz = c.z; c.act = ''; c.looking = -1;
    // out of the scene: its face goes back into the glow, it crouches, and up it goes; some come toward you, the rest get small
    c.near = c.u < 0.4;
    c.ex = sp.x + (c.w - 0.5)*env.W*0.36;                     // up and over the top of the screen, leaning a little to one side
    c.ey = -0.14*env.H - sp.unit;
    c.hidden = false;
    for(let n = 0; n < 2; n++) smoke(sp.x + (r() - 0.5)*sp.unit*0.2, sp.y, sp.unit*0.08, c.z, 0.7, CROW_CELL.FEATHER, sp.unit*0.05);
  }
  // one thing a perched crow does; hops and caws wait a moment for a beat
  function choose(c, env, sp){
    if(!c.want){ const q = r(); c.want = q < 0.24 ? 'hop' : q < 0.42 ? 'fluff' : q < 0.62 ? 'shift' : q < 0.84 ? 'tilt' : 'caw'; }
    const act = c.want;
    if((act === 'hop' || act === 'caw') && S.age - S.beatAt > 0.08 && c.next > -1.2) return;       // (no beat yet: it waits, but not long)
    c.want = ''; c.act = act; c.actT = 0; c.actDur = K.ACT_S[act]; c.side = r() < 0.5 ? -1 : 1;
    if(act === 'hop'){                                        // a step along the tape, away from whoever is near; not off the screen
      const step = sp.unit*K.PERCH*(0.28 + 0.2*r()); let dir = c.side;
      if(sp.x < env.W*0.3) dir = 1; else if(sp.x > env.W*0.8) dir = -1;
      const to = env.place((sp.x + dir*step)/env.W);
      if(to === null || to === undefined || !S.crows.every(o => o === c || o.state !== 'perch' || Math.abs(env.spot(o.U).x - (sp.x + dir*step)) > widthAt(sp)*0.7)){ c.act = 'tilt'; c.actDur = K.ACT_S.tilt; return; }
      c.from = c.U; c.to = to; c.dir = dir;
    }
  }
  // its sprites: the body, then the head on it (turned, tilted)
  function sit(out, c, sp, alpha){
    const B = sp.unit*K.PERCH, still = S.still, k = c.actDur ? clamp01(c.actT/c.actDur) : 0, bump = Math.sin(Math.PI*k);
    let rot = sp.rot, sx = 1, sy = 1 + (still ? 0 : 0.012*Math.sin(S.age*1.7 + c.phase)), lift = 0, head = 0, up = 0, cell = CROW_CELL.BODY, headCell = CROW_CELL.HEAD, wings = 0;
    if(c.act === 'hop'){ lift = bump*B*0.22; sy *= 1 - 0.12*(1 - sstep(0, 0.2, k)) + 0.05*bump; wings = bump; head = -0.12*bump*c.dir; }
    else if(c.act === 'fluff'){ const f = sstep(0, 0.3, k)*(1 - sstep(0.7, 1, k)); sx = 1 + 0.16*f; sy *= 1 + 0.1*f; up = -0.03*f; rot += f*0.035*Math.sin(c.actT*13); }
    else if(c.act === 'shift'){ if(k > 0.25 && k < 0.75) cell = CROW_CELL.BODY2; rot += c.side*0.07*bump; }
    else if(c.act === 'tilt'){ head = c.side*0.42*sstep(0, 0.25, k)*(1 - sstep(0.75, 1, k)); }
    else if(c.act === 'caw'){ const f = sstep(0, 0.2, k)*(1 - sstep(0.78, 1, k)); head = -0.45*f*c.dir; if(f > 0.5) headCell = CROW_CELL.CAW; sy *= 1 - 0.05*f; rot += 0.08*f*c.dir; }
    // looking at you: the head comes round by the half turn, stays, and goes back
    let flip = c.dir;
    if(c.looking >= 0){ const t = c.looking, turn = K.TURN_S; if(t < turn || t > c.lookDur - turn) headCell = CROW_CELL.TURN; else { headCell = CROW_CELL.FACE; flip = 1; head = 0.16*Math.sin(c.phase)*sstep(turn, turn + 0.5, t); } }
    const co = Math.cos(rot), si = Math.sin(rot), x = sp.x, y = sp.y - lift, nx = NECK[0]*c.dir*B*sx, ny = (NECK[1] + up)*B*sy;
    out.push({ x: x, y: y, size: B, rot: rot, flip: c.dir, sx: sx, sy: sy, cell: cell, alpha: alpha, sheen: S.sheen, z: c.z, front: 1, kind: 0 });
    const f = c.face, sunk = (1 - f)*B*0.09;                 // (as it forms it rises out of the neck)
    if(f > 0.01) out.push({ x: x + nx*co - (ny + sunk)*si, y: y + nx*si + (ny + sunk)*co, size: B*(0.72 + 0.28*f), rot: rot + head, flip: flip, cell: headCell, alpha: alpha*sstep(0, 1, f), sheen: S.sheen, z: c.z, front: 1, kind: 0 });
    if(wings > 0.3) out.push({ x: x, y: y - B*0.24, size: B*0.85, rot: rot, flip: 1, cell: 3 + Math.round(wings*2), alpha: alpha*(wings - 0.3)*1.1, sheen: S.sheen, z: c.z + 0.001, front: 1, kind: 0 });
  }
  function flying(out, c, x, y, size, rot, lift, z, alpha, front){
    out.push({ x: x, y: y, size: size, rot: rot, flip: 1, cell: Math.max(0, Math.min(CROW_CELL.FLAPS - 1, Math.floor(lift*CROW_CELL.FLAPS))), alpha: alpha, sheen: S.sheen, z: z, front: front, kind: 0 });
  }
  function still(env){
    // Reduce Motion: they sit on the tape's top edge and nothing of theirs moves; they fade in, stay and fade away. They hold their
    // places on the screen (the tape goes on under them): riding it they would be carried out of sight long before the end
    if(!S.came){ for(let i = 0; i < S.max; i++){ const share = K.LAND[0] + (K.LAND[1] - K.LAND[0])*(i + 0.35 + 0.3*r())/S.max, U = env.place(share);   // (spread evenly)
        if(U !== null && U !== undefined){ const c = newCrow(U); c.state = 'perch'; c.share = share; c.face = 1; } } S.came = S.came || 1; }
    const a = sstep(0, K.STILL_IN_S, S.age)*(1 - sstep(S.len - K.STILL_OUT_S, S.len, S.age)), out = S.sprites; out.length = 0;
    for(const c of S.crows){ const U = env.place(c.share); if(U !== null && U !== undefined) c.U = U; const sp = env.spot(c.U); c.z = depthOf(env, sp); c.x = sp.x; c.y = sp.y; sit(out, c, sp, a); }
    out.sort((p, q) => q.z - p.z);
    if(S.age >= S.len) clear();
  }
  const depthOf = (env, sp) => Math.max(0.7, Math.min(2.6, env.unit/Math.max(1, sp.unit)));
  function step(dt, env){
    if(!S.active) return S;
    dt = Math.max(0, Math.min(0.1, dt || 0)); S.age += dt;
    const level = clamp01(env.level || 0); S.sheen += (level - S.sheen)*(1 - Math.exp(-dt/(level > S.sheen ? 0.45 : 0.9)));
    if(S.still){ still(env); return S; }
    const leaving = !!env.leaving || S.age >= S.len - K.LEAVE_S, left = S.len - K.LEAVE_S - S.age;
    // they come one by one, on the beat; one carried off leaves a place, and while there is time another comes to it
    const here = S.crows.filter(c => c.state === 'in' || c.state === 'perch').length;
    S.gap += dt;
    if(!leaving && here < S.max && S.came < S.max*3 && (S.came < S.max || left > K.REFILL_S) && ((S.beat && S.gap >= K.GAP_S) || S.gap >= K.MOST_GAP_S)){
      const U = S.came < S.max ? freeSpot(env, K.LAND[0], K.LAND[1]) : freeSpot(env, 0.55, K.LAND[1]);
      if(U !== null){ const c = newCrow(U); c.fx = env.spot(U).x + (c.u - 0.5)*env.W*0.3; c.fy = env.H*(0.04 + 0.12*c.v); S.gap = 0; }   // (from high over its place: it comes down to the tape)
    }
    S.beat = false;
    // ...and go one by one
    if(leaving){ S.off -= dt;
      if(S.off <= 0){ const sitting = S.crows.filter(c => c.state === 'perch').sort((a, b) => a.order - b.order)[0];
        if(sitting){ takeOff(sitting, env, env.spot(sitting.U)); S.off = env.leaving ? K.HURRY_GAP_S : between(K.LEAVE_GAP_S); } } }
    let acting = 0, looking = 0; for(const c of S.crows){ if(c.act) acting++; if(c.looking >= 0) looking++; }
    const groups = [];
    for(const c of S.crows){
      if(c.state === 'gone') continue;
      c.t += dt; const out = [];
      if(c.state === 'in'){                                   // down out of the far sky to its place (which moves with the tape), braking
        const sp = env.spot(c.U), k = clamp01(c.t/c.dur), e = 1 - Math.pow(1 - k, 2.2), B = sp.unit*K.PERCH, tz = depthOf(env, sp);
        const mx = (c.fx + sp.x)/2 + (c.w - 0.5)*env.W*0.16, my = Math.min(c.fy, sp.y) - env.H*0.03;
        const x = (1 - e)*(1 - e)*c.fx + 2*(1 - e)*e*mx + e*e*sp.x, y = (1 - e)*(1 - e)*c.fy + 2*(1 - e)*e*my + e*e*(sp.y - B*0.25);
        c.z = mix(2.5, tz, e); const size = sp.unit*K.SIZE*tz/c.z, landing = sstep(0.86, 1, k);
        const beatOf = 0.5 + 0.5*Math.sin(c.phase + S.age*TAU*c.flap*(k > 0.75 ? 1.7 : 1));
        if(landing < 1) flying(out, c, x, y, size, Math.max(-0.4, Math.min(0.4, (sp.x - c.fx)/env.W*(1 - k))), k > 0.75 ? 0.5 + 0.5*beatOf : beatOf, c.z, sstep(0, 0.3, k)*(1 - landing), sstep(0.45, 0.8, k));
        if(landing > 0) sit(out, c, sp, landing);
        c.x = x; c.y = y; c.puff += dt;
        if(c.puff >= K.TRAIL_S && k < 0.85){ c.puff = 0; smoke(x, y + size*0.1, size*between([0.26, 0.4]), c.z, K.SMOKE, CROW_CELL.PUFF, -size*0.03); }
        if(k >= 1){ c.state = 'perch'; c.t = 0; c.x = sp.x; c.y = sp.y; c.next = 0.4 + between(K.ACT_GAP_S); mist(c, sp); }
      } else if(c.state === 'perch'){
        const sp = env.spot(c.U); c.z = depthOf(env, sp); c.x = sp.x; c.y = sp.y;
        // carried to the edge of the screen: off it goes, before the others
        if(sp.x < env.W*K.EDGE || sp.x > env.W*(1 - K.EDGE) || sp.y < env.H*0.07 || sp.y > env.H*0.95){ takeOff(c, env, sp); }
        else {
          c.face = Math.min(1, c.face + dt/K.FACE_S);
          if(c.face < 1){ /* (its face is still forming) */ }
          else if(c.act){ c.actT += dt; if(c.act === 'hop'){ const k = clamp01(c.actT/c.actDur); c.U = mix(c.from, c.to, k*k*(3 - 2*k)); }
              if(c.actT >= c.actDur){ c.act = ''; c.actDur = 0; acting--; c.next = between(K.ACT_GAP_S); } }
          else if(c.looking < 0){ c.next -= dt; if(c.next <= 0 && acting < K.ACTS_AT_ONCE){ choose(c, env, sp); if(c.act) acting++; } }
          if(c.face < 1){ /* (no looking without a face) */ }
          else if(c.looking >= 0){ c.looking += dt; if(c.looking >= c.lookDur){ c.looking = -1; looking--; c.look = between(K.LOOK_GAP_S); } }
          else { c.look -= dt; if(c.look <= 0 && !c.act && looking < K.LOOKS_AT_ONCE){ c.looking = 0; c.lookDur = between(K.LOOK_S); looking++; } }
          const now_ = env.spot(c.U); c.x = now_.x; c.y = now_.y; sit(out, c, now_, 1);
        }
      }
      if(c.state === 'off'){                                   // a crouch, then up and away
        const up = c.t - K.CROUCH_S;
        if(up < 0){ const k = sstep(K.CROUCH_S*0.55, K.CROUCH_S, c.t), sp = env.spot(c.U); c.sx = sp.x; c.sy = sp.y; out.length = 0;
          c.face = Math.max(0, c.face - dt/(K.CROUCH_S*0.6)); if(!c.hidden){ c.hidden = true; mist(c, sp); }
          sit(out, c, sp, 1); out[0].sy *= 1 - 0.16*k; }
        else {
          const k = clamp01(up/c.dur), e = k*k*(1.6 - 0.6*k), B = c.su*K.PERCH, lift = sstep(0, 0.1, k);
          const mx = c.sx + (c.ex - c.sx)*0.2, my = c.sy - env.H*0.16;
          const x = (1 - e)*(1 - e)*c.sx + 2*(1 - e)*e*mx + e*e*c.ex, y = (1 - e)*(1 - e)*(c.sy - B*0.25) + 2*(1 - e)*e*my + e*e*c.ey;
          c.z = mix(c.sz, c.near ? 0.75 : 2.4, e); const size = c.su*K.SIZE*c.sz/c.z;
          const beatOf = 0.5 + 0.5*Math.sin(c.phase + S.age*TAU*c.flap*1.5);
          out.length = 0; c.face = 0;
          if(lift < 1){ c.x = c.sx; sit(out, c, { x: c.sx, y: c.sy, unit: c.su, rot: 0 }, 1 - lift); }
          flying(out, c, x, y, size, Math.max(-0.45, Math.min(0.45, (c.ex - c.sx)/env.W*0.8)), beatOf, c.z, lift*(1 - sstep(0.82, 1, k)), c.near ? 1 : 1 - sstep(0.5, 0.9, k));
          c.x = x; c.y = y; c.puff += dt;
          if(c.puff >= K.TRAIL_S && k < 0.8){ c.puff = 0; smoke(x, y + size*0.1, size*between([0.26, 0.4]), c.z, K.SMOKE*(1 - k), CROW_CELL.PUFF, -size*0.03); }
          if(k >= 1) c.state = 'gone';
        }
      }
      if(out.length) groups.push({ z: c.z, out: out });
    }
    const puffs = [];
    for(let i = S.puffs.length - 1; i >= 0; i--){
      const p = S.puffs[i]; p.age += dt; if(p.age >= p.life){ S.puffs.splice(i, 1); continue; }
      p.x += p.vx*dt; p.y += p.vy*dt; const k = p.age/p.life, feather = p.cell === CROW_CELL.FEATHER;
      puffs.push({ x: p.x + (feather ? Math.sin(p.age*2.3 + p.rot)*p.size*0.3 : 0), y: p.y, z: p.z, size: p.size*(feather ? 1 : 1 + 1.4*k), rot: feather ? p.rot + p.turn*p.age : 0, flip: 1, cell: p.cell, alpha: p.alpha*sstep(0, 0.12, k)*(1 - sstep(0.35, 1, k)), sheen: S.sheen, front: 1, kind: 1 });
    }
    groups.sort((a, b) => b.z - a.z);
    S.sprites = puffs; for(const g of groups) for(const s of g.out) S.sprites.push(s);
    if(S.age > S.len - K.LEAVE_S + 0.5 && S.crows.every(c => c.state === 'gone') && !S.puffs.length) clear();
    else if(env.leaving && S.crows.every(c => c.state === 'gone') && !S.puffs.length) clear();
    return S;
  }
  return { state: S, start: start, step: step, beat: beat, clear: clear };
}

// ---- Their painting ------------------------------------------------------------------
// One sheet, painted once, on black: red is the glowing edge (and the smoke), green the sheen, blue the body. The colours are
// laid on as they are drawn, so the sheen can rise with the music with nothing painted again.
const SHEET = 1024, CELL = 256, BIRD = 226;
const SITS = [CROW_CELL.BODY, CROW_CELL.BODY2], HEADS = [CROW_CELL.HEAD, CROW_CELL.TURN, CROW_CELL.FACE, CROW_CELL.CAW];
// where in its cell a picture's own place is (a sitting body's feet, a head's neck; else its middle), as shares of the cell
const crowAnchor = cell => SITS.includes(cell) ? [0.56, 0.78] : HEADS.includes(cell) ? [0.42, 0.64] : [0.5, 0.5];
function spreadPath(g, lift){          // flying: wings with fingered tips and a wedge tail; no head and no beak (the face is for sitting down)
  const ty = -lift*0.3, my = -lift*0.17;
  g.beginPath();
  g.moveTo(0.045, -0.085);
  g.bezierCurveTo(0.14, -0.09 + my, 0.22, -0.13 + my, 0.3, -0.11 + my*1.2);
  g.quadraticCurveTo(0.4, -0.1 + ty*0.8, 0.52, -0.09 + ty);
  g.lineTo(0.42, -0.045 + ty*0.86); g.lineTo(0.5, -0.025 + ty*0.9); g.lineTo(0.39, -0.005 + ty*0.76); g.lineTo(0.46, 0.035 + ty*0.8);
  g.lineTo(0.35, 0.035 + ty*0.64); g.lineTo(0.39, 0.085 + ty*0.64);
  g.bezierCurveTo(0.27, 0.075 + my, 0.17, 0.095 + my*0.5, 0.062, 0.085);
  g.lineTo(0.095, 0.245); g.quadraticCurveTo(0, 0.315, -0.095, 0.245); g.lineTo(-0.062, 0.085);
  g.bezierCurveTo(-0.17, 0.095 + my*0.5, -0.27, 0.075 + my, -0.39, 0.085 + ty*0.64);
  g.lineTo(-0.35, 0.035 + ty*0.64); g.lineTo(-0.46, 0.035 + ty*0.8); g.lineTo(-0.39, -0.005 + ty*0.76); g.lineTo(-0.5, -0.025 + ty*0.9); g.lineTo(-0.42, -0.045 + ty*0.86); g.lineTo(-0.52, -0.09 + ty);
  g.quadraticCurveTo(-0.4, -0.1 + ty*0.8, -0.3, -0.11 + my*1.2);
  g.bezierCurveTo(-0.22, -0.13 + my, -0.14, -0.09 + my, -0.045, -0.085);
  g.quadraticCurveTo(0, -0.125, 0.045, -0.085);              // the shoulders, rounded over
  g.closePath();
}
function bodyPath(g, shifted){         // sitting, in profile, facing right, without its head: its feet at 0,0
  g.beginPath();
  g.moveTo(0.13, -0.37);
  g.bezierCurveTo(0.06, -0.41, -0.02, -0.36, -0.07, -0.31);       // the nape
  g.bezierCurveTo(-0.14, -0.26, -0.21, -0.19, -0.3, -0.09);       // the back
  g.lineTo(-0.47, 0.06); g.lineTo(-0.36, 0.075); g.lineTo(-0.19, -0.03);   // the tail
  g.quadraticCurveTo(-0.04, -0.01, 0.07, -0.08);
  g.bezierCurveTo(0.17, -0.14, 0.19, -0.22, 0.17, -0.3);          // the breast
  g.quadraticCurveTo(0.165, -0.35, 0.13, -0.37); g.closePath();
  if(shifted){ g.rect(-0.055, -0.075, 0.022, 0.09); g.rect(0.082, -0.09, 0.022, 0.105); }
  else { g.rect(-0.02, -0.07, 0.022, 0.085); g.rect(0.055, -0.08, 0.022, 0.095); }
}
// its head, from the neck it turns on (0,0): from the side, half turned, facing you, and cawing
function headPath(g, cell){
  g.beginPath();
  if(cell === CROW_CELL.HEAD){ g.moveTo(-0.07, 0.015); g.bezierCurveTo(-0.11, -0.09, -0.02, -0.17, 0.07, -0.13); g.quadraticCurveTo(0.17, -0.12, 0.27, -0.05); g.quadraticCurveTo(0.17, -0.035, 0.11, -0.02); g.quadraticCurveTo(0.08, 0.04, 0.05, 0.05); g.closePath(); }
  else if(cell === CROW_CELL.CAW){ g.moveTo(-0.07, 0.015); g.bezierCurveTo(-0.11, -0.09, -0.02, -0.17, 0.07, -0.13); g.quadraticCurveTo(0.17, -0.14, 0.26, -0.12); g.lineTo(0.12, -0.065); g.lineTo(0.23, 0.01); g.quadraticCurveTo(0.15, 0.0, 0.1, -0.005); g.quadraticCurveTo(0.08, 0.045, 0.05, 0.05); g.closePath(); }
  else if(cell === CROW_CELL.TURN){ g.moveTo(-0.075, 0.015); g.bezierCurveTo(-0.13, -0.09, -0.04, -0.175, 0.04, -0.16); g.bezierCurveTo(0.11, -0.15, 0.13, -0.1, 0.12, -0.075); g.lineTo(0.17, 0.005); g.lineTo(0.085, -0.015); g.quadraticCurveTo(0.08, 0.04, 0.05, 0.05); g.closePath(); }
  else { g.moveTo(-0.07, 0.035); g.bezierCurveTo(-0.105, -0.01, -0.125, -0.12, -0.075, -0.145); g.quadraticCurveTo(0, -0.175, 0.075, -0.145); g.bezierCurveTo(0.125, -0.12, 0.105, -0.01, 0.07, 0.035); g.quadraticCurveTo(0, 0.065, -0.07, 0.035); g.closePath(); }
}
function crowSheet(doc){
  const c = doc.createElement('canvas'); c.width = c.height = SHEET; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, SHEET, SHEET); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
  const at = cell => [(cell % 4)*CELL, Math.floor(cell/4)*CELL];
  const spot = (x, y, rad, col) => { const s = g.createRadialGradient(x, y, 0, x, y, rad); s.addColorStop(0, col); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); };
  const q = rng(47);
  for(const cell of [0, 1, 2, 3, 4, 5].concat(SITS, HEADS)){
    const o = at(cell), an = crowAnchor(cell), isHead = HEADS.includes(cell), isBody = SITS.includes(cell);
    const path = () => isHead ? headPath(g, cell) : isBody ? bodyPath(g, cell === CROW_CELL.BODY2) : spreadPath(g, CROW_LIFT[cell]);
    g.save(); g.beginPath(); g.rect(o[0], o[1], CELL, CELL); g.clip(); g.translate(o[0] + an[0]*CELL, o[1] + an[1]*CELL); g.scale(BIRD, BIRD);
    path(); g.fillStyle = '#0000ff'; g.fill();
    for(const [w, a] of [[0.085, 0.05], [0.052, 0.07], [0.028, 0.14], [0.01, 0.45]]){ path(); g.lineWidth = w; g.strokeStyle = 'rgba(255,0,0,' + a + ')'; g.stroke(); }   // its edge: a soft glow, and a fine line
    g.save(); path(); g.clip();
    const s = g.createLinearGradient(-0.45, -0.3, 0.45, 0.2);
    for(const [k, a] of [[0, 0.1], [0.3, 0.85], [0.5, 0.08], [0.72, 0.75], [1, 0.15]]) s.addColorStop(k, 'rgba(0,255,0,' + a + ')');
    g.fillStyle = s; g.fillRect(-0.6, -0.6, 1.2, 1.2);
    for(let i = 0; i < (isHead ? 3 : 9); i++) spot((q() - 0.5)*(isHead ? 0.14 : 0.7), (q() - 0.5)*(isHead ? 0.1 : 0.4) - (isHead ? 0.06 : 0), isHead ? 0.04 : 0.05 + 0.08*q(), 'rgba(255,0,0,0.16)');   // a thin mist inside
    g.restore();
    if(isHead){                                               // no line across its neck: the edge's glow is taken off there
      g.globalCompositeOperation = 'multiply'; const f = g.createLinearGradient(0, -0.04, 0, 0.05); f.addColorStop(0, '#ffffff'); f.addColorStop(1, '#00ffff'); g.fillStyle = f; g.fillRect(-0.2, -0.04, 0.4, 0.2); g.globalCompositeOperation = 'lighter';
      // its eyes: a small soft glint, two when it faces you
      for(const [x, y, rad] of cell === CROW_CELL.FACE ? [[-0.052, -0.092, 0.028], [0.052, -0.092, 0.028]] : cell === CROW_CELL.TURN ? [[0.0, -0.085, 0.026], [0.08, -0.09, 0.022]] : [[0.055, -0.083, 0.02]]) spot(x, y, rad, 'rgba(255,255,0,1)');
      if(cell === CROW_CELL.FACE){                            // its beak, toward you: long, heavy at the brow, with a ridge down it
        g.beginPath(); g.moveTo(-0.032, -0.088); g.quadraticCurveTo(0, -0.115, 0.032, -0.088); g.quadraticCurveTo(0.036, -0.01, 0, 0.11); g.quadraticCurveTo(-0.036, -0.01, -0.032, -0.088); g.closePath();
        g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0000ff'; g.fill(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 0.012; g.strokeStyle = 'rgba(255,0,0,0.6)'; g.stroke();
        g.beginPath(); g.moveTo(0, -0.1); g.lineTo(0, 0.085); g.lineWidth = 0.008; g.strokeStyle = 'rgba(0,255,0,0.8)'; g.stroke(); }
    }
    g.restore();
  }
  { const o = at(CROW_CELL.PUFF), x = o[0] + 128, y = o[1] + 128; spot(x, y, 112, 'rgba(255,0,0,0.5)'); for(let i = 0; i < 12; i++) spot(x + (q() - 0.5)*120, y + (q() - 0.5)*120, 22 + 36*q(), 'rgba(255,0,0,0.16)'); }
  { const o = at(CROW_CELL.FEATHER); g.save(); g.translate(o[0] + 128, o[1] + 128); g.rotate(-0.5);
    g.beginPath(); g.moveTo(-100, 0); g.quadraticCurveTo(-10, -44, 104, -4); g.quadraticCurveTo(0, 30, -100, 0); g.closePath(); g.fillStyle = '#0000ff'; g.fill(); g.lineWidth = 9; g.strokeStyle = 'rgba(255,0,0,0.8)'; g.stroke();
    g.beginPath(); g.moveTo(-118, 6); g.lineTo(96, -4); g.lineWidth = 4; g.strokeStyle = 'rgba(0,255,0,0.9)'; g.stroke(); g.restore(); }
  return c;
}

// ---- Drawing them --------------------------------------------------------------------
// Two meshes over the one sheet: behind the tape, and in front of it (where they keep off the light's card). A crow crossing
// from far to near fades from the one to the other.
const CROW_VS = [
  'attribute vec4 aData; attribute float aSoft; uniform vec2 uRes; varying vec2 vUv; varying vec4 vD; varying float vSoft, vX;',
  'void main(){ vUv = uv; vD = aData; vSoft = aSoft; vX = position.z; gl_Position = vec4(position.x/uRes.x*2.0 - 1.0, 1.0 - position.y/uRes.y*2.0, 0.0, 1.0); }'].join('\n');
// aData: how bright, the sheen, the fog, what it is (0 crow or feather, 1 smoke); position.z: across it, for the sheen's colour
const CROW_FS = ['precision mediump float; uniform sampler2D tMap; varying vec2 vUv; varying vec4 vD; varying float vSoft, vX;',
  'void main(){',
  '  vec3 t = texture2D(tMap, vUv, vSoft).rgb; float sheen = vD.y, fog = vD.z;',
  '  vec3 tint = mix(vec3(0.66, 0.4, 1.0), vec3(0.3, 0.55, 1.0), smoothstep(0.25, 0.75, vX));',
  '  vec3 c; float a;',
  '  if(vD.w > 0.5){ c = tint*t.r*(0.34 + 0.3*sheen); a = t.r*0.3; }',
  '  else { vec3 body = mix(vec3(0.025, 0.015, 0.07), vec3(0.2, 0.13, 0.36), fog);',
  '    c = body*t.b*0.93 + tint*(t.r*(0.2 + 0.36*sheen) + t.g*(0.02 + 0.34*sheen))*(1.0 - 0.45*fog) + vec3(0.75, 0.7, 0.95)*smoothstep(1.66, 1.95, t.r + t.g); a = t.b*0.93; }',   // (red and green both full: an eye)
  '  gl_FragColor = vec4(c*vD.x, a*vD.x);',   // (they stand on the tape, above its pictures, and come and go from above: none needs cutting)
  '}'].join('\n');

function createCrowSide(rig){
  const { THREE, doc, renderer, scene, camera, small, base, dance, inView, cam } = rig, K = NOWLIGHT.GHOST.CROWS, flock = createCrowFlock(), QUADS = 260;
  let made = null;
  function make(){
    const tex = new THREE.CanvasTexture(crowSheet(doc)); tex.flipY = false;
    const res = { value: new THREE.Vector2(1, 1) };
    const side = order => {
      const geo = new THREE.BufferGeometry(), dyn = k => { const b = new THREE.BufferAttribute(new Float32Array(QUADS*4*k), k); b.setUsage(THREE.DynamicDrawUsage); return b; };
      geo.setAttribute('position', dyn(3)); geo.setAttribute('uv', dyn(2)); geo.setAttribute('aData', dyn(4)); geo.setAttribute('aSoft', dyn(1));
      const idx = []; for(let n = 0; n < QUADS; n++){ const v = n*4; idx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); } geo.setIndex(idx);
      const uniforms = { tMap: { value: tex }, uRes: res };
      const mat = new THREE.ShaderMaterial({ vertexShader: CROW_VS, fragmentShader: CROW_FS, uniforms: uniforms,
        blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = order; mesh.visible = false; scene.add(mesh);
      return { geo: geo, mesh: mesh, n: 0 };
    };
    made = { res: res, back: side(1.55), front: side(3.47) };
    made.back.mesh.visible = made.front.mesh.visible = true; renderer.compile(scene, camera); made.back.mesh.visible = made.front.mesh.visible = false;   // (made ready now, so their coming does not catch)
    if(renderer.initTexture) renderer.initTexture(tex);
  }
  make();   // with the scene, not at their first coming: their first frame is then like any other
  // the top edge of the tape on the screen. At place U along it: where, how tall the tape looks there, and how it slopes
  const res = new THREE.Vector2(), v3 = new THREE.Vector3(), p = [0, 0, 0], a = [0, 0, 0], M = base.M;
  function edge(U, side){
    const x = Math.max(0, Math.min(M - 1, (U - base.U0)/base.dU)); parts.crAt(dance.state.P, M, x, p); parts.crAt(dance.state.A, M, x, a);
    v3.set(p[0] + a[0]*side, p[1] + a[1]*side, p[2] + a[2]*side).project(camera);
    return [(v3.x + 1)*0.5*res.x, (1 - v3.y)*0.5*res.y];
  }
  const topSide = U => edge(U, 0.5)[1] <= edge(U, -0.5)[1] ? 0.5 : -0.5;      // (whichever edge is the upper one on the screen)
  function unitAt(U){                                          // (by how far it is, so it does not shrink to nothing where the tape turns edge on)
    const x = Math.max(0, Math.min(M - 1, (U - base.U0)/base.dU)); parts.crAt(dance.state.P, M, x, p);
    v3.set(p[0], p[1], p[2]).applyMatrix4(camera.matrixWorldInverse);
    return Math.max(res.y*0.035, Math.min(res.y*0.26, base.filmH*res.y/(2*Math.tan(camera.fov*Math.PI/360)*Math.max(0.5, -v3.z))));
  }
  function spot(U){
    const side = topSide(U), here = edge(U, side), l = edge(U - 0.08, side), h = edge(U + 0.08, side);
    let rot = Math.atan2(h[1] - l[1], h[0] - l[0]); if(rot > Math.PI/2) rot -= Math.PI; if(rot < -Math.PI/2) rot += Math.PI;
    return { x: here[0], y: here[1], unit: unitAt(U), rot: Math.max(-0.6, Math.min(0.6, rot)) };
  }
  const SAMPLES = 41, sU = new Float32Array(SAMPLES), sX = new Float32Array(SAMPLES), sY = new Float32Array(SAMPLES);
  function place(share){                                       // the place now at this share of the screen's width
    let best = null, near = res.x*0.05; const want = share*res.x;
    for(let i = 0; i + 1 < SAMPLES; i++){
      const x0 = sX[i], x1 = sX[i + 1];
      if((want - x0)*(want - x1) <= 0 && x0 !== x1){ const f = (want - x0)/(x1 - x0), y = mix(sY[i], sY[i + 1], f); if(y > res.y*0.1 && y < res.y*0.92) return mix(sU[i], sU[i + 1], f); }
      else if(Math.abs(x0 - want) < near){ near = Math.abs(x0 - want); best = sU[i]; }
    }
    return best;
  }
  const env = { W: 1, H: 1, unit: 1, spot: spot, place: place, level: 0, leaving: false };
  function measure(){
    renderer.getDrawingBufferSize(res); env.W = res.x; env.H = res.y; env.unit = unitAt(cam.c);
    const v = inView();                                        // (places along the strip, not ways from the eye)
    for(let i = 0; i < SAMPLES; i++){ const U = v[0] + (v[1] - v[0])*i/(SAMPLES - 1), q = edge(U, topSide(U)); sU[i] = U; sX[i] = q[0]; sY[i] = q[1]; }
  }
  function put(part, s, alpha){
    if(part.n >= QUADS || alpha <= 0.004) return;
    const G = part.geo.attributes, q = part.n++, an = crowAnchor(s.cell), side = s.kind === 1 || s.cell === CROW_CELL.FEATHER ? s.size : s.size*CELL/BIRD, co = Math.cos(s.rot), si = Math.sin(s.rot), wide = s.sx || 1, tall = s.sy || 1;
    const u0 = (s.cell % 4)*CELL/SHEET, v0 = Math.floor(s.cell/4)*CELL/SHEET, du = CELL/SHEET;
    const fog = clamp01((s.z - 1)/1.5)*K.FOG, soft = s.kind === 0 ? clamp01((s.z - 1.2)/1.4)*K.SOFT : 0;
    for(let c = 0; c < 4; c++){
      const cx = c & 1, cy = c >> 1, X = (cx - an[0])*side*s.flip*wide, Y = (cy - an[1])*side*tall, i = q*4 + c;
      G.position.array.set([s.x + X*co - Y*si, s.y + X*si + Y*co, cx], i*3);
      G.uv.array.set([u0 + du*(0.004 + 0.992*cx), v0 + du*(0.004 + 0.992*cy)], i*2);
      G.aData.array.set([alpha, s.sheen, fog, s.cell === CROW_CELL.FEATHER ? 0 : s.kind], i*4);
      G.aSoft.array[i] = soft;
    }
  }
  const hide = () => { made.back.mesh.visible = made.front.mesh.visible = false; };
  function start(o){ flock.start(Object.assign({ small: small }, o)); }
  // o: { level, leaving, opacity } (opacity: the ghost switch, and the rest of what dims a ghost)
  let was = 0;
  function step(dt, o){
    const c = cam.c, cut = c < was - 2; was = c;
    if(flock.state.active && cut) flock.clear();               // the eye has gone back to the strip's beginning (a cut, in the dark): they are left far behind
    if(!flock.state.active){ hide(); return; }
    measure(); env.level = o.level; env.leaving = !!o.leaving;
    flock.step(dt, env);
    const show = o.opacity*K.OPACITY;
    if(!flock.state.active || !(show > 0.004)){ hide(); return; }
    made.res.value.copy(res); made.back.n = made.front.n = 0;
    for(const s of flock.state.sprites){ const f = clamp01(s.front); put(made.back, s, s.alpha*show*(1 - f)); put(made.front, s, s.alpha*show*f); }
    for(const part of [made.back, made.front]){
      part.mesh.visible = part.n > 0; if(!part.n) continue;
      for(const k of ['position', 'uv', 'aData', 'aSoft']) part.geo.attributes[k].needsUpdate = true;
      part.geo.setDrawRange(0, part.n*6);
    }
  }
  return { flock: flock, start: start, step: step, beat: flock.beat, clear: () => { flock.clear(); hide(); }, front: () => made.front.mesh.visible };
}

Object.assign(parts, { CROW_CELL, createCrowFlock, createCrowSide });
})(typeof window !== 'undefined' ? window : this, typeof module === 'object' && !!module.exports);
