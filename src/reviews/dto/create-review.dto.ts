import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Min, Max, IsString, IsOptional, Length } from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ example: 5, description: '1-5 orasida reyting' })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiPropertyOptional({ example: 'Juda ajoyib film!' })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  comment?: string;
}