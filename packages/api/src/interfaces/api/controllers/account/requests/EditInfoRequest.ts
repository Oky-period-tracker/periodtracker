import { IsNotEmpty, MinLength, IsIn, IsDateString, IsOptional, IsString } from 'class-validator'
import { UserMetadata, Gender, genders } from 'domain/oky/OkyUser'

// Version 8 sends everything except the country and the province, version 9 only what changed.
// What is left out stays as it is.
export class EditInfoRequest {
  @IsOptional()
  @IsNotEmpty()
  @MinLength(3, {
    message: 'Name is too short',
  })
  public readonly name?: string

  @IsOptional()
  @IsDateString()
  public readonly dateOfBirth?: string

  @IsOptional()
  @IsNotEmpty()
  @IsIn(genders)
  public readonly gender?: Gender

  @IsOptional()
  @IsNotEmpty()
  public readonly location?: string

  @IsOptional()
  @IsNotEmpty()
  public readonly secretQuestion?: string

  public readonly metadata?: UserMetadata

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  public readonly country?: string

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  public readonly province?: string
}
