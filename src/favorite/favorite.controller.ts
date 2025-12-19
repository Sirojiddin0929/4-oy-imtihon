import {Controller,Get,Post,Delete,Param,UseGuards,HttpCode,HttpStatus,} from '@nestjs/common';
import {ApiSecurity,ApiOperation,ApiResponse,ApiTags,ApiParam,} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { GetUser } from 'src/decorators/get-user.decarator';
import { FavoritesService } from './favorite.service';
import type { User } from '@prisma/client';

@ApiTags('favorites') 
@ApiSecurity("cookie-auth")     
@UseGuards(JwtAuthGuard)
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly service: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'Foydalanuvchining barcha sevimli kinolarini olish' })
  @ApiResponse({ status: 200, description: 'Sevimlilar royxati muvaffaqiyatli qaytarildi' })
  findAll(@GetUser() user: User) {
    return this.service.findAll(user.id);
  }

  @Post(':movieId')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Kinoni sevimlilarga qoshish' })
  @ApiParam({ name: 'movieId', type: String, description: 'Kino ID si (UUID)' })
  @ApiResponse({ status: 201, description: 'Kino sevimlilarga qoshildi' })
  @ApiResponse({ status: 404, description: 'Kino topilmadi' })
  @ApiResponse({ status: 409, description: 'Bu kino allaqachon sevimlilarda' })
  add(
    @GetUser() user: User,
    @Param('movieId') movieId: string,
  ) {
    return this.service.add(user.id, movieId);
  }

  @Delete(':movieId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kinoni sevimlilardan ochirish' })
  @ApiParam({ name: 'movieId', type: String, description: 'Kino ID si (UUID)' })
  @ApiResponse({ status: 200, description: 'Kino sevimlilardan ochirildi' })
  @ApiResponse({ status: 404, description: 'Bu kino sevimlilarda yoq' })
  remove(
    @GetUser() user: User,
    @Param('movieId') movieId: string,
  ) {
    return this.service.remove(user.id, movieId);
  }
}