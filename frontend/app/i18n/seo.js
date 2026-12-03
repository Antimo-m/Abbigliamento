import { env } from '../config/env.js'
import { LOCALES, localeFromPath, localizePath } from './locales.js'

/**
 * Tag per i motori di ricerca da includere nel `meta` di ogni pagina
 * indicizzabile (in React Router il meta della pagina sostituisce quello
 * del layout, quindi lo si aggiunge pagina per pagina):
 * - <link rel="alternate" hreflang> per ogni lingua + x-default (italiano);
 * - og:locale per le anteprime sui social.
 */
export function localeMeta(pathname) {
  const current = localeFromPath(pathname)
  return [
    ...Object.keys(LOCALES).map((code) => ({
      tagName: 'link',
      rel: 'alternate',
      hrefLang: code,
      href: `${env.siteUrl}${localizePath(pathname, code)}`,
    })),
    { tagName: 'link', rel: 'alternate', hrefLang: 'x-default', href: `${env.siteUrl}${localizePath(pathname, 'it')}` },
    { property: 'og:locale', content: LOCALES[current].intl.replace('-', '_') },
  ]
}
