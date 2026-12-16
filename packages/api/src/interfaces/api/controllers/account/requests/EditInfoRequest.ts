import { IsNotEmpty, MinLength, IsIn, IsDateString } from 'class-validator'
import { UserMetadata, Gender, genders } from 'domain/oky/OkyUser'

export class EditInfoRequest {
  @IsNotEmpty()
  @MinLength(3, {
    message: 'Name is too short',
  })
  public readonly name: string

  @IsDateString()
  public readonly dateOfBirth: string

  @IsNotEmpty()
  @IsIn(genders)
  public readonly gender: Gender

  @IsNotEmpty()
  public readonly location: string

  @IsNotEmpty()
  public readonly secretQuestion: string

  public readonly metadata?: UserMetadata
}
