import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private prisma: PrismaService) {}

  async add(userId: string, movieId: string) {
    const movie = await this.prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Kino topilmadi');

    const existing = await this.prisma.favorite.findUnique({
      where: { userId_movieId: { userId, movieId } },
    });

    if (existing) throw new BadRequestException('Bu kino allaqachon sevimlilarda');

    const favorite = await this.prisma.favorite.create({
      data: { userId, movieId },
      include: { movie: true },
    });

    return { success: true, message: 'Kino sevimlilarga qoshildi', data: favorite };
  }

  async remove(userId: string, movieId: string) {
    const favorite = await this.prisma.favorite.findUnique({
      where: { userId_movieId: { userId, movieId } },
    });

    if (!favorite) throw new NotFoundException('Sevimlilarda yoq');

    await this.prisma.favorite.delete({
      where: { userId_movieId: { userId, movieId } },
    });

    return { success: true, message: 'Kino sevimlilardan ochirildi' };
  }

  async findAll(userId: string) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
      include: {
        movie: {
          select: {
            id: true,
            title: true,
            slug: true,
            posterUrl: true,
            releaseYear: true,
            rating: true,
            subscriptionType: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: favorites.map(f => f.movie),
      total: favorites.length,
    };
  }
}