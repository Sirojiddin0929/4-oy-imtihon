import {Controller,Get,Post,Put,Delete,Param,Body,Query,UseGuards,} from '@nestjs/common';
import {ApiTags,ApiOperation,ApiBearerAuth, ApiSecurity,} from '@nestjs/swagger';
import { SubscriptionsService } from './subscription.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { QueryPlansDto } from './dto/query-plans.dto';
import { PurchaseSubscriptionDto } from './dto/purchase-subscription.dto';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { RolesGuard } from 'src/guards/role.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { GetUser } from 'src/decorators/get-user.decarator';

@ApiTags('subscriptions')
@Controller('api/subscription')
export class SubscriptionsController {
  constructor(private service: SubscriptionsService) {}

  
  @Get('plans')
  @ApiOperation({ summary: 'Mavjud obuna rejalarini korish' })
  getPlans(@Query() query: QueryPlansDto) {
    return this.service.getPlans(query);
  }

  
  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiSecurity("cookie-auth")
  @ApiOperation({ summary: 'Joriy obuna va tarix' })
  getMySubscription(@GetUser('id') userId: string) {
    return this.service.getMySubscription(userId);
  }

  @Post('purchase')
  @UseGuards(JwtAuthGuard)
  @ApiSecurity("cookie-auth")
  @ApiOperation({ summary: 'Obuna sotib olish' })
  purchase(
    @GetUser('id') userId: string,
    @Body() dto: PurchaseSubscriptionDto,
  ) {
    return this.service.purchase(userId, dto);
  }

  
  @Post('plans')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin','admin')
  @ApiSecurity("cookie-auth")
  createPlan(@Body() dto: CreatePlanDto) {
    return this.service.createPlan(dto);
  }

  @Put('plans/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin','admin')
  @ApiSecurity("cookie-auth")
  updatePlan(@Param('id') id: string, @Body() dto: UpdatePlanDto) {
    return this.service.updatePlan(id, dto);
  }

  @Delete('plans/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin','admin')
  @ApiSecurity("cookie-auth")
  deletePlan(@Param('id') id: string) {
    return this.service.deletePlan(id);
  }

  @Get('admin/plans')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin','admin')
  @ApiSecurity("cookie-auth")
  getAllPlansAdmin() {
    return this.service.getAllPlansAdmin();
  }
}