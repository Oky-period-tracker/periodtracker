# Moving from version 8 to version 9

What must not be forgotten while the new app in `mobile/` replaces the one in `app/`.
Tick a line when it is done and checked.

## Decisions

- Articles stay public in the CMS. The app shows only those allowed for the person's age.
- The addresses of the API and the CMS are settings of each environment (`mobile/.env.dist`), never written in the code. No test accounts in production.
- What differs between countries is in a country pack, outside the code: see `packs/README.md`. Private pictures never go in this repository.

## 1. Accounts through the API

- [x] Sign up, log in, edit and delete with the API, instead of the temporary accounts in memory.
- [x] Accounts stay on the phone after closing the app.
- [x] Without internet: the app still opens the accounts already on the phone. Changes are sent later, deletions too.
- [x] "Saved online" is shown only when the API has confirmed the account.
- [x] Sign-up keeps the same id when it is sent again, so a lost answer does not create a second account.
- [x] Passwords: same rule as version 8 (no capitals, no spaces around), so old accounts can log in.
- [x] Nicknames: capitals count, as in version 8, so old accounts keep working. When a log-in fails, the app asks to check the capitals.
- [x] Changing a nickname: the API refuses one that is already used.
- [ ] Forgotten password: reset it with the secret question.
- [ ] After a password reset on another phone, the old password still opens the account on this one until the new one is used here. Ask for the new one as soon as there is internet.
- [ ] An account deleted on another phone still shows "Saved online" on this one, and its changes keep failing. `/account/edit-info` must answer 404 instead of 500.

## 2. Data that could be lost

- [x] **Period history, avatar and background.** Version 8 saves them online in one block (`/account/replace-store`), and saving replaces the whole block. Version 9 uses `/account/preferences` instead, which changes only the avatar and the background.
- [ ] **Avatars that version 8 does not have.** Both versions use the same avatar field, and version 8 crashes on an avatar it does not have. A country that adds one in version 9 must first add it to its version 8, or wait until nobody uses version 8 any more.
- [ ] **Mar.** The pack of the global app has Mar with a temporary, blurry picture. Before the release: add the final picture, and add Mar to version 8 or remove it from the pack.
- [ ] **Avatars of each country.** Every country can have its own. Each country puts its list in `data/avatars.json` of its own pack, with the same ids as in its version 8, so people keep their avatar.
- [x] **Pictures of the avatars.** They come from `assets/avatars/` in the country pack. An avatar without a picture is a coloured figure.
- [ ] Check the pictures on a real iPhone and a real Android phone: each draws SVG files in its own way.
- [ ] **Backgrounds of each country.** In version 8 they come from the same country files as the avatars. In version 9 a country pack can replace the pictures, but the list of four is fixed: decide if countries need their own list.
- [x] **Two phones.** Version 9 sends only what changed, so a change on one phone does not undo the others.
- [x] **Period history, reading.** The tracker of "My space" shows the history that version 8 saved online. It arrives when somebody logs in, stays on the phone, and version 9 never changes it online.
- [ ] **Period history, saving.** Pressing a bubble does nothing yet. When version 9 records days, it must send only the changed ones, without losing what version 8 stored. Until then, an account made in version 9 has an empty tracker.
- [ ] **Predictions.** The tracker calculates them on the phone, with the rules of the prediction brief v1.1 (`feat/prediction-brief`). Version 8 can show other dates until it has the same rules. Decide if version 9 also asks the prediction server.
- [x] **Country and province.** `/account/edit-info` now saves them. Version 8 does not send them, and then they stay as they were.
- [ ] **Accounts only on the phone.** Version 8 accounts never sent online exist only in its encrypted storage. Version 9 must bring them over, with their history.
- [ ] **Older versions.** They kept a single account per phone, stored differently. The current version 8 converts it when it opens. Version 9 must also handle phones that skip straight to it.
- [ ] Replace the temporary app id `com.example.oky` in `mobile/app.json` with those of version 8 (`com.unicef.oky` on iOS, `com.oky` on Android). With another id, the phone treats version 9 as a different app and the old data is out of reach.
- [ ] Try the update on a real iPhone and a real Android phone that have version 8 accounts, saved online and not.

