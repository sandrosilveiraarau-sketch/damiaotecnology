# Damião Tecnology — Sistema de Gestão para Hamburguerias

> SaaS multi-tenant completo para hamburguerias e lanchonetes: painel do dono, cardápio online do cliente e app mobile.

---

## Índice

1. [O que é este projeto?](#1-o-que-é-este-projeto)
2. [Visão geral da arquitetura](#2-visão-geral-da-arquitetura)
3. [Mapa de pastas](#3-mapa-de-pastas)
4. [Cada parte explicada](#4-cada-parte-explicada)
   - [apps/api — Backend (NestJS)](#41-appsapi--backend-nestjs)
   - [apps/web — Frontend Web (Next.js)](#42-appsweb--frontend-web-nextjs)
   - [apps/mobile — App Mobile (Expo)](#43-appsmobile--app-mobile-expo)
   - [packages/database — Banco de Dados (Prisma)](#44-packagesdatabase--banco-de-dados-prisma)
   - [packages/types — Tipos Compartilhados (TypeScript)](#45-packagestypes--tipos-compartilhados-typescript)
5. [Como tudo se conecta](#5-como-tudo-se-conecta)
6. [Fluxo de uma requisição completa](#6-fluxo-de-uma-requisição-completa)
7. [Banco de dados — tabelas e relações](#7-banco-de-dados--tabelas-e-relações)
8. [Autenticação — como funciona](#8-autenticação--como-funciona)
9. [Multi-tenancy — como funciona](#9-multi-tenancy--como-funciona)
10. [Tempo real (WebSocket)](#10-tempo-real-websocket)
11. [Variáveis de ambiente](#11-variáveis-de-ambiente)
12. [Como rodar o projeto](#12-como-rodar-o-projeto)
13. [Credenciais de acesso (demo)](#13-credenciais-de-acesso-demo)
14. [Todos os endpoints da API](#14-todos-os-endpoints-da-api)

---

## 1. O que é este projeto?

Damião Tecnology é uma **plataforma SaaS** (Software como Serviço) que entrega um sistema completo de gestão para estabelecimentos de alimentação. Cada restaurante que se cadastra é um **tenant** (inquilino), isolado dos demais, com sua própria marca, cardápio e dados.

**O sistema tem três interfaces:**

| Interface | Quem usa | Tecnologia | URL |
|-----------|----------|------------|-----|
| Painel web do dono | Dono/gerente | Next.js | `localhost:3000` |
| Cardápio web do cliente | Cliente via link | Next.js | `localhost:3000/menu/[slug]` |
| App mobile | Cliente via celular | Expo (React Native) | QR Code / Expo Go |

---

## 2. Visão geral da arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTE                              │
│  iPhone/Android (Expo Go)    Browser (Chrome/Safari)        │
└──────────┬──────────────────────────────┬───────────────────┘
           │                              │
           ▼                              ▼
┌──────────────────┐          ┌──────────────────────┐
│  apps/mobile     │          │      apps/web         │
│  Expo 52         │          │      Next.js 15        │
│  React Native    │          │                        │
│  porta 8081      │          │  /login                │
│                  │          │  /dashboard            │
│  Telas:          │          │  /orders (kanban)      │
│  • Cardápio      │          │  /products             │
│  • Carrinho      │          │  /stock                │
│  • Pedidos       │          │  /financial            │
│                  │          │  /deliverers           │
└────────┬─────────┘          │  /settings             │
         │                    │  /menu/[slug]          │
         │  HTTP/REST         └──────────┬─────────────┘
         │  axios                        │  HTTP/REST
         │                               │  axios + interceptor JWT
         └──────────────┬────────────────┘
                        │
                        ▼
           ┌────────────────────────┐
           │       apps/api         │
           │       NestJS 10        │
           │       porta 3001       │
           │                        │
           │  /api/v1/auth          │
           │  /api/v1/tenants       │
           │  /api/v1/products      │
           │  /api/v1/orders        │
           │  /api/v1/dashboard     │
           │  /api/v1/stock         │
           │  /api/v1/financial     │
           │  /api/v1/deliverers    │
           │  /api/v1/users         │
           │                        │
           │  WebSocket Gateway     │◄── tempo real (pedidos)
           └────────┬───────────────┘
                    │
         ┌──────────┴──────────┐
         │                     │
         ▼                     ▼
┌──────────────┐     ┌──────────────┐
│  PostgreSQL  │     │    Redis     │
│  porta 5432  │     │  porta 6379  │
│              │     │              │
│  Dados       │     │  Cache /     │
│  persistidos │     │  Sessões     │
└──────────────┘     └──────────────┘
```

---

## 3. Mapa de pastas

```
Damiao_Tecnology/                    ← raiz do monorepo
│
├── apps/
│   ├── api/                         ← backend (NestJS)
│   │   └── src/
│   │       ├── main.ts              ← ponto de entrada da API
│   │       ├── app.module.ts        ← registra todos os módulos
│   │       ├── modules/
│   │       │   ├── auth/            ← login, JWT, refresh token
│   │       │   ├── tenants/         ← cadastro e branding de restaurantes
│   │       │   ├── users/           ← funcionários e admins
│   │       │   ├── products/        ← cardápio, categorias, adicionais
│   │       │   ├── orders/          ← pedidos, status, fluxo kanban
│   │       │   ├── stock/           ← estoque, movimentações
│   │       │   ├── financial/       ← receitas, despesas, contas
│   │       │   ├── deliverers/      ← entregadores, comissões
│   │       │   └── dashboard/       ← KPIs e gráficos
│   │       ├── gateways/
│   │       │   └── orders.gateway.ts ← WebSocket tempo real
│   │       ├── common/              ← decorators, guards reutilizáveis
│   │       └── prisma/              ← serviço do banco de dados
│   │
│   ├── web/                         ← frontend web (Next.js)
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (auth)/login/    ← tela de login do dono
│   │       │   ├── (dashboard)/     ← painel protegido (requer login)
│   │       │   │   ├── layout.tsx   ← sidebar + topbar
│   │       │   │   ├── dashboard/   ← página inicial com KPIs
│   │       │   │   ├── orders/      ← kanban de pedidos em tempo real
│   │       │   │   ├── products/    ← gerenciar cardápio
│   │       │   │   ├── stock/       ← controle de estoque
│   │       │   │   ├── financial/   ← financeiro
│   │       │   │   ├── deliverers/  ← entregadores
│   │       │   │   └── settings/    ← configurações (cores, logo, redes)
│   │       │   └── menu/[slug]/     ← cardápio público do cliente
│   │       ├── components/
│   │       │   └── layout/sidebar.tsx ← menu lateral de navegação
│   │       ├── lib/
│   │       │   ├── api.ts           ← cliente axios com interceptor JWT
│   │       │   └── utils.ts         ← formatCurrency, formatDate, cn()
│   │       └── store/
│   │           └── auth.store.ts    ← estado de autenticação (Zustand)
│   │
│   └── mobile/                      ← app mobile (Expo/React Native)
│       ├── app/
│       │   ├── _layout.tsx          ← layout raiz (React Query provider)
│       │   ├── (tabs)/
│       │   │   ├── _layout.tsx      ← barra de abas inferior
│       │   │   ├── index.tsx        ← redireciona para o cardápio
│       │   │   └── orders.tsx       ← tela de pedidos
│       │   ├── menu/[tenantSlug].tsx ← cardápio do cliente
│       │   └── cart/index.tsx       ← carrinho de compras
│       ├── src/
│       │   ├── store/cart.store.ts  ← estado do carrinho (Zustand)
│       │   └── lib/api.ts           ← cliente axios (aponta pra API)
│       └── metro.config.js          ← config do bundler (suporte monorepo)
│
├── packages/
│   ├── database/                    ← banco de dados
│   │   └── prisma/
│   │       ├── schema.prisma        ← mapa de todas as tabelas
│   │       ├── seed.ts              ← dados iniciais (demo, admin)
│   │       └── migrations/          ← histórico de mudanças no banco
│   │
│   └── types/
│       └── index.ts                 ← interfaces TypeScript compartilhadas
│
├── package.json                     ← raiz: define workspaces e turbo
├── turbo.json                       ← orquestra build/dev dos 3 apps
└── docker-compose.yml               ← sobe PostgreSQL + Redis
```

---

## 4. Cada parte explicada

### 4.1 `apps/api` — Backend (NestJS)

**O que faz:** É o "cérebro" do sistema. Todos os dados passam por aqui. Tanto o web quanto o mobile se comunicam exclusivamente com esta API.

**Tecnologia:** NestJS — framework Node.js que organiza o código em **módulos**. Cada módulo cuida de uma área do sistema.

**Como está organizado (módulos):**

| Módulo | Pasta | O que faz |
|--------|-------|-----------|
| Auth | `modules/auth/` | Login, geração de token JWT, refresh, logout |
| Tenants | `modules/tenants/` | Cadastra restaurantes, salva logo/cores/mensagem |
| Users | `modules/users/` | Cria e gerencia funcionários |
| Products | `modules/products/` | CRUD do cardápio, categorias, adicionais |
| Orders | `modules/orders/` | Cria pedidos, avança status, histórico |
| Stock | `modules/stock/` | Estoque atual, entradas/saídas |
| Financial | `modules/financial/` | Receitas, despesas, contas a pagar |
| Deliverers | `modules/deliverers/` | Entregadores, comissões |
| Dashboard | `modules/dashboard/` | Agrega dados para os KPIs do painel |

**Ponto de entrada:** `src/main.ts`
```
API sobe em:          http://localhost:3001
Prefixo de rotas:     /api/v1
Documentação Swagger: http://localhost:3001/api/docs
```

**Como acessa o banco:** Via `PrismaService` (injetado nos módulos). O Prisma é o ORM que traduz código TypeScript para SQL.

---

### 4.2 `apps/web` — Frontend Web (Next.js)

**O que faz:** Duas coisas distintas em um só app:
1. **Painel do dono** (`/dashboard`, `/orders`, etc.) — requer login
2. **Cardápio público do cliente** (`/menu/[slug]`) — sem login

**Tecnologia:** Next.js 15 com App Router. Cada pasta dentro de `app/` vira uma rota.

**Estrutura de rotas:**

```
/login                   → tela de login
/dashboard               → painel principal com KPIs
/orders                  → kanban de pedidos (tempo real)
/products                → gerenciar cardápio
/stock                   → controle de estoque
/financial               → receitas e despesas
/deliverers              → entregadores
/settings                → cores, logo, WhatsApp, Instagram
/menu/demo-burguer       → cardápio público (qualquer pessoa acessa)
```

**Como chama a API:**
- Arquivo `src/lib/api.ts` cria um cliente axios com a URL da API
- Interceptor automático adiciona `Authorization: Bearer <token>` em todas as requisições autenticadas
- Se o token expirar (erro 401), automaticamente tenta renovar com o refresh token

**Estado de autenticação:**
- `src/store/auth.store.ts` guarda usuário + tokens no `localStorage` do browser
- Zustand é a biblioteca de gerenciamento de estado (simples, sem Redux)

---

### 4.3 `apps/mobile` — App Mobile (Expo)

**O que faz:** App para o cliente final fazer pedidos. Abre o cardápio, adiciona ao carrinho, faz checkout.

**Tecnologia:** Expo + React Native. Expo facilita rodar o app no celular via QR code sem precisar compilar para iOS/Android.

**Como está organizado (rotas por arquivo):**

```
app/_layout.tsx           → configura o React Query (cache de dados)
app/(tabs)/index.tsx      → aba "Cardápio" (redireciona pro menu)
app/(tabs)/orders.tsx     → aba "Pedidos"
app/menu/[tenantSlug].tsx → tela do cardápio (recebe slug via URL)
app/cart/index.tsx        → tela do carrinho
```

**Como chama a API:**
- `src/lib/api.ts` aponta para `EXPO_PUBLIC_API_URL` (definido no `.env`)
- Em desenvolvimento local: `http://192.168.15.9:3001/api/v1` (IP da rede Wi-Fi)
- React Query cuida do cache e refetch automático

**Estado do carrinho:**
- `src/store/cart.store.ts` guarda itens no carrinho em memória (Zustand)
- Métodos: `addItem`, `removeItem`, `updateQuantity`, `clearCart`, `total()`

---

### 4.4 `packages/database` — Banco de Dados (Prisma)

**O que faz:** Define a estrutura do banco de dados e fornece o cliente para a API acessar os dados.

**Tecnologia:** Prisma ORM + PostgreSQL.

**Como funciona:**
1. `prisma/schema.prisma` → você define as tabelas em código TypeScript-like
2. `npx prisma migrate dev` → Prisma gera o SQL e cria as tabelas no PostgreSQL
3. `@prisma/client` → biblioteca que a API usa para fazer queries (sem escrever SQL)

**Como a API usa:**
```typescript
// Exemplo: buscar produtos de um tenant
const produtos = await prisma.product.findMany({
  where: { tenantId: 'abc123', isActive: true },
  include: { category: true }
});
```

**Seed (dados iniciais):**
`prisma/seed.ts` cria automaticamente:
- Planos (Básico, Pro, Enterprise)
- Super Admin (`admin@damiao.tech`)
- Tenant demo (`demo-burguer`) com admin, produtos e categorias

---

### 4.5 `packages/types` — Tipos Compartilhados (TypeScript)

**O que faz:** Define as "formas" dos dados (interfaces TypeScript) que são usadas nos três apps — API, web e mobile — garantindo que todos falem a mesma língua.

**Exemplos de tipos definidos aqui:**
```typescript
interface Tenant { id, name, slug, branding... }
interface Product { id, name, price, imageUrl, category... }
interface Order { id, code, status, items, total... }
interface User { id, email, name, role... }

// Enums
OrderStatus: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED'
UserRole: 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'MANAGER' | 'STAFF' | 'DELIVERER'
```

---

## 5. Como tudo se conecta

```
┌─────────────────────────────────────────────────────────────┐
│                  FLUXO DE DADOS                              │
└─────────────────────────────────────────────────────────────┘

packages/types          ← define as interfaces (compartilhado entre tudo)
        │
        ├── apps/api usa os tipos nos DTOs e respostas
        ├── apps/web usa os tipos nas chamadas de API
        └── apps/mobile usa os tipos nas chamadas de API

packages/database       ← schema Prisma (fonte da verdade do banco)
        │
        └── apps/api usa o PrismaClient para ler/escrever dados

apps/api (porta 3001)   ← única fonte de dados para todos
        │
        ├── apps/web chama via axios (com JWT no header)
        └── apps/mobile chama via axios (sem JWT no header para rotas públicas)

apps/web (porta 3000)
        ├── Painel do dono → chama /api/v1/* (com autenticação)
        └── Cardápio público → chama /api/v1/tenants/slug/:slug e /api/v1/products/public/:id

apps/mobile (porta 8081 em dev)
        └── Chama /api/v1/tenants/slug/:slug e /api/v1/products/public/:id
```

---

## 6. Fluxo de uma requisição completa

### Exemplo: Cliente abre o cardápio no celular

```
1. Cliente abre o Expo Go e escaneia o QR code
   └── App carrega em app/(tabs)/index.tsx

2. index.tsx redireciona para /menu/demo-burguer

3. app/menu/[tenantSlug].tsx executa:
   └── useQuery(['tenant', 'demo-burguer'])
       └── GET http://192.168.15.9:3001/api/v1/tenants/slug/demo-burguer
           └── API: TenantService.findBySlug('demo-burguer')
               └── Prisma: SELECT * FROM tenants WHERE slug = 'demo-burguer'
               └── Retorna: { id, name, branding: { primaryColor, logoUrl... } }

4. Com o tenant.id em mãos:
   └── useQuery(['products-public', tenant.id])
       └── GET http://192.168.15.9:3001/api/v1/products/public/{tenant.id}
           └── API: ProductsService.findPublic(tenantId)
               └── Prisma: SELECT * FROM products WHERE tenant_id = ? AND is_active = true
               └── Retorna: [{ id, name, price, imageUrl, category }]

5. App renderiza a lista de produtos com a cor primária do tenant
```

### Exemplo: Dono faz login no painel web

```
1. Dono acessa http://localhost:3000/login
   └── Preenche email e senha, clica "Entrar"

2. apps/web chama:
   └── POST http://localhost:3001/api/v1/auth/login
       body: { email: 'demo@demoburguer.com', password: 'demo123' }
       └── API: AuthService.login()
           └── Prisma: SELECT * FROM users WHERE email = ?
           └── bcrypt.compare(senha, hash) → ✓
           └── Gera JWT (expira em 15min)
           └── Gera Refresh Token (expira em 30 dias, salvo no banco)
           └── Retorna: { user, accessToken, refreshToken }

3. Web salva no localStorage via Zustand:
   └── auth.store.ts: setAuth(user, accessToken, refreshToken)

4. Redireciona para /dashboard
   └── Dashboard chama: GET /api/v1/dashboard/summary
       Header: Authorization: Bearer <accessToken>
       └── API valida JWT → extrai tenantId do usuário
       └── Agrega: pedidos de hoje, faturamento, estoque baixo, top produtos
       └── Retorna dados para o componente renderizar
```

---

## 7. Banco de dados — tabelas e relações

```
┌──────────────────────────────────────────────────────────┐
│                    MAPA DO BANCO                          │
└──────────────────────────────────────────────────────────┘

Plan ──────────────────────────────────────────────────────┐
                                                           │
Tenant ◄─────────────────────────────────────────────── planId
  │
  ├── TenantBranding (1:1)     logo, cores, mensagem de boas-vindas
  ├── User[] (1:N)             funcionários e admins do restaurante
  ├── Category[] (1:N)         categorias do cardápio (ex: Lanches, Bebidas)
  │     └── Product[] (1:N)   itens do cardápio
  │           ├── Additional[] (1:N)   adicionais (ex: bacon extra)
  │           └── StockItem (1:1)      controle de estoque deste produto
  ├── Order[] (1:N)            pedidos dos clientes
  │     ├── OrderItem[] (1:N)  itens de cada pedido
  │     │     └── OrderItemAdditional[] (N:M)   adicionais escolhidos
  │     ├── OrderStatusLog[] (1:N)  histórico de mudanças de status
  │     └── Deliverer (N:1)    entregador vinculado (opcional)
  ├── Deliverer[] (1:N)        entregadores cadastrados
  │     └── DelivererSettlement[] (1:N)   liquidações de comissão
  ├── Transaction[] (1:N)      todas as movimentações financeiras
  ├── Expense[] (1:N)          despesas fixas/variáveis
  ├── Revenue[] (1:N)          receitas adicionais
  ├── StockMovement[] (1:N)    histórico de entradas/saídas de estoque
  ├── Table[] (1:N)            mesas do restaurante (para dine-in)
  ├── Printer[] (1:N)          impressoras de comanda
  └── OpeningHours[] (1:N)     horários de funcionamento por dia da semana
```

**Tabelas principais resumidas:**

| Tabela | Campos chave |
|--------|-------------|
| `tenants` | id, name, slug, custom_domain, is_active, plan_id |
| `tenant_branding` | primary_color, logo_url, welcome_message, whatsapp |
| `users` | email, password_hash, name, role, tenant_id |
| `categories` | name, sort_order, is_active, tenant_id |
| `products` | name, price, image_url, is_featured, is_active, category_id |
| `orders` | code, status, type, customer_name, subtotal, total, tenant_id |
| `order_items` | quantity, unit_price, product_id, order_id |
| `stock_items` | current_quantity, min_quantity, unit, product_id |
| `deliverers` | name, phone, vehicle_type, commission_percent, pix_key |
| `expenses` | description, amount, due_date, status |

---

## 8. Autenticação — como funciona

```
┌────────────────────────────────────────────────────────────┐
│                   FLUXO DE AUTH                            │
└────────────────────────────────────────────────────────────┘

LOGIN:
  Browser → POST /auth/login (email + senha)
         ← API retorna: accessToken (15 min) + refreshToken (30 dias)
  
  Browser salva tokens no localStorage (via Zustand)

REQUISIÇÕES AUTENTICADAS:
  Browser → GET /dashboard/summary
            Header: "Authorization: Bearer <accessToken>"
         ← API valida JWT → extrai userId e tenantId → executa query

TOKEN EXPIRADO (após 15 minutos):
  Browser → GET /orders
         ← API retorna 401 Unauthorized
  
  Interceptor do axios detecta 401:
  Browser → POST /auth/refresh { refreshToken }
         ← API valida refreshToken no banco → gera novo accessToken
  
  Browser tenta a requisição original novamente com novo token

LOGOUT:
  Browser → POST /auth/logout
  API invalida refresh tokens do usuário no banco
  localStorage é limpo, redireciona para /login
```

**Onde cada coisa fica:**

| Coisa | Onde fica |
|-------|-----------|
| Lógica de login | `apps/api/src/modules/auth/auth.service.ts` |
| Validação do JWT | `apps/api/src/modules/auth/strategies/jwt.strategy.ts` |
| Guard de proteção | `apps/api/src/common/guards/jwt-auth.guard.ts` |
| Refresh tokens | Tabela `refresh_tokens` no PostgreSQL |
| Tokens no browser | `localStorage` via `apps/web/src/store/auth.store.ts` |
| Interceptor axios | `apps/web/src/lib/api.ts` |

---

## 9. Multi-tenancy — como funciona

Cada restaurante é um **tenant** com seus próprios dados, completamente isolados.

```
Restaurante A (slug: burguer-do-ze)   Restaurante B (slug: lanche-feliz)
      │                                       │
      └── produtos próprios                   └── produtos próprios
      └── pedidos próprios                    └── pedidos próprios
      └── usuários próprios                   └── usuários próprios
      └── cores/logo próprios                 └── cores/logo próprios
```

**Isolamento garantido por:**
1. Toda tabela tem `tenant_id` como chave estrangeira
2. O JWT do usuário carrega o `tenantId`
3. Todo serviço filtra automaticamente por `tenantId`:
   ```typescript
   // apps/api/src/modules/orders/orders.service.ts
   return prisma.order.findMany({
     where: { tenantId: user.tenantId }  // ← sempre filtrado
   });
   ```
4. O cardápio público usa o `slug` para identificar o tenant:
   ```
   /menu/burguer-do-ze  → mostra só produtos do Burger do Zé
   /menu/lanche-feliz   → mostra só produtos do Lanche Feliz
   ```

---

## 10. Tempo real (WebSocket)

O kanban de pedidos do painel web atualiza **automaticamente** sem precisar recarregar a página.

```
┌─────────────────────────────────────────────────────────┐
│               FLUXO WEBSOCKET                            │
└─────────────────────────────────────────────────────────┘

Painel web abre →  Socket.IO conecta em ws://localhost:3001
                   Entra na sala: tenant-{tenantId}

Novo pedido chega → API recebe POST /orders/public
                    OrdersGateway emite 'new-order' para a sala
                    Painel web recebe evento → adiciona card no kanban

Dono avança status → API recebe PATCH /orders/:id/status
                     OrdersGateway emite 'order-status-updated'
                     Painel web recebe → move card para próxima coluna
```

**Arquivo responsável:** `apps/api/src/gateways/orders.gateway.ts`

---

## 11. Variáveis de ambiente

### `apps/api/.env`
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/damiao_db"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="damiao-tecnology-jwt-secret-2026"
PORT=3001
ALLOWED_ORIGINS="http://localhost:3000,http://localhost:19006"
```

### `apps/web/.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

### `apps/mobile/.env`
```env
EXPO_PUBLIC_API_URL=http://192.168.15.9:3001/api/v1
# Troque pelo IP da sua máquina na rede Wi-Fi local
```

### `packages/database/.env`
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/damiao_db"
```

---

## 12. Como rodar o projeto

### Pré-requisitos
- Node.js 20+
- Docker Desktop rodando
- npm 11+

### Passo a passo

```bash
# 1. Clonar e instalar dependências
git clone <repo>
cd Damiao_Tecnology
npm install

# 2. Subir banco de dados e Redis
docker-compose up postgres redis -d

# 3. Criar as tabelas e popular com dados demo
cd packages/database
npx prisma migrate dev
npx ts-node prisma/seed.ts
cd ../..

# 4. Rodar todos os apps ao mesmo tempo
npm run dev
# └── Turbo sobe API (3001), Web (3000) e Mobile (8081) em paralelo

# OU rodar individualmente:
cd apps/api    && npm run dev   # API na porta 3001
cd apps/web    && npm run dev   # Web na porta 3000
cd apps/mobile && npx expo start --lan  # Mobile com QR code
```

### Comandos úteis

```bash
# Ver banco de dados visualmente
npm run db:studio           # abre Prisma Studio em localhost:5555

# Gerar cliente Prisma após mudar o schema
npm run db:generate

# Criar nova migration
cd packages/database && npx prisma migrate dev --name nome-da-mudanca
```

---

## 13. Credenciais de acesso (demo)

| Perfil | Email | Senha | Acesso |
|--------|-------|-------|--------|
| Super Admin | `admin@damiao.tech` | `admin123` | Todos os tenants |
| Dono demo | `demo@demoburguer.com` | `demo123` | Tenant "Demo Burguer" |

**URLs de acesso:**

| O quê | URL |
|-------|-----|
| Painel do dono (login) | `http://localhost:3000/login` |
| Dashboard | `http://localhost:3000/dashboard` |
| Cardápio do cliente (web) | `http://localhost:3000/menu/demo-burguer` |
| API REST | `http://localhost:3001/api/v1` |
| Documentação Swagger | `http://localhost:3001/api/docs` |
| Banco via Prisma Studio | `http://localhost:5555` |

---

## 14. Todos os endpoints da API

Base URL: `http://localhost:3001/api/v1`

`🔓 Público` = sem autenticação | `🔐 Privado` = requer JWT

### Auth
| Método | Rota | Acesso | O que faz |
|--------|------|--------|-----------|
| POST | `/auth/login` | 🔓 | Login com email/senha |
| POST | `/auth/refresh` | 🔓 | Renova o access token |
| POST | `/auth/logout` | 🔐 | Invalida refresh tokens |
| GET | `/auth/me` | 🔐 | Dados do usuário logado |

### Tenants (Restaurantes)
| Método | Rota | Acesso | O que faz |
|--------|------|--------|-----------|
| GET | `/tenants/slug/:slug` | 🔓 | Busca tenant pelo slug (para o cardápio) |
| GET | `/tenants` | 🔐 | Lista tenants |
| POST | `/tenants` | 🔐 | Cadastra novo restaurante |
| PATCH | `/tenants/branding` | 🔐 | Atualiza cores/logo/mensagem |

### Produtos
| Método | Rota | Acesso | O que faz |
|--------|------|--------|-----------|
| GET | `/products/public/:tenantId` | 🔓 | Lista produtos ativos (cardápio do cliente) |
| GET | `/products` | 🔐 | Lista todos os produtos do tenant |
| POST | `/products` | 🔐 | Cria produto |
| PATCH | `/products/:id` | 🔐 | Atualiza produto |
| DELETE | `/products/:id` | 🔐 | Remove produto |

### Pedidos
| Método | Rota | Acesso | O que faz |
|--------|------|--------|-----------|
| POST | `/orders/public` | 🔓 | Cliente faz pedido (sem login) |
| GET | `/orders` | 🔐 | Lista pedidos do tenant |
| GET | `/orders/:id` | 🔐 | Detalhe do pedido |
| POST | `/orders` | 🔐 | Cria pedido autenticado |
| PATCH | `/orders/:id/status` | 🔐 | Avança status do pedido |
| GET | `/orders/dashboard/today` | 🔐 | Resumo do dia |

### Dashboard
| Método | Rota | Acesso | O que faz |
|--------|------|--------|-----------|
| GET | `/dashboard/summary` | 🔐 | KPIs: pedidos, faturamento, estoque baixo, top produtos |
| GET | `/dashboard/revenue-chart` | 🔐 | Faturamento dos últimos N dias |

### Estoque
| Método | Rota | Acesso | O que faz |
|--------|------|--------|-----------|
| GET | `/stock` | 🔐 | Lista itens de estoque |
| GET | `/stock/low` | 🔐 | Itens abaixo do mínimo |
| GET | `/stock/movements` | 🔐 | Histórico de movimentações |
| POST | `/stock/movements` | 🔐 | Registra entrada/saída |

### Financeiro
| Método | Rota | Acesso | O que faz |
|--------|------|--------|-----------|
| GET | `/financial/summary` | 🔐 | Resumo financeiro |
| GET | `/financial/expenses` | 🔐 | Lista despesas |
| POST | `/financial/expenses` | 🔐 | Cadastra despesa |
| PATCH | `/financial/expenses/:id` | 🔐 | Atualiza despesa |
| GET | `/financial/revenues` | 🔐 | Lista receitas extras |
| GET | `/financial/pending-bills` | 🔐 | Contas a pagar |

### Entregadores
| Método | Rota | Acesso | O que faz |
|--------|------|--------|-----------|
| GET | `/deliverers` | 🔐 | Lista entregadores |
| POST | `/deliverers` | 🔐 | Cadastra entregador |
| PATCH | `/deliverers/:id` | 🔐 | Atualiza entregador |
| GET | `/deliverers/:id/settlements` | 🔐 | Histórico de comissões |
| POST | `/deliverers/:id/settlements` | 🔐 | Registra liquidação |

### Usuários
| Método | Rota | Acesso | O que faz |
|--------|------|--------|-----------|
| GET | `/users` | 🔐 | Lista usuários do tenant |
| POST | `/users` | 🔐 | Cria funcionário |
| PATCH | `/users/:id` | 🔐 | Atualiza usuário |

---

*Documentação gerada automaticamente pelo Claude Code — Damião Tecnology © 2026*
