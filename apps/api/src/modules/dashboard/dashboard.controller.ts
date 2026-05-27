import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/tenant.decorator';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('summary')
  getSummary(@CurrentUser() user: any) {
    if (!user.tenantId) {
      return { today: { orders: 0, revenue: 0 }, month: { revenue: 0 }, pendingOrders: 0, lowStockItems: [], topProducts: [] };
    }
    return this.dashboardService.getSummary(user.tenantId);
  }

  @Get('revenue-chart')
  getRevenueChart(@CurrentUser() user: any, @Query('days') days?: string) {
    if (!user.tenantId) return [];
    return this.dashboardService.getRevenueChart(user.tenantId, days ? parseInt(days) : 30);
  }
}
