import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersGateway } from '../../gateways/orders.gateway';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderStatus } from '@damiao/database';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private ordersGateway: OrdersGateway,
  ) {}

  async findAll(tenantId: string, status?: string) {
    return this.prisma.order.findMany({
      where: {
        tenantId,
        ...(status ? { status: status as OrderStatus } : {}),
      },
      include: {
        items: { include: { product: true, additionals: { include: { additional: true } } } },
        table: true,
        deliverer: true,
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, tenantId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id, tenantId },
      include: {
        items: { include: { product: true, additionals: { include: { additional: true } } } },
        table: true,
        deliverer: true,
        statusLogs: { include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'asc' } },
      },
    });
    if (!order) throw new NotFoundException('Pedido não encontrado');
    return order;
  }

  async create(dto: CreateOrderDto, tenantId: string, userId: string | null) {
    const lastOrder = await this.prisma.order.findFirst({
      where: { tenantId },
      orderBy: { code: 'desc' },
      select: { code: true },
    });
    const code = (lastOrder?.code ?? 0) + 1;

    let subtotal = 0;
    const itemsData = await Promise.all(
      dto.items.map(async (item) => {
        const product = await this.prisma.product.findUnique({ where: { id: item.productId } });
        if (!product) throw new NotFoundException(`Produto ${item.productId} não encontrado`);

        let additionalsTotal = 0;
        const additionalsData = await Promise.all(
          (item.additionals ?? []).map(async (add) => {
            const additional = await this.prisma.additional.findUnique({ where: { id: add.additionalId } });
            if (!additional) throw new NotFoundException(`Adicional ${add.additionalId} não encontrado`);
            additionalsTotal += Number(additional.price) * add.quantity;
            return {
              additionalId: add.additionalId,
              quantity: add.quantity,
              unitPrice: additional.price,
            };
          }),
        );

        const itemTotal = (Number(product.price) + additionalsTotal) * item.quantity;
        subtotal += itemTotal;

        return {
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: product.price,
          total: itemTotal,
          notes: item.notes,
          additionals: { create: additionalsData },
        };
      }),
    );

    const deliveryFee = dto.type === 'DELIVERY' ? 5 : 0;
    const total = subtotal + deliveryFee;

    const order = await this.prisma.order.create({
      data: {
        tenantId,
        code,
        type: dto.type,
        tableId: dto.tableId,
        delivererId: dto.delivererId,
        createdById: userId,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        deliveryAddress: dto.deliveryAddress,
        paymentMethod: dto.paymentMethod,
        notes: dto.notes,
        subtotal,
        deliveryFee,
        total,
        items: { create: itemsData },
        statusLogs: { create: { ...(userId ? { userId } : {}), status: 'PENDING' } },
      },
      include: {
        items: { include: { product: true } },
        table: true,
        deliverer: true,
      },
    });

    this.ordersGateway.emitNewOrder(tenantId, order);
    return order;
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto, tenantId: string, userId: string) {
    const order = await this.prisma.order.findFirst({ where: { id, tenantId } });
    if (!order) throw new NotFoundException('Pedido não encontrado');

    const updated = await this.prisma.order.update({
      where: { id },
      data: {
        status: dto.status,
        statusLogs: { create: { userId, status: dto.status } },
      },
      include: { items: { include: { product: true } }, table: true, deliverer: true },
    });

    this.ordersGateway.emitOrderStatusUpdate(tenantId, updated);
    return updated;
  }

  async todaySummary(tenantId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [orders, totalRevenue] = await Promise.all([
      this.prisma.order.groupBy({
        by: ['status'],
        where: { tenantId, createdAt: { gte: today, lt: tomorrow } },
        _count: true,
      }),
      this.prisma.order.aggregate({
        where: {
          tenantId,
          createdAt: { gte: today, lt: tomorrow },
          status: { not: 'CANCELLED' },
        },
        _sum: { total: true },
      }),
    ]);

    return { orders, totalRevenue: totalRevenue._sum.total ?? 0 };
  }
}
