# Damião Tecnology — Setup

## Pré-requisitos
- Node.js 20+
- Docker Desktop
- Git

## Instalação

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

### 3. Subir banco de dados e Redis
```bash
docker-compose up postgres redis -d
```

### 4. Rodar migrations e seed
```bash
cd packages/database
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
```

### 5. Rodar em desenvolvimento
```bash
# Da raiz do projeto:
npm run dev

# Ou individualmente:
cd apps/api && npm run dev   # API: http://localhost:3001
cd apps/web && npm run dev   # Web: http://localhost:3000
cd apps/mobile && npm run dev # Mobile: Expo DevTools
```

## Credenciais padrão (após seed)

| Usuário | Email | Senha |
|---------|-------|-------|
| Super Admin | admin@damiao.tech | admin123 |
| Demo Burguer | demo@demoburguer.com | demo123 |

## URLs

| Serviço | URL |
|---------|-----|
| Dashboard Web | http://localhost:3000 |
| API | http://localhost:3001 |
| Swagger Docs | http://localhost:3001/api/docs |
| Prisma Studio | http://localhost:5555 |
| App Demo (cardápio) | http://localhost:19006/menu/demo-burguer |

## Estrutura do Projeto

```
Damiao_Tecnology/
├── apps/
│   ├── api/          # NestJS API (porta 3001)
│   ├── web/          # Next.js Dashboard (porta 3000)
│   └── mobile/       # Expo App (porta 19006)
├── packages/
│   ├── database/     # Prisma schema + migrations
│   └── types/        # TypeScript types compartilhados
└── docker-compose.yml
```

## Criar novo tenant (lanchonete)
```bash
POST http://localhost:3001/api/v1/tenants
{
  "name": "João Burguer",
  "slug": "joao-burguer",
  "adminEmail": "admin@joaoburguer.com",
  "adminPassword": "senha123",
  "adminName": "João Silva"
}
```

O app do cliente ficará disponível em:
`http://localhost:19006/menu/joao-burguer`
