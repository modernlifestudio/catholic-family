# Content status

Counts are from `src/generated/stats.json` after `npm run content:build`. Shared Year B masters were kept. Age pages are additional coaching, not copies of those masters. New files are `approved_draft`.

## Sunday cycles

| Cycle | Dates | Sundays | Mass companions | Daily plans in range | Review |
| --- | --- | ---: | ---: | ---: | --- |
| A | 30 Nov 2025 – 22 Nov 2026 | 52 | 260 (52 × 5 ages) | 358 | approved_draft |
| B | 29 Nov 2026 – 21 Nov 2027 | 52 | 260 (52 × 5 ages) | 358 | Year B companions and the Year B calendar stay as they were (`verified` on the calendar and on the original Mass companions) |
| C | 28 Nov 2027 – 26 Nov 2028 | 53 | 265 (53 × 5 ages) | 365 | approved_draft |

Year C has 53 Sundays because 2028 is a leap year and Christ the King falls on 26 November. Ordinary Time 31 is not a separate Sunday in Year A: 1 November 2026 is All Saints.

Sources for the dates and the scripture citations:

- USCCB Liturgical Calendar 2026, https://www.usccb.org/resources/2026cal.pdf (Year A)
- USCCB Liturgical Calendar 2027, already in `content/shared/liturgical-calendar.json` (Year B)
- USCCB Liturgical Calendar 2028, https://www.usccb.org/resources/2028cal.pdf (Year C)
- Lectionary for Mass (USA), second typical edition: numbers and scripture references only
- Catechism of the Catholic Church, paragraph numbers cited on each page
- Universal Norms on the Liturgical Year and the Calendar, and the General Roman Calendar, for the season names

The calendar prose and the NABRE text are not copied. Responsorial psalms are not stored. Each Mass companion says the psalm is the one appointed under that Lectionary number.

Weekday cycles, as the USCCB assigns them, not as one letter for the whole year:

- Year A, weekday Cycle II: 12 January–17 February 2026 and 25 May–28 November 2026. Advent, Christmas, Lent, the Triduum, and Easter use the Proper of Seasons.
- Year B keeps the weekday note already in its calendar file.
- Year C, weekday Cycle II: 10 January–29 February 2028 and 5 June–2 December 2028. The same Proper of Seasons applies.

## Age bands

Every band is 2–4, 5–7, 8–11, 12–14, and 15–18.

| Library | Per age | Shared masters kept | Total files |
| --- | ---: | ---: | ---: |
| Printables | 52 | 52 | 312 |
| Parent guidance | 24 | 24 | 144 |
| Feast-day activities | 30 | 30 | 180 |
| Season practices | 6 | 18 date boundaries (6 × A/B/C) | 48 |
| Monthly challenges | 36 (12 months × 3 cycles) | 12 Year B months | 192 |
| Mass companions | 157 (52 + 52 + 53) | — | 785 |

The brief’s annual floors were 52, 24, 30, 6, and 12 per age. Monthly challenges are filed for each cycle, so each age has 36 rather than 12. Lists for an age-matched child show that child’s page and hide the shared master for the same week, topic, feast, or month.

One parent guide in the original set is `verified`. The other 143 guides, including every age page, are `approved_draft`. All 312 printables in the catalog are `approved_draft`. The 260 original Year B Mass companions stay `verified`. The 525 new companions are `approved_draft`.

## What was not rewritten

Saint stories and profiles, Bible adaptations, the 365 × 5 prayer prompts, virtues, quizzes, discussion guides, and the Year B Mass companions are the existing library. Daily plans inside 29 Nov 2026 – 21 Nov 2027 were not regenerated. Prayer prompts and the 52-week virtue cycle restart at each Advent. A year longer than 52 weeks stays on virtue week 52. A prompt index never goes past 365.

## Dates the library does not assign

- 23–28 November 2026, between Christ the King in Year A (22 Nov) and Advent I in Year B (29 Nov).
- 22–27 November 2027. Six household files from the original 365-day run sit on these dates and are not served as any cycle’s plan.
- 28 November 2027 is Advent I of Year C. The old day-365 file on that date was replaced with the Year C plan (Gospel citation Lk 21:25-28, 34-36).

## Calendar notes that are easy to get wrong

- The Ascension is Thursday in the provinces of Boston, Hartford, New York, Omaha, and Philadelphia, and the following Sunday elsewhere in the United States. The Sunday Mass in this library is the Ascension (Lectionary 58). The alternate Seventh Sunday of Easter is named in the Sunday note where the USCCB prints both.
- Pentecost uses the Day Mass (Lectionary 63), not the Vigil.
- Palm Sunday keeps the procession Gospel (Year A: Mt 21:1-11; Year C: Lk 19:28-40) apart from the Passion.
- Holy Family and the Baptism of the Lord in Year C use the “or, in Year C” citations. Year A uses the first set.
- 19 March 2028 is the Third Sunday of Lent, so Saint Joseph is Monday 20 March 2028.
- On Lent 3, 4, and 5, a parish celebrating the scrutinies may use the Year A readings. This library cites the year’s own set.
- England & Wales obligations are not calculated. The screens say so.
- 1 January 2028 is a Saturday. The USCCB file notes that Mary, Mother of God, is not a holy day of obligation in the United States that year. The app does not invent a different rule.

## Still draft

Year A and Year C citations were taken from the USCCB calendar PDFs and should be checked against the Lectionary book before anyone treats them as verified. The age coaching was written for this library and is not a substitute for a catechist or a priest.

## UI polish

Stories, prayers, Mass companions, guides, feast activities, and printables go through a line-based Markdown renderer. Headings, lists, and emphasis become ordinary type. Front matter, horizontal rules, backticks, and lines that are only a `review_status` (or similar) key are not shown. The words “approved draft” stay in Settings and in Content preview. They are not on the children’s pages.

The tab bar is Home, Games, Prayers, Resources, and More. The liturgical calendar, parent tips, family profiles, and library search are still in the app. Home opens with the six tiles from the mockup: Games, Prayers, Printable Resources, Saint of the Day, Liturgical Calendar, and Parent Tips. The hero photograph carries the line “Growing together in faith” in the interface, so the caption stays readable on the picture. Today’s plan, the Sunday cycle, and the child switcher sit with that home screen. Saint pages open with the shared window-of-light illustration, the feast date, a quotation when the profile has one, a short life, and Learn more.

Each age band still has 52 printables, 24 parent guides, 30 feast-day activities, and 104 quizzes. Games, Resources, and Parent Tips filter by the open child’s age. Ages 2–4 and 5–7 see those sheets as colouring pages. Ages 8–11, 12–14, and 15–18 see them as worksheets. The Crafts filter is that age’s feast-day activities. Colouring Fun on the Games tab is an on-screen cross to colour, not a picture file.

## Remaining gaps

- Printable files are still text outlines. There is no illustrated PDF and no separate colouring-page artwork. “Make a PDF” prints the outline.
- Saint pages use one shared window of light. They do not pretend to be a portrait of a named saint.
- Scripture is still cited, not pasted. The NABRE text is not in the app.
- England and Wales obligations are not calculated.
- Year A and Year C Mass pages, and the age-specific coaching, remain `approved_draft` in the files until a person reviews them.
- A feast activity still names the sample date from the year it was written in, and asks you to confirm a transfer. That sentence is intentional.
