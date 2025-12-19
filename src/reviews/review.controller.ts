import {Controller,Get,Post,Delete,Param,Body,UseGuards,HttpCode,HttpStatus,} from '@nestjs/common';
import {ApiTags,ApiBearerAuth,ApiOperation,ApiResponse,ApiParam,ApiBody, ApiSecurity,} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { GetUser } from 'src/decorators/get-user.decarator';
import { ReviewsService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import type { User } from '@prisma/client';

@ApiTags('reviews') 
@ApiSecurity("cookie-auth")
@UseGuards(JwtAuthGuard)
@Controller('movies')
export class ReviewsController {
  constructor(private readonly service: ReviewsService) {}

  
  @Post(':movieId/reviews')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Yangi sharh qoldirish' })
  @ApiParam({ name: 'movieId', type: String, description: 'Kino ID (UUID)' })
  @ApiBody({ type: CreateReviewDto })
  @ApiResponse({ status: 201, description: 'Sharh muvaffaqiyatli qoshildi' })
  @ApiResponse({ status: 400, description: 'Notogri malumot' })
  @ApiResponse({ status: 409, description: 'Bu filmga allaqachon sharh qoldirgansiz' })
  @ApiResponse({ status: 404, description: 'Kino topilmadi' })
  create(
    @GetUser() user: User,
    @Param('movieId') movieId: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.service.create(user.id, movieId, dto);
  }

  

  
  @Delete(':movieId/reviews/:reviewId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Oz sharhini ochirish (yoki admin uchun)' })
  @ApiParam({ name: 'movieId', type: String, description: 'Kino ID' })
  @ApiParam({ name: 'reviewId', type: String, description: 'Sharh ID' })
  @ApiResponse({ status: 200, description: 'Sharh muvaffaqiyatli ochirildi' })
  @ApiResponse({ status: 403, description: 'Ruxsat yoq' })
  @ApiResponse({ status: 404, description: 'Sharh topilmadi' })
  delete(
    @GetUser() user: User,
    @Param('movieId') movieId: string,
    @Param('reviewId') reviewId: string,
  ) {
    return this.service.delete(user.id,  reviewId);
  }
}