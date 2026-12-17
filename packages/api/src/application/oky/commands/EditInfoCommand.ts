import { UserMetadata, Gender } from 'domain/oky/OkyUser'

export interface EditInfoCommand {
  userId: string
  name?: string
  dateOfBirth?: Date
  gender?: Gender
  location?: string
  secretQuestion?: string
  metadata?: UserMetadata
  country?: string
  province?: string
}
