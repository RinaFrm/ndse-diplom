# NDSE — диплом

## Как запустить

1. Скопировать `.env-example` в `.env` и заполнить переменные.
2. Установить зависимости и старт:

npm ci
npm start

Нужен запущенный MongoDB (URL в `MONGO_URL`).

## Фронт 

cd client
npm ci
npm run dev

## Docker

Рядом с `docker-compose.yaml` положить `.env` 

docker compose up --build
