import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateId } from '../../backend/src/lib/ids.ts';

test('generateId: يرجع طولاً ثابتاً 20', () => {
  assert.equal(generateId().length, 20);
});

test('generateId: كل المحارف ضمن الأبجدية المسموحة (A-Za-z0-9)', () => {
  const id = generateId();
  assert.match(id, /^[A-Za-z0-9]{20}$/);
});

test('generateId: لا تتكرر معرّفات بـ1000 توليد متتالٍ (كشف انحياز فادح فقط)', () => {
  const seen = new Set();
  for (let i = 0; i < 1000; i++) seen.add(generateId());
  assert.equal(seen.size, 1000);
});
