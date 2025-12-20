// import { Injectable } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import IORedis from 'ioredis';
// import { randomInt } from 'crypto';

// @Injectable()
// export class OtpHelper {
//   private redis: IORedis;

//   constructor(private configService: ConfigService) {
//     this.redis = new IORedis({
//       host: 'localhost',
//       port: 6379,
//     });
//   }

//   async generateOtp(key: string): Promise<string> {
//     const otp = randomInt(100000, 999999).toString();
//     await this.redis.set(`otp:${key}`, otp, 'EX', 300);

//     console.log(`OTP saqlandi: otp:${key} = ${otp}`);

//     return otp;
//   }

//   async verifyOtp(key: string, otp: string): Promise<boolean> {
//     const stored = await this.redis.get(`otp:${key}`);
//     if (stored === otp) {
//       await this.redis.del(`otp:${key}`);
//       return true;
//     }
//     return false;
//   }
//     async cachePhoneForUpdate(userId: string, phone: string): Promise<void> {
//         await this.redis.set(`phone_update:${userId}`, phone, 'EX', 300);
//     }

//     async getCachedPhoneForUpdate(userId: string): Promise<string | null> {
//         return await this.redis.get(`phone_update:${userId}`)
//     }

//     async deleteCachedPhone(userId: string): Promise<void> {
//         await this.redis.del(`phone_update:${userId}`);
//     }
// }

import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import IORedis from 'ioredis';
import { randomInt } from 'crypto';

@Injectable()
export class OtpHelper implements OnModuleInit, OnModuleDestroy {
  private redis: IORedis;
  private readonly logger = new Logger(OtpHelper.name);

  constructor(private readonly configService: ConfigService) {
    const redisUrl = this.configService.get<string>('REDIS_URL');
    if (!redisUrl) {
      throw new Error('REDIS_URL is not defined in environment variables');
    }
    this.redis = new IORedis(redisUrl);

    this.redis.on('connect', () => this.logger.log('Redis connected'));
    this.redis.on('error', (err) => this.logger.error('Redis error', err));
  }

  async onModuleInit() {
    await this.redis.ping();
    this.logger.log('Redis connection initialized');
  }

  async onModuleDestroy() {
    await this.redis.quit();
    this.logger.log('Redis connection closed');
  }

  async generateOtp(key: string): Promise<string> {
    const otp = randomInt(100000, 999999).toString();
    await this.redis.set(`otp:${key}`, otp, 'EX', 300); // 5 daqiqa
    this.logger.log(`OTP saved: otp:${key} = ${otp}`);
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
    await this.redis.set(`phone_update:${userId}`, phone, 'EX', 300); // 5 daqiqa
  }

  async getCachedPhoneForUpdate(userId: string): Promise<string | null> {
    return await this.redis.get(`phone_update:${userId}`);
  }

  async deleteCachedPhone(userId: string): Promise<void> {
    await this.redis.del(`phone_update:${userId}`);
  }
}
