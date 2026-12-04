# Архитектура

Схема ниже относится к запросу [CR-1](https://github.com/Wladislava1/integrator-platform/issues/8). Разбор решения: [docs/02-validation.md](02-validation.md).

```mermaid
flowchart LR
  product["Продукт"]
  route["GET /api/identity<br/>src/app/api/identity/route.ts"]
  logic["resolveIdentity<br/>src/lib/identity.ts"]
  token["verifyToken<br/>src/lib/auth.ts"]
  user["findUserById<br/>src/lib/store.ts"]
  db["PostgreSQL<br/>таблица users"]

  product -->|"Authorization: Bearer"| route
  route --> logic
  logic --> token
  logic --> user
  user --> db
```

Продукт передаёт токен сессии Связь ID. Маршрут только принимает запрос. Решение, что ответить, принимает `resolveIdentity`. Проверка подписи токена уже была в `verifyToken`. Чтение человека уже было в `findUserById`.

Изменения для CR-1 нужны в двух новых файлах: `src/app/api/identity/route.ts` и `src/lib/identity.ts`. Файлы `src/lib/auth.ts` и `src/lib/store.ts` используются как есть. Адрес `GET /api/auth/me` и cookie сайта не меняются.
