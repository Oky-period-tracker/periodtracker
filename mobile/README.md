# Oky 9 mobile app

The new version of the app, for iOS, Android and the browser. Version 8 is still in `../app` and has its own setup.

## What you need

- Node 22.13 or later in version 22, or 24.3 or later in version 24. Version 8 uses Node 20, which is too old here.
- Yarn 1. Do not use `npm install`: `yarn.lock` is the only lock file that is kept up to date.
- For Android: Android Studio with an emulator, or a phone connected by USB.
- For iOS: a Mac with Xcode 26.4 or later, and CocoaPods.

For the browser, Node and Yarn are enough.

## Start the app

```sh
cd mobile
yarn install
cp .env.dist .env.local
```

`.env.local` holds the addresses of the API and the CMS. The app stops with an error when one is missing. By default, they are the servers on your computer: to start them, follow steps 2 to 4.1 of the [main README](../README.md).

Then choose one:

```sh
yarn web        # the quickest
yarn android    # builds the app, then opens it
yarn ios        # builds the app, then opens it
```

The first build for a phone takes several minutes. After that, `yarn start` is enough, and changes to the code appear at once.

`yarn android` and `yarn ios` build our own development app. Expo Go is only for version 8.

### Addresses for a phone

| Where the app runs     | Address of your computer                       |
| ---------------------- | ---------------------------------------------- |
| Browser, iOS simulator | `http://localhost`                             |
| Android emulator       | `http://10.0.2.2`                              |
| Real phone             | The address of your computer on the same Wi-Fi |

After changing `.env.local`, restart with `yarn start --clear`.

### Try the app without the API

```sh
EXPO_PUBLIC_DEMO_PROFILES=1 yarn web --clear
```

The app starts with demo profiles, whose password is `oky`. Nothing is sent to the API, and changes are lost when the app restarts. Articles and legal texts still come from the CMS.

### Use the avatars of a country

Without any setting, avatars are coloured figures. To use the pictures of a country, set `OKY_PACK`: see [Country packs](../packs/README.md).

## When to build again

Run `yarn android` or `yarn ios` again after:

- adding, removing or updating a library that has native code
- changing `app.json`

Add libraries with `npx expo install <name> --yarn`, which picks the version that fits Expo. Git ignores the `android/` and `ios/` folders because Expo creates them: never edit them by hand. If a build still uses old settings, run `npx expo prebuild --clean`.

## Where things are

| Folder            | Content                                                                              |
| ----------------- | ------------------------------------------------------------------------------------ |
| `src/App.tsx`     | The start of the app: connects the screens to the accounts, articles and legal texts |
| `src/features/`   | The screens, one folder per feature                                                  |
| `src/core/`       | The rules and the data, without screens: accounts, articles, periods, legal texts    |
| `src/ui/`         | Shared components, icons and `theme.ts`, with the colours                            |
| `src/navigation/` | `routes.ts` lists the screens, `MainTabs.tsx` the tabs                               |
| `src/i18n/`       | The texts, in English and French                                                     |
| `__tests__/`      | The tests                                                                            |
| `../packs/`       | What differs between countries                                                       |

To add:

- **a text:** put it in both `en.json` and `fr.json`, then use `t('name')` from `useI18n()`.
- **a screen:** create it in `src/features/`, then add a line to `src/navigation/routes.ts`.

Avatars differ between countries, so never write their names in the code.

## Before a pull request

```sh
yarn test
yarn types
yarn lint
yarn format:check    # `yarn format` fixes the files
```

## Read next

- [Moving from version 8 to version 9](../docs/version-9-migration.md): what is done, what is left, and what must not be lost
- [Country packs](../packs/README.md)
- [Contributing](../.github/CONTRIBUTING.md)
