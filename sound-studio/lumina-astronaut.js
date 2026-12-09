// Lumina Astronaut 🧑‍🚀 — a small visitor for Above the Storms.
//
// Lumina (a pink glowing orb with a little galaxy in it, and two tall wings) inside a clear glass helmet
// bubble, a small white backpack on its back, floating near the station on a
// soft glowing tether. She drifts and turns slowly; the bass makes her orb
// pulse, the treble makes her wings flutter, and a big solo sends her round
// one gentle loop. Tap her and she offers six questions about space; her
// answers come from the list in lumina-space-qa.js (no network, no AI), and
// come out of her in a glass speech bubble, word by word. While she is out a
// small card in the corner names the song and shows its sound as a moving line.
//
// This file is only loaded when her switch is turned on (sound_studio.html,
// "Lumina Astronaut"), after vendor/three-r128.min.js. She is modelled in 3D
// in a small picture of her own (one WebGL canvas, a few hundred pixels
// square) and laid into the scene's frame, so the stars and the Earth are
// drawn exactly as they were: nothing outside her own glow and her tether
// changes by a single pixel.
//
// What the page calls:
//   LuminaAstro.frame(ctx, now, o)   once per view drawn (twice in a dissolve); o.song names the song for her card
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
  READ_MS: [7000, 26000],  // an answer stays this long at least / at most once its last word is in (a tap closes it sooner; a pointer resting on it keeps it)
  READ_MS_PER_CHAR: 60,
  READ_MORE_MS: 3000,      // and this much longer when she offers more under her answer
  FOLLOW_UPS: 2,           // how many more questions she offers under an answer
  TURNS: 4,                // how many of the last questions she keeps in mind for what to offer next
  // her bubbles' motion
  FOLLOW_S: 0.12,          // how softly a bubble keeps beside her as she drifts (seconds)
  POP_FROM: 0.35,          // her answer grows out of her from this share of its size…
  POP_K: 220, POP_C: 22,   // …on a soft spring: its pull, and its damping (a little past its size, then home, in about half a second)
  WORD_MS: 380,            // each word of an answer takes this long to fade and rise in…
  WORD_GAP_MS: [26, 70],   // …one after another, this far apart at the least / at the most…
  WORDS_WITHIN_MS: 2000,   // …a long answer hurrying, so its last word has begun by about now
  WORD_RISE: 0.42,         // …and rises this far (in letter heights)
  OUT_MS: 420,             // the soft fade when a bubble goes
  // the small "now playing" card (the song's name and its wave)
  NOW: 1,                  // 0: no card
  NOW_AFTER_MS: 5200,      // a new song: the card waits this long, for the studio's own title sign to fade
  WAVE_PTS: 36,            // the points of its line
  WAVE_SPAN: 1536,         // how much of the sound's wave it shows (samples: about a thirtieth of a second, a low note or two)
  WAVE_TAU: 0.08,          // seconds: how softly the line follows the sound (longer is calmer)
  WAVE_GAIN_MAX: 9,        // a quiet song is lifted at most this much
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
  realAt: 0,                   // when her last frame was drawn (the page's real clock), for her bubbles' own clock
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
  if(S.seen !== now){ S.seen = now; step(now, o); S.realAt = performance.now(); NP.src = o.song || null; NP.ok = !!o.show && S.fade > 0.5; }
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
// Six bubbles by her; a tap on one, and her answer comes out of her in a glass
// speech bubble, its words fading and rising in one after another. All of it
// from the list this page carries (window.LUMINA_SPACE_QA): nothing is looked
// up, nothing is sent.
//
// How they move: each bubble keeps beside her on its own clock (the screen's,
// not the scene's), to a fraction of a pixel, so the words glide instead of
// stepping a whole pixel at a time. Only transform and opacity ever change:
// a bubble has its full size from the start, and nothing in it is laid out
// again as the words arrive.
const CSS = `
#astroAsk{position:fixed;inset:0;z-index:8;pointer-events:none;font-family:inherit;}
#astroAsk[hidden]{display:none;}
#astroSay{position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none;}
#astroAsk .aa-box{position:absolute;left:0;top:0;width:min(340px,calc(100vw - 24px));pointer-events:auto;will-change:transform;}
#astroAsk .aa-box.aa-out{pointer-events:none;}
#astroAsk .aa-pop{position:relative;}
#astroAsk .aa-qs{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;}
#astroAsk .aa-q{appearance:none;-webkit-appearance:none;border:1px solid rgba(226,190,255,0.44);border-radius:999px;
  background:linear-gradient(160deg,rgba(66,40,108,0.64),rgba(26,15,46,0.78));color:#fff;
  -webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);
  font-family:inherit;font-size:13px;font-weight:600;line-height:1.25;padding:8px 14px;min-height:36px;cursor:pointer;text-align:center;
  box-shadow:0 6px 22px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.14);opacity:0;
  transition:border-color 0.18s ease, box-shadow 0.18s ease;}
#astroAsk .aa-offer{border-color:rgba(190,200,255,0.7);}
#astroAsk .aa-q:hover,#astroAsk .aa-q:focus-visible{border-color:#ffc6ea;outline:none;
  box-shadow:0 6px 22px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 0 0 1px rgba(255,170,224,0.5), 0 0 18px rgba(255,130,206,0.28);}
#astroAsk .aa-a{position:relative;border:1px solid rgba(226,190,255,0.44);border-radius:18px;
  background:linear-gradient(160deg,rgba(66,40,108,0.62),rgba(24,14,44,0.8));color:#fff;
  -webkit-backdrop-filter:blur(16px) saturate(1.35);backdrop-filter:blur(16px) saturate(1.35);
  padding:12px 15px 13px;cursor:pointer;opacity:0;
  box-shadow:0 12px 36px rgba(0,0,0,0.46), inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(255,150,214,0.1);}
#astroAsk .aa-a .aa-asked{font-size:11px;font-weight:600;color:#ffc6ea;margin-bottom:5px;}
#astroAsk .aa-a .aa-said{font-size:14px;line-height:1.45;}
#astroAsk .aa-w{display:inline-block;opacity:0;}
#astroAsk .aa-end{font-size:12px;line-height:1.4;color:rgba(255,214,240,0.82);margin-top:8px;opacity:0;}
#astroAsk .aa-fs{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;}
#astroAsk .aa-f{appearance:none;-webkit-appearance:none;border:1px solid rgba(226,190,255,0.38);border-radius:999px;background:rgba(255,255,255,0.07);color:#fff;
  font-family:inherit;font-size:12px;font-weight:600;line-height:1.25;padding:6px 11px;min-height:30px;cursor:pointer;text-align:left;opacity:0;
  transition:border-color 0.18s ease, background-color 0.18s ease;}
#astroAsk .aa-f:hover,#astroAsk .aa-f:focus-visible{border-color:#ffc6ea;background:rgba(255,170,224,0.14);outline:none;}
@media (pointer:coarse){ #astroAsk .aa-f{min-height:38px;padding:8px 12px;} }
#astroAsk .aa-dots{position:absolute;left:0;top:100%;width:0;height:0;pointer-events:none;opacity:0;}
#astroAsk .aa-box.below .aa-dots{top:auto;bottom:100%;}
#astroAsk .aa-dots span{position:absolute;border-radius:50%;border:1px solid rgba(226,190,255,0.5);
  background:linear-gradient(160deg,rgba(96,60,150,0.84),rgba(38,22,66,0.88));box-shadow:0 2px 8px rgba(0,0,0,0.4);}
#astroAsk .aa-dots span:first-child{width:9px;height:9px;left:-5px;top:5px;}
#astroAsk .aa-dots span:last-child{width:5px;height:5px;left:-3px;top:17px;}
#astroAsk .aa-box.below .aa-dots span:first-child{top:auto;bottom:5px;}
#astroAsk .aa-box.below .aa-dots span:last-child{top:auto;bottom:17px;}
@media (pointer:coarse){
  /* a phone: no blur behind the glass (it costs frames there), so the glass is nearly solid instead */
  #astroAsk .aa-q,#astroAsk .aa-a{-webkit-backdrop-filter:none;backdrop-filter:none;}
  #astroAsk .aa-q{background:linear-gradient(160deg,rgba(58,36,96,0.95),rgba(26,15,46,0.96));}
  #astroAsk .aa-a{background:linear-gradient(160deg,rgba(58,36,96,0.95),rgba(24,14,44,0.97));}
}
@media (max-width:480px){ #astroAsk .aa-q{font-size:13px;padding:9px 13px;min-height:42px;} }
#astroNow{position:fixed;left:calc(14px + env(safe-area-inset-left, 0px));bottom:calc(14px + env(safe-area-inset-bottom, 0px));z-index:7;pointer-events:none;box-sizing:border-box;
  display:flex;align-items:center;gap:10px;max-width:min(290px,calc(100vw - 28px));padding:8px 13px 8px 10px;
  border:1px solid rgba(226,190,255,0.32);border-radius:14px;background:linear-gradient(160deg,rgba(58,36,96,0.5),rgba(20,12,38,0.7));color:#fff;
  -webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);
  box-shadow:0 8px 26px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.12);opacity:0;will-change:transform;font-family:inherit;}
#astroNow[hidden]{display:none;}
#astroNow svg{flex:none;display:block;width:58px;height:26px;overflow:visible;}
#astroNow .an-text{min-width:0;display:flex;flex-direction:column;gap:1px;}
#astroNow .an-lab{font-size:9.5px;font-weight:700;letter-spacing:0.09em;text-transform:uppercase;color:rgba(255,198,234,0.88);line-height:1.3;}
#astroNow .an-title{font-size:13px;font-weight:600;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
#astroNow .an-artist{font-size:11px;line-height:1.25;color:rgba(238,236,246,0.68);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
#astroNow .an-artist:empty{display:none;}
@media (pointer:coarse){ #astroNow{-webkit-backdrop-filter:none;backdrop-filter:none;background:linear-gradient(160deg,rgba(52,32,88,0.92),rgba(20,12,38,0.95));} }
`;
// cur: the bubble in use (its questions, her answer, or her offer); old: ones fading away; mode: 'q', 'a', 'o' or ''.
const Q = { el: null, cur: null, old: [], mode: '', deck: [] };
const NP = { el: null, lab: null, title: null, artist: null, line: null, glow: null, src: null, ok: false, key: null, a: 0, showAt: 0,
  text: '', state: '', pts: null, raw: null, peak: 0, box: null, wa: -1, off: 0 };
