import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsEnum,
  IsArray,
  IsOptional,
  Min,
  IsUUID,
} from 'class-validator';
import { SubscriptionType } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateMovieDto {
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty() @IsInt() @Min(1888) releaseYear: number;
  @ApiProperty() @IsInt() @Min(1) durationMinutes: number;
  @ApiProperty({ enum: SubscriptionType })
  @IsEnum(SubscriptionType)
  subscriptionType: SubscriptionType;
  @ApiProperty({
    type: [String],
    description: 'Category UUID lar ro‘yxati',
    example: [
      'd5f8a2c4-ac1f-415a-86e8-676a7b7aa1a8',
      'e3b2f1d5-9c8a-4b7d-90e1-23456789abcd',
    ],
  })
  @IsOptional()
  @IsArray({ message: 'categoryIds array bo‘lishi kerak' })
  @IsUUID('4', { each: true, message: 'Har bir categoryId to‘g‘ri UUID bo‘lishi kerak' }) 
  
  @Type(() => String)
  categoryIds?: string[];
}
