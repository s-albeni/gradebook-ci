# gradebook-ci

Учебное REST API «журнал оценок» на Node.js + Express с CI/CD-конвейером в GitHub Actions (СРО 14).

## Эндпоинты

| Метод | Путь | Назначение |
|---|---|---|
| GET | `/healthz` | состояние сервиса и версия сборки |
| POST | `/api/grades` | добавить оценку `{student, subject, score}` |
| GET | `/api/students/:name/average` | средний балл студента |
| GET | `/api/stats` | сколько оценок сдано / не сдано (порог 50) |

## Конвейер

`ESLint` и `Jest (Node 20, 22)` → `Docker image -> GHCR` → `Deploy to staging` (запуск контейнера и smoke-тест).

## Локально

```bash
npm install
npm run lint
npm test
npm start
```
