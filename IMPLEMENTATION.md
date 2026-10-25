# Implementation notes — Catholic Family 1.0.0

Screens and behaviour in this build. The master prompt remains the target; this file is what is actually wired to `content/`.

## Screens

| Screen | Route | Status |
| --- | --- | --- |
| Welcome | `/welcome` | Working |
| Sign in | `/sign-in` | Local account only |
| Onboarding | `/onboarding` | Country, language note, children, goals, session, reminders |
| Home | `/(tabs)` | Daily plan for the active age and the resolved Sunday cycle (Auto, A, B, or C) |
| Discover | `/(tabs)/discover` | Search plus library cards, including Sunday Mass for the open cycle |
| Story, saint, prayer, virtue, discussion, guide libraries | `/library/[kind]` | Filters and age access |
| Story reader | `/story/[id]` | Age adaptation, favourite, completed |
| Saint | `/saint/[id]` | Roster, age profile, story, master; library note when present |
| Prayer | `/prayer/[id]` | Traditional text; optional daily prompt |
| Quiz | `/quiz/[id]` | Multiple choice and unscramble from the quiz JSON |
| Games | `/game/[kind]` | Who am I, memory, order, match, liturgical, symbols, virtue |
| Calendar | `/(tabs)/calendar` | Month for the open cycle, date seasons, age practices, Sundays, feasts, that month’s challenge |
| Daily plan | `/plan` | Full day for a chosen date |
| Season programme | `/programme/[id]` | Date boundaries per cycle, and a household practice per age. Advent and Lent stay open samples |
| Monthly challenge | `/monthly/[id]` | December 2026 and Feb–Mar 2027 open as samples |
| Feast activity | `/feast/[id]` | From `content/feast-days` |
| Mass companion | `/gospel/[id]` | Sunday sample |
| Printable | `/printable/[id]` | Outline preview and generated PDF |
| My Family | `/(tabs)/family` | Profiles, progress, routines |
| Progress | `/progress` | Per active child |
| Favourites | `/favourites` | Persisted |
| Routines | `/routines` | Morning, mealtime, bedtime prayer ids |
| Parent Hub | `/(tabs)/parent` | Age-specific guides, the Sunday Mass companion for the open date, and season practices |
| Assistant | `/assistant` | Template and search fallback |
| Guide | `/guide/[id]` | Parent article |
| Paywall | `/paywall` | Free versus Premium, configured prices |
| Subscription | `/subscription` | Local states: active, grace, billing error, expired, free |
| Settings | `/settings` | Lectionary year, preview date, demo Premium, content access, export, delete, sign out |
| Notifications | `/notifications` | Preference only |
| Privacy and help | `/privacy` | Not paywalled |
| Content preview | `/admin` | Counts and review status, read only |
| Not found | unmatched routes | Working |

## Data and accounts

- Catalog build: `scripts/build-catalog.mjs`.
- Family record: AsyncStorage key `catholic-family-data-v1`.
- Password hash: SHA-256 of `email:password:catholic-family-local-v1`, in SecureStore when `isAvailableAsync()` is true, otherwise AsyncStorage. This is a device gate, not production authentication.
- Premium: `subscription.status` of `active` or `grace`.
- Completion: four marks (prayer, learning, virtue, discussion) per child and date. No streak.

## Not in this pass

- Live StoreKit, RevenueCat, or a receipt restore.
- A server, sync, or real password reset.
- A hosted CMS with draft, review, publish, and version history.
- A live language model.
- Scheduled notifications.
- A calculated England & Wales obligation calendar.
- Illustrated printable artwork. Outlines only, with an honest label.
- Full lectionary text. Companions cite references from the library.

## Next steps for TestFlight and the App Store

1. Apple Developer account, bundle id `com.catholicfamily.app`, and an App Store Connect record.
2. `npx eas-cli login`, set the Expo owner and project id, then `npx eas-cli build --platform ios --profile production`.
3. Replace submit placeholders in `eas.json` and run `npx eas-cli submit --platform ios --profile production`.
4. Add the two subscription products in App Store Connect and a small native entitlement module. Keep the paywall copy, and stop treating the Settings switch as the source of truth.
5. Human theological review of `approved_draft` entries before they are described as verified.
6. Privacy policy URL, support contact, and Age Appropriate Design Code notes in the App Store questionnaire. The app does not use encryption beyond HTTPS later; `ITSAppUsesNonExemptEncryption` is false for this build.
7. Confirm holy days for the countries you actually ship. Do not present the USCCB year file as the calendar of England and Wales.
