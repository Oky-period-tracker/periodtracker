/** The values the API accepts. */
export type Gender = 'Female' | 'Male' | 'Other' | 'Prefer not to say'
/** The values the API accepts. The screens show "City or town" and "Village". */
export type Location = 'Urban' | 'Rural'
/** 'julia' is shown as Anu. Version 8 already stores these names. */
export type AvatarId = 'ari' | 'nur' | 'julia' | 'pihu' | 'shiko' | 'kuku' | 'mar' | 'oky'
/** The backgrounds of the app. */
export type ThemeId = 'village' | 'hills' | 'mosaic' | 'desert'
/** Asked once at sign-up, to get back into the account later. */
export type SecretQuestion = 'favourite_teacher' | 'favourite_singer' | 'secret_word'

/** What the app shows of a person. It holds no password and no personal details. */
export type Profile = {
  id: string
  name: string
  avatar: AvatarId
  theme: ThemeId
  savedOnline: boolean
}

/** All the answers of the sign-up. */
export type SignUpInput = {
  name: string
  avatar: AvatarId
  theme: ThemeId
  /** YYYY-MM-DD */
  dateOfBirth: string
  country: string
  province: string
  location: Location
  gender: Gender
  password: string
  secretQuestion: SecretQuestion
  secretAnswer: string
}

/** The answers of "Tell us about you" that can be changed later. */
export type Details = Pick<
  SignUpInput,
  'dateOfBirth' | 'country' | 'province' | 'location' | 'gender'
>

/** What to change in a profile. What is left out stays the same. */
export type ProfileChanges = Partial<Pick<Profile, 'name' | 'avatar' | 'theme'> & Details>

/** A wrong password is an answer. Other failures are thrown. */
export type DeleteResult = { ok: true } | { ok: false; reason: 'wrong_password' }

/**
 * Wrong credentials are an answer, without saying which part is wrong. Other failures are
 * thrown.
 */
export type LogInResult =
  { ok: true; profile: Profile } | { ok: false; reason: 'wrong_credentials' }

/** Where accounts are kept. The screens know only this interface, so the storage can change. */
export interface AccountService {
  /** The profiles on this phone, for "Who's using Oky?". */
  listProfiles(): Promise<Profile[]>
  /** A profile that changes its name gives its own id: its current name is not "taken" */
  isNameAvailable(name: string, exceptId?: string): Promise<boolean>
  /** Creates the account. Fails when the nickname is already used. */
  signUp(input: SignUpInput): Promise<Profile>
  /** Capitals and spaces around the nickname and the password do not matter. */
  logIn(name: string, password: string): Promise<LogInResult>
  /** Fails when the profile does not exist. */
  getDetails(id: string): Promise<Details>
  /** Returns the changed profile. Fails when the new nickname is already used. */
  updateProfile(id: string, changes: ProfileChanges): Promise<Profile>
  /** Deletes the account for good, if the password is right. */
  deleteAccount(id: string, password: string): Promise<DeleteResult>
}
