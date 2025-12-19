import { Controller, Get, Param, Query } from '@nestjs/common';
import { MoviesService } from './movie.service';
import { QueryMovieDto } from './dto/query.movie.dto';
import { GetUser } from 'src/decorators/get-user.decarator';
import {ApiTags,ApiOperation,ApiParam,ApiQuery,} from '@nestjs/swagger';

@ApiTags('movies')
@Controller('api/movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Get()
  @ApiOperation({ summary: 'Kinolar royxati (foydalanuvchilar uchun)' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'subscription_type', required: false, enum: ['free', 'premium'] })
  @ApiQuery({ name: 'categories', required: false, type: [String], isArray: true })
  findAll(
    @Query() query: QueryMovieDto,
    @GetUser('id') userId?: string,
  ) {
    return this.moviesService.findAll(query, userId);
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Bitta kino malumotlari' })
  @ApiParam({ name: 'slug', example: 'qasoskorlar-abadiyat-jangi' })
  findOne(
    @Param('slug') slug: string,
    @GetUser('id') userId?: string,
  ) {
    return this.moviesService.findOne(slug, userId);
  }
}