// Lumina Astronaut 🧑‍🚀 — a small visitor for Above the Storms.
//
// Lumina (a pink glowing orb with a little galaxy in it, and two tall wings) inside a clear glass helmet
// bubble, a small white backpack on its back, floating near the station on a
// soft glowing tether. She drifts and turns slowly; the bass makes her orb
// pulse, the treble makes her wings flutter, and a big solo sends her round
// one gentle loop. Tap her and she offers six questions about space; her
// answers come from the list in lumina-space-qa.js (no network, no AI).
//
// This file is only loaded when her switch is turned on (sound_studio.html,
// "Lumina Astronaut"), after vendor/three-r128.min.js. She is modelled in 3D
// in a small picture of her own (one WebGL canvas, a few hundred pixels
// square) and laid into the scene's frame, so the stars and the Earth are
// drawn exactly as they were: nothing outside her own glow and her tether
// changes by a single pixel.
//
// What the page calls:
//   LuminaAstro.frame(ctx, now, o)   once per view drawn (twice in a dissolve)
//   LuminaAstro.hit(x, y)            is this tap on her?
//   LuminaAstro.ask() / closeAsk()   the question bubbles
//   LuminaAstro.offer(text, say)     one bubble she offers by herself; tapped, she says what say() returns
//   LuminaAstro.loop()               one loop-de-loop, if she is free to
//   LuminaAstro.dispose()            the switch went off: give the memory back
(function(){
'use strict';
const THREE = window.THREE;

// ← the numbers to turn
const ASTRO = {
  UNIT: 0.075, UNIT_MIN: 34, UNIT_MAX: 84,   // the bubble's radius: a share of the screen's short side, within these (CSS px)
  VIEW: 1.85,              // her own picture reaches this many bubble radii each way (room for the backpack as she turns)
  MAX_DPR: 2,              // her picture is never drawn finer than this
  DRIFT_S: [53, 37, 71],   // seconds for her drift to come round, across / up and down / a slower second sway
  SPIN_S: 48,              // seconds for one slow turn
  TILT: [0.16, 0.11],      // how far she leans as she floats (radians), side to side / nodding
  FLOAT_REDUCED: 0.5,      // Reduce Motion: the float alone, at this share of its reach and half its pace
  // the orb's pulse with the bass
  PULSE_REST: 0.35,        // its glow with nothing playing
  PULSE_GAIN: 3.5,         // how much a swell of bass (against its own last few seconds) lifts it
  PULSE_TAU: 0.22,         // seconds: how quickly the glow follows
  TURN_MS: 180,            // the glow may change direction only this often: at most three pulses a second (six turns need over a second)
  // the wings' flutter with the treble
  FLAP_HZ: [0.5, 2.8],     // beats a second, at rest … at the brightest treble (never more than three)
  FLAP_AMP: [0.05, 0.30],  // how far they swing (radians)
  WING_SWEEP: 0.5,         // how far the wings are turned towards us, so they show from every side (radians)
  // the loop-de-loop
  LOOP_S: 6,               // seconds for the whole loop
  LOOP_R: 1.5,             // its radius, in bubble radii
  LOOP_COOLDOWN_S: 45,     // at least this long between two
  SOLO_OVER: 1.35,         // a "big solo": the lead (the voice's range, where a lead guitar or a sax sits) this far over its own last 20 s…
  SOLO_HOLD_S: 2.5,        // …for this long…
  SOLO_LOUD: 0.5,          // …while the song is in a full passage (the studio's own read of a chorus, 0…1)
  // her look, after the drawings of her: a little galaxy turning in a glass orb, and two tall wings
  ORB_R: 0.50,             // the orb's radius, in bubble radii
  ORB_Y: -0.26,            // …and how far under the bubble's middle it sits (the wings need the room above)
  SWIRL_S: 46,             // seconds for the galaxy in her orb to turn once
  WINGS: 2,                // 2: the two tall wings of her drawings · 4: a small second pair under them
  WING_OPEN: 0.32,         // how far the tall wings lean apart (radians)
  // her light
  HALO: 0.20, HALO_PULSE: 0.16,   // the glow round the bubble: its strength at rest, and what the pulse adds
  HALO_R: 1.7,             // …and how far it reaches, in bubble radii
  TETHER: 0.5,             // the tether's brightness
  TETHER_SLACK: 0.16,      // how much it wanders off the straight line (a share of its length)
  FADE_S: 1.6,             // seconds to appear / leave
  // the questions
  QUESTIONS: 6,
  READ_MS: [7000, 26000],  // an answer stays this long at least / at most (a tap anywhere closes it sooner)
  READ_MS_PER_CHAR: 60,
  // the story behind a sad song (Mood Mode)
  STORY_AFTER_S: 6,        // the mood must have stood at sad this long before she offers
  OFFER_MS: 15000,         // her offer waits this long for a tap, then goes
};

const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const sstep = (a, b, x) => { const u = clamp01((x - a)/(b - a)); return u*u*(3 - 2*u); };
const smoother = u => u*u*u*(u*(u*6 - 15) + 10);
const TWO = Math.PI*2;

// --- Her model -----------------------------------------------------------------
let gl = null;    // { canvas, renderer, scene, camera, root, orb, aura, wings[], glass[], lamp, clip, px }
function build(){
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const dist = 9, camera = new THREE.PerspectiveCamera(2*Math.atan(ASTRO.VIEW/dist)*180/Math.PI, 1, 1, 20);
  camera.position.set(0, 0, dist);
  // Her own light: a cool glow from the sky, one soft lamp, and the pink of her orb on everything near it.
  scene.add(new THREE.HemisphereLight(0xc6d4ff, 0x1c1436, 0.78));
  const sun = new THREE.DirectionalLight(0xffffff, 0.62); sun.position.set(-0.6, 0.9, 1); scene.add(sun);
  const lamp = new THREE.PointLight(0xff6ec4, 1, 5, 1.6); scene.add(lamp);
  const root = new THREE.Group(); scene.add(root);
  root.add(lamp);

  const VERT = 'varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ vec4 mv = modelViewMatrix*vec4(position, 1.0); vN = normalMatrix*normal; vV = -mv.xyz; vUv = uv; gl_Position = projectionMatrix*mv; }';
  // The orb: a small galaxy in a glass ball, as in the drawings of her. The
  // swirl is worked out facing us (from where on the ball's disc a point is),
  // so it is the same galaxy from every side as she turns; uRoll leans it with
  // her. The pulse lifts its light. Nothing in it changes faster than the
  // swirl's slow turn and four sparkles that each take seconds to come and go.
  const orbMat = new THREE.ShaderMaterial({
    uniforms: { uPulse: { value: 0.35 }, uT: { value: 0 }, uRoll: { value: 0 }, uTurn: { value: TWO/ASTRO.SWIRL_S } },
    vertexShader: VERT,
    fragmentShader: 'varying vec3 vN; varying vec3 vV; uniform float uPulse; uniform float uT; uniform float uRoll; uniform float uTurn;' +
      ' float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453); }' +
      ' float noise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0 - 2.0*f);' +
      '   return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }' +
      ' float fbm(vec2 p){ float a = 0.5; float s = 0.0; for(int i = 0; i < 4; i++){ s += a*noise(p); p = p*2.03 + 7.1; a *= 0.5; } return s; }' +
      ' vec2 rot(vec2 p, float a){ float c = cos(a); float s = sin(a); return vec2(c*p.x - s*p.y, s*p.x + c*p.y); }' +
      ' void main(){ vec3 n = normalize(vN); vec3 v = normalize(vV); float f = clamp(dot(n, v), 0.0, 1.0);' +
      '   vec2 p = rot(n.xy, -uRoll); float r = length(p);' +
      '   vec2 b = p/(0.50 + 0.50*f);' +                                          // (as if painted inside a ball: closer together towards its edge)
      '   float rb = length(b);' +
      '   vec2 q = rot(b, 2.6*rb - uT*uTurn);' +                                  // the further out, the further round: arms
      '   float cloud = fbm(q*2.6 + 11.0)*0.62 + fbm(rot(b, 1.5*rb - uT*uTurn*0.6)*5.2 + 3.0)*0.38;' +   // (a second, finer drift, turning slower)
      '   float arms = 0.5 + 0.5*cos(2.0*atan(q.y, q.x) + 0.6);' +
      '   float m = clamp(cloud*1.75 - 0.42 + 0.24*arms*smoothstep(0.05, 0.6, rb), 0.0, 1.0);' +
      '   vec3 c = mix(vec3(0.34, 0.07, 0.44), vec3(0.96, 0.30, 0.70), smoothstep(0.16, 0.56, m));' +
      '   c = mix(c, vec3(1.0, 0.82, 0.94), smoothstep(0.54, 0.90, m)*(0.55 + 0.45*uPulse));' +
      '   c += vec3(1.0, 0.78, 0.92)*exp(-r*r*8.0)*(0.22 + 0.44*uPulse);' +    // her heart
      '   c *= 0.72 + 0.28*f;' +                                                  // round: a little darker towards the edge
      '   float sp = 0.0;' +
      '   for(int i = 0; i < 5; i++){ float k = float(i); vec2 at = 0.62*vec2(cos(k*2.4 + 0.7), sin(k*2.4 + 0.7))*(0.40 + 0.55*fract(k*0.618 + 0.3));' +
      '     vec2 d = abs(p - at); float star = smoothstep(0.05, 0.0, length(d)) + 0.6*smoothstep(0.012, 0.0, min(d.x, d.y))*smoothstep(0.11, 0.0, max(d.x, d.y));' +
      '     sp += star*(0.5 + 0.5*sin(uT*(0.9 + 0.23*k) + k*1.9)); }' +           // five small stars, each coming and going over several seconds
      '   c += vec3(sp);' +
      '   float rim = pow(1.0 - f, 3.2);' +
      '   c = mix(c, vec3(1.0, 0.80, 0.95), rim*0.9);' +                          // the glass ball's bright edge
      '   float ang = atan(p.y, p.x);' +
      '   c += vec3(1.0)*smoothstep(0.05, 0.0, abs(r - 0.82))*smoothstep(0.5, 0.0, abs(ang - 2.25))*0.7;' +   // the highlight: a thin arc, upper left
      '   gl_FragColor = vec4(min(c*(0.84 + 0.24*uPulse), vec3(1.0)), 1.0); }',
  });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(ASTRO.ORB_R, 56, 40), orbMat); orb.position.y = ASTRO.ORB_Y; root.add(orb);
  lamp.position.y = ASTRO.ORB_Y;
  // Her glow inside the glass: a soft shell that is strongest facing us and gone at its edge.
  const auraMat = new THREE.ShaderMaterial({
    uniforms: { uPulse: { value: 0.35 } }, transparent: true, depthWrite: false,
    vertexShader: VERT,
    fragmentShader: 'varying vec3 vN; varying vec3 vV; uniform float uPulse; void main(){ float f = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);' +
      ' gl_FragColor = vec4(1.0, 0.52, 0.80, pow(f, 2.2)*(0.22 + 0.28*uPulse)); }',
  });
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.80, 40, 24), auraMat); aura.position.y = ASTRO.ORB_Y; aura.renderOrder = 2; root.add(aura);

  // The wings, as she is drawn: two tall ones rising from behind the orb like
  // ears, clear, with veins from root to tip, a bright edge, and a rainbow in
  // their lower half. (WINGS: 4 adds a small second pair under them.)
  function wingGeo(len, wide){
    const N = 22, M = 6, pos = [], uv = [], idx = [];
    for(let i = 0; i <= N; i++){
      const u = i/N, w = wide*(0.10 + 0.90*Math.pow(Math.sin(Math.PI*Math.pow(u, 0.62)), 0.8)), bend = 0.10*len*u*u;   // (leaf-shaped, its tip leaning a little out)
      for(let j = 0; j <= M; j++){ const t = j/M; pos.push((t - 0.5)*w + bend, u*len, 0.22*w*(1 - (2*t - 1)*(2*t - 1))); uv.push(u, t); }   // (cupped a little, so even edge on it is never a bare line)
      if(i < N) for(let j = 0; j < M; j++){ const a = i*(M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  const wingMat = new THREE.ShaderMaterial({
    uniforms: { uPulse: { value: 0.35 } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: VERT,
    fragmentShader: 'varying vec2 vUv; uniform float uPulse;' +
      ' vec3 hue(float h){ return clamp(abs(fract(h + vec3(0.0, 0.6667, 0.3333))*6.0 - 3.0) - 1.0, 0.0, 1.0); }' +
      ' void main(){ float u = vUv.x; float w = vUv.y;' +                           // along the wing (root … tip), across it (inner edge … outer edge)
      '   float edge = min(w, 1.0 - w);' +
      '   float line = smoothstep(0.13, 0.0, edge) + smoothstep(0.94, 1.0, u);' +   // its bright outline
      '   float vein = smoothstep(0.07, 0.0, abs(fract(w*5.0) - 0.5))*smoothstep(0.02, 0.2, edge);' +
      '   vec3 pale = mix(vec3(1.0, 0.88, 0.96), vec3(0.88, 0.92, 1.0), u);' +
      '   float bow = smoothstep(0.66, 0.34, u)*smoothstep(0.02, 0.12, u);' +       // the rainbow keeps to the lower half
      '   vec3 rb = mix(vec3(1.0), hue(0.90 - (floor(w*5.0) + 0.5)/5.0*0.78), 0.72);' +   // one colour between each pair of veins: pink, orange, yellow, green, blue
      '   vec3 c = mix(pale, rb, bow*0.9) + vec3(line*0.18);' +
      '   float a = (0.16 + 0.05*uPulse) + 0.46*bow + 0.55*line + 0.30*vein;' +
      '   gl_FragColor = vec4(min(c, vec3(1.0)), clamp(a, 0.0, 0.92)*smoothstep(0.0, 0.07, u)); }',
  });
  const wings = [];
  for(const side of [1, -1]){
    const half = new THREE.Group(); half.scale.x = side; half.position.set(0, ASTRO.ORB_Y, -0.06); root.add(half);
    const pairs = [[0.78, 0.42, 0.19, 0.27, -ASTRO.WING_OPEN, 0]];            // length, width, where its root is (x, y from the orb's middle), its lean, its beat's delay
    if(ASTRO.WINGS >= 4) pairs.push([0.44, 0.27, 0.34, 0.02, -1.2, 0.6]);
    for(const [len, wide, bx, by, rest, lag] of pairs){
      const pivot = new THREE.Group(); pivot.position.set(bx, by, 0);
      const mesh = new THREE.Mesh(wingGeo(len, wide), wingMat); mesh.renderOrder = 1;
      pivot.add(mesh); half.add(pivot);
      wings.push({ pivot, rest, lag });
    }
  }

  // The helmet: a clear bubble. Almost nothing face on, a bright rim, and two soft highlights that stay where the light is.
  const glassFrag = front => 'varying vec3 vN; varying vec3 vV; uniform float uPulse; void main(){ vec3 n = normalize(vN); vec3 v = normalize(vV);' +
    (front ? '' : ' n = -n;') +
    ' float f = 1.0 - clamp(dot(n, v), 0.0, 1.0); float rim = pow(f, 3.0);' +
    (front
      ? ' float s1 = pow(max(dot(reflect(-normalize(vec3(-0.80, 0.62, 0.42)), n), v), 0.0), 38.0); float s2 = pow(max(dot(n, normalize(vec3(0.5, -0.52, 0.7))), 0.0), 80.0)*0.3;' +
        ' vec3 c = mix(vec3(0.80, 0.89, 1.0), vec3(1.0, 0.86, 0.95), rim*0.35*uPulse) + vec3(s1);' +
        ' gl_FragColor = vec4(min(c, vec3(1.0)), clamp(0.03 + 0.5*rim + 0.7*s1 + s2, 0.0, 0.95)); }'
      : ' gl_FragColor = vec4(0.78, 0.86, 1.0, 0.02 + 0.16*rim); }');
  const glass = [false, true].map(front => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({
      uniforms: { uPulse: { value: 0.35 } }, transparent: true, depthWrite: false, side: front ? THREE.FrontSide : THREE.BackSide,
      vertexShader: VERT, fragmentShader: glassFrag(front) }));
    m.renderOrder = front ? 4 : 0; root.add(m); return m;
  });

  // Her kit: the ring she rests on (as in the drawings: pale, with a few small
  // lights that stay lit), the small white backpack with its two tanks, and
  // the hose from it to the foot of the bubble.
  const white = new THREE.MeshStandardMaterial({ color: 0xefecf8, roughness: 0.7, metalness: 0.03 });
  const grey = new THREE.MeshStandardMaterial({ color: 0xc9cbd8, roughness: 0.5, metalness: 0.2 });
  const ringY = ASTRO.ORB_Y - ASTRO.ORB_R - 0.05;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 14, 56), new THREE.MeshStandardMaterial({ color: 0xe6e2f4, roughness: 0.5, metalness: 0.15 }));
  collar.rotation.x = Math.PI/2; collar.position.y = ringY; collar.renderOrder = 3; root.add(collar);
  { const dotGeo = new THREE.SphereGeometry(0.026, 10, 8), cols = [0xff8fd0, 0x9fe8ff, 0xffe08a, 0xb7f5c0, 0xff8fd0, 0x9fe8ff, 0xffe08a, 0xb7f5c0];
    cols.forEach((col, i) => { const a = i/cols.length*TWO + 0.4, d = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: col }));
      d.position.set(0.36*Math.cos(a), ringY + 0.045, 0.36*Math.sin(a)); d.renderOrder = 3; root.add(d); }); }
  const pack = new THREE.Group(); pack.position.set(0, -0.10, -1.0); pack.scale.setScalar(0.8); root.add(pack);
  { const s = new THREE.Shape(), w = 0.25, h = 0.31, r = 0.13;
    s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h);
    s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 5, curveSegments: 10 }), white);
    body.position.z = -0.24; pack.add(body);
    for(const x of [-0.19, 0.19]){ const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.46, 20), grey); tank.position.set(x, 0, -0.33); pack.add(tank);
      for(const y of [-0.23, 0.23]){ const cap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 10), grey); cap.position.set(x, y, -0.33); pack.add(cap); } }
    const light = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff8fd0 })); light.position.set(0, 0.2, -0.36); pack.add(light);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 8, 20), grey); ring.position.set(0, -0.39, -0.2); pack.add(ring); }   // where the tether clips on
  { const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.10, -0.36, -1.10), new THREE.Vector3(0.24, -0.98, -1.02), new THREE.Vector3(0.06, -0.86, -0.50)), 18, 0.03, 8), white); root.add(hose);
    const port = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 10), white); port.position.set(0.06, -0.86, -0.50); root.add(port); }

  gl = { canvas, renderer, scene, camera, root, orbMat, auraMat, wingMat, orb, aura, wings, glass, lamp, clip: new THREE.Vector3(), px: 0 };
}

