import { Global, Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { OtpHelper } from './otp.helper';
import { ConfigModule } from '@nestjs/config';


@Global() 
@Module({
  imports:[ConfigModule.forRoot({isGlobal:true})],
  providers: [EmailService, OtpHelper],
  exports: [EmailService, OtpHelper],
})
export class CommonModule {}