# App Review answers — Catholic Family 1.0

Guideline 2.1. These answers describe the code in this repository. They are not a resubmission.

## 2. Purpose and audience

Catholic Family is a parent-held daily plan for praying and learning at home. The parent creates the household on the phone. Each child has a display name and one age band: 2–4, 5–7, 8–11, 12–14, or 15–18. The library (stories, prayers, games, printables, and parent guides) changes with that age.

It is for Catholic parents and the children in their household. It is not a school, a parish, a social network, or a substitute for a priest or a catechist. Children cannot message anyone.

## 3. Setup and credentials

No server account exists, so there is no demo login to issue.

1. Open the app and tap Begin.
2. Enter any parent name, any email, and a password of at least 8 characters. These stay on the device.
3. Add one child’s display name and age band, choose at least one hope, then finish. The last step does not ask for notification permission.
4. Home opens today’s plan. More, then Settings, is where the account is exported or deleted.

To see paid content, sign in on the iPhone with a Sandbox Apple ID (Settings, App Store, Sandbox Account). Open More, then the paywall. Subscribe asks StoreKit for catholic_family_annual. The 7-day free trial is the introductory offer on that product, not a switch inside the app. The monthly button asks for catholic_family_monthly. Season packs are non-consumable purchases. Content stays locked until StoreKit returns the transaction and the app finishes it. Restore Purchases is on the paywall and in Settings. It reads getAvailablePurchases.

Product ids:

- catholic_family_annual (yearly, 7-day StoreKit introductory offer)
- catholic_family_monthly
- pack_advent_2026
- pack_lent
- pack_easter

pack_advent was removed earlier and Apple will not reuse that id.

Deleting the account: More, then Settings, then Delete account & data, then Delete account & data now. That removes the household, parent notes, progress, and the password from the phone.

## 4. External services

The app has no account server and no analytics SDK.

- Expo and EAS build and ship the app. On device it uses Expo Router, fonts, SecureStore, the system share sheet, expo-print and expo-sharing for a printable, and expo-store-review for the system review prompt.
- expo-iap talks to StoreKit. Subscribe and pack buttons call requestPurchase. Restore calls restorePurchases and getAvailablePurchases. Prices shown are the localized StoreKit prices, with the static sterling, dollar, and euro figures only if the products do not load.
- NetInfo only shows an offline banner. It is not sent to us.
- Links open the system browser: https://modernlife.studio, CAFOD, and Catholic Charities USA. Mail opens to hello@modernlife.studio.

## 5. Regional differences

The same library is shown in every country. The parent can set the interface, and the traditional prayers, to English, Spanish, Portuguese, Italian, or Latin. Longer lessons stay in English.

Prices follow the App Store storefront. The paywall shows sterling and US dollars, and adds the euro price when the household country is Ireland.

The Sunday citations follow the USCCB calendar for every user. The app does not calculate England & Wales holy days of obligation, and it does not switch the calendar by country.

## 6. Scripture and other protected texts

The app does not include the NABRE, the RSV, the NRSV, or the Grail psalms. A reading is a citation (book, chapter, and verse) plus an original paraphrase written for this library. Responsorial psalm texts are not stored. Mass companions say the psalm is the one appointed under that Lectionary number.

The Catechism is cited by paragraph number. The library does not paste Catechism paragraphs. Roman Missal proper prayers (the current ICEL translation of the collects and the Order of Mass) are not included. The prayers that are included are traditional English forms already used in homes, such as the Sign of the Cross, the Our Father (“who art / thy”), the Hail Mary, the Angelus (“Pour forth, we beseech Thee”), and the Regina Caeli. They are not the 2010 ICEL Missal texts.

Sunday dates and Lectionary citation references were taken from the USCCB liturgical calendar PDFs. The calendar’s own prose is not copied.

Licensing risk to confirm before a wider release: the Angelus, Regina Caeli, and a few other prayers are full traditional prayer texts, not one-line citations. They use the older “Thee / Thy” English, which is not the 2010 ICEL Missal, but Tom should still confirm with counsel that none of them is a copyrighted translation. Do not add NABRE, RSV, or Grail text without a licence. Do not paste USCCB calendar sentences or Catechism paragraphs.

## User-generated content

Parent notes are a private field on the household record in on-device storage. They are not uploaded, not shown to other accounts, and not shared. There is no community, so there is no reporting or blocking flow.

## Account deletion

Settings shows Delete account & data. A second tap, Delete account & data now, deletes that household from the phone, including names, notes, progress, and the password hash. If it was the only household, the on-device store is removed. Sign out keeps the data.

## Parental controls (Guideline 2.3.6)

More › Parental controls, or Settings (itself behind the parent check). A grown-up maths question, or an optional parent PIN, is required before any purchase, opening Settings, removing a child profile, deleting the account, and every link, email or share sheet that leaves the app. A parent can also require the check whenever the app opens.
