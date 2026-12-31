# Bombay Kebab House: demo app

React Native CLI demo (0.89, TypeScript). One app holds the customer, kitchen and owner views, so you can place an order and watch it move through the shop.

## Run it

You need Node 22.13 or later, plus Xcode with CocoaPods (iOS) or Android Studio with JDK 17 or later (Android).

```sh
npm install

# iOS
bundle install
cd ios && bundle exec pod install && cd ..
npm run ios

# Android (start an emulator first)
npm run android
```

Checks: `npm test`, `npm run typecheck`, `npm run lint`

## Demo script

1. **Customer**: add a Bombay doner, use code `WELCOME10`, postcode `E1 6AN`, and pay by card. Try "Simulate a failed payment" first.
2. **Kitchen**: accept the order, start preparing it and mark it ready. A wide tablet shows three columns.
3. **Owner**: open the order, assign a driver, and mark it on the way, then delivered.
4. **Customer > bell icon**: see the updates, track the order, or order again.
5. **Owner > Menu**: mark an item sold out, then look at the customer menu.

Sign in with any email or number and the code `1234`.
Opening hours are 10:00 to 23:30 on the device clock. Outside them, only scheduled orders work. Change this in Owner > Settings.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/data` | Sample menu, prices, delivery areas, vouchers and past orders |
| `src/logic` | Pricing, opening hours, order steps and reports (tested) |
| `src/store` | In-memory stand-in for the backend |
| `src/screens` | Customer, kitchen and owner screens |
| `src/theme.ts` | Colours, corners and shadows |
| `src/navigation/TabBar.tsx` | The floating tab bar |
| `src/components/layout.tsx` | Screen-size rules for phones, tablets and landscape |
| `src/assets` | Food pictures and icons (credits in `CREDITS.md`) |

## Simulated or missing

- **No backend.** Data lives in memory, resets on restart and isn't shared between devices.
- **Payments, refunds and sign-in are simulated.** No card details are requested.
- **Notifications are in-app only.** No push, SMS or email. The kitchen alert is a banner and vibration, with no sound yet.
- **Not built:** website, web dashboard, ticket printing, photo upload, holiday hours, a new option-group editor, support tickets, customer list, loyalty, Apple and Google sign-in, staff logins, voucher start dates and eligible products.
- **Menu, prices and allergens are invented.** Replace them with checked information before real customers see the app.
