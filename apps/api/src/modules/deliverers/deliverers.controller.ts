import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/tenant.decorator';
import { DeliverersService } from './deliverers.service';

@ApiTags('deliverers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('deliverers')
export class DeliverersController {
  constructor(private deliverersService: DeliverersService) {}

  @Get()
  findAll(@CurrentUser() user: any) {
    return this.deliverersService.findAll(user.tenantId);
  }

  @Post()
  create(@Body() body: any, @CurrentUser() user: any) {
    return this.deliverersService.create(body, user.tenantId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @CurrentUser() user: any) {
    return this.deliverersService.update(id, body, user.tenantId);
  }

  @Get(':id/settlements')
  getSettlements(@Param('id') id: string, @CurrentUser() user: any) {
    return this.deliverersService.getSettlements(id, user.tenantId);
  }

  @Post(':id/settlements')
  createSettlement(@Param('id') id: string, @Body() body: any, @CurrentUser() user: any) {
    return this.deliverersService.createSettlement(
      id, user.tenantId,
      new Date(body.periodStart),
      new Date(body.periodEnd),
    );
  }
}
