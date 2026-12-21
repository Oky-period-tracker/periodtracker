// The files that the app reads from the country pack. metro.pack.js finds them.

declare module '@oky/pack/data/avatars.json' {
  const avatars: import('./ui/avatars').Avatar[]
  export default avatars
}

/** The picture of each avatar that has one, by id. */
declare module '@oky/pack/avatarPictures' {
  const pictures: Partial<Record<import('./core/accounts/types').AvatarId, number>>
  export default pictures
}
