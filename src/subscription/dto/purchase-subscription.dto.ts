import { ApiProperty ,ApiPropertyOptional} from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional, IsEnum } from 'class-validator';
import { PaymentMethod } from '@prisma/client';

export class PurchaseSubscriptionDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440002' })
  @IsString()
  planId: string;

  @ApiProperty({ enum: PaymentMethod })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoRenew?: boolean = false;

  @ApiPropertyOptional({ description: 'Fake payment uchun detal' })
  @IsOptional()
  paymentDetails?: Record<string, any>;
}