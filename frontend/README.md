# Платформа для интерактивных викторин — Фронтенд

Клиентская часть приложения для участия в викторинах, просмотра лидерборда и результатов в реальном времени.

## Стек

- React 18
- Vite
- React Router
- Socket.IO Client
- Tailwind CSS
- Framer Motion

## Запуск

```bash
npm install
npm run dev
```

Сборка для production:

```bash
npm run build
```

## Структура

- `src/pages/` — страницы приложения
- `src/components/` — UI-компоненты
- `src/context/` — глобальное состояние
- `src/hooks/` — пользовательские hooks
- `src/api/` — клиент API
- `src/utils/` — утилиты

## Возможности

- регистрация и вход
- создание и прохождение викторин
- live-события Socket.IO
- лидерборд и история результатов
- роли ORGANIZER и PLAYER

## API

По умолчанию фронтенд использует `http://localhost:5000/api`.
