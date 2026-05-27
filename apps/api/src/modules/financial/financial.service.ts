import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class FinancialService {
  constructor(private prisma: PrismaService) {}

  async getExpenses(tenantId: string, month?: number, year?: number) {
    const now = new Date();
    const m = month ?? now.getMonth() + 1;
    const y = year ?? now.getFullYear();
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 1);

    return this.prisma.expense.findMany({
      where: { tenantId, dueDate: { gte: start, lt: end } },
      orderBy: { dueDate: 'asc' },
    });
  }

  async createExpense(data: any, tenantId: string) {
    return this.prisma.expense.create({ data: { ...data, tenantId } });
  }

  async updateExpense(id: string, data: any) {
    return this.prisma.expense.update({ where: { id }, data });
  }

  async getRevenues(tenantId: string, month?: number, year?: number) {
    const now = new Date();
    const m = month ?? now.getMonth() + 1;
    const y = year ?? now.getFullYear();
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 1);

    return this.prisma.revenue.findMany({
      where: { tenantId, date: { gte: start, lt: end } },
      orderBy: { date: 'asc' },
    });
  }

  async getMonthlySummary(tenantId: string, month?: number, year?: number) {
    const now = new Date();
    const m = month ?? now.getMonth() + 1;
    const y = year ?? now.getFullYear();
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 1);

    const [expenses, revenues, orderRevenue] = await Promise.all([
      this.prisma.expense.aggregate({
        where: { tenantId, dueDate: { gte: start, lt: end } },
        _sum: { amount: true },
      }),
      this.prisma.revenue.aggregate({
        where: { tenantId, date: { gte: start, lt: end } },
        _sum: { amount: true },
      }),
      this.prisma.order.aggregate({
        where: { tenantId, createdAt: { gte: start, lt: end }, status: { not: 'CANCELLED' } },
        _sum: { total: true },
      }),
    ]);

    const totalRevenue =
      Number(revenues._sum.amount ?? 0) + Number(orderRevenue._sum.total ?? 0);
    const totalExpenses = Number(expenses._sum.amount ?? 0);

    return {
      totalRevenue,
      totalExpenses,
      netResult: totalRevenue - totalExpenses,
      month: m,
      year: y,
    };
  }

  async getPendingBills(tenantId: string) {
    const today = new Date();
    return this.prisma.expense.findMany({
      where: { tenantId, status: { in: ['PENDING', 'OVERDUE'] } },
      orderBy: { dueDate: 'asc' },
    });
  }
}
