// Synapse 🧠 — a Visual Style of Sound Studio.
// A curtain of hanging light-strands that is also a network.
//
// The shape is a string of lights: cords sagging under their own weight, nodes
// strung along them, drifting. What it DOES is the other half. Every node is
// wired to its nearest neighbours — down its own cord and across to the ones
// beside it — and a node that fires sends a pulse along every wire it owns.
// The pulse travels, arrives, charges the node at the far end, and if that
// node has enough charge it fires too. So a kick drum doesn't light a bulb.
// It starts a thought, and you watch it travel.
//
// The mesh is deliberately invisible at rest. A wire is only drawn while
// something is moving along it, so the network's shape is inferred from the
// flashes rather than handed over — you learn the room by watching it think.
//
// Three notes on discipline, because the sketch this came from broke all the
// rules the rest of this file lives by:
//   1. It re-derived its links EVERY FRAME — every node against every other,
//      ~2000 distance checks a frame. Nodes drift by at most ~20px against a
//      150px link radius, so the topology it recomputed sixty times a second
//      was the same topology every time. Built once here, at layout, and kept
//      as an adjacency list.
//   2. It built a createLinearGradient per link and a createRadialGradient per
//      node per frame. Both gone: links are flat strokes, nodes are the same
//      baked sprites the glow field already uses.
//   3. No shadowBlur. Glow is 'lighter' compositing, as everywhere else.
// Colour isn't hardcoded either — it reads the song's colour story, so the
// mesh travels green-teal → violet with every other scene.
//
// This file is the whole scene: it reads nothing of the page's. The page
// makes one (Synapse.create(document, tools)) the first time the style is
// chosen (or the Journey is about to go to it), and each frame hands it the
// canvas and the frame as every scene is given it (`f`: see sceneFrame in
// sound_studio.html). Of f it reads
//   w, h       the screen
//   reduce     Reduce Motion: a smaller, quieter network
//   voice, treble   what excites the mesh, and the shimmer on its nodes
//   chorus, energy  how big the song is, and how much is going on in it
//   beatMs     the song's beat: a slow song thinks slowly
//   surge      a big section landing, on the frame it lands (0 to 1)
//   playing    a song is playing, or the microphone is on
//   moodHue    where the song's colour story stands, in degrees
// Of the page's tools (lent as it is made) it uses hslToRgb, clamp01,
// spriteCanvas with GLOW_PX (its sprites are painted over, never replaced:
// see spriteCanvas in the page) and beat (how near a beat this instant is).
// What it gives back:
//   frame(ctx, now, f)   steps the mesh once and paints it, with its floor
//   kick(hit, beatMs)    a kick starts a thought (not two inside half a beat)
//   pointer(x, y)        a finger or the cursor over the mesh charges what is
//                        under it; pointer(null): it has left
//   poke(strength, x, y) a press fires the node nearest
//   fresh()              a newly wired mesh on its next frame
//   needsBuild(w), build(f)   for a quiet moment ahead of a dissolve: is there
//                        a mesh for a screen this wide, and lay one out
//                        (f: w, h and reduce are all it reads)
//   state()              what it holds, for a check
(function(root){
'use strict';

const SYN_LINKS_PER     = 3;    // ...and how many each node keeps. A full mesh is a hairball; three is a network.
const SYN_TINTS         = 8;
// How far the node tints fan out either side of the mood centre. Wider than
// the room's MOOD_SPREAD on purpose: a network should look electric — cyan
// beside blue beside violet beside magenta — not eight shades of one blue.
// Still inside the cool half of the wheel at every mood the story visits.
const SYN_SPREAD        = 42;
const SYN_MAX_SIGNALS   = 300;
// A node that just fired is deaf for this long. It is NOT what bounds a
// cascade (see the strength note in synapseFire) — it shapes one, by stopping
// a wave washing straight back through the nodes it just came from. It has to
// outlast a there-and-back trip or two nodes will simply volley forever.
const SYN_REFRACT_MS    = 700;
// A pulse weakens with every wire it crosses. This number decides how far a
// thought gets to travel, and it is the entire feel of the scene: at 0.74 a
// pulse fell under threshold after two hops, so a kick lit three nodes and
// died — a twinkling curtain, not a network. At 0.86 a quiet passage carries
// two or three hops and a chorus carries six, which crosses the whole mesh.
// The cascade is still bounded, and not by this number: a node that has just
// fired is deaf for SYN_REFRACT_MS, so a wave can't come back through where
// it has already been.
const SYN_HOP_DECAY     = 0.80;
const SYN_FIRE_FLOOR    = 0.30; // below this a pulse still arrives and glows, but doesn't fan out
// How long a pulse takes to cross one wire, before the song stretches it. A
// thought that crosses in a third of a second reads as a data packet; at this
// pace you can follow one with your eye, which is the difference between a
// network transmitting and a room thinking. The tempo multiplier below takes a
// 64 BPM ballad to roughly a second a wire.
const SYN_HOP_MS        = 460;
// How much charge a node needs before it goes off, in one place so the scene
// and anything testing it can't drift apart. A singing voice lowers it — that
// IS this scene listening: the same kick that lights three nodes in a verse
// sends a wave clean across the mesh in a chorus.
// Tuned so a kick lights a NEIGHBOURHOOD, not the room. At 0.70-0.30·excite a
// single cascade reached 85% of the mesh while someone was merely singing, so
// consecutive kicks just re-lit everything and the scene had no dynamic range
// left to spend on a chorus.
function synapseThreshold(excite){ return 0.74 - excite*0.24; }
// How many brightness steps the lit wires are batched into — see the wire
// pass in paintSynapse. Six is enough that a fading wire doesn't visibly step.
const SYN_WIRE_LEVELS = 6;

function create(doc, tools){
  let synapseNodes = [], synapseLinks = [], synapseSignals = [], synapseW = 0;
  const synSignalFree = [];
  let synapseSprites = [], synapseSpriteKey = null;
  let synPointer = null;        // where a finger/cursor is over the mesh, or null
  let synCalm = 0.6;            // how slow the song is, 0..1 — set every frame from the pulse
  let synVSteady = 0;           // the settled voice, shared from updateSynapse to paintSynapse
  let synBeatPop = 0;           // 1 on the beat, falling away between — the lit tree pulses on this
  let synLastIgnite = -1e9;     // rate limit shared by every way the mesh gets poked
  let synLastBass = -1e9;
  let reduce = false;           // Reduce Motion, as the last frame (or the build) was told it
  // How many wires deep a single thought is allowed to travel. This is the hard
  // bound on a cascade, and it exists because strength decay alone was not one:
  // with a wave lasting 5-10s against a ~1.2s refractory, nodes came back to
  // life and fired again behind it, so one kick produced 426 firings and the
  // mesh simply boiled. Depth is checked, not inferred, so the bound holds
  // whatever the frame rate, the topology or the tuning does. Set per frame from
  // how excited the mesh is: a quiet passage keeps a thought local, a chorus
  // lets it run.
  let synMaxGen = 3;
  let synLinkDist = 160;          // how far a wire reaches — set from the layout, see buildSynapseScene


  function buildSynapseScene(f){
    // A canvas with no area lays out to nothing: spacing would be 0, every node
    // would stack on the same pixel, and synapseW would latch to 0 — which is
    // also the "please rebuild" sentinel, so the mesh would never recover once
    // the canvas came back. Happens for real whenever the page is laid out while
    // hidden or collapsed. Leave the old mesh alone and rebuild when there's
    // somewhere to put it.
    if(f.w < 2 || f.h < 2) return;
    synapseW = f.w;
    const w = f.w, h = f.h;
    reduce = !!f.reduce;
    // Reduced motion gets a smaller, quieter network — same scene, fewer things
    // moving and fewer of them firing.
    const strandCount = f.reduce ? Math.max(5, Math.min(9,  Math.round(w/220)))
                                     : Math.max(7, Math.min(15, Math.round(w/130)));
    const perStrand = f.reduce ? 8 : 11;
    // Edge to edge. The mesh IS the room, so it shouldn't hang in the middle of
    // the frame with a margin all the way round it.
    const spacing = w/strandCount;
    // A wire has to be able to reach the next cord along, or the "network" is a
    // row of separate strings that never talk. Derived from the spacing actually
    // used rather than fixed at 150, so a wide screen — more cords, further
    // apart — still wires up instead of quietly falling into pieces.
    synLinkDist = Math.max(160, Math.min(300, spacing*1.55));
    synapseNodes = [];
    for(let st=0; st<strandCount; st++){
      const baseX = spacing*(st + 0.5) + (Math.random()*22 - 11);
      const sag   = h*(0.04 + Math.random()*0.07);
      // Depth, the same near/far idea the cords and the fireworks use: a strand
      // set back drifts less, sits smaller, and burns dimmer.
      const depth = Math.random();
      const driftAmp = (9 + Math.random()*15)*(1 - depth*0.55);
      for(let b=0; b<perStrand; b++){
        const t = b/(perStrand - 1);
        synapseNodes.push({
          strand: st,
          // The sag: a cord hangs in a curve, heaviest in the middle. sin(t·π)
          // is close enough to a catenary at this size and costs nothing.
          x0: baseX + (Math.random()*16 - 8),
          y0: h*0.02 + t*(h*0.92) + Math.sin(t*Math.PI)*sag,
          x: 0, y: 0,
          driftPhase: Math.random()*Math.PI*2,
          driftSpeed: 0.00018 + Math.random()*0.00030,
          driftAmp, depth,
          scale: 0.5 + (1 - depth)*0.8,
          tint: Math.floor(Math.random()*SYN_TINTS),
          charge: 0,        // builds toward the threshold, then the node fires
          flash: 0,         // decays — the visible "it just went off"
          refractUntil: 0,
          // Once a thought has been through a node, the node STAYS ON. This is
          // what turns the mesh from something that flashes into something that
          // fills: the room lights itself over the course of a song, and by the
          // last chorus the whole tree is burning. It only fades on a scale of
          // minutes, so within a track it effectively holds — and a new track
          // rebuilds the scene, so every song lights its own tree from dark.
          lit: 0,
          // ...and each one drifts through the palette on its own slow clock, so
          // a filled tree is many colours at once rather than one flat sheet.
          // A full circuit of the mood family takes 50-90 seconds.
          hueCycle: SYN_TINTS/(50000 + Math.random()*40000),
          huePhase: Math.random()*SYN_TINTS,
          lastPulse: 0,     // strength of the strongest pulse that charged it
          viaLink: -1,      // ...which wire that came in on
          gen: 0,           // ...and how many wires from the origin it had travelled
          twPhase: Math.random()*Math.PI*2,
          twSpeed: 0.0006 + Math.random()*0.0016,
          links: [],
        });
      }
    }
    // --- Topology, computed ONCE (see note 1 above) ---
    synapseLinks = [];
    const n = synapseNodes.length, seen = new Set();
    for(let i=0;i<n;i++){
      const a = synapseNodes[i], near = [];
      for(let j=0;j<n;j++){
        if(i === j) continue;
        const b = synapseNodes[j];
        // Along its own cord a node only wires to the node directly above and
        // below it — otherwise a sagging strand short-circuits across its own
        // curve and the cord stops reading as a cord.
        if(a.strand === b.strand && Math.abs(i - j) > 1) continue;
        const dx = a.x0 - b.x0, dy = a.y0 - b.y0;
        const d = Math.sqrt(dx*dx + dy*dy);
        if(d < synLinkDist) near.push({j, d});
      }
      near.sort((p,q)=>p.d - q.d);
      for(let k=0; k<Math.min(SYN_LINKS_PER, near.length); k++){
        const j = near[k].j;
        const key = i < j ? i+'_'+j : j+'_'+i;
        if(seen.has(key)) continue;
        seen.add(key);
        const li = synapseLinks.length;
        synapseLinks.push({a:i, b:j, glow:0});
        synapseNodes[i].links.push(li);
        synapseNodes[j].links.push(li);
      }
    }
    synapseSignals.length = 0;
    synapseSpriteKey = null;
  }

  // The Synapse's own light, baked once per tint. Two things differ from the
  // glow field's sprite, and together they are the look of the room: the heart
  // is a pale tint of the colour rather than white, so a big node reads as hot
  // violet or hot cyan instead of a white dot with a coloured rim, and the halo
  // is fuller, so the glow carries out into the dark around it. Full chroma.
  function makeSynapseSprite(r, g, b, into){
    const c = tools.spriteCanvas(into);
    const gx = c.getContext('2d');
    const half = tools.GLOW_PX/2;
    const hr = Math.round(r + (255 - r)*0.42), hg = Math.round(g + (255 - g)*0.42), hb = Math.round(b + (255 - b)*0.42);
    const rg = gx.createRadialGradient(half,half,0,half,half,half);
    rg.addColorStop(0,    'rgba('+hr+','+hg+','+hb+',1)');
    rg.addColorStop(0.11, 'rgba('+r+','+g+','+b+',0.96)');
    rg.addColorStop(0.34, 'rgba('+r+','+g+','+b+',0.44)');
    rg.addColorStop(0.64, 'rgba('+r+','+g+','+b+',0.13)');
    rg.addColorStop(1,    'rgba('+r+','+g+','+b+',0)');
    gx.fillStyle = rg;
    gx.fillRect(0,0,tools.GLOW_PX,tools.GLOW_PX);
    return c;
  }
  // Per-tint "white-hot" core colour — the hue at high lightness, so a node that
  // fires flares in its own colour rather than going white.
  let synapseHot = [];
  // Wire and cord colours, rebaked with the sprites so the hot loop below never
  // has to call hslToRgb per wire per frame.
  let synWire = null;
  // Same baking the glow field does, on its own key so the two scenes can't
  // fight over one sprite set. Re-baked only once the colour story has actually
  // moved — a handful of times per song, never per frame.
  function ensureSynapseSprites(centre){
    if(typeof synapseSpriteKey === 'number' &&
       Math.abs(((centre - synapseSpriteKey + 540) % 360) - 180) <= 5) return;
    const had = synapseSprites || [];   // painted over, not replaced (see spriteCanvas)
    synapseSprites = [];
    synapseHot = [];
    for(let i=0;i<SYN_TINTS;i++){
      const hue = centre + (i/(SYN_TINTS-1) - 0.5)*2*SYN_SPREAD;
      synapseSprites.push(makeSynapseSprite(...tools.hslToRgb(hue, 1, 0.55), had[i]));
      synapseHot.push('rgb(' + tools.hslToRgb(hue, 1, 0.70).join(',') + ')');
    }
    synWire = {
      halo: tools.hslToRgb(centre + 12, 1, 0.52).join(','),   // the soft wide stroke
      core: tools.hslToRgb(centre + 12, 1, 0.82).join(','),   // the thin hot line down its middle
      cord: tools.hslToRgb(centre,      1, 0.50).join(','),   // the string the lights hang on
    };
    synapseSpriteKey = centre;
  }

  // A node goes off: it lights, it goes deaf for a moment, and it pushes a pulse
  // down every wire it has. The refractory period is the whole safety mechanism
  // — without it a two-node loop would fire each other forever inside one frame.
  // A node goes off: it lights, it goes deaf for a moment, and it pushes a pulse
  // down every wire it owns except the one that woke it.
  //
  // `strength` is the whole termination argument, and getting it wrong is how
  // this scene first behaved. A node used to fire at a FIXED strength no matter
  // how faint the pulse that triggered it — which re-amplified the wave at every
  // hop, so SYN_HOP_DECAY never actually compounded and a single kick rang round
  // the mesh forever (measured: 2600 hops and still going). A node now fires
  // with the strength that excited it, so a cascade decays geometrically and
  // SYN_FIRE_FLOOR is a hard bound: at 0.86 per hop nothing survives more than
  // about eight generations, whatever the topology or the frame rate does.
  function synapseFire(idx, strength, now, viaLink, gen){
    const nd = synapseNodes[idx];
    if(!nd || now < nd.refractUntil) return;
    nd.refractUntil = now + SYN_REFRACT_MS*(1 + synCalm*0.8)*(reduce ? 1.6 : 1);
    nd.charge = 0;
    nd.lastPulse = 0;
    nd.flash = Math.min(1.4, nd.flash + strength);
    // The bulb that just went off doesn't go out again.
    //
    // Asymptotic, not additive: each visit closes some of the gap to full rather
    // than adding a fixed step. Two consequences, both wanted. A node lights
    // GRADUALLY — about ten visits to get properly bright, which is a minute or
    // so of song, so the room fills over the first verse instead of snapping on
    // in the first thirty seconds. And it never quite arrives, so a node the
    // song keeps using burns near white while one on a quiet edge of the mesh
    // settles half-lit. The tree ends up showing you where the thinking happened.
    nd.lit += (1 - nd.lit)*0.16*strength;
    const g = gen || 0;
    // The node still lights when a spent pulse reaches it — the thought arrives,
    // it just doesn't travel any further from here.
    if(strength < SYN_FIRE_FLOOR || g >= synMaxGen) return;
    for(const li of nd.links){
      if(li === viaLink) continue;   // never straight back the way it came
      if(synapseSignals.length >= SYN_MAX_SIGNALS) break;
      const link = synapseLinks[li];
      const sig = synSignalFree.pop() || {};
      sig.link = li;
      sig.to = link.a === idx ? link.b : link.a;   // travelling away from this node
      sig.from = idx;
      sig.t = 0;
      sig.strength = strength*SYN_HOP_DECAY;
      sig.gen = g + 1;
      sig.tint = nd.tint;
      synapseSignals.push(sig);
    }
  }

  // Something outside the mesh pokes it: a kick drum, a chorus landing, a finger.
  // Picks the nodes nearest a point, or scatters if no point is given.
  // `at` is the frame's clock. This used to read performance.now() itself, so
  // it and updateSynapse could be running on two different clocks — harmless in
  // the app, where they agree to within a frame, but it is the same wall-time-
  // versus-scene-time mixing that causes real timing bugs elsewhere in this
  // file, and it makes the cascade impossible to simulate: refractory windows
  // get stamped from one clock and tested against the other, so nodes silently
  // stop being ignitable. Callers pass their own time now.
  function synapseIgnite(strength, x, y, count, at){
    if(!synapseNodes.length) return;
    const now = at === undefined ? performance.now() : at;
    synLastIgnite = now;
    const k = count || 1;
    if(x === undefined){
      for(let i=0;i<k;i++) synapseFire(Math.floor(Math.random()*synapseNodes.length), strength, now);
      return;
    }
    // Nearest-first, so a tap lights the thing you tapped.
    let bi = -1, bd = Infinity;
    for(let i=0;i<synapseNodes.length;i++){
      const nd = synapseNodes[i];
      const dx = nd.x - x, dy = nd.y - y, d = dx*dx + dy*dy;
      if(d < bd){ bd = d; bi = i; }
    }
    if(bi >= 0) synapseFire(bi, strength, now);
  }

  // The mesh is split in two halves on purpose. updateSynapse advances it —
  // clocks, charge, firing, signals — and paintSynapse draws it at whatever
  // weight the caller wants. That's what lets the Curtains scene hang the same
  // living network behind its cords at a fraction of the brightness without
  // running a second simulation or duplicating a line of it.
  //
  // Guarded so it advances exactly once per frame however many scenes paint it.
  function updateSynapse(now, f){
    const voiceLvl = f.voice;
    if(updateSynapse._at === now) return;    // already stepped this frame
    updateSynapse._at = now;
    // Clamped at both ends for the same reason the curtains are: a stall must
    // hand the scene one plausible step, and a clock that goes backwards must
    // not age anything into negative numbers.
    const dt = Math.max(0, Math.min(64, now - (updateSynapse._last || now)));
    updateSynapse._last = now;
    reduce = !!f.reduce;
    const slow = reduce ? 0.55 : 1;
    ensureSynapseSprites(f.moodHue);

    // How excitable the mesh is. The voice is what makes it think: thresholds
    // drop, pulses carry further, and it fires on its own more often. Settled
    // over ~1s so a syllable doesn't snap the whole network's temperament.
    updateSynapse._v = updateSynapse._v || 0;
    updateSynapse._v += (voiceLvl - updateSynapse._v)*0.04;
    const vSteady = updateSynapse._v;
    synVSteady = vSteady;   // paintSynapse reads this
    const excite = tools.clamp01(vSteady*1.7 + f.chorus*0.3 + f.energy*0.35);
    const fireAt = synapseThreshold(excite);
    // How slow this song is — the same read the curtains take. 0 at 110 BPM and
    // above, 1 at 70 and below, so a romantic ballad sits at 1 and the whole
    // scene takes that as an instruction. Nothing here used to know the tempo at
    // all: a 64 BPM ballad fired exactly as often as a 140 BPM track, which is
    // why a slow song looked frantic.
    const calmTarget = f.beatMs ? tools.clamp01((f.beatMs - 545)/315) : 0.6;
    if(updateSynapse._calm === undefined) updateSynapse._calm = calmTarget;
    updateSynapse._calm += (calmTarget - updateSynapse._calm)*0.01;   // eased, like the curtains' — a re-lock never jerks the scene
    const calm = updateSynapse._calm;
    synCalm = calm;   // synapseFire reads this for the refractory period
    synMaxGen = Math.round(3 + excite*2);   // 3 wires deep when quiet, 5 in a chorus
    // The whole lit tree breathes on the song's pulse — the same beat window the
    // drips let go on, reused. This is what stops a filled mesh going static:
    // once every node is on, brightness is the only thing left to carry the
    // music, so it carries all of it.
    synBeatPop = tools.beat(now);

    // --- positions + charge ---
    for(let i=0;i<synapseNodes.length;i++){
      const nd = synapseNodes[i];
      nd.driftPhase += nd.driftSpeed*dt*slow;
      nd.x = nd.x0 + Math.sin(nd.driftPhase)*nd.driftAmp;
      nd.y = nd.y0 + Math.cos(nd.driftPhase*0.7)*nd.driftAmp*0.35;
      nd.charge *= Math.pow(0.9986, dt);     // charge leaks away if nothing tops it up
      nd.flash  *= Math.pow(0.9962, dt);   // ~180ms half-life: lingers just long enough to be seen
      // ~7.5 minute half-life. The first attempt used 87s, which sounds long and
      // is nowhere near: a node is only revisited every few seconds, so the leak
      // beat the top-up and the tree LIT UP over the first half minute and then
      // faded out across the rest of the song — exactly backwards. At this rate
      // it holds for the length of a track and only releases over a long sitting.
      nd.lit    *= Math.pow(0.9999985, dt);
      // Fire on the pulse that charged it. A node charged by something other than
      // a pulse — a finger on the glass — has no incoming strength to inherit, so
      // it starts a genuinely new thought at full strength.
      if(nd.charge >= fireAt){
        const st = nd.lastPulse > 0 ? nd.lastPulse : (0.85 + excite*0.3);
        synapseFire(i, st, now, nd.lastPulse > 0 ? nd.viaLink : -1,
                    nd.lastPulse > 0 ? nd.gen : 0);
      }
    }

    // A mesh with no music in it should still be doing something — that's the
    // whole idea of the thing. Rare, and rarer still when nothing is playing.
    // The mesh thinks unprompted only when nothing else is driving it. With a
    // song playing the music IS the input, and a scene that ALSO fires at random
    // reads as noise rather than as listening — which is exactly what went
    // wrong: at roughly one and a half spontaneous cascades a second, every kick
    // landed on a mesh that was already lit, so nothing the song did could be
    // seen. Quiet baseline is what makes it look responsive; the events left on
    // screen are then all the song's.
    const playing = f.playing;
    // Two very different rates. With a song on, this is a trickle — roughly one
    // unprompted thought a minute — because the kick is already providing an
    // event a second and the scene's job is to answer it, not talk over it.
    // Idle, it's the only thing happening, so it runs about one every five
    // seconds: enough that the mesh is visibly alive while you're choosing a
    // style, still quiet enough to read as thinking rather than flashing.
    const spontRate = (playing ? 0.00004 : 0.00030)*(1 - calm*0.5)*(reduce ? 0.3 : 1);
    if(now - synLastIgnite > 900*(1 + calm*1.2) && Math.random() < spontRate*dt){
      synapseIgnite(0.7 + Math.random()*0.3, undefined, undefined, 1, now);
    }
    // A section landing doesn't nudge this scene, it wakes it: several nodes go
    // off at once and the cascades collide. Fired off the raw surge, on the one
    // frame it happens, exactly like the bulbs' movement change.
    // With cascades kept local, this is now the only thing that lights the whole
    // room — which is the point: a chorus should be the moment the scene opens
    // up, and it can't be if every kick already did.
    if(f.surge > 0.9 && now - (updateSynapse._surgeAt || 0) > 6000){
      updateSynapse._surgeAt = now;
      synapseIgnite(1.35, undefined, undefined, reduce ? 2 : 5, now);
    }

    // --- signals travel ---
    for(let i=synapseSignals.length-1;i>=0;i--){
      const sig = synapseSignals[i];
      // Hop time follows the song: ~300ms up-tempo, ~600ms on a ballad. A pulse
      // that crosses a wire in a third of a second on a 64 BPM song is moving to
      // nobody's tempo but its own.
      sig.t += dt/(SYN_HOP_MS*(1 + calm*0.95)*(1 + (1-excite)*0.35)/slow);
      synapseLinks[sig.link].glow = Math.max(synapseLinks[sig.link].glow, sig.strength);
      if(sig.t >= 1){
        const tgt = synapseNodes[sig.to];
        tgt.charge = Math.min(1.6, tgt.charge + sig.strength);
        // Remember what woke it, so when it fires it passes on a weakened pulse
        // rather than a fresh full-strength one.
        if(sig.strength > tgt.lastPulse){
          tgt.lastPulse = sig.strength; tgt.viaLink = sig.link; tgt.gen = sig.gen;
        }
        tgt.flash = Math.min(1.3, tgt.flash + sig.strength*0.5);
        synapseSignals.splice(i,1);
        synSignalFree.push(sig);
      }
    }
    for(const link of synapseLinks) link.glow *= Math.pow(0.994, dt);

    // --- a finger on the mesh charges what's under it ---
    if(synPointer){
      for(const nd of synapseNodes){
        const dx = nd.x - synPointer.x, dy = nd.y - synPointer.y;
        const d2 = dx*dx + dy*dy;
        if(d2 < 26000) nd.charge = Math.min(1.6, nd.charge + (1 - d2/26000)*0.0016*dt);
      }
    }
  }

  // Draw the mesh at `intensity` — 1 is the Synapse scene itself, lower hangs it
  // further back. Everything visible scales together (cords, wires, pulses,
  // nodes) so turning it down reads as distance rather than as a faded overlay.
  function paintSynapse(ctx, now, f, intensity){
    if(!synapseNodes.length) return;
    const trebLvl = f.treble;
    const k = intensity === undefined ? 1 : intensity;
    const vSteady = synVSteady;
    ensureSynapseSprites(f.moodHue);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // --- the cords themselves: the physical string the lights hang on ---
    // One colour, one path, one stroke: a moveTo per strand is all it takes.
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(' + synWire.cord + ',' + (0.16*k).toFixed(3) + ')';
    ctx.beginPath();
    let cur = -1;
    for(let i=0;i<synapseNodes.length;i++){
      const nd = synapseNodes[i];
      if(nd.strand !== cur){ cur = nd.strand; ctx.moveTo(nd.x, nd.y); }
      else ctx.lineTo(nd.x, nd.y);
    }
    ctx.stroke();

    // --- the wires, but only where something is happening on them ---
    // This is the mystery: at rest the network is dark and you see a curtain of
    // lights. The moment a thought moves, the shape it moves through appears.
    // A lit wire is two strokes: a wide soft halo in the mood's colour and a thin
    // hot core down its middle — a laser line, not a pencil line. They are
    // batched by brightness into a few paths, so a chorus with a hundred wires
    // alight costs twelve strokes rather than two per wire.
    for(let lv=0; lv<SYN_WIRE_LEVELS; lv++){
      let any = false;
      ctx.beginPath();
      for(const link of synapseLinks){
        const g = link.glow*k;
        if(g < 0.015) continue;
        if(Math.min(SYN_WIRE_LEVELS - 1, Math.floor(g*SYN_WIRE_LEVELS)) !== lv) continue;
        const a = synapseNodes[link.a], b = synapseNodes[link.b];
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        any = true;
      }
      if(!any) continue;
      const g = (lv + 0.5)/SYN_WIRE_LEVELS;   // the level's brightness, 0..1
      ctx.strokeStyle = 'rgba(' + synWire.halo + ',' + Math.min(0.55, g*0.62).toFixed(3) + ')';
      ctx.lineWidth = 2.6 + g*5.0;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(' + synWire.core + ',' + Math.min(0.95, g*1.05).toFixed(3) + ')';
      ctx.lineWidth = 0.7 + g*1.3;
      ctx.stroke();
    }

    // --- the pulses in transit ---
    // Each is a comet: the saturated halo sits a little BEHIND the head along
    // the wire, and a hot core of the same hue rides at the front. Same two
    // draws a bead would cost, but now it has a direction you can read.
    for(const sig of synapseSignals){
      const from = synapseNodes[sig.from], to = synapseNodes[sig.to];
      // ease-out so a pulse leaves fast and settles into its destination
      const t = 1 - Math.pow(1 - Math.min(1, sig.t), 2);
      const x = from.x + (to.x - from.x)*t, y = from.y + (to.y - from.y)*t;
      const tb = Math.max(0, t - 0.07);
      const bx = from.x + (to.x - from.x)*tb, by = from.y + (to.y - from.y)*tb;
      const r = (3.2 + sig.strength*4.8)*(0.5 + 0.5*k);
      ctx.globalAlpha = Math.min(1, sig.strength*1.25*k);
      ctx.drawImage(synapseSprites[sig.tint], bx - r*2.8, by - r*2.8, r*5.6, r*5.6);
      ctx.globalAlpha = Math.min(0.9, sig.strength*0.9*k);
      ctx.fillStyle = synapseHot[sig.tint];
      ctx.beginPath(); ctx.arc(x, y, Math.max(0.6, r*0.30), 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // --- the nodes ---
    for(const nd of synapseNodes){
      const tw = 0.55 + 0.45*Math.sin(now*nd.twSpeed + nd.twPhase);
      // Treble is the shimmer here, the same job it does on the cords' tips.
      // Firing is the scene's punctuation; this is its voice. Every node's resting
      // brightness and size now ride the singing directly, so the mesh swells
      // through a phrase and settles between them even when nothing is firing —
      // a continuous answer under the discrete one.
      // The resting floor has to survive silence — this scene gets picked before
      // a song is loaded, and a mesh you can't see isn't mysterious, it's off.
      // So: a visible baseline that the voice then swells well past, rather than
      // a baseline that IS the voice.
      // A node that has been visited stays on, and the lit tree is what pulses
      // with the song — hardest on the beat, riding the voice underneath. Kept
      // below the flash weight so a thought travelling NOW still reads clearly
      // brighter than the tree it travels over.
      const litGlow = nd.lit*(0.30 + synBeatPop*0.42 + vSteady*0.30);
      const a = Math.min(1, (0.16 + tw*0.16 + vSteady*0.28 + nd.charge*0.36
                            + nd.flash*0.95 + trebLvl*0.14 + litGlow)*k);
      const r = (4.0 + nd.flash*7.5 + nd.charge*3.0 + vSteady*2.6
                 + nd.lit*(2.2 + synBeatPop*2.8))*nd.scale*(0.55 + 0.45*k);
      // Colour drift. Stepping between the eight baked tints would visibly click
      // over, so a node cross-fades between the two it currently sits between —
      // smooth travel through the palette for two drawImage calls and no
      // per-node gradient.
      const cyc = nd.huePhase + now*nd.hueCycle;
      const ti  = cyc - Math.floor(cyc/SYN_TINTS)*SYN_TINTS;
      const t0  = Math.floor(ti), frac = ti - t0;
      const x0 = nd.x - r*2.5, y0 = nd.y - r*2.5, dd = r*5.0;
      ctx.globalAlpha = a*(1 - frac);
      ctx.drawImage(synapseSprites[t0 % SYN_TINTS], x0, y0, dd, dd);
      ctx.globalAlpha = a*frac;
      ctx.drawImage(synapseSprites[(t0 + 1) % SYN_TINTS], x0, y0, dd, dd);
      // The hot core: a node that just went off flares in its own colour, and
      // the lit tree's cores catch on the beat — so a kick lands as a hundred
      // small hot points, not as a brightness change.
      const hot = nd.flash + nd.lit*synBeatPop*0.55;
      if(hot > 0.05){
        ctx.globalAlpha = Math.min(1, hot*0.85*k);
        ctx.fillStyle = synapseHot[t0 % SYN_TINTS];
        ctx.beginPath(); ctx.arc(nd.x, nd.y, Math.max(0.5, r*0.27), 0, Math.PI*2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // The Synapse scene itself: step the mesh, paint it at full weight, and give it
  // a floor to hang above.
  function drawSynapse(ctx, now, f){
    const w = f.w, h = f.h;
    updateSynapse(now, f);
    paintSynapse(ctx, now, f, 1);

    // The floor warmth the curtains have, so the mesh hangs in a room rather
    // than floating in nothing. One gradient per frame, not per node. Pure
    // chroma, and it breathes on the beat — stage light up from the floor.
    const pop = f.reduce ? 0 : synBeatPop*0.06;
    const glowA = Math.min(0.30, 0.05 + f.energy*0.36 + f.chorus*0.10 + pop);
    const centre = f.moodHue;
    const g = ctx.createRadialGradient(w*0.5, h*1.05, 0, w*0.5, h*1.05, w*0.8);
    const [pr,pg,pb] = tools.hslToRgb(centre, 1, 0.5);
    g.addColorStop(0, 'rgba('+pr+','+pg+','+pb+','+glowA.toFixed(3)+')');
    g.addColorStop(0.55, 'rgba('+pr+','+pg+','+pb+','+(glowA*0.18).toFixed(3)+')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);
    // A chorus brings a second light in from above, a step further round the
    // wheel than the floor — violet over blue, magenta over violet — so a full
    // section is two colours of room where a verse is one. Off in a verse.
    const topA = Math.min(0.17, f.chorus*0.17 + synVSteady*0.06);
    if(topA > 0.01){
      const [tr,tg,tb] = tools.hslToRgb(centre + 40, 1, 0.5);
      const g2 = ctx.createRadialGradient(w*0.5, -h*0.15, 0, w*0.5, -h*0.15, w*0.7);
      g2.addColorStop(0, 'rgba('+tr+','+tg+','+tb+','+topA.toFixed(3)+')');
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0,0,w,h);
    }
    ctx.restore();
  }

  return {
    frame(ctx, now, f){
      if(!synapseNodes.length || synapseW !== f.w) buildSynapseScene(f);
      drawSynapse(ctx, now, f);
    },
    // A kick starts a thought somewhere in the mesh. Harder hits start more of
    // them, and they may or may not spread — that's the network's business,
    // not the drum's.
    //
    // Guarded in BEATS, not milliseconds: two hits inside half a beat is the
    // detector twitching, not the song asking for two thoughts. On a 64 BPM
    // ballad that's a comfortable ~470ms, and on something quick it tightens
    // up on its own instead of throttling a genuinely busy track.
    kick(hit, beatMs){
      if(hit.timestamp - synLastBass < (beatMs || 900)*0.5) return;
      synLastBass = hit.timestamp;
      synapseIgnite(0.9 + Math.min(0.4, hit.ratio*0.1), undefined, undefined,
                    hit.ratio > 2.6 ? 3 : 2);   // two nodes a kick, three on a hard one: the drum lights more of the mesh
    },
    pointer(x, y){ synPointer = x === null || x === undefined ? null : { x: x, y: y }; },
    poke(strength, x, y){ synapseIgnite(strength, x, y); },
    fresh(){ synapseW = 0; },                       // a differently-wired network each time
    needsBuild(w){ return !synapseNodes.length || synapseW !== w; },
    build(f){ buildSynapseScene(f); },
    state(){ return { w: synapseW, nodes: synapseNodes.length, links: synapseLinks.length, signals: synapseSignals.length, lit: synapseNodes.reduce((n, nd) => n + (nd.lit > 0.01 ? 1 : 0), 0),
                      flashing: synapseNodes.reduce((n, nd) => n + (nd.flash > 0.05 ? 1 : 0), 0), maxGen: synMaxGen, calm: synCalm, voice: synVSteady, pointer: synPointer, linkDist: synLinkDist,
                      strands: synapseNodes.length ? synapseNodes[synapseNodes.length - 1].strand + 1 : 0 }; },
    nodes(){ return synapseNodes; }, links(){ return synapseLinks; }, signals(){ return synapseSignals; },   // (for a check: read, not changed)
  };
}

const api = { create, synapseThreshold, SYN_LINKS_PER, SYN_TINTS, SYN_SPREAD, SYN_MAX_SIGNALS, SYN_REFRACT_MS, SYN_HOP_DECAY, SYN_FIRE_FLOOR, SYN_HOP_MS };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.Synapse = api;
})(typeof window !== 'undefined' ? window : globalThis);
