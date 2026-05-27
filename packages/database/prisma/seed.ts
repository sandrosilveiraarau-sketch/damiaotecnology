import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  const plans = await Promise.all([
    prisma.plan.upsert({
      where: { slug: 'basico' },
      update: {},
      create: { name: 'Básico', slug: 'basico', priceMonthly: 99.9, maxProducts: 50, maxOrders: 500, maxUsers: 3 },
    }),
    prisma.plan.upsert({
      where: { slug: 'pro' },
      update: {},
      create: {
        name: 'Pro', slug: 'pro', priceMonthly: 199.9, maxProducts: 200, maxOrders: 3000, maxUsers: 10,
        hasCustomDomain: true, hasDeliveryModule: true, hasFinancialModule: true,
      },
    }),
    prisma.plan.upsert({
      where: { slug: 'enterprise' },
      update: {},
      create: {
        name: 'Enterprise', slug: 'enterprise', priceMonthly: 399.9, maxUsers: 50,
        hasCustomDomain: true, hasDeliveryModule: true, hasFinancialModule: true,
      },
    }),
  ]);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@damiao.tech' },
    update: {},
    create: {
      email: 'admin@damiao.tech',
      passwordHash: await bcrypt.hash('admin123', 12),
      name: 'Super Admin',
      role: 'SUPER_ADMIN',
    },
  });

  const demoTenant = await prisma.tenant.upsert({
    where: { slug: 'demo-burguer' },
    update: {},
    create: {
      name: 'Demo Burguer',
      slug: 'demo-burguer',
      planId: plans[1].id,
      branding: {
        create: {
          primaryColor: '#FF6B35',
          secondaryColor: '#1A1A2E',
          accentColor: '#F7C59F',
          welcomeMessage: 'Bem-vindo ao Demo Burguer! 🍔',
        },
      },
      users: {
        create: {
          email: 'demo@demoburguer.com',
          passwordHash: await bcrypt.hash('demo123', 12),
          name: 'Admin Demo',
          role: 'TENANT_ADMIN',
        },
      },
      openingHours: {
        create: Array.from({ length: 7 }, (_, i) => ({
          dayOfWeek: i,
          openTime: '11:00',
          closeTime: '23:00',
          isOpen: i !== 0,
        })),
      },
    },
  });

  const category = await prisma.category.upsert({
    where: { id: 'cat-lanches' },
    update: {},
    create: { id: 'cat-lanches', tenantId: demoTenant.id, name: 'Lanches', sortOrder: 1 },
  });

  const products = [
    { name: 'X-Burguer Clássico', price: 25.9, description: 'Pão, carne, queijo, alface e tomate' },
    { name: 'X-Bacon Duplo', price: 32.9, description: 'Pão, 2 carnes, bacon, queijo' },
    { name: 'Combo Família', price: 89.9, description: '4 lanches + 4 refrigerantes + batata grande' },
    { name: 'Batata Frita', price: 14.9, description: 'Porção 300g crocante' },
    { name: 'Refrigerante Lata', price: 6.9, description: 'Coca, Pepsi, Guaraná 350ml' },
  ];

  for (const p of products) {
    const product = await prisma.product.create({
      data: { tenantId: demoTenant.id, categoryId: category.id, ...p, isFeatured: true },
    });
    await prisma.stockItem.create({
      data: { productId: product.id, currentQuantity: 50, minQuantity: 5, unit: 'un' },
    });
  }

  console.log('✅ Seed concluído!');
  console.log('📧 Admin: admin@damiao.tech / Senha: admin123');
  console.log('📧 Demo: demo@demoburguer.com / Senha: demo123');
  console.log('🌐 App demo: /menu/demo-burguer');
}

main().catch(console.error).finally(() => prisma.$disconnect());
