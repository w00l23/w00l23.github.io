# w00l23.github.io

The home page of Mina Systems. One plain HTML file, no frameworks.

The page is one night. At the top is the real sky; under it the land, with one
lit window, and the title and its text stand on the land, so no star is ever
behind a sentence. Below, each demo is a window that opens as you come to it.

The hero is the real sky over Houston at this minute, drawn on a 2D canvas:
the Yale Bright Star Catalogue to magnitude 5.6 (packed into the page, 26 KB),
the planets from JPL's Keplerian elements and the Moon from Meeus, the same
sources as the solar-system demo, with the Milky Way as a band of soft light
along the galactic plane, faint lines for the constellation figures, and the
Andromeda galaxy, bigger than life, where it really is, fading in as the sky
darkens. By day the sky is a dark dusk blue. It looks at the stretch of sky
with the most in it and holds still; it is drawn again once a minute, on a
resize, or on a tap, which names a star. A drag (mouse or finger) turns the view
a little way: up to 28 degrees to each side and 8 degrees up, with a soft limit,
and it glides to a stop. The stars stay where they really are; only the view turns. As
the page opens the sky wheels round from three hours ago to this minute, and
"Turn the night" shows it up to twelve hours either way. "Use my sky" asks before reading your
location, which stays on the device. `?t=` previews another hour, e.g.
`?t=2026-12-24T21:00:00-06:00`, and `?az=` aims the view (0 is north).

The three windows are pictures of the demos (a wide one and a tall one for
phones). On a computer, a window you stop at comes alive: the demo itself, silent
and with its buttons put away, one at a time, fetched only then and taken away when
you move on. (Wormhole brings three.js from cdn.jsdelivr.net when it wakes, as it
does on its own page.) A demo that draws nothing keeps its picture. On a phone they stay pictures; a tap opens the demo. The Iluminara
phones lean a few degrees as they scroll past, and a line of light is drawn over
them from star to star.

With Reduce Motion on: the sky holds still, the windows are already open and stay
pictures, nothing leans. Data Saver also keeps the live windows off.

`assets/` holds the pictures and the titles' face, Newsreader (SIL Open Font
License, `assets/OFL-newsreader.txt`). `404.html` is the page for a wrong address.
