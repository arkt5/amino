// منقول حرفياً من core/utils/detectTextLocale.ts بالواجهة — دالة نقية بلا
// اعتماد على Firebase، يحتاجها الباكند لحساب حقل `language` عند إنشاء منتدى
// (كان يُحسَب بالعميل، الآن يُحسَب بالخادم من نفس نص الاسم).

export type SupportedLocale = 'ar' | 'en' | 'ru';

const ARABIC_REGEX = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const CYRILLIC_REGEX = /[Ѐ-ӿԀ-ԯⷠ-ⷿꙀ-ꚟ]/;
const LETTER_REGEX = /\p{L}/u;

export function detectTextLocale(text: string): SupportedLocale {
  if (!text) return 'en';

  for (const char of text) {
    if (LETTER_REGEX.test(char)) {
      if (ARABIC_REGEX.test(char)) {
        return 'ar';
      }
      if (CYRILLIC_REGEX.test(char)) {
        return 'ru';
      }
      return 'en';
    }
  }

  return 'en';
}
