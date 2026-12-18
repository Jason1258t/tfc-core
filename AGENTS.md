# packages/core — `@tfc/core`

## Repository context

Этот репозиторий хранит код и историю пакета `@tfc/core` — общего ядра TFC Studio:
форматы и чистые функции, которые запускают и сайт (Vite), и Node (`scripts/`, MCP, `cli/`).
Первая стадия разделения репозитория (dev task #138, план doc 23).

Пакет полностью самостоятелен: у него свои `package.json`, `package-lock.json`, `tsconfig.json` и CI.
Установка и проверка выполняются **в этом репозитории напрямую** — не нужно клонировать tfc-plans
и не нужно запускать проверки из корня composizione.

После слияния в `origin/main` репозитория tfc-core, указатель подмодуля в tfc-plans
обновляется отдельно (другой репозиторий). Редактировать сайт из дочернего checkout нельзя.

Мinecraft-библиотеки (`@jason1258t/mc-structure-tools`, `@jason1258t/ftb-quests-toolkit`) — отдельные npm-пакеты,
явные зависимости `@tfc/core`, а не его скрытые зависимости. Для TFC-внутренних npm-зависимостей фиксируются
версии (GitHub SHA или проверенный архив), не плавающая ветка.

## Разработка и проверка

```bash
npm ci          # установить зависимости (создаёт/обновляет package-lock.json)
npm run build   # скомпилировать src/ → dist/ (готовый JS + .d.ts типы для браузера и Node)
npm run check   # тип-проверка (tsc --noEmit) + тесты (node --test)
npm test        # только тесты
```

Импорт извне: `@tfc/core/<модуль>` (`exports` мапит `./*` → `./dist/*.js`, типы — `./dist/*.d.ts`).
Работает и из `.mjs`: Node 24strip types, пакет разрешается через `exports`.

Внутри пакета относительные импорты **с расширением `.js`** (ESM): `./fileAccess.js`.
Без расширения собранный `dist/` не запускается напрямую в Node (`ERR_MODULE_NOT_FOUND`).

Корневой импорт `@tfc/core` не поддерживается: `exports` не описывает корень — только подпути
`@tfc/core/<модуль>`. Публичного npm-пакета `@tfc/core@0.1.0` нет; установка — из архива GitHub-релиза,
подлинность проверяется по SHA256 (см. README «Установка»). Лицензия — MIT без строки copyright
(`LICENSE.txt`), владелец подтверждает её отдельно.

## Синтаксис

**Erasable TS only** (`erasableSyntaxOnly`: нет enums, нет parameter properties), нет `@/` alias, нет React,
нет DOM-only или Node-only API (`node:*`, `window`, `document`). Web API, présentes в обеих средах
(`CompressionStream`, `Blob`, `TextEncoder`) — можно.

Только внешняя зависимость для времени выполнения — `firestore-files` (для `files.config.ts`).
Новые зависимости добавляются в `package.json` здесь. `typescript` — в `devDependencies`.

## Что принадлежит сюда

Формат или правило, по которому должны сходиться два из {site, scripts, MCP, cli, server}.
Site-only код — в `src/`, Node-only код — в `scripts/`.

`cli` bundles these files into the `tfc` binary: `scripts/tfc-dist.mjs` (`buildVersion`) lists the ones that change
the app version — update that list when cli starts using a new module.

Pack-server helpers (`server/pack-server/lib/{paths,datapacks,schematic-nbt}.mjs`) are not here yet: the server is
installed by copying only `server/pack-server` to the VPS (`deploy/install.sh`), see plan stage 4.
