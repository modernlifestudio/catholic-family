# Build 14 Phase A: status (12 Dec 2026, Europe/London)

This is a partial Phase A commit. The engineering and Saints pages are finished. The authored content is only partly done.

## Done
- **Designed PDF template** at `src/printables/pdfTemplate.ts`. It produces A4 editorial sheets: a liturgical header bar, a double-line border, chips for meta details, numbered task boxes with writing lines, checkboxes, trace lettering, a drawing box, outline-only colouring plates taken from Quiet Pages, a parent note and a footer. It also has a parent-guide mode that turns markdown into HTML.
- **`/printable/[id]`** now uses `printableHtml`. The button is labelled "Print / Save PDF". On native, the Parent Gate (`requireParent`) must pass before `printToFileAsync`, and then the share sheet opens. If sharing isn't available it falls back to `printAsync`. `expo-print` ~58.0.7 and `expo-sharing` ~58.0.20 were already installed and match SDK 58.
- **Quiet Pages: 51 in total, 13 of them Saints.** There are 9 new Saints scenes in `src/colouring/pages3.ts`, each with 16–21 regions plus linework: Peter, Patrick, Thérèse, Joseph's workshop, Michael, Nicholas, Clare, Bernadette at Lourdes, and Teresa of Calcutta.
- **Quiz banks** in `content/quiz-bank/phaseA/<band>.txt`, merged by `scripts/phaseA-quiz-bank.mjs` (idempotent):
  - 2-4: 225 questions total (120 new Phase A), 30/104 quizzes at 5+ own questions
  - 5-7: 226 questions total (120 new Phase A), 30/104 quizzes at 5+ own questions
  - 8-11: 333 questions total (39 new Phase A), 20/104 quizzes at 5+ own questions
  - 12-14: 275 questions total (100 new Phase A), 25/104 quizzes at 5+ own questions
  - 15-18: 207 questions total (100 new Phase A), 25/104 quizzes at 5+ own questions
- 48 new CCC paragraph numbers were checked against the paragraph text and added to `verified-ccc.json`. References that could not be checked were removed from the questions.
- `src/logic/phaseA.test.ts`: the depth gate for the authored range, the age-shape, reference and wording checks, 50+ pages and 12+ Saints, a designed-PDF render of all 312 printables, and the Parent Gate ordering check.

## Not done yet (Phase A remainder)
- Quizzes: 390 of 520 still need full sets of their own. Next orders by band: 2-4/5-7 from 31, 8-11 from 21, 12-14/15-18 from 26. `topUpQuiz` pooling **stays on** until every quiz reaches 5+. After that, remove it and raise `AUTHORED_THROUGH` to 104.
- Bible stories (312) have not been expanded yet. Band word totals are still 2-4 ≈ 2,993, 5-7 ≈ 3,784, 8-11 ≈ 5,583, 12-14 ≈ 6,404 and 15-18 ≈ 6,739.
- Parent guides (144) have not been expanded yet. Each age folder averages about 150–180 words per guide.
- Existing 42 Quiet Pages have not been redrawn. Game decks and the Prayer Formation shelf have not been deepened.
