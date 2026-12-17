import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator'

const maxLength = 50

export class PreferencesRequest {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(maxLength)
  public readonly avatar?: string

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(maxLength)
  public readonly theme?: string
}
