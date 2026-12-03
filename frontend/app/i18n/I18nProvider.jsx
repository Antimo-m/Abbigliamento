import { useMemo } from 'react'
import { I18nContext } from './i18nContext.js'
import { DEFAULT_LOCALE, LOCALES } from './locales.js'
import en from './messages/en.js'
import it from './messages/it.js'

/**
 * Traduzioni dell'interfaccia, senza librerie esterne.
 *
 * Funziona allo stesso modo sul server (SSR) e nel browser perché non usa
 * stato globale: la lingua arriva dall'URL e passa ai componenti dal contesto.
 * Numeri, prezzi e date usano le API Intl del browser/di Node.
 *
 * Solo i testi dell'INTERFACCIA stanno qui: i testi del catalogo (nomi,
 * descrizioni) arrivano dall'API già nella lingua richiesta.
 */
const MESSAGES = { it, en }

function interpolate(text, params) {
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
}

export function I18nProvider({ locale, children }) {
  const value = useMemo(() => {
    const messages = MESSAGES[locale] ?? MESSAGES[DEFAULT_LOCALE]
    const intl = LOCALES[locale].intl

    return {
      locale,
      t: (key, params = {}) => interpolate(messages[key] ?? MESSAGES[DEFAULT_LOCALE][key] ?? key, params),
      formatPrice: (cents, currency = 'EUR') =>
        new Intl.NumberFormat(intl, { style: 'currency', currency }).format(cents / 100),
      formatDate: (date, options = { dateStyle: 'long' }) =>
        new Intl.DateTimeFormat(intl, { timeZone: 'Europe/Rome', ...options }).format(new Date(date)),
    }
  }, [locale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
