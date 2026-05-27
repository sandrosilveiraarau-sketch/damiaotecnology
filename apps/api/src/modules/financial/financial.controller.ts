import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/tenant.decorator';
import { FinancialService } from './financial.service';

@ApiTags('financial')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('financial')
export class FinancialController {
  constructor(private financialService: FinancialService) {}

  @Get('expenses')
  getExpenses(@CurrentUser() user: any, @Query('month') month?: string, @Query('year') year?: string) {
    return this.financialService.getExpenses(user.tenantId, month ? +month : undefined, year ? +year : undefined);
  }

  @Post('expenses')
  createExpense(@Body() body: any, @CurrentUser() user: any) {
    return this.financialService.createExpense(body, user.tenantId);
  }

  @Patch('expenses/:id')
  updateExpense(@Param('id') id: string, @Body() body: any) {
    return this.financialService.updateExpense(id, body);
  }

  @Get('revenues')
  getRevenues(@CurrentUser() user: any, @Query('month') month?: string, @Query('year') year?: string) {
    return this.financialService.getRevenues(user.tenantId, month ? +month : undefined, year ? +year : undefined);
  }

  @Get('summary')
  getMonthlySummary(@CurrentUser() user: any, @Query('month') month?: string, @Query('year') year?: string) {
    return this.financialService.getMonthlySummary(user.tenantId, month ? +month : undefined, year ? +year : undefined);
  }

  @Get('pending-bills')
  getPendingBills(@CurrentUser() user: any) {
    return this.financialService.getPendingBills(user.tenantId);
  }
}