// --- Her state -------------------------------------------------------------------
const S = {
  t: 0, last: 0, seen: 0, drawn: 0,
  x: 0, y: 0, hx: 0, hy: 0, unit: 60, placed: false,
  fade: 0,
  pulse: ASTRO.PULSE_REST, dir: 0, turnAt: 0, bassAvg: 0,
  flap: 0, flapLvl: 0, trebAvg: 0,
  leadAvg: 0, soloFor: 0,
  loop: -1, loopAt: -1e9, loopAng: 0, ox: 0, oy: 0,
  tx: 0, ty: 0,                // the tether's end on her backpack, from her middle (CSS px)
  gx: 0, gy: 0,                // her orb, from the bubble's middle (CSS px)
  sw: 0,                       // the clock of the galaxy in her orb (stands still under Reduce Motion)
  lagx: 0, lagy: 0,
  w: 0, h: 0, reduce: false, es: false,
};

// One step of her clock (once per frame, however many views are drawn).
function step(now, o){
  const dt = Math.max(0, Math.min(0.1, (now - (S.last || now))/1000));
  const fresh = !S.last || now - S.last > 1500;
  S.last = now; S.reduce = !!o.reduce; S.es = !!o.es;
  const slow = o.reduce ? 0.5 : 1;
  S.t += dt*slow;
  if(!o.reduce) S.sw += dt;
  S.unit = Math.max(ASTRO.UNIT_MIN, Math.min(ASTRO.UNIT_MAX, Math.min(o.w, o.h)*ASTRO.UNIT));
  // Where she floats: her place eases to the view's (a jump only when she first appears, or the screen changes).
  if(!S.placed || fresh || S.w !== o.w || S.h !== o.h){ S.hx = o.hx; S.hy = o.hy; S.placed = true; S.w = o.w; S.h = o.h; S.lagx = S.lagy = 0; }
  else { const k = 1 - Math.exp(-dt/1.6); S.hx += (o.hx - S.hx)*k; S.hy += (o.hy - S.hy)*k; }
  const reach = (o.reach || Math.min(o.w, o.h)*0.045)*(o.reduce ? ASTRO.FLOAT_REDUCED : 1), D = ASTRO.DRIFT_S;
  const dx = reach*(Math.sin(S.t*TWO/D[0]) + 0.35*Math.sin(S.t*TWO/D[2] + 1.3)), dy = reach*0.8*Math.sin(S.t*TWO/D[1] + 0.7);
  // The appearing and the leaving.
  const show = o.show ? 1 : 0;
  S.fade += Math.max(-dt/ASTRO.FADE_S, Math.min(dt/ASTRO.FADE_S, show - S.fade));
  // The pulse: the bass against its own last few seconds, eased, and held to
  // its direction for TURN_MS before it may turn (never more than three a second).
  if(o.reduce){ S.pulse += (0.45 - S.pulse)*Math.min(1, dt/0.5); S.dir = 0; }
  else {
    S.bassAvg += (o.bass - S.bassAvg)*Math.min(1, dt/4);
    const want = clamp01(ASTRO.PULSE_REST + (o.bass - S.bassAvg)*ASTRO.PULSE_GAIN + o.bass*0.35 + 0.05*Math.sin(S.t*TWO/9));
    if(Math.abs(want - S.pulse) >= 0.02){
      const dir = want > S.pulse ? 1 : -1;
      if(dir !== S.dir && now - S.turnAt >= ASTRO.TURN_MS){ S.dir = dir; S.turnAt = now; }
      if(dir === S.dir) S.pulse += (want - S.pulse)*Math.min(1, dt/ASTRO.PULSE_TAU);
    }
  }
  // The flutter: the treble sets how fast and how far the wings beat (their own clock, so the pace never jumps).
  if(o.reduce){ S.flapLvl += (0 - S.flapLvl)*Math.min(1, dt/0.5); }
  else {
    S.trebAvg += (o.treb - S.trebAvg)*Math.min(1, dt/4);
    const lvl = clamp01(o.treb*1.6 + (o.treb - S.trebAvg)*3);
    S.flapLvl += (lvl - S.flapLvl)*Math.min(1, dt/0.3);
    S.flap += dt*TWO*(ASTRO.FLAP_HZ[0] + (ASTRO.FLAP_HZ[1] - ASTRO.FLAP_HZ[0])*S.flapLvl);
  }
  // A big solo: the lead standing well over its own usual, for a while, in a full passage → one loop.
  S.leadAvg += (o.lead - S.leadAvg)*Math.min(1, dt/20);
  const big = o.solo || (o.playing && o.loud >= ASTRO.SOLO_LOUD && o.lead > S.leadAvg*ASTRO.SOLO_OVER + 0.03);
  S.soloFor = big ? S.soloFor + dt : 0;
  if((o.solo ? S.soloFor > 0.6 : S.soloFor > ASTRO.SOLO_HOLD_S) && !asking()) loop(now);
  // The loop itself: once round a circle that starts and ends where she was, eased at both ends; she turns with it.
  S.ox = S.oy = S.loopAng = 0;
  if(S.loop >= 0){
    S.loop += dt/ASTRO.LOOP_S;
    if(S.loop >= 1 || o.reduce) S.loop = -1;
    else { const a = TWO*smoother(S.loop), R = ASTRO.LOOP_R*S.unit; S.ox = R*Math.sin(a); S.oy = -R*(1 - Math.cos(a)); S.loopAng = a; }
  }
  const px = S.hx + dx + S.ox, py = S.hy + dy + S.oy;
  // (the tether's slack trails a little behind where she has just been)
  if(fresh){ S.lagx = S.lagy = 0; } else { const k = 1 - Math.exp(-dt/1.2); S.lagx += ((S.x - px)*6 - S.lagx)*k; S.lagy += ((S.y - py)*6 - S.lagy)*k; }
  S.x = px; S.y = py;
}
function loop(now){
  now = now || performance.now();
  if(S.loop >= 0 || S.reduce || now - S.loopAt < ASTRO.LOOP_COOLDOWN_S*1000) return false;
  S.loop = 0; S.loopAt = now; return true;
}

