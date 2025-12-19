import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'alijon@example.com' })
  @IsEmail({}, { message: 'Notogri email format' })
  email: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MinLength(8, { message: 'Parol kamida 8 belgidan iborat bolishi kerak' })
  password: string;
}