import test from 'node:test';
import assert from 'node:assert/strict';
import { sectionIndex } from '../js/content/index.js';
import { findSections, renderNow } from '../js/now.js';

const first = q => findSections(q)[0]?.id;

test('the words people type mid-incident land on the right section', () => {
  assert.equal(first('502 errors'), 'fm-5xx');
  assert.equal(first('site down'), 'fm-5xx');
  assert.equal(first('disk full'), 'fm-disk');
  assert.equal(first('certificate expired'), 'fm-tls');
  assert.equal(first('everything is slow'), 'fm-latency');
  assert.equal(first('CrashLoopBackOff'), 'fm-oom');
});

test('no match returns nothing, so the page keeps the first moves up', () => {
  assert.deepEqual(findSections('zzzz'), []);
  assert.deepEqual(findSections(''), []);
});

test('section ids are unique, and every link on the first screen resolves', () => {
  const ids = sectionIndex.map(s => s.id);
  assert.equal(new Set(ids).size, ids.length);
  const links = [...renderNow().matchAll(/href="#([^"]+)"/g)].map(m => m[1]).filter(id => id !== 'preface');
  assert.ok(links.length === 16);
  links.forEach(id => assert.ok(ids.includes(id), id));
});