// Her picture for this frame.
function render(dpr){
  if(!gl) build();
  const px = Math.round(2*ASTRO.VIEW*S.unit*Math.min(ASTRO.MAX_DPR, dpr || 1));
  if(px !== gl.px){ gl.px = px; gl.renderer.setSize(px, px, false); }
  const r = gl.root, t = S.t, still = S.reduce;
  r.rotation.set(still ? 0 : ASTRO.TILT[1]*Math.sin(t*TWO/23), still ? 0.55 : t*TWO/ASTRO.SPIN_S + 0.55, (still ? 0 : ASTRO.TILT[0]*Math.sin(t*TWO/31)) + S.loopAng, 'ZYX');
  gl.orbMat.uniforms.uPulse.value = gl.auraMat.uniforms.uPulse.value = gl.wingMat.uniforms.uPulse.value = S.pulse;
  gl.orbMat.uniforms.uT.value = S.sw; gl.orbMat.uniforms.uRoll.value = r.rotation.z;
  for(const g of gl.glass) g.material.uniforms.uPulse.value = S.pulse;
  gl.orb.scale.setScalar(1 + 0.06*S.pulse); gl.aura.scale.setScalar(1 + 0.10*S.pulse);
  gl.lamp.intensity = 0.7 + 0.9*S.pulse;
  const amp = ASTRO.FLAP_AMP[0] + (ASTRO.FLAP_AMP[1] - ASTRO.FLAP_AMP[0])*S.flapLvl;
  for(const w of gl.wings){
    const p = S.flap - w.lag;
    w.pivot.rotation.set(0, ASTRO.WING_SWEEP + (still ? 0 : 0.8*amp*Math.cos(p)), w.rest + (still ? 0 : 0.6*amp*Math.sin(p)));   // (turned a little towards us, so they show from every side; a beat opens and closes them)
  }
  gl.renderer.render(gl.scene, gl.camera);
  // where the tether clips on, on screen (from her middle)
  r.updateMatrixWorld();
  gl.clip.set(0, -0.41, -1.16).applyMatrix4(r.matrixWorld).project(gl.camera);
  S.tx = gl.clip.x*ASTRO.VIEW*S.unit; S.ty = -gl.clip.y*ASTRO.VIEW*S.unit;
  gl.clip.set(0, ASTRO.ORB_Y, 0).applyMatrix4(r.matrixWorld).project(gl.camera);
  S.gx = gl.clip.x*ASTRO.VIEW*S.unit; S.gy = -gl.clip.y*ASTRO.VIEW*S.unit;
}

