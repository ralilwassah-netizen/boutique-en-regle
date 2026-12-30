# QA report: doors ("Doors Open Somewhere New")

Final score **73.2 / 100** = 70 % measured (72.0) + 30 % visual (76).
Visual scores are a self-review of sampled frames. No target video was available, so they are judged against the written style rules only.

Checks: 4,439 frames, 720x1280, 147.97 s; all 99 cuts on the expected frame; captions exact on 431 of 433 switches
(the other two are "push, push, push": same word, no visible change); sync median 0 ms, 90 % within about -50 to +80 ms;
sound -14.6 LUFS, true peak -2.4 dBTP.

Measured style score: **72.0 / 100** (statistics only; the visual review is added separately).

| Category | Score | Weight | This video vs target |
|---|---|---|---|
| camera | 47 | 15 | frame-to-frame change median 1.94 vs 9.62; nearly still frames 6 % vs 0 % |
| detail | 54 | 10 | edge density 7.5 % vs 13.6 % |
| colour | 71 | 25 | brightness 0.84, saturation 0.74, hue 0.55 (1 = same spread); mean luma 91 vs 101, warmth 1.41 vs 1.71 |
| arc | 74 | 10 | last third vs first third: brightness x0.88 (target x0.74), warmth x1.27 (target x1.69) |
| narration | 81 | 10 | 177 words/min vs 188; pause median 0.42 s vs 0.36 |
| pacing | 85 | 15 | shot length mean 1.51 s vs 1.46, median 1.42 vs 1.30; 39 cuts/min vs 40 |
| captions | 87 | 10 | centre x 0.500 vs 0.500, baseline 0.709 vs 0.709, height 0.073 vs 0.068, on screen 100 % vs 100 %, 3.8 word changes/s vs 4.6 |
| sound | 96 | 5 | silent hold 1.13 s vs 1.08; level just before the stop -22 dBFS (a hard stop is above -40) |

## Where to improve (weakest first)

| Visual item | /10 | Evidence |
|---|---|---|
| Character style | 9 | flat colours, silhouettes read at thumbnail size |
| World style | 8 | textured street, kitchen, giant door; hazy sky |
| Framing | 8 | close, medium and wide shots alternate |
| Camera angles | 8 | eye level for people, high over the town |
| Camera movement | 6 | push-ins are present but slow; measured motion 1.94 vs 9.62 |
| Staging | 7 | crowds by day; the night field is still sparse |
| Lighting and colour | 8 | day, dusk, night, sunrise follow the story |
| Effects | 8 | light beam reads well; the sun disc is blown out |
| Captions and faces | 8 | no face covered in the sampled frames |
| Overall | 6 | same family, calmer and emptier than the profile |

## What to change next time
1. Faster cameras: raise push-ins and add whip-ins in `make_story.py` (motion 1.94 vs 9.62).
2. Fill night exteriors with props or people, not only stars and grass (edge density 7.5 % vs 13.6 %).
3. Lower the sun's brightness in `vfx/story.ts` so the disc keeps a colour.
4. Limit the mix in `the mix script`: the AAC encode peaked at +1.1 dBTP. Aim at -1.5 dBTP or lower.
5. Render in parts, and assemble as yuv420p tv-range BT.709 (Remotion's default output is full-range).
