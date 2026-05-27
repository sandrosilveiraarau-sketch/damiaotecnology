import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/tenant.decorator';
import { StockService } from './stock.service';

@ApiTags('stock')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('stock')
export class StockController {
  constructor(private stockService: StockService) {}

  @Get()
  findAll(@CurrentUser() user: any) {
    return this.stockService.findAll(user.tenantId);
  }

  @Get('low')
  getLowStock(@CurrentUser() user: any) {
    return this.stockService.getLowStock(user.tenantId);
  }

  @Get('movements')
  getMovements(@CurrentUser() user: any, @Query('productId') productId?: string) {
    return this.stockService.getMovements(user.tenantId, productId);
  }

  @Post('movements')
  addMovement(@Body() body: any, @CurrentUser() user: any) {
    return this.stockService.addMovement(body.productId, user.tenantId, body.type, body.quantity, body.reason);
  }
}
