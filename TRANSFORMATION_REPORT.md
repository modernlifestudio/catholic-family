# Catholic Family — Transformation Report (11 Dec 2026)

Branch `feat/transformation-2026-12`, cut from `fix/build-7-qa-bugs` at 15f974e (build 9). No App Store submission, no price changes, no paid infrastructure.

## 1. Defects verified (traceability)

| ID | Spreadsheet test | Root cause / status | Test |
| --- | --- | --- | --- |
| BUG_CF_001–013 | see QA_BUILD7_FIXES.md | Build 9 fixes intact (code unchanged except where noted) | `src/logic/qaFixes.test.ts` (all pass) |
| BUG_CF_010 (extended) | TC_IOS_CF_GAM_009 | Replay overwrote the score. `setProgress` now keeps an `attempts` history (last 20); the completed quiz screen shows attempts, best score and recent scores. | `features.test.ts` "replaying a quiz keeps every attempt" |
| TC_IOS_CF_SEC_001 | Weak password 12345678 accepted | Only length was checked. `passwordProblem` now refuses common passwords, digit-only, repeated and sequential passwords at registration (sign-in still accepts older passwords). | "weak passwords are refused" |
| TC_IOS_CF_AUTH_001 (session) | Observation | Staying signed in is normal on iOS; parents who want a check can turn on **Parental controls › Ask when the app opens**. | manual |
| TC_IOS_CF_PRY_017 / BUG_CF_007 | Premium prayer layout | Build 9 `PrayerText` layout retained for all 28 prayers. | existing prayerLayout tests |
| TC_IOS_CF_SOD_004 / BUG_CF_011 | Saint headings | Build 9 fix retained. | existing test |
| Age groups | All 5 bands | Every new feature is age-aware: Parent coach has a script for all 5 bands; teen tools appear for 12–14 and 15–18; milestones map 5–7/8–11 → First Reconciliation & Communion, 12–14/15–18 → Confirmation. | "every age has a coach script", "milestones follow the child age band" |
| Calendar navigation | Observation | Added **Back to today** on the Liturgical Calendar; month paging is unbounded across the A/B/C library. | manual |
| Pack value (spec §7) | Packs unclear | Advent and Lent packs previously unlocked nothing extra (all Advent/Lent programmes were free). Now: the general Advent/Lent programmes and the first 7 dinner-table cards stay free; the 5 age-banded programmes and the remaining cards come with the pack or Premium. Each pack has a product page (`/pack/[id]`) with contents and counts, age range, previews, outcomes and what is unlocked. The paywall now lists what Premium includes with live counts. Prices unchanged. | "season packs now open genuinely additional content" |
| AI wording | Standing rule | Removed "live model / language model" wording from the library search screen and Parent Tips. | content test + grep |

## 2. App Review 2.3.6 — Parental Controls

- **Settings › Parental controls** (first button) and **More › Parental controls**.
- A parent check (grown-up maths question, or an optional 4-digit parent PIN, with account-password fallback) is required before: opening Settings, any subscription or pack purchase, removing a child profile, deleting the account (inside Settings), and every link, email or share sheet that leaves the app (`openExternal`, `contactSupport`, `shareApp`, review fallback, invite share).
- 5 wrong answers → 60-second cooldown. One pass covers 5 minutes.
- Optional **Ask when the app opens**.
- The PIN hash is never included in the data export.
- Suggested App Review note: "Parental controls: More › Parental controls, or Settings (itself behind the parent check). The check protects purchases, settings, child-profile removal, account deletion and external links."

## 3. New features

