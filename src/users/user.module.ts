import { Module } from '@nestjs/common';
import { UsersService } from './userr.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersController } from './user.controller';

@Module({
  imports: [PrismaModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}