import {Injectable, BadRequestException, UnauthorizedException, NotFoundException,} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { EmailService } from 'src/common/email.service';
import { OtpHelper } from 'src/common/otp.helper';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
    private otpHelper: OtpHelper,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.email }, { username: dto.username }] },
    });

    if (existing) {
      throw new BadRequestException('Email yoki username band');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    
    const user = await this.prisma.user.create({
      data: {
        username: dto.username,
        email: dto.email,
        passwordHash: hashedPassword,
        role:dto.role
        
      },
    });

    const otp = await this.otpHelper.generateOtp(dto.email);
    await this.emailService.sendOtp(dto.email, otp);

    return {
      success: true,
      message: 'Royxatdan otish muvaffaqiyatli otdingiz',
      data:{
        user_id:user.id,
        username:user.username,
        role:user.role,
        created_at:user.createdAt
      }
    };
  }

  async verifyRegister(dto: VerifyOtpDto) {
    const isValid = await this.otpHelper.verifyOtp(dto.email, dto.otp);
    if (!isValid) {
      throw new BadRequestException('Notogri yoki muddati otgan OTP');
    }

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }
    if (!user.isActive) {
      await this.prisma.user.update({
        where: { email: dto.email },
        data: { isActive: true },
    });
  }

    const payload = { sub: user.id, role: user.role };
    const token = this.jwtService.sign(payload);

    return {
      success: true,
      message: 'Muvaffaqiyatli tasdiqlandi',
      data: {
        access_token: token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          is_active:true
        },
      },
    };
  }
  async resendOtp(email:string){
    const user = await this.prisma.user.findUnique({where:{email}})

    if(!user){
      throw new NotFoundException('Foydalanuvchi topilmadi')
    }

    if(user.isActive){
      throw new BadRequestException("Hisob allaqachon faollashtirilgan")
    }

    const otp = await this.otpHelper.generateOtp(email)
    await this.emailService.sendOtp(email,otp)

    return {
      success:true,
      message:'Yangi otp emailingizga yuborildi'
    }
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Notogri email yoki parol');
    }

    const payload = { sub: user.id, role: user.role };
    const token = this.jwtService.sign(payload)
    return {
      success: true,
      message:'Muvaffaqiyatli kirildi',
      data:{
        user_id:user.id,
        username:user.username,
        role:user.role,
        subscription:{
          plan_name:"Free",
          expires_at:null,

        },
        is_active:user.isActive
      },
      access_token: token
      
    };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { success: true, message: 'Agar email mavjud bolsa, OTP yuborildi' };
    }

    const otp = await this.otpHelper.generateOtp(email);
    await this.emailService.sendOtp(email, otp);

    return { success: true, message: 'OTP yuborildi' };
  }

  async resetPassword(email: string, otp: string, newPassword: string) {
    const isValid = await this.otpHelper.verifyOtp(email, otp);
    if (!isValid) throw new BadRequestException('Notogri OTP');

    const hashed = await bcrypt.hash(newPassword, 12);
    await this.prisma.user.update({
      where: { email },
      data: { passwordHash: hashed },
    });

    return { success: true, message: 'Parol muvaffaqiyatli yangilandi' };
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user || !(await bcrypt.compare(oldPassword, user.passwordHash))) {
      throw new BadRequestException('Eski parol notogri');
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hashed },
    });

    return { success: true, message: 'Parol ozgartirildi' };
  }
}