# SkyFitnessPro

Дипломный проект фитнес-приложения: каталог курсов, профиль пользователя, видеотренировки и отслеживание прогресса.

## Текущий этап

Подготовлена основа приложения: React, TypeScript, Vite, CSS Modules, ESLint, Prettier, Jest и React Testing Library. React Router установлен для будущих страниц. Вёрстка экранов и интеграция API ещё не реализованы.

## Требования

- Node.js 24 LTS, версия указана в `.nvmrc`.
- npm.

## Запуск

```bash
npm ci
npm run dev
```

Локальный адрес: [http://localhost:5173](http://localhost:5173).

## Команды

| Команда                 | Назначение                                  |
| ----------------------- | ------------------------------------------- |
| `npm run dev`           | Сервер разработки                           |
| `npm run build`         | Проверка типов и production-сборка в `dist` |
| `npm run preview`       | Локальный просмотр сборки                   |
| `npm run typecheck`     | Проверка TypeScript                         |
| `npm run lint`          | Проверка ESLint                             |
| `npm run lint:fix`      | Автоматические исправления ESLint           |
| `npm run format`        | Форматирование Prettier                     |
| `npm run format:check`  | Проверка форматирования                     |
| `npm test`              | Запуск Jest                                 |
| `npm run test:watch`    | Тесты при изменении файлов                  |
| `npm run test:coverage` | Отчёт о покрытии                            |

## Структура

- `src/app` — корневой компонент; здесь будет подключена маршрутизация.
- `src/styles` — общие стили.
- `src/test` — настройки и подмены ресурсов для тестирования.
- `public` — статические ресурсы.
- `docs/api.md` — обзор предоставленного API.
- `docs/ui-plan.md` — страницы и состояния интерфейса по заданию.

Для компонентов используются отдельные папки с `.tsx`, `.module.css` и тестами. Алиас `@/` указывает на `src/`.

## Источники

- [Макет SkyFitnessPro в Figma](https://www.figma.com/design/efIqPMajoJgo2FIfbFbn1G/SkyFitnessPro?node-id=0-1).
- [Документация API](https://github.com/AlenaSol/webdev-hw-api/tree/main/pages/api/fitness).

Документация API содержит относительный префикс `/api/fitness`. Адрес развёрнутого сервера нужно уточнить перед интеграцией и затем задать в `VITE_API_BASE_URL`. Пример переменной находится в `.env.example`; настоящие `.env`-файлы не добавляются в Git.

На этапе вёрстки используются макетные данные и визуальные состояния. Авторизация, серверные запросы, добавление курсов и сохранение прогресса подключаются на этапе реализации логики.
