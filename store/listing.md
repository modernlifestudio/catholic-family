# Catholic Family 1.0.0 — App Store listing

Prepared for App Store Connect. Not submitted for review and not released.

Locales: en-GB (primary) and en-US, same English copy.
App record: 6827214727. Bundle id: com.catholicfamily.app.
Version: 1.0. Attached binary: build 4.

## Name

Catholic Family

15 characters. Limit 30.

## Subtitle

Daily faith for the family

26 characters. Limit 30.

## Promotional text

A parent-held daily plan for prayer, stories, saints, and games, shaped to each child’s age. The full library includes a 7-day free trial.

138 characters. Limit 170.

## Description

Catholic Family is a daily plan for praying and learning at home. A parent holds the account. Each child has a display name and an age band, from ages 2–4, 5–7, 8–11, 12–14, and 15–18, and the library changes with that age.

What you can do

Open today’s plan: a prayer, a short lesson, a virtue, and a conversation, sized for the sitting you chose (5, 10, 15, or 20 minutes).

Read Bible stories, saint stories, and virtue lessons. Scripture is cited, not pasted. The app does not reprint the NABRE or the Roman Missal. Where a prayer points to the Missal, use the Missal.

Pray from a shared set of traditional prayers. The interface and those prayers are available in English, Spanish, Portuguese, Italian, and Latin. Longer lessons stay in English.

Play games and quizzes built for the child’s age. Younger children colour and match. Older children journal, cite a source, and prepare for Mass. Children do not message anyone.

Keep parent notes, progress, and favourites on this device. Follow the Sunday cycle and the household seasons of Advent, Lent, and Easter. The app does not calculate holy days of obligation.

Free and paid

The free library includes early stories and saint notes, eight basic prayers, two quizzes for each age, the open games, Advent and Lent samples, four parent guides, and the first printable pack. Privacy, export, deletion, and parental controls stay free.

Catholic Family Premium is one plan for every child on the account. The yearly subscription is £29.99 in the United Kingdom and $29.99 in the United States, with a 7-day free trial, then the full library. A monthly subscription is £4.99 / $4.99. Seasonal packs for Advent, Lent, and Easter can be added on their own at £4.99 / $4.99 each.

The household stays on the device

A parent name, email, password hash, children’s display names, age bands, country, language, goals, notes, and progress are stored on the phone. The app does not take a date of birth, a photo, or a precise location, and it does not send this household record to a server. You can export or delete it in Settings.

This is a household aid. It is not a parish, a school, or a substitute for a priest or a catechist.

Support: https://modernlife.studio/contact
Privacy: https://modernlife.studio/privacy-policy

## Keywords

catholic,prayer,mass,saints,bible,children,lent,advent,family,parent,sunday,virtue

82 characters including commas. Limit 100. No spaces, so the character budget is not spent on them.

## Categories

Primary: Education
Secondary: Lifestyle

## URLs and copyright

Support URL: https://modernlife.studio/contact
Privacy URL: https://modernlife.studio/privacy-policy
Marketing URL: none
Copyright: 2026 Modern Life Studio

## Price

The app itself is Free. Paid access is only through the subscriptions and seasonal packs below.

## Age rating questionnaire

The app is not in the Kids category. Answers below match the code and the library: no ads, no chat, no user-to-user sharing, no web browser, no gambling, no violence, no sexual content, no profanity, and no drug or alcohol themes.

| Question | Answer |
| --- | --- |
| Cartoon or fantasy violence | None |
| Realistic violence | None |
| Prolonged graphic or sadistic realistic violence | None |
| Sexual content or nudity | None |
| Graphic sexual content and nudity | None |
| Profanity or crude humour | None |
| Mature or suggestive themes | None |
| Horror or fear themes | None |
| Alcohol, tobacco, or drug use or references | None |
| Simulated gambling | None |
| Gambling | No |
| Contests | No |
| Loot boxes | No |
| Guns or other weapons | None |
| Medical or treatment information | None |
| Health or wellness topics | No |
| Advertising | No |
| Messaging and chat | No |
| User-generated content shared with others | No |
| Unrestricted web access | No |
| Social media | No |
| Age-restricted social media | No |
| Parental controls | Yes. A parent holds the account, chooses each child’s age band, and can export or delete the household. |
| Made for Kids / kids age band | No. Not a Kids Category app. |
| Age rating override | None |

Expected rating: 4+.

## App Privacy

Answer: Data Not Collected.

What the code actually does:

