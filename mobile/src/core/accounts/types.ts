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

export type Details = Pick<
  SignUpInput,
  'dateOfBirth' | 'country' | 'province' | 'location' | 'gender'
>

export type ProfileChanges = Partial<Pick<Profile, 'name' | 'avatar' | 'theme'> & Details>

export type DeleteResult = { ok: true } | { ok: false; reason: 'wrong_password' }

export type LogInResult =
  { ok: true; profile: Profile } | { ok: false; reason: 'wrong_credentials' }

export interface AccountService {
  listProfiles(): Promise<Profile[]>
  // A profile that changes its name gives its own id: its current name is not "taken"
  isNameAvailable(name: string, exceptId?: string): Promise<boolean>
  signUp(input: SignUpInput): Promise<Profile>
  logIn(name: string, password: string): Promise<LogInResult>
  getDetails(id: string): Promise<Details>
  updateProfile(id: string, changes: ProfileChanges): Promise<Profile>
  deleteAccount(id: string, password: string): Promise<DeleteResult>
}
