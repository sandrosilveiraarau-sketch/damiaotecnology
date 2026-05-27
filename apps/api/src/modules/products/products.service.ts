import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.product.findMany({
      where: { tenantId },
      include: {
        category: true,
        additionals: true,
        stockItem: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async findAllPublic(tenantId: string) {
    return this.prisma.product.findMany({
      where: { tenantId, isActive: true },
      include: { category: true, additionals: { where: { isActive: true } } },
      orderBy: [{ category: { sortOrder: 'asc' } }, { name: 'asc' }],
    });
  }

  async create(data: any, tenantId: string) {
    return this.prisma.product.create({
      data: { ...data, tenantId },
      include: { category: true },
    });
  }

  async update(id: string, data: any, tenantId: string) {
    const product = await this.prisma.product.findFirst({ where: { id, tenantId } });
    if (!product) throw new NotFoundException('Produto não encontrado');
    return this.prisma.product.update({ where: { id }, data, include: { category: true } });
  }

  async remove(id: string, tenantId: string) {
    const product = await this.prisma.product.findFirst({ where: { id, tenantId } });
    if (!product) throw new NotFoundException('Produto não encontrado');
    return this.prisma.product.update({ where: { id }, data: { isActive: false } });
  }

  async findCategories(tenantId: string) {
    return this.prisma.category.findMany({
      where: { tenantId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async createCategory(data: any, tenantId: string) {
    return this.prisma.category.create({ data: { ...data, tenantId } });
  }
}
