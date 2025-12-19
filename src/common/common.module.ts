import { Global, Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { OtpHelper } from './otp.helper';

@Global() 
@Module({
  providers: [EmailService, OtpHelper],
  exports: [EmailService, OtpHelper],
})
export class CommonModule {}