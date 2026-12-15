# Two Thousand Words

Веб-приложение для изучения частотного минимума сербского языка с русского.

## Возможности (MVP)

- **Учить** — новые слова (кириллица + латиница, перевод по запросу)
- **Повторить** — ручное повторение выученных слов
- **Прогресс** — статистика и серия дней
- **Ещё** — светлая / тёмная / системная тема, сброс прогресса

Прогресс хранится локально в браузере (`localStorage`). Интервального расписания нет.

## Запуск локально

См. [LOCAL.md](LOCAL.md) (предпочтительно через Docker Compose).

## Словарь и частотность

Файл: [`data/words.json`](data/words.json)

Источник частот:

- [FrequencyWords 2018 — Serbian](https://github.com/hermitdave/FrequencyWords) (`sr_50k.txt`)
- корпус [OpenSubtitles2018](http://opus.nlpl.eu/OpenSubtitles2018.php)
- лицензия списков: **CC-BY-SA-4.0**

У каждой записи:

| Поле         | Смысл                                                   |
|--------------|---------------------------------------------------------|
| `rank`       | место в учебном списке (1 = самое частое из отобранных) |
| `freq`       | число вхождений словоформы в корпусе субтитров          |
| `corpusRank` | место в сыром `sr_50k.txt`                              |

Сборка словаря:

```bash
python3 scripts/build_wordlist.py
```

Подробности: [`data/WORDLIST_SOURCE.md`](data/WORDLIST_SOURCE.md)

## Деплой на GitHub Pages

CI/CD: [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)

При push в `main` (или вручную через **Actions → Deploy to GitHub Pages → Run workflow**) статика публикуется на GitHub Pages.

Один раз в настройках репозитория:

1. **Settings → Pages**
2. **Source** = **GitHub Actions**

Сайт будет доступен по адресу вида `https://<user>.github.io/<repo>/`.
