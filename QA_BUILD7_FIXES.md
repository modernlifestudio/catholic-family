# Build 7 QA fixes (report of 3 Nov 2026, iPhone 13, iOS 27.0)

Branch `fix/build-7-qa-bugs`, from `main` at 8efb07c (the code in builds 7 and 8).

| Bug | Severity | Root cause | Fix |
| --- | --- | --- | --- |
| BUG_CF_012 | Critical P1 | Households lived only in AsyncStorage, which iOS wipes when the app is deleted. The password hash in the keychain survived, but sign-in and sign-up only looked at AsyncStorage, so a returning email started registration again. | A chunked copy of each household (no purchases) is kept in the keychain (`saveAccountBackup`). Sign-in restores it after a reinstall; accounts from builds 7/8 with no copy get a minimal household after the password check. Sign-up and onboarding step 1 recognise the email and offer Sign in. "Forgot your password?" can clear a device account so the email can be set up again. |
| BUG_CF_013 | Critical P1 | At launch the app read every purchase on the Apple ID and applied it to whichever account was signed in. | Purchases now carry StoreKit `appAccountToken` (a UUID derived from the account email) and a keychain ledger records which account owns each original transaction. Quiet syncs never give an unowned purchase to a new account; purchases owned by another account are refused with a clear message. Restore Purchases can claim a purchase nobody owns yet (for example one made in build 7). |
| BUG_CF_010 | Critical P2 | Quiz completion was saved but the quiz screen never read it, so reopening started again. | Completion is saved with the score. Reopening shows the saved result with Play again and Back to Games. Completed quizzes get a tick in the Games list. |
| BUG_CF_009 | Major P2 | Mark quiz complete wrote progress with no visible feedback. | Confirmation banner, haptic, then Back to Games and Play again. |
| BUG_CF_004 | Major P2 | We prayed this wrote progress with no visible feedback. | Button turns into "Prayed today" with a tick, a confirmation banner and haptic, and today's plan prayer task is ticked. |
| BUG_CF_005 | Major P2 | Today's prayer card stayed on screen during a search, and the empty message was plain text at the bottom. | Today's card hides while searching. A "No results found" card with Clear search shows at the top. |
| BUG_CF_006 | Major P2 | In Morning, Evening and Healing, the daily prompt cards ignored the search text. | One `prayerResults` function applies search and category to every row. |
| BUG_CF_007 | Major P2 | Versicle and response prayers such as the Angelus were drawn as one block of text. | `PrayerText` lays out V./R. lines with a fixed marker column and hanging indent, refrains on their own lines, and the collect after "Let us pray." as its own paragraph. |
| BUG_CF_001 | Major P2 | Onboarding had Add another child but no remove. | Each child row has Remove when there is more than one. |
| BUG_CF_002 | Major P2 | The header back arrow called router.back(), which left onboarding for Welcome. | The header back arrow steps back one onboarding step. Entered details stay in place. |
| BUG_CF_003 | Major P2 | The duplicate email check only ran in signUp on step 5. | Checked on step 1 (Your Account), including keychain accounts after a reinstall, with a Sign in button. |
| BUG_CF_008 | Minor P3 | Search quizzes sat under every game card. | Search is at the top of Games and results show straight under it while typing. Scroll views adjust for the keyboard. |
| BUG_CF_011 | Minor P3 | Learn more drew the master profile, which starts with "# Saint name" and Feast/Role/Patronage lines already on screen. | `saintMoreMarkdown` removes the repeated name heading and those lines. |

## Still needs a device build (TestFlight sandbox)

1. BUG_CF_012: register workqa3, delete the app, reinstall, then tap Begin and enter the same email. Step 1 should say the account exists and offer Sign in. Sign in should restore the household. Also try "I already have an account" from Welcome.
2. BUG_CF_013: with workqa3 subscribed in the sandbox, delete, reinstall, register workqa007. Premium prayers must show locks. Restore Purchases on workqa007 should say the purchase belongs to another family account. Sign in as workqa3: Premium returns. Note: a purchase made in build 7 has no account token, so on the first launch of the new build only the account that already showed Premium keeps it automatically; on a fresh install it comes back with Restore Purchases.
3. The rest: run the QA steps from the report for BUG_CF_001 to BUG_CF_011.

Keychain items survive deleting an app on current iOS releases, but Apple does not guarantee it. A server account would be needed for recovery across devices or after a reset.
