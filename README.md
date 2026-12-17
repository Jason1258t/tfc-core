# tfc-core — Общие форматы и функции TFC Studio

Этот репозиторий хранит код и историю пакета. В [tfc-plans](https://github.com/Jason1258t/tfc-plans)
он подключён как подмодуль `packages/core/` с фиксированным коммитом.

## Разработка и проверка

Пакеты устанавливаются и проверяются вместе с потребителями через корень композиции:

```bash
git clone --recurse-submodules https://github.com/Jason1258t/tfc-plans.git
cd tfc-plans
npm ci
git -C packages/core switch -c fix/my-change
# Изменения кода — в packages/core/
npm run check -- --base main --gate ci
```

Изменения коммитятся и отправляются в этот репозиторий; после слияния в его `main` обновляется
указатель подмодуля в tfc-plans. Установка npm-зависимостей выполняется только в корне композиции.
CI этого репозитория подставляет проверяемую версию пакета в свежую композицию и проверяет код и потребителей.
Самостоятельная установка пакетов из npm не используется: исходники фиксируются Git-подмодулями,
а зависимости внутри композиции связывает npm workspaces.

## Работа со схемами

Модули `nbt`, `schematicFile`, `copycatPairs` и `schematicBlockFixes` сохраняют прежние входы `@tfc/core/<модуль>`,
но переэкспортируют значения и типы из npm-пакета `@jason1258t/mc-structure-tools@0.1.0`. Реализация NBT и
преобразований схем находится в библиотеке; состояние редактора, undo/redo и UI остаются у потребителя.

Правила агентов — [AGENTS.md](AGENTS.md) и
[общие инструкции](https://github.com/Jason1258t/tfc-plans/blob/main/AGENTS.md).
