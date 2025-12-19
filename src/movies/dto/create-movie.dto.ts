import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {IsString,IsInt,IsEnum,IsArray,IsOptional,Min,} from 'class-validator';
import { SubscriptionType } from '@prisma/client';
import { Type } from 'class-transformer';



export class CreateMovieDto {
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty() @IsInt() @Min(1888) releaseYear: number;
  @ApiProperty() @IsInt() @Min(1) durationMinutes: number;
  @ApiProperty({ enum: SubscriptionType }) @IsEnum(SubscriptionType) subscriptionType: SubscriptionType;
  @ApiProperty({ type: [String] }) @IsArray() @IsString({ each: true }) @Type(() => String) categoryIds: string[];
}

