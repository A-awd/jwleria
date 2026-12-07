export const locales = /** @type {const} */ (['ar', 'en', 'fr', 'es']);

/** @param {unknown} value @returns {value is (typeof locales)[number]} */
export function isLocale(value) {
  return locales.some(locale => locale === value);
}

/** @param {string} locale @returns {'ar' | 'en'} */
export const catalogLocale = locale => locale === 'ar' ? 'ar' : 'en';
