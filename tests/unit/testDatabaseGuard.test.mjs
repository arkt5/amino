// اختبار انحداري (regression) لثغرة منطقية حقيقية وُجدت فعلياً: الحارس السابق
// كان يفحص كامل رابط الاتصال، فيقبل خطأً رابطاً إنتاجياً فيه كلمة "test" بالمستخدم
// أو كلمة المرور فقط. هذا يختبر اسم القاعدة المستخرج تحديداً (P1.5/P2.3 إصلاح).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractDatabaseName, isTestDatabaseName } from '../../backend/src/lib/testDatabaseGuard.ts';

test('يرفض رابطاً إنتاجياً حتى لو احتوى المستخدم/كلمة المرور على "test"', () => {
  const prodUrlWithTestyCreds = 'postgres://app_test_reader:test_pass_123@db.example.com:5432/amino_prod';
  assert.equal(extractDatabaseName(prodUrlWithTestyCreds), 'amino_prod');
  assert.equal(isTestDatabaseName(prodUrlWithTestyCreds), false);
});

test('يقبل قاعدة اختبار صالحة', () => {
  assert.equal(isTestDatabaseName('postgres://amino:amino@localhost:5432/amino_test'), true);
});

test('اسم القاعدة بحروف كبيرة لا يزال يُقبل (case-insensitive)', () => {
  assert.equal(isTestDatabaseName('postgres://u:p@host:5432/AMINO_TEST'), true);
});

test('يرفض قاعدة إنتاجية عادية بلا "test" بأي مكان', () => {
  assert.equal(isTestDatabaseName('postgres://amino:amino@db.example.com:5432/amino'), false);
});

test('استعلام (query params) بالرابط لا يُفسَد استخراج اسم القاعدة', () => {
  assert.equal(extractDatabaseName('postgres://u:p@host:5432/amino_test?sslmode=require'), 'amino_test');
});

test('رابط غير صالح يُرجع null بدل رمي استثناء', () => {
  assert.equal(extractDatabaseName('not-a-valid-url'), null);
  assert.equal(isTestDatabaseName('not-a-valid-url'), false);
});
