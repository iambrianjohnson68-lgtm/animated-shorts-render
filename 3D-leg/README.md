# 3D-leg

Complete 3D animated shorts: 3D people, 3D places, one flowing camera. Style source: [BREAKDOWN.md](BREAKDOWN.md).
Separate from the 2D-character stories in `code/`.

## First film: penicillin
Same approved script and voice as `11_penicillin` (67.6 s), so the timing is `code/src/videos/11_penicillin/timeline.ts`.
It suits the style: a wound to x-ray, a hospital bed, days passing, macro worlds, one object that must glow.

| Voice (s) | Shot | Needs people | Join to the next |
|---|---|---|---|
| 0.0-4.0 hook | Ramesh cuts his finger, next moment he shakes with fever in bed | yes | camera dives from his face to his hand |
| 4.0-9.9 germ | **hand, x-ray oval, germs, infection runs up the arm** (`blender/hand.py`) | no | red streak on the arm -> red rim of a dish |
| 9.9-13.9 mold | dish: blue-green mould, germ dots around it die, a clear ring opens | no | push into the mould, out of a flask |
| 13.9-15.8 make | mould broth drips through glass, a pinch of yellow powder | hands | powder glows, needle fills |
| 15.8-19.2 give | injection, fever drops, colour returns to his face | yes | orbit; day turns to night |
| 19.2-24.2 less, again | empty vial; drug recovered from urine, given again | hands | liquid match |
| 24.2-27.2 dead | day 5, empty vial, the sheet is pulled up | yes | white sheet -> white broth surface |
| 27.2-34.9 know, surf | mould grows only as a skin on top; x-ray through the flask | no | dive under the surface |
| 34.9-39.1 tank | the flask becomes a steel tank, air bubbles, mould everywhere | no | pull back: hall full of tanks |
| 39.1-45.6 weak, world | tank meter stays low; samples fly in over a globe | no | globe -> round melon |
| 45.6-49.8 melon | market, one rotten melon, golden mould glows | yes | orange sky |
| 49.8-57.3 war, sick | Suresh hit at the front; same wound, same red streaks | yes | dissolve on his face |
| 57.3-61.8 save | crates of vials, needle, he walks home | yes | bottle turns to the camera |
| 61.8-67.6 name, end | the name on the label, first time in the film | crowd | hold |

Rule from the story side: the word and the label "penicillin" stay out of the picture until 61.8 s.

## People
- `people/cast.json` describes each person; `people/make.sh <name>` builds `people/<name>.blend` with MPFB (geometry only). Body, skins and clothes are CC0.
- `blender/person.py` acts them: `reach` (arm to a point), `hand`, `curl`, `gaze`, `face` (52 face shapes), knobs `fever` and `pale`.
- Test sheet for a new person: shot `people_test`, frames 1-8.
- The builder refuses to save a file that contains a folder path of the PC.

## Scenes so far
- `opening.py` = 0.0-9.9 s: `garden.py` (thorn, cut) dissolved on the finger into `hand.py` (hospital bed, fever, x-ray, infection).

## Subtitles, symbols and sound
- Subtitles: `code/src/captions3d` (`lines.ts` = words above | KEY | words below | symbol, `icons.tsx` = the symbols). One huge lime word, white words stacked around it, a line symbol that draws itself. They end at y 1244 of 1920 (safe area), so shots keep the action above about 42 % of the height.
- Sound: `sound/<film>.json` (second, sound, gain), mixed by `tools/mix3d.py` with the voice and a soft minor-key bed. No downloads.
- Film: `3D-leg/tools/film3d.sh <outdir> <render3d run,run,...> 0-298 [stills]`; later runs replace frames of earlier ones. Changing words, symbols or sound needs no new 3D render. Frames stay on GitHub for 3 days.

## Working
- Scene = one Python file in `blender/`. Check it with Blender `-b --factory-startup -P blender/hand.py -- build` (geometry only).
- Frames: commit, push, then `3D-leg/tools/run3d.sh <outdir> 121-298 50 32 20` (a range also gives `shot.mp4` with voice and captions).
- 540x960 at 32 samples takes about 20-55 s a frame on one GitHub machine.
