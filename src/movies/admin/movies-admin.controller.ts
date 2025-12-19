import {Controller,Get,Post,Put,Delete,Param, Body,Query,UseGuards, UseInterceptors,UploadedFile,BadRequestException,} from '@nestjs/common';
import { MoviesService } from '../movie.service';
import { CreateMovieDto} from '../dto/create-movie.dto';
import { UpdateMovieDto } from '../dto/update-movie.dto';
import { MovieFileDto } from '../dto/movie-fie.dto';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { RolesGuard } from 'src/guards/role.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { GetUser } from 'src/decorators/get-user.decarator';
import { FileInterceptor } from '@nestjs/platform-express';
import { posterUploadOptions, videoUploadOptions } from 'src/common/upload.config';
import {ApiTags,ApiConsumes,ApiOperation,ApiParam,ApiQuery,ApiBody, ApiSecurity,} from '@nestjs/swagger';
import { Quality } from '@prisma/client';


@ApiTags('admin-movies')
@ApiSecurity("cookie-auth")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin')
@Controller('api/admin/movies')
export class MoviesAdminController {
  constructor(private readonly moviesService: MoviesService) {}

  
  @Get()
  @ApiOperation({ summary: 'Barcha kinolarni olish (admin paneli)' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'subscription_type', required: false, enum: ['free', 'premium'] })
  getAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('search') search?: string,
    @Query('subscription_type') subscription_type?: 'free' | 'premium',
  ) {
    return this.moviesService.getAllAdmin({
      page: +page,
      limit: +limit,
      search,
      subscription_type,
    });
  }

  
  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('poster', posterUploadOptions))
  @ApiOperation({ summary: 'Yangi kino qo\'shish' })
  @ApiBody({
    description: 'Kino maʼlumotlari va ixtiyoriy poster rasmi',
    schema: {
      type: 'object',
      properties: {
        poster: {
          type: 'string',
          format: 'binary',
          description: 'Kino poster rasmi (jpg, png, webp). Ixtiyoriy.',
      },
        title: { type: 'string', example: 'Inception' },
        description: { type: 'string', example: 'Eng zor film', nullable: true },
        releaseYear: { type: 'number', example: 2010 },
        durationMinutes: { type: 'number', example: 148 },
        subscriptionType: { type: 'string', enum: ['free', 'premium'], example: 'premium' },
        categoryIds: {
          type: 'array',
          items: { type: 'string' },
          example: ['43de4b66-15fe-469f-9767-ab47d07341ce', 'ikkinchi-id'],
          description: 'Kategoriya IDlari (bitta yoki bir nechta)',
      },
    },
      required: ['title', 'releaseYear', 'durationMinutes', 'subscriptionType', 'categoryIds'],
  },
})
async create(
  @Body() body: any,
  @UploadedFile() poster: Express.Multer.File,
  @GetUser('id') userId: string,
) {
  
  const categoryIds: string[] = 
    typeof body.categoryIds === 'string'
      ? [body.categoryIds]
      : Array.isArray(body.categoryIds)
        ? body.categoryIds
        : [];
  if (categoryIds.length === 0) {
    throw new BadRequestException('Kamida bitta kategoriya tanlang');
  }

  if (!body.title || !body.releaseYear || !body.durationMinutes || !body.subscriptionType) {
    throw new BadRequestException('Majburiy maydonlar toldirilmagan');
  }
  const dto: CreateMovieDto = {
    title: body.title,
    description: body.description ?? undefined,
    releaseYear: Number(body.releaseYear),
    durationMinutes: Number(body.durationMinutes),
    subscriptionType: body.subscriptionType as any,
    categoryIds,
  };

  const posterFilename = poster?.filename ?? null;

  return this.moviesService.create(dto,posterFilename,userId)
}

  
  @Put(':id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('poster', posterUploadOptions))
  @ApiOperation({ summary: 'Kinoni yangilash' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMovieDto,
    @UploadedFile() poster: Express.Multer.File,
  ) {
    return this.moviesService.update(id, dto, poster?.filename);
  }

  
  @Delete(':id')
  @ApiOperation({ summary: 'Kinoni o\'chirish' })
  delete(@Param('id') id: string) {
    return this.moviesService.delete(id);
  }

  
  @Post(':id/files')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', videoUploadOptions))
  @ApiOperation({ summary: 'Kino faylini yuklash (video)' })
  @ApiParam({ name: 'id', description: 'Kino ID si', type: String })
  @ApiBody({
  description: 'Video fayl va qoshimcha malumotlar',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Video fayl (mp4, mkv, avi va boshqalar)',
      },
        quality: {
          type: 'string',
          enum: Object.values(Quality),
          example: '720p',
      },
        language: {
          type: 'string',
          example: 'uz',
          nullable: true,
      },
    },
      required: ['file', 'quality'],
  },
})
async addFile(
  @Param('id') movieId: string,
  @UploadedFile() file: Express.Multer.File,
  @Body() dto: MovieFileDto,
) {
  if (!file) throw new BadRequestException('Fayl yuklanmadi');
  return this.moviesService.addFile(movieId, file.filename, dto);
}
}