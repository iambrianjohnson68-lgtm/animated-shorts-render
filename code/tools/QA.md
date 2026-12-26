# QA: what every video must pass before anybody sees it

Runs by itself after every render (job `qa` in render.yml); for a finished run: workflow `qa.yml`. A red QA = the video is not shown, it is fixed first.

## 1. The script (`check_story.py`, before the voice)
one storyteller, no quotes, no questions, no commands; everything already done (no future tense); first word aap; no shouting; problem and solution in full sentences.

## 2. The plan of every frame (`src/engine/check/qa_plan.ts`)
every spoken word has its subtitle, in order; one lime keyword, at most 6 words at once; set and people change scene on the same frame; the camera never flies through a person and never goes under the ground; subtitle over the hero's face, head cut at the top, nobody in the picture: listed; the final result is not in the picture before its word; each step works before it fails, and fails only on its word; the thing a shot is about is in the picture and never under the subtitle (story list `QA.things`).

## 3. The picture of every frame (`qa_video.py`)
size, 30 fps, BT.709, sound -14 LUFS; no black patch, almost-black, blown-out or frozen picture; no one-frame flash; the lime keyword really is on the picture whenever it is spoken and never touches the side; grey, soft or plain empty areas (missing detail) are listed.

## 4. By eye (the lead, on the contact sheets, flagged.jpg and full-size frames)
- characters: heavy ink, shaded heads, textured clothes, role props, right number of hands, feet on the ground
- props and animals: no smooth plain shapes; surface detail close up
- world: ground, sky or walls dressed; clutter in the foreground; no empty area
- light: sun or lamps make sense, shadows under everybody, night is still readable
- the picture shows what the words say, at that moment
- nothing hints at the final result early
- no coloured glow or object over a face or body (poison, light, blanket)
- props held in the hand leave with the hand, nothing hangs in the air
- the last frame leads back into the first
