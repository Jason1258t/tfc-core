# tfc-core — Общие форматы и функции TFC Studio

Этот репозиторий хранит код и историю пакета `@tfc/core` — форматы и чистые функции,
которые запускают и сайт (Vite), и Node (скрипты, MCP, программа `tfc`).

Пакет полностью самостоятелен: у него свои `package.json`, `package-lock.json`, `tsconfig.json` и CI.
После слияния в этот репозиторий (`origin/main`) указатель подмодуля в [tfc-plans](https://github.com/Jason1258t/tfc-plans)
обновляется отдельно. До этого момента composizione tfc-plans продолжает работать без изменений.

## Установка

Пакет устанавливается как обычная npm-зависимость:

```bash
npm install @tfc/core
```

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

Если после перехода появятся проблемы:

1. В composizione `tfc-plans` верните указатель подмодуля `packages/core/` на предыдущий коммит.
2. Выполните `npm ci` в composizione.
3. В репозитории `tfc-core` изменения можно оставить в ветке или откатить коммитом `git revert`.

## Работа со схемами

Модули `nbt`, `schematicFile`, `copycatPairs` и `schematicBlockFixes` переэкспортируют значения и типы
из npm-пакета `@jason1258t/mc-structure-tools@0.1.0`. Реализация NBT и преобразований схем находится
в библиотеке; состояние редактора, undo/redo и UI остаются у потребителя.

## Работа с квестами FTB Quests

Модули `ftbQuests`, `ftbQuestsEdit` и `snbt` переэкспортируют значения и типы
из npm-пакета `@jason1258t/ftb-quests-toolkit@0.1.0`. Реализация разбора SNBT, сборки книги
и правки глав находится в библиотеке; ввод/вывод файлов и TFC-оркестрация остаются у потребителя.

## CI

Запускается при `push` в `main` и `pull_request`: `npm ci` → `npm run build` → `npm run check`.

Правила агентов — [AGENTS.md](AGENTS.md).
