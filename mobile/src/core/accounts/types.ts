import type { PeriodHistory } from '../periods/history'

/** The values the API accepts. */
export type Gender = 'Female' | 'Male' | 'Other' | 'Prefer not to say'
/** The values the API accepts. The screens show "City or town" and "Village". */
export type Location = 'Urban' | 'Rural'
/** One of the avatars of this country: see data/avatars.json in its pack */
export type AvatarId = string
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
  /** Somebody else uses this nickname online: the account cannot be saved there under it */
  needsOtherName?: boolean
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

/**
 * The answers of "Tell us about you" that can be changed later. Accounts of earlier versions can
 * miss some.
 */
export type Details = Pick<SignUpInput, 'dateOfBirth'> &
  Partial<Pick<SignUpInput, 'country' | 'province' | 'location' | 'gender'>>

/** What to change in a profile. What is left out stays the same. */
export type ProfileChanges = Partial<Pick<Profile, 'name' | 'avatar' | 'theme'> & Details>

/** A wrong password is an answer. Other failures are thrown. */
export type DeleteResult = { ok: true } | { ok: false; reason: 'wrong_password' }

/**
 * Wrong credentials are an answer, without saying which part is wrong. Other failures are
 * thrown.
 */
export type LogInResult =
  { ok: true; profile: Profile } | { ok: false; reason: 'wrong_credentials' | 'offline' }

/** Where accounts are kept. The screens know only this interface, so the storage can change. */
export interface AccountService {
  /** The profiles on this phone, for "Who's using Oky?". */
  listProfiles(): Promise<Profile[]>
  /**
   * Also asks online, if it can.
   * A profile that changes its name gives its own id: its current name is not "taken".
   */
  isNameAvailable(name: string, exceptId?: string): Promise<boolean>
  /** Creates the account on the phone, then sends it online. Fails when the nickname is already used. */
  signUp(input: SignUpInput): Promise<Profile>
  /** Capitals and spaces around the nickname and the password do not matter. */
  logIn(name: string, password: string): Promise<LogInResult>
  /** Fails when the profile does not exist. */
  getDetails(id: string): Promise<Details>
  /** The periods known on this phone. Empty when there are none. */
  getPeriodHistory(id: string): Promise<PeriodHistory>
  /** Returns the changed profile. Fails when the new nickname is already used. */
  updateProfile(id: string, changes: ProfileChanges): Promise<Profile>
  /** Deletes the account from the phone, then online, if the password is right. */
  deleteAccount(id: string, password: string): Promise<DeleteResult>
  /** Sends what is still waiting. Never fails: what could not be sent keeps waiting. */
  sync(): Promise<void>
  /**
   * Tells when a profile or its periods changed on their own, for example once it is saved online.
   *
   * @returns A function to stop listening.
   */
  onChange(listener: (profile: Profile) => void): () => void
}
