import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class TenantsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.tenant.findMany({
      include: { branding: true, _count: { select: { orders: true, products: true } } },
    });
  }

  async findBySlug(slug: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug },
      include: { branding: true, openingHours: true },
    });
    if (!tenant) throw new NotFoundException('Estabelecimento não encontrado');
    return tenant;
  }

  async create(data: {
    name: string;
    slug: string;
    adminEmail: string;
    adminPassword: string;
    adminName: string;
    planId?: string;
  }) {
    const slugExists = await this.prisma.tenant.findUnique({ where: { slug: data.slug } });
    if (slugExists) throw new ConflictException('Slug já em uso');

    const passwordHash = await bcrypt.hash(data.adminPassword, 12);

    return this.prisma.tenant.create({
      data: {
        name: data.name,
        slug: data.slug,
        planId: data.planId,
        branding: { create: {} },
        users: {
          create: {
            email: data.adminEmail,
            passwordHash,
            name: data.adminName,
            role: 'TENANT_ADMIN',
          },
        },
        openingHours: {
          create: Array.from({ length: 7 }, (_, i) => ({
            dayOfWeek: i,
            openTime: '08:00',
            closeTime: '22:00',
            isOpen: i !== 0,
          })),
        },
      },
      include: { branding: true, users: { select: { id: true, email: true, role: true } } },
    });
  }

  async updateBranding(tenantId: string, data: any) {
    return this.prisma.tenantBranding.upsert({
      where: { tenantId },
      create: { ...data, tenantId },
      update: data,
    });
  }
}
