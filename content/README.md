# Catholic Family App — Annual Content Corpus

**Owner:** Tom Cox  
**Project root:** `/workspace/catholic-family-app-content/`  
**Liturgical year:** Advent 2026 → Christ the King 2027  
**Sunday cycle:** **Year B** (Mark) — USCCB: Nov 29, 2026 – Nov 21, 2027  
**Weekday cycle:** Cycle I (Ordinary Time 2027)

## Authenticity policy (non-negotiable)

1. **Roman Catholic teaching only** — Catechism of the Catholic Church (CCC), Code of Canon Law where relevant, General Roman Calendar, approved Lectionary for Mass (USCCB / Roman Missal).
2. **Do not invent doctrine**, conflate with Protestant framing, or invent feast dates/readings.
3. **Preferred sources:** USCCB (`usccb.org`, `bible.usccb.org`), Vatican (`vatican.va`), Catechism, Roman Missal 3rd ed., General Instruction of the Roman Missal (GIRM), Directory for Masses with Children (where age-adapted).
4. When uncertain: set `review_status` to `DRAFT_NEEDS_REVIEW` and cite what was used in `sources[]`.
5. Scripture citations follow Catholic chapter/verse (NABRE preferred for US families; cite book/chapter/verse, not paraphrase as quotation unless verified).
6. Traditional prayers: use Church-approved / common Catholic texts (Our Father, Hail Mary, Glory Be, Act of Contrition, Angelus, Memorare, Prayer to St. Michael, etc.).

## Principal celebrations (Year B 2026–2027)

| Celebration | Date |
|---|---|
| First Sunday of Advent | 29 Nov 2026 |
| Christmas | 25 Dec 2026 |
| Holy Family | 27 Dec 2026 |
| Mary, Mother of God | 1 Jan 2027 |
| Epiphany | 3 Jan 2027 |
| Baptism of the Lord | 10 Jan 2027 |
| Ash Wednesday | 10 Feb 2027 |
| Palm Sunday | 21 Mar 2027 |
| Easter Sunday | 28 Mar 2027 |
| Ascension (Thu; some US dioceses Sun 9 May) | 6 May 2027 |
| Pentecost | 16 May 2027 |
| Most Holy Trinity | 23 May 2027 |
| Corpus Christi | 30 May 2027 |
| Sacred Heart | 4 Jun 2027 |
| Assumption | 15 Aug 2027 |
| All Saints | 1 Nov 2027 |
| Christ the King | 21 Nov 2027 |
| Next Advent I | 28 Nov 2027 |

*Source: USCCB Liturgical Calendar 2027; Archdiocese of New York liturgical year overview.*

## Age groups

`2-4` · `5-7` · `8-11` · `12-14` · `15-18`

## Annual requirements (per age group unless noted)

| Type | Count | Notes |
|---|---|---|
| Illustrated saint stories | 52 | From shared masters |
| Short saint profiles | 313 | Masters + age adaptations |
| Bible stories | 52 | |
| Daily prayer prompts | 365 | |
| Virtue lessons | 52 | |
| Quizzes / puzzles | 104 | |
| Printable activities | 52 | |
| Family discussion guides | 52 | |
| Sunday Mass companions | 52 | Must match Year B readings |
| Monthly family challenges | 12 | |
| Liturgical season programmes | 6 | Advent, Christmas, Lent, Easter, Ordinary Time (×2 bands) or similar |
| Special feast-day activities | 30 | |
| Parent guidance articles | 24 | **One shared library** |

## Folder map

```
catholic-family-app-content/
├── README.md                 # This file
├── schemas/                  # JSON Schema for each content type
├── shared/                   # Cross-age masters & calendars
│   ├── liturgical-calendar.json
│   ├── saints-roster.json
│   ├── prayers-library.json
│   ├── virtues.json
│   └── bible-stories-roster.json
└── content/
    ├── _index.md             # Progress tracker
    ├── parent-guidance/      # 24 shared articles
    ├── saints/
    │   ├── masters/
    │   ├── stories/{age}/
    │   └── profiles/{age}/
    ├── bible-stories/
    ├── prayer-prompts/
    ├── virtue-lessons/
    ├── mass-companions/
    ├── quizzes/
    ├── printables/
    ├── discussion-guides/
    ├── monthly-challenges/
    ├── liturgical-seasons/
    ├── feast-days/
    └── daily-plan/
```

## Schema conventions

Every content item SHOULD include:

- `id` (stable slug, e.g. `saint-story-francis-assisi-8-11`)
- `age_group` or `ages[]`
- `liturgical_date` (ISO date or feast key) when applicable
- `title`
- `body` (Markdown)
- `scripture_refs[]`
- `ccc_refs[]`
- `sources[]` (URLs or citations)
- `review_status`: `approved_draft` | `DRAFT_NEEDS_REVIEW` | `verified`

JSON Schema files live in `schemas/`. Content may be stored as `.md` (frontmatter + body) or `.json`.

## Production method

1. Research one **master** per unit; adapt for five ages.
2. Calendar dates, feast info, Scripture refs are shared; explanations/activities are age-adapted.
3. Prayer prompts reuse traditional prayers + age-appropriate intentions.
4. Sunday Mass companions follow actual Year B lectionary (verify via USCCB).
5. Flag anything needing Catholic theological review.

## Key sources

- USCCB Liturgical Calendar 2026 / 2027 PDFs  
- https://bible.usccb.org/ (daily readings)  
- Catechism of the Catholic Church (vatican.va / USCCB)  
- General Roman Calendar  
- Roman Missal, Third Edition  
