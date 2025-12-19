import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'alijon@example.com' })
  @IsEmail({}, { message: 'Notogri email format' })
  email: string;
}