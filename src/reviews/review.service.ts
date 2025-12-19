import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, movieId: string, dto: CreateReviewDto) {
    const movie = await this.prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Kino topilmadi');

    const review = await this.prisma.review.upsert({
      where: { userId_movieId: { userId, movieId } },
      update: { rating: dto.rating, comment: dto.comment },
      create: { userId, movieId, rating: dto.rating, comment: dto.comment },
      include: { user: { select: { username: true, avatarUrl: true } } },
    });

    return { success: true, message: 'Sharh muvaffaqiyatli saqlandi', data: review };
  }

  async delete(userId: string, reviewId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });

    if (!review) throw new NotFoundException('Sharh topilmadi');
    if (review.userId !== userId) throw new BadRequestException('Bu sizning sharhingiz emas');

    await this.prisma.review.delete({ where: { id: reviewId } });
    return { success: true, message: 'Sharh muvaffaqiyatli ochirildi' };
  }
}