### On its own branch: animated avatars and "Make your own" (Rive)

This work is not in `release/9.0.0`. It is on the branch `feat/rive-avatars`, which exists in two repositories: this one and `app/src/resources`. It has the animations of the avatars, the whole characters, and the screens to make an avatar. They are together because the app makes a Rive animation from the parts that a person chose.

- [ ] Push both branches, `app/src/resources` first: the branch here points to a commit of the other one. On 21 December 2026 they are only on Antoine's computer.
- [ ] Decide if it goes into version 9.0.0 or a later version.
- [ ] Until it is merged, somebody who made an avatar in version 8 sees the default avatar in version 9. Their own avatar stays saved online.
- [ ] Try the animations on a real iPhone and a real Android phone, also an old, slow one. Rive has native code, so the app must be built again.
- [ ] When merging: merge `app/src/resources` first, then update its commit here. Run `yarn install` in `mobile/`.
- [ ] Set `USE_AVATAR_CUSTOMIZATION=true` on the API. Without it, an avatar made in version 9 stays on that phone.

## 3. Articles and age

- [x] The encyclopedia and its search hide articles above the person's age. Without a known age, only articles for everybody are shown.
- [x] Use the date of birth of the real account, also without internet, and apply a changed age at once.
- [ ] **Set the ages in the CMS.** On 17 December 2026 every English and French article has age limit 0, so nothing is hidden yet. This is for the content team.
- [ ] Switch on `FEATURE_AGE_RESTRICTION_LEVELS` in the CMS. Without it, the content team cannot set an age on an article.
- [ ] An age limit that cannot be read, such as "16+", must hide the article. Today it counts as "for everybody".
- [ ] Show a message when no article is allowed for this age. Today the card is empty.

## 4. Privacy

- [x] Keep passwords and access tokens in the phone's secure storage, never in plain storage or logs.
- [x] The API sends the hashed secret answer when somebody logs in. Version 9 does not keep it.
- [ ] Stop sending it from the API once version 8 is gone.
- [x] Deleting an account removes everything about it from the phone.

### Salted usernames

Today the API stores a plain SHA-256 hash of the username (`HashedName.ts`). Somebody who gets the database can find most names by hashing a list of common ones.

- [ ] Salt the usernames with one secret key kept on the server (HMAC-SHA-256). A different salt per person, as for passwords, does not work here: the API finds an account by its hashed name, so the same name must always give the same result.
- [ ] Update the existing accounts too. The API does not know their names, but it can apply the secret key to the hash it already has: `HMAC(key, SHA-256(name))`. Nobody has to do anything, and version 8 keeps working.
- [ ] Update the database and the API together. An API that expects the other format finds no account, so nobody could log in.
- [ ] Keep the key outside the database, with a safe backup, and a different one per environment and country. If it is lost, nobody can log in with their name.
- [x] Choose the rule for capitals in nicknames first, because it changes what is hashed: capitals count (section 1).
- [ ] `/account/info/{name}` tells anybody whether a name exists, and its secret question. Salting does not change that: limit the number of requests.

## 5. Before the release

- [x] The terms and the privacy policy come from the CMS, and stay readable without internet once downloaded.
- [ ] Check that the CMS of each country has both texts in every language of its app. Without them, the app says that it cannot show the text.
- [ ] Put the changed API on `api-dev` before testing the app against it.
- [ ] Try the accounts on a real iPhone and a real Android phone: closing the app, no internet, deleting the app and installing it again.
- [ ] Try moving to a new iPhone from a backup: accounts never saved online could be erased.
- [ ] Translate the country names: the list has English names in every language, so "Maroc" finds nothing.
- [ ] Put the API online before the app: the production API must accept "Prefer not to say" and the changes above.
- [ ] Count "Prefer not to say" in the CMS statistics.
- [ ] Check that version 8 still works with the changed API: both versions will be used for a while.
