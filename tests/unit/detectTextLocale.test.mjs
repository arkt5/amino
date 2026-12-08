import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectTextLocale } from '../../backend/src/lib/detectTextLocale.ts';

test('detectTextLocale: نص فارغ أو عديم الحروف ⇒ en افتراضياً', () => {
  assert.equal(detectTextLocale(''), 'en');
  assert.equal(detectTextLocale('123 !!! ---'), 'en');
});

test('detectTextLocale: عربي صريح', () => {
  assert.equal(detectTextLocale('مرحباً بالجميع'), 'ar');
});

test('detectTextLocale: روسي (سيريلي) صريح', () => {
  assert.equal(detectTextLocale('Привет мир'), 'ru');
});

test('detectTextLocale: إنجليزي صريح', () => {
  assert.equal(detectTextLocale('Hello world'), 'en');
});

test('detectTextLocale: يحكم بأول حرف فعلي بالنص، أرقام/رموز بالمقدمة لا تُضلّل', () => {
  assert.equal(detectTextLocale('42 مرحباً'), 'ar');
});