- The household record (parent name, email, password hash, children’s display names, age bands, country, language, goals, reminder preference, favourites, parent notes, and progress) is written to on-device storage (AsyncStorage and, for the password hash, the keychain via SecureStore, with an on-device fallback).
- There is no account server, no analytics SDK, no advertising identifier, no crash reporter, and no tracking prompt.
- NetInfo is used only to show whether the phone is online. It is not sent to Modern Life Studio.
- Sharing uses the system share sheet. Store review uses the system review prompt. Charity and studio links open in the browser. None of those send the household record.
- The app does not collect date of birth, photos, precise location, contacts, or health samples.
- Notifications are a saved preference only. The app does not ask for notification permission in order to finish setup, and it does not run a push provider.

Apple’s privacy questionnaire in App Store Connect is often editable only on the website. If the API cannot set it, choose Data Not Collected there. Do not declare Contact Info, User Content, or Identifiers as collected: they never leave the device.

## In-app purchases

These product ids are the ones in the code (`src/config/subscription.ts` and `src/config/offers.ts`).

| Product | Product id | Type | Price | Trial |
| --- | --- | --- | --- | --- |
| Catholic Family Premium yearly | catholic_family_annual | Auto-renewable subscription | £29.99 / $29.99 per year | 7 days free, then the year. The paywall button is “Start 7-day free trial”. |
| Catholic Family Premium monthly | catholic_family_monthly | Auto-renewable subscription | £4.99 / $4.99 per month | None. The paywall does not offer a trial on the monthly plan. |
| Advent at home | pack_advent_2026 | Non-consumable | £4.99, then the local price from that sterling amount | None |
| Lent at home | pack_lent | Non-consumable | £4.99, then the local price from that sterling amount | None |
| Easter at home | pack_easter | Non-consumable | £4.99, then the local price from that sterling amount | None |

Subscription group name: Catholic Family Premium.

In this 1.0.0 binary the subscribe and pack buttons still record the choice on the device. They are not yet a StoreKit purchase. The App Store products use the same ids so the listing matches the code.

## Review contact

First name: Tom
Last name: Cox
Email: hello@modernlife.studio
Phone: not on file. Add a phone number in App Store Connect if Apple requires one before review.

Demo account: not required. There is no server login.

## Review notes

No server account is required. The household is created on the device during onboarding.

1. Open the app and tap Begin.
2. Enter any parent name, any email, and a password of at least 8 characters. Nothing is sent to a server.
3. Add one child display name and an age band, choose at least one hope, then finish. The last step does not ask for notification permission. You can choose No reminder.
4. Home shows today’s plan. Stories are under Discover or the story library. Prayers and Games are tabs. Parent notes and guides are on Parent. The subscription screen is under More, and the paywall explains the 7-day trial.

Scripture is cited, not reproduced. The app does not calculate holy days of obligation. Subscribe and season-pack buttons in this build save the choice on the device. The product ids above match the subscriptions and packs configured for this version.

Contact: Tom Cox, hello@modernlife.studio

## Screenshots

Each screen is the real app, with a short caption. 1290×2796 is in `store/screenshots/6.9-inch/`. 1242×2688 is in `store/screenshots/6.5-inch/`. 2064×2752 iPad captures, laid out at iPad width rather than stretched from the phone, are in `store/screenshots/13-inch/`. The 1024 icon is `store/icon-1024.png`, the same image as `assets/icon.png`.

| Screen | Caption | 6.9-inch | 6.5-inch |
| --- | --- | --- | --- |
| Home | A short plan you can keep | `store/screenshots/6.9-inch/01-home.png` | `store/screenshots/6.5-inch/01-home.png` |
| Today | Today, shaped to their age | `store/screenshots/6.9-inch/02-today.png` | `store/screenshots/6.5-inch/02-today.png` |
| Stories | Stories, saints, and virtues | `store/screenshots/6.9-inch/03-stories.png` | `store/screenshots/6.5-inch/03-stories.png` |
| Prayers | Prayers for the household | `store/screenshots/6.9-inch/04-prayers.png` | `store/screenshots/6.5-inch/04-prayers.png` |
| Games | Games that match the age | `store/screenshots/6.9-inch/05-games.png` | `store/screenshots/6.5-inch/05-games.png` |
| Parent | Guidance for the parent | `store/screenshots/6.9-inch/06-parent.png` | `store/screenshots/6.5-inch/06-parent.png` |
| Paywall | Seven days free, then the year | `store/screenshots/6.9-inch/07-paywall.png` | `store/screenshots/6.5-inch/07-paywall.png` |
| Family | One account, every child | `store/screenshots/6.9-inch/08-family.png` | `store/screenshots/6.5-inch/08-family.png` |

13-inch iPad, same captions: `store/screenshots/13-inch/01-home.png` through `store/screenshots/13-inch/08-family.png`.

## Do not do yet

Do not submit this version for review. Do not create a review submission. Release is left so the app does not go live on its own.
