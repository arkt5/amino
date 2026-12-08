// اختبار وحدة حقيقي لمنطق نقي بلا قاعدة بيانات ولا متصفح (P2.7).
// يستورد backend/src/lib/xpLevel.ts مباشرة عبر type-stripping (Node 22+).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLevelProgress, MAX_LEVEL, LEVEL_THRESHOLDS } from '../../backend/src/lib/xpLevel.ts';

test('getLevelProgress: صفر نقاط ⇒ مستوى 1', () => {
  const p = getLevelProgress(0);
  assert.equal(p.level, 1);
  assert.equal(p.isMaxLevel, false);
  assert.equal(p.progressPercent, 0);
});

test('getLevelProgress: xp سالب يُعامل كصفر (لا يكسر الحساب)', () => {
  const p = getLevelProgress(-50);
  assert.equal(p.level, 1);
  assert.equal(p.currentXp, 0);
});

test('getLevelProgress: عتبة مستوى بالضبط ⇒ بداية المستوى التالي بنسبة 0%', () => {
  const p = getLevelProgress(LEVEL_THRESHOLDS[1]); // 50
  assert.equal(p.level, 2);
  assert.equal(p.progressPercent, 0);
});

test('getLevelProgress: نقطة واحدة قبل العتبة التالية تبقى بالمستوى الحالي', () => {
  const p = getLevelProgress(LEVEL_THRESHOLDS[1] - 1); // 49
  assert.equal(p.level, 1);
});

test('getLevelProgress: يبلغ الحد الأقصى عند آخر عتبة ولا يتجاوزه', () => {
  const lastThreshold = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const p = getLevelProgress(lastThreshold + 999999);
  assert.equal(p.level, MAX_LEVEL);
  assert.equal(p.isMaxLevel, true);
  assert.equal(p.progressPercent, 100);
});

test('getLevelProgress: progressPercent دوماً بين 0 و100 لأي قيمة وسطى', () => {
  const p = getLevelProgress(LEVEL_THRESHOLDS[5] + 100);
  assert.ok(p.progressPercent >= 0 && p.progressPercent <= 100);
});
