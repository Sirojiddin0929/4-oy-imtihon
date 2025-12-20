import {Injectable,NotFoundException,BadRequestException,} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { QueryMovieDto } from './dto/query.movie.dto';
import { MovieFileDto } from './dto/movie-fie.dto';
import { generateSlug } from './utils/generate-slug';

@Injectable()
export class MoviesService {
  constructor(private prisma: PrismaService) {}


  async getAllAdmin(query: {
    page?: number;
    limit?: number;
    search?: string;
    subscription_type?: 'free' | 'premium';
  }) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {
      AND: [
        query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: 'insensitive' } },
                { slug: { contains: query.search, mode: 'insensitive' } },
              ],
            }
          : {},
        query.subscription_type ? { subscriptionType: query.subscription_type } : {},
      ],
    };

    const [movies, total] = await Promise.all([
      this.prisma.movie.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: { select: { username: true } },
          _count: { select: { reviews: true, favorites: true, files: true } },
          categories: { include: { category: true } },
        },
      }),
      this.prisma.movie.count({ where }),
    ]);

    const formattedMovies = movies.map((movie) => ({
      id: movie.id,
      title: movie.title,
      slug: movie.slug,
      release_year: movie.releaseYear,
      duration_minutes: movie.durationMinutes,
      subscription_type: movie.subscriptionType,
      view_count: movie.viewCount,
      review_count: movie._count.reviews,
      favorite_count: movie._count.favorites,
      files_count: movie._count.files,
      created_at: movie.createdAt,
      created_by: movie.createdBy.username,
      categories: movie.categories.map((c) => c.category.name),
      poster_url: movie.posterUrl,
    }));

    return {
      success: true,
      data: {
        movies: formattedMovies,
        total,
        pagination: {
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
    };
  }

  
  async create(dto: CreateMovieDto, posterFilename: string | null, userId: string) {
    let slug = generateSlug(dto.title);
    let uniqueSlug = slug;
    let counter = 1;
    while (await this.prisma.movie.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${slug}-${counter}`;
      counter++;
    }

    if (dto.categoryIds && dto.categoryIds.length > 0) {
  const existing = await this.prisma.category.findMany({
    where: {
      id: {
        in: dto.categoryIds,
      },
    },
    select: { id: true },
  });

  const foundIds = existing.map((c) => c.id);
  if (foundIds.length !== dto.categoryIds.length) {
    const notFound = dto.categoryIds.filter((id) => !foundIds.includes(id));
    throw new BadRequestException(
      `Quyidagi kategoriyalar topilmadi: ${notFound.join(', ')}`
    );
  }

  console.log('Tekshirish natijasi:', existing.length, 'ta topildi,', dto.categoryIds.length, 'ta kutildi');
  console.log('Yuborilgan IDlar:', dto.categoryIds);
  console.log('Topilgan IDlar:', foundIds);
}
  

    const movie = await this.prisma.movie.create({
    data: {
      title: dto.title,
      slug: uniqueSlug,
      description: dto.description ?? null,
      releaseYear: dto.releaseYear,
      durationMinutes: dto.durationMinutes,
      posterUrl: posterFilename ? `/uploads/posters/${posterFilename}` : null,
      subscriptionType: dto.subscriptionType,
      createdById: userId,
      categories: dto.categoryIds && dto.categoryIds.length > 0
      ? {
          create: dto.categoryIds.map((categoryId) => ({
            category: {
              connect: { id: categoryId },
            },
          })),
        }
      : undefined,
  },
  include : {
    categories : true
  }
});

    return {
      success: true,
      message: 'Yangi kino muvaffaqiyatli qoshildi',
      data: {
        id: movie.id,
        title: movie.title,
        slug: movie.slug,
        created_at: movie.createdAt,
        
        category: movie.categories
      },
    };
  }

  
  async update(id: string, dto: UpdateMovieDto, posterFilename?: string) {
    const movie = await this.prisma.movie.findUnique({ where: { id } });
    if (!movie) throw new NotFoundException('Kino topilmadi');

    let newSlug = movie.slug;
    if (dto.title && dto.title !== movie.title) {
      newSlug = generateSlug(dto.title);
      let uniqueSlug = newSlug;
      let counter = 1;
      while (
        (await this.prisma.movie.findUnique({ where: { slug: uniqueSlug } })) &&
        uniqueSlug !== movie.slug
      ) {
        uniqueSlug = `${newSlug}-${counter}`;
        counter++;
      }
      newSlug = uniqueSlug;
    }

    await this.prisma.movie.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        releaseYear: dto.releaseYear,
        durationMinutes: dto.durationMinutes,
        subscriptionType: dto.subscriptionType,
        posterUrl: posterFilename ? `/uploads/posters/${posterFilename}` : movie.posterUrl,
        slug: newSlug,
        

      },
      include:{
        categories : {
          select : {
            id : true
          }
        }
      }
    });
    
const categoryIds = dto.categoryIds; 

await this.prisma.movie.update({
  where: { id },
  data: {
    categories: {
      set: [], 
    },
  },
});


const updated = await this.prisma.movie.update({
  where: { id },
  data: {
    categories: {
      connect: categoryIds?.map(id => ({ id })),
    },
  
  },
  include : {
    categories : true
  }
});
    return {
      success: true,
      message: 'Kino muvaffaqiyatli yangilandi',
      data: {
        id: updated.id,
        title: updated.title,
        slug: updated.slug,
        categories : updated.categories,
        updated_at: new Date(),
      },
    };
  }

  
  async delete(id: string) {
    const movie = await this.prisma.movie.findUnique({ where: { id } });
    if (!movie) throw new NotFoundException('Kino topilmadi');

    await this.prisma.movie.delete({ where: { id } });

    return {
      success: true,
      message: 'Kino muvaffaqiyatli ochirildi',
    };
  }

  
  async addFile(movieId: string, filename: string, dto: MovieFileDto) {
    const movie = await this.prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Kino topilmadi');

    const file = await this.prisma.movieFile.create({
      data: {
        movieId,
        fileUrl: `http://localhost:3000/uploads/videos/${filename}`,
        quality: dto.quality,
        language: dto.language ?? 'uz',
      },
    });

    return {
      success: true,
      message: 'Kino fayli muvaffaqiyatli yuklandi',
      data: {
        id: file.id,
        movie_id: movieId,
        quality: file.quality,
        language: file.language,
        file_url: file.fileUrl,
        size_mb: null, 
      },
    };
  }

  
  async findAll(query: QueryMovieDto, userId?: string) {
    const skip = (query.page - 1) * query.limit;

    const where: any = {
      AND: [
        query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: 'insensitive' } },
                { description: { contains: query.search, mode: 'insensitive' } },
              ],
            }
          : {},
        query.subscription_type ? { subscriptionType: query.subscription_type } : {},
        query.categories?.length
          ? {
              categories: {
                some: { category: { slug: { in: query.categories } } },
              },
            }
          : {},
      ],
    };

    const [movies, total] = await Promise.all([
      this.prisma.movie.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          categories: { include: { category: true } },
          _count: { select: { reviews: true } },
          favorites: userId ? { where: { userId } } : false,
        },
      }),
      this.prisma.movie.count({ where }),
    ]);

    const formatted = movies.map((movie) => ({
      id: movie.id,
      title: movie.title,
      slug: movie.slug,
      poster_url: movie.posterUrl,
      release_year: movie.releaseYear,
      rating: movie.rating,
      subscription_type: movie.subscriptionType,
      categories: movie.categories.map((c) => c.category.name),
      review_count: movie._count.reviews,
      is_favorite: userId ? movie.favorites.length > 0 : false,
    }));

    return {
      success: true,
      data: {
        movies: formatted,
        pagination: {
          total,
          page: query.page,
          limit: query.limit,
          pages: Math.ceil(total / query.limit),
        },
      },
    };
  }

  
  async findOne(slug: string, userId?: string) {
    const movie = await this.prisma.movie.findUnique({
      where: { slug },
      include: {
        categories: { include: { category: true } },
        files: true,
        reviews: {
          select: {
            rating: true,
            comment: true,
            createdAt: true,
            user: { select: { username: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        favorites: userId ? { where: { userId } } : false,
      },
    });

    if (!movie) throw new NotFoundException('Kino topilmadi');

    await this.prisma.movie.update({
      where: { id: movie.id },
      data: { viewCount: { increment: 1 } },
    });

    const averageRating =
      movie.reviews.length > 0
        ? Number(
            (movie.reviews.reduce((sum, r) => sum + r.rating, 0) / movie.reviews.length).toFixed(1)
          )
        : null;

    return {
      success: true,
      data: {
        id: movie.id,
        title: movie.title,
        slug: movie.slug,
        description: movie.description,
        release_year: movie.releaseYear,
        duration_minutes: movie.durationMinutes,
        poster_url: movie.posterUrl,
        rating: averageRating,
        subscription_type: movie.subscriptionType,
        view_count: movie.viewCount + 1,
        is_favorite: userId ? movie.favorites.length > 0 : false,
        categories: movie.categories.map((c) => c.category.name),
        files: movie.files.map((f) => ({
          quality: f.quality,
          language: f.language,
        })),
        reviews: {
          average_rating: averageRating,
          count: movie.reviews.length,
          list: movie.reviews,
        },
      },
    };
  }
}