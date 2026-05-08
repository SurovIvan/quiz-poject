# Платформа для интерактивных викторин — Бэкенд

REST API и Socket.IO-сервер для проведения викторин в реальном времени.

## Стек

- Node.js
- Express
- Prisma + SQLite
- Socket.IO
- JWT
- express-validator
- Swagger

## Запуск

### Локально

```bash
npm install
npx prisma generate
npm start
```

Для разработки с hot reload:

```bash
npm run dev
```

### Через Docker

Используйте `docker compose` из корня проекта.

## Полезные команды

- `npm run dev` — запуск с hot reload (nodemon)
- `npm start` — запуск сервера (production)
- `npm run prisma:generate` — генерация Prisma client
- `npm run prisma:migrate` — миграции БД
- `npm run prisma:studio` — Prisma Studio (UI для БД)
- `npm run lint` — проверка кода

## Структура

- `src/server.js` — запуск HTTP-сервера
- `src/socket.js` — Socket.IO namespace и события
- `src/routes/` — маршруты API
- `src/controllers/` — обработчики запросов
- `src/services/` — доменная логика
- `src/middleware/` — auth, validation, rate limiting
- `src/config/` — БД и конфигурация окружения
- `src/utils/` — вспомогательные функции

## Документация

Swagger UI: `http://localhost:5000/api-docs`