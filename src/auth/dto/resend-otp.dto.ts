import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class ResendOtpDto {
  @ApiProperty({
    example: 'alijon@example.com',
    description: 'Tasdiqlanmagan hisobning emaili',
  })
  @IsEmail({}, { message: 'Notogri email format' })
  @IsNotEmpty({ message: 'Email bosh bolmasligi kerak' })
  email: string;
}