// A frame of her, into the scene's own picture: the tether from (ax, ay) on the station, her glow, and her.
//   o: { w, h (the view, CSS px), ax, ay, hx, hy (where she floats), reach, bass, treb, lead, loud, playing, solo, reduce, show, dpr, es }
function frame(ctx, now, o){
  if(!THREE) return;
  if(S.seen !== now){ S.seen = now; step(now, o); }
  const F = S.fade*(o.alpha === undefined ? 1 : o.alpha);    // (o.alpha: this drawing's own strength, for a view that is fading in)
  if(F <= 0.003){ follow(); return; }
  if(S.drawn !== now){ S.drawn = now; render(o.dpr); }
  const u = S.unit, x = S.x, y = S.y;
  ctx.save();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
  // the tether: from the station it hangs in a lazy curve to a point under the
  // bubble, runs on beneath her and comes up to the clip on her backpack, so
  // it never crosses the glass whichever way she has turned
  { const bx = x + S.tx, by = y + S.ty, side = o.ax < x ? -1 : 1, wx = x + side*u*0.9, wy = y + u*1.75;
    const ex = wx - o.ax, ey = wy - o.ay, len = Math.hypot(ex, ey) || 1, nx = -ey/len, ny = ex/len, sl = len*ASTRO.TETHER_SLACK;
    const w1 = sl*Math.sin(S.t*TWO/19), w2 = u*0.25*Math.cos(S.t*TWO/27 + 0.6);
    const c1x = o.ax + ex*0.4 + nx*w1 + S.lagx*0.4, c1y = o.ay + ey*0.4 + ny*w1 + S.lagy*0.4 + sl*0.6;
    const k = u/60, a = ASTRO.TETHER*F;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for(const [wide, al] of [[7, 0.09], [3.2, 0.2], [1.15, 1]]){
      ctx.beginPath(); ctx.moveTo(o.ax, o.ay);
      ctx.bezierCurveTo(c1x, c1y, wx + side*u*1.2 + S.lagx, wy + w2 + S.lagy, wx, wy + w2);
      ctx.bezierCurveTo(wx - side*u*0.9, wy + w2, bx, by + u*0.9, bx, by);
      ctx.lineWidth = Math.max(0.8, wide*k); ctx.strokeStyle = 'rgba(255,214,236,' + (al*a).toFixed(3) + ')'; ctx.stroke();
    } }
  // her glow: round the bubble, and no further
  { const R = u*ASTRO.HALO_R, a = (ASTRO.HALO + ASTRO.HALO_PULSE*S.pulse)*F, g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, 'rgba(255,120,200,' + a.toFixed(3) + ')'); g.addColorStop(0.36, 'rgba(255,110,196,' + (a*0.42).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,100,190,0)');
    ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R*2, R*2); }
  // herself
  const half = ASTRO.VIEW*u;
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = F;
  ctx.drawImage(gl.canvas, x - half, y - half, half*2, half*2);
  // and a little of her light through the glass
  { const R = u*0.8, a = (0.08 + 0.12*S.pulse)*F, ox = x + S.gx, oy = y + S.gy, g = ctx.createRadialGradient(ox, oy, 0, ox, oy, R);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1;
    g.addColorStop(0, 'rgba(255,170,220,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,120,200,0)');
    ctx.fillStyle = g; ctx.fillRect(ox - R, oy - R, R*2, R*2); }
  ctx.restore();
  follow();
}
function hit(x, y){
  return S.fade > 0.5 && Math.hypot(x - S.x, y - S.y) <= Math.max(26, S.unit*1.15);
}

