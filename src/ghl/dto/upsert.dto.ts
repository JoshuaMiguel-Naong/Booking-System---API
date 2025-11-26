import { IsOptional, IsString, IsEmail } from 'class-validator';

export class UpsertContactDto {
  @IsOptional()
  @IsString()
  ghlContactId?: string;

  @IsString()
  firstName: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
