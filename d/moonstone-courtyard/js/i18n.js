const DEFAULT_LANG = 'en';
const SUPPORTED_LANGS = ['en', 'si', 'ta'];
const localeCache = new Map();

/**
 * Resolve a dotted translation key from a locale dictionary.
 */
export function resolveKey(dict, dottedKey) {
  if (!dict || !dottedKey) return '';
  const parts = dottedKey.split('.');
  let cur = dict;
  for (const part of parts) {
    if (cur && Object.prototype.hasOwnProperty.call(cur, part)) {
      cur = cur[part];
    } else {
      return '';
    }
  }
  return typeof cur === 'string' ? cur : '';
}

/**
 * Format a localized template string with {placeholder} values.
 */
export function formatMessage(template, vars = {}) {
  if (typeof template !== 'string') return '';
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : ''
  );
}

/**
 * Pick a localized string from a `{ en, si, ta }` object with fallback to `en`.
 */
export function pickLocalized(entry, lang) {
  if (!entry) return '';
  if (typeof entry === 'string') return entry;
  return entry[lang] || entry[DEFAULT_LANG] || '';
}

/**
 * Load and cache a locale JSON bundle from `i18n/<lang>.json`.
 */
export async function loadLocale(lang) {
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
  if (localeCache.has(safeLang)) {
    return localeCache.get(safeLang);
  }
  const response = await fetch(`i18n/${safeLang}.json`, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`Failed to load locale: ${safeLang}`);
  }
  const bundle = await response.json();
  localeCache.set(safeLang, bundle);
  return bundle;
}

/**
 * Read remembered language scoped to the invitation ID.
 */
export function getSavedLanguage(invitationId) {
  try {
    const stored = localStorage.getItem(`${invitationId}:lang`);
    if (stored && SUPPORTED_LANGS.includes(stored)) {
      return stored;
    }
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }
  return DEFAULT_LANG;
}

/**
 * Persist chosen language scoped to the invitation ID.
 */
export function saveLanguage(invitationId, lang) {
  if (!SUPPORTED_LANGS.includes(lang)) return;
  try {
    localStorage.setItem(`${invitationId}:lang`, lang);
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}
