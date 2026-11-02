# Catholic Family

A mobile app for Catholic parents. It helps a family pray, read, and keep the Church’s year in short sessions, with a separate experience for each child and no social features for children.

The promise on the welcome screen is the product: raising children in the faith, with a plan short enough to keep.

## Run it

Requirements: Node 22+, npm, and the Expo Go app or a simulator.

```bash
npm install
npm start
```

Then:

- **Phone:** install Expo Go and scan the QR code. The SDK is 58, so Expo Go must match that SDK.
- **iOS Simulator (Mac):** in the Expo terminal press `i`, or run `npm run ios`. Xcode is required. This repository does not contain `ios/`; Expo generates it with `npx expo prebuild` or EAS Build.
- **Android emulator:** `npm run android`.
- **Web preview:** `npm run web`.

The library is bundled. The app opens with no API keys.

Regenerate the JSON catalog after editing markdown under `content/`:

```bash
npm run content:build
```

Checks:

```bash
npm test
npm run typecheck
```

## Content layout

| Path | Role |
| --- | --- |
| `content/` | Structured library: `schemas/`, `shared/` JSON, and `content/` markdown and quiz JSON. Source of truth. |
| `content-readable/` | Human-readable mirror of the same library. The app does not load it. |
| `src/generated/` | Compact JSON produced by `scripts/build-catalog.mjs`. The app imports this. |
| `scripts/build-catalog.mjs` | Parses front matter and writes the catalog. Fails if a required section is short, or if the 29 Nov 2026, 25 Oct 2026, or Year C Advent samples are wrong. |
| `scripts/expand-years.mjs` | Writes Year A and Year C calendars, Mass companions, daily plans, and the age-specific libraries from the parsed USCCB Sundays. |
| `CONTENT_STATUS.md` | Counts by age and Sunday cycle, with the sources and the limits of the draft. |

Do not hand-edit `src/generated/`. Do not invent prayers, quotations, or feast dates in the UI. Screens quote the library. They do not show file status.

Three USCCB Sunday cycles are included. **Year A** is 30 November 2025 – 22 November 2026, **Year B** is 29 November 2026 – 21 November 2027, and **Year C** is 28 November 2027 – 26 November 2028 (a 53-Sunday year). Settings chooses Auto, A, B, or C. Auto follows the device date or the preview date. 25 October 2026 is the Thirtieth Sunday in Ordinary Time in Year A. Dates between the cycles (23–28 November 2026, and 22–27 November 2027) are outside every published year. Fixed saint dates still come from `content/shared/saints-roster.json` (`MM-DD`).

Mass companions, printables, parent guides, feast-day activities, season practices, and monthly challenges each have a page for every age band. Shared Year B masters stay in the library. Home and the lists prefer the page for the active child. See `CONTENT_STATUS.md` for the counts.

The household UI does not show a review label. Year B Mass companions stay as filed. Scripture is cited, not pasted. The app does not treat the library as a replacement for the Lectionary or the Catechism.

## What this version does

- Welcome, local sign-up and sign-in, and onboarding (country defaults to the United Kingdom, language English, Spanish, Portuguese, Italian, or Latin, children by display name and age band, goals, session length, reminder preference).
- Several child profiles on one family account. Switch child or choose Everyone (youngest reading level).
- Tabs: Home, Games, Prayers, Resources, and More. Calendar, family, parent tips, and search stay in the app.
- Home daily plan from the catalog: season, roster saint, weekly saint story, prayer prompt, Mass companion, Bible story, virtue, discussion, quiz, printable, and a four-part completion mark. No streaks.
- Discover search and libraries for Sunday Mass (the active cycle and age), stories, saints, prayers, games, printables, and parent guides.
- Games follow the child’s age. Ages 2–4 and 5–7 get colouring, matching, and short order games. Ages 8–11 get memory, story order, and a name puzzle. Ages 12–14 and 15–18 get virtue scenarios, citation quizzes, Mass prep, reflection cards, and a prayer journal, not colouring. Clues and pairs use roster fields only.
- Calendar month, seasons, Sundays, major feasts, feast activities, and monthly challenges. Advent and Lent programmes are the open samples.
- Sunday Mass companion reader.
- Printable packs by age. Ages 2–4 and 5–7 print an original colouring or trace plate. Ages 8–11 print a puzzle sheet. Ages 12–14 print a worksheet. Ages 15–18 print a prayer journal. “Make a PDF” builds that pack in the browser or as a file.
- Favourites, in-progress and completed marks, and morning, mealtime, and bedtime prayer lists. Stored on the device.
- Paywall with **£29.99 / year** and **$29.99 / year** (Ireland also shows **€29.99**), a 7-day trial, and **£4.99 / month** beside it (see `src/config/subscription.ts`). Until a signed store build is connected, the trial and the plan are stored on the device. Privacy, deletion, notifications, and content-access controls are not locked. Settings can restore that on-device record. Seasonal packs, charity links, and printable downloads live in Shop.
- Parent assistant that searches the library and uses guided templates. It does not call a language model.
- About the library (counts and search). A publishing CMS is not in the app. Appearance follows the phone, or Light / Dark in Settings.

