import { UserMetadata, AvatarConfig, Gender } from 'domain/oky/OkyUser'

export interface SignupCommand {
  preferredId?: string
  name: string
  dateOfBirth: Date
  gender: Gender
  location: string
  country: string
  province: string
  plainPassword: string
  secretQuestion: string
  secretAnswer: string
  dateSignedUp: string
  dateAccountSaved: string
  metadata: UserMetadata
  avatar?: AvatarConfig | null
  deviceId?: string
}
