# Catholic Family Content-Gap Audit — Build 12 (brutal, unvarnished)

Date: 12 Dec 2026 (Europe/London). Branch `feat/ultimate-expansion-2026-12` at `7fadfb3` before Build 13 work.
This is the exact truth of what Tom opened on TestFlight Build 12.

## Why Tom only saw 1 colouring page

Build 12 **does** ship **42 Quiet Pages** (SVGs with 6–20 fillable regions each, avg 8.6) in 6 categories. They live at `/quiet-pages` and are reachable from Home, Mass, and Games → Quiet Pages.

What he almost certainly hit instead:

1. **Games → Colouring for ages 8–11 was locked out.** `game/[kind].tsx` only redirected ages 2–4 and 5–7 into Quiet Pages. Ages 8–11 got a "Not this age's game" empty state (and `gameLineup('8-11')` did not include colouring at all). If his active child was 8–11 and he tapped Colouring / looked for colouring under Games, he saw nothing.
2. **Older Build 10 colouring** was a single 12-cell cross / heart grid with a stock `art.colour` banner — one page. If TestFlight still showed Build 10 (or he opened an older install before Build 12 processed), that is exactly "only one colouring".
3. Quiet Pages itself lists all 42, but with **no category filter pills** and dense thumbnails, it was easy to miss that there are many pages.

**Verdict:** content for colouring **was** increased to 42 in Build 11/12; the path Tom used made it look like one. Fixed in Build 13 (8–11 unlocked, category filters, clearer cards).

## Exact dataset counts (Build 12)

| Area | Count | Quality note |
|---|---|---|
| Quiet Pages colouring | **42** (At Mass 9, Saints 4, Sacraments 6, Liturgical Seasons 9, Scripture Stories 7, Marian & Symbols 7) | Real SVGs, 6–20 regions. Craft is decent vector outlines, not photo-real art. Saints category is thin (4). |
| Games (distinct mechanics) | **~12 kinds** across ages (match, who-am-i, bible/order, memory, puzzle, colouring, citation, mass-prep, virtue, journal, reflection, plus teen sparring/compass) | Replayable via decks/levels, but each play is short. Not deep "hours of play" games. |
| Quizzes | **520 quizzes**, 104 per age band. Questions: 2–4: 105, 5–7: 106, 8–11: 294, 12–14: 175, 15–18: 107 | **Most free quizzes for 2–4 / 5–7 / 15–18 are 1 question.** Free tier only unlocks order ≤ 2, so a free child often sees a 1-question quiz. Feels thin. |
| Bible stories | **312** (52 × 5 ages + 52 master) | Median body ~500 chars — short, talk-and-pray style, not chapter-length reading. |
| Saints roster | **313** saints | Profiles + stories in JSON; UI is list/detail, not rich media. |
| Formation prayers (catalog) | **28** shelf prayers | Separate from the Prayer Book. |
| Prayer Book (CPL merge) | **729** prayers, 16 chapters, **400** voice clips | Strong. Free tier only 36 marked free. |
| Mass companions | **785** (157 × 5 ages) | Citations + short body; **Mass Follower itself did not show Sunday reading themes or "listen for" words** — big practical gap for kids at Mass. |
| Sundays / feasts | 157 Sundays (3 years), 39 major feasts | Calendar solid. |
| Discussions | 260 | Markdown prompts. |
| Printables | 312 | Markdown bodies, `hasPdf: false` — on-device HTML packs, not designed PDFs. |
| Parent guides | 144 | Median ~700 chars. Useful but thin. |
| Virtue lessons / defs | 312 / 52 | Present. |
| Monthly challenges | 192 | Present. |
| Candle Sanctuary | Hard **42-candle visual cap**; `SANCTUARY_KEEP = 400` days | **Not scrollable / expandable.** After 42 lit days the chapel looks full even though older days are kept. Tom's question is correct. |
| Audio | 400 m4a clips + device TTS fallback | Good for Prayer Book; Mass Follower is silent by design. |
| Teen tools | Sparring, Compass, Quiet Room, Examen, Confession prep, Turn-taker | Present but sparse in depth/content volume. |
| Home UI | Image-free already in Build 12 (hero removed in Wave 2), but still Logo + bright colour tiles + boxy cards | Not flagship editorial. Plan + Prayer detail + Games still used dated raster banners. |

## Top concrete gaps (priority for Tom)

1. **Candle Sanctuary hard 42-candle ceiling + 400-day keep** — will "run out of space" visually. (Build 13: multi-bay scrollable gallery, keep ≥ 3650.)
2. **Colouring access for 8–11 blocked** + no category filters — made 42 pages feel like 1. (Build 13.)
3. **Mass Follower missing Sunday Gospel theme / listen-for words** — kids had nothing concrete to listen for during readings. (Build 13: every Sunday Gospel has 3 cue words + theme.)
4. **Most free quizzes are 1 question** — feels empty. (Build 13: sessions topped up to 5 from other free quizzes.)
5. **Quiet Pages Saints category only 4**; overall SVG craft is good outline art, not illustrated premium pages.
6. **Games are short loops**, not long-session activities; colouring + quizzes carry most dwell time.
7. **Printables are markdown/HTML, not designed PDFs.**
8. **UI still felt like a polished prototype** — bright game tiles, raster banners on Plan/Prayer/Games, uneven typography. (Build 13 editorial redesign.)
9. **Bible stories are short** (~1 min) — fine for littles, thin for 12–18.
10. **No empty route stubs found** in Wave 4 screen audit, but several sections (feast activities UI, monthly challenges, discussions) are lightly surfaced.

## What Build 13 ships against this audit

- Scrollable multi-bay Candle Sanctuary (42 per bay, infinite bays, 10-year keep, zero numbers/streaks).
- Editorial redesign (parchment/ivory/navy/gold, serif titles, soft cards, refined tab bar, **no hero/raster images** on Home / Plan / Prayer / Games / game screens).
- Quiet Pages unlocked for 8–11; category filter pills; richer page cards + canvas frame.
- Mass Follower + Mass tab + Home: Gospel theme + "Listen for" cue words for every Sunday.
- Quiz sessions topped up to ≥ 5 questions without unlocking Premium content.
