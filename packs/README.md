# Country packs

A pack holds what differs between the countries in the version 9 app (`mobile/`). The app is built with one pack.

- `whitelabel/` is the default pack. It is public: never add the real characters or anything else that is private.
- A country keeps its own pack in its own private repository.

## Using a pack

Set `OKY_PACK` to the folder of the pack, seen from `mobile/`:

```sh
cd mobile
OKY_PACK=../../oky-global/pack yarn start --clear
```

It can also be in `mobile/.env.local`. Without it, the app uses the default pack.

A file that the country pack does not have comes from the default pack. So a country pack needs `pack.json`, and only the files it changes.

## What the app reads today

| File | Content |
|---|---|
| `pack.json` | `packFormat`, always `1` for now |
| `data/avatars.json` | The avatars: `id`, `name` and `color`. Keep the ids of version 8, so people keep their avatar. The first one is for accounts that chose none. |
| `assets/avatars/` | The picture of each avatar, named after its id: `ari.svg`, or `ari.png` with `@2x` and `@3x`. Use a square picture without a frame or empty space around the character: it is shown small. An avatar without a picture is a figure in its `color`. |
| `assets/backgrounds/` | `village`, `hills`, `mosaic` and `desert`, as `.png`, `@2x.png` and `@3x.png`. A pack that replaces one must give all three sizes. |

After adding or removing a picture of an avatar, restart the app with `yarn start --clear`.

Not read yet: animations, the app icon, colours, translations, countries and provinces.
