# Levels 7 to 10

Added 2026-12-19 after testing showed a child could finish Levels 1 to 6 in one day. They follow the same lesson shapes as Levels 3 to 6, and every sentence uses only words and sounds taught by then (`npm run course:audit`).

| Level | Class | Lessons | What the child learns |
|---|---|---|---|
| 7 More spellings and tricky words | 6 | 20 | New spellings for sounds they know (snow, fly, candy, pie, toe, blue, head, more, knee, write, catch, bridge), the new sounds air and ear, 16 tricky words (they, was, one, two, come, some, there, were, little, all, of, your, could, would, should, put), -ly, longer words, and a story |
| 8 Sentences and short paragraphs | 7 | 21 | Past (-ed) and present (-ing), was and were, questions with why, when, how, what, where and who, describing words, and, but and because, first, then and next, I can, have and has, there is and there are, opposites, a dialogue, and six short paragraph stories |
| 9 Everyday topics | 8 | 20 | Family, body, clothes, food, weather, school, home, animals, days and time, and places, with about 10 new words each; five dialogues (shop, meeting a friend, asking the way, the phone, lunch); a day from morning to night; a story |
| 10 Longer reading and writing | 9 | 19 | Three stories in three parts (The lost kite, A trip to the market, The big storm), writing about yourself (name, likes, day), joining sentences, writing three sentences, and a final reading test |

How it was made: `scripts/add-levels-7-10.mjs` (run once), then `scripts/extend-checks.mjs` (8 check questions) and `npm run first-steps:build`. `LIST=1 node scripts/add-levels-7-10.mjs` lists any word that is not yet in the word list without changing anything.

Still to review before release:
- Every Pashto and Urdu line: lesson titles, word meanings and story questions (385 lines in `docs/beginner-course-phase1/pashto-check-levels-7-10.md`).
- The English words, sentences and stories.
- New recordings: the sounds air and ear, and every new word and sentence (the app uses the phone's voice until then).
