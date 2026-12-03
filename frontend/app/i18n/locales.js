/**
 * Lingue del portale.
 * - italiano: lingua predefinita, senza prefisso nell'URL  → /
 * - inglese:  prefisso /en                                 → /en
 * Ogni lingua ha URL propri: i motori di ricerca indicizzano entrambe.
 */
export const LOCALES = Object.freeze({
  it: { code: 'it', name: 'Italiano', intl: 'it-IT', prefix: '' },
  en: { code: 'en', name: 'English', intl: 'en-GB', prefix: '/en' },
})

export const DEFAULT_LOCALE = 'it'
export const SUPPORTED_LOCALES = Object.keys(LOCALES)

/** Lingua dedotta dal percorso: /en o /en/... → en, altrimenti it. */
export function localeFromPath(pathname) {
  const first = pathname.split('/')[1]
  return first !== DEFAULT_LOCALE && SUPPORTED_LOCALES.includes(first) ? first : DEFAULT_LOCALE
}

/** Percorso senza il prefisso della lingua: /en/abc → /abc */
export function stripLocale(pathname) {
  const locale = localeFromPath(pathname)
  const prefix = LOCALES[locale].prefix
  const rest = prefix ? pathname.slice(prefix.length) : pathname
  return rest === '' ? '/' : rest
}

/**
 * Stesso percorso nell'altra lingua.
 * Nota: quando gli slug saranno tradotti (/body-e-tutine ↔ /en/bodysuits),
 * l'API restituirà gli URL alternativi di ogni pagina e si useranno quelli.
 */
export function localizePath(pathname, locale) {
  const base = stripLocale(pathname)
  const prefix = LOCALES[locale].prefix
  if (!prefix) return base
  return base === '/' ? prefix : `${prefix}${base}`
}
