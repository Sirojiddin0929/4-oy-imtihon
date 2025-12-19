import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, Matches, IsEnum } from 'class-validator';

enum Roles {
  user='user',
  admin='admin',
  superadmin='superadmin'
}

export class RegisterDto {
  @ApiProperty({ example: 'alijon123' })
  @IsString()
  @MinLength(4)
  @Matches(/^[a-zA-Z0-9_]+$/, { message: 'Username faqat harf, raqam va _ bolishi kerak' })
  username: string;

  @ApiProperty({ example: 'alijon@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MinLength(8)
  @Matches(/(?:(?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*/, {
    message: 'Parol kuchli bolishi kerak: katta va kichik harf, raqam va belgi',
  })
  password: string;

  @IsEnum(Roles)
  @ApiProperty({example:'admin'})
  role: Roles
}