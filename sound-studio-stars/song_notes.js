// Lumina's song notes: the story behind a song, in a few plain sentences.
// When Mood Mode reads a song as sad, Lumina (Lumina Astronaut) offers to
// tell its story, and says the note below for the song that is playing.
//
// To add a song: one more entry, with its title as the file or its tags have
// it, the artist (leave "" if the file does not name one), and the note in
// English and Spanish. Keep it short and gentle, end on something hopeful,
// and never put the song's own words in it: what it means, not what it says.
// A song with no entry gets "I don't know this one yet."
//
// Plain JSON after the "=", kept as a script for the same reason as
// lumina-space-qa.js: a page opened straight from the folder cannot read a
// .json file beside it. Nothing here is fetched or generated.
window.LUMINA_SONG_NOTES = [
  {"title": "Waiting for a Girl Like You", "artist": "Foreigner",
   "en": "Foreigner, 1981. A man who has loved before and been let down meets someone who finally feels right, and he can hardly believe it. It is slow because he is careful: he has waited a long time. What I hear in it is that the waiting was not wasted. Someone worth it can still walk in.",
   "es": "Foreigner, 1981. Un hombre que ya amó y salió lastimado conoce a alguien que por fin se siente bien, y casi no puede creerlo. Es lenta porque él va con cuidado: esperó mucho tiempo. Lo que yo escucho es que la espera no fue en vano. Alguien que vale la pena todavía puede llegar."},
  {"title": "High Hopes", "artist": "Pink Floyd",
   "en": "Pink Floyd, 1994. David Gilmour wrote it with Polly Samson, looking back at where he grew up: the freedom of being young, the big dreams, and how time and ambition carry people away from that place. The bell keeps calling him back. It aches because it was good. And what was good in you then is still in you now.",
   "es": "Pink Floyd, 1994. David Gilmour la escribió con Polly Samson, mirando hacia donde creció: la libertad de ser joven, los sueños grandes, y cómo el tiempo y la ambición alejan a la gente de ese lugar. La campana lo sigue llamando de vuelta. Duele porque fue bueno. Y lo bueno que había en ti entonces sigue en ti ahora."},
  {"title": "Cry", "artist": "Cigarettes After Sex",
   "en": "Cigarettes After Sex, 2019. As I hear it, someone is admitting he cannot give the steady love the other person deserves, and he says so instead of pretending, knowing it will hurt. It is sad, and it is honest. Telling the truth gently is a way of caring, and knowing your own heart is where loving better begins.",
   "es": "Cigarettes After Sex, 2019. Como yo la escucho, alguien admite que no puede dar el amor firme que la otra persona merece, y lo dice en vez de fingir, sabiendo que va a doler. Es triste, y es honesta. Decir la verdad con cuidado es una forma de querer, y conocer tu propio corazón es donde empieza amar mejor."},
  {"title": "Kaleidoscope", "artist": "Chappell Roan",
   "en": "Chappell Roan, 2023. A quiet piano song about falling for a close friend, and not knowing what the two of you are afterwards. She compares love to the toy in the title: turn it, and the picture changes. Her answer is kind: whatever shape it takes now, it is still love, and nothing has to be hidden or lost.",
   "es": "Chappell Roan, 2023. Una canción tranquila de piano sobre enamorarse de una amiga cercana y no saber qué son las dos después. Compara el amor con el juguete del título: lo giras y la imagen cambia. Su respuesta es amable: tome la forma que tome ahora, sigue siendo amor, y nada tiene que esconderse ni perderse."},
  {"title": "Tu Con Él", "artist": "Los Iracundos",
   "en": "Los Iracundos, from Uruguay. As I hear it, he still loves her, and she is with someone else now. He does not fight it; he only tells how it feels to see her happy from far away. It hurts because the love was real. A heart that can love like that has not run out: it will have somewhere to go again.",
   "es": "Los Iracundos, de Uruguay. Como yo la escucho, él todavía la ama, y ella ahora está con otro. No pelea; solo cuenta cómo se siente verla feliz desde lejos. Duele porque el amor fue de verdad. Un corazón que puede amar así no se ha acabado: va a tener a dónde ir otra vez."},
  {"title": "Luto en Mi Alma", "artist": "Los Terrícolas",
   "en": "Los Terrícolas, from Venezuela. The title means mourning in my soul. As I hear it, a love is gone and he carries it the way people carry a loss: quietly, everywhere he goes. Mourning is love that has nowhere to land yet. It does get lighter, and the song itself is a first step: he is saying it out loud.",
   "es": "Los Terrícolas, de Venezuela. Como yo la escucho, un amor se fue y él lo lleva como se lleva una pérdida: en silencio, a donde vaya. El luto es amor que todavía no tiene dónde posarse. Con el tiempo pesa menos, y la canción misma es un primer paso: lo está diciendo en voz alta."}
];
