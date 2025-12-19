import { Controller, Get, Put, Post, Body, UseGuards } from '@nestjs/common';
import { ProfilesService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profil.dto';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { GetUser } from 'src/decorators/get-user.decarator';
import { ApiTags, ApiBearerAuth, ApiSecurity } from '@nestjs/swagger';
import { PhoneOtpDto } from './dto/phone-otp.dto';
import { VerifyPhoneOtpDto } from './dto/phone-otp.dto';
@ApiTags('profile')
@Controller('api/profile')
@UseGuards(JwtAuthGuard)
@ApiSecurity("cookie-auth")
export class ProfilesController {
  constructor(private service: ProfilesService) {}

  @Get()
  getMyProfile(@GetUser('id') userId: string) {
    return this.service.getMyProfile(userId);
  }

  @Put()
  updateProfile(@GetUser('id') userId: string, @Body() dto: UpdateProfileDto) {
    return this.service.updateProfile(userId, dto);
  }

  @Post('phone-update/request')
  requestPhoneUpdate(@GetUser('id') userId: string, @Body() dto: PhoneOtpDto) {
    return this.service.requestPhoneUpdate(userId, dto.newPhone);
  }

  @Post('phone-update/verify')
  verifyPhoneUpdate(@GetUser('id') userId: string, @Body() dto: VerifyPhoneOtpDto) {
    return this.service.verifyPhoneUpdate(userId, dto.otp);
  }
}