import assert from 'node:assert/strict';
import test from 'node:test';
import { validatePackData } from '../src/packData.ts';

test('принимает синтетические данные в формате сборщика, включая внешние ссылки', () => {
  const item = { i: 'tfc:metal/ingot/copper', e: 'Copper Ingot', r: 'Медный слиток', b: 1 };
  const full = {
    items: [item],
    recipes: [
      { i: 'tfc:smelt/copper', t: 'minecraft:smelting', s: 'fixture', j: { result: { id: item.i } } },
      { i: 'tfc:placeholder', t: '', s: 'fixture-datapack', j: {} },
    ],
    tags: {
      tags: [
        { i: 'c:example', k: 'item', s: [{ s: 'vanilla', v: [item.i, '#c:other'], x: ['other:late_item'], r: 1 }] },
        { i: 'c:example', k: 'block', s: [{ s: 'fixture', v: ['minecraft:air'] }] },
        { i: 'c:things', k: 'entity_type', s: [{ s: 'fixture', v: ['minecraft:pig'] }] },
        { i: 'c:water', k: 'fluid', s: [{ s: 'fixture', v: ['minecraft:water'] }] },
      ],
      fluids: [{ i: 'minecraft:water', e: 'Water' }],
    },
  };
  assert.deepEqual(validatePackData(full), []);
});

test('диагностика локализует неверный id, дубликат и ошибку схемы без пересказа данных', () => {
  const result = validatePackData({
    items: [
      { i: 'ns:item', e: 'Item' },
      { i: 'ns:item', e: 'Duplicate' },
      { i: 'ns:bad:shape', e: '' },
    ],
    recipes: [{ i: 'ns:recipe', t: 'badtype', s: 'fixture', j: [] }],
    tags: {
      tags: [
        { i: 'ns:valid', k: 'item', s: [{ s: 'fixture', v: ['#', 'other:ok'], x: 4, r: true }] },
        { i: 'ns:wrong', k: 'other', s: null },
      ],
      fluids: [{ i: 'not-an-id', e: 'Fluid' }],
    },
  });
  assert.deepEqual(result, [
    { path: 'items[1].i', code: 'duplicate-id' },
    { path: 'items[2].i', code: 'invalid-resource-id' },
    { path: 'items[2].e', code: 'expected-text' },
    { path: 'recipes[0].t', code: 'invalid-resource-id' },
    { path: 'recipes[0].j', code: 'expected-object' },
    { path: 'tags.tags[0].s[0].v[0]', code: 'invalid-tag-reference' },
    { path: 'tags.tags[0].s[0].x', code: 'expected-array' },
    { path: 'tags.tags[0].s[0].r', code: 'invalid-replace' },
    { path: 'tags.tags[1].k', code: 'invalid-tag-kind' },
    { path: 'tags.tags[1].s', code: 'expected-array' },
    { path: 'tags.fluids[0].i', code: 'invalid-resource-id' },
  ]);
});

test('не падает на неверных корневых значениях или строках каталога', () => {
  assert.deepEqual(validatePackData({ items: null, recipes: [null], tags: [] }), [
    { path: 'items', code: 'expected-array' },
    { path: 'recipes[0]', code: 'expected-object' },
    { path: 'tags', code: 'expected-object' },
  ]);
});
