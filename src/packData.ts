/** Входы — сырые JSON-файлы сборки, ещё до наложения правок KubeJS. */
export interface PackDataInput {
  items: unknown;
  recipes: unknown;
  tags: unknown;
}

export interface PackDataIssue {
  path: string;
  code:
    | 'expected-array'
    | 'expected-object'
    | 'expected-text'
    | 'invalid-resource-id'
    | 'duplicate-id'
    | 'invalid-tag-kind'
    | 'invalid-tag-reference'
    | 'invalid-replace';
}

const RESOURCE_ID = /^[a-z0-9_.-]+:[a-z0-9_./-]+$/;
const TAG_KINDS = new Set(['item', 'block', 'fluid', 'entity_type']);

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && RESOURCE_ID.test(value);
}

/**
 * Проверяет структуру опубликованных items.json, recipes.json и tags.json.
 * Ошибки содержат только положение и категорию: содержимое полей не попадает в отчёт.
 * Ссылки тегов проверяются по синтаксису, не по каталогу предметов: реестры различаются,
 * а отсутствующее значение может подключаться датапаком или KubeJS.
 */
export function validatePackData(input: PackDataInput): PackDataIssue[] {
  const issues: PackDataIssue[] = [];
  const issue = (path: string, code: PackDataIssue['code']) => issues.push({ path, code });

  function rows(value: unknown, path: string, visit: (entry: Record<string, unknown>, at: string) => void) {
    if (!Array.isArray(value)) {
      issue(path, 'expected-array');
      return;
    }
    value.forEach((value, i) => {
      const at = `${path}[${i}]`;
      const entry = record(value);
      if (entry) visit(entry, at);
      else issue(at, 'expected-object');
    });
  }

  function identify(value: unknown, at: string, all: Set<string>, scope = '') {
    if (!isId(value)) {
      issue(at, 'invalid-resource-id');
      return;
    }
    const key = scope + value;
    if (all.has(key)) issue(at, 'duplicate-id');
    all.add(key);
  }

  function name(value: unknown, at: string) {
    if (typeof value !== 'string' || value.length === 0) issue(at, 'expected-text');
  }

  function refs(value: unknown, at: string) {
    if (!Array.isArray(value)) {
      issue(at, 'expected-array');
      return;
    }
    value.forEach((ref, i) => {
      if (!isId(typeof ref === 'string' && ref.startsWith('#') ? ref.slice(1) : ref)) {
        issue(`${at}[${i}]`, 'invalid-tag-reference');
      }
    });
  }

  const itemIds = new Set<string>();
  rows(input.items, 'items', (r, at) => {
    identify(r.i, `${at}.i`, itemIds);
    name(r.e, `${at}.e`);
  });

  const recipeIds = new Set<string>();
  rows(input.recipes, 'recipes', (r, at) => {
    identify(r.i, `${at}.i`, recipeIds);
    // Пустой тип допустим: сборщик публикует и рецепты без явного type.
    if (r.t !== '' && !isId(r.t)) issue(`${at}.t`, 'invalid-resource-id');
    name(r.s, `${at}.s`);
    if (!record(r.j)) issue(`${at}.j`, 'expected-object');
  });

  const tags = record(input.tags);
  if (!tags) {
    issue('tags', 'expected-object');
    return issues;
  }

  const tagIds = new Set<string>();
  rows(tags.tags, 'tags.tags', (r, at) => {
    const kind = r.k;
    if (typeof kind !== 'string' || !TAG_KINDS.has(kind)) {
      issue(`${at}.k`, 'invalid-tag-kind');
      if (!isId(r.i)) issue(`${at}.i`, 'invalid-resource-id');
    } else {
      identify(r.i, `${at}.i`, tagIds, kind + '|');
    }
    rows(r.s, `${at}.s`, (source, where) => {
      name(source.s, `${where}.s`);
      refs(source.v, `${where}.v`);
      if (source.x !== undefined) refs(source.x, `${where}.x`);
      if (source.r !== undefined && source.r !== 1) issue(`${where}.r`, 'invalid-replace');
    });
  });

  const fluidIds = new Set<string>();
  rows(tags.fluids, 'tags.fluids', (r, at) => {
    identify(r.i, `${at}.i`, fluidIds);
    name(r.e, `${at}.e`);
  });

  return issues;
}
