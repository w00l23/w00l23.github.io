// Now Light 🎞️ — a film strip in the dark, and the light that is "now".
//
// A long strip of film curves through dark space, a frame for each card:
// twenty-one. Five are small scenes painted here, each on a loop (stars, a
// bee, the ocean, a butterfly, a guitar's silhouette); the others are the
// picture cards (the twenty-two paintings in now-light-frames/). Each song is
// dealt its own film: twenty-one of the cards, in a new order (createDealer;
// the others are first on the next song's film). (A strip is
// never shorter than NOWLIGHT.FRAMES: with fewer cards than that, some are on
// it twice, in other colours.) One warm light travels along the strip: with a
// song playing, once, from the first frame to the last (ONE JOURNEY A SONG:
// journeyPlan, and createLight). The frame it stands
// behind is in full colour and alive. The frames it has passed are the
// past: sepia, with a soft film grain, faint scratches and a gentle flicker,
// like an old film; the life in one lets go over a few seconds, and after a
// while it is forgotten and goes dark again. The frames ahead are the future:
// dark film with the scene's main shapes in thin neon lines (traced by hand:
// LINES), which draw in as the light comes near. Every frame has a thin
// glowing border.
//
// COMING ALIVE. Each card has a small story of its own, told once while the
// light is on it: the hourglass turns over and its star-sand runs, the paper
// boat sails, the balloon rises, the fireflies leave their jar, a shooting
// star crosses the Milky Way, the bee goes from flower to flower, the
// butterfly opens its wings... (ALIVE below, and the five painted scenes.)
//   only the light's card comes alive (it fades in, then its story begins),
//               and as the light moves on everything in it slows to a stop
//               over a few seconds: it is left as its story ended, in sepia.
//   depth       under the light a card draws a touch nearer, and what was cut
//               out of it slides a little against the rest (DEPTH).
//   beats       each sparkles one of the card's own small lights (POP).
//   arrival     as the light lands, the card's lines draw themselves, in
//               another style each time, at the song's pace (ARRIVE, smartLines).
//   guests      while the light stays: birds, boats, fish, fireflies, falling
//               stars, butterflies... each card its own (MORE). When it has gone dark again it is put back
//               as it began, for the light's next visit.
//   the story   goes with the light's place on the strip, so with the song's
//               tempo (STORY); what loops in a card (waves, a flame, a sway)
//               goes round once in LOOP_S, slower as the card is less lit.
//   the music   the bass is in each card as it is in the light (a moon's
//               halo, a lamp, a flame swell with it), each turn of the bass
//               upward plucks the next of four strings (the guitar's, the
//               violin's), and a solo makes the moment bigger.
//   layers      a card whose thing moves bodily (boat, balloon, hourglass,
//               the dancers, the flame) is cut in two when its picture
//               arrives: the thing, and the picture without it (the hole
//               filled from what is round it). No other pictures are needed.
//   no story    a card with none of its own (a photo of yours, a card added
//               later) draws slowly nearer and a soft light comes up in it.
// With Reduce Motion nothing in a card moves: it only fades in.
//
// SILK WATER (a switch, off unless the page asks for it: o.silk). Water over
// the pictures, inside each picture's own frame and nowhere else: dark teal,
// glossy like silk, its long folds flowing slowly, and the picture under it
// bent a very little by them.
//   the light's card   the water flows; a gold beam comes down through it, its
//                      reflection lies on the water in short gold squiggles,
//                      and a few gold specks are adrift in it
//   a passed card      keeps a very faint ripple, in sepia, held still where
//                      it stopped as the light moved on
//   a card to come     none
//   the bass           the light's card's ripples swell with it, softly
//                      (SILK.SWELL): with how much bass a passage has, over
//                      seconds; never with a beat
// It is part of the frame's own shader (no second picture, nothing to lay
// over), so it is clipped to the picture by what it is. A card a solo's bloom
// lights is not the light's card: it has no water. Every wave in it
// takes twenty seconds or more to come round, so nothing in it comes near
// three changes a second. With Reduce Motion it is a still sheen.
//
// THE DANCE. The strip itself moves with the music: it is a smooth curve
// through 49 places along its length, and those places move.
//   its shapes  the arc it has at rest (a quiet part: it only breathes), and
//               the big curves of a loud part, a new one each time: an S-wave
//               along its length, a helix (its middle winds round where it
//               would lie), a ribbon twist. A solo is a spiral, opening wider
//               the farther from the light. One shape becomes another over
//               two to four seconds, and a shape stays a while (DANCE, SHAPES).
//               A loud part or a solo counts once it has lasted a moment; a
//               new song begins quiet.
//   the bass    is the size of its waves (a passage's bass, as in Silk Water)
//   the tempo   is how fast they travel: once round in sixteen beats
//   the light   still travels it, and round the light's card the strip is
//               calm, so the card can be read; no part of the strip turns
//               more than 35 degrees from how it lies at rest; its two ends,
//               where the light goes out and comes up, do not dance
//   the eye     goes with the strip's movement only in part, and slowly (it has
//               shots of its own: see THE EYE)
//   the ending  it eases back into its arc before the eye draws back
// With Reduce Motion the strip holds its arc and does not dance.
//
// THE GHOST SIDE (a switch, on at first). Now and then a ghost passes just
// behind the film, along the strip. A train: an engine and its cars painted
// see-through with soft glowing edges, warm windows that flicker to the beat,
// spoked wheels that turn, thick smoke from its chimney (bigger on the bass) and
// wisps through its cars, rails in sharp lines and a beam from its lamp; a star
// train, it leaves a soft ribbon of coloured smoke on the strip behind it (rose,
// violet, blue, teal, in slow bands) and stardust off its wheels. Or a
// flame horse, galloping with no rider: a shadow of a horse with an ember edge,
// on fire as it runs (flames rising off its back and streaming behind it), a
// mane of fire, burning hooves that leave burning hoofprints, and a flowing
// tail of fire that streams on along the strip behind it, burning from flame
// orange through red into rose smoke. Or a stag of
// moonlight glass and his fawn, walking slowly by: half way he stops, lifts his
// head and listens, and for a moment the strip under him is a forest floor, ferns
// and low mist, small flowers of light waking where he has walked, and fireflies
// over the whole screen. Or, rarely, a haunted ghost ship of
// green glass, its sails ripped to rags that flow back like curtains, sailing along the strip as if on water, letting little
// lanterns go that rise slowly behind it, and a wake of moonlight, the tape under it turned to slow green lava; or, in turn
// with it, a great sky whale, a grandmother orca with her grandchild over her back, swimming slowly by, both of glass (a purple neon
// edge, a galaxy and tiny gold stars drifting inside), leaving the sea behind it on the strip: ribbons of water, bubbles rising
// and drips; once she rises for one slow breath, a soft mist, and her grandchild after her; and for a moment the tape under her turns to the rolling sea of a little planet (its cards riding its swells; her reflection in it; the swells
// breathing with the song; the big moon's path of light across it; its tops mirror the Nebula, its depths open into space), the sky
// deepens to purple with pink clouds at its edges, and pink and gold bubbles rise everywhere, each mirroring the Nebula, two holding a moon. Each breaks into dust that drifts off. One at a time, never two. The horse (its code still
// calls it the rider), the train or the stag (in turn) comes at a big moment
// of the song (a loud part or a solo beginning), never sooner than twenty
// seconds after the last (a moment that falls sooner is kept in mind while its
// part of the song lasts), and with no big moment for forty seconds one comes
// anyway. A ghost goes along with the eye, so it stays in view. They are drawn
// before the film and the frames, so they are never over a picture; where the
// strip has turned in its dance, more of a ghost shows. Nothing of a ghost turns
// brighter or dimmer more than three times a second. With Reduce Motion a ghost
// stands still and only fades in and out, slowly.
//
// THE MUSIC.
//   the tempo   sets how fast the light travels: NOWLIGHT.BEATS beats of the
//               song for each frame (a 62 BPM ballad: about eight seconds a
//               frame). A change of tempo eases in over a few seconds.
//   the bass    is the light's glow: it swells with the bass against the
//               song's own level, and a little more on a kick.
//   a big solo  blooms the light wider: the frames either side of it come up
//               in colour too, and its halo grows.
// The page gives this file its numbers (the studio's own bass, tempo and
// solo read); nothing here listens to anything by itself.
//
// CALM. Nothing here may flicker more than three times a second:
//   the glow    may change direction only once in NOWLIGHT.TURN_MS
//   the flicker (the old frames' brightness) glides to a new level once in
//               FLICKER_MS at the soonest, all the old frames together
//   the grain   is two grain patterns cross-faded, a new one every GRAIN_MS
//   a card     nothing in one blinks faster than once in two seconds, and
//               what follows the bass follows the glow, with its limit
// With Reduce Motion the light travels at REDUCE_PACE of its pace and evenly
// (no lingering), no card moves (each fades in as the light arrives, and that
// is all), the old frames have a still grain and no flicker, the stars do not
// twinkle and the eye has no drift of its own (it still goes along the strip
// with the light, at the light's slow pace).
//
// THE PICTURE CARDS are named in PICTURES below. Their pixels come from
// now-light-frames.js (the same pictures as data URLs, made by
// tools/now_light_frames.py), read once the strip is up, so the painted frames
// never wait for it; each card eases in as its picture is ready, the ones the
// light will reach first to begin with. A card is a frame like any other:
// ahead of the light its outline (found in the picture: where its light
// changes most), under the light full colour and alive, and sepia once
// passed. If the pack is missing, painted scenes take the cards' places.
//
// YOUR OWN PHOTOS. setPhotos(list) puts pictures of your own on the strip, as
// frames among the painted ones (photoPlan says which frames: a few photos
// take turns, with a painted scene between any two; a strip's worth, and every
// frame is a photo). A photo is a frame like any other: ahead of the light it
// is its outline only (found in the picture itself: where its light changes
// most), under the light it is in full colour, drawing slowly nearer with a
// soft light in it, and once passed it is sepia.
//
// THE ENDING. The page says how far into its last half minute the song is
// (0..1, the same read as Above the Storms' ending). Through it every frame
// comes up in colour, one after another, outward from where the light stood
// when the ending began, and the eye draws back until the whole film is in
// view: on the last note all of it is lit. With Reduce Motion the frames
// light the same way and the eye stays where it is.
//
// THE EYE stands in front of the film, at a place on the strip that follows
// the light's, so the light's frame is always near and facing us and the
// strip runs away into the dark on both sides. At the strip's end the light
// goes out, the picture dips to dark, and it comes up again at the beginning.
// That is its view, and the only one it has now: CAMERA.ON is 0. With it at 1
// that view is the one at rest: as the song goes it glides, slowly and never with
// a cut, from one shot to the next (createShots, in settings.js; the numbers
// are NOWLIGHT.CAMERA):
//   a verse     near the light's card
//   a chorus    from the side: the film sweeps down from the clouds
//   a solo      low beside the film, looking along it
//   the orca    near her (any other ghost: a near eye makes room for it)
//   at rest     a song's first seconds, a while in any long part, the ending
// The clouds turn with it only in a small part, so they stay as they are. The
// page's words glide up a little, clear of a near card (api.wordsY). On a
// phone the light's card is painted finer while the eye is near (PIC_NEAR).
// With Reduce Motion the eye keeps its view at rest.
//
// STARDUST ✨ (a switch, on at first: o.dust). The strip is drawn as sparkle
// dots tracing its lines: the film's two edges, each sprocket hole, each
// picture's border. The dark film under them is nearly clear; the pictures are
// as they were, sharp inside their frames. Behind it all a faint purple haze
// and more tiny stars fill the sky (an upright phone's tall view too).
//   the dots    twinkle softly, each on its own slow wave; a few four-pointed
//               glints stand along the lines, breathing
//   the bass    the dots shimmer brighter with the light's glow
//   the voice   a glint pops along the edge as a note is sung
//   the ending  the dots drift apart like dust and gather back into the
//               strip, before the last note's wave (the pictures stay)
//   the pace    when frames run long the dots are thinned first (DUST.DIAL)
// Nothing in it turns brighter or dimmer more than three times a second. With
// Reduce Motion the sparkle is still: no twinkle, no pop, no drift.
//
// GLOW TRAIL 🌠 (a switch, on at first: o.trail). The light leaves a soft
// glow behind it on the strip and round the cards it has passed, fading out
// over about two and a half cards: warm at the light, cooling into the old
// film's sepia. It lies behind the film (a short ribbon on the same curve, so
// it bends with the dance), and the cards are drawn over it: it shows round
// them, through the film and its sprocket holes, never over a picture.
//   sparkles    a few, slow: born just behind the light in the film's
//               margins, drifting off its edge and fading (TRAIL.SPARKS)
//   the bass    the trail lasts a little longer (eased: it never jumps)
//   the beat    one soft pulse, never more than three times a second
// With Reduce Motion it is still: the glow alone, no pulse, no sparkles.
//
// HOW IT IS DRAWN. three.js (the copy in vendor/, no outside address), in a
// WebGL picture of its own that the page lays into its frame. The strip is one
// ribbon along a curve (dark celluloid, sprocket holes you can see the stars
// through), placed by its vertex shader on the curve the dance has made for
// this moment; each frame is a small bent patch of it with two small pictures:
// its scene, painted on a 2D canvas (only the light's own frame is painted
// again each time; every other is painted once and kept), and its outline,
// painted once. A
// frame's look (outline, sepia or colour) is mixed in its shader from how far
// along the strip the light is. The light itself is a soft warm sprite behind
// the film, so it shows round the frame and through the sprocket holes.
// Under the light a frame's colours are a little richer than its paint, and
// its own lights bloom with the glow (VIVID, SHINE).
//
// THE FILES. This one makes the scene (create) and draws a frame of it; its parts are beside it, read in this order
// and before it (the page's nowLightLoad; under Node this file asks for them itself). Each adds what it has to one
// shared list, NowLightParts, which here becomes window.NowLight.
//   settings.js     the numbers to turn (NOWLIGHT), the light, the strip's shape and dance
//   cards.js        every picture on the film, drawn: scenes, stories, guests, neon lines, the words
//   film.js         the film and its frames in 3D, the pictures' arrival, your photos
//   crows.js        the ghost crows that perch on the tape (ghosts.js gives them their turns)
//   deer.js         the stag and his fawn, and the forest under them (ghosts.js gives them their turns)
//   ghosts.js       the train, the flame horse, the sailboat and the orca, behind the film
//   stardust.js     the sparkle dots and the Glow Trail
//   nebula.js       the clouds and stars behind it all, and the Mood sky
//   lyric-stars.js  a lantern and a star for each sung line
//
// They are only read when the style is first chosen (sound_studio.html,
// "Now Light"), with vendor/three-r128.min.js. The part that needs neither a
// browser nor three.js (the light's travel, its limits, a frame's look, which
// frames are photos, a photo's outline, the ending's order, each card's story,
// Silk Water, the strip's dance) is checked by: node tools/now_light_check.js
(function(root, node){
'use strict';
if(node) for(const part of ['settings', 'cards', 'film', 'crows', 'deer', 'ghosts', 'stardust', 'nebula', 'lyric-stars']) require('./' + part + '.js');
const parts = node ? require('./settings.js') : root.NowLightParts;
const { NOWLIGHT, createLight, createDealer, SCENES, stripBase, createDance, createShots, rng, STAR_VS, STAR_FS, createTrail, createGhostSide, createFilm, createNebula,
        createDust, createLyricStars, createFinale, lightOnStrip, clamp01, endingOrder, sstep, overLight } = parts;

// A canvas whose 2D painting is kept in ordinary memory (willReadFrequently); its 3D, if it is asked for that, is as it was.
function plainCanvas(el){
  const get = el.getContext;
  el.getContext = function(kind, o){ return get.call(el, kind, kind === '2d' ? Object.assign({ willReadFrequently: true }, o) : o); };
}
function create(THREE, doc, random){
  THREE = THREE || root.THREE; doc = doc || root.document;
  if(!THREE || !doc) throw new Error('Now Light needs three.js and a page');
  // Every canvas the scene makes is noted (weakly: one it has already let go is
  // not kept), so dispose() can give their memory back at once. Safari on an
  // iPhone counts canvas memory against a fixed cap and frees it only when it
  // collects garbage, and coming back to Now Light builds them all again.
  // On a small screen each one is also painted in ordinary memory (plainCanvas):
  // the light's card and a ghost are painted and handed to the 3D scene many
  // times a second, and a phone waits for its graphics chip each time a canvas
  // kept there is handed over. All of them, since one drawn into another would
  // bring the wait back; but one that is only a step on the way (chip) stays there.
  const small = Math.min(root.innerWidth || 1e4, root.innerHeight || 1e4) < NOWLIGHT.SMALL_SIDE;
  const page = doc, made = [];
  doc = { createElement(tag, chip){ const el = page.createElement(tag); if(String(tag).toLowerCase() === 'canvas'){ if(small && !chip) plainCanvas(el); if(typeof WeakRef === 'function') made.push(new WeakRef(el)); } return el; },
          get head(){ return page.head; } };
  const N = NOWLIGHT, n = N.FRAMES;
  const canvas = doc.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x02030a, 1);
  let lost = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(N.FOV, 1, 0.1, 400);
  const light = createLight();
  const dealer = createDealer(SCENES.length, random), film0 = dealer.scenes(n);   // which scene each frame shows: dealt anew for each song
  let dealt = 0;

  // the strip: where it lies at rest, and its dance
  const base = stripBase(n), dance = createDance(base), pitch = base.pitch, filmH = base.filmH;   // (a 4:3 picture)
  const tmpT = new THREE.Vector3(), tmpA = [0, 0, 0];
  const strip = { uP: { value: dance.state.P }, uA: { value: dance.state.A }, uSpan: { value: new THREE.Vector2(base.U0, 1/base.dU) } };   // what the film and every frame are placed by
  function at(U, across, out){ dance.at(U, across, tmpA); return out.set(tmpA[0], tmpA[1], tmpA[2]); }       // a point of the film as it is now: U along it (in frames), across -0.5..0.5 of its height
  function atRest(U, across, out){ base.at(U, across, tmpA); return out.set(tmpA[0], tmpA[1], tmpA[2]); }   // ...and where it lies at rest
  function ribbon(U0, U1, half, steps, unitUv){
    const pos = new Float32Array((steps + 1)*6), uv = new Float32Array((steps + 1)*4), along = new Float32Array((steps + 1)*2), across = new Float32Array((steps + 1)*2), idx = [], p = new THREE.Vector3();
    for(let k = 0; k <= steps; k++){
      const f = k/steps, U = U0 + (U1 - U0)*f;
      atRest(U, -half, p); pos.set([p.x, p.y, p.z], k*6);
      atRest(U, half, p); pos.set([p.x, p.y, p.z], k*6 + 3);
      along.set([U, U], k*2); across.set([-half, half], k*2);
      if(unitUv) uv.set([f, 0, f, 1], k*4); else uv.set([U, 0.5 - half, U, 0.5 + half], k*4);
      if(k < steps){ const a = k*2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('aU', new THREE.BufferAttribute(along, 1));
    geo.setAttribute('aAcross', new THREE.BufferAttribute(across, 1));
    geo.setIndex(idx);
    return geo;
  }
  const cam = { c: -1, last: 0, t: 0, w: 0, h: 0, dpr: 0, turn: 0, wide: 0, sway: new THREE.Vector3() };   // sway: how far the strip's dance has moved the eye   // c: the place on the strip the eye is at, in frames; wide: how far it has drawn back for the ending
  const dustU = { value: 0 };                                // Stardust: how far its switch has eased in (the film's and the frames' own lines give way to the dots by this)
  const fog = new THREE.Vector2(N.FOG[0], N.FOG[1]), warm = new THREE.Vector3(N.LIGHT[0], N.LIGHT[1], N.LIGHT[2]), lineCol = new THREE.Vector3(N.LINE[0], N.LINE[1], N.LINE[2]);
  const gV = new THREE.Vector3();
  // the camera's shots; the eye and what it looks at as they would be at rest (eye0, aim0); and which way the clouds take it to look (yaw, pitch; null: as it does)
  const shots = createShots(), eye0 = new THREE.Vector3(), aim0 = new THREE.Vector3(), restCam = new THREE.PerspectiveCamera(), sky = { yaw: null, pitch: 0 }, bV = new THREE.Vector3();
  function inView(rest){                                     // how far of the strip is on the screen, either side of the eye's place (in frames). rest: as it is with the eye at rest, whatever its shot (a ghost's way is laid by that)
    let by = camera, mid = cam.c;
    if(shots.state.off){
      if(rest){ by = restCam; by.projectionMatrix.copy(camera.projectionMatrix); by.projectionMatrixInverse.copy(camera.projectionMatrixInverse); by.position.copy(eye0); by.lookAt(aim0); by.updateMatrixWorld(true); }
      else { let best = 9; for(let U = cam.c - 3; U <= cam.c + 3; U += 0.5){ at(U, 0, gV).project(camera); if(gV.z < 1 && Math.abs(gV.x) < best){ best = Math.abs(gV.x); mid = U; } } }   // (a shot may look past the eye's place)
    }
    const edge = dir => { let k = 0; for(; k < 7; k += 0.5){ at(mid + dir*(k + 0.5), 0.5, gV).project(by); if(!(Math.abs(gV.x) < 1 && Math.abs(gV.y) < 1.2 && gV.z < 1)) break; } return mid + dir*k; };
    return [Math.max(-1, edge(-1)), Math.min(n + 1, edge(1))];
  }

  // the far stars: many, small and far
  {
    const r = rng(20261207), pos = new Float32Array(N.STARS*3), size = new Float32Array(N.STARS), phase = new Float32Array(N.STARS), col = new Float32Array(N.STARS*3);
    for(let i = 0; i < N.STARS; i++){
      const a = (r() - 0.5)*2.6, e = (r() - 0.35)*1.5, R = 150 + r()*120;
      pos.set([Math.sin(a)*Math.cos(e)*R, Math.sin(e)*R, -Math.cos(a)*Math.cos(e)*R], i*3);
      size[i] = 1.2 + r()*r()*2.6; phase[i] = r();
      const b = 0.34 + 0.66*r(), gold = r() < 0.18;
      col.set(gold ? [b, b*0.86, b*0.62] : [b*0.8, b*0.88, b], i*3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
    var starMat = new THREE.ShaderMaterial({ vertexShader: STAR_VS, fragmentShader: STAR_FS, uniforms: { uTime: { value: 0 }, uTwinkle: { value: 0.3 }, uDpr: { value: 1 } },
      blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
    const stars = new THREE.Points(geo, starMat); stars.frustumCulled = false; stars.renderOrder = 0;
    scene.add(stars);
  }
  // the light: a soft warm glow behind the film, and a wider, fainter one.
  // (The order things are drawn in: the stars, the glow, the film over it, the
  // frames last. The film and the frames keep their depth, so a near part of
  // the strip hides a far one; the glow is simply under them all.)
  // Its picture is worked out number by number and kept solid (the light's colour times its strength, on black),
  // not drawn as a see-through gradient: Safari keeps a see-through canvas as colour-times-strength in whole
  // numbers, and where the light is faint, getting the colour back from that goes wrong by a lot. On an iPhone
  // that showed as dark green specks all through the glow. Added to the scene, a solid picture gives the same light.
  function glowTex(stops){
    const SZ = 256, c = doc.createElement('canvas'); c.width = c.height = SZ;
    const g = c.getContext('2d'), img = g.createImageData(SZ, SZ), d = img.data;
    const G = N.LIGHT[1]/N.LIGHT[0], B = N.LIGHT[2]/N.LIGHT[0], mid = (SZ - 1)/2;
    for(let y = 0; y < SZ; y++) for(let x = 0; x < SZ; x++){
      const r = Math.min(1, Math.hypot(x - mid, y - mid)/(SZ/2));
      let k = 0; while(k < stops.length - 2 && r > stops[k + 1][0]) k++;
      const a0 = stops[k], a1 = stops[k + 1], a = a0[1] + (a1[1] - a0[1])*Math.max(0, Math.min(1, (r - a0[0])/(a1[0] - a0[0])));
      const o = (y*SZ + x)*4;
      d[o] = Math.round(255*a); d[o + 1] = Math.round(255*G*a); d[o + 2] = Math.round(255*B*a); d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return new THREE.CanvasTexture(c);
  }
  const glowMap = glowTex([[0, 1], [0.16, 0.62], [0.36, 0.26], [0.62, 0.08], [1, 0]]);
  const mkGlow = order => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true })); s.renderOrder = order; scene.add(s); return s; };
  const glow = mkGlow(1);                                           // (the wide halo that sat round it, a blurred smear over the film, is gone)
  const bloomS = mkGlow(4);                                           // a solo's bloom: over the film, faint and wide

  // The parts, each in a file of its own. The rig is what they are lent: the 3D scene and its eye, the strip, and what
  // one part reads of another (the clouds, the frames, the ending: put here as each is made, since the ghosts, made
  // first, look at them only once a frame is drawn). They are made in this order, and drawn by their renderOrder.
  const rig = { THREE: THREE, doc: doc, renderer: renderer, scene: scene, camera: camera, canvas: canvas, cam: cam, small: small, light: light, dealer: dealer, film0: film0,
                base: base, dance: dance, strip: strip, at: at, ribbon: ribbon, inView: inView, fog: fog, warm: warm, lineCol: lineCol, dustU: dustU, sky: sky, shots: shots.state, lost: () => lost };
  const trail = createTrail(rig), ghostSide = createGhostSide(rig), film = createFilm(rig);
  rig.frames = film.frames;
  const nebula = createNebula(rig);
  rig.neb = nebula.neb;
  const dust = createDust(rig), lyricStars = createLyricStars(rig);

  const fin = createFinale();
  const end = { on: false, turn: null, wave: 0, waveU: -9, swell: 0, glow: 0, fitFor: '', eye: new THREE.Vector3(), aim: new THREE.Vector3() };   // the ending: each frame's turn, and where the eye stands to see the whole film
  rig.end = end;
  const lp = new THREE.Vector3(), fp = new THREE.Vector3(), aim = new THREE.Vector3(), eye = new THREE.Vector3(), along = new THREE.Vector3(), out = new THREE.Vector3();
  function size(w, h, dpr){
    const budget = Math.min(w, h) < N.SMALL_SIDE ? N.PIXELS_SMALL : N.PIXELS;
    dpr = Math.max(0.5, Math.min(dpr || 1, N.MAX_DPR, Math.sqrt(budget/Math.max(1, w*h))));
    if(w === cam.w && h === cam.h && Math.abs(dpr - cam.dpr) < 0.01) return;
    cam.w = w; cam.h = h; cam.dpr = dpr;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    const aspect = w/h;
    camera.aspect = aspect;
    camera.fov = Math.max(N.FOV, Math.min(84, 2*Math.atan(Math.tan(N.FOV_ACROSS_MIN*Math.PI/360)/aspect)*180/Math.PI));
    camera.updateProjectionMatrix();
    starMat.uniforms.uDpr.value = dpr;
  }
  // The whole film in view: the eye in front of its middle and a little above,
  // as near as shows every frame within END_FIT of the screen (an upright
  // phone's narrow view stands farther back, and at END_DIST's most the
  // strip's two ends run off its sides).
  function wholeFilm(){
    const key = cam.w + 'x' + cam.h;
    if(end.fitFor === key) return;
    end.fitFor = key;
    const lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9), p = new THREE.Vector3(), pts = [];
    for(let i = 0; i <= n; i++) for(const a of [-0.5, 0.5]){ const q = atRest(i, a, new THREE.Vector3()); pts.push(q); lo.min(q); hi.max(q); }
    const mid = lo.clone().add(hi).multiplyScalar(0.5), dir = new THREE.Vector3(0, 0.2, 1).normalize(), probe = camera.clone();
    let D = N.END_DIST[0];
    for(; D <= N.END_DIST[1]; D += 2){
      end.eye.copy(mid).addScaledVector(dir, D);
      end.aim.copy(mid); end.aim.y += N.END_AIM_UP*D;
      probe.position.copy(end.eye); probe.lookAt(end.aim); probe.updateMatrixWorld(true);
      let fits = true;
      for(const q of pts){ p.copy(q).project(probe); if(Math.abs(p.x) > N.END_FIT || Math.abs(p.y) > N.END_FIT){ fits = false; break; } }
      if(fits) break;
    }
    end.dist = Math.min(D, N.END_DIST[1]);
  }
  // A frame of it, laid into the page's own picture. o: { w, h, dpr, bpm, bass, solo, energy, warm, ending, playing, reduce, quality, silk, ghost, song, dust, voice, surge, pace, stars }
  function frame(ctx, now, o){
    if(lost) throw new Error('Now Light: the 3D picture was lost');
    const dt = cam.last ? Math.max(0, Math.min(0.1, (now - cam.last)/1000)) : 0.016;
    const away = cam.last > 0 && now - cam.last > 1000;    // the scene has been away (another style, a hidden tab): it comes back wherever the song is now
    const gapMs = cam.last ? now - cam.last : 0;           // the real time since the last frame (Stardust's pace guard)
    cam.last = now; cam.t += dt; cam.turn++;
    if(away){ o = Object.assign({}, o, { fresh: true }); cam.c = -1; end.on = false; }
    const reduce = !!o.reduce, L = light.step(dt, o), on = lightOnStrip(L.pos, n);
    on.here *= 1 - L.out;                                  // (gone out for a leap: you skipped, or a new song)
    if(L.out >= 0.999) end.on = false;                     // (a skip inside the ending: its order is reckoned again from where the light comes up)
    if(L.deals !== dealt){ dealt = L.deals; film.deal(); }      // a new song (or, with no song, the strip's end): a new film, dealt in the dark
    size(Math.max(2, Math.round(o.w)), Math.max(2, Math.round(o.h)), o.dpr);

    // the ending: how far into it the song is, and each frame's turn to come up (settled as it begins)
    const e = clamp01(o.ending || 0);
    if(e > 0.001){ if(!end.on){ end.on = true; end.turn = endingOrder(on.U, n); } }
    else end.on = false;
    // ...and the last note: a wave of light from the film's first frame to the light, then the light swells (with Reduce Motion: the swell alone)
    { const F = fin.step(dt, e, on.U, L.glow);
      end.waveU = F.U; end.wave = reduce ? 0 : F.wave; end.glow = F.glow;
      end.swell += (F.swell - end.swell)*(1 - Math.exp(-dt/(N.FINALE.SWELL_S/2.5)));
      if(end.swell < 0.001 && !F.swell) end.swell = 0; }
    // the strip's dance: its shape for this moment
    dance.step(dt, { playing: !!o.playing, reduce: reduce, energy: o.energy, solo: o.solo, bass: L.even, beats: L.beats, pace: L.speed, lightU: on.U, here: on.here, ending: e, warm: o.warm });
    rig.lit = on.here > 0.05 ? on.U : null;                 // (where the light's card is: a ghost in front of the tape keeps off it)
    ghostSide.step(dt, o, e, reduce);                      // the ghost side: whether one comes now, and where the one that is there has got to

    film.step(dt, o, L, on, e, reduce);                    // the song's words on the film, and the frames: their look, and which are painted again

    // the light
    const reach = N.REACH + N.BLOOM_REACH*L.bloom;
    film.mat.uniforms.uLightU.value = on.U; film.mat.uniforms.uHere.value = on.here; film.mat.uniforms.uGlow.value = end.glow; film.mat.uniforms.uReach.value = 0.55 + 0.6*reach;
    film.mat.uniforms.uAll.value = N.END_FILM*sstep(0.2, 1, e);
    film.mat.uniforms.uWave.value.set(end.waveU, N.FINALE.FILM*end.wave);
    const lift = sstep(0, 0.5, e);                         // the ending: the dark lifts, so the far frames can be seen coming up
    fog.set(N.FOG[0] + (N.END_FOG[0] - N.FOG[0])*lift, N.FOG[1] + (N.END_FOG[1] - N.FOG[1])*lift);
    // the eye: it keeps a place of its own on the strip, and that place goes after the light's
    const first = cam.c < 0;
    if(first || on.here < 0.04) cam.c = on.U;              // (while the light is out, in the dark: it is at the strip's beginning, and does not travel back along the strip)
    else {
      const step = (on.U - cam.c)*(1 - Math.exp(-dt/N.FOLLOW_TAU)), most = N.FOLLOW_MAX*dt;
      cam.c += Math.max(-most, Math.min(most, step));
    }
    atRest(cam.c - 1.5, 0, along); atRest(cam.c + 1.5, 0, fp);   // which way the strip runs there at rest (over three frames, so its banking does not turn the eye; nor does its dance)
    along.subVectors(fp, along).setY(0).normalize(); out.set(-along.z, 0, along.x);
    atRest(cam.c, 0, fp);
    at(cam.c, 0, lp).sub(fp);                              // the dance has moved the strip this far from there: the eye goes with it, in part and slowly
    if(first) cam.sway.copy(lp); else cam.sway.lerp(lp, 1 - Math.exp(-dt/N.DANCE.EYE_S));
    fp.addScaledVector(cam.sway, N.DANCE.EYE);
    const tall = clamp01(cam.h/Math.max(1, cam.w) - 1);   // 0 on a screen as wide as tall or wider, 1 at twice as tall
    const dist = N.EYE_DIST + (N.EYE_DIST_TALL - N.EYE_DIST)*tall, driftA = reduce ? 0 : N.DRIFT[0]*Math.sin(cam.t*Math.PI*2/N.DRIFT_S[0]), driftY = reduce ? 0 : N.DRIFT[1]*Math.sin(cam.t*Math.PI*2/N.DRIFT_S[1]);
    eye.copy(fp).addScaledVector(out, dist); eye.y += N.EYE_UP;
    if(!reduce){ eye.addScaledVector(along, driftA); eye.y += driftY; }
    aim.copy(fp); aim.y += N.AIM_UP;
    // ...or, as the song goes, in one of its shots (createShots): near the card, off to the side, low along the film
    const gh = ghostSide.ghosts, S = shots.step(dt, { playing: !!o.playing, reduce: reduce, warm: o.warm, loud: dance.state.loud, solo: dance.state.shape === 'spiral', ghost: gh.active ? gh.kind : '',
                                                     ending: e, here: on.here, lightU: on.U, c: cam.c, tall: tall, snap: first });
    if(S.off){
      eye0.copy(eye); aim0.copy(aim);
      at(S.k, 0, bV); fp.lerp(bV, S.card);
      eye.copy(fp).addScaledVector(out, dist*S.near).addScaledVector(along, S.side + driftA*S.near); eye.y += S.up + driftY*S.near;
      aim.copy(fp).addScaledVector(along, S.ahead); aim.y += S.aim;
    }
    // ...and through the ending it draws back, slowly, until the whole film is in view (not with Reduce Motion)
    const wideTo = reduce ? 0 : sstep(N.END_WIDE[0], N.END_WIDE[1], e);
    if(first) cam.wide = wideTo; else cam.wide += (wideTo - cam.wide)*(1 - Math.exp(-dt/1.2));
    if(cam.wide < 0.0005 && wideTo === 0) cam.wide = 0;
    if(cam.wide > 0){ wholeFilm(); const w = cam.wide*cam.wide*(3 - 2*cam.wide); eye.lerp(end.eye, w); aim.lerp(end.aim, w); if(S.off){ eye0.lerp(end.eye, w); aim0.lerp(end.aim, w); } }
    if(S.off){                                             // the clouds go with the eye at rest, and with a shot's turn only in part (CAMERA.SKY)
      const way = (a, b) => { bV.subVectors(b, a).normalize(); return [Math.atan2(bV.x, -bV.z), Math.asin(Math.max(-1, Math.min(1, bV.y)))]; }, q0 = way(eye0, aim0), q1 = way(eye, aim);
      let dy = q1[0] - q0[0]; if(dy > Math.PI) dy -= 2*Math.PI; else if(dy < -Math.PI) dy += 2*Math.PI;
      sky.yaw = q0[0] + dy*N.CAMERA.SKY; sky.pitch = q0[1] + (q1[1] - q0[1])*N.CAMERA.SKY;
    } else sky.yaw = null;
    camera.position.copy(eye); camera.lookAt(aim);
    at(on.U, 0, lp);
    const back = tmpT.copy(lp).sub(eye).normalize();       // the glow sits a little behind the film, as seen from the eye
    const g = on.here;
    glow.position.copy(lp).addScaledVector(back, 0.5);
    const far = cam.wide;                                  // seen from far off (the ending), the light is drawn larger, so it is still a light
    const big = 1 + N.FINALE.SWELL*end.swell;              // the last note: it swells
    glow.scale.setScalar(filmH*(2.5 + 1.1*L.glow + 1.6*L.bloom)*(1 + 0.7*far)*big);
    glow.material.opacity = g*Math.min(1, 0.54 + 0.4*L.glow + 0.2*end.swell);
    bloomS.position.copy(lp);
    bloomS.scale.setScalar(filmH*(3 + 6*L.bloom));
    bloomS.material.opacity = g*overLight(L.bloom);
    starMat.uniforms.uTime.value = cam.t; starMat.uniforms.uTwinkle.value = reduce ? 0 : 0.3;
    ghostSide.paintedStep(o, e);
    trail.step(dt, o, L, on, e, reduce);
    { const g = ghostSide.ghosts, W = g.whale; rig.sea = g.active && g.kind === 'whale' && W.on ? clamp01(W.sea*g.shown) : 0; }   // (the orca's ocean: the lower sky makes way for it)
    nebula.step(dt, o, L, on, e, reduce);
    lyricStars.step(dt, o, L, on, e, reduce);
    dust.step(dt, gapMs, o, L, e, reduce);

    renderer.render(scene, camera);
    ctx.drawImage(canvas, 0, 0, o.w, o.h);
    if(on.here < 0.999 && N.END_DARK && cam.wide < 0.999){ // the strip's end: a slow dip to dark, and back (not while the whole film is in view: the eye is not going anywhere)
      ctx.fillStyle = 'rgba(2,3,10,' + (N.END_DARK*(1 - on.here)*(1 - cam.wide)).toFixed(3) + ')';
      ctx.fillRect(0, 0, o.w, o.h);
    }
    return L;
  }
  function dispose(){
    scene.traverse(ob => {
      if(ob.geometry) ob.geometry.dispose();
      if(ob.material){ for(const k in (ob.material.uniforms || {})){ const v = ob.material.uniforms[k].value; if(v && v.isTexture) v.dispose(); } if(ob.material.map) ob.material.map.dispose(); ob.material.dispose(); }
    });
    if(nebula.neb.rt) nebula.neb.rt.dispose();
    if(nebula.neb.pass){ nebula.neb.pass.scene.traverse(ob => { if(ob.geometry) ob.geometry.dispose(); if(ob.material) ob.material.dispose(); }); }
    renderer.dispose();
    try{ renderer.forceContextLoss(); }catch(e){}
    canvas.width = canvas.height = 0;
    for(const r of made){ const c = r.deref(); if(c) c.width = c.height = 0; }   // the cards, frames, ghosts and the rest: given back now, not whenever Safari collects
    made.length = 0;
    lost = true;
  }
  film.pictures();
  return { frame: frame, kick: function(ratio){ light.kick(ratio); ghostSide.ghosts.beat(); ghostSide.crows.beat(); }, setPhotos: film.setPhotos, dispose: dispose, ok: () => !lost, light: light.state, canvas: canvas,
           wordsY: () => shots.state.off && !end.on ? N.CAMERA.WORDS[0] + (N.CAMERA.WORDS[1] - N.CAMERA.WORDS[0])*clamp01(cam.h/Math.max(1, cam.w) - 1) : 0,   // the page's words keep above this line while the eye is in a shot (0: they need not)
           dotsAt: () => dust.dust.dial.at(), dotsBack: i => dust.dust.dial.back(i),   // Stardust's dial: the step it is on, and given back to one (createDial)
           debug: { frames: film.frames, deal: film.deal, dealer: dealer, camera: camera, cam: cam, shots: shots.state, end: end, at: at, atRest: atRest, dance: dance, pitch: pitch, filmH: filmH, silk: film.silk, renderer: renderer,
                    crows: ghostSide.crows, ghosts: ghostSide.ghosts, ghostClock: ghostSide.clock, ghost: ghostSide.ghost, boatClock: ghostSide.boatClock, ghostStart: ghostSide.start, inView: inView,
                    dust: dust.dust, neb: nebula.neb, sky: nebula.sky, lower: nebula.lower, trail: trail.trail, stars: lyricStars.stars } };
}

const api = Object.assign(parts, { create: create });
if(node) module.exports = api; else root.NowLight = api;
})(typeof window !== 'undefined' ? window : this, typeof module === 'object' && !!module.exports);
