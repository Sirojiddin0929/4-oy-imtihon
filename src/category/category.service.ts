import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { generateSlug } from '../movies/utils/generate-slug';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const categories = await this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
    return { success: true, data: categories };
  }

  async create(dto: CreateCategoryDto) {
    const slug = generateSlug(dto.name);

    const existing = await this.prisma.category.findUnique({ where: { slug } });
    if (existing) {
      throw new BadRequestException('Bu nomdagi kategoriya allaqachon mavjud');
    }

    const category = await this.prisma.category.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
      },
    });

    return { success: true, message: 'Kategoriya muvaffaqiyatli qoshildi', data: category };
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException('Kategoriya topilmadi');
    }

    const slug = dto.name ? generateSlug(dto.name) : category.slug;

    const updated = await this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        slug,
        description: dto.description,
      },
    });

    return { success: true, message: 'Kategoriya muvaffaqiyatli yangilandi', data: updated };
  }

  async delete(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException('Kategoriya topilmadi');
    }

    await this.prisma.category.delete({ where: { id } });
    return { success: true, message: 'Kategoriya muvaffaqiyatli ochirildi' };
  }
}