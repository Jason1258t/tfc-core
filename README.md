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
npm install "https://github.com/Jason1258t/tfc-core/releases/download/v0.1.0/tfc-core-0.1.0.tgz"
```

Перед установкой сверьте контрольную сумму архива с разделом «Выпуск» этого репозитория:

```bash
curl -fsSL -o tfc-core-0.1.0.tgz "https://github.com/Jason1258t/tfc-core/releases/download/v0.1.0/tfc-core-0.1.0.tgz"
shasum -a 256 tfc-core-0.1.0.tgz   # ожидаемое значение — в разделе «Выпуск»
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

Переход:

1. В этом репозитории (`tfc-core`) проверьте: `npm ci && npm run build && npm run check`.
2. В composizione `tfc-plans` обновите указатель подмодуля `packages/core/` на нужный коммит `tfc-core`.
3. В composizione выполните `npm ci` — npm workspaces подцепят `@tfc/core` из подмодуля.
4. Проверьте потребителей (сайт, scripts, MCP, cli) в composizione.

Пока указатель подмодуля не обновлён, старая composizione продолжает работать как раньше.

## Откат

Чтобы вернуться к прежнему выпуску, установите архив предыдущего релиза вместо текущего:

```bash
npm install "https://github.com/Jason1258t/tfc-core/releases/download/<предыдущий-тег>/tfc-core-<версия>.tgz"
```

В composizione `tfc-plans` (пока используется подмодуль) откат — вернуть указатель подмодуля
`packages/core/` на предыдущий коммит и выполнить `npm ci` в корне composizione.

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

Артефакт проверяется CI в отдельном пустом проекте без tfc-plans (`.github/workflows/artifact.yml`):
прямой Node ESM-импорт, TypeScript NodeNext без `skipLibCheck`, минимальная Vite-сборка — все по реальным подпутям.

## Лицензия

MIT — см. [LICENSE.txt](LICENSE.txt). Текст стандартный, без строки copyright: владелец подтверждает
её отдельно перед первым внешним использованием.

## CI

Запускается при `push` в `main` и `pull_request`: `npm ci` → `npm run build` → `npm run check`.

Правила агентов — [AGENTS.md](AGENTS.md).
