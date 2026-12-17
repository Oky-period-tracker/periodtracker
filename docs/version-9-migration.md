# Moving from version 8 to version 9

What must not be forgotten while the new app in `mobile/` replaces the one in `app/`.
Tick a line when it is done and checked.

## Decisions

- Articles stay public in the CMS. The app shows only those allowed for the person's age.
- Development uses `api-dev.okyapp.info` and `cms-dev.okyapp.info`. No test accounts in production.

## 1. Accounts through the API

- [ ] Sign up, log in, edit and delete with the API, instead of the temporary accounts in memory.
- [ ] Accounts stay on the phone after closing the app.
- [ ] Without internet: the app still opens the accounts already on the phone. Changes are sent later, deletions too.
- [ ] "Saved online" is shown only when the API has confirmed the account.
- [ ] Sign-up keeps the same id when it is sent again, so a lost answer does not create a second account.
- [ ] Passwords: same rule as version 8 (no capitals, no spaces around), so old accounts can log in.
- [ ] Nicknames: the API sees "Amina" and "amina" as two people, the new app does not. Choose one rule that keeps old accounts working.
- [ ] Changing a nickname: the API does not check that the new one is free. Two people with the same nickname could block a log-in.

## 2. Data that could be lost

- [ ] **Period history.** The avatar and the background are saved online in the same block as the history (`/account/replace-store`), and saving replaces the whole block. Version 9 must never send it without the rest.
- [ ] **Country and province.** `/account/edit-info` ignores them, so changes are lost. The API needs to accept them, without breaking version 8.
- [ ] **Accounts only on the phone.** Version 8 accounts never sent online exist only in its encrypted storage. Version 9 must bring them over, with their history.
- [ ] **Older versions.** They kept a single account per phone, stored differently. The current version 8 converts it when it opens. Version 9 must also handle phones that skip straight to it.
- [ ] Replace the temporary app id `com.example.oky` in `mobile/app.json` with those of version 8 (`com.unicef.oky` on iOS, `com.oky` on Android). With another id, the phone treats version 9 as a different app and the old data is out of reach.
- [ ] Try the update on a real iPhone and a real Android phone that have version 8 accounts, saved online and not.

## 3. Articles and age

- [x] The encyclopedia and its search hide articles above the person's age. Without a known age, only articles for everybody are shown.
- [ ] Use the date of birth of the real account, also without internet, and apply a changed age at once.
- [ ] **Set the ages in the CMS.** On 17 December 2026 every English and French article has age limit 0, so nothing is hidden yet. This is for the content team.
- [ ] Switch on `FEATURE_AGE_RESTRICTION_LEVELS` in the CMS. Without it, the content team cannot set an age on an article.
- [ ] An age limit that cannot be read, such as "16+", must hide the article. Today it counts as "for everybody".
- [ ] Show a message when no article is allowed for this age. Today the card is empty.

## 4. Privacy

- [ ] Keep passwords and access tokens in the phone's secure storage, never in plain storage or logs.
- [ ] The API sends the hashed secret answer when somebody logs in. Version 9 must not keep it. See if the API can stop sending it once version 8 is gone.
- [ ] Deleting an account removes everything about it from the phone.

### Salted usernames

Today the API stores a plain SHA-256 hash of the username (`HashedName.ts`). Somebody who gets the database can find most names by hashing a list of common ones.

- [ ] Salt the usernames with one secret key kept on the server (HMAC-SHA-256). A different salt per person, as for passwords, does not work here: the API finds an account by its hashed name, so the same name must always give the same result.
- [ ] Update the existing accounts too. The API does not know their names, but it can apply the secret key to the hash it already has: `HMAC(key, SHA-256(name))`. Nobody has to do anything, and version 8 keeps working.
- [ ] Update the database and the API together. An API that expects the other format finds no account, so nobody could log in.
- [ ] Keep the key outside the database, with a safe backup, and a different one per environment and country. If it is lost, nobody can log in with their name.
- [ ] Choose the rule for capitals in nicknames (section 1) first: it changes what is hashed.
- [ ] `/account/info/{name}` tells anybody whether a name exists, and its secret question. Salting does not change that: limit the number of requests.

## 5. Before the release

- [ ] Put the API online before the app: the production API must accept "Prefer not to say" and the changes above.
- [ ] Count "Prefer not to say" in the CMS statistics.
- [ ] Check that version 8 still works with the changed API: both versions will be used for a while.
