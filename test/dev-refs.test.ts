import test from 'node:test';
import assert from 'node:assert/strict';
import { docHeadings, formatRef, matchSection, parseRef, parseRefs, sectionText } from '../src/dev-refs.ts';

test('canonical task, check, doc and note references preserve source UTF-16 offsets', () => {
  const text = '😀 #0175, #175.03; doc:012#Этап 2 и note:881.';
  const refs = parseRefs(text);
  assert.deepEqual(refs.map(({ ref }) => ref), ['#175', '#175.3', 'doc:12#Этап 2', 'note:881']);
  assert.deepEqual(refs.map(r => text.slice(r.start, r.end)), ['#0175', '#175.03', 'doc:012#Этап 2', 'note:881']);
  assert.deepEqual(refs.map(r => r.type), ['task', 'check', 'doc', 'note']);
  assert.equal(formatRef(refs[2]), 'doc:12#Этап 2');
});

test('inline code, fenced blocks, links, URLs, adjacent characters are not development refs', () => {
  const text = [
    'repo#12 a/doc:3 #12.3.4 #ff00 #123456 #12a',
    '`#1` [#2](doc:2) [[note:3]] https://example.test/#4',
    '```js',
    '#5 doc:6',
    '```',
    '#7 (doc:8) note:9',
  ].join('\n');
  assert.deepEqual(parseRefs(text).map(r => r.ref), ['#7','doc:8','note:9']);
});

test('single references accept legacy forms, reject malformed or extra text', () => {
  for (const [value, canonical] of [[' 175 ', '#175'], ['#175.03', '#175.3'], ['note:001', 'note:1'], ['doc:7#Раздел с точкой.', 'doc:7#Раздел с точкой.']]) {
    const ref = parseRef(value);
    assert.ok(ref);
    assert.equal(formatRef(ref), canonical);
  }
  for (const value of [null, undefined, '', '#123456', '#12.3.4', 'note:1 next', 'doc:9999999', '#1\n#2']) {
    assert.equal(parseRef(value), null);
  }
  assert.deepEqual(parseRefs(null), []);
  assert.deepEqual(parseRefs(undefined), []);
});

test('markdown heading extraction, longest section matching, ambiguity and section boundaries', () => {
  const content = '# Plan\nintro\n## Этап\ntext\n### Этап 2\nbody\n~~~md\n# Not a heading\n~~~\n## NEXT\n## Этап\nend';
  const headings = docHeadings(content);
  assert.deepEqual(headings.map(h => [h.text,h.level,h.line]), [['Plan',1,0],['Этап',2,2],['Этап 2',3,4],['NEXT',2,9],['Этап',2,10]]);
  assert.deepEqual(matchSection(headings, 'этап'), { ambiguous: [headings[1],headings[4]] });
  const result = matchSection(headings, 'этап 2 потом проверить');
  assert.equal(result?.heading, headings[2]);
  assert.equal(matchSection(headings, 'missing'), null);
  assert.equal(sectionText(content, headings, headings[2]), '### Этап 2\nbody\n~~~md\n# Not a heading\n~~~');
});
