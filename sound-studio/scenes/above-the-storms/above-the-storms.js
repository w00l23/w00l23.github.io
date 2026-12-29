// Above the Storms 🛰️ — a Visual Style of Sound Studio (and its two other views: looking out 🌍, and through the Cupola 🪟).
// The night side of the Earth from a space station, looking the way it
// flies: quiet and huge. Ahead and above, the Milky Way, a violet haze with
// dust lanes through it, and the stars; across the middle the Earth's curve
// with its airglow, a thin green line on the limb and a dim rose glow well
// above it that fades into the violet; below, the dark ground with cloud and
// towns and roads in gold; along the top the station, the ISS seen from
// below: its truss, solar wings, radiators and modules, near-black with a
// thin rim of light.
// (All four pieces: the sky, the Earth and the station; the city lights and
// the airglow; the music's part in them; the lightning and the sprite.)
// To one side a faint aurora stands on the horizon, green going over into
// violet; and every few minutes the Sun comes up ahead for a little while:
// a thin blue line on the limb, then gold, the station catching it, and
// night again.
// When a song starts the scene opens from black, once: a line of light
// growing along the horizon, the Earth coming up under it, a solar wing
// swinging through the corner (see "The reveal").
// And as a song ends it closes: the Sun comes up, its daylight spreads across
// the Earth, and then it is night again (see "The ending").
// The scene has a second view, a style of its own (the next one): looking
// out from between the station's parts, the Earth overhead in daylight (see
// "Looking out"). It is drawn by this same code: drawStorms(now, true).
// And a third (the one after that): straight down at the night through the
// Cupola's seven windows (see "Through the Cupola"): drawStorms(now, false, true).
// Now and then the sky does something of its own accord: a shooting star, the
// Moon rising, a satellite crossing the stars (see "The small wonders").
//
// HOW IT MOVES. We ride the station, so it holds (a sway of a point or so,
// no more). The Earth comes toward us: cloud and towns rise over the curve as
// thin slivers, open out as they near, and slide away under the station.
// Slow at the horizon, quicker underfoot, as the real thing is. The stars and
// the Milky Way rise out of the same horizon, far slower. With nothing
// playing it all drifts (PACE_REST); when a song starts the glide picks up
// over a few seconds, five or six times the drift, enough to feel the
// station under way, and the tempo sets how much, loosely
// (PACE_SLOW..PACE_FAST). It eases back when the song stops. The ground
// takes all of that pick-up. The cloud stands above the ground and nearer
// to us, so it goes by a little faster still and slides over the towns
// (CLOUD_LIFT). The stars take only a part of it (SKY_FOLLOW): they keep to
// a slow drift and stay steady points, and only while the music is loud do
// they draw out into short streaks (TRAIL_LOUD_S). Reduce Motion stops all
// of it.
//
// HOW IT IS DRAWN. Everything costly is painted once — when the page is idle
// after loading, so the scene never freezes on being opened:
//   the sky      the Milky Way as one tall picture whose top and bottom
//                match, so it scrolls up for ever: haze, dust lanes, its
//                finest stars
//   the ground   not a picture: a handful of small ones seen from straight
//                above (cloud fields, towns, roads), each drawn where it is
//                on the globe this frame, squeezed and sheared as the view
//                squeezes the ground there. That is what lets them come
//                forward: flat at the horizon, round underfoot. The cloud
//                is grown from a rolling field of heights, so it has real
//                cloud's broken edge (fields, bands, thick storm cells);
//                the towns are small lamps, thick at the centre, with
//                roads running out. The lights go down first and the
//                cloud over them, so a town under thick cloud is dimmed
//   the station  two pictures at the screen's own pixels (the wings, and
//                the rest over them), drawn from lines and shapes so they
//                are sharp on any screen; only ever moved, never stretched
// A frame is then two or three image draws for the sky, a stroked path per
// kind of star, three gradient fills (the airglow, the ground's dark, the
// haze of air over it) and the islands of ground in view, some eighty; and
// one more small image for each cloud the lightning has alight (three at most).
// (While a song's opening reveal runs: four dark fills, a small glow, three
// strokes along the limb and one picture more; after it, nothing more.)
//
// THE MUSIC. It reads the studio's own bass, voice and treble (no listener
// of its own) and the studio's one clock:
//   the voice    lifts the airglow: brighter, and reaching higher. It rises
//                over half a second and settles over a second, so it
//                swells and never flashes
//   the treble   sets the stars twinkling: each of a few groups of stars
//                breathes at its own slow rate, a little at rest, more as
//                the top end of the song fills
//   the tempo    sets the pace of the glide, loosely
//   the bass     lights the cloud from inside: a small soft glow of pale
//                violet, on the ground where the cloud is, gliding with it,
//                that starts round the bolt, spreads under the cloud top
//                and fades. On a clean kick, and also of the storm's own
//                accord as the bass stands and rises (a finished record
//                gives few clean kicks). Seldom and dim in a quiet passage,
//                about one a second where the song is full. It keeps to a
//                few storms at a time, storm cells for choice, and now and
//                then runs in a chain from one to its neighbour
//   a big moment (a chorus or a drop landing: the studio's own read of it)
//                may stand a sprite over a storm near the horizon, violet
//                with a rose crown, for a couple of seconds. One at a
//                time, and rarely
//   loud music   draws the stars out into short streaks, and sways the
//                aurora's curtain further
// Each is read against its own range over the last few seconds, so a quiet
// song still moves the scene and a loud one does not pin it. Silence, or a
// quiet passage, leaves the sky drifting and the glow at rest. With Reduce
// Motion the stars do not twinkle and the glow follows the voice far more
// slowly: a soft glow only, with no lightning and no sprite at all.
//
// FLASH SAFETY (see "The lightning", below, for where each is enforced).
// Never more than three flashes starting in any second (far fewer on a calm
// song) and three at their brightest; each swells and falls (0.15 s up and
// 0.3 s down at the quickest), never a snap; each is small (about 1% of the
// screen at the very most) and its heart a pale violet that cannot reach
// white; nothing ever lights the whole screen; the sprite is one at a time
// with a long rest after it. With Reduce Motion: no flashes, only a slow
// faint glow in a cloud now and then. The station's small lights and the
// glints on its wings are a few points across and come and go softly.
//
// COLOUR. Violet and indigo, always (the room's rule): the haze, the sky
// behind it, the stars' tints. The station is near-black, its rim of light a
// pale blue-violet; its solar wings carry a gold-copper sheen, as the real
// ones do, and a thin gold along their edges.
// The only other colours are the two the real view has: gold for the towns,
// and the airglow's green line and rose glow, which ends in the violet; and
// three small points on the station (a red light, a green one, two white);
// and, only while a song's opening reveal runs, the blue-white of its line
// of first light on the horizon (the sunrise's own blue).
// The lightning is a pale violet-white and the sprite violet, like the rest.
// The small wonders keep to it: the shooting star is the lightning's pale
// violet, the Moon a pale lavender-white, the satellite a small warm-white point.
//
// This file is the whole scene: it reads nothing of the page's. The page
// makes one (AboveStorms.create(document, tools, first)) the first time one
// of its styles is chosen, and each frame hands it the canvas and the frame
// as every scene is given it (`f`: see sceneFrame in sound_studio.html). Of f
// it reads
//   w, h, full    the screen, and the canvas's pixels to a point at their fullest (its pictures are painted once, for that)
//   resizedAt     when the window last changed size: a new set of pictures waits for the drag to settle
//   reduce        Reduce Motion: everything holds still, no lightning
//   bass, voice, treble, level, chorus   what the airglow, the stars and the lightning listen to
//   beatMs, bpm, beatAt   the tempo sets the glide's pace, loosely; a stroke of lightning waits for the beat
//   surgeAt       a big section landing: a sprite over a storm, a chain of lightning
//   playing, player, mic, game   its opening from black and its ending (a song's own; not the microphone's, not the game's)
// `first` is how it starts, and what it asks of the page while it runs:
//   armed, landed   what the page was told of the song before this was made (it opens from black; when its last note went, 0: it has not)
//   ending          the ending's timing, which is the page's (see STORMS.ENDING, below)
//   fading()        a dissolve between two styles is under way (One orbit's: both views are drawn each frame)
//   towardOut()     ...and, if it is between two of this scene's views, how far toward the one looking out it has come, 0 to 1 (-1: it is not)
//   solo            the guitar solo's light on the station: look (its settings, the page's GSOLO), now (the page's own reading of the
//                   guitar: glow, k, f, hit, ph), coming() (One orbit is on and this song has solos: the edge's picture is made ready)
//   visitor(now, view, P, sx, sy, show)   Lumina Astronaut, if she is out: the page paints her into the view being drawn
//                   (view: 0 forward, 1 looking out, 2 through the Cupola; P, sx, sy: that view's station plan and where it sits this frame)
// Of the page's tools (lent as it is made) it uses clamp01, sstep, mulberry32
// (the same sky from the same seed), glowSprite and wordsAbove (the lyrics
// keep above its horizon).
// What it gives back:
//   frame(ctx, now, f, out, down)   paints its pictures if it has none, listens and draws: the forward view, or (out) looking out, or (down) through the Cupola
//   kick(hit, chorus, reduce)       a kick may light a cloud from inside (it comes between frames: the page says how full the song stands, and Reduce Motion)
//   revealArm(fromStart)            the next song opens from black, if it starts from its beginning
//   landed(at)                      the song's last note went (at: the frame clock's ms; 0: a new song)
//   revealing()                     its opening is still running (One orbit waits for it)
//   cupola                          the Cupola's window, in its own units (Lumina keeps to its upper left)
//   state(), inside()               what it holds, for a check
// Its pictures are given back 20 s after its last frame (stormsSeen), and painted again when it is next drawn.
(function(root){
'use strict';

function create(doc, tools, first){
  first = first || {};
  const clamp01 = tools.clamp01, sstep = tools.sstep, mulberry32 = tools.mulberry32;
  const ending = first.ending || {};                                   // the ending's timing: the page's (see STORMS.ENDING)
  const fading = typeof first.fading === 'function' ? first.fading : () => false;
  const towardOut = typeof first.towardOut === 'function' ? first.towardOut : () => -1;
  const solo = first.solo || { look: {}, now: { spans: [], k: 0, f: 0, hit: 0, glow: 0, ph: 0 }, coming: () => false };
  const GSOLO = solo.look, gsolo = solo.now;                           // the guitar solo: its settings, and the page's reading of it (read each frame, never changed)
  const visitor = typeof first.visitor === 'function' ? first.visitor : null;
  const gradCtx = (() => { const c = doc.createElement('canvas'); c.width = c.height = 1; return c.getContext('2d'); })();   // a gradient is made by a canvas, any canvas: this one, of one pixel
  let ctx = null;                  // the canvas this frame is painted on (handed in with each frame: in a dissolve, one of its two)
  let fr = null;                   // the frame being drawn (handed in with each frame, and let go at its end: it is the page's)
  let viewW = 0, viewH = 0;        // the screen, as the last frame was told it
  let reduce = false, chorus = 0;  // Reduce Motion, and how big the song is just now: as the last frame was told them, or the last kick (a kick comes between frames)
  const STORMS = {
    // the Earth: a very large circle whose top crosses the middle of the frame
    R_WIDE: 3.0, R_TALL: 1.45,            // its radius, in screen widths (wide screens) or heights (tall ones)
    APEX_WIDE: [0.50, 0.50], APEX_TALL: [0.50, 0.58],     // where the top of the curve sits, as shares of the screen
    DEPTH: 0.5,                // how far below the limb the ground's shading runs, in screen heights
    // the view
    FOCAL: 0.87,               // the lens: about 60° from the top of the screen to the bottom
    ALT: 0.0628,               // how high we fly, in Earth radii (400 km): it sets how the ground opens out as it nears
    // the Milky Way: where it stands on the horizon and its width (shares of the screen's width), and the lean of the line the sky rises along
    BAND_WIDE: [0.54, 0.13], BAND_TALL: [0.52, 0.24],
    SKY_LEAN: -0.09,
    // motion (all still with Reduce Motion)
    GROUND_S: 120,             // ← seconds for a town to come from the horizon to the bottom of the screen
    SKY_TURN: 0.0011,          // ← radians a second the stars rise: under a point a second on screen
    TRAIL_S: 0.8,              // ← a star is drawn this many seconds of its drift long: a steady point
    TRAIL_LOUD_S: 2,           // ← ...and this many seconds more while the music is loud: a short streak (0: always points)
    SKY_FOLLOW: 0.25,          // ← how much of the glide's pick-up the stars take: they keep to a slow drift whatever plays (0: always the same drift; 1: as the ground)
    CLOUD_LIFT: [0.14, 0.34],  // ← cloud stands above the ground, so it slides over the towns: the smallest … the biggest cloud field goes this much faster than the ground under it
    DECK_LIFT: 0.08,           // ← ...and the broad faint decks this much (0 for all three: cloud and towns move as one)
    PACE_REST: 0.9,            // ← with nothing playing, both go at this much of that pace: a quiet drift
    PACE_SLOW: 4.5, PACE_FAST: 6,         // ← when a song starts the glide picks up, and it shows: a 60 BPM song goes at 4.5 of that pace, a 130 BPM one at 6, never more
    PACE_UP_S: 1.5, PACE_EASE_S: 8,       // ← it picks up over about twice this long, and takes about this long to ease back or change its mind
    SWAY: 1.4,                 // ← the station's sway, in screen points (0: rock steady)
    // how much there is
    STARS_WIDE: 900, STARS_TALL: 520,     // stars that can be on screen at once
    STARS_MAX: 10000,                     // and in the whole turn of the sky
    DUST_WIDE: 2600, DUST_TALL: 1500,     // the finest stars, painted into the haze
    CLOUDS: 150, DECKS: 30,               // ← cloud fields, and broad faint decks, in one loop of ground
    TOWNS: 50, ROADS: 28,                 // ← and towns, and roads and coasts
    CITY_TWINKLE: 0.14,                   // ← how much a town's light wavers, each at its own slow rate (0: steady; still with Reduce Motion)
    SKY_PX: 3.2e6,             // the sky's picture is at most this many pixels (the station's is drawn at the screen's own, so its lines stay sharp)
    RIM: 0.5,                  // ← the rim of light along the station's under-edges, from the Earth's glow (0: a pure silhouette)
    GLINT: 0.5,                // ← the thin gold glint along the solar wings' edges (0: none)
    FORM: 1,                   // ← how round the station reads: the soft sheen on its modules, the folds of its radiators, the glass of its wings (0: flat, as it was)
    LAMP: 0.8,                 // ← the glow round its lit windows (0: the panes alone)
    LAMP_VOICE: 0.5,           // ← and how much more of it while someone sings: it swells and settles with the airglow, never a flash (0: steady)
    WING_GOLD: 1,              // ← the gold-copper sheen on the solar wings, as the real station's have (0: the dark glass they were)
    WING_GLINT: 0.8,           // ← the soft gold glint that runs along a wing's edge now and then, and along all of them at a big moment (0: none; none with Reduce Motion)
    WING_GLINT_EVERY_S: [12, 26],         // ← now and then: one comes this often...
    WING_GLINT_S: [2.4, 0.9],             // ← ...and takes this long to run the wing; at a big moment, this long (twice that on a calm song)
    ARM_HOLD_S: [20, 40],      // ← the arm holds a pose this long, then moves to another (0, 0: it rests along the truss, as it does with Reduce Motion)
    ARM_MOVE_S: [6, 0.06],     // ← a move takes this long, and this much longer for each degree its furthest joint turns: slow and smooth
    NAV: 0.9,                  // ← the small red, green and white lights on the modules (0: none). Each comes up and goes, softly, every few seconds; steady and dim with Reduce Motion
    WING_TURN_S: 340,          // ← the solar wings turn to and fro once in this many seconds (0: they hold)
    // the sunrise, and the aurora (neither with Reduce Motion: the sunrise never comes, the aurora holds still)
    SUNRISE_EVERY_S: 240, SUNRISE_S: 40,  // ← a sunrise comes this often, and lasts this long from the first blue to the last (EVERY 0: never)
    SUNRISE_FIRST_S: 75,                  // ← the first one, this long after the scene opens
    SUNRISE_AT: [0.71, 0.68],             // ← where along the screen it rises: on a wide screen, on a tall one
    SUNRISE_LEVEL: 1,                     // ← how bright it gets (it is a thin line and a small glow on the limb, never the sky)
    AURORA: 0.85,                         // ← how bright the aurora's curtain is (0: none)
    AURORA_SPAN: [[0.0, 0.34], [-0.08, 0.56]],   // ← the stretch of the horizon it stands on, in screen widths: wide screen, tall screen
    AURORA_TALL: 0.25,                    // ← its tallest ray, against the screen's short side
    AURORA_RAYS: 56,                      // its rays (a cap: each is one small picture laid down)
    AURORA_SWAY: 0.012, AURORA_LOUD: 1.8, // ← how far it sways, against the screen's short side, and how much further while the music is loud
    WING_OPEN: [0.62, 1],      // ← how narrow … how open a wing shows as it turns
    // the airglow over the curve
    GLOW_WIDE: 0.26, GLOW_TALL: 0.17,     // ← how high above the limb it reaches, in screen heights
    GLOW_LEVEL: 0.80,                     // ← its brightness at rest
    GLOW_BREATH: 0.08, GLOW_BREATH_S: 23, // ← it swells and settles by this much, once in this many seconds (still with Reduce Motion)
    // the music
    VOICE_GLOW: 0.12,                     // ← the voice lifts the airglow's own brightness by up to this much...
    VOICE_REACH: 1.7, VOICE_WIDE: 0.85,   // ← ...and lays a second, taller glow over it (this many times as high), up to this strong
    VOICE_UP_S: 0.45, VOICE_DOWN_S: 1.1,  // ← how long the glow takes to swell, and to settle (never quicker: it must not flash)
    TWINKLE_REST: 0.10, TWINKLE_GAIN: 0.55,   // ← how much a star's light wavers with no treble, and how much more with all of it
    TWINKLE_GROUPS: 6,                    // stars twinkle in this many groups, each at its own slow rate
    // the lightning, inside the clouds, with the music (with Reduce Motion: no flashes, only the slow glow below)
    FLASH_GAP_S: 0.34,                    // ← at least this long from one flash starting to the next: never more than three in a second
    FLASH_GAP_CALM_S: 3,                  // ← ...and on a calm song at least this long: nothing jumpy
    FLASH_MAX: 3,                         // ← and never more than this many at their brightest at once
    FLASH_UP_S: [0.15, 0.32],             // ← a flash swells over this long: on a lively song … on a calm one (never a snap)
    FLASH_DOWN_S: [0.30, 0.9],            // ← and falls over this long, to its afterglow
    FLASH_AFTER: 0.16, FLASH_AFTER_S: 0.6, // ← the afterglow: this much of the flash, dying away over this long
    FLASH_SPREAD_S: 0.5, FLASH_START: 0.5, // ← its light starts this much of its full reach wide, round the bolt, and spreads out under the cloud top over this long as it fades
    FLASH_SIZE: 0.065,                    // ← the furthest a flash's light reaches on screen from its middle, against the screen's size (the root of its area): about 1% of the screen at the very most, the bright heart of it a small part of that
    FLASH_LEVEL: 1,                       // ← how bright the brightest is
    FLASH_CALM: 0.6,                      // ← and how bright a flash is on a calm song, against one on a lively song
    FLASH_PX: 96,                         // a flash's own picture is this many pixels across: it is never drawn large
    FLASH_CHANCE: [0.15, 0.80],           // ← how likely a kick is to light a cloud: in a quiet passage, and where the song is at its fullest
    FLASH_RATE: [0.05, 1.1],              // ← and how often the storm lights of its own accord with the bass, in flashes a second: in a quiet passage, and at the fullest (0, 0: only on kicks)
    FLASH_RATE_CALM: 0.45,                // ← on a calm song both come this much as often: rare
    FLASH_BUILD: 1.5,                     // ← while the song is building (its level climbing over seconds) the storm lights up to this much more often again, eased (0: no more)
    FLASH_ON_BEAT: 1,                     // ← a flash the storm gathers of its own accord waits for the next beat, once the tempo is known (0: it goes when it is ready)
    FLASH_QUIET: 0.55,                    // ← and how bright a flash is in a quiet passage, against one at the fullest
    FLICKER: [0, 0.6],                    // ← how likely a cloud just lit is to flicker once more, dimmer, a moment after: on a calm song (never), on a lively one at its fullest
    LIVELY_BPM: [95, 122],                // ← at or under the first a song is calm; by the second (and loud) it is lively
    LIVELY_LOUD: [0.66, 0.84],            // ← and a song running this loud … this loud is lively whatever its tempo reads (the counter can take a quick song for one at half its pace)
    CELLS: 3, CELL_STAY: 0.7,             // the lightning keeps to a few storms at a time: this many, and this often it is one of them again
    CELL_FLASHES: [3, 8],                 // each good for this many flashes before it is spent
    CELL_STORM: 2.5,                      // ← how much likelier a storm cell is to be the one that lights than a field of the same size (1: no likelier)
    CHAIN_CHANCE: [0, 0.12],              // ← how likely an everyday flash is to set off a chain: in a quiet passage, and where the song is at its fullest (0: never)
    CHAIN_MORE: [1, 2],                   // ← such a chain is this many more storms, each a neighbour of the last...
    CHAIN_GAP_S: [0.36, 0.5],             // ← ...lighting this long after the one before (never under FLASH_GAP_S: the chain keeps every limit a single flash does)
    CHAIN_GAP_CALM_S: 0.95,               // ← on a calm song a chain goes this slowly instead
    CHAIN_REACH: 0.30,                    // ← and no further off on screen than this, against the screen's size
    // the big moment: a section landing, or a great kick in a full passage. A chain across the storm, and a glint along the wings
    DRAMA_CLOUDS: [2, 4],                 // ← this many clouds, one after another: on a calm song the fewest, on a lively one up to the most
    DRAMA_COOLDOWN_S: 10,                 // ← and not again for this long
    DRAMA_KICK: 3,                        // ← a kick this many times its own usual level, in a full passage of a lively song, counts as one (0: only a section landing)
    // Reduce Motion: no flashes at all; a cloud holds a slow faint glow now and then while a song plays
    STILL_GLOW: 0.3,                      // ← how bright (0: none)
    STILL_GLOW_S: [2.5, 3.5], STILL_GLOW_EVERY_S: 9,   // ← it comes up over the first and goes over the second, about this often
    // the sprite: the rare violet one that stands over a storm when a big section of the song lands
    SPRITE_COOLDOWN_S: 25,                // ← at least this long between two (and there is only ever one)
    SPRITE_TALL: 0.13,                    // ← its height, in screen heights
    SPRITE_UP_S: 0.3, SPRITE_S: 2.6,      // ← it swells over this long and has faded by this
    SPRITE_LEVEL: 0.85,                   // ← how bright
    // the reveal: how the scene opens when a song starts (see "The reveal", below). Not with Reduce Motion: the full view at once
    REVEAL: 1,                            // ← 0: no reveal, the full view from the first note
    REVEAL_S: [20, 30],                   // ← from black to the full view takes this long: a lively song … a soft one (slow, or quiet: the lightning's own read, LIVELY_BPM and LIVELY_LOUD)
    REVEAL_LINE: [0.06, 0.46],            // ← the line of light on the horizon starts, and has crossed the screen, at these shares of that time (so it grows for 8 to 12 s)
    REVEAL_LINE_LEVEL: 1,                 // ← how bright the line is
    // behind the line the view comes out of the dark the same way, from the right of the screen to the left: each of these sets out on the right, and has reached the left, at these shares of that time
    REVEAL_CURVE: [0.20, 0.62],           // ← the Earth's curve (its dark, the pale air along it, the airglow over it)...
    REVEAL_SKY: [0.30, 0.82],             // ← ...then the stars and the Milky Way...
    REVEAL_GROUND: [0.44, 1],             // ← ...and the cloud and the towns: the whole view at the end of that time
    REVEAL_SWEEP: 0.3,                    // ← how soft the edge of the dark is as it draws back, in screen widths either side of it (small: a hard edge)
    REVEAL_WING: [0.70, 0.90, 1.04, 1.24],// ← the solar wing: it starts to swing in, is in, starts back out, is gone (shares of the same time, so it leaves a little after the view is full)
    REVEAL_WING_SIZE: 0.7,                // ← how long the wing is, against the screen (0: no wing)
    // the small wonders (see "The small wonders", below): a shooting star now and then, the Moon rising, a satellite crossing the stars. None with Reduce Motion
    WONDERS: 1,                           // ← 0: none of them
    METEOR_EVERY_S: [35, 80],             // ← a shooting star comes this often...
    METEOR_QUIET: 2.5,                    // ← ...and up to this many times as often in a song's quiet passages, when the lightning rests (1: no oftener)
    METEOR_FIRST_S: [12, 22],             // ← the first one, this long after the scene opens
    METEOR_S: [0.9, 1.5],                 // ← it lasts this long (it swells over a sixth of that and fades over half: never a snap, so never under 0.9)
    METEOR_LONG: [0.13, 0.27],            // ← and runs this far, against the screen's size
    METEOR_LEVEL: 0.95,                   // ← how bright (0: none)
    MOON_FIRST_S: 45,                     // ← the Moon first rises this long after the scene opens...
    MOON_REST_S: 360,                     // ← ...and again this long after it has gone behind the station (it is up for some four to six minutes of a song)
    MOON_AT: [0.40, 0.30],                // ← where along the screen it rises: on a wide screen, on a tall one
    MOON_SIZE: 0.024,                     // ← its radius, against the screen's size, and never under 10 points (the real one would be a third of this: too small to enjoy)
    MOON_LIT: 0.25,                       // ← how much of it is lit: a thin crescent (0.5: a half Moon)
    MOON_FLAT: 0.64,                      // ← how flat the air presses it as it comes over the horizon (1: round from the first)
    MOON_LEVEL: 1,                        // ← how bright (0: none)
    SAT_EVERY_S: [70, 150],               // ← a satellite crosses the stars this often
    SAT_FIRST_S: [30, 50],                // ← the first one, this long after the scene opens
    SAT_S: [16, 22],                      // ← and takes this long over it
    SAT_LEVEL: 0.9,                       // ← how bright (0: none)
    // the view down through the Cupola (the style after looking out; see "Through the Cupola", below): the same ground, cloud and lightning, seen from straight above through the Cupola's seven windows
    CUPOLA_PACE: 0.5,                     // ← its ground glides at this much of this scene's pace (1: as fast as here)
    CUPOLA_ZOOM: 1.15,                    // ← how near the ground looks (1: one loop of ground just fills the screen's height; more: nearer, larger towns)
    CUPOLA_AIR: 0.45,                     // ← the faint violet in the air below: how much at rest (the voice lifts it, as it does the airglow)
    CUPOLA_RIM: 0.55, CUPOLA_RIM_MAX: 0.5,// ← the lightning's light on the window frames: how much of a flash's light they catch, and never more than this
    // the ending: how the scene closes as a song ends (see "The ending", below). Not with Reduce Motion
    // (ENDING, ENDING_S, ENDING_MIN_SONG_S, ENDING_HOLD_S and ENDING_BACK_S are set in the page, in its STORMS, and handed over as this is made:
    //  Now Light's ending and One orbit's finale go by the same five.)
    ENDING: ending.ENDING,                // ← 0: no ending
    ENDING_S: ending.ENDING_S,            // ← it begins this long before the song's last note
    ENDING_MIN_SONG_S: ending.ENDING_MIN_SONG_S,   // ← a song shorter than this has none
    ENDING_SUN: [0, 0.45],                // ← the Sun comes up on the limb over this share of that time...
    ENDING_BLOOM: [0.25, 1],              // ← ...its light swells over this...
    ENDING_DAY: [0.3, 1],                 // ← ...and the daylight spreads from it across the Earth over this: the whole view in daylight on the last note
    ENDING_BLOOM_LEVEL: 0.9,              // ← how bright the Sun's light gets (0: only the sunrise's thin line)
    ENDING_SOFT: 0.24,                    // ← how soft the edge of the daylight is as it spreads, in screen sizes either side of it
    ENDING_VIOLET: 0.4,                   // ← how much of the violet airglow and the aurora is left in full daylight (1: all of it)
    ENDING_HOLD_S: ending.ENDING_HOLD_S,  // ← the daylight is held this long after the last note...
    ENDING_BACK_S: ending.ENDING_BACK_S,  // ← ...and then eases back to the night at about this pace (and so it does if the song is wound back)
    // the looking-out view (the style after this one; see "Looking out", below): the same Earth, overhead and in daylight, seen from between the station's parts
    OUT_PACE: 0.4,                        // ← its Earth drifts at this much of this scene's pace: calm (1: as fast as here)
    OUT_GLOW: 0.85,                       // ← the thin blue line of air along the limb and the glow off it: how bright at rest (the voice lifts it, as it does the airglow)
    OUT_GLOW_TALL: 0.075,                 // ← how far off the limb that glow reaches, in screen heights
  };
  const storms = { geo: null, sky: null, station: null, wings: null, lamp: null, plan: null, wingsAt: [0, 0], turns: null, dawn: 0, sun: null, ray: null, stars: null, isles: null, sprites: null, bigSprite: null,
                   bgGrad: null, vigGrad: null, groundGrad: null, hazeGrad: null, glowGrad: null, glowTop: 0, glowBottom: 0,
                   seed: (Math.random()*1e9) | 0, skyRot: 0, travel: 0, t: 0, pace: 1, last: 0, bakeMs: 0,
                   voice: 0, treb: 0, voiceF: { mean: 0, dev: 0 }, trebF: { mean: 0, dev: 0 }, glowWide: null, glowWideTop: 0, sparks: [], sparkPics: null,
                   bass: 0, bassF: { mean: 0, dev: 0 }, loud: 0, loudF: { mean: 0, dev: 0 }, run: 0, flashes: [], flashPool: [], flashAt: -1e9, cells: [], chain: [], urge: 0, urgeAt: 1, bassSlow: 0, readyAt: 0, lively: 0, build: 0, lvlFast: 0, lvlSlow: 0, dramaAt: -1e9, glints: [], glintNext: 0,
                   sprite: null, spriteAt: -1e9, surgeSeen: 0,
                   arm: { at: 0, to: 0, t0: 0, dur: 1, next: 12 }, armPic: null, armAt: null, glintPic: null, navPic: null,
                   rv: { armed: false, on: false, p: 0, dark: 0, lvl: 0, w: 0, key: '', path: null, layers: null, bloom: null, wing: null, wingBox: null },
                   out: false, outKey: '', outPic: null, outPlan: null, outGrad: null, dayKey: '',
                   down: null, downGeo: null, cupKey: '', cupPic: null, cupRim: null, cupPlan: null, cupGrad: null, flashLit: 0, rim: 0, dt: 0,
                   end: { e: 0, landed: 0, buf: null, bctx: null },
                   won: { meteors: [], meteorIn: -1, sat: null, satIn: -1, moon: { up: false, p: 0, at: -1, x: 0, y: 0, r: 0, h: 0, key: '', dark: null, lit: null, pad: 0 } } };

  // How the view lays the ground out, down the middle of the track. `th` is how
  // far ahead a place is, as an angle at the Earth's centre (0: straight below
  // us; the horizon is at G.thH). Gives q, how far below the limb it shows, in
  // screen points; k, screen points per Earth radius of ground across the
  // track there; and how fast each changes as the place comes nearer (dq, dk).
  function stormsLook(th, G, out){
    const N = 1 + G.h - Math.cos(th), D = Math.sin(th), rho2 = N*N + D*D, rho = Math.sqrt(rho2);
    const beta = Math.atan2(N, D) - G.thH, cb = Math.cos(beta), db = (1 - (1 + G.h)*Math.cos(th))/rho2;
    out.q = G.F*Math.tan(beta);
    out.k = G.F/(rho*cb);
    out.dq = G.F/(cb*cb)*db;
    out.dk = -out.k*((1 + G.h)*D/rho2 - Math.tan(beta)*db);
    return out;
  }
  // Where everything is, for this screen.
  function stormsGeometry(){
    const W = viewW, H = viewH, tall = H > W, mn = Math.min(W, H);
    const R = tall ? H*STORMS.R_TALL : W*STORMS.R_WIDE;
    const ap = tall ? STORMS.APEX_TALL : STORMS.APEX_WIDE, bd = tall ? STORMS.BAND_TALL : STORMS.BAND_WIDE;
    const apex = { x: W*ap[0], y: H*ap[1] }, C = { x: apex.x, y: apex.y + R };
    const G = { key: W + 'x' + H + '@' + fr.full.toFixed(2), W, H, tall, mn, R, apex, C,
                F: H*STORMS.FOCAL, h: STORMS.ALT, thH: Math.acos(1/(1 + STORMS.ALT)) };
    // the ground: the nearest place the screen can show (a little past its bottom edge, so an island is gone before it stops being drawn)
    const qMax = H - apex.y + mn*0.18, look = {};
    let lo = 0.0005, hi = G.thH;
    for(let i = 0; i < 40; i++){ const mid = (lo + hi)/2; if(stormsLook(mid, G, look).q > qMax) lo = mid; else hi = mid; }
    G.thNear = hi;
    G.loop = G.thH - G.thNear + 0.02;                      // one loop of ground: from there to just over the horizon
    G.xMax = (Math.max(apex.x, W - apex.x) + mn*0.12)*Math.sqrt((1 + G.h)*(1 + G.h) - 1)/G.F;   // how far to each side the horizon shows, in Earth radii
    // the sky: it rises along a line leaning a little, from where the Milky Way stands on the horizon
    const lean = STORMS.SKY_LEAN, ox = W*bd[0], tl = Math.abs(Math.tan(lean));
    G.sky = { ox, oy: apex.y, lean, w: W*bd[1],
              phiMax: (apex.y + tl*W*0.5 + 40)/G.F,       // the highest a star on screen can be, as an angle
              tanLam: (Math.max(ox, W - ox) + tl*apex.y + 40)/G.F };   // and the furthest to the side
    return G;
  }
  function stormsBlob(c, x, y, r, rgb, a){
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r*2, r*2);
  }
  // The islands of ground, each seen from straight above: cloud fields, towns,
  // roads. Painted once and kept (they are the same on any screen), each at two
  // sizes, so one far off is drawn from the small one and does not shimmer.
  function stormsSprites(rnd, gauss){
    const make = (S, paint) => {
      const big = doc.createElement('canvas'); big.width = big.height = S;
      paint(big.getContext('2d'), S);
      const small = doc.createElement('canvas'); small.width = small.height = Math.round(S/3);
      const sc = small.getContext('2d'); sc.imageSmoothingQuality = 'high'; sc.drawImage(big, 0, 0, small.width, small.height);
      return { big, small };
    };
    const inside = (v, r, S) => Math.max(r + 2, Math.min(S - r - 2, v));
    const TWO = Math.PI*2;
    // ---- cloud, seen from above at night: a cool grey-violet barely lifted
    // off the dark, soft at every edge. Each picture is grown, not drawn: a
    // rolling field of heights (noise, in several sizes at once) is kept where
    // it stands above a level, so the cloud has the broken, heaped edge real
    // cloud has; where it rises toward the faint light it is paler, on the far
    // side shaded, so it has a body. Three kinds, by where the field is let
    // stand: a field of small heaps, a long band of them, and a storm cell,
    // one thick tower with its anvil drawn out to one side.
    const NZ = 64, lattice = new Float32Array(NZ*NZ);
    for(let i = 0; i < lattice.length; i++) lattice[i] = rnd();
    const noise = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx*fx*(3 - 2*fx), sy = fy*fy*(3 - 2*fy);
      const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63)*NZ, y1 = ((yi + 1) & 63)*NZ;
      const p = lattice[y0 + x0], q = lattice[y0 + x1], r = lattice[y1 + x0], t = lattice[y1 + x1];
      return p + (q - p)*sx + (r - p)*sy + (p - q - r + t)*sx*sy;
    };
    // (about -0.5 … 0.5: the sizes together keep near their middle, so the sum is drawn out)
    const rolling = (x, y) => (noise(x, y)*0.50 + noise(x*2.03 + 17, y*2.03 + 9)*0.27 + noise(x*4.1 + 31, y*4.1 + 5)*0.15 + noise(x*8.3 + 47, y*8.3 + 3)*0.08 - 0.5)*2.2;
    const LIT = [-0.55, -0.83];                             // the side the faint light comes from
    // stand(u, v): how much cloud may stand at this place in the picture (-1..1 each way), 0 well before the edge
    // (`hold`: how much the place has its say over where the cloud stands, `rough`: how much the rolling field has)
    const grow = (S, stand, grain, level, soft, thick, hold, rough) => make(S, (c) => {
      const h = new Float32Array(S*S), img = c.createImageData(S, S), px = img.data, ox = rnd()*40, oy = rnd()*40;
      for(let y = 0, i = 0; y < S; y++){
        const v = y/S*2 - 1;
        for(let x = 0; x < S; x++, i++){
          const u = x/S*2 - 1, rim = 1 - sstep(0.66, 0.96, Math.hypot(u, v)), e = rim > 0 ? stand(u, v)*rim : 0;
          h[i] = e > 0.02 ? e*hold + rough*rolling(ox + (u + 1)*grain, oy + (v + 1)*grain)*sstep(0, 0.3, e) : 0;
        }
      }
      const far = Math.max(1, Math.round(S/110)), lx = Math.round(LIT[0]*far*1.7), ly = Math.round(LIT[1]*far*1.7);
      for(let y = 0, i = 0; y < S; y++) for(let x = 0; x < S; x++, i++){
        const d = sstep(level - soft, level + soft, h[i]);
        if(d < 0.004) continue;
        const xx = Math.min(S - 1, Math.max(0, x + lx)), yy = Math.min(S - 1, Math.max(0, y + ly));
        const l = Math.max(0, Math.min(1, 0.5 + (h[i] - h[yy*S + xx])*2.6));       // 0 its shaded side … 1 its lit shoulder
        const body = Math.max(0, Math.min(1, (h[i] - level)/0.45));               // how thick it stands here
        const k = l < 0.5 ? l*2 : 1, m = l < 0.5 ? 0 : l*2 - 1, o = i*4;
        px[o] = 74 + (114 - 74)*k + (184 - 114)*m; px[o + 1] = 70 + (108 - 70)*k + (180 - 108)*m; px[o + 2] = 110 + (160 - 110)*k + (230 - 160)*m;
        px[o + 3] = 255*thick*d*(0.72 + 0.28*body);
      }
      c.putImageData(img, 0, 0);
    });
    const fields = [], bands = [], cells = [];
    for(let n = 0; n < 3; n++){                                      // a field: a loose gathering of small heaps
      const m = 5 + Math.floor(rnd()*4), ang = rnd()*Math.PI, ca = Math.cos(ang), sa = Math.sin(ang), st = 0.55 + rnd()*0.45, heaps = [];
      for(let i = 0; i < m; i++){ const u = gauss()*0.30, v = gauss()*0.30*st; heaps.push([u*ca - v*sa, u*sa + v*ca, 0.17 + rnd()*0.13]); }
      fields.push(grow(288, (u, v) => { let e = 0; for(const b of heaps){ const du = u - b[0], dv = v - b[1]; e += Math.exp(-(du*du + dv*dv)/(b[2]*b[2])); } return 1 - Math.exp(-e); }, 3.8, 0.42, 0.12, 0.64, 0.5, 0.9));
    }
    for(let n = 0; n < 2; n++){                                      // a band: cloud along a wandering line, a front
      const pts = []; let x = -0.62, y = (rnd() - 0.5)*0.4, dir = (rnd() - 0.5)*0.5;
      for(let i = 0; i < 10; i++){ pts.push([x, y]); dir += (rnd() - 0.5)*0.5; dir *= 0.85; x += Math.cos(dir)*0.14; y += Math.sin(dir)*0.14; }
      bands.push(grow(288, (u, v) => {                               // how near the line, measured to its stretches, not its corners
        let best = 9;
        for(let i = 1; i < pts.length; i++){
          const ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0] - ax, by = pts[i][1] - ay;
          const t = Math.max(0, Math.min(1, ((u - ax)*bx + (v - ay)*by)/(bx*bx + by*by))), du = u - ax - bx*t, dv = v - ay - by*t, dd = du*du + dv*dv;
          if(dd < best) best = dd;
        }
        return Math.exp(-best/(0.21*0.21));
      }, 3.4, 0.40, 0.12, 0.64, 0.55, 0.8));
    }
    for(let n = 0; n < 2; n++){                                      // a storm cell: thick at its heart, the anvil drawn out to one side
      const ang = rnd()*TWO, ca = Math.cos(ang), sa = Math.sin(ang), cx = -ca*0.14, cy = -sa*0.14;
      const sp = grow(288, (u, v) => { const du = u - cx, dv = v - cy, uu = du*ca + dv*sa, vv = -du*sa + dv*ca;
        return 1.25*Math.exp(-(du*du + dv*dv)/(0.30*0.30)) + 0.62*Math.exp(-((uu - 0.26)*(uu - 0.26))/(0.40*0.40) - vv*vv/(0.25*0.25)); }, 2.8, 0.30, 0.15, 0.97, 0.9, 0.58);
      sp.storm = true; cells.push(sp);
    }
    // (which picture a cloud field gets: about one in four is a storm cell)
    const clouds = [...fields, ...bands, ...cells, ...fields], sheets = [...fields, ...bands];

    // ---- the lights: towns and roads, warm gold. A lamp is a small bright
    // grain; where they are thick they run together into a glow.
    const stamp = doc.createElement('canvas'); stamp.width = stamp.height = 32;
    { const sc = stamp.getContext('2d'), sg = sc.createRadialGradient(16, 16, 0, 16, 16, 16);
      sg.addColorStop(0, 'rgba(255,238,196,1)'); sg.addColorStop(0.30, 'rgba(255,206,128,0.85)'); sg.addColorStop(0.62, 'rgba(255,172,84,0.30)'); sg.addColorStop(1, 'rgba(255,160,70,0)');
      sc.fillStyle = sg; sc.fillRect(0, 0, 32, 32); }
    const lamp = (c, S, x, y, r, a) => { r = Math.max(2, r*1.22); if(x < r || y < r || x > S - r || y > S - r) return; c.globalAlpha = a; c.drawImage(stamp, x - r, y - r, r*2, r*2); };
    const cluster = (c, S, cx, cy, n, spread, r0, r1) => { for(let i = 0; i < n; i++) lamp(c, S, cx + gauss()*spread, cy + gauss()*spread, S*(r0 + rnd()*(r1 - r0)), 0.45 + rnd()*0.55); };
    // a road: lamps strung along a wandering way, thinning toward its far end; returns where it ends
    const way = (c, S, x, y, dir, len, r, fade) => {
      const m = Math.max(6, Math.round(len/(S*0.0125)));
      for(let i = 1; i <= m; i++){
        dir += (rnd() - 0.5)*0.22; x += Math.cos(dir)*len/m; y += Math.sin(dir)*len/m;
        if(rnd() < 0.86) lamp(c, S, x + gauss()*S*0.0025, y + gauss()*S*0.0025, S*r*(0.75 + rnd()*0.5), (0.5 + rnd()*0.5)*(1 - fade*i/m));
      }
      return [x, y];
    };
    const towns = [], roads = [];
    for(let n = 0; n < 5; n++) towns.push(make(512, (c, S) => {      // a town: a thick centre, lamps thinning outward, its roads running out to smaller places
      c.globalCompositeOperation = 'lighter';
      const big = n < 3, cx = S/2 + gauss()*S*0.02, cy = S/2 + gauss()*S*0.02, sp = S*(big ? 0.060 : 0.036);
      stormsBlob(c, cx, cy, S*(big ? 0.40 : 0.27), '255,166,76', big ? '0.17' : '0.11');     // the haze of light over it
      stormsBlob(c, cx, cy, sp*1.9, '255,190,112', big ? '0.44' : '0.26');                    // the centre, where the lamps run together
      cluster(c, S, cx, cy, big ? 150 + Math.floor(rnd()*70) : 46 + Math.floor(rnd()*30), sp, 0.0040, 0.0075);
      cluster(c, S, cx, cy, big ? 110 + Math.floor(rnd()*50) : 36 + Math.floor(rnd()*20), sp*2.1, 0.0034, 0.0060);
      const ways = big ? 4 + Math.floor(rnd()*3) : 2 + Math.floor(rnd()*2), turn = rnd()*TWO;
      for(let j = 0; j < ways; j++){
        const dir = turn + j*TWO/ways + (rnd() - 0.5)*0.7, len = S*(0.20 + rnd()*0.20);
        const end = way(c, S, cx + Math.cos(dir)*sp*0.8, cy + Math.sin(dir)*sp*0.8, dir, len, 0.0048, 0.45);
        if(rnd() < 0.7){ c.globalAlpha = 1; stormsBlob(c, end[0], end[1], S*0.05, '255,170,80', '0.10'); cluster(c, S, end[0], end[1], 12 + Math.floor(rnd()*16), S*0.016, 0.0036, 0.0062); }
      }
      c.globalAlpha = 1;
    }));
    for(let n = 0; n < 4; n++) roads.push(make(512, (c, S) => {      // a road or a coast: a long chain of lamps, a village or two along it
      c.globalCompositeOperation = 'lighter';
      let x = S*0.10, y = S*(0.3 + rnd()*0.4), dir = (rnd() - 0.5)*0.5;
      for(let leg = 0; leg < 3; leg++){
        const end = way(c, S, x, y, dir, S*0.26, 0.0052, 0);
        dir = Math.atan2(end[1] - y, end[0] - x)*0.6 + (rnd() - 0.5)*0.5; x = end[0]; y = end[1];
        if(rnd() < 0.55){ c.globalAlpha = 1; stormsBlob(c, x, y, S*0.045, '255,170,80', '0.09'); cluster(c, S, x, y, 10 + Math.floor(rnd()*14), S*0.014, 0.0036, 0.0062); }
      }
      c.globalAlpha = 1;
    }));
    // The lightning's two stencils. A flash is a piece of its own cloud, lit:
    // `mask` is how far the light carries (all of it at the middle, none at the
    // rim), `core` the hot heart of it, a pale violet-white going out to violet.
    const P = STORMS.FLASH_PX, mask = doc.createElement('canvas'), core = doc.createElement('canvas');
    mask.width = mask.height = core.width = core.height = P;
    let c = mask.getContext('2d'), g = c.createRadialGradient(P/2, P/2, 0, P/2, P/2, P/2);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.35, 'rgba(0,0,0,0.72)'); g.addColorStop(0.7, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, P, P);
    c = core.getContext('2d'); c.globalCompositeOperation = 'lighter';
    const hot = (x, y, r, a) => {
      const h = c.createRadialGradient(x, y, 0, x, y, r);
      h.addColorStop(0, 'rgba(214,204,255,' + (a*0.82).toFixed(3) + ')'); h.addColorStop(0.3, 'rgba(176,160,255,' + (a*0.55).toFixed(3) + ')');   // (its heart a pale violet: never white, however many lights lie on one another)
      h.addColorStop(0.65, 'rgba(112,96,236,' + (a*0.16).toFixed(3) + ')'); h.addColorStop(1, 'rgba(96,80,220,0)');
      c.fillStyle = h; c.fillRect(x - r, y - r, r*2, r*2);
    };
    hot(P/2, P/2, P*0.47, 0.95); hot(P*0.40, P*0.55, P*0.22, 0.50); hot(P*0.60, P*0.44, P*0.18, 0.45);
    // The sprite: a jellyfish of violet light, soft all through. A few bright
    // columns side by side in a haze of their own, a plume above them, and
    // tendrils hanging from each that thin out toward the storm.
    const sprite = doc.createElement('canvas'); sprite.width = 256; sprite.height = 320;
    c = sprite.getContext('2d'); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    stormsBlob(c, 128, 122, 122, '136,60,255', 0.30);
    stormsBlob(c, 128, 112, 78, '190,96,255', 0.30);
    stormsBlob(c, 128, 62, 74, '255,70,132', 0.13);          // its crown, a rose red, as a real sprite's is: it goes over into the violet below
    const strand = (x0, y0, x1, y1, w, top, end) => {         // one thread of it, wandering a little, fading along its length
      const s = c.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, top); s.addColorStop(1, end);
      c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0);
      for(let i = 1; i <= 8; i++){ const u = i/8; c.lineTo(x0 + (x1 - x0)*u + gauss()*2.4, y0 + (y1 - y0)*u); }
      c.stroke();
    };
    for(let i = 0; i < 5; i++){
      const u = (i - 2)/2, x = 128 + u*56 + gauss()*5, top = 74 + Math.abs(u)*22 + rnd()*10, len = 96 - Math.abs(u)*26 + rnd()*14, lit = 1 - Math.abs(u)*0.3;
      for(let j = 0; j < 7; j++){                           // a column: brightest near its head, narrowing down
        const v = j/6, r = 25 - v*13;
        stormsBlob(c, x + gauss()*2.5, top + v*len, r, v < 0.5 ? '226,150,255' : '176,140,255', ((0.30 - v*0.16)*lit).toFixed(3));
      }
      stormsBlob(c, x, top + len*0.12, 11, '250,226,255', (0.34*lit).toFixed(3));
      for(let j = 0; j < 3; j++){                           // its tendrils, fanning a little
        const x0 = x + (j - 1)*7 + gauss()*2, x1 = x0 + u*20 + (j - 1)*9 + gauss()*5, y0 = top + len*0.7, y1 = 252 + rnd()*60 - Math.abs(u)*30;
        strand(x0, y0, x1, y1, 7, 'rgba(170,120,255,' + (0.16*lit).toFixed(3) + ')', 'rgba(110,104,255,0)');
        strand(x0, y0, x1, y1, 2.2, 'rgba(214,180,255,' + ((0.34 + rnd()*0.2)*lit).toFixed(3) + ')', 'rgba(120,116,255,0)');
      }
      for(let j = 0; j < 4; j++){                           // and the plume over it
        const v = j/3; stormsBlob(c, x + u*v*14 + gauss()*3, top - 6 - v*44, 17 - v*5, v < 0.34 ? '214,92,236' : '255,92,164', ((0.18 - v*0.10)*lit).toFixed(3));
      }
    }
    return { clouds, sheets, towns, roads, mask, core, sprite };
  }
  // The pictures, the stars and the ground's islands, for this screen. Called
  // when the scene is first drawn (not at load: see stormsFree), and again
  // after a settled change of size.
  function stormsBake(){
    const t0 = performance.now();
    const G = stormsGeometry(), { W, H, tall, mn, R, F } = G, S = G.sky;
    const rnd = mulberry32(storms.seed);
    const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2)/1.15;
    const dpr = fr.full;

    // ---- the sky: the Milky Way, one tall picture whose top and bottom match ----
    // Across the picture is across the band; t runs down it, 0 to 1, and comes round.
    const padB = mn*0.10, pw = S.w*3.4 + padB*2, ph = Math.round(Math.max(H*0.9, 420));
    const sk = Math.min(dpr, Math.sqrt(STORMS.SKY_PX/(pw*ph)));
    const sky = storms.sky || doc.createElement('canvas');
    sky.width = Math.max(2, Math.round(pw*sk)); sky.height = Math.max(2, Math.round(ph*sk));
    let c = sky.getContext('2d');
    const TWO = Math.PI*2;
    const wander = t => S.w*0.20*Math.sin(TWO*t + 0.7);                              // the band's middle strays a little from side to side
    const girth = t => S.w*(0.74 + 0.30*Math.sin(TWO*t + 1.9) + 0.14*Math.sin(TWO*2*t + 0.4));   // and it is wider in places
    const onBand = (t, off) => ({ x: pw/2 + wander(t) + off, y: ph*t });
    // The haze is some six hundred faint lights added together. Added as
    // numbers, on a small grid, and only then turned into a picture: laid over
    // each other on a canvas, each one's rounding shows, and the sum came out
    // with a fine mesh across it. It is soft, so a small grid loses nothing.
    // (Down the picture the grid comes round: what runs off the bottom lands at the top.)
    const hs = Math.min(1, 340/Math.max(pw, ph)), hnx = Math.max(2, Math.round(pw*hs)), hny = Math.max(2, Math.round(ph*hs)), hsy = hny/ph, acc = new Float32Array(hnx*hny*3);
    const light = (x, y, r, rgb, alpha) => {              // x, y in the picture, in screen points
      const cx = x*hs, cy = y*hsy, rr = Math.max(1, r*hs);
      const x0 = Math.max(0, Math.floor(cx - rr)), x1 = Math.min(hnx - 1, Math.ceil(cx + rr));
      for(let yy = Math.floor(cy - rr); yy <= Math.ceil(cy + rr); yy++){
        const row = ((yy % hny) + hny) % hny;
        for(let xx = x0; xx <= x1; xx++){
          const d = Math.hypot(xx + 0.5 - cx, yy + 0.5 - cy)/rr;
          if(d >= 1) continue;
          const k = alpha*(1 - d), i = (row*hnx + xx)*3;
          acc[i] += rgb[0]*k; acc[i + 1] += rgb[1]*k; acc[i + 2] += rgb[2]*k;
        }
      }
    };
    const HAZE = [[60, 70, 200], [105, 75, 215], [150, 80, 205]];   // violet and indigo
    for(let i = 0; i < 560; i++){
      const t = rnd(), q = onBand(t, gauss()*girth(t)), k = rnd();
      light(q.x, q.y, mn*(0.05 + rnd()*0.12), HAZE[k < 0.4 ? 0 : k < 0.75 ? 1 : 2], 0.014 + rnd()*0.020);
    }
    for(let i = 0; i < 100; i++){                          // its paler heart
      const q = onBand(rnd(), gauss()*S.w*0.30);
      light(q.x, q.y, mn*(0.02 + rnd()*0.05), [215, 195, 255], 0.014 + rnd()*0.020);
    }
    const small = doc.createElement('canvas'); small.width = hnx; small.height = hny;
    const sc2 = small.getContext('2d'), img = sc2.createImageData(hnx, hny), px = img.data;
    for(let i = 0, j = 0; i < acc.length; i += 3, j += 4){
      const n = rnd() - 0.5;                               // a grain's worth of noise, so the soft slopes don't band
      px[j] = Math.max(0, Math.min(255, acc[i] + n)); px[j + 1] = Math.max(0, Math.min(255, acc[i + 1] + n)); px[j + 2] = Math.max(0, Math.min(255, acc[i + 2] + n)); px[j + 3] = 255;
    }
    sc2.putImageData(img, 0, 0);
    // Up to the picture's size (in two steps: one big step shows its lattice).
    // Drawn three times, a whole picture apart, so the smoothing at the top
    // edge reads what is really next to it: the bottom.
    const upscale = (src, dst, dw, dh) => { for(const dy of [-dh, 0, dh]) dst.drawImage(src, 0, dy, dw, dh); };
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.fillStyle = '#000'; c.fillRect(0, 0, sky.width, sky.height);
    if(sky.width > hnx*2.2){
      const mid = doc.createElement('canvas'); mid.width = hnx*2; mid.height = hny*2;
      const mc = mid.getContext('2d'); mc.imageSmoothingQuality = 'high'; upscale(small, mc, mid.width, mid.height);
      upscale(mid, c, sky.width, sky.height);
      mid.width = mid.height = 0;
    }else upscale(small, c, sky.width, sky.height);
    small.width = small.height = 0;                        // the working copies, given back at once
    c.setTransform(sk, 0, 0, sk, 0, 0);                    // from here drawn in screen points
    const dust = tall ? STORMS.DUST_TALL : STORMS.DUST_WIDE;
    for(let i = 0; i < dust; i++){                         // the finest stars, inside the band
      const t = rnd(), q = onBand(t, gauss()*girth(t)*0.95);
      c.fillStyle = 'rgba(' + (rnd() < 0.5 ? '235,225,255' : '190,200,255') + ',' + (0.10 + rnd()*0.35).toFixed(2) + ')';
      const sz = Math.max(0.9, 1.1/sk);                    // never thinner than a pixel of the picture
      c.fillRect(q.x, q.y, sz, sz);
    }
    // two dust lanes winding down it: dark laid over the haze and its stars.
    // (The picture is added to the sky as light, so black in it is simply no light.)
    // Each winds a whole number of times in the picture's height, so it too comes round.
    for(const [turns, phs, amp] of [[2, 0.6, 0.20], [3, 2.4, -0.25]]){
      for(let i = 0; i < 96; i++){
        const t = i/96, q = onBand(t, Math.sin(TWO*turns*t + phs)*S.w*amp + gauss()*S.w*0.05);
        const r = mn*(0.012 + rnd()*0.024), a = 0.34 + rnd()*0.3;
        for(const yy of [q.y - ph, q.y, q.y + ph]){
          if(yy < -r*2.5 || yy > ph + r*2.5) continue;
          c.save(); c.translate(q.x, yy); c.scale(1, 2.4);
          const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
          g.addColorStop(0, 'rgba(0,0,0,' + a.toFixed(2) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g; c.fillRect(-r, -r, r*2, r*2); c.restore();
        }
      }
    }
    // and its two sides fade to nothing, so no straight edge ever stands in the sky
    for(const [x0, x1] of [[0, padB], [pw, pw - padB]]){
      const g = c.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(Math.min(x0, x1), 0, padB, ph);
    }

    // ---- the stars: how far round the sky's turn (ph), how far to the side (tl), a tint, a weight ----
    // Spread round the whole turn, so the screen holds about the same number
    // at any moment; three in ten keep to the Milky Way.
    const onScreen = tall ? STORMS.STARS_TALL : STORMS.STARS_WIDE;
    const total = Math.min(STORMS.STARS_MAX, Math.round(onScreen*1.05*TWO/(G.apex.y/F)));
    const TW = STORMS.TWINKLE_GROUPS, kinds = [];           // 3 tints × faint / bright, each in TW twinkling groups
    for(let i = 0; i < 6*TW; i++) kinds.push([]);
    const big = [];
    for(let i = 0; i < total; i++){
      const inBand = rnd() < 0.3;
      const star = { ph: rnd()*TWO, tl: inBand ? gauss()*S.w*0.85/F : (rnd()*2 - 1)*S.tanLam, k: 0.85 + rnd()*0.3 };
      const tint = rnd(), ti = tint < 0.62 ? 0 : tint < 0.86 ? 1 : 2;
      if(rnd() < 0.03) big.push(Object.assign(star, { ti, tw: rnd()*6.28 }));
      else kinds[(ti*2 + (rnd() < 0.45 ? 1 : 0))*TW + Math.floor(rnd()*TW)].push(star);
    }
    storms.stars = { kinds, big };
    if(!storms.bigSprite) storms.bigSprite = [[255,255,255], [180,200,255], [225,205,255]].map(rgb => tools.glowSprite(rgb[0], rgb[1], rgb[2]));

    // ---- the ground's islands: where each is in the loop of ground, how far off the track, how big ----
    // Seen from above they are spread evenly along the track, and gathered a
    // little toward its middle, where the ground passes right under us.
    if(!storms.sprites) storms.sprites = stormsSprites(rnd, gauss);
    const SP = storms.sprites, dark = [], lit = [];
    const across = () => (rnd() < 0.5 ? -1 : 1)*Math.pow(rnd(), 1.6)*G.xMax;
    const pick = list => list[Math.floor(rnd()*list.length)];
    for(let i = 0; i < STORMS.DECKS; i++) dark.push({ at: rnd(), X: across(), size: 0.020 + rnd()*0.012, spr: pick(SP.sheets), spin: rnd()*TWO, a: 0.30 + rnd()*0.18 });
    for(let i = 0; i < STORMS.CLOUDS; i++) dark.push({ at: rnd(), X: across(), size: 0.008 + rnd()*0.009, spr: pick(SP.clouds), spin: rnd()*TWO, a: 0.55 + rnd()*0.35 });
    // Cloud stands above the ground and nearer to us, so it goes by faster
    // than the towns under it: the bigger the field, the taller, the faster.
    // (`fast` is an island's pace over the ground; towns and roads have none: 1.)
    for(let i = 0; i < dark.length; i++){
      const it = dark[i];
      it.fast = 1 + (i < STORMS.DECKS ? STORMS.DECK_LIFT : STORMS.CLOUD_LIFT[0] + (STORMS.CLOUD_LIFT[1] - STORMS.CLOUD_LIFT[0])*clamp01((it.size - 0.008)/0.009));
    }
    for(let i = 0; i < STORMS.ROADS; i++) lit.push({ at: rnd(), X: across(), size: 0.017 + rnd()*0.012, spr: pick(SP.roads), spin: rnd()*TWO, a: 0.7 + rnd()*0.3 });
    for(let i = 0; i < STORMS.TOWNS; i++) lit.push({ at: rnd(), X: across(), size: 0.013 + rnd()*0.018, spr: pick(SP.towns), spin: rnd()*TWO, a: 0.75 + rnd()*0.25 });
    for(const it of dark) if(it.spr.storm){ it.size *= 1.25; it.a = Math.min(1, it.a + 0.12); }     // a storm cell stands bigger and thicker than a field
    for(const it of lit){ it.twr = 1.6 + rnd()*3.4; it.twp = rnd()*TWO; }                           // each town's own slow waver (see CITY_TWINKLE)
    storms.isles = { dark, lit };

    // The gradients a frame fills with, built here, in screen coordinates, never per frame.
    // The dark behind the sky, and the falling-away at the edges:
    const bg = gradCtx.createLinearGradient(0, 0, 0, G.apex.y);
    bg.addColorStop(0, '#010206'); bg.addColorStop(0.55, '#04051a'); bg.addColorStop(1, '#0d0620');
    const vig = gradCtx.createRadialGradient(W/2, H*0.5, mn*0.35, W/2, H*0.5, Math.hypot(W, H)*0.62);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.55)');
    // The ground's own dark, rings about the Earth's centre: solid up to the limb, nothing past it.
    const DEPTH = H*STORMS.DEPTH, rim = DEPTH/(DEPTH + 1.2), gx = G.C.x, gy = G.C.y;
    const ground = gradCtx.createRadialGradient(gx, gy, R - DEPTH, gx, gy, R + 1.2);
    ground.addColorStop(0, '#040305'); ground.addColorStop(0.5*rim, '#0a0808'); ground.addColorStop(0.8*rim, '#130e0a');
    ground.addColorStop(0.93*rim, '#1b140d'); ground.addColorStop(rim, '#241b11'); ground.addColorStop(1, 'rgba(36,27,17,0)');
    // And the air over it, laid on after the islands so the far ones sink into it:
    // an olive-tan veil thickening toward the limb, the limb itself pale.
    const haze = gradCtx.createRadialGradient(gx, gy, R - DEPTH, gx, gy, R + 1.2);
    haze.addColorStop(0, 'rgba(70,58,36,0)'); haze.addColorStop(0.80*rim, 'rgba(70,58,36,0)'); haze.addColorStop(0.91*rim, 'rgba(84,72,46,0.42)');
    haze.addColorStop(0.965*rim, 'rgba(126,112,76,0.74)'); haze.addColorStop(0.992*rim, 'rgba(190,180,134,0.92)'); haze.addColorStop(rim, 'rgba(238,232,194,1)');
    haze.addColorStop(1, 'rgba(238,232,194,0)');
    // The airglow: rings from the limb outward. A warm edge on the limb itself,
    // the thin green line just above it, a dark gap, then well above it the dim
    // rose glow, going over into the scene's violet and out. Added to the sky
    // as light, so the stars and the Milky Way show through it.
    const glowH = H*(tall ? STORMS.GLOW_TALL : STORMS.GLOW_WIDE);
    const glow = gradCtx.createRadialGradient(gx, gy, R, gx, gy, R + glowH);
    glow.addColorStop(0.000, 'rgba(255,240,180,0.55)');
    glow.addColorStop(0.011, 'rgba(158,255,190,0.95)');
    glow.addColorStop(0.028, 'rgba(90,215,150,0.30)');
    glow.addColorStop(0.070, 'rgba(60,70,60,0.08)');
    glow.addColorStop(0.220, 'rgba(196,36,60,0.22)');
    glow.addColorStop(0.420, 'rgba(210,42,76,0.34)');
    glow.addColorStop(0.660, 'rgba(165,42,118,0.21)');
    glow.addColorStop(1.000, 'rgba(70,34,150,0)');
    // The same again, taller and softer, for the voice to lay over it: the
    // rose reaching higher and going over to magenta and violet sooner.
    const wideH = glowH*STORMS.VOICE_REACH;
    const wide = gradCtx.createRadialGradient(gx, gy, R, gx, gy, R + wideH);
    wide.addColorStop(0.000, 'rgba(255,240,180,0.10)');
    wide.addColorStop(0.007, 'rgba(158,255,190,0.34)');
    wide.addColorStop(0.018, 'rgba(90,215,150,0.14)');
    wide.addColorStop(0.050, 'rgba(70,60,70,0.05)');
    wide.addColorStop(0.170, 'rgba(200,40,72,0.20)');
    wide.addColorStop(0.360, 'rgba(212,48,100,0.30)');
    wide.addColorStop(0.620, 'rgba(168,48,144,0.20)');
    wide.addColorStop(1.000, 'rgba(80,40,170,0)');
    // the strip of screen it can touch: from its top over the apex down to where the limb leaves the screen
    const edge = Math.max(G.apex.x, W - G.apex.x), glowTop = Math.max(0, G.apex.y - glowH - 2);
    const limbLow = Math.min(H, gy - Math.sqrt(Math.max(0, R*R - edge*edge)) + 3);
    Object.assign(storms, { geo: G, sky, bgGrad: bg, vigGrad: vig, groundGrad: ground, hazeGrad: haze, glowGrad: glow, glowTop, glowBottom: limbLow,
                            glowWide: wide, glowWideTop: Math.max(0, G.apex.y - wideH - 2),
                            skyW: pw, skyH: ph });
    stormsStationBake(G, dpr);
    stormsSunBake(G); stormsAuroraBake();
    storms.bakeMs = performance.now() - t0;
  }
  // Painted while nothing else is going on, soon after the page loads.
  // ---- The station: the ISS, seen from below ----
  // We ride under it and look ahead, so it hangs along the top of the screen, a
  // little off-centre and cut by the frame: the main truss across, the solar
  // wings coming down toward the horizon (their far pairs going up out of
  // sight), the pale folded radiators either side of the middle, the modules
  // right of the middle running away forward (the Cupola's node and the airlock
  // by the truss, the two side labs at the front, the longer with its porch and
  // small arm, a capsule docked on the forward port), the arm resting along the
  // truss, the gear boxes under it, the dish on its boom, the two short antenna
  // booms and a few thin masts. Near-black, with a thin rim of light along its
  // under-edges from the Earth's glow and a gold glint on the wings' edges; and
  // round, not flat: a soft blue-violet sheen toward the lit side of each part
  // (FORM). A few warm windows are lit aboard, the Cupola's seven panes the
  // largest; their glow is laid over each frame (LAMP), and swells a little
  // with the voice. `dawn` (0 night … 1 sunrise) warms the rim and the glint.
  // The wings carry a gold-copper sheen (WING_GOLD), a satin band that moves
  // over them as they turn, and a soft gold glint runs along one now and then,
  // along all of them at a big moment in the song (WING_GLINT, stormsGlints).
  // The arm moves between three poses (stormsArmPose), slowly, in its own small
  // picture; and four small lights come and go on the modules (NAV). With
  // Reduce Motion the arm rests, the lights are steady and there are no glints.
  // It is drawn as lines and shapes, in a design 1440 wide, and laid out by
  // stormsStationPlan for this screen; the pictures are painted at the
  // screen's own pixels, so nothing is ever stretched and every line is sharp.
  // Two pictures: the wings (painted again as they turn, every few seconds),
  // and the rest over them.
  function stormsStationPlan(G, dpr){
    const k = Math.min(G.tall ? G.W/820 : G.W/1440, G.H*0.42/345);
    const ox = G.tall ? -440*k : (G.W - 1440*k)/2 - 64*k, oy = G.tall ? 10 : -6*k;
    return { k, ox, oy, dpr, m: 4, tall: 345*k + oy,
             hair: Math.max(0.55, 1.12/(k*dpr)),                       // a line one screen pixel wide, or a little more
             vp: [(G.apex.x - ox)/k, (G.apex.y - oy)/k*2.15],          // where the forward lines run to: the horizon ahead, eased so the wings do not crowd the sky
             x0: -ox/k - 90, x1: (G.W - ox)/k + 90 };                  // the truss runs past both edges of the screen
  }
  // The station's parts, for painting on `c`: the shapes both views of it are built from (Above the Storms, and
  // its looking-out view). A round module (hull), a small box, a solar wing or radiator (blanket), a lit window
  // (pane), the Cupola's window, a docked capsule, a length of lattice beam; and the light they are painted in
  // (tone: the sheen on a round part; rim: the light along an edge; gold: the wings' edges). The plan `P` says how:
  // P.hair, a line one screen pixel wide; P.lit, the way the light comes from (the Earth's glow, ahead and below, if
  // not given); P.day, 0 for the night's near-black, up to 1 for a part in full sunlight (white, the wings copper-gold);
  // `dawn`, 0 night … 1 sunrise, warms the rim and the gold.
  function stormsParts(c, P, dawn){
    const hair = P.hair, mix = (a, b) => a + (b - a)*dawn;
    const RIM = Math.round(mix(150, 255)) + ',' + Math.round(mix(166, 216)) + ',' + Math.round(mix(224, 164));
    const rim = a => 'rgba(' + RIM + ',' + (a*STORMS.RIM*mix(1, 1.6)).toFixed(3) + ')';
    const gold = a => 'rgba(255,204,122,' + Math.min(1, a*STORMS.GLINT*mix(1, 1.9)).toFixed(3) + ')';
    // Its form. The light is ahead and below (the Earth's glow on the horizon), so a round part shows a soft
    // sheen coming up toward the side that faces it: still near-black, never brown. `tone` is that sheen
    // (0 the dark side … 1 its fullest; at sunrise a touch fuller and a soft mauve, the gold kept for the rim), and `back` the thin violet the Milky Way lays along the far edge.
    const LIT = [-0.35, 0.94], form = STORMS.FORM;
    const tone = a => { if(P.day){ const d = P.day; return 'rgb(' + Math.round((70 + 172*a)*d) + ',' + Math.round((78 + 166*a)*d) + ',' + Math.round((98 + 150*a)*d) + ')'; } a *= form; return 'rgb(' + Math.round(mix(4 + 32*a, 8 + 52*a)) + ',' + Math.round(mix(5 + 35*a, 8 + 45*a)) + ',' + Math.round(mix(11 + 60*a, 14 + 56*a)) + ')'; };
    const back = a => 'rgba(172,128,255,' + (a*STORMS.RIM*form).toFixed(3) + ')';
    const line = (a, b) => { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); };
    const round = (x, y, w, h, r) => { c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
    c.lineJoin = 'round'; c.lineCap = 'butt';
    // A panel: a solar wing, or (`radiator`) a radiator. It hangs from (ax, ay) and runs `len` along (dx, dy), w0 across
    // (to each side) at its root and w1 at its tip. u runs along it 0..1, v across it -1..1. `turn` is how open it
    // shows (a wing turning shows narrower: it moves the gold's satin band); `aft`: one of the far ones, which carry no glint.
    function blanket(ax, ay, dx, dy, len, w0, w1, turn, aft, radiator){
      const nx = -dy, ny = dx;
      const at = (u, v) => [ax + dx*len*u + nx*(w0 + (w1 - w0)*u)*v, ay + dy*len*u + ny*(w0 + (w1 - w0)*u)*v];
      const quad = (u0, u1, v0, v1) => { c.beginPath(); let p = at(u0, v0); c.moveTo(p[0], p[1]); p = at(u1, v0); c.lineTo(p[0], p[1]); p = at(u1, v1); c.lineTo(p[0], p[1]); p = at(u0, v1); c.lineTo(p[0], p[1]); c.closePath(); };
      if(radiator){
        // pale and folded: an accordion of leaves, each catching the light a little differently
        // (with FORM, each leaf is shaded along itself, one leaning to the light and the next away: the folds show)
        const n = Math.max(6, Math.round(len/13)), warm = mix(1, 1.25);
        const leaf = l => 'rgb(' + Math.round(70*l*warm) + ',' + Math.round(74*l*warm) + ',' + Math.round((92 + 16*form)*l*warm) + ')';
        for(let i = 0; i < n; i++){
          const u0 = 0.03 + 0.97*i/n, u1 = 0.03 + 0.97*(i + 1)/n, far = 1 + form*0.22*(i/n - 0.5);
          quad(u0, u1, -1, 1);
          const a = at(u0, 0), b = at(u1, 0), g = c.createLinearGradient(a[0], a[1], b[0], b[1]), flat = i % 2 ? 0.62 : 1;
          g.addColorStop(0, leaf((flat + form*(i % 2 ? -0.14 : 0.26))*far)); g.addColorStop(1, leaf((flat + form*(i % 2 ? 0.2 : -0.2))*far));
          c.fillStyle = g; c.fill();
        }
        c.strokeStyle = 'rgba(10,12,20,0.9)'; c.lineWidth = hair; c.beginPath(); for(let i = 1; i < n; i++){ const u = 0.03 + 0.97*i/n; line(at(u, -1), at(u, 1)); } c.stroke();
        c.strokeStyle = rim(1.8); c.lineWidth = hair*1.2; c.beginPath(); line(at(0.03, -1), at(1, -1)); line(at(1, -1), at(1, 1)); c.stroke();
        return;
      }
      if(P.panels){ const q0 = at(0.05, -1), q1 = at(1, -1), q2 = at(1, 1), q3 = at(0.05, 1); P.panels.push([q0[0], q0[1], q1[0], q1[1], q2[0], q2[1], q3[0], q3[1], aft ? 1 : 0]); }   // where a solo's light lies on it (stormsHeat)
      // a solar wing: two blankets either side of its mast, a fine grid of cells, a thin gold glint along one edge
      for(const [v0, v1] of [[-1, -0.07], [0.07, 1]]){
        quad(0.05, 1, v0, v1);
        const a = at(0, 0), b = at(1, 0), g = c.createLinearGradient(a[0], a[1], b[0], b[1]);
        if(P.day){ g.addColorStop(0, 'rgb(' + Math.round(128*P.day) + ',' + Math.round(90*P.day) + ',' + Math.round(70*P.day) + ')'); g.addColorStop(1, 'rgb(' + Math.round(176*P.day) + ',' + Math.round(132*P.day) + ',' + Math.round(104*P.day) + ')'); }      // in daylight: copper, not dark glass
        else {
          g.addColorStop(0, 'rgb(' + Math.round(mix(6, 13)) + ',' + Math.round(mix(7, 14)) + ',' + Math.round(mix(15, 26)) + ')');
          g.addColorStop(1, 'rgb(' + Math.round(mix(10, 22)) + ',' + Math.round(mix(13, 26)) + ',' + Math.round(mix(28, 44)) + ')');
        }
        c.fillStyle = g; c.fill();
        c.strokeStyle = P.day ? 'rgba(46,26,20,0.5)' : STORMS.WING_GOLD > 0 ? 'rgba(236,176,104,' + Math.min(1, mix(0.24, 0.34)*STORMS.WING_GOLD).toFixed(3) + ')' : 'rgba(122,138,222,' + mix(0.2, 0.3).toFixed(3) + ')'; c.lineWidth = hair*(P.day ? 1.3 : 0.8); c.beginPath();
        const rows = Math.round(len/6.5); for(let i = 1; i < rows; i++){ const u = 0.05 + 0.95*i/rows; line(at(u, v0), at(u, v1)); }
        for(let j = 1; j < 4; j++){ const v = v0 + (v1 - v0)*j/4; line(at(0.05, v), at(1, v)); }
        c.stroke();
        c.strokeStyle = rim(1.1); c.lineWidth = hair; c.beginPath(); line(at(1, v0), at(1, v1)); c.stroke();
      }
      if(STORMS.WING_GOLD > 0){                               // gold foil: a satin band of gold-copper across the blanket, moving over it as the wing turns
        const wg = STORMS.WING_GOLD*mix(1, 1.35)*(P.day ? 1.5 : 1), [lo, hi] = STORMS.WING_OPEN, mid = 0.3 + 0.42*clamp01((turn - lo*0.82)/(hi - lo*0.82 || 1));
        quad(0.05, 1, -1, 1);
        const s0 = at(0.05, -1), s1 = at(1, 1), vg = c.createLinearGradient(s0[0], s0[1], s1[0], s1[1]);
        const band = (o, r, g2, b, a) => vg.addColorStop(clamp01(o), 'rgba(' + r + ',' + g2 + ',' + b + ',' + Math.min(1, a*wg).toFixed(3) + ')');
        band(0, 196, 118, 58, 0.07); band(mid - 0.22, 214, 138, 66, 0.14); band(mid, 255, 196, 112, 0.36); band(mid + 0.2, 226, 148, 74, 0.17); band(1, 188, 112, 56, 0.08);
        c.fillStyle = vg; c.fill();
      } else if(!aft && form > 0){                             // glass: the far half of a forward wing takes a little of the sky's violet
        quad(0.05, 1, -1, 1);
        const s0 = at(0.3, 0), s1 = at(1, 0), vg = c.createLinearGradient(s0[0], s0[1], s1[0], s1[1]);
        vg.addColorStop(0, 'rgba(124,98,236,0)'); vg.addColorStop(0.7, 'rgba(124,98,236,' + (0.10*form).toFixed(3) + ')'); vg.addColorStop(1, 'rgba(140,116,244,' + (0.17*form).toFixed(3) + ')');
        c.fillStyle = vg; c.fill();
      }
      if(!aft && P.edges){ const e0 = at(0.05, -1), e1 = at(1, -1); P.edges.push([e0[0], e0[1], e1[0], e1[1]]); }     // where a glint runs: its bright edge
      if(dawn > 0.01){                                        // the wing catches the sunrise: a soft warm sheen in from its lit edge, never a sharp light
        quad(0.05, 1, -1, 1);
        const e0 = at(0.5, -1), e1 = at(0.5, 1), sg = c.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
        sg.addColorStop(0, 'rgba(255,206,132,' + (0.20*dawn).toFixed(3) + ')'); sg.addColorStop(0.55, 'rgba(255,190,120,' + (0.06*dawn).toFixed(3) + ')'); sg.addColorStop(1, 'rgba(255,190,120,0)');
        c.fillStyle = sg; c.fill();
      }
      c.strokeStyle = 'rgba(150,160,200,0.4)'; c.lineWidth = hair*1.3; c.beginPath(); line(at(0, 0), at(1.03, 0)); c.stroke();
      for(const [v, sh] of [[-1, 1], [1, 0.4]]){
        const e0 = at(0.05, v), e1 = at(1, v), g = c.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
        g.addColorStop(0, gold(0)); g.addColorStop(0.2, gold(sh)); g.addColorStop(0.75, gold(sh*0.55)); g.addColorStop(1, gold(sh*0.15));
        c.strokeStyle = g; c.lineWidth = hair*1.5; c.beginPath(); line(e0, e1); c.stroke();
      }
    }
    // A hull: a module seen from below, lying along `dir`, r0 across at its near end and r1 at its far one (a cone
    // when they differ). Round: dark on its far side, the sheen coming up toward its lit side, the rim of light
    // along that edge and round its far end (`open`: that end is joined to something), a thin violet along the other.
    function hull(p, dir, len, r0, r1, rings, open){
      c.save(); c.translate(p[0], p[1]); c.rotate(Math.atan2(dir[1], dir[0]));
      { const L = P.lit || LIT; if(dir[0]*L[1] - dir[1]*L[0] < 0) c.scale(1, -1); }   // its lit side is the one toward the glow
      const R = Math.max(r0, r1), q = r0 === r1 ? r0*0.36 : 0, g = c.createLinearGradient(0, -R, 0, R);
      g.addColorStop(0, tone(0.16)); g.addColorStop(0.14, tone(0)); g.addColorStop(0.48, tone(0.07)); g.addColorStop(0.76, tone(0.52)); g.addColorStop(0.9, tone(1)); g.addColorStop(1, tone(0.5));
      c.beginPath();
      if(q){ if(c.roundRect) c.roundRect(0, -r0, len, r0*2, q); else c.rect(0, -r0, len, r0*2); }
      else { c.moveTo(0, -r0); c.lineTo(len, -r1); c.lineTo(len, r1); c.lineTo(0, r0); c.closePath(); }
      c.fillStyle = g; c.fill();
      for(let i = 1; i <= rings; i++){                              // its rings: a seam across, catching the light where the sheen is
        const xx = len*i/(rings + 1), rr = r0 + (r1 - r0)*xx/len;
        c.strokeStyle = P.day ? 'rgba(34,44,74,0.34)' : 'rgba(120,130,170,0.16)'; c.lineWidth = hair*0.8; c.beginPath(); c.moveTo(xx, -rr); c.lineTo(xx, rr); c.stroke();
        c.strokeStyle = rim(0.7*form); c.beginPath(); c.moveTo(xx, rr*0.5); c.lineTo(xx, rr); c.stroke();
      }
      c.strokeStyle = back(0.5); c.lineWidth = hair; c.beginPath(); c.moveTo(q, -r0); c.lineTo(len - q, -r1); c.stroke();
      c.strokeStyle = rim(1.7); c.lineWidth = hair*1.3; c.beginPath(); c.moveTo(q, r0); c.lineTo(len - q, r1);
      if(!open){ if(q) c.arcTo(len, r1, len, r1 - q, q); c.lineTo(len, -r1*0.3); }
      c.stroke();
      c.restore();
    }
    // a small box: gear on the truss, a payload on a porch. Dark, the sheen low on it, the rim along its under-edge.
    function box(x, y, w, h, lift){
      const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, tone(0.05)); g.addColorStop(1, tone(lift));
      c.fillStyle = g; c.fillRect(x, y, w, h);
      c.strokeStyle = rim(1.3); c.lineWidth = hair; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w, y + h); c.stroke();
    }
    // a round window, lit from inside (its glow is laid over it each frame: it is noted in `lamps`)
    function pane(p, r, glow, lamps){
      const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, 'rgba(255,236,200,0.95)'); g.addColorStop(1, 'rgba(255,190,112,0.8)');
      c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI*2); c.fill();
      lamps.push([p[0], p[1], glow, 0.8]);
    }
    // the Cupola's window, seen straight on: six panes round one, at `p`, turned by `ang` (and, seen at a slant, squeezed: sx, sy)
    function cupola(p, ang, sx, sy, glow, lamps){
      const R0 = STORMS_CUPOLA.R, r0 = STORMS_CUPOLA.in, r1 = STORMS_CUPOLA.out, gap = STORMS_CUPOLA.gap;
      c.save(); c.translate(p[0], p[1]); c.rotate(ang); if(sx !== 1 || sy !== 1) c.scale(sx, sy);
      c.beginPath(); for(let i = 0; i < 6; i++){ const a = i*Math.PI/3 + Math.PI/6; c.lineTo(Math.cos(a)*R0, Math.sin(a)*R0); } c.closePath();
      c.fillStyle = '#04050b'; c.fill(); c.strokeStyle = rim(1.5); c.lineWidth = hair*1.1; c.stroke();
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 9.4); g.addColorStop(0, 'rgba(255,238,204,0.96)'); g.addColorStop(0.5, 'rgba(255,214,150,0.88)'); g.addColorStop(1, 'rgba(255,184,104,0.74)');
      c.fillStyle = g;
      for(let i = 0; i < 6; i++){
        const a0 = i*Math.PI/3 + Math.PI/6 + gap, a1 = (i + 1)*Math.PI/3 + Math.PI/6 - gap;
        c.beginPath(); c.moveTo(Math.cos(a0)*r0, Math.sin(a0)*r0); c.lineTo(Math.cos(a0)*r1, Math.sin(a0)*r1); c.lineTo(Math.cos(a1)*r1, Math.sin(a1)*r1); c.lineTo(Math.cos(a1)*r0, Math.sin(a1)*r0); c.closePath(); c.fill();
      }
      c.beginPath(); c.arc(0, 0, STORMS_CUPOLA.mid, 0, Math.PI*2); c.fill();
      c.restore();
      lamps.push([p[0], p[1], glow, 1]);
    }
    // a visiting capsule, docked nose-in at `p` and lying along `d`: nose, cabin, trunk (`s`: its size; 1 as the station carries it)
    function capsule(p, d, s){
      const on = a => [p[0] + d[0]*a*s, p[1] + d[1]*a*s];
      hull(on(0), d, 8*s, 6.5*s, 11*s, 0, true); hull(on(8), d, 13*s, 11*s, 12.6*s, 0, true); hull(on(21.5), d, 16*s, 12.3*s, 12.3*s, 1);
    }
    // a length of lattice beam from a to b, `half` deep to each side: lit along one edge
    function beam(a, b, half){
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), step = half*2.4;
      c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
      const g = c.createLinearGradient(0, -half, 0, half); g.addColorStop(0, tone(0.04)); g.addColorStop(1, tone(0.42)); c.fillStyle = g; c.fillRect(0, -half, len, half*2);
      c.strokeStyle = P.day ? 'rgba(30,40,70,0.5)' : 'rgba(125,135,178,0.26)'; c.lineWidth = hair*0.8; c.beginPath();
      for(let x = 0; x < len; x += step){ const x2 = Math.min(len, x + step); c.moveTo(x, -half); c.lineTo(x2, half); c.moveTo(x2, -half); c.lineTo(x, half); c.moveTo(x, -half); c.lineTo(x, half); }
      c.stroke();
      c.strokeStyle = rim(2); c.lineWidth = hair*1.4; c.beginPath(); c.moveTo(0, half); c.lineTo(len, half); c.stroke();
      c.restore();
    }
    return { hair, mix, rim, gold, tone, back, form, line, round, blanket, hull, box, pane, cupola, capsule, beam };
  }
  function stormsStationPaint(c, P, part, turns, dawn){
    const K = stormsParts(c, P, dawn), { hair, rim, tone, back, form, hull, box } = K, VP = P.vp;
    const ty =x => 82 - 14*(x/1440), th = x => 9.5 + 4*(x/1440);     // the truss: its middle line, and half its depth
    const toVP = (x, y) => { const dx = VP[0] - x, dy = VP[1] - y, l = Math.hypot(dx, dy); return [dx/l, dy/l]; };
    // A panel hung from the truss at ax: forward (down the screen, toward the horizon) or aft (up, out of sight).
    function panel(ax, len, half, turn, aft, radiator){
      const ay = ty(ax) + (aft ? -th(ax) : th(ax));
      let [dx, dy] = toVP(ax, ay); if(aft){ dx = -dx; dy = -dy; }
      const w0 = half*turn;
      K.blanket(ax, ay, dx, dy, len, w0, w0*(aft ? 1.14 : 0.8), turn, aft, radiator);
    }
    if(part === 'arm'){
      // The arm: three booms from its cart on the truss, each at its own angle (P.armPose), so it can move between poses.
      const A = STORMS_ARM, pts = [[A.base, ty(A.base) + th(A.base)]];
      for(let i = 0; i < 3; i++){ const q = pts[i], an = P.armPose[i]; pts.push([q[0] + Math.cos(an)*A.len[i], q[1] + Math.sin(an)*A.len[i]]); }
      c.strokeStyle = '#080a13'; c.lineWidth = 4.4; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
      c.strokeStyle = rim(1.6); c.lineWidth = hair*1.2; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1] + 2.4) : c.moveTo(p[0], p[1] + 2.4)); c.stroke();
      for(const p of pts.slice(1)){ c.beginPath(); c.arc(p[0], p[1], 4.2, 0, Math.PI*2); c.fillStyle = '#0a0c16'; c.fill(); c.strokeStyle = rim(1.4); c.lineWidth = hair; c.stroke(); }
      c.lineCap = 'butt';
      return;
    }
    if(part === 'wings'){
      // each end of the truss carries two wings forward and two aft; the outer of a pair shows a little narrower
      const [tl, tr] = turns;
      P.edges = []; P.panels = [];
      for(const [ax, len, t] of [[150, 150, tl*0.82], [252, 150, tl], [1192, 150, tr], [1296, 150, tr*0.82]]) panel(ax, len, 31, t, true);
      for(const [ax, len, t] of [[150, 268, tl*0.82], [252, 252, tl], [1192, 252, tr], [1296, 268, tr*0.82]]) panel(ax, len, 31, t, false);
      return;
    }
    // the radiators: three leaves each side of the middle
    for(const ax of [468, 497, 526, 1034, 1063, 1092]) panel(ax, 128, 10.5, 1, false, true);
    // the main truss: a lattice beam across the top, lit along its under-edge, darker toward its top
    const x0 = P.x0, x1 = P.x1;
    c.beginPath(); c.moveTo(x0, ty(x0) - th(x0)); c.lineTo(x1, ty(x1) - th(x1)); c.lineTo(x1, ty(x1) + th(x1)); c.lineTo(x0, ty(x0) + th(x0)); c.closePath();
    { const g = c.createLinearGradient(720 - 0.117, ty(720) - 12, 720 + 0.117, ty(720) + 12);          // across the beam, square to its slope
      g.addColorStop(0, '#03040a'); g.addColorStop(0.55, tone(0.04)); g.addColorStop(1, tone(0.42)); c.fillStyle = g; c.fill(); }
    c.strokeStyle = 'rgba(125,135,178,0.2)'; c.lineWidth = hair*0.8; c.beginPath();
    for(let x = Math.floor(x0/24)*24; x < x1; x += 24){ c.moveTo(x, ty(x) - th(x)); c.lineTo(x + 24, ty(x + 24) + th(x + 24)); c.moveTo(x + 24, ty(x + 24) - th(x + 24)); c.lineTo(x, ty(x) + th(x)); c.moveTo(x, ty(x) - th(x)); c.lineTo(x, ty(x) + th(x)); }
    c.stroke();
    if(form > 0){                                              // its two long rails, just seen
      c.strokeStyle = 'rgba(132,140,190,' + (0.17*form).toFixed(3) + ')'; c.lineWidth = hair; c.beginPath();
      for(const v of [-0.45, 0.45]){ c.moveTo(x0, ty(x0) + th(x0)*v); c.lineTo(x1, ty(x1) + th(x1)*v); }
      c.stroke();
      // and the gear that rides under it: battery and pump boxes, the cart the arm stands on
      for(const [x, w, h, lift] of [[306, 26, 9, 0.6], [364, 15, 6.5, 0.4], [426, 18, 8, 0.55], [694, 24, 7, 0.5], [752, 30, 10, 0.6], [796, 13, 6.5, 0.4], [1124, 15, 6.5, 0.4], [1172, 24, 9, 0.6], [1338, 18, 8, 0.5]])
        box(x - w/2, ty(x) + th(x) - 1, w, h, lift);
    }
    c.strokeStyle = rim(2); c.lineWidth = hair*1.4; c.beginPath(); c.moveTo(x0, ty(x0) + th(x0)); c.lineTo(x1, ty(x1) + th(x1)); c.stroke();
    // the joints the wings turn on: a drum end-on, its race ring inside
    for(const x of [205, 1244]){
      const y = ty(x), g = c.createLinearGradient(0, y - 15, 0, y + 15); g.addColorStop(0, '#04050b'); g.addColorStop(0.55, tone(0.06)); g.addColorStop(1, tone(0.62));
      c.beginPath(); c.arc(x, y, 15, 0, Math.PI*2); c.fillStyle = g; c.fill();
      if(form > 0){ c.strokeStyle = 'rgba(132,140,190,' + (0.3*form).toFixed(3) + ')'; c.lineWidth = hair; c.beginPath(); c.arc(x, y, 9.5, 0, Math.PI*2); c.moveTo(x + 3.2, y); c.arc(x, y, 3.2, 0, Math.PI*2); c.stroke(); }
      c.strokeStyle = rim(1.2); c.lineWidth = hair; c.beginPath(); c.arc(x, y, 15, 0.15, Math.PI - 0.15); c.stroke();
    }
    // The modules: right of the middle, running away forward. From the truss: the first node, with the node that
    // carries the Cupola on its left and the airlock on its right; the lab; the front node with the two side labs
    // (the longer one with its porch and small arm); and on the forward port a visiting capsule, nose in.
    // Aboard, a few warm windows: the Cupola's seven panes, the lab's, two at the long lab's end.
    { const mx = 930, my = ty(mx) + th(mx) - 2, d = toVP(mx, my), n = [-d[1], d[0]], lamps = [];
      const on = (a, s) => [mx + d[0]*a + n[0]*s, my + d[1]*a + n[1]*s];          // `a` along the stack from the truss, `s` to its left
      const unit = (x, y) => { const l = Math.hypot(x, y); return [x/l, y/l]; };
      const kd = unit(n[0]*0.98 + d[0]*0.1, n[1]*0.98 + d[1]*0.1), cd = unit(-n[0]*0.98 + d[0]*0.1, -n[1]*0.98 + d[1]*0.1);     // the side labs lean a touch forward
      const pane = (p, r, glow) => K.pane(p, r, glow, lamps);     // a round window, lit from inside
      // the Cupola's node and the airlock, either side of the first node
      hull(on(34, 14), n, 53, 14, 14, 2);
      hull(on(30, -14), [-n[0], -n[1]], 31, 13, 13, 1, true); hull(on(30, -46), [-n[0], -n[1]], 15, 8, 8, 0);
      // the stack, with the collars it is joined by
      hull(on(54, 0), d, 12, 11, 11, 0, true); hull(on(138, 0), d, 12, 11, 11, 0, true);
      hull(on(0, 0), d, 58, 17, 17, 1);
      hull(on(62, 0), d, 80, 17, 17, 3);
      // the two side labs, and what they carry outside
      { const root = on(173, 14), end = [root[0] + kd[0]*84, root[1] + kd[1]*84], pd = [-kd[1], kd[0]];
        hull(root, kd, 84, 16, 16, 3);
        P.tether = [end[0] + kd[0]*41, end[1] + kd[1]*41];                                                 // Lumina's tether clips on at the porch's far end (a wide screen)...
        c.save(); c.translate(end[0] + kd[0]*3, end[1] + kd[1]*3); c.rotate(Math.atan2(kd[1], kd[0]));        // the porch, out in the open (screen-down is -y here)
        c.fillStyle = tone(0.06); c.fillRect(0, -9, 38, 18);
        for(const [x, y, w, h, l] of [[3, -7, 9, 6, 0.6], [15, -7.5, 8, 7, 0.35], [26, -7, 9, 6, 0.5], [6, 1.5, 10, 6, 0.2], [21, 1, 11, 6.5, 0.28]]){ c.fillStyle = tone(l); c.fillRect(x, y, w, h); }
        c.strokeStyle = rim(1.4); c.lineWidth = hair; c.beginPath(); c.moveTo(0, -9); c.lineTo(38, -9); c.lineTo(38, 9); c.stroke();
        c.strokeStyle = back(0.5); c.beginPath(); c.moveTo(0, 9); c.lineTo(38, 9); c.stroke();
        const arm = [[-7, -15], [11, -20.5], [25, -14]];                                                    // its small arm, folded over the porch
        c.strokeStyle = '#080a13'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); arm.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
        c.strokeStyle = rim(1.5); c.lineWidth = hair; c.beginPath(); arm.forEach((q, i) => i ? c.lineTo(q[0], q[1] - 1.4) : c.moveTo(q[0], q[1] - 1.4)); c.stroke();
        for(const q of arm.slice(1)){ c.beginPath(); c.arc(q[0], q[1], 2.3, 0, Math.PI*2); c.fillStyle = '#0a0c16'; c.fill(); c.strokeStyle = rim(1.3); c.stroke(); }
        c.lineCap = 'butt'; c.restore();
        for(const v of [-5, 5]) pane([end[0] - kd[0]*6 + pd[0]*v, end[1] - kd[1]*6 + pd[1]*v], 1.3, 8); }
      { const root = on(173, -14);
        P.tetherTall = [root[0] + cd[0]*68, root[1] + cd[1]*68];                                           // ...or at the other lab's end (a tall one, where the panel is on the left)
        hull(root, cd, 62, 14.5, 14.5, 2);
        c.save(); c.translate(root[0] + cd[0]*63, root[1] + cd[1]*63); c.rotate(Math.atan2(cd[1], cd[0]));
        box(0, 4.5, 5, 6.5, 0.6); c.fillStyle = tone(0.2); c.fillRect(0, -11, 5, 6.5); c.restore(); }
      // the front node over their roots, the docking cone, and the capsule: nose, cabin, trunk
      hull(on(146, 0), d, 54, 17, 17, 1, true);
      hull(on(200, 0), d, 9, 10, 7.5, 0, true);
      K.capsule(on(209.5, 0), d, 1);
      K.cupola(on(34, 46), Math.atan2(n[1], n[0]), 1, 1, 34, lamps);                // the Cupola, looking straight down at us: six panes round one
      pane(on(104, 1), 2, 13);                                   // the lab's window
      P.lamps = lamps;
      // the small lights: red on the left-hand lab's porch, green on the right-hand lab's end, white on the capsule and the airlock. [x, y, colour, when in its turn, how long a turn]
      { const kr = on(173, 14), cr = on(173, -14), q = on(30, -61);
        P.nav = [[kr[0] + kd[0]*125, kr[1] + kd[1]*125, 0, 0, 2.6], [cr[0] + cd[0]*69, cr[1] + cd[1]*69, 1, 1.3, 2.6], [on(247.5, 0)[0], on(247.5, 0)[1], 2, 0.5, 3.4], [q[0], q[1], 2, 2.2, 3.4]]; } }
    // the dish on its boom
    c.strokeStyle = '#090b14'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(838, ty(838) - th(838)); c.lineTo(858, 36); c.stroke();
    c.save(); c.translate(866, 30); c.rotate(-0.55);
    c.beginPath(); c.ellipse(0, 0, 19, 8.5, 0, 0, Math.PI*2); c.fillStyle = '#070912'; c.fill();
    c.strokeStyle = rim(1.8); c.lineWidth = hair*1.2; c.beginPath(); c.ellipse(0, 0, 19, 8.5, 0, 0.1, Math.PI - 0.1); c.stroke();
    c.strokeStyle = 'rgba(150,160,200,0.45)'; c.lineWidth = hair; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -13); c.stroke();
    c.restore();
    // the two short antenna booms under the truss, and a few thin masts over it
    for(const x of [404, 1150]){
      const y0 = ty(x) + th(x);
      c.strokeStyle = '#0a0c15'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y0); c.lineTo(x - 5, y0 + 46); c.stroke();
      c.fillStyle = '#0a0c15'; c.fillRect(x - 11, y0 + 44, 12, 7);
      c.strokeStyle = rim(1.6); c.lineWidth = hair; c.beginPath(); c.moveTo(x - 11, y0 + 51); c.lineTo(x + 1, y0 + 51); c.stroke();
    }
    c.strokeStyle = 'rgba(140,150,190,0.5)'; c.lineWidth = hair; c.beginPath();
    for(const [x, h] of [[330, 40], [600, 26], [1005, 36], [1380, 30]]){ c.moveTo(x, ty(x) - th(x)); c.lineTo(x + 2, ty(x) - th(x) - h); }
    c.stroke();
  }
  // The arm: its cart on the truss, the three booms' lengths, and its poses (each boom's angle, in degrees: 0 points
  // right along the screen, 90 down): at rest along the truss, reaching down, and stretched out toward the Cupola's node.
  // The first is exactly where it was painted before it could move.
  // The Cupola's window: six panes round one. In its own units: the hexagon's corners at R, the six panes from `in`
  // to `out` (each stopping `gap` radians short of the spokes either side), the round one `mid` across. The small
  // picture of it on the station (stormsParts' cupola) and the view from inside it (stormsCupolaPaint) are both drawn from these.
  const STORMS_CUPOLA = { R: 10.6, in: 4.9, out: 9, mid: 3.5, gap: 0.1 };
  const STORMS_ARM = { base: 705, len: [32.37, 78.43, 65.0], poses: [[117.6, 186.03, 190.08], [100, 150, 215], [72, 20, -4]], box: [524, 72, 362, 204] };
  // Where the arm is now. It holds a pose (ARM_HOLD_S), then moves to another,
  // each boom turning the short way through "down" (never up through the truss),
  // eased at both ends. Its clock is the scene's own, which Reduce Motion stops.
  function stormsArmPose(out){
    const A = storms.arm, st = storms.t, H = STORMS.ARM_HOLD_S, rad = Math.PI/180;
    if(!A.to && H[1] > 0 && st >= A.next){
      let k = Math.floor(Math.random()*(STORMS_ARM.poses.length - 1)); if(k >= A.at) k++;
      const far = Math.max(...STORMS_ARM.poses[k].map((d, i) => Math.abs(d - STORMS_ARM.poses[A.at][i])));
      A.to = k + 1; A.t0 = st; A.dur = STORMS.ARM_MOVE_S[0] + STORMS.ARM_MOVE_S[1]*far;
    }
    let u = 0, to = A.at;
    if(A.to){
      to = A.to - 1; u = clamp01((st - A.t0)/A.dur);
      if(u >= 1){ A.at = to; A.to = 0; u = 0; A.next = st + H[0] + Math.random()*(H[1] - H[0]); }
    }
    const e = u*u*u*(u*(u*6 - 15) + 10), a = STORMS_ARM.poses[A.at], b = STORMS_ARM.poses[to];
    for(let i = 0; i < 3; i++) out[i] = (a[i] + (b[i] - a[i])*e)*rad;
    return out;
  }
  // Its own small picture, at the screen's own pixels: painted again only while it moves, or as the sunrise changes its rim.
  function stormsArmLayer(P, dawn){
    const B = STORMS_ARM.box, cv = storms.armPic || (storms.armPic = doc.createElement('canvas'));
    const w = Math.max(2, Math.ceil(B[2]*P.k*P.dpr)), h = Math.max(2, Math.ceil(B[3]*P.k*P.dpr));
    if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    c.setTransform(P.dpr*P.k, 0, 0, P.dpr*P.k, -B[0]*P.k*P.dpr, -B[1]*P.k*P.dpr);
    stormsStationPaint(c, P, 'arm', null, dawn);
    storms.armAt = P.armPose.slice();
  }
  // A glint: a small soft gold light that runs along a wing's bright edge. One
  // now and then; all the wings, one just after another, at a big moment
  // (stormsDrama), a little slower on a calm song. None with Reduce Motion.
  function stormsGlint(edge, at, dur, amp){ if(storms.glints.length < 12) storms.glints.push({ edge, at, dur: dur*1000, amp }); }
  function stormsGlintAll(at){
    const P = storms.down ? storms.cupPlan : storms.out ? storms.outPlan : storms.plan;     // the wings of the view on screen (through the Cupola: its window frames)
    if(reduce || !(STORMS.WING_GLINT > 0) || !P || !P.edges) return;
    const calm = 1 - storms.lively, dur = STORMS.WING_GLINT_S[1]*(1 + calm);
    storms.glints.length = 0;
    for(let i = 0; i < P.edges.length; i++) stormsGlint(i, at + i*90, dur, 1 - 0.35*calm);
  }
  function stormsGlints(now, P, sx, sy){
    const gl = storms.glints, k = P.k, ox = sx + P.m + P.ox, oy = sy + P.m + P.oy;
    ctx.globalCompositeOperation = 'lighter';
    for(let i = gl.length - 1; i >= 0; i--){
      const g = gl[i], u = (now - g.at)/g.dur, E = P.edges[g.edge];
      if(u >= 1 || reduce){ gl.splice(i, 1); continue; }
      if(u < 0 || !E) continue;                               // (not yet; or an edge of the other view's wings, in a dissolve)
      const p = sstep(0, 1, u), x = E[0] + (E[2] - E[0])*p, y = E[1] + (E[3] - E[1])*p, long = 30*k, wide = 7*k;
      ctx.save(); ctx.translate(ox + x*k, oy + y*k); ctx.rotate(Math.atan2(E[3] - E[1], E[2] - E[0]));
      ctx.globalAlpha = Math.min(1, STORMS.WING_GLINT*g.amp*Math.pow(Math.sin(Math.PI*u), 2));
      ctx.drawImage(storms.glintPic, -long, -wide, long*2, wide*2);
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  // One of the two pictures, painted at the screen's own pixels (a margin all round, for the sway).
  function stormsStationLayer(G, P, old, part, turns, dawn){
    const cv = old || doc.createElement('canvas');
    const w = Math.max(2, Math.ceil((G.W + P.m*2)*P.dpr)), h = Math.max(2, Math.ceil((P.tall + P.m)*P.dpr));
    if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    c.setTransform(P.dpr*P.k, 0, 0, P.dpr*P.k, (P.m + P.ox)*P.dpr, (P.m + P.oy)*P.dpr);
    stormsStationPaint(c, P, part, turns, dawn);
    return cv;
  }
  // how open the wings at each end of the truss show now: they turn slowly, to and fro, the two ends out of step
  function stormsWingTurns(out){
    const [lo, hi] = STORMS.WING_OPEN, w = STORMS.WING_TURN_S > 0 ? storms.t*Math.PI*2/STORMS.WING_TURN_S : 0;
    out[0] = lo + (hi - lo)*(0.5 + 0.5*Math.cos(w + 0.6)); out[1] = lo + (hi - lo)*(0.5 + 0.5*Math.cos(w*0.83 + 2.4));
    return out;
  }
  function stormsStationBake(G, dpr){
    if(storms.plan && storms.plan.heatRim) storms.plan.heatRim.width = storms.plan.heatRim.height = 0;   // (the old screen's solo edge, given back)
    const P = stormsStationPlan(G, dpr), turns = stormsWingTurns([0, 0]);
    storms.plan = P; storms.wingsAt = turns; storms.dawn = storms.dawn || 0;
    storms.wings = stormsStationLayer(G, P, storms.wings, 'wings', turns, storms.dawn);
    storms.station = stormsStationLayer(G, P, storms.station, 'body', turns, storms.dawn);
    P.armPose = stormsArmPose([0, 0, 0]); stormsArmLayer(P, storms.dawn);
    if(!storms.glintPic){                                     // the glint, and the three small lights: one small soft picture each
      const dot = (rgb, heart) => { const cv = doc.createElement('canvas'); cv.width = cv.height = 48; const c = cv.getContext('2d'), g = c.createRadialGradient(24, 24, 0, 24, 24, 24);
        g.addColorStop(0, 'rgba(' + heart + ',0.95)'); g.addColorStop(0.16, 'rgba(' + rgb + ',0.7)'); g.addColorStop(0.45, 'rgba(' + rgb + ',0.16)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
        c.fillStyle = g; c.fillRect(0, 0, 48, 48); return cv; };
      storms.glintPic = dot('255,198,116', '255,236,196');
      storms.navPic = [dot('255,72,72', '255,190,180'), dot('84,255,150', '200,255,220'), dot('214,220,255', '255,255,255')];
    }
    if(!storms.lamp){                                         // the glow round a lit window: one small picture, laid over each
      const cv = storms.lamp = doc.createElement('canvas'); cv.width = cv.height = 96;
      const c = cv.getContext('2d'), g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
      g.addColorStop(0, 'rgba(255,206,138,0.62)'); g.addColorStop(0.22, 'rgba(255,186,112,0.26)'); g.addColorStop(0.55, 'rgba(255,170,104,0.07)'); g.addColorStop(1, 'rgba(255,170,104,0)');
      c.fillStyle = g; c.fillRect(0, 0, 96, 96);
    }
  }
  // ---- The sunrise ----
  // Every few minutes the Sun comes up on the horizon ahead and to one side,
  // and goes again: first a thin blue line along the limb, lengthening and
  // brightening; then gold at its heart, and a small glow over it; the
  // station's rim of light and the edges of its wings turn gold with it and
  // the wings take a soft sheen; then all of it back, and night again. It is
  // slow (a third of its time coming, a third going) and it is small: a line
  // on the limb and a glow a hand wide, never the sky. With Reduce Motion the
  // scene's clock stands still, so it never comes.
  // How far up the Sun is now: 0 night … 1 its fullest.
  function stormsDawn(){
    const every = STORMS.SUNRISE_EVERY_S, t = storms.t - STORMS.SUNRISE_FIRST_S;
    if(!(every > 0) || t < 0) return 0;
    const u = (t % every)/STORMS.SUNRISE_S;
    return u >= 1 ? 0 : sstep(0, 0.36, u)*(1 - sstep(0.62, 1, u));
  }
  // Its pictures, for this screen: the line's layers (each a stroke along the
  // limb with its own light, built once) and the glow over its heart.
  function stormsSunBake(G){
    const W = G.W, mn = G.mn, R = G.R, Cx = G.C.x, Cy = G.C.y;
    const a0 = Math.asin(Math.max(-1, Math.min(1, (W*STORMS.SUNRISE_AT[G.tall ? 1 : 0] - Cx)/R))), da = mn*0.5/R;
    const limb = (a, up) => [Cx + (R + up)*Math.sin(a), Cy - (R + up)*Math.cos(a)];
    const heart = limb(a0, 1), layers = [];
    // [how thick, its colour, how much of the full span, how bright, how far above the limb, when in the sunrise it comes and is full]
    for(const [wid, rgb, span, al, up, from, to] of [[mn*0.024, '90,140,255', 1, 0.10, 3, 0, 0.5], [mn*0.008, '120,175,255', 0.9, 0.34, 1.5, 0.04, 0.6],
                                                     [mn*0.0032, '255,214,150', 0.5, 0.9, 1, 0.42, 0.95], [mn*0.0016, '255,250,236', 0.22, 1, 1, 0.62, 1]]){
      const A = limb(a0 - da*span, up), B = limb(a0 + da*span, up), g = gradCtx.createLinearGradient(A[0], 0, B[0], 0), path = new Path2D();
      for(let i = 0; i <= 16; i++) g.addColorStop(i/16, 'rgba(' + rgb + ',' + (al*Math.pow(Math.cos((i/16*2 - 1)*Math.PI/2), 2.2)).toFixed(3) + ')');
      for(let i = 0; i <= 60; i++){ const q = limb(a0 + (i/60*2 - 1)*da*span, up); if(i) path.lineTo(q[0], q[1]); else path.moveTo(q[0], q[1]); }
      layers.push({ wid, g, path, from, to });
    }
    const glow = gradCtx.createRadialGradient(heart[0], heart[1], 0, heart[0], heart[1], mn*0.17);
    glow.addColorStop(0, 'rgba(255,228,176,0.6)'); glow.addColorStop(0.18, 'rgba(255,190,120,0.24)'); glow.addColorStop(0.55, 'rgba(110,150,255,0.07)'); glow.addColorStop(1, 'rgba(90,120,255,0)');
    // And for the ending, when the Sun comes all the way up: its light, much wider.
    const br = mn*0.62, bloom = gradCtx.createRadialGradient(heart[0], heart[1], 0, heart[0], heart[1], br);
    bloom.addColorStop(0, 'rgba(255,246,222,0.95)'); bloom.addColorStop(0.05, 'rgba(255,230,180,0.72)'); bloom.addColorStop(0.16, 'rgba(255,196,128,0.30)');
    bloom.addColorStop(0.42, 'rgba(130,165,255,0.10)'); bloom.addColorStop(1, 'rgba(90,120,255,0)');
    storms.sun = { layers, glow, x: heart[0], y: heart[1], r: mn*0.17, bloom, br };
  }
  // Drawn in the sky, as light, before the Earth goes over it: the limb hides all of it that is below the horizon.
  function stormsSunrise(d){
    const S = storms.sun, lv = STORMS.SUNRISE_LEVEL;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, sstep(0.3, 1, d)*lv);
    ctx.fillStyle = S.glow; ctx.fillRect(S.x - S.r, S.y - S.r, S.r*2, S.r*2);
    for(const L of S.layers){
      const a = sstep(L.from, L.to, d)*lv;
      if(a < 0.004) continue;
      ctx.globalAlpha = Math.min(1, a); ctx.strokeStyle = L.g; ctx.lineWidth = L.wid; ctx.stroke(L.path);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  // ---- The aurora ----
  // A faint curtain standing on the horizon to one side: green at its foot,
  // going over into the scene's violet above. It is made of rays, each one
  // small soft picture laid down; their heights follow two slow waves that
  // run along the curtain, so its folds drift, and the whole of it sways a
  // little, further while the music is loud (storms.loud, which rises and
  // falls over seconds: the curtain never jumps). Its light is always faint
  // and changes only slowly. With Reduce Motion it stands still.
  function stormsAuroraBake(){
    if(storms.ray) return;
    const w = 32, h = 192, ray = doc.createElement('canvas'); ray.width = w; ray.height = h;
    const c = ray.getContext('2d'), g = c.createLinearGradient(0, h, 0, 0);                 // from its foot up
    g.addColorStop(0, 'rgba(110,235,190,0)'); g.addColorStop(0.05, 'rgba(110,235,190,0.95)'); g.addColorStop(0.16, 'rgba(120,205,215,0.70)');
    g.addColorStop(0.42, 'rgba(150,120,255,0.55)'); g.addColorStop(0.75, 'rgba(170,96,255,0.20)'); g.addColorStop(1, 'rgba(175,95,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const m = c.createLinearGradient(0, 0, w, 0);                                           // soft at both sides
    m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.5, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = m; c.fillRect(0, 0, w, h);
    storms.ray = ray;
  }
  function stormsAurora(G, level){
    const A = STORMS.AURORA*(level === undefined ? 1 : level), n = STORMS.AURORA_RAYS;   // (level: the ending thins it as the day comes)
    if(!(A > 0) || !storms.ray) return;
    const span = STORMS.AURORA_SPAN[G.tall ? 1 : 0], x0 = G.W*span[0], x1 = G.W*span[1], t = storms.t;
    const sway = G.mn*STORMS.AURORA_SWAY*(1 + STORMS.AURORA_LOUD*storms.loud), tallest = G.mn*STORMS.AURORA_TALL, wide = (x1 - x0)/n*4.2, M = ctx.getTransform();
    ctx.globalCompositeOperation = 'lighter';
    for(let i = 0; i < n; i++){
      const u = i/(n - 1), ends = Math.pow(Math.sin(Math.PI*u), 1.3);                        // it thins out toward both ends
      const fold = 0.5 + 0.5*Math.sin(u*8.3 + 1.1 + t*0.11), fine = 0.5 + 0.5*Math.sin(u*23 + 0.4 - t*0.17), ray = 0.62 + 0.38*Math.sin(i*2.399 + t*0.07);   // its folds, and each ray's own share
      const x = x0 + (x1 - x0)*u + sway*Math.sin(t*0.23 + u*5.1), dx = x - G.C.x, lim = G.R*G.R - dx*dx;
      if(lim <= 0) continue;
      const tall = tallest*(0.34 + 0.66*fold*(0.45 + 0.55*fine))*ends*(0.8 + 0.2*ray) + 3, lean = 0.22 + 0.10*Math.sin(t*0.19 + u*3.3)*(1 + STORMS.AURORA_LOUD*storms.loud*0.5);
      ctx.globalAlpha = Math.min(1, A*0.5*ends*(0.45 + 0.55*fine)*ray);
      const y = G.C.y - Math.sqrt(lim) + 4;                  // its foot just under the limb, leaning as it climbs (one transform set outright, no save()/restore() per ray)
      ctx.setTransform(M.a, M.b, M.c - M.a*lean, M.d - M.b*lean, M.a*x + M.c*y + M.e, M.b*x + M.d*y + M.f);
      ctx.drawImage(storms.ray, -wide/2, -tall, wide, tall);
    }
    ctx.setTransform(M.a, M.b, M.c, M.d, M.e, M.f);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  // Its pictures (some 30 MB on a phone, 85 on a Mac once all three views have
  // been open) are made when the scene is first drawn, not at load, and given
  // back once it has not been drawn for STORMS_KEEP_MS: coming back costs the
  // bake again (a short pause), as it did once before at load.
  const STORMS_KEEP_MS = 20000;
  let stormsFreeTimer = 0;
  function stormsSeen(now){
    storms.seenAt = now;
    if(!stormsFreeTimer) stormsFreeTimer = setInterval(() => {
      if(doc.hidden || performance.now() - storms.seenAt < STORMS_KEEP_MS) return;   // (a hidden tab draws nothing: not a sign it was left)
      clearInterval(stormsFreeTimer); stormsFreeTimer = 0;
      stormsFree();
    }, 5000);
  }
  function stormsFree(){
    if(!storms.geo) return;
    const gone = c => { if(c && c.width) c.width = c.height = 0; };
    [storms.sky, storms.station, storms.wings, storms.armPic, storms.outPic, storms.cupPic, storms.cupRim].forEach(gone);
    for(const P of [storms.plan, storms.outPlan, storms.cupPlan]) if(P) gone(P.heatRim);
    for(const k of ['dark', 'lit']) for(const it of (storms.isles && storms.isles[k]) || []) if(it.spr){ gone(it.spr.big); gone(it.spr.small); }
    if(storms.sprites) for(const k in storms.sprites) if(storms.sprites[k] instanceof HTMLCanvasElement) gone(storms.sprites[k]);
    // each is made again on the scene's next frame: geo (the whole bake), then a view's own key
    storms.geo = null; storms.sky = storms.station = storms.wings = storms.armPic = storms.armAt = null;
    storms.isles = storms.sprites = storms.stars = storms.sun = storms.ray = null;
    storms.outPic = storms.outPlan = storms.outGrad = null; storms.outKey = ''; storms.dayKey = '';
    storms.cupPic = storms.cupRim = storms.cupPlan = storms.cupGrad = null; storms.cupKey = '';
    storms.sprite = null;
    // ...and the storms it remembered go with them: each points at a cloud whose picture has just been given back, and
    // a stroke on one threw (drawImage of an empty canvas), losing that frame or kick. The clouds are made again as
    // new ones; so are their storms. (A flash's own picture is kept, in the pool, for the next flash.)
    for(const f of storms.flashes) storms.flashPool.push(f.pic);
    storms.flashes.length = 0; storms.cells.length = 0; storms.chain.length = 0;
  }

  // How far a part of the song (the voice, the treble) stands above its own
  // usual level, 0..1. The studio's levels are squeezed (a quiet part and a
  // loud one are not far apart, and a steady hum reads nearly as high as a
  // singer), so the level itself says little: what tells is where it is in its
  // own recent range. `f` keeps its average and how far it usually strays from
  // it, over the last few seconds; a steady part sits at 0.3, a swell rises
  // toward 1, a dip falls to 0, and silence is 0 whatever came before.
  function stormsFollow(f, v, dt){
    // A jump well outside its range (the song starting, a new section) is a
    // new usual level, not one long swell: for a moment the average follows
    // quickly, so the scene swells with the change and then settles into it.
    if(v - f.mean > f.dev*4 + 0.08) f.fast = 1.2;
    f.fast = Math.max(0, (f.fast || 0) - dt);
    f.mean += (v - f.mean)*Math.min(1, dt/(f.fast > 0 ? 0.4 : 6));
    if(!(f.fast > 0)) f.dev += (Math.abs(v - f.mean) - f.dev)*Math.min(1, dt/6);
    return sstep(0.02, 0.12, v)*clamp01(0.3 + 0.9*(v - f.mean)/(f.dev*1.8 + 0.03));
  }

  // Where an island of ground is this frame: how far ahead (th), where on
  // screen (x, y; dx is x from the Earth's middle), and the view's squeeze
  // there (stormsLook). All into stormsAt. False if it is over the horizon.
  const stormsAt = {};
  function stormsSpot(it, G){
    const o = stormsAt;
    let d = (it.at*G.loop - storms.run*(it.fast || 1)) % G.loop; if(d < 0) d += G.loop;   // (storms.run: all the ground gone by; cloud has gone by a little more of it)
    const th = G.thNear + d;
    if(th >= G.thH - 0.0015) return false;                  // over the horizon still
    if(storms.down){                                        // through the Cupola: from straight above. The ground lies flat, the same size everywhere, and glides down the screen
      const D = storms.down;
      o.th = th; o.d = d; o.k = D.K; o.dq = -D.K; o.dk = 0; o.dx = 0; o.q = 0;
      o.x = D.cx + it.X*D.K; o.y = D.y0 - d*D.K;
      return true;
    }
    stormsLook(th, G, o);
    const x = G.apex.x + it.X*o.k, dx = x - G.C.x, lim = G.R*G.R - dx*dx;
    if(lim <= 0) return false;
    o.th = th; o.d = d; o.x = x; o.dx = dx; o.y = G.C.y - Math.sqrt(lim) + o.q;
    return true;
  }
  // The view's squeeze, set on the canvas for an island at that spot: its
  // picture is a view from straight above, and this lays it on the ground
  // (how many screen points a stretch of ground takes across the track, how
  // few along it, and the lean of the lines that run away to the horizon).
  function stormsLay(it, G){
    const o = stormsAt;
    if(storms.down){ ctx.translate(o.x, o.y); ctx.scale(o.k, o.k); ctx.rotate(it.spin); return; }   // from straight above: its picture as it is
    ctx.translate(o.x, o.y); ctx.rotate(Math.asin(o.dx/G.R));   // the limb's own tilt there
    ctx.transform(o.k, 0, -it.X*o.dk, -o.dq, 0, 0);             // across the track; along it, with the lean of the receding lines
    ctx.rotate(it.spin);
  }
  // One island of ground, drawn where it is this frame.
  function stormsIsle(it, G, dprNow){
    if(!stormsSpot(it, G)) return;
    const L = stormsAt, half = it.size*L.k, tallHalf = -it.size*L.dq;      // its half-width and half-height on screen
    if(tallHalf < 0.5) return;                               // a sliver too thin to see
    if(L.x < -half*1.5 || L.x > G.W + half*1.5) return;
    if(L.y - tallHalf*1.2 - half*0.3 > G.H) return;
    // rising out of the horizon's haze, and gone a moment before the loop takes it back
    let a = it.a*clamp01((G.thH - L.th)/0.035)*clamp01(L.d/0.004);
    if(it.twr) a *= 1 - STORMS.CITY_TWINKLE*(0.5 + 0.5*Math.sin(storms.t*it.twr + it.twp));          // a town's light wavers a little, as through moving air
    if(a < 0.01) return;
    ctx.save();
    stormsLay(it, G);
    ctx.globalAlpha = a;
    const pic = half*2*dprNow < it.spr.small.width*1.25 ? it.spr.small : it.spr.big;
    ctx.drawImage(pic, -it.size, -it.size, it.size*2, it.size*2);
    ctx.restore();
  }

  // ---- The lightning ----
  // It lives inside the clouds: a piece of a cloud lit from within, never a bolt.
  // And it follows the music. A kick may light a cloud; in a lively song that
  // cloud may flicker once more a moment after; while the song builds the storm
  // lights more often; a big moment (a section landing, a great kick in a full
  // passage) sends a chain across the storm, two to four clouds one after
  // another; a calm song has only a rare soft glow.
  // Flash safety is built into every step, not left to the song: a flash cannot
  // start within FLASH_GAP_S of the last one (so never more than three in a
  // second, whatever the drummer does, and far fewer on a calm song), no more
  // than FLASH_MAX are at their brightest at once, each swells and falls (never
  // a snap, never white: its heart is a pale violet), each stays small on screen
  // (FLASH_SIZE). With Reduce Motion there are no flashes: a cloud holds a slow
  // faint glow now and then, seconds coming and seconds going.
  // How lively the song is, 0 calm … 1 lively: its tempo and how loud it has
  // been running, read over several seconds. Both must say so, or it must be
  // running very loud (storms.lively, kept in drawStorms).
  function stormsGapMs(){ return (STORMS.FLASH_GAP_S + (STORMS.FLASH_GAP_CALM_S - STORMS.FLASH_GAP_S)*(1 - storms.lively))*1000; }
  // How many flashes are at their brightest now (an afterglow does not count).
  function stormsAlight(now){
    let n = 0;
    for(const f of storms.flashes) if(now - f.born < (f.up + f.down)*1000) n++;
    return n;
  }
  // Is this cloud a place for lightning now: in view, not a sliver on the
  // horizon, not about to slide off the screen?
  function stormsStormy(it, G){
    if(!stormsSpot(it, G)) return false;
    const o = stormsAt, span = G.thH - G.thNear;
    return o.th > G.thNear + span*0.08 && -it.size*o.dq > 2.5 && o.x > G.W*0.05 && o.x < G.W*0.95 && o.y < G.H*0.96 && (!storms.down || o.y > G.H*0.04);
  }
  // The storm to light: one of the few already flashing, as often as not (a
  // storm flickers in its place as it comes toward us), or a new cloud.
  function stormsCell(G){
    const cells = storms.cells;
    for(let i = cells.length - 1; i >= 0; i--) if(cells[i].left <= 0 || !stormsStormy(cells[i].it, G)) cells.splice(i, 1);   // spent, or passed under us
    let cell = null;
    if(cells.length && (cells.length >= STORMS.CELLS || Math.random() < STORMS.CELL_STAY)) cell = cells[Math.floor(Math.random()*cells.length)];
    else{
      // a new one: of a few clouds tried, the one that shows largest (the far band holds most of them, and they are slivers there)
      const clouds = storms.isles.dark, n = clouds.length - STORMS.DECKS;
      let best = null, bestTall = 0;
      for(let tries = 0; tries < 10; tries++){
        const it = clouds[STORMS.DECKS + Math.floor(Math.random()*n)];
        if(!stormsStormy(it, G) || cells.some(cl => cl.it === it)) continue;
        const tall = -it.size*stormsAt.dq*(0.6 + Math.random()*0.8)*(it.spr.storm ? STORMS.CELL_STORM : 1);   // a storm cell, for choice
        if(tall > bestTall){ best = it; bestTall = tall; }
      }
      if(best){ cell = { it: best, left: STORMS.CELL_FLASHES[0] + Math.floor(Math.random()*(STORMS.CELL_FLASHES[1] - STORMS.CELL_FLASHES[0] + 1)) }; cells.push(cell); }
      else if(cells.length) cell = cells[Math.floor(Math.random()*cells.length)];
    }
    if(!cell) return null;
    cell.left--;
    return cell.it;
  }
  // Light a cloud. The flash's picture is made here, once: the piece of the
  // cloud round where the bolt is, in its own shape, turned to pale violet
  // light that dies away toward the rim, with the hot heart of it over that.
  function stormsFlash(it, at, amp, still){
    const P = STORMS.FLASH_PX, SP = storms.sprites;
    let pic = storms.flashPool.pop();
    if(!pic){ pic = doc.createElement('canvas'); pic.width = pic.height = P; }
    const r = 0.36 + Math.random()*0.22, ang = Math.random()*6.283, off = Math.sqrt(Math.random())*Math.min(0.96 - r, 0.42);
    const u = Math.cos(ang)*off, v = Math.sin(ang)*off;     // where in the cloud, and how much of it (the cloud's picture runs -1..1)
    const src = it.spr.small, S = src.width, c = pic.getContext('2d');
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, P, P);
    c.drawImage(src, (0.5 + (u - r)/2)*S, (0.5 + (v - r)/2)*S, r*S, r*S, 0, 0, P, P);
    c.globalCompositeOperation = 'lighter';                 // (three times over: a cloud's own picture is thin)
    for(let i = 0; i < 2; i++) c.drawImage(src, (0.5 + (u - r)/2)*S, (0.5 + (v - r)/2)*S, r*S, r*S, 0, 0, P, P);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgb(196,180,255)'; c.fillRect(0, 0, P, P);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(SP.mask, 0, 0);
    c.globalCompositeOperation = 'screen';                  // (screened on, not added: the heart stays a pale violet and can never reach white)
    c.save(); c.translate(P/2, P/2); c.rotate(Math.random()*6.283); c.drawImage(SP.core, -P/2, -P/2); c.restore();
    // how it comes and goes: quicker on a lively song, slow and soft on a calm one; the Reduce Motion glow over seconds
    const calm = 1 - storms.lively, UP = STORMS.FLASH_UP_S, DN = STORMS.FLASH_DOWN_S;
    const f = { it, born: at, amp, u, v, r, pic, still: !!still, up: UP[0] + (UP[1] - UP[0])*calm, down: DN[0] + (DN[1] - DN[0])*calm, after: STORMS.FLASH_AFTER, afterS: STORMS.FLASH_AFTER_S };
    if(still){ f.up = STORMS.STILL_GLOW_S[0]; f.down = STORMS.STILL_GLOW_S[1]; f.after = 0; f.afterS = 0; }
    storms.flashes.push(f);
    storms.flashAt = at;
  }
  // One stroke of lightning, if every limit allows it now: a storm is chosen
  // and lit; in a lively song it may flicker once more, and now and then a
  // chain is set off from it. `full` is how full the song stands (0..1): it
  // sets how bright. Both of the lightning's causes come through here. True if
  // a cloud was lit.
  function stormsStrike(at, G, full){
    if(reduce || !G || !storms.isles) return false;   // Reduce Motion: no flashes
    if(at - storms.flashAt < stormsGapMs() || stormsAlight(at) >= STORMS.FLASH_MAX) return false;
    if(storms.chain.length) return false;                   // a chain is playing out: it has the floor
    const it = stormsCell(G);
    if(!it) return false;
    const lively = storms.lively, soft = STORMS.FLASH_CALM + (1 - STORMS.FLASH_CALM)*lively;
    const amp = (STORMS.FLASH_QUIET + (1 - STORMS.FLASH_QUIET)*full)*(0.8 + 0.2*Math.random())*soft;
    stormsFlash(it, at, amp);
    if(Math.random() < STORMS.CHAIN_CHANCE[0] + (STORMS.CHAIN_CHANCE[1] - STORMS.CHAIN_CHANCE[0])*full*lively)
      stormsChain(it, at, amp, G, STORMS.CHAIN_MORE[0] + Math.floor(Math.random()*(STORMS.CHAIN_MORE[1] - STORMS.CHAIN_MORE[0] + 1)));
    else if(Math.random() < STORMS.FLICKER[0] + (STORMS.FLICKER[1] - STORMS.FLICKER[0])*lively*(0.4 + 0.6*full))
      storms.chain.push({ it, at: at + (STORMS.CHAIN_GAP_S[0] + Math.random()*(STORMS.CHAIN_GAP_S[1] - STORMS.CHAIN_GAP_S[0]))*1000, amp: amp*0.7 });   // the same cloud, once more
    return true;
  }
  // How full the song is here: the studio's own read of the section (a chorus
  // against a verse), and how the bass stands in its own range.
  function stormsFull(){ return clamp01(0.7*clamp01((chorus - 0.38)/0.36) + 0.3*storms.bass); }
  // The lightning's first cause: a bass hit from the analyser (the page hands
  // it over while this scene is up: kick, below). A quiet passage lights a cloud now and
  // then, dimly; a full one, most kicks; a calm song, few. (Not how hard the
  // kick is: a lone drum in a quiet bar reads hardest of all.) But a great
  // kick in a full passage is a big moment.
  function stormsKick(hit){
    if(storms.rv.on || !storms.geo) return;                  // the scene is still opening (the reveal), or not drawn yet: no lightning yet
    const full = stormsFull(), at = storms.last || performance.now();
    if(STORMS.DRAMA_KICK > 0 && hit && hit.ratio > STORMS.DRAMA_KICK && full > 0.6 && storms.lively > 0.5 && stormsDrama(at, storms.geo)) return;
    const often = STORMS.FLASH_RATE_CALM + (1 - STORMS.FLASH_RATE_CALM)*storms.lively;
    if(Math.random() > (STORMS.FLASH_CHANCE[0] + (STORMS.FLASH_CHANCE[1] - STORMS.FLASH_CHANCE[0])*full)*often) return;
    stormsStrike(at, storms.geo, full);
  }
  // Its second cause: the bass itself. A finished record gives the analyser
  // few clean hits (its bass is pressed flat: a handful a minute, on some
  // songs none), so the storm also gathers of its own accord: an urge that
  // fills at a rate set by how full the song stands, faster while the bass is
  // rising and while the song is building, slower on a calm song, and breaks
  // as a stroke when it is full: on the next beat, once the tempo is known.
  // A quiet song has a flash every several seconds; a full chorus about one a
  // second. Silence: none.
  function stormsGather(now, G, dt, playing){
    const swell = clamp01((fr.bass - storms.bassSlow)/Math.max(0.03, storms.bassF.dev*1.5));     // the bass rising now, against its own usual swing
    storms.bassSlow += (fr.bass - storms.bassSlow)*(1 - Math.exp(-dt/0.35));
    if(!playing){ storms.urge = 0; return; }
    if(reduce){ storms.urge = 0; stormsStill(now, G); return; }
    const full = stormsFull(), often = STORMS.FLASH_RATE_CALM + (1 - STORMS.FLASH_RATE_CALM)*storms.lively;
    storms.urge += (STORMS.FLASH_RATE[0] + (STORMS.FLASH_RATE[1] - STORMS.FLASH_RATE[0])*full*full)*playing*dt*(0.5 + 2.5*swell)*(1 + STORMS.FLASH_BUILD*storms.build)*often;   // (full squared: a quiet passage is left nearly to itself)
    if(storms.urge < storms.urgeAt) return;
    // ready: it goes on the beat (the studio's own beat grid), or after one beat's wait at the most
    if(STORMS.FLASH_ON_BEAT && fr.bpm > 0 && fr.beatAt){
      const beat = 60000/fr.bpm, ph = ((now - fr.beatAt) % beat + beat) % beat;
      if(!storms.readyAt) storms.readyAt = now;
      if(ph > dt*1000 + 18 && now - storms.readyAt < beat) return;           // not on a beat yet
    }
    storms.readyAt = 0;
    if(stormsStrike(now, G, full)){ storms.urge = 0; storms.urgeAt = 0.7 + Math.random()*0.6; }
    else storms.urge = storms.urgeAt;                       // held back by a limit: it waits, full
  }
  // Reduce Motion: no flashes. While a song plays, a cloud holds a slow faint
  // glow now and then: seconds coming, seconds going, one at a time.
  function stormsStill(now, G){
    if(!(STORMS.STILL_GLOW > 0) || !G || !storms.isles || storms.flashes.length) return;
    if(now - storms.flashAt < STORMS.STILL_GLOW_EVERY_S*1000) return;
    const it = stormsCell(G);
    if(it) stormsFlash(it, now, STORMS.STILL_GLOW, true); else storms.flashAt = now - STORMS.STILL_GLOW_EVERY_S*500;
  }
  // A chain: the lightning passes from the storm just lit to a neighbour, and
  // from that to another, each a little after the last and a little dimmer.
  // `more` is how many storms after the first. Only planned here:
  // stormsChainStep lights each when its moment comes, and only if every limit
  // a single flash keeps allows it then.
  function stormsChain(from, at, amp, G, more){
    if(!stormsSpot(from, G)) return;
    const clouds = storms.isles.dark, reach = Math.sqrt(G.W*G.H)*STORMS.CHAIN_REACH, used = [from], calm = 1 - storms.lively;
    let x = stormsAt.x, y = stormsAt.y;
    for(let k = 0; k < more; k++){
      let best = null, bestD = reach, bx = 0, by = 0;
      for(let i = STORMS.DECKS; i < clouds.length; i++){
        const it = clouds[i];
        if(used.includes(it) || !stormsStormy(it, G)) continue;
        const d = Math.hypot(stormsAt.x - x, stormsAt.y - y)/(it.spr.storm ? STORMS.CELL_STORM : 1);   // the nearest, a storm cell counting as nearer than it is
        if(d < bestD){ best = it; bestD = d; bx = stormsAt.x; by = stormsAt.y; }
      }
      if(!best) break;
      const gap = STORMS.CHAIN_GAP_S[0] + Math.random()*(STORMS.CHAIN_GAP_S[1] - STORMS.CHAIN_GAP_S[0]);
      at += (gap + (STORMS.CHAIN_GAP_CALM_S - gap)*calm)*1000;
      amp *= 0.88;
      storms.chain.push({ it: best, at, amp });
      used.push(best); x = bx; y = by;
    }
  }
  // The big moment: a section of the song landing, or a great kick in a full
  // passage. A chain across the storm (DRAMA_CLOUDS, one after another), and a
  // gold glint along the station's wings with it. Not again for
  // DRAMA_COOLDOWN_S; it keeps every limit a single flash does. `under`: the
  // storm to start from (the one the sprite stands on). True if it went.
  function stormsDrama(at, G, under){
    if(reduce || !G || !storms.isles || at - storms.dramaAt < STORMS.DRAMA_COOLDOWN_S*1000) return false;
    const it = under || stormsCell(G);
    if(!it) return false;
    const lively = storms.lively, [lo, hi] = STORMS.DRAMA_CLOUDS;
    const clouds = Math.round(lo + (hi - lo)*lively*(0.5 + 0.5*Math.random())), amp = STORMS.FLASH_CALM + (1 - STORMS.FLASH_CALM)*lively;
    storms.dramaAt = at;
    storms.chain.length = 0;                                 // whatever was playing out gives way
    const first = Math.max(at, storms.flashAt + Math.max(STORMS.FLASH_GAP_S, STORMS.CHAIN_GAP_CALM_S*(1 - lively))*1000);  // (it waits its turn like any flash; longer on a calm song)
    storms.chain.push({ it, at: first, amp });
    stormsChain(it, first, amp, G, clouds - 1);
    stormsGlintAll(first);
    return true;
  }
  function stormsChainStep(now, G){
    const ch = storms.chain;
    if(!ch.length) return;
    if(reduce){ ch.length = 0; return; }
    const next = ch[0];
    if(now < next.at) return;
    if(now - next.at > 1500 || !stormsStormy(next.it, G)){ ch.length = 0; return; }      // its moment has gone, or its storm has: the chain ends there
    if(now - storms.flashAt < STORMS.FLASH_GAP_S*1000 || stormsAlight(now) >= STORMS.FLASH_MAX) return;   // not yet: the same limits as any flash
    ch.shift();
    stormsFlash(next.it, now, next.amp);
  }
  // The flashes alight, drawn on the ground where their clouds are now.
  function stormsFlashes(now, G){
    const fl = storms.flashes, reach = Math.sqrt(G.W*G.H)*STORMS.FLASH_SIZE;
    let lit = 0;
    for(let i = fl.length - 1; i >= 0; i--){
      const f = fl[i], age = (now - f.born)/1000, up = f.up;
      if(age >= up + f.down + f.afterS || (reduce && !f.still)){ storms.flashPool.push(f.pic); fl.splice(i, 1); continue; }
      if(!stormsSpot(f.it, G)) continue;
      const L = stormsAt, late = (age - up - f.down)/(f.afterS || 1);
      // up in a swell; down to its afterglow; the afterglow dying away
      const e = age < up ? sstep(0, up, age) : late < 0 ? 1 - (1 - f.after)*sstep(0, f.down, age - up) : f.after*(1 - late)*(1 - late);
      // It starts round the bolt and spreads out under the cloud top while it
      // fades. Never wider on screen than FLASH_SIZE, however near the cloud.
      const size = f.it.size, r = Math.min(size*f.r, reach/L.k)*(STORMS.FLASH_START + (1 - STORMS.FLASH_START)*sstep(0, f.still ? up : STORMS.FLASH_SPREAD_S, age));
      ctx.save();
      stormsLay(f.it, G);
      ctx.globalAlpha = e*f.amp*STORMS.FLASH_LEVEL*clamp01((G.thH - L.th)/0.035);
      ctx.drawImage(f.pic, f.u*size - r, f.v*size - r, r*2, r*2);
      ctx.restore();
      lit += e*f.amp;
    }
    storms.flashLit = lit;                                   // how much light the lightning is giving now, all told
  }
  // ---- The sprite ----
  // When a big section of the song lands (the studio's own read of that:
  // sectionSurge, the same one the Curtains and the Tree answer), a violet
  // sprite stands for a moment over a storm near the horizon, its head up in
  // the airglow, and the storm under it lights. One at a time, and not again
  // for SPRITE_COOLDOWN_S. None with Reduce Motion.
  function stormsSpriteGo(now, G, quiet){
    // the storm it stands on: a cloud a little this side of the horizon, away from the screen's edges
    const clouds = storms.isles.dark, H = G.H;
    let best = null, bestScore = 0;
    for(let i = STORMS.DECKS; i < clouds.length; i++){
      const it = clouds[i];
      if(!stormsSpot(it, G)) continue;
      const o = stormsAt;
      if(o.q < H*0.022 || o.q > H*0.085 || o.x < G.W*0.14 || o.x > G.W*0.86) continue;
      const score = Math.random()*(storms.cells.some(cl => cl.it === it) ? 2 : 1)*(it.spr.storm ? 2.2 : 1);   // a storm already flashing, and a storm cell, for choice
      if(score > bestScore){ best = it; bestScore = score; }
    }
    if(!best) return null;
    storms.sprite = { it: best, born: now, flip: Math.random() < 0.5 ? -1 : 1 };
    storms.spriteAt = now;
    // the storm under it lights (unless the big moment's chain is about to start there: `quiet`)
    if(!quiet && stormsAlight(now) < STORMS.FLASH_MAX && now - storms.flashAt >= STORMS.FLASH_GAP_S*1000) stormsFlash(best, now, STORMS.FLASH_CALM + (1 - STORMS.FLASH_CALM)*storms.lively);
    return best;
  }
  function stormsSpriteDraw(now, G){
    const s = storms.sprite, age = (now - s.born)/1000, up = STORMS.SPRITE_UP_S;
    if(age >= STORMS.SPRITE_S || reduce){ storms.sprite = null; return; }
    if(!stormsSpot(s.it, G)) return;
    const o = stormsAt, down = 1 - (age - up)/(STORMS.SPRITE_S - up), e = age < up ? sstep(0, up, age) : down*down;
    const tall = Math.min(G.H*STORMS.SPRITE_TALL, G.mn*0.3), wide = tall*0.8;
    ctx.save();
    ctx.translate(o.x, o.y); ctx.rotate(Math.asin(o.dx/G.R)); ctx.scale(s.flip, 1);   // standing straight up from the ground there
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e*STORMS.SPRITE_LEVEL;
    ctx.drawImage(storms.sprites.sprite, -wide/2, -tall*0.97, wide, tall);
    ctx.restore();
  }

  // What lives on the station each frame, over its picture: a glint along a wing now and then (`glint`: whether one
  // may set out now), the small lights, and the windows' glow. `P` is the plan of the view it is drawn in (its wings'
  // edges, its lights, its windows), and (sx, sy) where its picture sits this frame.
  // A guitar solo, on the station (One orbit, GSOLO; gsolo.glow is how much of it there is now, following the guitar's
  // loudness). Three things, all of them on the station and nothing in the sky or on the Earth: the solar wings are lit
  // in the solo's colours (green, blue, red in their turn), waves of it going along each; a thin light in the same
  // colours lies along the station's edges and jumps a little with each note; and small sparks in the colour of the
  // moment drift off the wings. Little of it in a quiet passage (the square of the glow) and one colour at a time;
  // toward a solo's peak the three spread out along the station until all are there at once, and the wings flicker.
  // `pic` is the station's picture in this view: its edge is found from it once (P.heatRim), so each frame of a solo
  // costs one more picture, a few filled shapes and the sparks.
  // A colour of the solo's turn: h counts the colours round (0 the first, 1 the next ...), with the mix between two.
  function stormsHeatRGB(h){
    const C = GSOLO.COLORS, n = C.length, x = ((h % n) + n) % n, i = Math.floor(x), u = x - i, t = u*u*(3 - 2*u), a = C[i], b = C[(i + 1) % n];
    return Math.round(a[0] + (b[0] - a[0])*t) + ',' + Math.round(a[1] + (b[1] - a[1])*t) + ',' + Math.round(a[2] + (b[2] - a[2])*t);
  }
  function stormsHeatRim(pic, dpr){
    const w = pic.width, h = pic.height, t = Math.max(1, Math.round(GSOLO.RIM_PX*dpr));
    const make = (ww, hh) => { const cv = doc.createElement('canvas'); cv.width = ww; cv.height = hh; return cv; };
    const inner = make(w, h), ic = inner.getContext('2d');                // the picture drawn in from its edge on every side
    ic.drawImage(pic, 0, 0); ic.globalCompositeOperation = 'destination-in';
    for(const [dx, dy] of [[t, 0], [-t, 0], [0, t], [0, -t]]) ic.drawImage(pic, dx, dy);
    const cv = make(w, h), c = cv.getContext('2d');                       // what is left of it without that: its edge
    c.drawImage(pic, 0, 0); c.globalCompositeOperation = 'destination-out'; c.drawImage(inner, 0, 0);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);           // (white: stormsHeat gives it the colour of the moment)
    c.globalCompositeOperation = 'source-over';
    for(const [x, y, ww, hh] of [[0, 0, w, t + 1], [0, h - t - 1, w, t + 1], [0, 0, t + 1, h], [w - t - 1, 0, t + 1, h]]) c.clearRect(x, y, ww, hh);   // (not where the picture itself ends)
    const sw = Math.max(1, w >> 2), sh = Math.max(1, h >> 2), soft = make(sw, sh);      // and a soft share of it, kept inside the station
    soft.getContext('2d').drawImage(cv, 0, 0, sw, sh);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.55; c.drawImage(soft, 0, 0, w, h);
    c.globalCompositeOperation = 'destination-in'; c.globalAlpha = 1; c.drawImage(pic, 0, 0);
    inner.width = inner.height = soft.width = soft.height = 0;
    return cv;
  }
  function stormsHeat(now, P, sx, sy, pic){
    if(!P.panels) return;
    if(pic && !P.heatRim && solo.coming()) P.heatRim = stormsHeatRim(pic, P.dpr);   // once for a view, before any solo needs it
    const sp = storms.sparks, i = gsolo.glow;
    if(!(i > 0.005)){ sp.length = 0; P.heatLast = now; return; }
    const e = i*i, st = storms.t, move = reduce ? 0 : 1, TWO = Math.PI*2, dt = Math.min(0.1, Math.max(0, now - (P.heatLast || now))/1000);
    P.heatLast = now;                                         // (each view its own clock: in a dissolve both are drawn in one frame)
    const NC = GSOLO.COLORS.length, hue = st/GSOLO.CYCLE_S, all = sstep(GSOLO.ALL[0], GSOLO.ALL[1], i), peak = all*all*move;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if(P.heatRim){                                            // the edges: their picture keeps its shape and takes the colours again, a few times a second
      const R = P.heatRim;
      if(now - (P.heatTintAt || 0) > GSOLO.TINT_MS || now < (P.heatTintAt || 0)){
        P.heatTintAt = now;
        const c = R.getContext('2d'), g = c.createLinearGradient(0, 0, R.width, 0);
        for(let j = 0; j <= 6; j++) g.addColorStop(j/6, 'rgb(' + stormsHeatRGB(hue + all*NC*j/6) + ')');
        c.globalCompositeOperation = 'source-in'; c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, R.width, R.height);
      }
      ctx.globalAlpha = Math.min(1, GSOLO.RIM*(e + GSOLO.RIM_NOTE*move*gsolo.k*Math.max(0, gsolo.hit - gsolo.f)));   // a new note: up at once, and settling
      ctx.drawImage(R, sx, sy, R.width/P.dpr, R.height/P.dpr);
    }
    ctx.translate(sx + P.m + P.ox, sy + P.m + P.oy); ctx.scale(P.k, P.k);
    // the wings: waves of the colours going along each
    const own = P !== storms.outPlan;                         // (the forward view's wings are their own picture: their edge is drawn here)
    ctx.lineWidth = GSOLO.RIM_PX/P.k; ctx.lineJoin = 'round';
    for(let n = 0; n < P.panels.length; n++){
      const q = P.panels[n], far = q[8] ? 0.6 : 1, h0 = hue + all*n*0.37;
      const g = ctx.createLinearGradient((q[0] + q[6])/2, (q[1] + q[7])/2, (q[2] + q[4])/2, (q[3] + q[5])/2);
      for(let j = 0; j <= 6; j++){
        const u = j/6, w = 0.5 + 0.5*Math.sin(TWO*(u*1.5 - move*st/GSOLO.WAVE_S) + n*1.7);
        g.addColorStop(u, 'rgba(' + stormsHeatRGB(h0 + all*NC*u*0.8 - gsolo.ph) + ',' + (0.3 + 0.7*w).toFixed(3) + ')');
      }
      const fl = 1 - GSOLO.FLICKER*peak*(0.5 + 0.25*(Math.sin(st*TWO*GSOLO.FLICKER_HZ + n*2.1) + Math.sin(st*TWO*GSOLO.FLICKER_HZ*0.62 + n)));   // (two slow sines added, not multiplied: nothing in it faster than FLICKER_HZ)
      ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.lineTo(q[4], q[5]); ctx.lineTo(q[6], q[7]); ctx.closePath();
      ctx.globalAlpha = Math.min(1, GSOLO.PANEL*e*far*fl); ctx.fillStyle = g; ctx.fill();
      if(own){ ctx.globalAlpha = Math.min(1, GSOLO.RIM*e*far*0.8); ctx.strokeStyle = 'rgb(' + stormsHeatRGB(h0) + ')'; ctx.stroke(); }
    }
    // the sparks: small, off a wing and away into the dark, in the colour of the moment (at the peak: any of them)
    if(move && P.panels.length && sp.length < GSOLO.SPARK_MAX && Math.random() < GSOLO.SPARKS_S*e*dt){
      const q = P.panels[Math.floor(Math.random()*P.panels.length)], a = Math.random(), b = Math.random(), an = Math.random()*TWO;
      const x0 = q[0] + (q[2] - q[0])*a, y0 = q[1] + (q[3] - q[1])*a, x1 = q[6] + (q[4] - q[6])*a, y1 = q[7] + (q[5] - q[7])*a;
      const v = GSOLO.SPARK_DRIFT[0] + Math.random()*(GSOLO.SPARK_DRIFT[1] - GSOLO.SPARK_DRIFT[0]);
      const x = x0 + (x1 - x0)*b, y = y0 + (y1 - y0)*b, px = sx + P.m + P.ox + x*P.k, py = sy + P.m + P.oy + y*P.k;
      if(px > 0 && px < viewW && py > 0 && py < viewH)        // (a wing runs off the screen: none where it cannot be seen)
        sp.push({ P, x, y, vx: Math.cos(an)*v/P.k, vy: Math.sin(an)*v/P.k, at: now, c: Math.floor(Math.random() < all ? Math.random()*NC : hue + 0.5) % NC,
                  life: (GSOLO.SPARK_LIFE_S[0] + Math.random()*(GSOLO.SPARK_LIFE_S[1] - GSOLO.SPARK_LIFE_S[0]))*1000, r: 2.6 + 2.4*Math.random() });
    }
    if(sp.length){
      if(!storms.sparkPics) storms.sparkPics = GSOLO.COLORS.map(([r, g2, b]) => {      // one small soft picture for each colour: a pale heart, the colour round it
        const cv = doc.createElement('canvas'); cv.width = cv.height = 32;
        const c = cv.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16), rgb = r + ',' + g2 + ',' + b;
        g.addColorStop(0, 'rgba(' + Math.round(r + (255 - r)*0.7) + ',' + Math.round(g2 + (255 - g2)*0.7) + ',' + Math.round(b + (255 - b)*0.7) + ',0.95)');
        g.addColorStop(0.2, 'rgba(' + rgb + ',0.7)'); g.addColorStop(0.5, 'rgba(' + rgb + ',0.16)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
        c.fillStyle = g; c.fillRect(0, 0, 32, 32); return cv; });
      const gone = Math.sqrt(gsolo.k);
      for(let n = sp.length - 1; n >= 0; n--){
        const s = sp[n], u = (now - s.at)/s.life;
        if(u >= 1 || !move){ sp.splice(n, 1); continue; }
        if(s.P !== P) continue;                               // (the other view's, in a dissolve)
        const age = u*s.life/1000, r = s.r/P.k;
        ctx.globalAlpha = Math.min(1, GSOLO.SPARK*gone*Math.sin(Math.PI*Math.sqrt(u)));
        ctx.drawImage(storms.sparkPics[s.c], s.x + s.vx*age - r, s.y + s.vy*age - r, r*2, r*2);
      }
    }
    ctx.restore();
  }
  function stormsStationLife(now, P, sx, sy, glint, pic){
    const st = storms.t, move = reduce ? 0 : 1, TWO = Math.PI*2;
    stormsHeat(now, P, sx, sy, pic);                          // a guitar solo's light on it (One orbit)
    // A glint along a wing now and then (the scene's own clock: none with Reduce Motion), and those alight.
    if(glint && STORMS.WING_GLINT > 0 && P.edges && P.edges.length && st >= storms.glintNext){
      if(storms.glintNext > 0) stormsGlint(Math.floor(Math.random()*P.edges.length), now, STORMS.WING_GLINT_S[0], 0.6);
      storms.glintNext = st + STORMS.WING_GLINT_EVERY_S[0] + Math.random()*(STORMS.WING_GLINT_EVERY_S[1] - STORMS.WING_GLINT_EVERY_S[0]);
    }
    if(storms.glints.length) stormsGlints(now, P, sx, sy);
    // The small lights: each comes up and goes over half a second, in its turn. With Reduce Motion they are steady and dim.
    if(STORMS.NAV > 0 && P.nav){
      ctx.globalCompositeOperation = 'lighter';
      for(const [nx, ny, ni, nph, nper] of P.nav){
        const u = ((st + nph) % nper)/0.55, a = move ? (u < 1 ? Math.pow(Math.sin(Math.PI*u), 2) : 0) : 0.4;
        if(a < 0.02) continue;
        const rr = 8*P.k;
        ctx.globalAlpha = Math.min(1, STORMS.NAV*a);
        ctx.drawImage(storms.navPic[ni], sx + P.m + P.ox + nx*P.k - rr, sy + P.m + P.oy + ny*P.k - rr, rr*2, rr*2);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    // The windows' glow: a small warm halo over each, a little fuller while
    // someone sings (it follows the airglow's own eased voice, so it never snaps).
    if(STORMS.LAMP > 0 && P.lamps){
      const lv = STORMS.LAMP*(0.5 + 0.06*Math.sin(st*TWO/31) + STORMS.LAMP_VOICE*storms.voice + GSOLO.LAMP*gsolo.glow);
      ctx.globalCompositeOperation = 'lighter';
      for(const [lx, ly, lr, ls] of P.lamps){
        const rr = lr*P.k;
        ctx.globalAlpha = Math.min(1, lv*ls);
        ctx.drawImage(storms.lamp, sx + P.m + P.ox + lx*P.k - rr, sy + P.m + P.oy + ly*P.k - rr, rr*2, rr*2);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
  }
  // ---- The reveal ----
  // How the scene opens when a song starts. Black space, and only the station
  // along the top. A thin blue-white line of light comes up on the horizon at
  // the right, the first light on the edge of the air, and grows across the
  // screen to the left. Behind it the view comes out of the dark the same
  // way, from the right to the left, the dark drawing back with a soft edge:
  // the Earth's curve first (its own dark, the pale air along it, the airglow
  // over it), then the stars and the Milky Way, then the cloud and the towns,
  // until the whole view is there. Near the end
  // a solar wing, gold-copper and nearer than everything else, swings slowly
  // into the top right corner, holds a few seconds and swings back out. Then
  // the scene goes on as ever; the lightning waits until it is over.
  // Once for each song: choosing a song arms it (stormsRevealArm, from
  // loadTrack), and that song starting to play from its beginning with this
  // scene on screen sets it off. The same song played again does not, nor one
  // that carries on from where it stopped, nor one that started under another
  // scene. From black to the full view takes 20 s on a lively song and 30 s
  // on a soft one, slow or quiet (REVEAL_S: the song's tempo and level, read
  // as it plays, set how fast the reveal's clock runs), and the wing leaves a
  // few seconds after. With Reduce Motion there is no reveal (the full view at
  // once), nor in Play mode, nor with the microphone.
  // Its cost: while it runs, four dark fills, a small glow, three strokes
  // along the limb and one picture for the wing; once it is over, nothing.
  function stormsRevealArm(fromStart){ storms.rv.armed = !!fromStart; }
  function stormsRevealGo(fresh){
    const rv = storms.rv;
    // from the scene as it stands, the dark comes down over a moment (at once, if the scene has only just come on screen,
    // or if a song is chosen while the last one's reveal is still in its dark)
    rv.dark = fresh || (rv.on && rv.p < STORMS.REVEAL_CURVE[0]) ? 1 : 0;
    rv.on = true; rv.p = 0; rv.lvl = 0;
    storms.sprite = null; storms.chain.length = 0;
  }
  function stormsRevealEnd(){ const rv = storms.rv; rv.on = false; rv.p = 0; rv.dark = 0; rv.w = 0; rv.wing = null; rv.key = ''; }
  // Its clock (rv.p: 0 black … 1 the full view … the wing gone at REVEAL_WING's last), and the wing's swing (rv.w: 0 out of sight … 1 in the corner).
  function stormsRevealStep(dt, G, level, bpm){
    const rv = storms.rv, S = STORMS.REVEAL_S, WG = STORMS.REVEAL_WING, wing = STORMS.REVEAL_WING_SIZE > 0;
    if(rv.key !== G.key) stormsRevealBake(G);
    // How soft the song is, as the lightning reads it, only sooner: lively is quick and loud, or very loud; anything else is soft.
    // (Until the tempo is known a song counts as soft, so every reveal sets out slowly.)
    rv.lvl += (level - rv.lvl)*(1 - Math.exp(-dt/1.5));
    const lively = Math.max(sstep(STORMS.LIVELY_BPM[0], STORMS.LIVELY_BPM[1], bpm)*clamp01((rv.lvl - 0.25)/0.3), sstep(STORMS.LIVELY_LOUD[0], STORMS.LIVELY_LOUD[1], rv.lvl));
    rv.p += dt/(S[1] + (S[0] - S[1])*lively);
    rv.dark += (1 - rv.dark)*(1 - Math.exp(-dt/0.35));
    // the wing follows its plan (in, held, out: each eased) at no more than a set pace, so it can never jump
    const want = wing ? sstep(WG[0], WG[1], rv.p)*(1 - sstep(WG[2], WG[3], rv.p)) : 0, most = dt*0.6;
    rv.w += Math.max(-most, Math.min(most, want - rv.w));
    if(rv.p >= (wing ? WG[3] : 1) && rv.w <= 0.001) stormsRevealEnd();
  }
  // Its pictures, for this screen: the line's path along the limb and its three layers of light, the small glow where it starts, and the wing.
  function stormsRevealBake(G){
    const rv = storms.rv, { W, H, R, C, mn } = G, dpr = storms.plan.dpr;
    rv.key = G.key;
    const limbY = x => C.y - Math.sqrt(Math.max(0, (R + 1.5)*(R + 1.5) - (x - C.x)*(x - C.x)));
    const path = new Path2D();
    for(let i = 0; i <= 72; i++){ const x = -24 + (W + 48)*i/72; if(i) path.lineTo(x, limbY(x)); else path.moveTo(x, limbY(x)); }
    rv.path = path;
    // [how thick, its colour, how bright]: a wide soft blue, a narrower one, and the thin blue-white line itself
    rv.layers = [[mn*0.022, '90,140,255', 0.11], [mn*0.0075, '128,180,255', 0.36], [Math.max(1.3, mn*0.0026), '226,238,255', 0.95]];
    const bx = W, by = limbY(W), br = mn*0.22, bg = gradCtx.createRadialGradient(bx, by, 0, bx, by, br);
    bg.addColorStop(0, 'rgba(214,230,255,0.42)'); bg.addColorStop(0.2, 'rgba(140,184,255,0.18)'); bg.addColorStop(0.55, 'rgba(96,140,255,0.06)'); bg.addColorStop(1, 'rgba(90,120,255,0)');
    rv.bloom = { g: bg, x: bx, y: by, r: br };
    rv.wing = null;
    if(!(STORMS.REVEAL_WING_SIZE > 0)) return;
    // The wing, as the station's own are painted, only near: two blankets either side of its mast, a fine grid of
    // gold cells, a satin band of gold-copper across them, a thin gold along its edges. u runs along it 0..1, v across it -1..1.
    const L = STORMS.REVEAL_WING_SIZE*(0.5*mn + 0.25*Math.max(W, H)), hw = L*0.17, pad = 4;
    const cv = doc.createElement('canvas'); cv.width = Math.ceil((L*1.04 + pad*2)*dpr); cv.height = Math.ceil((hw*2 + pad*2)*dpr);
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, pad*dpr, (hw + pad)*dpr);
    const at = (u, v) => [L*u, hw*(1 - 0.12*u)*v];
    const line = (a, b) => { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); };
    const quad = (u0, u1, v0, v1) => { c.beginPath(); let p = at(u0, v0); c.moveTo(p[0], p[1]); p = at(u1, v0); c.lineTo(p[0], p[1]); p = at(u1, v1); c.lineTo(p[0], p[1]); p = at(u0, v1); c.lineTo(p[0], p[1]); c.closePath(); };
    const s0 = at(0.06, -1), s1 = at(1, 1), satin = c.createLinearGradient(s0[0], s0[1], s1[0], s1[1]);
    for(const [o, r, g, b, a] of [[0, 196, 118, 58, 0.12], [0.30, 214, 138, 66, 0.22], [0.52, 255, 196, 112, 0.52], [0.72, 226, 148, 74, 0.26], [1, 188, 112, 56, 0.12]])
      satin.addColorStop(o, 'rgba(' + r + ',' + g + ',' + b + ',' + (a*STORMS.WING_GOLD).toFixed(3) + ')');
    const glass = c.createLinearGradient(0, 0, L, 0); glass.addColorStop(0, 'rgb(7,8,17)'); glass.addColorStop(1, 'rgb(12,14,30)');
    const rows = Math.round(L/10);
    for(const [v0, v1] of [[-1, -0.07], [0.07, 1]]){
      quad(0.06, 1, v0, v1); c.fillStyle = glass; c.fill(); c.fillStyle = satin; c.fill();
      c.strokeStyle = STORMS.WING_GOLD > 0 ? 'rgba(236,176,104,0.30)' : 'rgba(122,138,222,0.26)'; c.lineWidth = 0.8; c.beginPath();
      for(let i = 1; i < rows; i++){ const u = 0.06 + 0.94*i/rows; line(at(u, v0), at(u, v1)); }
      for(let j = 1; j < 5; j++){ const v = v0 + (v1 - v0)*j/5; line(at(0.06, v), at(1, v)); }
      c.stroke();
      c.strokeStyle = 'rgba(8,9,18,0.55)'; c.lineWidth = 1.4; c.beginPath();              // its folds: a darker crease every few rows
      for(let i = 6; i < rows; i += 6){ const u = 0.06 + 0.94*i/rows; line(at(u, v0), at(u, v1)); }
      c.stroke();
    }
    c.strokeStyle = 'rgb(46,50,74)'; c.lineWidth = Math.max(2, hw*0.035); c.beginPath(); line(at(-0.02, 0), at(1.03, 0)); c.stroke();     // the mast
    c.fillStyle = 'rgb(18,20,34)'; c.fillRect(0, -hw*0.5, L*0.055, hw);                                                                    // and the box it unrolled from
    c.strokeStyle = 'rgba(150,166,224,0.5)'; c.lineWidth = 1; c.strokeRect(0, -hw*0.5, L*0.055, hw);
    for(const [v, sh] of [[-1, 1], [1, 0.45]]){                                                                                            // the gold along its edges, fuller on the lit one
      const e0 = at(0.06, v), e1 = at(1, v), g = c.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
      g.addColorStop(0, 'rgba(255,204,122,0)'); g.addColorStop(0.2, 'rgba(255,204,122,' + (0.7*sh).toFixed(3) + ')'); g.addColorStop(0.75, 'rgba(255,204,122,' + (0.4*sh).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,204,122,' + (0.12*sh).toFixed(3) + ')');
      c.strokeStyle = g; c.lineWidth = 1.5; c.beginPath(); line(e0, e1); c.stroke();
    }
    c.strokeStyle = 'rgba(150,166,224,0.5)'; c.lineWidth = 1; c.beginPath(); line(at(1, -1), at(1, 1)); c.stroke();
    rv.wing = cv;
    // where it hangs from (just outside the top right corner), and the way it points: out of sight, and in the corner
    rv.wingBox = { px: W + L*0.14, py: -L*0.12, out: 45*Math.PI/180, hold: 132*Math.PI/180, hw, pad, dpr };
  }
  // The first light, in the sky where the line starts: a small blue-white glow, strongest as the line sets out.
  function stormsRevealGlow(){
    const rv = storms.rv, L = STORMS.REVEAL_LINE, b = rv.bloom, grown = (rv.p - L[0])/(L[1] - L[0]);
    if(!b || grown <= 0) return;
    const lv = STORMS.REVEAL_LINE_LEVEL*rv.dark*sstep(0, 0.5, grown)*(1 - 0.7*sstep(0.6, 1.4, grown))*(1 - sstep(0.72, 1, rv.p));
    if(lv < 0.004) return;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, lv);
    ctx.fillStyle = b.g; ctx.fillRect(b.x - b.r, b.y - b.r, b.r*2, b.r*2);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  // The dark the view is still hidden in. It draws back from the right of the screen to the left, as the line of
  // light grew: over `win` (the shares of the reveal's time at which its edge sets out on the right and has reached
  // the left), with a soft edge (REVEAL_SWEEP). Over the whole screen, or (`disc`) over the Earth alone.
  function stormsRevealCover(G, win, disc){
    const rv = storms.rv, W = G.W, g = clamp01((rv.p - win[0])/(win[1] - win[0]));
    if(g >= 1 || rv.dark < 0.004) return;
    const soft = Math.max(2, W*STORMS.REVEAL_SWEEP), edge = W + soft - g*(W + 2*soft), dark = ctx.createLinearGradient(edge - soft, 0, edge + soft, 0);
    for(let i = 0; i <= 4; i++){ const u = i/4; dark.addColorStop(u, 'rgba(0,0,0,' + (rv.dark*(1 - u*u*(3 - 2*u))).toFixed(3) + ')'); }   // all of the dark on its left, none on its right
    ctx.globalAlpha = 1; ctx.fillStyle = dark;
    if(disc){ ctx.beginPath(); ctx.arc(G.C.x, G.C.y, G.R + 1.5, 0, Math.PI*2); ctx.fill(); }
    else ctx.fillRect(0, 0, viewW, viewH);
  }
  // Over the Earth: the dark it is still hidden in, and the line of light along its edge, growing from the right:
  // brightest where it started, fading to nothing at its head. It fades out as the view fills and the limb's own
  // pale air and green airglow take its place.
  function stormsRevealEarth(G){
    const rv = storms.rv, W = G.W, L = STORMS.REVEAL_LINE;
    stormsRevealCover(G, STORMS.REVEAL_CURVE, true);
    const grown = (rv.p - L[0])/(L[1] - L[0]), lv = STORMS.REVEAL_LINE_LEVEL*rv.dark*sstep(0, 0.12, grown)*(1 - sstep(0.72, 1, rv.p));
    if(grown <= 0 || lv < 0.004 || !rv.path) return;
    const taper = W*0.34, x1 = W + 24, x0 = Math.min(x1 - 1, x1 - clamp01(grown)*(W + 48 + taper)), mid = clamp01(taper/(x1 - x0));
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, lv);
    for(const [wid, rgb, al] of rv.layers){
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(mid, 'rgba(' + rgb + ',' + (al*0.7).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',' + al + ')');
      ctx.strokeStyle = g; ctx.lineWidth = wid; ctx.stroke(rv.path);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  // The wing, turned about the point it hangs from. (It creeps on a hair while it holds: never quite still.)
  function stormsRevealWing(G){
    const rv = storms.rv, B = rv.wingBox, WG = STORMS.REVEAL_WING;
    if(!rv.wing) return;
    ctx.save();
    ctx.translate(B.px, B.py); ctx.rotate(B.out + (B.hold - B.out + 0.04*clamp01((rv.p - WG[1])/(WG[3] - WG[1])))*rv.w);
    ctx.drawImage(rv.wing, -B.pad, -B.hw - B.pad, rv.wing.width/B.dpr, rv.wing.height/B.dpr);
    ctx.restore();
  }
  // ---- Looking out ----
  // The scene's second view (its own style, the one after Above the Storms): the camera looks out from between the
  // station's parts, the other way up. Overhead, filling the top of the frame, the Earth in daylight: blue sea, white
  // cloud, the thin bright blue line of the air along its curve, which bulges down toward the middle of the screen;
  // below the curve, black space. Round the frame, the station: on the left a docked capsule and the edge of a
  // module, in silhouette; on the right a tall gold-copper solar wing with a white module beyond it; along the
  // bottom the Cupola on its node, and some truss.
  // It is the same scene, not a copy of it. The Earth is the same globe, the same cloud and the same motion, drawn
  // turned over (so the cloud comes up over the limb and slides away off the top) with its daylight colours laid in
  // place of the night's; the towns are not drawn, the day hides them. The music's part is the same code: the bass
  // lights a cloud from inside (the lightning, with every one of its limits), a big moment sends a chain across
  // them and a gold glint along the wing, the voice lifts the line of air and its glow as it lifts the airglow, and
  // swells the glow of the Cupola's windows; the small lights come and go. Only the pace differs: the Earth drifts
  // (OUT_PACE). The station's parts are the forward view's own (stormsParts), set out differently and painted for
  // daylight, once, in one picture at the screen's own pixels.
  // With Reduce Motion it is a still frame: nothing drifts, no glints, the lights steady, a cloud's slow faint glow at most.
  // Its cost is under the forward view's: no sky to draw (no Milky Way, no stars, no aurora), no towns.
  function stormsOutPlan(G, dpr){
    const k = G.tall ? G.W/700 : Math.min(G.W/1440, G.H/900);       // its design is laid out on a sheet W/k by H/k: 1440 by 900 on a wide screen, 700 across on a tall one
    return { k, ox: 0, oy: 0, dpr, m: 4, hair: Math.max(0.55, 1.12/(k*dpr)), DW: G.W/k, DH: G.H/k, tall: G.tall, edges: [], panels: [], lamps: [], nav: [], lit: null, day: 0 };
  }
  // Its station, painted from the shared parts. Positions are shares of the sheet (so the parts keep to their edges
  // on any screen); sizes go by its short side, `u`.
  function stormsOutPaint(c, P){
    const K = stormsParts(c, P, 0), { hair, rim, tone, hull, box } = K, W = P.DW, H = P.DH, tall = P.tall, u = Math.min(W, H);
    const unit = (x, y) => { const l = Math.hypot(x, y); return [x/l, y/l]; };
    const look = (day, lit) => { P.day = day; P.lit = lit; };       // how the next parts are lit: 0 a silhouette … 1 in full sun, and where the light comes from
    P.edges = []; P.panels = []; P.lamps = []; P.nav = [];
    // RIGHT. A second wing, further off; the white module beyond; then the tall wing on its mast, with the box it unrolled from.
    const root = tall ? [W*0.83, H*0.86] : [W*0.775, H*0.80], tip = tall ? [W*0.70, H*0.20] : [W*0.715, H*0.07];
    const wd = unit(tip[0] - root[0], tip[1] - root[1]), wn = [-wd[1], wd[0]], wl = Math.hypot(tip[0] - root[0], tip[1] - root[1]), w0 = u*0.058;
    look(0.72, [-1, -0.4]);
    { const r2 = tall ? [W*0.97, H*0.70] : [W*0.868, H*0.66], t2 = tall ? [W*0.90, H*0.30] : [W*0.832, H*0.27], d2 = unit(t2[0] - r2[0], t2[1] - r2[1]);
      K.blanket(r2[0], r2[1], d2[0], d2[1], Math.hypot(t2[0] - r2[0], t2[1] - r2[1]), w0*0.6, w0*0.56, 0.8, true); }
    look(1, [-1, -0.35]);
    { const r = Math.min(u*0.10, W*0.15), p = [tall ? W*1.02 : W*0.965, -H*0.04], d = unit(0.02, 1), n = [-d[1], d[0]], len = H*(tall ? 0.50 : 0.62);
      const on = (a, v) => [p[0] + d[0]*a + n[0]*v*r, p[1] + d[1]*a + n[1]*v*r];                         // `a` along it, `v` across it (1: its left edge as we see it)
      hull(on(len - r*0.4, 0), d, H*0.07, r*0.9, r*0.52, 0);                                             // its end, drawing in
      hull(p, d, len, r, r, 4, true);
      for(const a of [0.30, 0.66]){ const q = on(len*a, 0);                                              // two dark bands round it
        c.save(); c.translate(q[0], q[1]); c.rotate(Math.atan2(d[1], d[0])); c.fillStyle = 'rgba(30,38,62,0.42)'; c.fillRect(0, -r, r*0.11, r*2); c.restore(); }
      { const q = on(len*0.47, 0.42), rr = r*0.2;                                                        // a round port, and a handrail down its near side
        c.beginPath(); c.ellipse(q[0], q[1], rr*0.7, rr, 0, 0, Math.PI*2); c.fillStyle = 'rgba(24,30,52,0.8)'; c.fill(); c.strokeStyle = 'rgba(250,252,255,0.7)'; c.lineWidth = hair*1.4; c.stroke(); }
      c.strokeStyle = 'rgba(40,52,84,0.5)'; c.lineWidth = hair*1.2; c.beginPath();
      { const a = on(len*0.1, 0.62), b = on(len*0.86, 0.62); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke(); }
    hull(root, [-wd[0], -wd[1]], (H - root[1])*1.2 + 30, w0*0.42, w0*0.42, 2, true);                     // the mast's foot, running off the bottom
    K.blanket(root[0], root[1], wd[0], wd[1], wl, w0, w0*0.9, 1, false);
    hull([root[0] - wn[0]*w0*1.18, root[1] - wn[1]*w0*1.18], wn, w0*2.36, w0*0.2, w0*0.2, 0);          // the box across its root
    P.nav.push([root[0] + wn[0]*w0*1.18, root[1] + wn[1]*w0*1.18, 1, 1.3, 2.6]);                        // a green light at its end
    // BOTTOM. Some truss, right of the middle; and left of it the node, with the Cupola standing on it.
    look(0.5, [-0.4, -1]);
    { const bx = tall ? 0.60 : 0.60, a = [W*bx, H + 12], b = [W*(bx + (tall ? 0.16 : 0.10)), H - u*0.11];
      K.beam([W*(bx + (tall ? 0.12 : 0.075)), H + 12], [W*(bx - 0.012), H - u*0.075], u*0.011);
      K.beam(a, b, u*0.016);
      box(W*(bx + 0.02) , H - u*0.062, u*0.034, u*0.022, 0.6); box(W*(bx + (tall ? 0.10 : 0.062)), H - u*0.036, u*0.026, u*0.018, 0.4); }
    { const cx = tall ? W*0.34 : W*0.40, r = u*0.075, y = H - u*0.012, half = tall ? W*0.30 : W*0.135;
      look(0.55, [-0.3, -1]);
      hull([cx - half, y + r*0.05], unit(1, -0.035), half*2, r, r, 3);                                   // the node, along the bottom edge
      const top = y - r*0.96, tall2 = u*0.066, r0 = u*0.078, r1 = u*0.052;
      hull([cx, top + 2], [0, -1], tall2, r0, r1, 0, true);                                              // the Cupola: its drum, drawing in...
      K.cupola([cx, top - tall2 + 1], 0, r1/10.6, r1*0.36/10.6, r1*2.6, P.lamps);                        // ...its top window, seen at a slant...
      for(const v of [-0.62, 0, 0.62]) K.pane([cx + v*(r0 + r1)/2, top - tall2*0.46], u*0.0095, u*0.036, P.lamps);   // ...and three of its side windows
      P.nav.push([cx + half*0.82, y - r*0.98, 2, 0.5, 3.4]); }                                           // a white light on the node
    // LEFT. The edge of a module, and nearer, hanging in from the top, a docked capsule with its two small wings. In silhouette.
    look(0, [1, -0.55]);
    { const r = Math.min(u*0.105, W*0.16), p = [-W*0.035, H*(tall ? 0.56 : 0.50)], d = unit(0.2, 1), len = H*0.62;
      hull(p, d, len, r, r, 4, true);
      P.tether = [p[0] + r*0.82 + d[0]*len*0.3, p[1] + len*0.3];                                            // Lumina's tether clips on to this module's handrail
      box(p[0] + r*0.5, p[1] + len*0.22, r*0.34, r*0.5, 0.5); box(p[0] + r*0.62, p[1] + len*0.4, r*0.3, r*0.3, 0.35);
      c.strokeStyle = rim(1.1); c.lineWidth = hair; c.beginPath(); c.moveTo(p[0] + r*0.82 + d[0]*len*0.06, p[1] + len*0.06); c.lineTo(p[0] + r*0.82 + d[0]*len*0.5, p[1] + len*0.5); c.stroke(); }
    { const s = Math.min(u*0.0135, W*0.26/25.2), d = unit(0.08, 1), n = [-d[1], d[0]], p = [W*(tall ? 0.14 : 0.105), -s*4];
      const on = (a, v) => [p[0] + d[0]*a*s + n[0]*v*s, p[1] + d[1]*a*s + n[1]*v*s];                     // `a` along it from its nose, `v` to its left
      for(const side of [1, -1]){ const q = on(30, side*11.5); K.blanket(q[0], q[1], n[0]*side, n[1]*side, 15*s, 4.6*s, 4.6*s, 0.9, true); }     // its own two small wings
      K.capsule(p, d, s);
      { const q = on(15, -3.2), rr = 2.1*s;                                                             // its porthole: dark glass, a rim of light
        c.beginPath(); c.arc(q[0], q[1], rr, 0, Math.PI*2); c.fillStyle = '#020309'; c.fill(); c.strokeStyle = rim(1.5); c.lineWidth = hair*1.2; c.stroke();
        c.strokeStyle = rim(0.8); c.beginPath(); c.arc(q[0], q[1], rr*0.62, 0, Math.PI*2); c.stroke(); }
      { const a = on(37.5, -5), b = on(49, -9);                                                         // an antenna off its tail
        c.strokeStyle = '#0a0c16'; c.lineWidth = Math.max(hair*2, 0.16*s); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        c.strokeStyle = rim(1.2); c.lineWidth = hair; c.beginPath(); c.moveTo(a[0] + 1, a[1]); c.lineTo(b[0] + 1, b[1]); c.stroke();
        P.nav.push([b[0], b[1], 0, 0, 2.6]); } }                                                         // a red light at its tip
    look(0, null);
  }
  // Its pictures, for this screen: the station (one picture), and the daylight's gradients, in the forward view's own
  // coordinates (they are drawn turned over with the rest of the Earth).
  function stormsOutBake(G){
    if(storms.outPlan && storms.outPlan.heatRim) storms.outPlan.heatRim.width = storms.outPlan.heatRim.height = 0;
    const P = stormsOutPlan(G, storms.plan.dpr), dpr = P.dpr, { W, H, R } = G, gx = G.C.x, gy = G.C.y;
    const cv = storms.outPic || doc.createElement('canvas'), w = Math.max(2, Math.ceil((W + P.m*2)*dpr)), h = Math.max(2, Math.ceil((H + P.m*2)*dpr));
    if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    c.setTransform(dpr*P.k, 0, 0, dpr*P.k, P.m*dpr, P.m*dpr);
    stormsOutPaint(c, P);
    storms.outPic = cv; storms.outPlan = P; storms.outKey = G.key;
    stormsDayBake(G);
  }
  // The Earth's daylight colours, for this screen (looking out draws with them, and so does the forward view's ending).
  function stormsDayBake(G){
    const { W, H, R } = G, gx = G.C.x, gy = G.C.y;
    // The sea, rings about the Earth's centre: deep blue well in from the limb, paler toward it; solid up to the limb, nothing past it.
    const DEPTH = H*STORMS.DEPTH, rim = DEPTH/(DEPTH + 1.2);
    const sea = gradCtx.createRadialGradient(gx, gy, R - DEPTH, gx, gy, R + 1.2);
    sea.addColorStop(0, '#06204c'); sea.addColorStop(0.45*rim, '#0b3474'); sea.addColorStop(0.78*rim, '#1552a4');
    sea.addColorStop(0.93*rim, '#2a76cc'); sea.addColorStop(rim, '#4f9ae6'); sea.addColorStop(1, 'rgba(79,154,230,0)');
    // The air over it, laid on after the cloud so the far cloud sinks into it: a blue veil thickening toward the limb, the limb itself near white.
    const air = gradCtx.createRadialGradient(gx, gy, R - DEPTH, gx, gy, R + 1.2);
    air.addColorStop(0, 'rgba(60,130,230,0)'); air.addColorStop(0.78*rim, 'rgba(60,130,230,0)'); air.addColorStop(0.90*rim, 'rgba(70,140,235,0.30)');
    air.addColorStop(0.962*rim, 'rgba(110,176,250,0.62)'); air.addColorStop(0.991*rim, 'rgba(176,220,255,0.90)'); air.addColorStop(rim, 'rgba(232,246,255,1)');
    air.addColorStop(1, 'rgba(232,246,255,0)');
    // The line of air on the limb and the glow off it, rings from the limb outward, added as light: near white on the
    // limb, a bright blue just off it, then a deep blue thinning out into the black. And the same again, taller and
    // softer, for the voice to lay over it.
    const glowH = H*STORMS.OUT_GLOW_TALL, wideH = glowH*STORMS.VOICE_REACH*1.4;
    const glow = gradCtx.createRadialGradient(gx, gy, R, gx, gy, R + glowH);
    glow.addColorStop(0, 'rgba(214,238,255,0.95)'); glow.addColorStop(0.06, 'rgba(120,190,255,0.90)'); glow.addColorStop(0.18, 'rgba(52,120,255,0.55)');
    glow.addColorStop(0.45, 'rgba(26,62,210,0.18)'); glow.addColorStop(1, 'rgba(10,20,120,0)');
    const wide = gradCtx.createRadialGradient(gx, gy, R, gx, gy, R + wideH);
    wide.addColorStop(0, 'rgba(190,226,255,0.30)'); wide.addColorStop(0.08, 'rgba(96,160,255,0.34)'); wide.addColorStop(0.35, 'rgba(40,84,230,0.16)'); wide.addColorStop(1, 'rgba(12,24,130,0)');
    storms.dayKey = G.key;
    storms.outGrad = { sea, air, glow, wide, glowTop: Math.max(0, G.apex.y - glowH - 2), wideTop: Math.max(0, G.apex.y - wideH - 2) };
  }
  // The Earth by day, where the forward view has it (looking out turns the page over first; the ending lays it over the night).
  function stormsDayEarth(now, G){
    const O = storms.outGrad, W = G.W, H = G.H, TWO = Math.PI*2, st = storms.t;
    // the line of air and its glow, as light, off the limb; the voice lifts it and lays the taller one over it
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, STORMS.OUT_GLOW + STORMS.GLOW_BREATH*Math.sin(st*TWO/STORMS.GLOW_BREATH_S) + STORMS.VOICE_GLOW*storms.voice);
    ctx.fillStyle = O.glow; ctx.fillRect(0, O.glowTop, W, storms.glowBottom - O.glowTop);
    if(storms.voice > 0.01){
      ctx.globalAlpha = STORMS.VOICE_WIDE*storms.voice;
      ctx.fillStyle = O.wide; ctx.fillRect(0, O.wideTop, W, storms.glowBottom - O.wideTop);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // the sea; the cloud over it, laid down and then added again as light, so it stands white in the sun (the towns' share of the forward view's work); the lightning inside it; the air over them all
    const top = G.apex.y - 3, dprNow = fr.full, cloud = storms.isles.dark;
    ctx.fillStyle = O.sea; ctx.fillRect(0, top, W, H - top);
    for(let i = 0; i < cloud.length; i++) stormsIsle(cloud[i], G, dprNow);
    ctx.globalCompositeOperation = 'lighter';
    for(let i = 0; i < cloud.length; i++) stormsIsle(cloud[i], G, dprNow);
    ctx.globalCompositeOperation = 'screen';
    if(storms.flashes.length) stormsFlashes(now, G);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = O.air; ctx.fillRect(0, top, W, H - top);
  }
  // ---- The ending ----
  // The reveal opens the scene for a song; this closes it. In the song's last
  // half minute the Sun comes up on the limb (the sunrise the scene already
  // has, brought on and taken all the way), its light swells, and the daylight
  // spreads from it across the Earth and the sky: the towns go under a blue
  // sea and white cloud, the stars go out. On the last note the whole view is
  // in daylight. It is held a few seconds, and then the station flies on into
  // the night again.
  //
  // It is a place in the song, not an event: wind the song back and the
  // daylight draws back to the Sun; let it run and it comes again. None with
  // Reduce Motion, in Play mode, with the microphone, or for a short song.
  //
  // The day's Earth is the looking-out view's (stormsDayEarth), drawn the right
  // way up on a spare screen of pixels, cut to a soft-edged round about the Sun,
  // and laid over the night. The spare screen is kept only while there is an
  // ending to draw.
  // How far the daylight has got at a distance d from the Sun: 1 inside its edge … 0 beyond, soft between. (reach: where the edge is)
  function stormsEndingRound(reach, soft, level){
    const S = storms.sun, d0 = Math.max(0, reach - soft), d1 = reach + soft;
    if(d1 <= 1) return null;
    const g = ctx.createRadialGradient(S.x, S.y, d0, S.x, S.y, d1);
    for(let i = 0; i <= 6; i++){
      const d = d0 + (d1 - d0)*i/6, u = clamp01((d - (reach - soft))/(2*soft));
      g.addColorStop(i/6, 'rgba(0,0,0,' + (level*(1 - u*u*(3 - 2*u))).toFixed(3) + ')');
    }
    return g;
  }
  // The song's read: how far into its ending it is, 0 … 1 (and eased, so nothing about it is ever sudden).
  function stormsEndingStep(now, dt, move, fresh){
    const en = storms.end, rv = storms.rv;
    let to = 0;
    if(move && STORMS.ENDING > 0 && !fr.mic && !fr.game && !rv.on && fr.player && isFinite(fr.player.len) && fr.player.len >= STORMS.ENDING_MIN_SONG_S){
      if(en.landed) to = now - en.landed < STORMS.ENDING_HOLD_S*1000 ? 1 : 0;                       // the last note has gone: held a moment, then back to the night
      else if(fr.player.at > 0) to = clamp01(1 - (fr.player.len - fr.player.at)/STORMS.ENDING_S);
    }
    if(fresh) en.e = to;                                      // (the scene has just come on screen: it is wherever the song is)
    else en.e += (to - en.e)*(1 - Math.exp(-dt/(to > en.e ? 0.5 : STORMS.ENDING_BACK_S)));
    if(rv.on) en.e *= 1 - clamp01(rv.dark);                   // a new song's reveal: its dark takes the daylight with it
    if(en.e < 0.01 && to === 0) en.e = 0;
    if(en.buf && en.e < STORMS.ENDING_DAY[0]){ en.buf.width = en.buf.height = 0; en.buf = en.bctx = null; }   // no daylight on the Earth now: its screen of pixels is given back
    return en.e;
  }
  // Over the stars, before the airglow: the sky going dark round the Sun, as far as the daylight has spread (by day the stars cannot be seen).
  function stormsEndingSky(G, e){
    const day = clamp01((e - STORMS.ENDING_DAY[0])/(STORMS.ENDING_DAY[1] - STORMS.ENDING_DAY[0]));   // (evenly: its edge is soft already)
    if(day <= 0) return;
    const far = Math.hypot(Math.max(storms.sun.x, G.W - storms.sun.x), Math.max(storms.sun.y, G.H - storms.sun.y)), soft = STORMS.ENDING_SOFT*Math.max(G.W, G.H);
    const g = stormsEndingRound(-soft + day*(far + 2*soft), soft, 0.94);
    if(!g) return;
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
  }
  // The Sun's wider light, added in the sky before the Earth goes over it (the limb hides the half of it below the horizon).
  function stormsEndingSun(e){
    const a = sstep(STORMS.ENDING_BLOOM[0], STORMS.ENDING_BLOOM[1], e)*STORMS.ENDING_BLOOM_LEVEL, S = storms.sun;
    if(a < 0.004) return;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a);
    ctx.fillStyle = S.bloom; ctx.fillRect(S.x - S.br, S.y - S.br, S.br*2, S.br*2);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  // Over the night's Earth: the day's, as far as the daylight has spread; and a little of the Sun's light spilling over the limb.
  function stormsEndingDay(now, G, e){
    const day = clamp01((e - STORMS.ENDING_DAY[0])/(STORMS.ENDING_DAY[1] - STORMS.ENDING_DAY[0])), en = storms.end, S = storms.sun;
    if(day > 0){
      if(storms.dayKey !== G.key) stormsDayBake(G);
      const far = Math.hypot(Math.max(S.x, G.W - S.x), Math.max(S.y, G.H - S.y)), soft = STORMS.ENDING_SOFT*Math.max(G.W, G.H);
      const main = ctx, cw = main.canvas.width, ch = main.canvas.height;
      if(!en.buf){ en.buf = doc.createElement('canvas'); en.bctx = en.buf.getContext('2d'); }
      if(en.buf.width !== cw || en.buf.height !== ch){ en.buf.width = cw; en.buf.height = ch; }
      const b = en.bctx, sc = cw/viewW;
      b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, cw, ch);
      b.setTransform(sc, 0, 0, ch/viewH, 0, 0);
      try{
        ctx = b;
        stormsDayEarth(now, G);
        const round = stormsEndingRound(-soft + day*(far + 2*soft), soft, 1);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-in';
        ctx.fillStyle = round || 'rgba(0,0,0,0)'; ctx.fillRect(0, 0, viewW, viewH);
        ctx.globalCompositeOperation = 'source-over';
      } finally { ctx = main; }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(en.buf, 0, 0, viewW, viewH);
    }
    const a = sstep(STORMS.ENDING_BLOOM[0], STORMS.ENDING_BLOOM[1], e)*STORMS.ENDING_BLOOM_LEVEL*0.5;
    if(a > 0.004){
      ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = Math.min(1, a);
      ctx.fillStyle = S.bloom; ctx.fillRect(S.x - S.br, S.y - S.br, S.br*2, S.br*2);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  }
  // ---- The small wonders ----
  // Three things the sky does now and then, of its own accord. None answers a
  // beat; each is small, and each comes and goes softly.
  //
  //   a shooting star   From the station they burn below us, in the air over
  //                     the Earth: a thin pale streak across its dark, just
  //                     under the horizon (through the Cupola: across the
  //                     ground below), gone in about a second. One a minute
  //                     or so; oftener in a song's quiet passages, when the
  //                     lightning rests.
  //   the Moon          A thin crescent, lit from where the Sun rises, its
  //                     dark side faintly lit by the Earth. It comes up from
  //                     behind the horizon a little after the scene opens,
  //                     pressed flat by the air it is seen through, and climbs
  //                     with the stars until the station hides it; then not
  //                     again for some minutes. Looking out, the same Moon
  //                     stands in the black off the limb.
  //   a satellite       A steady point crossing the stars, in a third of a
  //                     minute: out of the Earth's shadow, a soft glint off
  //                     its panels on the way, and into the shadow again.
  //
  // FLASH SAFETY. The shooting star is a line about two points thick with a head a
  // few points across; it swells over 0.15 s at the quickest and fades over
  // 0.45 s or more, two at once at the very most. The satellite's glint is a
  // point's halo, swelling over a second.
  // Reduce Motion: none of them. None starts while a song's reveal runs (what
  // is in the sky then is under the reveal's dark with the rest), or in the
  // ending's daylight, where only the Moon's crescent can be seen.
  function stormsWondersStep(dt, G, move, playing, ending, rise, view){   // view: 0 the forward one, 1 looking out, 2 through the Cupola. rise: how far the stars have risen this frame
    const w = storms.won, mo = w.moon, t = storms.t, span = (a, u) => a[0] + (a[1] - a[0])*(u === undefined ? Math.random() : u);
    if(!move || !(STORMS.WONDERS > 0)){ w.meteors.length = 0; w.sat = null; mo.up = false; return; }
    if(w.meteorIn < 0){ w.meteorIn = span(STORMS.METEOR_FIRST_S); w.satIn = span(STORMS.SAT_FIRST_S); mo.at = STORMS.MOON_FIRST_S; }
    const night = !storms.rv.on && ending < 0.2;
    // the shooting stars: the clock to the next runs quicker in a quiet passage
    for(let i = w.meteors.length - 1; i >= 0; i--) if(t - w.meteors[i].t0 >= w.meteors[i].dur) w.meteors.splice(i, 1);
    w.meteorIn -= dt*(1 + (STORMS.METEOR_QUIET - 1)*playing*(1 - stormsFull()));
    if(w.meteorIn <= 0){
      if(night && view !== 1 && w.meteors.length < 2 && STORMS.METEOR_LEVEL > 0){ stormsMeteorGo(G, view === 2); w.meteorIn = span(STORMS.METEOR_EVERY_S); }
      else w.meteorIn = 3 + Math.random()*5;                 // not now (the reveal, the daylight, the view of the day side): soon
    }
    // the satellite
    if(w.sat && t - w.sat.t0 >= w.sat.dur) w.sat = null;
    w.satIn -= dt;
    if(w.satIn <= 0){
      if(night && view === 0 && !w.sat && STORMS.SAT_LEVEL > 0){
        const dir = Math.random() < 0.5 ? 1 : -1, x0 = 0.5 - dir*(0.34 + Math.random()*0.1), y0 = 0.24 + Math.random()*0.42;
        w.sat = { t0: t, dur: span(STORMS.SAT_S), x0, y0, x1: x0 + dir*(0.6 + Math.random()*0.15), y1: Math.max(0.16, Math.min(0.8, y0 + (Math.random() - 0.5)*(G.tall ? 0.5 : 0.3))), glint: 0.35 + Math.random()*0.3 };
        w.satIn = span(STORMS.SAT_EVERY_S);
      } else w.satIn = 4 + Math.random()*6;
    }
    // the Moon: it rises as the stars do, and leaves by the top
    if(mo.up){
      mo.p += rise;
      if(!stormsMoonSpot(G)){ mo.up = false; mo.at = t + STORMS.MOON_REST_S; }
    } else if(t >= mo.at && STORMS.MOON_LEVEL > 0){
      mo.up = true; mo.p = 0; stormsMoonSpot(G);
      mo.p = -(mo.h + mo.r*1.3)/(G.F*Math.cos(G.sky.lean));  // from just behind the horizon
    }
  }
  // Where the Moon is, in the forward view's own frame (looking out turns it over with the Earth): its middle, its radius, and h, how far
  // above the horizon its middle stands. False once it has left by the top.
  function stormsMoonSpot(G){
    const S = G.sky, mo = storms.won.moon, cl = Math.cos(S.lean), sl = Math.sin(S.lean);
    const r = Math.max(10, G.mn*STORMS.MOON_SIZE), lx = (G.W*STORMS.MOON_AT[G.tall ? 1 : 0] - S.ox)/cl, ly = -G.F*mo.p;   // (up the sky's own leaning line, as the stars go)
    const x = S.ox + lx*cl - ly*sl, y = S.oy + lx*sl + ly*cl, dx = x - G.C.x;
    mo.x = x; mo.y = y; mo.r = r; mo.h = G.C.y - Math.sqrt(Math.max(0, G.R*G.R - dx*dx)) - y;
    return y > -r*2.7;
  }
  // Its two pictures, for this screen: the dark side (a near-black disc with the Earth's faint light on it and its seas: it hides the stars
  // behind it), and the lit crescent with the soft light round it.
  function stormsMoonBake(G){
    const mo = storms.won.moon, r = mo.r, dpr = storms.plan ? storms.plan.dpr : fr.full, pad = r*2.6, n = Math.max(8, Math.ceil(pad*2*dpr)), TWO = Math.PI*2;
    const sheet = old => { const cv = old || doc.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, n/2, n/2); return c; };
    let c = sheet(mo.dark); mo.dark = c.canvas;
    const body = c.createRadialGradient(-r*0.25, -r*0.3, 0, 0, 0, r);
    body.addColorStop(0, '#221e44'); body.addColorStop(0.7, '#181533'); body.addColorStop(1, '#0f0d22');
    c.beginPath(); c.arc(0, 0, r, 0, TWO); c.fillStyle = body; c.fill();
    c.save(); c.clip();
    for(const [x, y, q] of [[-0.30, -0.26, 0.52], [-0.44, 0.26, 0.44], [0.06, 0.20, 0.36]]) stormsBlob(c, x*r, y*r, q*r, '5,4,16', 0.34);   // its seas, barely there
    c.restore();
    c = sheet(mo.lit); mo.lit = c.canvas;
    const halo = c.createRadialGradient(0, 0, r*0.7, 0, 0, pad);
    halo.addColorStop(0, 'rgba(200,190,255,0.22)'); halo.addColorStop(0.3, 'rgba(172,154,255,0.09)'); halo.addColorStop(1, 'rgba(150,120,255,0)');
    c.fillStyle = halo; c.fillRect(-pad, -pad, pad*2, pad*2);
    // the crescent: lit from where the Sun rises (it is below the horizon, off to one side)
    c.rotate(Math.atan2(G.mn*0.22, G.W*(STORMS.SUNRISE_AT[G.tall ? 1 : 0] - STORMS.MOON_AT[G.tall ? 1 : 0])));
    const inner = r*(1 - 2*Math.max(0.05, Math.min(0.5, STORMS.MOON_LIT))), light = c.createLinearGradient(inner*0.6, 0, r, 0);
    light.addColorStop(0, '#a79cd4'); light.addColorStop(0.45, '#e2daff'); light.addColorStop(1, '#fcfaff');
    c.beginPath(); c.arc(0, 0, r, -Math.PI/2, Math.PI/2); c.ellipse(0, 0, Math.max(0.01, inner), r, 0, Math.PI/2, -Math.PI/2, true); c.closePath();
    c.fillStyle = light; c.fill();
    mo.pad = pad; mo.key = G.key;
  }
  // part 0: its dark side, over the stars; 1: its crescent. Both before the Earth is drawn, which hides what is still behind the horizon.
  function stormsMoon(G, part, level){
    const mo = storms.won.moon;
    if(!mo.up || !(level > 0.004)) return;
    stormsMoonSpot(G);
    if(mo.h < -mo.r*2.7) return;
    if(mo.key !== G.key || !mo.lit) stormsMoonBake(G);
    const low = sstep(0, mo.r*5, mo.h);                      // low in the air it is flatter, and dimmer
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(1, level*(part ? STORMS.MOON_LEVEL*(0.62 + 0.38*low) : 1));
    ctx.translate(mo.x, mo.y); ctx.scale(1, STORMS.MOON_FLAT + (1 - STORMS.MOON_FLAT)*low);
    ctx.drawImage(part ? mo.lit : mo.dark, -mo.pad, -mo.pad, mo.pad*2, mo.pad*2);
    ctx.restore();
  }
  // The satellite: a point and its small halo, among the stars (before the Earth and the station, which hide it as it passes behind them).
  function stormsSat(G){
    const s = storms.won.sat;
    if(!s) return;
    const u = (storms.t - s.t0)/s.dur;
    if(u <= 0 || u >= 1) return;
    const x = G.W*(s.x0 + (s.x1 - s.x0)*u), y = G.apex.y*(s.y0 + (s.y1 - s.y0)*u);
    const gl = Math.exp(-Math.pow((u - s.glint)*s.dur/0.9, 2)), a = sstep(0, 0.14, u)*(1 - sstep(0.8, 1, u))*(0.5 + 0.5*gl)*STORMS.SAT_LEVEL;   // (the glint: up and down over a second or so each way)
    if(a < 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,246,226,' + Math.min(1, a).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(x, y, 1.15 + 0.5*gl, 0, Math.PI*2); ctx.fill();
    const hs = 12 + 16*gl;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(0.9, a*(0.4 + 0.6*gl));
    ctx.drawImage(storms.bigSprite[0], x - hs/2, y - hs/2, hs, hs);
    ctx.restore();
  }
  // A shooting star sets out. In the forward view: in the air over the Earth, a little under the horizon, running along it and down. Through
  // the Cupola: across the ground under the middle pane, any way.
  function stormsMeteorGo(G, down){
    const L = STORMS.METEOR_LONG, D = STORMS.METEOR_S, len = G.mn*(L[0] + Math.random()*(L[1] - L[0]))*(down ? 1.5 : 1), dir = Math.random() < 0.5 ? 1 : -1;
    let x, y, a;
    if(down){                                                // (across the round pane in the middle, where there is the most glass to see it through)
      const P = storms.cupPlan, pane = P ? P.k*890*STORMS_CUPOLA.mid/STORMS_CUPOLA.R : G.mn*0.3, far = Math.sqrt(Math.random())*pane*0.5, at = Math.random()*Math.PI*2;
      a = Math.random()*Math.PI*2;
      x = G.W/2 + Math.cos(at)*far - Math.cos(a)*len/2; y = G.H/2 + Math.sin(at)*far - Math.sin(a)*len/2;
    }
    else {
      x = G.W*(0.5 - dir*(0.04 + Math.random()*0.34));
      const dx = x - G.C.x;
      y = G.C.y - Math.sqrt(Math.max(0, G.R*G.R - dx*dx)) + G.H*(0.022 + Math.random()*0.085);
      a = 0.10 + Math.random()*0.34; if(dir < 0) a = Math.PI - a;
    }
    storms.won.meteors.push({ down: !!down, x, y, vx: Math.cos(a), vy: Math.sin(a), len, t0: storms.t, dur: Math.max(0.9, D[0] + Math.random()*(D[1] - D[0])), w: 1.6 + Math.random()*0.9 });
  }
  // Those in flight in this view: a thin streak, bright at its head and thinning to nothing behind, screened over what is below it.
  function stormsMeteors(down){
    const list = storms.won.meteors;
    if(!list.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
    for(const m of list){
      const u = (storms.t - m.t0)/m.dur;
      if(m.down !== !!down || u <= 0 || u >= 1) continue;
      const a = sstep(0, 0.17, u)*(1 - sstep(0.5, 1, u))*STORMS.METEOR_LEVEL;
      if(a < 0.01) continue;
      const d = m.len*u*(1.5 - 0.5*u), tail = Math.min(d, m.len*0.5) + 2;      // it slows a little as it burns out
      const hx = m.x + m.vx*d, hy = m.y + m.vy*d, tx = hx - m.vx*tail, ty = hy - m.vy*tail, g = ctx.createLinearGradient(tx, ty, hx, hy);
      g.addColorStop(0, 'rgba(150,120,255,0)'); g.addColorStop(0.55, 'rgba(186,166,255,0.40)'); g.addColorStop(1, 'rgba(240,234,255,1)');
      ctx.globalAlpha = Math.min(1, a); ctx.strokeStyle = g; ctx.lineWidth = m.w;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.globalAlpha = Math.min(1, a*0.9); ctx.drawImage(storms.bigSprite[2], hx - 7, hy - 7, 14, 14);
    }
    ctx.restore();
  }
  // ---- Through the Cupola ----
  // The third view (the style after looking out): straight down at the night
  // side through the Cupola's seven windows, six panes round one. Under the
  // glass, the forward view's own ground: its towns and roads, its cloud, its
  // lightning, laid flat (stormsSpot and stormsLay, with storms.down set) and
  // gliding slowly down the screen. Over it, the window frame, near-black, one
  // picture painted from the shared parts' light (stormsParts) and the Cupola's
  // own measures (STORMS_CUPOLA: the small Cupola on the station is drawn from
  // the same).
  //
  // The music is the forward view's: the kick lights a cloud from inside, a big
  // moment sends a chain across the cloud and a gold glint along the frames, and
  // the voice lifts the faint violet in the air below. One thing is this view's
  // own: the frames catch the lightning's light, a pale rim along their edges
  // that comes and goes with each flash (CUPOLA_RIM).
  //
  // Reduce Motion: a still frame. No reveal, no sprite, no ending here.
  // Where the ground is, from straight above: K screen points for one Earth radius of ground, the track down the middle, d = 0 just off the bottom.
  function stormsDownGeo(G){
    if(storms.downGeo && storms.downGeo.key === G.key) return storms.downGeo;
    const K0 = STORMS.CUPOLA_ZOOM*G.H/Math.max(0.1, G.loop - 0.08);                 // one loop of ground, less a margin at each end where an island comes and goes unseen, fills the height
    const K = Math.max(K0, (G.W/2 + 0.04*K0)/G.xMax);                              // (and wide enough that there is ground out to both edges)
    return storms.downGeo = { key: G.key, K, cx: G.W/2, y0: G.H + 0.04*K };
  }
  function stormsCupolaPlan(G, dpr){
    // The hexagon's corners are 890 away on its sheet. On screen: as large as lets the pane on the long side show whole, and the round one with its ring fit the short side.
    const C = STORMS_CUPOLA, long = Math.max(G.W, G.H), short = Math.min(G.W, G.H);
    const Rc = Math.min((long/2 - (G.tall ? 20 : 30))/(C.out/C.R*Math.cos(Math.PI/6 - C.gap)), (short/2 - 8)/(C.in/C.R)), k = Rc/890;
    return { k, ox: G.W/2, oy: G.H/2, dpr, m: 4, hair: Math.max(0.55, 1.12/(k*dpr)), tall: G.tall, hw: G.W/2/k + 8, hh: G.H/2/k + 8, edges: [], lamps: [], nav: [], lit: null, day: 0 };
  }
  // The window frame, seen from inside (rim: only the light its edges catch from a flash, for laying over it).
  function stormsCupolaPaint(c, P, rim){
    const K = stormsParts(c, P, 0), C = STORMS_CUPOLA, U = 890/C.R, TWO = Math.PI*2, rot = P.tall ? Math.PI/6 : 0, hair = P.hair;
    const pt = (r, a) => [Math.cos(a + rot)*r*U, Math.sin(a + rot)*r*U];
    const panes = () => {                                    // the seven, as one path
      c.beginPath();
      for(let i = 0; i < 6; i++){
        const a0 = i*Math.PI/3 + Math.PI/6 + C.gap, a1 = (i + 1)*Math.PI/3 + Math.PI/6 - C.gap, q = [pt(C.in, a0), pt(C.out, a0), pt(C.out, a1), pt(C.in, a1)];
        c.moveTo(q[0][0], q[0][1]); for(let j = 1; j < 4; j++) c.lineTo(q[j][0], q[j][1]); c.closePath();
      }
      c.moveTo(C.mid*U, 0); c.arc(0, 0, C.mid*U, 0, TWO);
    };
    c.lineJoin = 'round';
    if(rim){                                                 // the frames' edges, alight: a soft pale violet along every pane, on the frame's side of it only
      c.shadowColor = 'rgba(190,176,255,0.95)'; c.shadowBlur = 26*P.k*P.dpr*0.5;
      c.strokeStyle = 'rgba(206,194,255,0.9)'; c.lineWidth = 5; panes(); c.stroke(); c.stroke();
      c.shadowBlur = 0; c.shadowColor = 'transparent';
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; panes(); c.fill();
      c.globalCompositeOperation = 'source-over';
      return;
    }
    P.edges = []; P.lamps = []; P.nav = [];
    // the wall of it: near-black, a little of the sheen toward the middle (the kit's own night tone)
    const wall = c.createRadialGradient(0, 0, C.mid*U, 0, 0, C.R*U*1.25);
    wall.addColorStop(0, K.tone(0.34)); wall.addColorStop(0.3, K.tone(0.2)); wall.addColorStop(0.72, K.tone(0.1)); wall.addColorStop(1, K.tone(0.03));
    c.fillStyle = wall; c.fillRect(-P.hw, -P.hh, P.hw*2, P.hh*2);
    // its seams: the hexagon's own edge, and a line down the middle of each spoke
    c.strokeStyle = K.rim(0.55); c.lineWidth = hair*1.2; c.beginPath();
    for(let i = 0; i <= 6; i++){ const q = pt(C.R, i*Math.PI/3 + Math.PI/6); if(i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
    c.stroke();
    c.strokeStyle = 'rgba(120,130,170,0.14)'; c.lineWidth = hair; c.beginPath();
    for(let i = 0; i < 6; i++){ const a = i*Math.PI/3 + Math.PI/6; K.line(pt(C.in*0.93, a), pt(C.R, a)); }
    c.stroke();
    // its bolts: round the ring, down each spoke, along the outer frame
    c.fillStyle = K.rim(0.5);
    const bolt = q => { c.moveTo(q[0] + 2.4, q[1]); c.arc(q[0], q[1], 2.4, 0, TWO); };
    c.beginPath();
    for(let i = 0; i < 24; i++) bolt(pt((C.mid + C.in*Math.cos(Math.PI/6 - C.gap))/2, i*TWO/24 + TWO/48));
    for(let i = 0; i < 6; i++){ const a = i*Math.PI/3 + Math.PI/6; for(let j = 0; j < 5; j++){ const r = C.in + 0.5 + (C.out - C.in - 1)*j/4; bolt(pt(r, a - 0.045*C.in/r*1.6)); bolt(pt(r, a + 0.045*C.in/r*1.6)); } }
    for(let i = 0; i < 6; i++){ const a = i*Math.PI/3; for(let j = -3; j <= 3; j++) bolt(pt((C.out + C.R*Math.cos(Math.PI/6))/2/Math.cos(j*0.068), a + j*0.068)); }
    c.fill();
    // two small lit dials on the ring (their glow swells with the voice, as the station's windows do), and three small lights
    { const r = (C.mid + C.in*Math.cos(Math.PI/6 - C.gap))/2;
      K.pane(pt(r, Math.PI/6), 3.2, 30, P.lamps); K.pane(pt(r, Math.PI/6 + Math.PI), 3.2, 30, P.lamps);
      const mid = (C.in + C.out)/2;
      { const q = pt(mid, Math.PI/2); P.nav.push([q[0], q[1], 2, 0.5, 3.4]); }
      { const q = pt(mid, Math.PI/2 + Math.PI/3); P.nav.push([q[0], q[1], 1, 1.3, 2.6]); }
      { const q = pt(mid, Math.PI/2 + 4*Math.PI/3); P.nav.push([q[0], q[1], 0, 0, 2.6]); } }
    // the glass: the seven panes cut out of it (corners eased)...
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.strokeStyle = '#000'; c.lineWidth = 9;
    panes(); c.fill(); c.stroke();
    c.globalCompositeOperation = 'source-over';
    // ...set back in the frame: a soft shadow just inside each, and the thin light along its edge
    panes();
    c.strokeStyle = 'rgba(0,0,6,0.34)'; c.lineWidth = 30; c.stroke();
    c.strokeStyle = 'rgba(0,0,6,0.38)'; c.lineWidth = 15; c.stroke();
    c.strokeStyle = K.rim(1.25); c.lineWidth = Math.max(hair*1.4, 1.6); c.stroke();
    // where a glint runs: out along one edge of each spoke
    for(let i = 0; i < 6; i++){ const a = i*Math.PI/3 + Math.PI/6 + C.gap, e0 = pt(C.in, a), e1 = pt(C.out, a); P.edges.push([e0[0], e0[1], e1[0], e1[1]]); }
  }
  function stormsCupolaBake(G){
    const P = stormsCupolaPlan(G, storms.plan.dpr), dpr = P.dpr, { W, H } = G;
    const layer = (old, scale, rim) => {
      const cv = old || doc.createElement('canvas'), w = Math.max(2, Math.ceil((W + P.m*2)*dpr*scale)), h = Math.max(2, Math.ceil((H + P.m*2)*dpr*scale));
      if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
      const c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w, h);
      c.setTransform(dpr*scale*P.k, 0, 0, dpr*scale*P.k, (P.m + P.ox)*dpr*scale, (P.m + P.oy)*dpr*scale);
      stormsCupolaPaint(c, P, rim);
      return cv;
    };
    storms.cupPic = layer(storms.cupPic, 1, false);
    storms.cupRim = layer(storms.cupRim, 0.5, true);         // (its light is soft: half the pixels each way will do)
    // The ground far below: its own dark, a shade of the night's indigo under the middle; and the faint violet in the air over it, for the voice to lift.
    const far = Math.hypot(W, H)/2, ground = gradCtx.createRadialGradient(W/2, H/2, 0, W/2, H/2, far);
    ground.addColorStop(0, '#0b0a24'); ground.addColorStop(0.6, '#06061a'); ground.addColorStop(1, '#03030c');
    const air = gradCtx.createRadialGradient(W/2, H/2, 0, W/2, H/2, far);
    air.addColorStop(0, 'rgba(126,96,236,0.20)'); air.addColorStop(0.5, 'rgba(112,84,224,0.10)'); air.addColorStop(1, 'rgba(96,70,210,0)');
    storms.cupGrad = { ground, air };
    storms.cupPlan = P; storms.cupKey = G.key;
  }
  // A frame of it. drawStorms has already read the music and moved the ground on (at CUPOLA_PACE); this draws.
  function stormsCupolaDraw(now, G, move){
    if(storms.cupKey !== G.key) stormsCupolaBake(G);
    const P = storms.cupPlan, O = storms.cupGrad, W = G.W, H = G.H, TWO = Math.PI*2, st = storms.t;
    storms.sprite = null;                                    // (the sprite stands up past the limb: there is none to see from straight above)
    ctx.save();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = O.ground; ctx.fillRect(0, 0, viewW, viewH);
    // The ground: the towns and roads as light, the cloud over them, the lightning inside the cloud; then the air over them all.
    const dprNow = fr.full, isles = storms.isles;
    ctx.globalCompositeOperation = 'lighter';
    for(let i = 0; i < isles.lit.length; i++) stormsIsle(isles.lit[i], G, dprNow);
    ctx.globalCompositeOperation = 'source-over';
    for(let i = 0; i < isles.dark.length; i++) stormsIsle(isles.dark[i], G, dprNow);
    ctx.globalCompositeOperation = 'screen';
    storms.flashLit = 0;
    if(storms.flashes.length) stormsFlashes(now, G);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, STORMS.CUPOLA_AIR + STORMS.GLOW_BREATH*Math.sin(st*TWO/STORMS.GLOW_BREATH_S) + STORMS.VOICE_GLOW*storms.voice);
    ctx.fillStyle = O.air; ctx.fillRect(0, 0, viewW, viewH);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    stormsMeteors(true);                                     // a shooting star, burning in the air between us and the ground
    // The window frame: one picture, only ever moved (the same sway); the lightning's light along its edges; and what lives on it.
    const sway = Math.min(STORMS.SWAY, W*0.003)*move, sx = -P.m + Math.sin(st*TWO/19)*sway, sy = -P.m + Math.sin(st*TWO/27 + 1)*sway*0.8;
    if(visitor) visitor(now, 2, P, sx, sy, true);       // Lumina, outside the glass: the frame is drawn over her
    ctx.drawImage(storms.cupPic, sx, sy, storms.cupPic.width/P.dpr, storms.cupPic.height/P.dpr);
    // (eased: it comes up with the flash and lingers a little after, so it glows rather than blinks)
    const want = Math.min(STORMS.CUPOLA_RIM_MAX, storms.flashLit*STORMS.CUPOLA_RIM);
    storms.rim += (want - storms.rim)*(1 - Math.exp(-storms.dt/(want > storms.rim ? 0.1 : 0.5)));
    if(storms.rim > 0.01){
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = storms.rim;
      ctx.drawImage(storms.cupRim, sx, sy, storms.cupPic.width/P.dpr, storms.cupPic.height/P.dpr);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    stormsStationLife(now, P, sx, sy, !!move);
    ctx.restore();
  }
  // A frame of it. drawStorms has already read the music and moved the Earth on (at OUT_PACE); this draws.
  function stormsOutDraw(now, G, move){
    if(storms.outKey !== G.key) stormsOutBake(G);
    const O = storms.outGrad, P = storms.outPlan, W = G.W, H = G.H, TWO = Math.PI*2, st = storms.t;
    if(!fading()) storms.sprite = null;                     // (the sprite is the night's; in a dissolve the night view is still drawing it)
    ctx.save();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, viewW, viewH);
    // The Earth, overhead: everything the forward view lays below its horizon, turned over.
    ctx.save();
    ctx.translate(0, H); ctx.scale(1, -1);
    stormsMoon(G, 1, 0.92);                                  // the Moon, if it is up: its crescent in the black off the limb (by day its dark side cannot be seen)
    stormsDayEarth(now, G);
    ctx.restore();
    // The station, round the frame: one picture, only ever moved (the same sway), and what lives on it.
    const sway = Math.min(STORMS.SWAY, W*0.003)*move, sx = -P.m + Math.sin(st*TWO/19)*sway, sy = -P.m + Math.sin(st*TWO/27 + 1)*sway*0.8;
    ctx.drawImage(storms.outPic, sx, sy, storms.outPic.width/P.dpr, storms.outPic.height/P.dpr);
    stormsStationLife(now, P, sx, sy, !!move, storms.outPic);
    if(visitor) visitor(now, 1, P, sx, sy, true);       // Lumina, on her tether
    ctx.restore();
  }
  function drawStorms(now, out, down){
    storms.out = !!out;                                     // which of its views this is: the forward one, looking out, or (down) through the Cupola
    // The pictures, for this screen. A change of size waits for the drag to
    // settle (the old ones go on being drawn meanwhile), as the Nebula's sky does.
    stormsSeen(now);
    if(!storms.geo) stormsBake();
    else if(storms.geo.key !== stormsGeometry().key && now - fr.resizedAt > 300) stormsBake();
    const G = storms.geo, { W, H, R, C, F } = G, S = G.sky, TWO = Math.PI*2;
    const dt = Math.max(0, Math.min(0.1, (now - (storms.last || now))/1000));
    const fresh = !storms.last || now - storms.last > 1500;  // the scene has just come on screen (or come back to it)
    storms.last = now; storms.dt = dt;
    const move = reduce ? 0 : 1;                      // Reduce Motion: everything holds still
    storms.down = down ? stormsDownGeo(G) : null;           // through the Cupola the ground is laid out from straight above (stormsSpot reads this, for all that is on it)
    // The reveal: a song that starts from its beginning with this scene on screen opens it from black, once (see "The reveal").
    const rv = storms.rv;
    if(rv.on && (fresh || !move || fr.mic || fr.game || out || down)) stormsRevealEnd();   // (the reveal is the forward view's)
    if(rv.armed && !fr.mic && fr.player && fr.playing){
      rv.armed = false;
      if(move && !out && !down && STORMS.REVEAL > 0 && !fr.game && fr.player.at < 3) stormsRevealGo(fresh);
    }
    // The tempo's loose say in the pace: a slow song goes a little slower, a
    // fast one a little faster, and it changes its mind over seconds.
    const bpm = fr.beatMs > 250 && fr.beatMs < 1600 ? 60000/fr.beatMs : 100;
    // And whether anything is playing at all: at rest the scene drifts
    // (PACE_REST); when a song starts the glide picks up, over a few seconds.
    // A song counts from the moment it plays, quiet intro and all; the
    // microphone is always on, so there it is the sound itself that counts.
    const playing = fr.mic ? sstep(0.03, 0.15, (fr.bass + fr.voice + fr.treble)/3) : fr.playing ? 1 : 0;
    const songPace = STORMS.PACE_SLOW + (STORMS.PACE_FAST - STORMS.PACE_SLOW)*clamp01((bpm - 60)/70);
    const wantPace = STORMS.PACE_REST + (songPace - STORMS.PACE_REST)*playing;
    storms.pace += (wantPace - storms.pace)*(1 - Math.exp(-dt/(wantPace > storms.pace ? STORMS.PACE_UP_S : STORMS.PACE_EASE_S)));
    // Looking out, the Earth only drifts. In One orbit's dissolve between the two views (both drawn each frame, the clock stepped once) the pace eases from the one to the other.
    const toOut = towardOut();                              // (the page knows of the dissolve: how far toward the view looking out it has come, or -1)
    const outK = toOut >= 0 ? toOut : out ? 1 : 0;
    const pace = storms.pace*move*(down ? STORMS.CUPOLA_PACE : 1 + (STORMS.OUT_PACE - 1)*outK);   // (and through the Cupola it glides)
    storms.t += dt*move;
    // The voice and the treble, each against its own average of the last few
    // seconds, then eased: quick enough to follow a phrase, never a snap.
    // (With Reduce Motion the glow follows far more slowly, and nothing twinkles.)
    const voiceNow = stormsFollow(storms.voiceF, fr.voice, dt), trebNow = stormsFollow(storms.trebF, fr.treble, dt);
    const slow = move ? 1 : 4;
    storms.voice += (voiceNow - storms.voice)*(1 - Math.exp(-dt/((voiceNow > storms.voice ? STORMS.VOICE_UP_S : STORMS.VOICE_DOWN_S)*slow)));
    storms.treb += (trebNow - storms.treb)*(1 - Math.exp(-dt/(trebNow > storms.treb ? 0.25 : 0.8)));
    // The bass the same way: how full it stands says how readily a kick lights a cloud.
    const bassNow = stormsFollow(storms.bassF, fr.bass, dt);
    storms.bass += (bassNow - storms.bass)*(1 - Math.exp(-dt/(bassNow > storms.bass ? 0.4 : 1.5)));
    if(!rv.on) stormsGather(now, G, dt, playing);            // the lightning's own gathering with the bass (not while the scene is still opening)
    stormsChainStep(now, G);                                 // a chain of lightning, if one is playing out: its next storm, when its moment comes
    // A big section landing: the sprite, if one is due (see stormsSpriteGo).
    if(fr.surgeAt !== storms.surgeSeen){
      storms.surgeSeen = fr.surgeAt;
      if(move && !rv.on && now - fr.surgeAt < 1500){
        // the sprite, if one is due; and the chain across the storm (starting under the sprite, if there is one) with the glint along the wings
        const due = now - storms.dramaAt >= STORMS.DRAMA_COOLDOWN_S*1000;
        const under = !storms.sprite && now - storms.spriteAt > STORMS.SPRITE_COOLDOWN_S*1000 ? stormsSpriteGo(now, G, due) : null;
        stormsDrama(now, G, under);
      }
    }
    // How loud the music stands: the song's own read of its section (a chorus,
    // a drop) and its level against its own usual, eased over a second or two.
    const levelNow = stormsFollow(storms.loudF, (fr.bass + fr.voice + fr.treble)/3, dt);
    const loudNow = playing*sstep(0.45, 0.85, 0.75*clamp01((chorus - 0.5)/0.35) + 0.25*levelNow);
    storms.loud += (loudNow - storms.loud)*(1 - Math.exp(-dt/(loudNow > storms.loud ? 1.2 : 2.5)));
    // How lively the song is (its tempo and how loud it has been running, both
    // over seconds), and whether it is building: its level over the last couple of seconds
    // standing well above its level over the last many.
    const level = playing*Math.max(clamp01((fr.level - 0.01)/0.16), clamp01(clamp01(fr.bass)*0.35 + clamp01(fr.voice)*0.45 + clamp01(fr.treble)*0.5));   // (as Music Orbit reads loudness)
    storms.lvlFast += (level - storms.lvlFast)*(1 - Math.exp(-dt/2));
    storms.lvlSlow += (level - storms.lvlSlow)*(1 - Math.exp(-dt/8));
    const livelyTo = playing*Math.max(sstep(STORMS.LIVELY_BPM[0], STORMS.LIVELY_BPM[1], bpm)*clamp01((storms.lvlSlow - 0.35)/0.3), sstep(STORMS.LIVELY_LOUD[0], STORMS.LIVELY_LOUD[1], storms.lvlSlow));
    storms.lively += (livelyTo - storms.lively)*(1 - Math.exp(-dt/5));
    const buildTo = playing*sstep(0.05, 0.22, storms.lvlFast - storms.lvlSlow);
    storms.build += (buildTo - storms.build)*(1 - Math.exp(-dt/(buildTo > storms.build ? 1.5 : 3)));
    if(rv.on) stormsRevealStep(dt, G, level, bpm);           // the reveal's own clock, set by how softly the song opens
    const ending = stormsEndingStep(now, dt, move, fresh);   // and the ending's: how far into its last half minute the song is (0: not there)
    const waver = move ? STORMS.TWINKLE_REST + STORMS.TWINKLE_GAIN*storms.treb : 0;
    // The stars keep to a slow drift: they take only a part of the glide's
    // pick-up. The ground takes all of it, and the cloud over it a little more.
    const skyPace = move*(STORMS.PACE_REST + (storms.pace - STORMS.PACE_REST)*STORMS.SKY_FOLLOW);
    storms.skyRot = (storms.skyRot + STORMS.SKY_TURN*dt*skyPace) % TWO;
    const step = (G.thH - G.thNear)/STORMS.GROUND_S*dt*pace;
    storms.travel = (storms.travel + step) % G.loop;
    storms.run += step;
    const rot = storms.skyRot, cl = Math.cos(S.lean), sl = Math.sin(S.lean);
    stormsWondersStep(dt, G, move, playing, ending, STORMS.SKY_TURN*dt*skyPace, out ? 1 : down ? 2 : 0);   // the small wonders: whether a shooting star, the satellite or the Moon is due
    if(!out && !down) tools.wordsAbove(G.apex.y - G.mn*0.02);   // the words keep above the horizon and its bright rim (on a wide screen it is at the middle)
    if(out){ stormsOutDraw(now, G, move); return; }           // looking out: the same Earth, clouds and lightning, drawn the other way up and in daylight
    if(down){ stormsCupolaDraw(now, G, move); return; }       // through the Cupola: the same ground, cloud and lightning, from straight above, under the window frame
    ctx.save();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // the dark, a little indigo toward the horizon
    ctx.fillStyle = storms.bgGrad; ctx.fillRect(0, 0, viewW, viewH);
    // FAR: the Milky Way, rising with the stars. One tall picture, drawn as
    // many times up the sky as it takes, each a whole picture above the last.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(S.ox, S.oy); ctx.rotate(S.lean);
    const foot = 36, up = (F*rot) % storms.skyH, skyTop = -(S.oy + 60)/cl;   // it starts a little below the horizon, where the Earth hides its edge
    // the part that has risen since the picture last came round: its top rows, at the foot
    if(up > 0.5) ctx.drawImage(storms.sky, 0, 0, storms.sky.width, up*storms.sky.height/storms.skyH, -storms.skyW/2, foot - up, storms.skyW, up);
    for(let top = foot - up - storms.skyH; top + storms.skyH > skyTop; top -= storms.skyH) ctx.drawImage(storms.sky, -storms.skyW/2, top, storms.skyW, storms.skyH);
    ctx.restore();
    // FAR: the stars. Each is a short stroke: where it was TRAIL_S seconds ago
    // to where it is now, which at their drift is a steady point. Only while
    // the music is loud does the stroke lengthen into a short streak, and it
    // lengthens and shortens over seconds. With the sky still (Reduce Motion)
    // it is always a point.
    const sweep = STORMS.SKY_TURN*(STORMS.TRAIL_S + STORMS.TRAIL_LOUD_S*storms.loud)*skyPace, R2 = (R + 2)*(R + 2), kinds = storms.stars.kinds;
    const place = (st, out) => {                            // where a star is on screen now, or false
      let p = st.ph + rot; if(p >= TWO) p -= TWO;
      if(p > S.phiMax){ if(p < TWO - 0.14) return false; p -= TWO; }
      const lx = F*st.tl/Math.cos(p), ly = -F*p;
      const x = S.ox + lx*cl - ly*sl, y = S.oy + lx*sl + ly*cl;
      if(x < -20 || x > W + 20 || y < -20 || y > H) return false;                    // off the screen...
      if((x - C.x)*(x - C.x) + (y - C.y)*(y - C.y) < R2) return false;               // ...or behind the Earth
      const s = Math.max(sweep*st.k, 0.6/F), p0 = p - s, lx0 = F*st.tl/Math.cos(p0), ly0 = -F*p0;
      out.x = x; out.y = y; out.x0 = S.ox + lx0*cl - ly0*sl; out.y0 = S.oy + lx0*sl + ly0*cl;
      return true;
    };
    const sp = stormsAt;
    ctx.lineCap = 'round';
    const TW = STORMS.TWINKLE_GROUPS;
    for(let k = 0; k < 6; k++){
      const bright = k & 1, ti = k >> 1, rgb = ti === 0 ? '255,255,255' : ti === 1 ? '180,200,255' : '225,205,255';
      ctx.lineWidth = bright ? 1.35 : 0.9;
      for(let g = 0; g < TW; g++){                          // each group breathes at its own slow rate (0.6 to 1.5 times a second)
        const list = kinds[k*TW + g]; if(!list.length) continue;
        const tw = 1 + waver*Math.sin(storms.t*(3.8 + 5.6*((g*7 + k*3) % TW)/TW) + g*2.4 + k*1.3);
        ctx.strokeStyle = 'rgba(' + rgb + ',' + Math.min(1, (bright ? 0.80 : 0.46)*tw).toFixed(3) + ')';
        ctx.beginPath();
        for(let i = 0; i < list.length; i++){ if(place(list[i], sp)){ ctx.moveTo(sp.x0, sp.y0); ctx.lineTo(sp.x, sp.y); } }
        ctx.stroke();
      }
    }
    // the few bright ones: heavier, and a small halo
    ctx.lineWidth = 1.9;
    for(const st of storms.stars.big){
      if(!place(st, sp)) continue;
      ctx.strokeStyle = st.ti === 0 ? 'rgba(255,255,255,0.95)' : st.ti === 1 ? 'rgba(180,200,255,0.95)' : 'rgba(225,205,255,0.95)';
      ctx.beginPath(); ctx.moveTo(sp.x0, sp.y0); ctx.lineTo(sp.x, sp.y); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(0.7, 0.34*(1 + waver*1.4*Math.sin(storms.t*(4 + (st.tw % 1)*5) + st.tw)));
      ctx.drawImage(storms.bigSprite[st.ti], sp.x - 8, sp.y - 8, 16, 16);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    // MID: the airglow over the curve, light added over the stars. It breathes,
    // very slowly, and the voice lifts it: its own light a little, and a
    // second, taller glow laid over it, so it grows brighter and reaches higher.
    // (While the scene is opening, the reveal: the sky so far is still under the dark, as far across as that still reaches.)
    // The small wonders that are in the sky: the Moon's dark side over the stars it hides, and the satellite among them; and, over the ending's
    // daylight (which takes those with the stars), the Moon's crescent, which the day cannot put out.
    stormsMoon(G, 0, ending > 0 ? 1 - clamp01((ending - STORMS.ENDING_DAY[0])/(STORMS.ENDING_DAY[1] - STORMS.ENDING_DAY[0])) : 1);
    stormsSat(G);
    if(ending > 0) stormsEndingSky(G, ending);                // the ending: the stars going out round the Sun, as far as the daylight has spread
    stormsMoon(G, 1, 1);
    if(rv.on) stormsRevealCover(G, STORMS.REVEAL_SKY, false);
    const violet = ending > 0 ? 1 - (1 - STORMS.ENDING_VIOLET)*sstep(STORMS.ENDING_DAY[0], STORMS.ENDING_DAY[1], ending) : 1;   // (and the violet over the curve thinning as the day comes)
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, STORMS.GLOW_LEVEL + STORMS.GLOW_BREATH*Math.sin(storms.t*TWO/STORMS.GLOW_BREATH_S) + STORMS.VOICE_GLOW*storms.voice)*violet;
    ctx.fillStyle = storms.glowGrad; ctx.fillRect(0, storms.glowTop, W, storms.glowBottom - storms.glowTop);
    if(storms.voice > 0.01){
      ctx.globalAlpha = STORMS.VOICE_WIDE*storms.voice*violet;
      ctx.fillStyle = storms.glowWide; ctx.fillRect(0, storms.glowWideTop, W, storms.glowBottom - storms.glowWideTop);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // MID: the aurora's curtain on one side, and, when it is time, the sunrise
    // on the limb. Both are light in the sky: the Earth, next, hides their feet.
    stormsAurora(G, violet);
    const dawn = move ? Math.max(stormsDawn(), sstep(STORMS.ENDING_SUN[0], STORMS.ENDING_SUN[1], ending)) : 0;   // (the ending brings the sunrise on, and takes it all the way)
    if(dawn > 0.003) stormsSunrise(dawn);
    if(ending > 0) stormsEndingSun(ending);
    if(rv.on){ stormsRevealCover(G, STORMS.REVEAL_CURVE, false); stormsRevealGlow(); }   // the reveal: the light over the curve still under the dark, as far across as that reaches; and the first light, where the line starts (the Earth, next, hides the half of it below the horizon)
    // LOW: the Earth. Its dark; then the islands of ground where each is this
    // frame, the lights first and the cloud over them; then the air over them all.
    const top = G.apex.y - 3;
    ctx.fillStyle = storms.groundGrad; ctx.fillRect(0, top, W, H - top);
    const dprNow = fr.full, isles = storms.isles;
    ctx.globalCompositeOperation = 'lighter';
    for(let i = 0; i < isles.lit.length; i++) stormsIsle(isles.lit[i], G, dprNow);
    ctx.globalCompositeOperation = 'source-over';             // the cloud goes over the lights: it stands above them, and a town under a thick cloud is dimmed by it
    for(let i = 0; i < isles.dark.length; i++) stormsIsle(isles.dark[i], G, dprNow);
    ctx.globalCompositeOperation = 'screen';                 // (screened over the cloud, not added to it: a flash on a pale cloud top still cannot reach white)
    if(storms.flashes.length) stormsFlashes(now, G);         // the lightning, light inside the clouds (under the air, so a far storm is a dim one)
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if(rv.on) stormsRevealCover(G, STORMS.REVEAL_GROUND, true);   // the reveal: the cloud and the towns still in the dark, as far across as that reaches
    ctx.fillStyle = storms.hazeGrad; ctx.fillRect(0, top, W, H - top);
    stormsMeteors(false);                                    // a shooting star, in the air over the Earth (the reveal's dark and the ending's day, next, go over it)
    if(rv.on) stormsRevealEarth(G);                          // ...and the whole Earth, as far as its own dark reaches; and the line of light growing along its edge
    if(ending > 0) stormsEndingDay(now, G, ending);          // the ending: the day's Earth over the night's, as far as the daylight has spread from the Sun
    if(storms.sprite) stormsSpriteDraw(now, G);              // the sprite, standing over its storm and up past the limb
    // the edges falling away (under the station: it is the nearest thing there is, and keeps its own light)
    ctx.fillStyle = storms.vigGrad; ctx.fillRect(0, 0, viewW, viewH);
    // TOP: the station. We ride it, so it holds: a sway of a point or so, slow
    // and never the same twice running. It is only ever moved, never turned or
    // stretched, so its lines stay as sharp as they were painted (with Reduce
    // Motion it sits on the pixels exactly). The wings turn so slowly that
    // their picture is painted again only when they have moved a third of a
    // pixel: every few seconds.
    const P = storms.plan, sway = Math.min(STORMS.SWAY, W*0.003)*move, st = storms.t;
    const turns = stormsWingTurns(storms.turns || (storms.turns = [0, 0])), edge = 31*P.k*P.dpr;
    // The sunrise warms its rim and its wings: both pictures are painted again
    // as that light changes, a small step at a time (some thirty over a sunrise).
    const lit = Math.abs(dawn - storms.dawn) > 0.03 || (dawn === 0 && storms.dawn !== 0);
    if(lit){ storms.dawn = dawn; stormsStationLayer(G, P, storms.station, 'body', turns, dawn); }
    // The arm, in its own small picture: painted again only while it moves (a third of a pixel at its tip), or as its rim warms.
    { const pose = stormsArmPose(P.armPose), was = storms.armAt, far = (STORMS_ARM.len[0] + STORMS_ARM.len[1] + STORMS_ARM.len[2])*P.k*P.dpr;
      if(lit || !was || (Math.abs(pose[0] - was[0]) + Math.abs(pose[1] - was[1]) + Math.abs(pose[2] - was[2]))*far > 0.33) stormsArmLayer(P, storms.dawn); }
    if(lit || Math.abs(turns[0] - storms.wingsAt[0])*edge > 0.33 || Math.abs(turns[1] - storms.wingsAt[1])*edge > 0.33){
      storms.wingsAt[0] = turns[0]; storms.wingsAt[1] = turns[1];
      stormsStationLayer(G, P, storms.wings, 'wings', turns, storms.dawn);
    }
    const sx = -P.m + Math.sin(st*TWO/19)*sway, sy = -P.m + Math.sin(st*TWO/27 + 1)*sway*0.8;
    ctx.drawImage(storms.wings, sx, sy, storms.wings.width/P.dpr, storms.wings.height/P.dpr);
    ctx.drawImage(storms.station, sx, sy, storms.station.width/P.dpr, storms.station.height/P.dpr);
    ctx.drawImage(storms.armPic, sx + P.m + P.ox + STORMS_ARM.box[0]*P.k, sy + P.m + P.oy + STORMS_ARM.box[1]*P.k, storms.armPic.width/P.dpr, storms.armPic.height/P.dpr);
    stormsStationLife(now, P, sx, sy, move && !rv.on, storms.station);        // the glints, the small lights, the windows' glow
    if(visitor) visitor(now, 0, P, sx, sy, !rv.on);     // Lumina, on her tether (she waits for the reveal to finish)
    if(rv.on && rv.w > 0.001) stormsRevealWing(G);            // the reveal's solar wing, nearer than all of it, swinging through the corner
    ctx.restore();
  }

  storms.rv.armed = !!first.armed; storms.end.landed = +first.landed || 0;   // what the page was told of the song before this was made
  return {
    frame(c, now, f, out, down){
      ctx = c; fr = f; viewW = f.w; viewH = f.h; reduce = f.reduce; chorus = f.chorus;
      drawStorms(now, out, down);
      fr = null;
    },
    kick(hit, chorusNow, reduceNow){ chorus = +chorusNow || 0; reduce = !!reduceNow; stormsKick(hit); },
    revealArm(fromStart){ stormsRevealArm(fromStart); },
    landed(at){ storms.end.landed = at; },
    revealing(){ return storms.rv.on; },
    cupola: STORMS_CUPOLA,
    state(){ return { baked: !!storms.geo, key: storms.geo ? storms.geo.key : '', out: storms.out, down: !!storms.down, t: storms.t, pace: storms.pace, voice: storms.voice, treb: storms.treb, bass: storms.bass, loud: storms.loud,
               lively: storms.lively, build: storms.build, urge: storms.urge, flashes: storms.flashes.length, chain: storms.chain.length, sprite: !!storms.sprite, sparks: storms.sparks.length,
               reveal: { armed: storms.rv.armed, on: storms.rv.on, p: storms.rv.p, dark: storms.rv.dark }, ending: { e: storms.end.e, landed: storms.end.landed, buf: !!storms.end.buf },
               keeping: !!stormsFreeTimer, reduce, chorus }; },
    inside(){ return { storms, STORMS, STORMS_CUPOLA, STORMS_ARM, STORMS_KEEP_MS }; },   // (for a check: read, not changed)
  };
}

const api = { create };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.AboveStorms = api;
})(typeof window !== 'undefined' ? window : globalThis);
