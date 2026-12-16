export type Gender = 'Female' | 'Male' | 'Other' | 'Prefer not to say'
export type Location = 'Urban' | 'Rural'
// 'julia' is shown as Anu. Version 8 already stores these names.
export type AvatarId = 'ari' | 'nur' | 'julia' | 'pihu' | 'shiko' | 'kuku' | 'mar' | 'oky'
export type ThemeId = 'village' | 'hills' | 'mosaic' | 'desert'
export type SecretQuestion = 'favourite_teacher' | 'favourite_singer' | 'secret_word'

export type Profile = {
  id: string
  name: string
  avatar: AvatarId
  theme: ThemeId
  savedOnline: boolean
}

export type SignUpInput = {
  name: string
  avatar: AvatarId
  theme: ThemeId
  dateOfBirth: string // YYYY-MM-DD
  country: string
  province: string
  location: Location
  gender: Gender
  password: string
  secretQuestion: SecretQuestion
  secretAnswer: string
}

export type LogInResult =
  { ok: true; profile: Profile } | { ok: false; reason: 'wrong_credentials' }

export interface AccountService {
  listProfiles(): Promise<Profile[]>
  isNameAvailable(name: string): Promise<boolean>
  signUp(input: SignUpInput): Promise<Profile>
  logIn(name: string, password: string): Promise<LogInResult>
}
