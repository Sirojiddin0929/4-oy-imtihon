import {Injectable,NotFoundException,BadRequestException,ForbiddenException,} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { QueryPlansDto } from './dto/query-plans.dto';
import { PurchaseSubscriptionDto } from './dto/purchase-subscription.dto';
import { PaymentStatus, SubscriptionStatus } from '@prisma/client';

@Injectable()
export class SubscriptionsService {
  constructor(private prisma: PrismaService) {}

  
  async getPlans(query: QueryPlansDto) {
    const where = query.onlyActive ? { isActive: true } : {};

    const plans = await this.prisma.subscriptionPlan.findMany({
      where,
      orderBy: { price: 'asc' },
    });

    return {
      success: true,
      data: plans,
    };
  }

  
  async getMySubscription(userId: string) {
    const activeSub = await this.prisma.userSubscription.findFirst({
      where: {
        userId,
        status: 'active',
      },
      include: { plan: true },
    });

    const history = await this.prisma.userSubscription.findMany({
      where: { userId },
      include: { plan: true, payments: true },
      orderBy: { startDate: 'desc' },
      take: 10,
    });

    return {
      success: true,
      data: {
        current: activeSub,
        history,
      },
    };
  }

  
  async purchase(
    userId: string,
    dto: PurchaseSubscriptionDto,
  ) {
    const plan = await this.prisma.subscriptionPlan.findUnique({
      where: { id: dto.planId },
    });

    if (!plan || !plan.isActive) {
      throw new NotFoundException('Obuna rejasi topilmadi yoki faol emas');
    }

    if (plan.price.toNumber() === 0) {
      
      return this.activateFreePlan(userId);
    }

    
    const paymentStatus: PaymentStatus = 'completed'; 

    if (paymentStatus !== 'completed') {
      throw new BadRequestException('Tolov muvaffaqiyatsiz');
    }

    
    await this.prisma.userSubscription.updateMany({
      where: { userId, status: 'active' },
      data: { status: 'expired' },
    });

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.durationDays);

    const subscription = await this.prisma.userSubscription.create({
      data: {
        userId,
        planId: dto.planId,
        endDate,
        status: 'active',
        autoRenew: dto.autoRenew,
      },
    });

    
    await this.prisma.payment.create({
      data: {
        subscriptionId: subscription.id,
        amount: plan.price,
        paymentMethod: dto.paymentMethod,
        paymentDetails: dto.paymentDetails || {},
        status: paymentStatus,
        externalTransactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      },
    });

    return {
      success: true,
      message: 'Obuna muvaffaqiyatli faollashtirildi',
      data: {
        subscription: {
          ...subscription,
          plan,
        },
      },
    };
  }

  private async activateFreePlan(userId: string) {
    
    const freePlan = await this.prisma.subscriptionPlan.findFirst({
      where: { price: 0, isActive: true },
    });

    if (!freePlan) {
      throw new BadRequestException('Free reja mavjud emas');
    }

    await this.prisma.userSubscription.updateMany({
      where: { userId, status: 'active' },
      data: { status: 'expired' },
    });

    const subscription = await this.prisma.userSubscription.create({
      data: {
        userId,
        planId: freePlan.id,
        status: 'active',
        autoRenew: false,
        
      },
    });

    return {
      success: true,
      message: 'Free obuna faollashtirildi',
      data: { subscription: { ...subscription, plan: freePlan } },
    };
  }

  
  async createPlan(dto: CreatePlanDto) {
    return this.prisma.subscriptionPlan.create({
      data: {
        name: dto.name,
        price: dto.price,
        durationDays: dto.durationDays,
        features: dto.features,
        isActive: dto.isActive,
      },
    });
  }

  
  async updatePlan(id: string, dto: UpdatePlanDto) {
    return this.prisma.subscriptionPlan.update({
      where: { id },
      data: dto,
    });
  }

  
  async deletePlan(id: string) {
    
    const hasSubscriptions = await this.prisma.userSubscription.count({
      where: { planId: id },
    });

    if (hasSubscriptions > 0) {
      throw new BadRequestException('Bu rejaga obuna bor, o\'chirib bo\'lmaydi');
    }

    await this.prisma.subscriptionPlan.delete({ where: { id } });
    return { success: true, message: 'Reja o\'chirildi' };
  }

  
  async getAllPlansAdmin() {
    const plans = await this.prisma.subscriptionPlan.findMany({
      include: {
        _count: { select: { subscriptions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { success: true, data: plans };
  }
}