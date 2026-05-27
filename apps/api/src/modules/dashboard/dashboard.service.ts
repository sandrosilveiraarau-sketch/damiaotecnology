import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getSummary(tenantId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      todayOrders,
      todayRevenue,
      monthRevenue,
      pendingOrders,
      lowStockItems,
      topProducts,
    ] = await Promise.all([
      this.prisma.order.count({
        where: { tenantId, createdAt: { gte: today, lt: tomorrow }, status: { not: 'CANCELLED' } },
      }),
      this.prisma.order.aggregate({
        where: { tenantId, createdAt: { gte: today, lt: tomorrow }, status: { not: 'CANCELLED' } },
        _sum: { total: true },
      }),
      this.prisma.order.aggregate({
        where: { tenantId, createdAt: { gte: firstDayOfMonth }, status: { not: 'CANCELLED' } },
        _sum: { total: true },
      }),
      this.prisma.order.count({
        where: { tenantId, status: { in: ['PENDING', 'CONFIRMED', 'PREPARING'] } },
      }),
      this.prisma.stockItem.findMany({
        where: { product: { tenantId } },
        include: { product: { select: { name: true } } },
      }).then((items) =>
        items
          .filter((i) => Number(i.currentQuantity) <= Number(i.minQuantity))
          .slice(0, 5)
      ),
      this.prisma.orderItem.groupBy({
        by: ['productId'],
        where: { order: { tenantId, createdAt: { gte: firstDayOfMonth } } },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
    ]);

    const topProductsWithNames = await Promise.all(
      topProducts.map(async (item) => {
        const product = await this.prisma.product.findUnique({
          where: { id: item.productId },
          select: { name: true },
        });
        return { ...item, productName: product?.name };
      }),
    );

    return {
      today: {
        orders: todayOrders,
        revenue: todayRevenue._sum.total ?? 0,
      },
      month: {
        revenue: monthRevenue._sum.total ?? 0,
      },
      pendingOrders,
      lowStockItems,
      topProducts: topProductsWithNames,
    };
  }

  async getRevenueChart(tenantId: string, days = 30) {
    const start = new Date();
    start.setDate(start.getDate() - days);
    start.setHours(0, 0, 0, 0);

    const orders = await this.prisma.order.findMany({
      where: { tenantId, createdAt: { gte: start }, status: { not: 'CANCELLED' } },
      select: { createdAt: true, total: true },
      orderBy: { createdAt: 'asc' },
    });

    const grouped: Record<string, number> = {};
    orders.forEach((o) => {
      const key = o.createdAt.toISOString().split('T')[0];
      grouped[key] = (grouped[key] ?? 0) + Number(o.total);
    });

    return Object.entries(grouped).map(([date, revenue]) => ({ date, revenue }));
  }
}
