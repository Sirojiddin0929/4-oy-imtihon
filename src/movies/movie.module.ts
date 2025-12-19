import { Module } from '@nestjs/common';
import { MoviesController } from './movie.controller';
import { MoviesAdminController } from './admin/movies-admin.controller';
import { MoviesService } from './movie.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MulterModule } from '@nestjs/platform-express';

@Module({
  imports: [PrismaModule, MulterModule.register({})],
  controllers: [MoviesController, MoviesAdminController],
  providers: [MoviesService],
})
export class MoviesModule {}