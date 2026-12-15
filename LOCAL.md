# Локальный запуск

Веб-приложение — статическая страница (HTML/CSS/JS). Самый простой способ поднять его локально — Docker.

## Docker Compose

Нужны [Docker](https://docs.docker.com/get-docker/) и Docker Compose.

```bash
docker compose up --build
```

Откройте в браузере: [http://localhost:8080](http://localhost:8080)

Каталоги `css/`, `js/`, `data/` и `index.html` смонтированы в контейнер: правки на диске видны сразу после обновления страницы (без пересборки образа).

Остановка:

```bash
docker compose down
```

## Без Docker

Подойдёт любой статический HTTP-сервер из корня репозитория (ES modules не работают через `file://`).

```bash
# Python 3
python3 -m http.server 8080

# Node.js (если установлен)
npx --yes serve -l 8080 .
```

Затем откройте [http://localhost:8080](http://localhost:8080).
