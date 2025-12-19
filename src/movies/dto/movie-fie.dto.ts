import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { Quality } from '@prisma/client';

export class MovieFileDto {
  

  @ApiProperty({
    enum: Quality,
    example: '720p',
    description: 'Video sifati',
  })
  @IsEnum(Quality)
  quality: Quality;

  @ApiPropertyOptional({
    type: 'string',
    example: 'uz',
    description: 'Til (ixtiyoriy)',
  })
  @IsOptional()
  @IsString()
  language?: string;
}