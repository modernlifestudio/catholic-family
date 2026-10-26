# TestFlight

Catholic Family is ready to build once Tom fills the Apple placeholders. The Expo owner and EAS project id are already set. This file does not contain a real Apple ID, team id, or App Store Connect app id.

| Field | Value |
| --- | --- |
| App name | Catholic Family |
| Bundle id | `com.catholicfamily.app` |
| Support email | hello@modernlife.studio |
| Developer website | https://modernlife.studio |
| Privacy policy URL | https://modernlife.studio |
| Expo owner | `modern-life-studio` in `app.json` |
| EAS project id | `f75da82b-bfd7-4f5d-ace6-3fa9ef5743db` in `app.json` |
| Apple ID | `APPLE_ID_EMAIL` in `eas.json` |
| App Store Connect app id | `APP_STORE_CONNECT_APP_ID` in `eas.json` |
| Apple team id | `S9T6GF59C6` in `eas.json` |

`preview` and `production` are store builds (`distribution: "store"`), which is what TestFlight accepts. `development` is a simulator client and is not a TestFlight build.

## What Tom does in Apple Developer

1. Sign in at https://developer.apple.com/account with the Apple Developer Program membership.
2. Identifiers → add an explicit App ID with bundle id `com.catholicfamily.app`.
3. Enable In-App Purchase on that App ID.
4. The Apple team id is already `S9T6GF59C6` in `eas.json`. Confirm that matches Membership details.

## What Tom does in App Store Connect

1. My Apps → add an iOS app named **Catholic Family**, bundle id `com.catholicfamily.app`, SKU of his choosing.
2. Copy the Apple ID of that app (a number). It replaces `APP_STORE_CONNECT_APP_ID`.
3. App Information: privacy policy URL `https://modernlife.studio`. Support URL `https://modernlife.studio`.
4. App Review information: contact email `hello@modernlife.studio`.
5. In-App Purchases, create these products before a build that should sell them. Prices in the app are £29.99 / $29.99 a year, £4.99 / $4.99 a month, and £4.99 / $4.99 for a season pack. The store’s own price tiers are what customers pay.

| Product id | Kind |
| --- | --- |
| `catholic_family_annual` | Auto-renewable subscription, one year, 7-day free trial |
| `catholic_family_monthly` | Auto-renewable subscription, one month |
| `pack-advent` | Non-consumable |
| `pack-lent` | Non-consumable |
| `pack-easter` | Non-consumable |

The binary still unlocks the trial and packs on the device until StoreKit is connected. Do not describe that local unlock as a completed purchase in the App Review notes.

6. TestFlight → Internal Testing, after the first build has finished processing.

## What Tom does in Expo

The Expo owner is `modern-life-studio`. The EAS project id is `f75da82b-bfd7-4f5d-ace6-3fa9ef5743db`. Both are already in `app.json`. Do not run `eas init` again.

1. From the project directory, sign in as that Expo account:

```bash
npx eas-cli login
```

2. In `eas.json`, replace `APPLE_ID_EMAIL` and `APP_STORE_CONNECT_APP_ID` under both `submit.preview` and `submit.production`. The team id is already `S9T6GF59C6` in both places. Do not commit a password or an app-specific password. EAS asks for the Apple login in the terminal. Do not start a build until the Apple ID email and the App Store Connect app id are real.

## Commands

Preview build, then send that build to TestFlight:

```bash
npx eas-cli build --platform ios --profile preview
npx eas-cli submit --platform ios --profile preview
```

Production build, then send that build to TestFlight or the App Store:

```bash
npx eas-cli build --platform ios --profile production
npx eas-cli submit --platform ios --profile production
```

Build and submit in one step, after the placeholders above are real:

```bash
npx eas-cli build --platform ios --profile production --auto-submit
```

Version numbers come from EAS (`appVersionSource` is `remote`). The marketing version in `app.json` is `1.0.0`.

After App Store Connect has a product page, set `STORE_LISTING_URL` in `src/config/offers.ts` to that `apps.apple.com` address. Until then, Review the app opens the store sheet when the phone offers it, and otherwise opens https://modernlife.studio.