const MOUSE = { x: 0, y: 0, on: false };                                        // where a mouse pointer last was (a finger does not rest)
let raf = 0, tickAt = 0;
function asking(){ return !!Q.mode; }
function askUI(){
  if(Q.el) return;
  if(!document.getElementById('astroCss')){ const st = document.createElement('style'); st.id = 'astroCss'; st.textContent = CSS; document.head.appendChild(st); }
  Q.el = document.createElement('div'); Q.el.id = 'astroAsk'; Q.el.hidden = true;
  document.body.appendChild(Q.el);
  // for a screen reader: one lasting place her answer is put into (a new bubble that arrives full is often not read out)
  Q.say = document.createElement('div'); Q.say.id = 'astroSay'; Q.say.setAttribute('role', 'status'); Q.say.setAttribute('aria-live', 'polite');
  document.body.appendChild(Q.say);
  // a tap anywhere else, or Esc, puts them away
  window.addEventListener('pointerdown', e => { if(Q.cur && !Q.cur.box.contains(e.target) && !(e.target && e.target.id === 'astroAskBtn') && !hit(e.clientX, e.clientY)) closeAsk(); }, true);
  window.addEventListener('keydown', e => { if(Q.cur && e.key === 'Escape'){ e.stopPropagation(); closeAsk(); } }, true);
  window.addEventListener('pointermove', e => { if(e.pointerType === 'mouse'){ MOUSE.x = e.clientX; MOUSE.y = e.clientY; MOUSE.on = true; } }, { capture: true, passive: true });
  document.documentElement.addEventListener('pointerleave', () => { MOUSE.on = false; });
  window.addEventListener('blur', () => { MOUSE.on = false; });
  window.addEventListener('resize', () => { if(Q.cur){ Q.cur.w = Q.cur.box.offsetWidth; Q.cur.h = Q.cur.box.offsetHeight; Q.cur.sided = false; } NP.box = null; });
}
// What she has been asked since the page opened (asked), and the last few of them, newest last (turns):
// she does not offer a question twice until every one has been asked, and after an answer she
// stays on its subject while she knows more about it.
const T = { asked: new Set(), turns: [] };
function shuffled(a){ for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function nextQuestions(n){
  const all = window.LUMINA_SPACE_QA || [];
  if(T.asked.size >= all.length) T.asked.clear();                              // every one asked: her notebook opens again from the start
  const out = [];
  for(let tries = all.length*2 + n; out.length < n && tries > 0; tries--){
    if(!Q.deck.length) Q.deck = shuffled(all.map((_, i) => i));
    const i = Q.deck.pop();
    if(!T.asked.has(i) && !out.includes(i)) out.push(i);
  }
  return out.map(i => all[i]);
}
// After her answer to question i: what else to offer. More on the same subject while she has it; when
// she has not, she says so (end: that subject's name, or true when her whole notebook has been asked),
// and offers something from a subject of the last few turns, and something new.
function followUps(i){
  const all = window.LUMINA_SPACE_QA || [], t = all[i].t;
  const left = shuffled(all.map((_, j) => j).filter(j => !T.asked.has(j)));
  if(!left.length) return { qs: [], end: true };
  const same = t ? left.filter(j => all[j].t === t) : [];
  if(same.length) return { qs: same.slice(0, ASTRO.FOLLOW_UPS), end: '' };
  const qs = [];
  for(let k = T.turns.length - 2; k >= 0 && !qs.length; k--){                  // back to what was talked about before, if she knows more of it
    const j = left.find(j => all[j].t && all[j].t === all[T.turns[k]].t);
    if(j !== undefined) qs.push(j);
  }
  for(const j of left){ if(qs.length >= ASTRO.FOLLOW_UPS) break; if(!qs.includes(j) && !qs.some(q => all[q].t === all[j].t)) qs.push(j); }
  return { qs, end: t || '' };
}
// A bubble: its box keeps beside her (place), what is in it comes in piece by piece (items: the
// questions, or an answer's words), and it leaves on a soft fade.
function bubble(kind){
  askUI();
  const b = { kind, box: document.createElement('div'), pop: document.createElement('div'), glass: [], dots: null,
    x: 0, y: 0, wx: -1e9, wy: -1e9, w: 0, h: 0, placed: false, sided: false, below: false, tail: -1e9,
    s: 1, v: 0, a: 0, a0: 1, age: 0, out: -1, outMs: ASTRO.OUT_MS,
    items: [], it: 0, itemsAt: 0, itemGap: 45, itemMs: 320, rise: '8px', itemsDone: false, read: 0, hover: false };
  b.box.className = 'aa-box'; b.pop.className = 'aa-pop'; b.box.appendChild(b.pop);
  return b;
}
function show(b){
  if(Q.cur) leave(Q.cur, 200);
  Q.el.appendChild(b.box); Q.el.hidden = false;
  Q.cur = b; Q.mode = b.kind;
  b.w = b.box.offsetWidth; b.h = b.box.offsetHeight;
  place(b, 0);
  if(S.reduce){ finishItems(b); }                                             // Reduce Motion: no spring, no rising words; it only fades in
  else if(b.kind === 'a'){ b.s = ASTRO.POP_FROM; b.pop.style.transformOrigin = (S.x - b.x).toFixed(1) + 'px ' + (S.y - b.y).toFixed(1) + 'px'; }   // it grows out of her
  paint(b);
  wake();
}
function leave(b, ms){
  if(b.out >= 0) return;
  b.out = 0; b.outMs = S.reduce ? Math.min(ms, 200) : ms; b.a0 = b.a;
  b.box.classList.add('aa-out');
  Q.old.push(b);
}
function finishItems(b){
  b.it = b.items.length; b.itemsDone = true;
  for(const el of b.items) land(el);
}
function land(el){ el._t = ''; el.style.transform = ''; el._o = '1.000'; el.style.opacity = '1'; }   // a piece that has arrived
// Where a bubble belongs: under her if there is room, over her if not (an answer over her, unless that would reach
// the top corner's buttons), always whole on the screen and clear of the small card in the corner. Which side is
// settled once, when it opens; after that it only glides.
function place(b, dt){
  const vw = window.innerWidth, vh = window.innerHeight, gap = S.unit*1.2 + 12;
  let floor = vh - 10;
  if(NP.a > 0.3 && S.x - b.w/2 < cardBox().right + 10) floor = Math.min(floor, cardBox().top - 10);
  if(!b.sided){
    b.sided = true;
    b.below = b.kind !== 'a' ? S.y + gap + b.h <= floor || S.y - gap - b.h < 10 : !(S.y - gap - b.h >= 48);
    b.box.classList.toggle('below', b.below);
  }
  const tx = Math.max(12, Math.min(vw - b.w - 12, S.x - b.w/2));
  const ty = Math.max(10, Math.min(floor - b.h, b.below ? S.y + gap : S.y - gap - b.h));
  if(!b.placed){ b.x = tx; b.y = ty; b.placed = true; }
  else { const k = 1 - Math.exp(-dt/ASTRO.FOLLOW_S); b.x += (tx - b.x)*k; b.y += (ty - b.y)*k; }
  if(Math.abs(b.x - b.wx) > 0.01 || Math.abs(b.y - b.wy) > 0.01){
    b.wx = b.x; b.wy = b.y;
    b.box.style.transform = 'translate3d(' + b.x.toFixed(2) + 'px,' + b.y.toFixed(2) + 'px,0)';
  }
  if(b.dots){                                                                  // the two small drops between her and her words keep under her
    const tail = Math.max(20, Math.min(b.w - 20, S.x - b.x));
    if(Math.abs(tail - b.tail) > 0.05){ b.tail = tail; b.dots.style.transform = 'translate3d(' + tail.toFixed(2) + 'px,0,0)'; }
  }
}
// One step of a bubble's own motion: its spring, its fade, its pieces arriving, the time it stays.
function bubbleStep(b, dt){
  b.age += dt*1000;
  place(b, dt);
  if(b.s !== 1 || b.v !== 0){                                                  // the soft spring: a little over its size, then home
    const steps = Math.max(1, Math.ceil(dt/0.012)), h = dt/steps;               // (small steps, so a slow frame cannot throw it)
    for(let n = 0; n < steps; n++){ b.v += (-ASTRO.POP_K*(b.s - 1) - ASTRO.POP_C*b.v)*h; b.s += b.v*h; }
    if(Math.abs(b.s - 1) < 0.0015 && Math.abs(b.v) < 0.02){ b.s = 1; b.v = 0; }
  }
  if(b.out >= 0){ b.out += dt*1000; const u = Math.min(1, b.out/b.outMs); b.a = b.a0*(1 - u*u*(3 - 2*u)); }
  else if(b.a < 1) b.a = Math.min(1, b.a + dt/(S.reduce ? 0.2 : 0.16));
  if(!b.itemsDone){
    const t = b.age - b.itemsAt;
    while(b.it < b.items.length && t >= b.it*b.itemGap + b.itemMs) land(b.items[b.it++]);
    if(b.it >= b.items.length) b.itemsDone = true;
  }
  paint(b);
  // a pointer resting on it keeps it while it is read (asked of the pointer's own place each step: the bubble glides, and no "leave" is sent for that)
  b.hover = (MOUSE.on && MOUSE.x >= b.x && MOUSE.x <= b.x + b.w && MOUSE.y >= b.y && MOUSE.y <= b.y + b.h) || b.box.contains(document.activeElement);   // (or the keyboard is on one of its buttons)
  if(b.out < 0 && b.itemsDone && !b.hover && (b.kind === 'a' || b.kind === 'o')){  // read, and left alone a while: it goes
    b.read -= dt*1000;
    if(b.read <= 0 && Q.cur === b) closeAsk();
  }
}
// Write a bubble's look for this frame (transform and opacity only; nothing is written that has not changed).
function paint(b){
  const gone = b.out >= 0 ? 1 - b.a/(b.a0 || 1) : 0, sc = b.s*(1 - 0.03*gone);     // on its way out it draws in a touch
  const tr = Math.abs(sc - 1) < 0.0005 ? '' : 'scale(' + sc.toFixed(4) + ')';
  if(tr !== b.tr){ b.tr = tr; b.pop.style.transform = tr; }
  const al = b.a.toFixed(3);
  if(al !== b.al){ b.al = al; for(const g of b.glass) g.style.opacity = al; }
  // its pieces: an answer's words arrive inside its glass; the questions are each their own glass, so the bubble's fade is theirs too
  const t = b.age - b.itemsAt, chips = b.kind !== 'a';
  for(let i = chips ? 0 : b.it; i < b.items.length; i++){
    const el = b.items[i];
    let e = 1;
    if(i >= b.it){
      const p = (t - i*b.itemGap)/b.itemMs;
      if(p <= 0 && !chips) break;
      e = p <= 0 ? 0 : 1 - Math.pow(1 - Math.min(1, p), 3);
      const tf = e >= 1 ? '' : 'translate3d(0,calc(' + (1 - e).toFixed(3) + '*' + b.rise + '),0)';
      if(tf !== el._t){ el._t = tf; el.style.transform = tf; }
    }
    const o = (chips ? e*b.a : e).toFixed(3);
    if(o !== el._o){ el._o = o; el.style.opacity = o; }
  }
}
function chipRow(label){
  const row = document.createElement('div'); row.className = 'aa-qs';
  if(label){ row.setAttribute('role', 'group'); row.setAttribute('aria-label', label); }
  return row;
}
function chip(b, row, text, extra, onTap){
  const el = document.createElement('button'); el.type = 'button'; el.className = 'aa-q' + (extra ? ' ' + extra : ''); el.textContent = text;
  el.onclick = onTap;
  row.appendChild(el); b.items.push(el);
}
function ask(){
  if(S.fade < 0.5 || !(window.LUMINA_SPACE_QA || []).length) return false;
  const L = S.es ? 'es' : 'en', b = bubble('q');
  const row = chipRow(S.es ? 'Pregúntale a Lumina' : 'Ask Lumina');
  nextQuestions(ASTRO.QUESTIONS).forEach(qa => chip(b, row, qa.q[L] || qa.q.en, '', () => answer(qa)));
  b.pop.appendChild(row);
  b.a = 1;                                                                     // (each question fades in by itself)
  show(b);
  return true;
}
function answer(qa){
  const L = S.es ? 'es' : 'en', said = String(qa.a[L] || qa.a.en || ''), b = bubble('a');
  const g = document.createElement('div'); g.className = 'aa-a';
  const asked = document.createElement('div'); asked.className = 'aa-asked'; asked.textContent = qa.q[L] || qa.q.en;
  const text = document.createElement('div'); text.className = 'aa-said';
  // her words, each its own piece, all in place from the start (unseen): the bubble never changes size as they arrive
  said.split(/\s+/).filter(Boolean).forEach((w, i) => {
    if(i) text.appendChild(document.createTextNode(' '));
    const sp = document.createElement('span'); sp.className = 'aa-w'; sp.textContent = w;
    text.appendChild(sp); b.items.push(sp);
  });
  g.appendChild(asked); g.appendChild(text);
  // the thread: this question is remembered, and under her answer she offers what else she knows on its subject
  const all = window.LUMINA_SPACE_QA || [], idx = all.indexOf(qa);
  let heard = said;
  if(idx >= 0){
    T.asked.add(idx); T.turns.push(idx); if(T.turns.length > ASTRO.TURNS) T.turns.shift();
    const fu = followUps(idx), names = window.LUMINA_SPACE_TOPICS || {};
    const endText = fu.end === true ? (S.es ? 'Eso es todo lo que hay en mi cuaderno. Puedes preguntarme de nuevo cuando quieras.' : 'That is everything in my notebook. You can ask me again any time.')
      : fu.end && names[fu.end] ? (S.es ? 'Eso es todo lo que sé sobre ' : 'That is all I know about ') + (names[fu.end][L] || names[fu.end].en) + '.' : '';
    if(endText){ const end = document.createElement('div'); end.className = 'aa-end'; end.textContent = endText; g.appendChild(end); b.items.push(end); heard += ' ' + endText; }
    if(fu.qs.length){
      const row = document.createElement('div'); row.className = 'aa-fs'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', S.es ? 'Sigue preguntando' : 'Ask more');
      for(const j of fu.qs){
        const f = document.createElement('button'); f.type = 'button'; f.className = 'aa-f'; f.textContent = all[j].q[L] || all[j].q.en;
        f.onclick = e => { e.stopPropagation(); if(b.out >= 0) return; if(!b.itemsDone) finishItems(b); else answer(all[j]); };
        row.appendChild(f); b.items.push(f);
      }
      g.appendChild(row);
    }
  }
  b.dots = document.createElement('div'); b.dots.className = 'aa-dots'; b.dots.appendChild(document.createElement('span')); b.dots.appendChild(document.createElement('span'));
  b.pop.appendChild(g); b.pop.appendChild(b.dots);
  b.glass = [g, b.dots];
  const n = b.items.length || 1;
  b.itemMs = ASTRO.WORD_MS; b.rise = ASTRO.WORD_RISE + 'em'; b.itemsAt = 140;
  b.itemGap = Math.max(ASTRO.WORD_GAP_MS[0], Math.min(ASTRO.WORD_GAP_MS[1], ASTRO.WORDS_WITHIN_MS/n));
  b.read = Math.max(ASTRO.READ_MS[0], Math.min(ASTRO.READ_MS[1], 3500 + heard.length*ASTRO.READ_MS_PER_CHAR + (b.items.length && b.items[b.items.length - 1].className === 'aa-f' ? ASTRO.READ_MORE_MS : 0)));   // counted from when her last word is in
  Q.say.textContent = (qa.q[L] || qa.q.en) + ' ' + heard;
  g.onclick = () => { if(!b.itemsDone) finishItems(b); else closeAsk(); };     // a tap on it: all her words at once; then, put it away
  show(b);
}
// One bubble she offers by herself (the story behind a sad song). Tapped, she says what `say()` returns; left alone, it goes.
function offer(text, say){
  if(S.fade < 0.5 || Q.mode) return false;
  const b = bubble('o'), row = chipRow('');
  chip(b, row, text, 'aa-offer', () => answer({ q: { en: text }, a: { en: String(say() || '') } }));
  b.pop.appendChild(row);
  b.a = 1; b.read = ASTRO.OFFER_MS;
  show(b);
  return true;
}
// Put them away: a soft fade (hard: at once, for when her picture is given back).
function closeAsk(hard){
  if(!Q.el) return;
  if(Q.cur){ leave(Q.cur, ASTRO.OUT_MS); Q.cur = null; }
  Q.mode = '';
  if(Q.say) Q.say.textContent = '';
  if(hard){ for(const b of Q.old) b.box.remove(); Q.old.length = 0; Q.el.hidden = true; }
  else wake();
}
// Called with every frame of her: bubbles do not outlast her, and their own clock is kept running.
function follow(){
  if(Q.mode && S.fade < 0.3) closeAsk();
  wake();
}

// --- Now playing -----------------------------------------------------------------
// A small glass card in the corner while she is out: the song's name, and its
// sound as a line that moves with the music. The line is the song's own wave
// (the studio's analyser, about a thirtieth of a second of its low notes),
// held in place from frame to frame by its likeness to the line already
// drawn, and eased so it flows instead of flickering.
function cardUI(){
  if(NP.el) return;
  askUI();
  const NS = 'http://www.w3.org/2000/svg';
  const el = document.createElement('div'); el.id = 'astroNow'; el.hidden = true; el.setAttribute('aria-hidden', 'true');   // (the song's name is already in the panel for a screen reader)
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 58 26');
  const defs = document.createElementNS(NS, 'defs'), lg = document.createElementNS(NS, 'linearGradient'); lg.id = 'astroNowInk';
  for(const [off, col] of [['0', '#ff9ad8'], ['0.55', '#c9a4ff'], ['1', '#9fd4ff']]){ const st = document.createElementNS(NS, 'stop'); st.setAttribute('offset', off); st.setAttribute('stop-color', col); lg.appendChild(st); }
  lg.setAttribute('gradientUnits', 'userSpaceOnUse'); lg.setAttribute('x1', '0'); lg.setAttribute('x2', '58'); lg.setAttribute('y1', '0'); lg.setAttribute('y2', '0');
  defs.appendChild(lg); svg.appendChild(defs);
  const path = (wide, alpha) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'url(#astroNowInk)'); p.setAttribute('stroke-width', wide);
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('opacity', alpha); svg.appendChild(p); return p; };
  NP.glow = path('5', '0.2'); NP.line = path('1.7', '1');
  const text = document.createElement('div'); text.className = 'an-text';
  NP.lab = document.createElement('div'); NP.lab.className = 'an-lab';
  NP.title = document.createElement('div'); NP.title.className = 'an-title';
  NP.artist = document.createElement('div'); NP.artist.className = 'an-artist';
  text.appendChild(NP.lab); text.appendChild(NP.title); text.appendChild(NP.artist);
  el.appendChild(svg); el.appendChild(text); document.body.appendChild(el);
  NP.el = el; NP.pts = new Float32Array(ASTRO.WAVE_PTS); NP.raw = new Float32Array(ASTRO.WAVE_PTS);
}
const NO_BOX = { right: -1e9, top: 1e9 };
function cardBox(){
  if(!NP.el || NP.el.hidden) return NO_BOX;
  if(!NP.box){ const r = NP.el.getBoundingClientRect(); NP.box = { right: r.right, top: r.top - NP.off }; }   // (where it rests, not where its way in has it now)
  return NP.box;
}
function cardStep(dt, live){
  const src = live ? NP.src : null, nowMs = performance.now();
  if(!src && !NP.el) return;
  cardUI();
  if(src && src.key !== NP.key && NP.a <= 0.02){                               // a new song: its name goes in while the card is out of sight
    NP.showAt = nowMs + ASTRO.NOW_AFTER_MS;                                    // (the studio's own title sign has the screen first, and the song's tags are read by then)
    NP.key = src.key; NP.text = '';
  }
  const mine = !!src && src.key === NP.key;
  if(mine){
    const text = (src.title || '') + '\n' + (src.artist || '');
    if(text !== NP.text){ NP.text = text; NP.title.textContent = src.title || ''; NP.artist.textContent = src.artist || ''; NP.box = null; }
    const state = src.playing ? 'on' : 'off';
    if(state !== NP.state){ NP.state = state; NP.lab.textContent = src.playing ? (S.es ? 'Sonando' : 'Now playing') : (S.es ? 'En pausa' : 'Paused'); }
  }
  const want = ASTRO.NOW && mine && NP.ok && !!src.title && nowMs >= NP.showAt && !document.body.classList.contains('cinema') ? 1 : 0;   // (cinema: everything of the page hides, the card too)
  NP.a += Math.max(-dt/0.3, Math.min(dt/0.5, want - NP.a));
  if(NP.a <= 0.002 && !want){ if(!NP.el.hidden){ NP.el.hidden = true; NP.box = null; NP.wa = -1; } return; }
  if(NP.el.hidden){ NP.el.hidden = false; NP.box = null; }
  const e = NP.a*NP.a*(3 - 2*NP.a);
  if(Math.abs(e - NP.wa) > 0.002){ NP.wa = e; NP.el.style.opacity = e.toFixed(3); NP.off = e > 0.998 ? 0 : (1 - e)*8; NP.el.style.transform = NP.off ? 'translate3d(0,' + NP.off.toFixed(2) + 'px,0)' : ''; }
  wave(dt, mine && src.playing && src.wave ? src.wave() : null);
}
function wave(dt, data){
  const N = NP.pts.length, raw = NP.raw;
  let peak = 0;
  if(data && data.length >= 512){
    // The low notes' shape: each point is the wave averaged over a short stretch (so the fast ripple of the high
    // notes is gone). Of all the stretches in reach, the one drawn is the one most like the line already on the
    // card (an oscilloscope's trigger, by likeness): the same wave stays in the same place from frame to frame,
    // so the line flows from one shape to the next instead of jumping, and easing it does not flatten it.
    const len = data.length, span = Math.min(len - 256, ASTRO.WAVE_SPAN), step = span/N, w = Math.max(8, Math.round(step));
    if(!NP.sum || NP.sum.length !== len + 1) NP.sum = new Float64Array(len + 1);
    const sum = NP.sum, pts = NP.pts;
    for(let i = 0; i < len; i++) sum[i + 1] = sum[i] + data[i] - 128;
    const avg = i => (sum[i + w] - sum[i])/w, last = len - span - w;
    let had = 0;
    for(let j = 0; j < N; j++) had += pts[j]*pts[j];
    let s0 = 0, best = -Infinity;
    if(had > 0.02){
      for(let i = 0; i < last; i += 4){
        let dot = 0;
        for(let j = 0; j < N; j++) dot += avg(i + Math.round(j*step))*pts[j];
        if(dot > best){ best = dot; s0 = i; }
      }
    } else {                                                                   // (a flat line has no likeness to keep: start where the slow wave climbs steepest through its middle)
      for(let i = 4, prev = avg(0); i < last; i += 4){ const v = avg(i); if(prev < 0 && v >= 0 && v - prev > best){ best = v - prev; s0 = i; } prev = v; }
    }
    for(let j = 0; j < N; j++){
      const v = avg(s0 + Math.round(j*step))/128;
      raw[j] = v; if(Math.abs(v) > peak) peak = Math.abs(v);
    }
  } else raw.fill(0);
  // its height follows the song's own loudness, slowly: a quiet song still moves, a loud one never fills the card
  NP.peak += (peak - NP.peak)*Math.min(1, dt/(peak > NP.peak ? 0.12 : 2));
  const gain = Math.min(ASTRO.WAVE_GAIN_MAX, 0.82/Math.max(NP.peak, 0.012)), k = 1 - Math.exp(-dt/(S.reduce ? ASTRO.WAVE_TAU*3 : ASTRO.WAVE_TAU));
  let moved = 0;
  for(let j = 0; j < N; j++){
    const want = Math.max(-1, Math.min(1, raw[j]*gain))*Math.sin(Math.PI*j/(N - 1))*(S.reduce ? 0.5 : 1);   // (its two ends rest on the middle)
    const d = (want - NP.pts[j])*k; NP.pts[j] += d; moved += Math.abs(d);
  }
  if(moved < 0.0005 && NP.d) return;                                           // nothing to redraw (silence, or paused)
  const W = 58, H = 26, mid = H/2, amp = H/2 - 2.5, X = j => 2 + (W - 4)*j/(N - 1), Y = j => mid - NP.pts[j]*amp;
  let d = 'M' + X(0).toFixed(1) + ' ' + Y(0).toFixed(2);
  for(let j = 1; j < N - 1; j++) d += 'Q' + X(j).toFixed(1) + ' ' + Y(j).toFixed(2) + ' ' + ((X(j) + X(j + 1))/2).toFixed(1) + ' ' + ((Y(j) + Y(j + 1))/2).toFixed(2);
  d += 'L' + X(N - 1).toFixed(1) + ' ' + Y(N - 1).toFixed(2);
  NP.d = d; NP.line.setAttribute('d', d); NP.glow.setAttribute('d', d);
}

