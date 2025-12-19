import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import IORedis from 'ioredis';
import { randomInt } from 'crypto';

@Injectable()
export class OtpHelper {
  private redis: IORedis;

  constructor(private configService: ConfigService) {
    this.redis = new IORedis({
      host: 'localhost',
      port: 6379,
    });
  }

  async generateOtp(key: string): Promise<string> {
    const otp = randomInt(100000, 999999).toString();
    await this.redis.set(`otp:${key}`, otp, 'EX', 300);

    console.log(`OTP saqlandi: otp:${key} = ${otp}`);

    return otp;
  }

  async verifyOtp(key: string, otp: string): Promise<boolean> {
    const stored = await this.redis.get(`otp:${key}`);
    if (stored === otp) {
      await this.redis.del(`otp:${key}`);
      return true;
    }
    return false;
  }
    async cachePhoneForUpdate(userId: string, phone: string): Promise<void> {
        await this.redis.set(`phone_update:${userId}`, phone, 'EX', 300);
    }

    async getCachedPhoneForUpdate(userId: string): Promise<string | null> {
        return await this.redis.get(`phone_update:${userId}`)
    }

    async deleteCachedPhone(userId: string): Promise<void> {
        await this.redis.del(`phone_update:${userId}`);
    }
}