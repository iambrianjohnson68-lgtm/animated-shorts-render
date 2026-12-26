# Reference breakdown: "Farmer Carves His Will Into A Tractor"

41.9 s, 720x1280, 29.97 fps, 1252 frames. Looked at every 3rd frame, and every single frame through the joins.
Marks: **measured** = from the file, **seen** = from the frames, **guess** = not provable from the video.

## What it is
- Real 3D throughout (seen): objects keep their exact shape from every angle, the same tractor / house / people return
  unchanged, and the camera flies between them through real space. Not AI video, not 2D cards.
- People look like ready-made realistic characters (Character Creator / MetaHuman type) with hair, cloth folds and face
  rigs (guess on the tool; Unreal or Blender both fit).
- About 107 words, 2.6 words per second, almost no pauses. Loudness -11 LUFS (measured).

## The 9 rules that make the style
1. **No hard cuts at all.** One camera flows through the whole film. Only 4 joins, all dissolves of about 5-25 frames, and
   each keeps something in place: his face stays while the grass turns into a hospital pillow (21.5 s), the men and the
   fender stay while the field turns into a courtroom (29.4-30.2 s), the signature stays while metal turns into paper (39.0 s).
   The fourth (25.5 s) is a plain one, right after the death.
2. **The first frame is already the accident.** No setup, no title. He is falling on word one; he lies pinned at 0.9 s.
3. **Move, then hold.** The camera travels 0.3-0.6 s, eases, then drifts slowly for 1-2 s while the action plays.
   Something new happens every 1-2 s.
4. **X-ray cutaway.** The camera dives to the leg (1.4-1.7 s), an oval opens in the trousers: skin rim, red muscle, white
   bone. The bone snaps, chips fly, then the oval closes as the camera leaves (2.5-2.7 s). About 1.2 s in all.
5. **Real distance as storytelling.** "Leaving his family behind": the camera flies over the field to the house in 0.6 s,
   sees the family for 1 s, flies back.
6. **Time passes inside one shot.** 11.3-13.8 s: the sun crosses, sky goes blue -> orange -> purple -> night with moon,
   while the camera drifts round him.
7. **One glow at a time.** The thing being named lights up: the knife yellow (10.0 s), the carved words green, one by one, on
   the exact spoken word (33.1-37.2 s), then the signature.
8. **A thought is a 3D bubble** with the character's own head in it (4.2-5.2 s), about 1 s.
9. **Faces carry the feeling.** Raised inner brows, open mouth, red eyes, blinks; the last shot is the widow covering her mouth.

## Shot list
| Time (s) | Picture | Camera / join |
|---|---|---|
| 0.0-1.4 | falls off the tractor, dust | slow push |
| 1.4-2.7 | x-ray of the crushed leg | dive in, hold, out |
| 2.7-3.5 | pinned under the wheel | pull back, hold |
| 3.5-5.3 | his face, thought bubble | swing round to the front |
| 5.3-7.4 | house, wife, children, washing line | rise over him, fly out, hold, fly back |
| 7.4-8.3 | wipes his face, takes the knife | lands on his profile |
| 8.3-10.8 | knife scratches the red metal, glows | over the wheel to a macro |
| 10.8-13.8 | carves, falls back; day turns to night | pull back and slow orbit |
| 13.8-15.5 | wife with a torch finds him | orbit to a low angle |
| 15.5-17.3 | blood spreads through the denim | dive to macro |
| 17.3-20.3 | she kneels, takes his hand | tilt up, hold |
| 20.3-21.5 | his pale face from above | slide over the body |
| 21.5-25.5 | hospital, doctor, sheet pulled over | dissolve on the face, pull back |
| 25.5-28.8 | men find the carving, words glow | dissolve, push from above to macro |
| 28.8-31.2 | fender carried into court | pull back, tractor fades, court fades in |
| 31.2-38.9 | the words read out one by one | over the shoulder to macro, tiny drift |
| 38.9-40.5 | same signature on paper, stamp | match dissolve, rotate and pull back |
| 40.5-41.9 | the wife cries | tilt up, hold to the end |

## Look
- Saturated and clean: strong red object against yellow-green grass and flat cyan sky with a soft white glow at the horizon.
- One hard sun with crisp shadows outside; soft even light indoors; night = dark blue with visible blue-white skin.
- Detail is spent close to the camera (grass blades, flowers, denim stitching, scratched paint). Far away is simple.
- Motion blur on fast moves. Background blur only in the final indoor shots.
- Grading is per place: field yellow-green, hospital white-cyan, court warm brown.

## Captions and sound
- 1-4 words, plain white bold sans, thin black outline and small shadow, centred at about 78 % of the height, swapped hard on the
  word. No keyword colours, no pop-in. (Our version sits higher, inside the safe zone.)
- One calm male narrator. Effects sit under the voice on the picture events; which files they are cannot be told from the mix.

## How we build it
| Reference | 3D-leg |
|---|---|
| Unreal/Blender scene | Blender 5.3 Cycles, built by script, rendered on GitHub machines |
| Realistic people | needs a free human generator (MPFB / MakeHuman, CC0 people). Not installed yet |
| X-ray oval | nested shells with one oval mask: skin, fat, muscle, then bone (`blender/hand.py`) |
| Blood / infection spreading | growing mask in the same skin material |
| Word-timed glow | emission keyed to `words.json` |