// --- Their clock -----------------------------------------------------------------
// The bubbles and the card run on the screen's own clock (requestAnimationFrame),
// not the scene's: the scene may draw at half the screen's rate, the words must not.
// It runs only while there is something of theirs to move.
function wake(){ if(!raf) raf = requestAnimationFrame(tick); }
function tick(now){
  raf = 0;
  const slept = !!tickAt && now - tickAt > 300;                                // (the page was out of sight: the scene has not had its frame yet either)
  const dt = Math.max(0, Math.min(0.25, (now - (tickAt || now))/1000));         // (real time, even where the screen draws slowly: a fade takes as long at 15 frames a second as at 120)
  tickAt = now;
  const live = slept || performance.now() - S.realAt < 700;                    // the scene is still drawing her
  if(Q.cur) bubbleStep(Q.cur, dt);
  for(let i = Q.old.length - 1; i >= 0; i--){
    const b = Q.old[i];
    bubbleStep(b, dt);
    if(b.out >= b.outMs){ b.box.remove(); Q.old.splice(i, 1); }
  }
  if(Q.el && !Q.cur && !Q.old.length && !Q.el.hidden) Q.el.hidden = true;
  cardStep(dt, live);
  if(Q.cur || Q.old.length || NP.a > 0.002 || (live && NP.src && NP.ok)) raf = requestAnimationFrame(tick);
  else tickAt = 0;
}

function dispose(){
  closeAsk(true);
  if(raf){ cancelAnimationFrame(raf); raf = 0; }
  tickAt = 0;
  if(NP.el){ NP.el.hidden = true; NP.a = 0; NP.wa = -1; NP.box = null; NP.key = null; NP.src = null; NP.showAt = 0; }
  if(gl){
    gl.scene.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); });
    gl.renderer.dispose();
    try{ gl.renderer.forceContextLoss(); }catch(e){}
    gl.canvas.width = gl.canvas.height = 0;
    gl = null;
  }
  S.placed = false; S.fade = 0; S.last = 0; S.loop = -1;
}

window.LuminaAstro = { ASTRO, frame, hit, ask, offer, closeAsk, asking, loop, dispose, state: S, bubbles: Q, card: NP, thread: T, ready: !!THREE };
})();
