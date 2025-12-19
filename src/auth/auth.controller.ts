import {
  Controller,
  Post,
  Body,
  HttpCode,
  UseGuards,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiSecurity } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { GetUser } from 'src/decorators/get-user.decarator';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { ResendOtpDto } from './dto/resend-otp.dto';
import type { Response, Request } from 'express';
import { JwtService } from '@nestjs/jwt';
@ApiTags('auth')
@Controller('api/auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private jwt: JwtService,
  ) {}

  @Post('register')
  @HttpCode(200)
  @ApiBody({ type: RegisterDto })
  async register(@Body() dto: RegisterDto) {
    const result = await this.authService.register(dto);
    return result;
  }

  @Post('verify-register')
  @HttpCode(200)
  @ApiBody({ type: VerifyOtpDto })
  async verifyRegister(
    @Body() dto: VerifyOtpDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.verifyRegister(dto);

    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api',
    });

    return result;
  }
  @Post('resend-otp')
  @HttpCode(200)
  @ApiOperation({ summary: 'Yangi OTP yuborish (tasdiqlanmagan hisob uchun)' })
  @ApiBody({ type: ResendOtpDto })
  resendOtp(@Body() dto: ResendOtpDto) {
    return this.authService.resendOtp(dto.email);
  }

  @Post('login')
  @HttpCode(200)
  @ApiBody({ type: LoginDto })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto.email, dto.password);
    res.cookie('access_token', result.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 100 * 60 * 60 * 24 * 7,
      path: '/',
    });
    return result;
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiSecurity("cookie-auth")
  @ApiOperation({ summary: 'Tizimdan chiqish' })
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', 
      path: '/',
    });
    
    
    return { success: true, message: 'Muvaffaqiyatli chiqildi' };
  }

  @Post('forgot-password')
  @HttpCode(200)
  @ApiBody({ type: ForgotPasswordDto })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }

  @Post('reset-password')
  @HttpCode(200)
  @ApiBody({ type: ResetPasswordDto })
  resetPassword(
    @Body()
    dto: ResetPasswordDto,
  ) {
    return this.authService.resetPassword(dto.email, dto.otp, dto.newPassword);
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiSecurity("cookie-auth")
  @HttpCode(200)
  @ApiBody({ type: ChangePasswordDto })
  changePassword(
    @GetUser('id') userId: string,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(
      userId,
      dto.oldPassword,
      dto.newPassword,
    );
  }
}
