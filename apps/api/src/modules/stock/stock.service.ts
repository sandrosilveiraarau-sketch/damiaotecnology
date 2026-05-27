import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StockMovementType } from '@damiao/database';

@Injectable()
export class StockService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.stockItem.findMany({
      where: { product: { tenantId } },
      include: { product: { select: { id: true, name: true, imageUrl: true } } },
    });
  }

  async getLowStock(tenantId: string) {
    const items = await this.prisma.stockItem.findMany({
      where: { product: { tenantId } },
      include: { product: { select: { id: true, name: true } } },
    });
    return items.filter((i) => Number(i.currentQuantity) <= Number(i.minQuantity));
  }

  async addMovement(
    productId: string,
    tenantId: string,
    type: StockMovementType,
    quantity: number,
    reason?: string,
  ) {
    const product = await this.prisma.product.findFirst({ where: { id: productId, tenantId } });
    if (!product) throw new NotFoundException('Produto não encontrado');

    const delta = type === 'OUT' || type === 'SALE' ? -Math.abs(quantity) : Math.abs(quantity);

    await this.prisma.$transaction([
      this.prisma.stockMovement.create({
        data: { tenantId, productId, type, quantity, reason },
      }),
      this.prisma.stockItem.upsert({
        where: { productId },
        create: { productId, currentQuantity: delta > 0 ? delta : 0 },
        update: { currentQuantity: { increment: delta } },
      }),
    ]);

    return this.prisma.stockItem.findUnique({ where: { productId } });
  }

  async getMovements(tenantId: string, productId?: string) {
    return this.prisma.stockMovement.findMany({
      where: { tenantId, ...(productId ? { productId } : {}) },
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}
