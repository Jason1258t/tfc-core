# tfc-core — Общие форматы и функции TFC Studio

Этот репозиторий хранит код и историю пакета `@tfc/core` — форматы и чистые функции,
которые запускают и сайт (Vite), и Node (скрипты, MCP, программа `tfc`).

Пакет полностью самостоятелен: у него свои `package.json`, `package-lock.json`, `tsconfig.json` и CI.
После слияния в этот репозиторий (`origin/main`) указатель подмодуля в [tfc-plans](https://github.com/Jason1258t/tfc-plans)
обновляется отдельно. До этого момента composizione tfc-plans продолжает работать без изменений.

Проверка сырых JSON сборки: `@tfc/core/packData` проверяет форму `items.json`, `recipes.json` и `tags.json`,
возвращая путь поля и код ошибки. Функция не требует сети, не раскрывает значения в диагностике и не
проверяет полноту внешних реестров или ссылок KubeJS.

## Установка

Пакет `@tfc/core` не публикуется в публичный npm. Установка — из архива GitHub-релиза:

```bash
npm install "https://github.com/Jason1258t/tfc-core/releases/download/v0.1.2/tfc-core-0.1.2.tgz"
```

Перед установкой сверьте контрольную сумму архива с разделом «Выпуск» этого репозитория:

```bash
curl -fsSL -o tfc-core-0.1.2.tgz "https://github.com/Jason1258t/tfc-core/releases/download/v0.1.2/tfc-core-0.1.2.tgz"
shasum -a 256 tfc-core-0.1.2.tgz   # ожидаемое значение — в GitHub-релизе v0.1.2
```

Архив релиза собран CI из точного коммита `main`; коммит указан в релизе.
Формула манифеста не обещает корневой импорт `@tfc/core` — только подпути `@tfc/core/<модуль>`.

Или из этого клона для разработки:

```bash
git clone https://github.com/Jason1258t/tfc-core.git
cd tfc-core
npm ci
```

## Разработка и проверка

```bash
npm ci          # установить зависимости (создаёт package-lock.json)
npm run build   # скомпилировать src/ → dist/ (готовый JS + .d.ts типы для браузера и Node)
npm run check   # тип-проверка (tsc --noEmit) + тесты (node --test)
npm test        # только тесты
```

Импорт из приложения:

```js
import { readNbt } from '@tfc/core/nbt';
import { fnv1a } from '@tfc/core/hash';
import { recipeView } from '@tfc/core/recipeView';
```

Публичные Minecraft-библиотеки (`@jason1258t/mc-structure-tools`, `@jason1258t/ftb-quests-toolkit`)
подключаются как явные зависимости `@tfc/core`; они не являются скрытыми зависимостями ядра.

## Переход с composizione tfc-plans

До этого релиза `@tfc/core` находился как подмодуль `packages/core/` в композиции `tfc-plans`,
и зависимости ставились через корень composizione (`npm ci` в `tfc-plans`).

Композиция `tfc-plans` использует архив GitHub-релиза, а не подмодуль Core. Потребитель
переходит на новый выпуск отдельным изменением: обновляет точный URL в своём манифесте и lockfile,
выполняет чистый `npm ci` и проверяет свои сценарии. Выпуск Core не переключает потребителей автоматически.

## Откат

Верните прежний URL архива и соответствующий lockfile вместе, затем выполните `npm ci`.
Например, для возврата к `v0.1.0` в отдельном проекте:

```bash
npm install "https://github.com/Jason1258t/tfc-core/releases/download/v0.1.0/tfc-core-0.1.0.tgz"
```

Не заменяйте артефакт уже опубликованной версии. Сравните его SHA256 со значением в GitHub-релизе.

## Работа со схемами

Модули `nbt`, `schematicFile`, `copycatPairs` и `schematicBlockFixes` переэкспортируют значения и типы
из npm-пакета `@jason1258t/mc-structure-tools@0.1.0`. Реализация NBT и преобразований схем находится
в библиотеке; состояние редактора, undo/redo и UI остаются у потребителя.

## Работа с квестами FTB Quests

Модули `ftbQuests`, `ftbQuestsEdit` и `snbt` переэкспортируют значения и типы
из npm-пакета `@jason1258t/ftb-quests-toolkit@0.1.0`. Реализация разбора SNBT, сборки книги
и правки глав находится в библиотеке; ввод/вывод файлов и TFC-оркестрация остаются у потребителя.

## Выпуск и проверка артефакта

Выпуск — GitHub release `v<версия>` с архивом `tfc-core-<версия>.tgz` (`npm pack`), собранным из точного
коммита `main` (коммит указан в релизе). Подлинность архива проверяется по SHA256 — ожидаемое значение
приводится в тексте релиза и в разделе «Установка».

Для `0.1.2` ожидаемые имена: тег `v0.1.2`, архив `tfc-core-0.1.2.tgz`.
Архив сохраняет `@tfc/core/packData` и добавляет `@tfc/core/dev-refs` — канонический разбор ссылок и заголовков markdown трекера (договор doc:42).
Сайт, MCP и сервер используют этот подпуть вместо `@tfc/pack-server/dev-refs`; существующие функции и типы сохранены.

Артефакт проверяется CI в отдельном пустом проекте без tfc-plans (`.github/workflows/artifact.yml`):
прямой Node ESM-импорт, TypeScript NodeNext без `skipLibCheck`, минимальная Vite-сборка — все по реальным подпутям.

## Лицензия

MIT — см. [LICENSE.txt](LICENSE.txt). Текст стандартный, без строки copyright: владелец подтверждает
её отдельно перед первым внешним использованием.

## CI

Запускается при `push` в `main` и `pull_request`: `npm ci` → `npm run build` → `npm run check`.

Правила агентов — [AGENTS.md](AGENTS.md).