| Feature | Where | Notes |
| --- | --- | --- |
| Personalised Daily Family Faith Plan | Home card, More, `/faith-plan` | Built from each child's age band, liturgical season and weekday (Sunday/Friday/Saturday notes). Short (~5 min: pray, one question per age band, live it) or Longer (~15 min: + Scripture story, virtue, optional printable). "We did today's plan" saves progress. |
| 1. "The Whole Story" decoder | Resources, Mass companion, Rosary prayer, `/decoder` | 19 Mass moments + 9 Rosary parts, each with what/why and Scripture, CCC, GIRM references. |
| 2. Teen Faith Sparring | Games (12–14, 15–18), Resources, `/sparring` | 8 text-message objections, 3 replies each with feedback, takeaway with Scripture + CCC. Progress saved. |
| 3. Young Saint Compass | Games (teens), Resources, `/compass` | 7 dilemmas with Sts Carlo Acutis, Pier Giorgio Frassati, Maria Goretti, Dominic Savio. |
| 4. Hard Question Parent Coach | Parent Tips, `/coach` | 8 questions × 5 age scripts (40 scripts) + tip + sources. |
| 5. Widow's Mite tracker | More › Family life, `/gifts` | 6 non-material gift kinds per child per day; season total shown as quiet dots, no ranking. |
| 6. Zero-Prep Advent & Lent | Home (in season), `/advent-lent` | 28 Advent + 46 Lent cards (read / ask / do / pray); computed Advent and Ash Wednesday dates; first 7 days free. |
| 7. Answered Prayer Time Capsule | More › Family life, `/capsule` | Add intentions, mark answered with a note, reopen, Year of Grace recap by month. |
| 8. Sacramental Milestone Auto-Prep | Parent Tips, `/milestones` | Detects children in preparation age bands; 6-week home guides linked to existing parent guides 8, 9, 10. |
| Invite a Family (referral foundation) | Settings, More, `/invite-family` | See §4. |

All new headings and buttons are in the app's 5 interface languages (EN/ES/PT/IT/LA); longer teaching text stays in English, as in the rest of the library.

## 4. Referral attribution architecture (Guideline 3.1.1 safe)

- Each household gets a stable code `CF-XXXXXX` derived on the device from the account email by a one-way hash. No email or name is in the code.
- Capture: `catholicfamily://invite/CODE` (route `/invite/[code]`) or any opened link with `?ref=CODE` (`expo-linking` in `FeatureProvider`). Stored locally until the family is set up, kept for 30 days, first touch wins, self-referral ignored. A code can also be typed in.
- Nothing is unlocked by a code and there are no in-app rewards, so no IAP bypass. Share text uses the App Store link.
- **Outstanding dependencies (need Tom / external services):** a server or database to count conversions and pay commissions; an App Store Connect provider token (`pt`) for campaign links; Universal Links (apple-app-site-association on modernlife.studio) for https invite links; any reward should use Apple subscription Offer Codes. Affiliate dashboard, commission maths and admin dashboard from the brief are not built because they need that server.

## 5. Accuracy

Every CCC paragraph cited in the new content (64 numbers) was checked against the Second Edition text on 11 Dec 2026. Scripture is cited by reference only. Saint facts used: Carlo Acutis (1991–2006) and Pier Giorgio Frassati (1901–1925), canonised 7 Sept 2025; Maria Goretti (1890–1902), canonised 1950; Dominic Savio (1842–1857), canonised 1954.

## 6. Verification

- `npm test`: 44 / 44 pass (31 existing + 13 new in `src/features/features.test.ts`), plus the library smoke check.
- `npx tsc --noEmit`: clean.
- Lint: no lint script or ESLint config in the project; not added (it would need new dev dependencies).
- `npx expo export --platform ios`: success (1,440 modules, 11 MB Hermes bundle).
- Not done: tests on a real device or simulator. Check on TestFlight.

## 7. Remaining ASC / App Review steps

1. Bump `ios.buildNumber` (currently 9) and run the EAS build after Tom's go-ahead.
2. Attach all 5 IAPs (annual, monthly, 3 packs) with review screenshots to the version (2.1 rejection).
3. Age Rating: answer "Parental Controls = Yes" now that the controls exist; update the review notes using §2.
4. Update the pack descriptions in ASC to match the new product pages.
5. Publish Universal Links when an invite web page exists.
