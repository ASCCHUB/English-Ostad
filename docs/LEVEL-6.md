# Level 6: More sounds, longer words (added 2026-12-16)

Levels 1–5 end with six-line decodable stories and 50 sound patterns. That is not enough to read ordinary
children's books, and the old adventure Classes 6–10 jump straight to past tense, passive voice and idioms.
Level 6 finishes the core phonics first, so a child can decode most words they meet.

It is Class 5 on the learning path. The old adventure Class 5 (Confident Learner) moves into Class 5's extra
practice. Classes 6–10 open after Level 6 is finished.

## Lessons (20)

| Unit | Lessons |
|---|---|
| Long vowel sounds | ay (day), ea (sea), igh (night), ew (new), u_e (cube), review |
| Vowels with r, ow, ou, oi and aw | or (fork), er/ir/ur (her, bird, turn), ow (cow), ou (cloud), oi/oy (coin, boy), aw (saw), review |
| New consonant spellings | wh and ph (when, phone), soft c and g (face, cage), review |
| Endings, longer words and a story | -ed (jumped, played, landed), -ing (jumping), two-part words (sunset, picnic), final story "A day in the park" |

Each lesson uses the same activity types as Level 3 (listen, blend, sound pairs, build with tiles, missing letter,
read along, build a sentence, independent check). The final review uses the Level 5 story lesson: read alone,
answer three questions, order the story and build a sentence.

## How it was made

`node scripts/add-level-6.mjs` adds the level to `docs/beginner-course-phase1/curriculum.json` and the audio
manifest (it refuses to run twice), then `npm run first-steps:build` rebuilds the app files. Every new word has its
sound segments written out by hand in the script. `npm run course:audit` confirms every phrase, sentence, story and
answer uses only words taught by that point.

## Still to review before release

- **Pashto:** 108 new lines (word meanings, lesson titles, story questions) are drafts marked `check`, listed in
  `docs/beginner-course-phase1/pashto-check-level-6.md`.
- **Recordings:** seven new pure sounds (igh, or, er, ow, oi, aw, ed) and the new word and sentence clips are
  `pending_recording`, like the rest of the course. Sounds that match an existing one reuse its recording
  (ay = ai, ea = ee, ew and u_e = oo, ir and ur = er, ou = ow, oy = oi, wh = w, ph = f, soft c = s, soft g = j).
- **English and phonics sign-off:** all new lessons are `pending_review`.
- Urdu titles for the new lessons are not added yet (Pashto titles are).
