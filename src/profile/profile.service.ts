import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profil.dto';
import { OtpHelper } from '../common/otp.helper';

@Injectable()
export class ProfilesService {
  constructor(
    private prisma: PrismaService,
    private otpHelper: OtpHelper,
  ) {}

  async getMyProfile(userId: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
      include: {
        user: {
          select: { username: true, email: true, avatarUrl: true, role: true },
        },
      },
    });

    if (!profile) {
      return this.prisma.profile.create({
        data: { userId },
        include: { user: { select: { username: true, email: true, avatarUrl: true, role: true } } },
      });
    }

    return { success: true, data: profile };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const updated = await this.prisma.profile.upsert({
      where: { userId },
      update: dto,
      create: { userId, ...dto },
    });

    return { success: true, message: 'Profil yangilandi', data: updated };
  }

  async requestPhoneUpdate(userId: string, newPhone: string) {
    const otp = await this.otpHelper.generateOtp(newPhone);

    
    await this.otpHelper.cachePhoneForUpdate(userId, newPhone);

    console.log(`Telefon: ${newPhone} uchun OTP: ${otp}`);

    return { success: true, message: 'OTP telefoningizga yuborildi (simulyatsiya)' };
  }

  async verifyPhoneUpdate(userId: string, otp: string) {
    const newPhone = await this.otpHelper.getCachedPhoneForUpdate(userId);
    if (!newPhone) {
      throw new BadRequestException('Telefon tasdiqlash sessiyasi tugagan yoki boshlanmagan');
    }

    const isValid = await this.otpHelper.verifyOtp(newPhone, otp);
    if (!isValid) {
      throw new BadRequestException('Notogri OTP');
    }

    
    await this.prisma.profile.upsert({
      where: { userId },
      update: { phone: newPhone },
      create: { userId, phone: newPhone },
    });

    
    await this.otpHelper.deleteCachedPhone(userId);

    return { success: true, message: 'Telefon raqami muvaffaqiyatli yangilandi' };
  }
}