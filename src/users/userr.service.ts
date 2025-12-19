import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  
  async findAll() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        isActive: true,
        
        profile: {
          select: {
            fullName: true,
            phone: true,
            country: true,
          },
        },
        _count: {
          select: {
            favorites: true,
            reviews: true,
            watchHistory: true,
            createdMovies: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: users,
      total: users.length,
    };
  }

  
  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        isActive: true,
        profile: {
          select: {
            fullName: true,
            phone: true,
            country: true,
            createdAt: true,
          },
        },
        subscriptions: {
          include: { plan: true },
          orderBy: { startDate: 'desc' },
        },
        _count: {
          select: {
            favorites: true,
            reviews: true,
            watchHistory: true,
            createdMovies: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    return { success: true, data: user };
  }

  
  async delete(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    await this.prisma.user.delete({ where: { id } });

    return { success: true, message: 'Foydalanuvchi muvaffaqiyatli o\'chirildi' };
  }
}