## External services still to configure

Nothing below is required to run the demo.

| Service | Why |
| --- | --- |
| Apple Developer Program | Signing, bundle id `com.catholicfamily.app`. |
| Expo account and EAS | Owner `modern-life-studio`. Project id `f75da82b-bfd7-4f5d-ace6-3fa9ef5743db`. Commands are in `TESTFLIGHT.md`. |
| App Store Connect | Create the app, then fill `appleId`, `ascAppId`, and `appleTeamId` in `eas.json`. |
| StoreKit | Replace the on-device trial and plan. Digital content on iOS must use In-App Purchase. Product ids: `catholic_family_annual`, `catholic_family_monthly`, `pack_advent_2026`, `pack_lent`, `pack_easter`. Never store card numbers. |
| Real authentication | Replace the on-device SHA-256 hash (SecureStore when the platform allows it, otherwise AsyncStorage). Suggested later step: Sign in with Apple plus a private backend. The local salt is not a production password hash. |
| Optional assistant model | Only behind a server you control. Do not ship an API key in the client, do not send children’s names, and do not let a model invent prayers or citations. Until then, templates and search stay on. |
| Push notifications | Preference is stored. Scheduling needs a dev build and `expo-notifications`, which this Expo Go demo does not include. |
| Support contact | hello@modernlife.studio. Developer site and privacy URL: https://modernlife.studio. TestFlight steps are in `TESTFLIGHT.md`. |

`eas.json` submit fields are set for both preview and production: Apple ID `tjc790@gmail.com`, App Store Connect app id `6827214727`, team id `S9T6GF59C6`. Do not start a build until you mean to.

## Known limits

- Three USCCB Sunday cycles are included. England & Wales obligations are not calculated. The calendar screen says so. Scripture is cited, not pasted.
- Prayer “shelves” (Morning, Marian, Lent, and the rest) are browsing groups added by the catalog script. They are not a ranking from the Church.
- Story shelves (Old Testament, Life of Jesus, Mary, Apostles, Saints, Virtues) are labels on ids already in the roster. There is no separate illustrated set for angels, Church history, or sacraments; those themes appear in prayers, quizzes, and parent guides.
- Nicene Creed text in the library points families to the Roman Missal instead of reproducing it.
- Saint entries do not gain quotations that the file does not already contain.
- No server, no sync between devices, no analytics, and no child messaging.
- Free tier is a fixed sample (early weeks, eight basic prayers, two quizzes per age, Advent and Lent, four parent guides, the first printable). It is enforced in the client only.
- About the library cannot create or publish content.

## Design

Ivory and cream backgrounds, deep navy, muted gold, soft sage, Libre Baskerville and Source Sans 3, rounded cards. The icon is a navy disc and a plain gold Latin cross, without a corpus, so it does not imitate a particular crucifix.

## Tests run

`npm test` covers dates, draft-note stripping, premium locks (including that privacy routes stay open), favourites and completion, the 29 November 2026 plan against a fixture, game clues limited to roster fields, and the Trinity template quoting the library. A second script loads `src/generated/` and checks the real Advent Sunday plan, the 25 October 2026 roster day, and non-empty sections.

`npm run typecheck` is `tsc --noEmit`.
