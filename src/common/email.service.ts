import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer'
import { BadRequestException } from '@nestjs/common';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('EMAIL_HOST'),
      port: Number(this.configService.get<number>('EMAIL_PORT')),
      secure: false,
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASS'),
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  async sendOtp(to: string, otp: string): Promise<void> {
    const mailOptions = {
      from: this.configService.get<string>('EMAIL_FROM') || `"Kinolar.uz" <${this.configService.get<string>('EMAIL_USER')}>`,
      to,
      subject: 'Kinolar.uz - Tasdiqlash kodi (OTP)',
      text: `Assalomu alaykum!\n\nSizning tasdiqlash kodingiz: ${otp}\n\nBu kod 5 minut davomida amal qiladi.\nAgar siz ro'yxatdan o'tmagan bo'lsangiz, bu xabarni e'tiborsiz qoldiring.\n\nRahmat!\nKinolar.uz jamoasi`,
      html: `
        <h2 style="color: #333;">Assalomu alaykum!</h2>
        <p>Sizning tasdiqlash kodingiz:</p>
        <h1 style="font-size: 32px; letter-spacing: 8px; color: #4CAF50;">${otp}</h1>
        <p>Bu kod <strong>5 minut</strong> davomida amal qiladi.</p>
        <p>Agar siz ro'yxatdan o'tmagan bo'lsangiz, bu xabarni e'tiborsiz qoldiring.</p>
        <hr>
        <p><small>Rahmat!<br>Kinolar.uz jamoasi</small></p>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`OTP muvaffaqiyatli yuborildi: ${to}`);
      console.log(otp)
    } catch (error) {
      console.error('Email yuborishda xato:', error);
      throw new BadRequestException('Email yuborib bolmadi. Keyinroq urinib koring.');
    }
  }

  
  async sendWelcomeEmail(to: string, username: string) {
    
  }
}