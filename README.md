# Платформа для интерактивных викторин

Полноценное приложение для создания и проведения викторин с real-time сессиями, лидербордами, результатами и историей участия.

## Что входит

- создание, публикация и архивирование викторин
- комнаты по коду для игроков и организаторов
- Socket.IO-события для вопросов, ответов и лидерборда
- роли ORGANIZER и PLAYER
- статистика, история, результаты и эмодзи-реакции

## Стек

- Frontend: React, Vite, React Router, Tailwind CSS, Framer Motion
- Backend: Node.js, Express, Socket.IO, Prisma, SQLite, JWT, Swagger

## Структура

- `frontend/` — клиентское приложение
- `backend/` — API и WebSocket-сервер
- `prisma/` — схема и миграции БД
- `docker-compose.yml` — локальный запуск через Docker

## Запуск

### 🐳 Через Docker

```bash
docker compose up -d --build
```

- Frontend: http://localhost:5176
- Backend: http://localhost:5000
- Swagger: http://localhost:5000/api-docs

Остановить: `docker compose down`

### 💻 Локально (два терминала)

**Терминал 1 — Backend:**
```bash
cd backend && npm install && npx prisma generate && npm start
```

**Терминал 2 — Frontend:**
```bash
cd frontend && npm install && npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Swagger: http://localhost:5000/api-docs

## Полезные адреса

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Swagger: `http://localhost:5000/api-docs`

## Docker

```bash
docker-compose up -d
```

Miro: [MIRO](https://miro.com/app/board/uXjVHWi1avc=/)
