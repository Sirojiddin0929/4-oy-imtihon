import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProfilesModule } from './profile/profile.module';
import { MoviesModule } from './movies/movie.module';
import { SubscriptionsModule } from './subscription/subscription.module';
import { CategoriesModule } from './category/category.module';
import { FavoritesModule } from './favorite/favorite.model';
import { ReviewsModule } from './reviews/review.module';
import { CommonModule } from './common/common.module';
import * as redisStore from 'ioredis';
import { UsersModule } from './users/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: () => ({
        store: redisStore,
        host: process.env.REDIS_HOST || 'localhost',
        port: Number(process.env.REDIS_PORT || 6379),
        ttl: 300,
      }),
    }),
    UsersModule,
    CommonModule,
    PrismaModule,
    AuthModule,
    MoviesModule,
    SubscriptionsModule,
    CategoriesModule,
    FavoritesModule,
    ReviewsModule,
    ProfilesModule,
  ],
})
export class AppModule {}