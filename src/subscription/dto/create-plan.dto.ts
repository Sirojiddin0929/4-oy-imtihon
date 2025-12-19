import { ApiProperty,ApiPropertyOptional } from '@nestjs/swagger';
import {IsString,IsNumber,IsInt,Min,IsJSON,IsBoolean,} from 'class-validator';

export class CreatePlanDto {
  @ApiProperty({ example: 'Premium' })
  @IsString()
  name: string;

  @ApiProperty({ example: 49.99 })
  @IsNumber()
  price: number;

  @ApiProperty({ example: 30 })
  @IsInt()
  @Min(1)
  durationDays: number;

  @ApiProperty({ example: { hd: true, noAds: true, offline: true } })
  @IsJSON()
  features: Record<string, any>;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  isActive?: boolean = true;
}