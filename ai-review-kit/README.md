# Платформа отбора ИИ-фонов

Шаблон, из которого платформа ставится в новый проект. Образец — MG Uzbekistan (`Synthesis-MG/ai-review-*`, `ai-progress`, `ai-pick`).
Обзор со скриншотами: https://treatment.mubinov.uz/ai-review-kit/

## Поставить в проект
1. `git clone --depth 1` репозитория `MubinovD/treatment` (больше 1 ГБ).
2. Скопировать `example.config.json`, заполнить: prefix, название, люди, группы, шоты.
3. `python3 ai-review-kit/kit.py new agrobank-deposits --config cfg.json`
4. По желанию: `kit.py stills <проект> <папка>` — кадры со съёмки; превизы JPG 1600 px положить в `<проект>/ai-review-pv/<key>_k.jpg` и чистый 3D-фон `<key>_bg.jpg`.
5. Закоммитить только папку проекта, `git fetch && git rebase origin/main`, push, дождаться выкладки (2–6 минут).
6. Первая итерация: `kit.py add <проект> <папка> --title "..." --dry`, проверить шоты, потом без `--dry`. Команда может грузить сама на странице `ai-review-add/`.

## ai.config.json
| Поле | Что это |
|---|---|
| `prefix` | Начало имён в базе, своё у каждого проекта (`agrodep-ai`). После первой загрузки не менять. `mg-ai` занят. |
| `name`, `full` | Короткое имя в шапке и полное в сводке |
| `agency`, `teamLabel` | Подпись агентства; подпись колонки фидбека команды |
| `people` | `[["Имя", ["варианты", "написания"]]]`: сводит Pavel, Паша, Павел в одно имя |
| `quick` | Имена-кнопки при входе |
| `groups` | `[["код", "Название раздела"]]` для обзора |
| `shots` | `c` код (латиница), `l` полное имя, `short` короткое, `s` группа, `bg` меняем ли фон (входит в прогресс), `pv` ключ превиза, `keys` как шот называется в именах файлов, `st`/`vst` начальные статусы кадра и видео |
| `pv` | Превизы: `key`, `name`, `loc`, `date`, `bg: false`, если чистого 3D-фона нет |
| `picks` | Страницы выбора: `{"dom": {"title", "left", "variants": [{"n","src"}], "right": {"t","src"}}}`, адрес `ai-pick/?p=dom`, картинки в `ai-pick/img/` |

После правки: `kit.py config <проект>`. Обновить код страниц: `kit.py update <проект>`.

## База
Supabase, таблица `shots(id, project_id, data jsonb)`, бакет `media`. Ключ в `kit.py` публичный (publishable). Secret-ключ не нужен.
- `<prefix>-iters`: `it:<N>:<id>` кадр, `itm:<N>` подпись итерации
- `<prefix>-review-r<N>`: `rv-verdict`, `rv-note`, `rv-reply`, `rv-sent`
- `<prefix>-progress`: `pg:<код>` статусы; `<prefix>-pick`: голоса
Удаление — флаг `del`, строки не стираются.
