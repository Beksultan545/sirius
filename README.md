# DentalCare — Стоматология клиникасын басқару жүйесі

Full-stack веб-платформа: онлайн-запись, админ-панель, Redis кэш, BullMQ фондық тапсырмалар, сыртқы интеграциялар.

## Техникалық стек

- Next.js 14, TypeScript, Tailwind, shadcn/ui
- SQLite + Prisma (индекстер, триггерлер, транзакциялар)
- Redis (кэштеу)
- BullMQ (фондық тапсырмалар)
- Docker + docker-compose
- NextAuth.js

## Жылдам іске қосу (локальды)

```bash
npm install
npm run db:setup

# Терминал 1: Redis (Docker)
docker run -d -p 6379:6379 redis:7-alpine

# Терминал 2: Mock Odoo
npm run mock-odoo

# Терминал 3: Worker
npm run worker

# Терминал 4: App
npm run dev
```

## Docker (барлық сервистер)

```bash
docker-compose up --build
```

Сервистер: `app:3000`, `mock-odoo:4000`, `redis:6379`, `worker`

## Тестілік аккаунттар

| Рөл | Email | Пароль |
|-----|-------|--------|
| Админ | admin@dental.kz | admin123 |
| Пациент | patient@test.kz | patient123 |
| Врач | aigerim.seitkalieva@dental.kz | doctor123 |

## Курс модульдері

| Апта | Реализация |
|------|------------|
| 1 | `docs/TZ.md`, `docs/architecture.md`, `Dockerfile`, `docker-compose.yml` |
| 2 | Индекстер, триггерлер (`prisma/triggers.sql`), транзакциялар, Redis кэш, `/api/benchmark/cache` |
| 3 | BullMQ worker, PDF/Excel есептер, жаппай email, `/admin/reports` |
| 4 | Odoo mock API, `/api/integrations/odoo/sync`, `/api/webhooks/payment`, `/admin/integrations` |

## API эндпоинттер

- `GET /api/benchmark/cache` — кэш бенчмарк
- `POST /api/jobs/report` — PDF/Excel есеп (фон)
- `POST /api/jobs/reminders` — жаппай email (фон)
- `POST /api/integrations/odoo/sync` — Odoo синхрондау
- `POST /api/webhooks/payment` — төлем webhook


  
## Құжаттама

- [Техникалық тапсырма](docs/TZ.md)
- [Архитектура](docs/architecture.md)