// --- The questions ---------------------------------------------------------------
// Six bubbles by her; a tap on one, and she answers in a speech bubble. All of
// it from the list this page carries (window.LUMINA_SPACE_QA): nothing is
// looked up, nothing is sent.
const CSS = `
#astroAsk{position:fixed;inset:0;z-index:8;pointer-events:none;font-family:inherit;}
#astroAsk[hidden]{display:none;}
#astroAsk .aa-box{position:absolute;left:0;top:0;width:min(340px,calc(100vw - 24px));pointer-events:auto;will-change:transform;}
#astroAsk .aa-qs{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;}
#astroAsk .aa-q{appearance:none;border:1px solid rgba(255,190,228,0.55);border-radius:999px;background:rgba(22,14,34,0.86);color:#fff;
  font-family:inherit;font-size:13px;font-weight:600;line-height:1.25;padding:8px 13px;min-height:36px;cursor:pointer;text-align:center;
  box-shadow:0 2px 14px rgba(0,0,0,0.5);opacity:0;transform:translateY(6px);animation:aaIn 0.35s ease forwards;}
#astroAsk .aa-offer{border-color:rgba(190,200,255,0.7);}
#astroAsk .aa-q:hover,#astroAsk .aa-q:focus-visible{background:rgba(60,28,62,0.95);border-color:#ffc6ea;outline:none;}
#astroAsk .aa-a{position:relative;border:1px solid rgba(255,190,228,0.6);border-radius:16px;background:rgba(22,14,34,0.9);color:#fff;
  padding:11px 14px 12px;box-shadow:0 2px 18px rgba(0,0,0,0.55);opacity:0;animation:aaIn 0.35s ease forwards;}
#astroAsk .aa-a .aa-asked{font-size:11px;font-weight:600;color:#ffc6ea;margin-bottom:5px;}
#astroAsk .aa-a .aa-said{font-size:14px;line-height:1.42;}
#astroAsk .aa-a::after{content:"";position:absolute;left:var(--aa-tail,50%);width:12px;height:12px;margin-left:-6px;background:rgba(22,14,34,0.9);
  border:1px solid rgba(255,190,228,0.6);border-top:0;border-left:0;transform:rotate(45deg);bottom:-7px;}
#astroAsk .aa-box.below .aa-a::after{bottom:auto;top:-7px;transform:rotate(225deg);}
@keyframes aaIn{to{opacity:1;transform:none;}}
@media (prefers-reduced-motion: reduce){ #astroAsk .aa-q,#astroAsk .aa-a{animation:none;opacity:1;transform:none;} }
@media (max-width:480px){ #astroAsk .aa-q{font-size:13px;padding:9px 12px;min-height:42px;} }
`;
const Q = { el: null, box: null, mode: '', deck: [], timer: 0, bx: -1, by: -1 };
function asking(){ return !!Q.mode; }
function askUI(){
  if(Q.el) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  Q.el = document.createElement('div'); Q.el.id = 'astroAsk'; Q.el.hidden = true;
  Q.box = document.createElement('div'); Q.box.className = 'aa-box';
  Q.el.appendChild(Q.box); document.body.appendChild(Q.el);
  // a tap anywhere else, or Esc, puts them away
  window.addEventListener('pointerdown', e => { if(Q.mode && !Q.box.contains(e.target) && !(e.target && e.target.id === 'astroAskBtn') && !hit(e.clientX, e.clientY)) closeAsk(); }, true);
  window.addEventListener('keydown', e => { if(Q.mode && e.key === 'Escape'){ e.stopPropagation(); closeAsk(); } }, true);
}
function nextQuestions(n){
  const all = window.LUMINA_SPACE_QA || [];
  const out = [];
  while(out.length < n && all.length){
    if(!Q.deck.length){ Q.deck = all.map((_, i) => i); for(let i = Q.deck.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [Q.deck[i], Q.deck[j]] = [Q.deck[j], Q.deck[i]]; } }
    const i = Q.deck.pop();
    if(!out.includes(i)) out.push(i);
  }
  return out.map(i => all[i]);
}
function ask(){
  if(S.fade < 0.5 || !(window.LUMINA_SPACE_QA || []).length) return false;
  askUI();
  clearTimeout(Q.timer);
  const L = S.es ? 'es' : 'en';
  Q.box.textContent = '';
  const row = document.createElement('div'); row.className = 'aa-qs'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', S.es ? 'Pregúntale a Lumina' : 'Ask Lumina');
  nextQuestions(ASTRO.QUESTIONS).forEach((qa, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'aa-q'; b.textContent = qa.q[L] || qa.q.en; b.style.animationDelay = (i*45) + 'ms';
    b.onclick = () => answer(qa);
    row.appendChild(b);
  });
  Q.box.appendChild(row);
  Q.mode = 'q'; Q.el.hidden = false; Q.bx = Q.by = -1; follow();
  return true;
}
function answer(qa){
  const L = S.es ? 'es' : 'en', said = qa.a[L] || qa.a.en;
  Q.box.textContent = '';
  const b = document.createElement('div'); b.className = 'aa-a'; b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite');
  const asked = document.createElement('div'); asked.className = 'aa-asked'; asked.textContent = qa.q[L] || qa.q.en;
  const text = document.createElement('div'); text.className = 'aa-said'; text.textContent = said;
  b.appendChild(asked); b.appendChild(text); Q.box.appendChild(b);
  Q.mode = 'a'; Q.bx = Q.by = -1; follow();
  clearTimeout(Q.timer);
  Q.timer = setTimeout(closeAsk, Math.max(ASTRO.READ_MS[0], Math.min(ASTRO.READ_MS[1], 3500 + said.length*ASTRO.READ_MS_PER_CHAR)));
}
// One bubble she offers by herself (the story behind a sad song). Tapped, she says what `say()` returns; left alone, it goes.
function offer(text, say){
  if(S.fade < 0.5 || Q.mode) return false;
  askUI();
  clearTimeout(Q.timer);
  Q.box.textContent = '';
  const row = document.createElement('div'); row.className = 'aa-qs';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'aa-q aa-offer'; b.textContent = text;
  b.onclick = () => answer({ q: { en: text }, a: { en: String(say() || '') } });
  row.appendChild(b); Q.box.appendChild(row);
  Q.mode = 'o'; Q.el.hidden = false; Q.bx = Q.by = -1; follow();
  Q.timer = setTimeout(closeAsk, ASTRO.OFFER_MS);
  return true;
}
function closeAsk(){
  clearTimeout(Q.timer);
  if(!Q.el || !Q.mode) return;
  Q.mode = ''; Q.el.hidden = true; Q.box.textContent = '';
}
// The bubbles keep beside her as she drifts: under her if there is room, over her if not, always whole on the screen.
function follow(){
  if(!Q.mode) return;
  if(S.fade < 0.3){ closeAsk(); return; }
  const vw = window.innerWidth, vh = window.innerHeight, bw = Q.box.offsetWidth, bh = Q.box.offsetHeight, gap = S.unit*1.2 + 12;
  const below = Q.mode !== 'a' ? S.y + gap + bh <= vh - 10 || S.y - gap - bh < 10 : !(S.y - gap - bh >= 48);   // (an answer sits over her, unless that would reach the top corner's buttons)
  let x = Math.max(12, Math.min(vw - bw - 12, S.x - bw/2)), y = below ? S.y + gap : S.y - gap - bh;
  y = Math.max(10, Math.min(vh - bh - 10, y));
  x = Math.round(x); y = Math.round(y);
  if(x === Q.bx && y === Q.by) return;
  Q.bx = x; Q.by = y;
  Q.box.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  Q.box.classList.toggle('below', below);
  Q.box.style.setProperty('--aa-tail', Math.max(18, Math.min(bw - 18, S.x - x)) + 'px');
}

function dispose(){
  closeAsk();
  if(gl){
    gl.scene.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); });
    gl.renderer.dispose();
    try{ gl.renderer.forceContextLoss(); }catch(e){}
    gl.canvas.width = gl.canvas.height = 0;
    gl = null;
  }
  S.placed = false; S.fade = 0; S.last = 0; S.loop = -1;
}

window.LuminaAstro = { ASTRO, frame, hit, ask, offer, closeAsk, asking, loop, dispose, state: S, ready: !!THREE };
})();
