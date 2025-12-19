import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, Length } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Action',
    description: 'Kategoriya nomi (masalan, Action, Drama, Comedy)',
  })
  @IsString({ message: 'Nomi string bolishi kerak' })
  @IsNotEmpty({ message: 'Kategoriya nomi bosh bolmasligi kerak' })
  @Length(2, 50, { message: 'Nomi 2-50 belgidan iborat bolishi kerak' })
  name: string;

  @ApiPropertyOptional({
    example: 'Jangari va adrenalinli filmlar toplami',
    description: 'Kategoriya haqida qisqacha tarif',
  })
  @IsOptional()
  @IsString({ message: 'Tarif string bolishi kerak' })
  @Length(0, 255, { message: 'Tarif 255 belgidan oshmasligi kerak' })
  description?: string;
}