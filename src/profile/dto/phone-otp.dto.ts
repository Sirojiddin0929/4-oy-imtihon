import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class PhoneOtpDto {
  @ApiProperty({ example: '+998901234567' })
  @IsString()
  newPhone: string;
}

export class VerifyPhoneOtpDto {
  @ApiProperty({ example: '483920' })
  @IsString()
  otp: string;
}