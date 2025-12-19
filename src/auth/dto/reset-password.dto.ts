import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, Matches } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ example: 'alijon@example.com' })
  @IsEmail({}, { message: 'Notogri email format' })
  email: string;

  @ApiProperty({ example: '483920' })
  @IsString()
  otp: string;

  @ApiProperty({ example: 'NewSecurePass123!' })
  @IsString()
  @MinLength(8)
  @Matches(/(?:(?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*/, {
    message: 'Parol kuchli bolishi kerak: katta va kichik harf, raqam va belgi',
  })
  newPassword: string;
}