import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DeliverersService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.deliverer.findMany({ where: { tenantId }, orderBy: { name: 'asc' } });
  }

  async create(data: any, tenantId: string) {
    return this.prisma.deliverer.create({ data: { ...data, tenantId } });
  }

  async update(id: string, data: any, tenantId: string) {
    const d = await this.prisma.deliverer.findFirst({ where: { id, tenantId } });
    if (!d) throw new NotFoundException('Entregador não encontrado');
    return this.prisma.deliverer.update({ where: { id }, data });
  }

  async getSettlements(delivererId: string, tenantId: string) {
    const d = await this.prisma.deliverer.findFirst({ where: { id: delivererId, tenantId } });
    if (!d) throw new NotFoundException('Entregador não encontrado');
    return this.prisma.delivererSettlement.findMany({
      where: { delivererId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createSettlement(delivererId: string, tenantId: string, periodStart: Date, periodEnd: Date) {
    const d = await this.prisma.deliverer.findFirst({ where: { id: delivererId, tenantId } });
    if (!d) throw new NotFoundException('Entregador não encontrado');

    const orders = await this.prisma.order.findMany({
      where: {
        tenantId,
        delivererId,
        createdAt: { gte: periodStart, lte: periodEnd },
        status: 'DELIVERED',
      },
      select: { total: true, deliveryFee: true },
    });

    const totalAmount = orders.reduce((sum, o) => sum + Number(o.deliveryFee), 0);
    const commission = totalAmount * (Number(d.commission) / 100);
    const netAmount = totalAmount - commission;

    return this.prisma.delivererSettlement.create({
      data: {
        delivererId,
        periodStart,
        periodEnd,
        totalOrders: orders.length,
        totalAmount,
        commission,
        netAmount,
      },
    });
  }
}
