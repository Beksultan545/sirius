# Оқу курсы — 4 апта талаптарының орындалуы

## 1-апта: Архитектура және Docker (15%)

| Талап | Файл / Команда |
|-------|----------------|
| Техникалық тапсырма | `docs/TZ.md` |
| Архитектура (Монолит vs Микросервис) | `docs/architecture.md` |
| Dockerfile | `Dockerfile` |
| docker-compose | `docker-compose.yml` |
| Контейнерде іске қосу | `docker-compose up --build` |

## 2-апта: Дерекқор + Redis кэш (15%)

| Талап | Файл / Endpoint |
|-------|-----------------|
| Индекстер | `prisma/schema.prisma` — `@@index` |
| Триггерлер | `prisma/triggers.sql`, `prisma/apply-triggers.ts` |
| Транзакциялар | `src/lib/services/appointments.ts` — `$transaction` |
| N+1 шешу | `getAppointmentsOptimized()` — `select` + nested |
| Redis кэш | `src/lib/cache.ts`, `src/lib/redis.ts` |
| Кэш демо | `GET /api/benchmark/cache` |
| Админ UI | `/admin/infrastructure` |

## 3-апта: Background Jobs (15%)

| Талап | Файл / Endpoint |
|-------|-----------------|
| BullMQ + Redis | `src/lib/queue.ts`, `src/worker/index.ts` |
| PDF есеп | `src/worker/jobs/generate-report.ts` |
| Excel есеп | `src/worker/jobs/generate-report.ts` |
| Жаппай email | `src/worker/jobs/send-emails.ts` |
| API | `POST /api/jobs/report`, `POST /api/jobs/reminders` |
| Админ UI | `/admin/reports` |
| Worker іске қосу | `npm run worker` |

## 4-апта: Сыртқы интеграция (15%)

| Талап | Файл / Endpoint |
|-------|-----------------|
| Odoo API (mock) | `src/integrations/mock-odoo-server.ts` |
| HTTP client (retry, timeout) | `src/lib/integrations/http-client.ts` |
| Odoo синхрондау | `POST /api/integrations/odoo/sync` |
| Төлем webhook | `POST /api/webhooks/payment` |
| Webhook тест | `POST /api/integrations/test-webhook` |
| Интеграция логтары | `GET /api/integrations/logs` |
| Админ UI | `/admin/integrations` |

## Демонстрация сценарийі

```bash
# 1. Docker арқылы барлығын іске қосу
docker-compose up --build

# 2. Кэш бенчмарк
curl http://localhost:3000/api/benchmark/cache

# 3. Odoo синхрондау (admin кіру керек)
# /admin/integrations → "Синхрондау"

# 4. PDF есеп (фондық)
# /admin/reports → "PDF есеп"

# 5. Webhook тест
# /admin/integrations → "Webhook тестілеу"
```
