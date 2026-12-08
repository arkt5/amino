// اختبار انحداري لثغرة حقيقية: كان الرفع يرجع لحساب Cloudinary مشترك ثابت
// بصمت عند غياب متغيرات البيئة. الآن يُرمى خطأ واضح بدلاً من ذلك (P1.4/P5.4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveCloudinaryConfig, CloudinaryNotConfiguredError } from '../../src/core/services/mediaService.ts';

test('يرمي CloudinaryNotConfiguredError عند غياب المتغيرين كليهما', () => {
  assert.throws(() => resolveCloudinaryConfig(undefined), CloudinaryNotConfiguredError);
  assert.throws(() => resolveCloudinaryConfig({}), CloudinaryNotConfiguredError);
});

test('يرمي عند غياب VITE_CLOUDINARY_UPLOAD_PRESET وحده', () => {
  assert.throws(
    () => resolveCloudinaryConfig({ VITE_CLOUDINARY_CLOUD_NAME: 'my-cloud' }),
    CloudinaryNotConfiguredError
  );
});

test('يرمي عند غياب VITE_CLOUDINARY_CLOUD_NAME وحده', () => {
  assert.throws(
    () => resolveCloudinaryConfig({ VITE_CLOUDINARY_UPLOAD_PRESET: 'my-preset' }),
    CloudinaryNotConfiguredError
  );
});

test('لا يرجع أبداً لحساب Cloudinary مشترك سابق — لا قيمة احتياطية إطلاقاً', () => {
  // الثغرة الأصلية: كان يرجع 'ysde6y4z'/'amino_uploads' بصمت. نتأكد صراحة أن
  // أي نتيجة ناجحة تطابق فقط ما مُرِّر، ولا قيمة ثابتة مضمَّنة بالكود.
  const result = resolveCloudinaryConfig({
    VITE_CLOUDINARY_CLOUD_NAME: 'new-host-cloud',
    VITE_CLOUDINARY_UPLOAD_PRESET: 'new-host-preset',
  });
  assert.equal(result.cloudName, 'new-host-cloud');
  assert.equal(result.uploadPreset, 'new-host-preset');
  assert.notEqual(result.cloudName, 'ysde6y4z');
  assert.notEqual(result.uploadPreset, 'amino_uploads');
});

test('يقبل الإعداد الصحيح الكامل بلا رمي', () => {
  assert.doesNotThrow(() =>
    resolveCloudinaryConfig({
      VITE_CLOUDINARY_CLOUD_NAME: 'x',
      VITE_CLOUDINARY_UPLOAD_PRESET: 'y',
    })
  );
});
