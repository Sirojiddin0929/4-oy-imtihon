import { ApiPropertyOptional } from '@nestjs/swagger';
import {IsOptional,IsString,IsInt,Min,IsEnum,IsArray,} from 'class-validator';
import { Type } from 'class-transformer';
import { SubscriptionType } from '@prisma/client';

export class QueryMovieDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit: number = 20;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: SubscriptionType })
  @IsOptional()
  @IsEnum(SubscriptionType)
  subscription_type?: SubscriptionType;

  @ApiPropertyOptional({ description: 'Category slugs array' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];
}