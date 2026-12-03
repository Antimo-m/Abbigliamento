import { createContext, useContext } from 'react'

export const I18nContext = createContext(null)

/** Lingua corrente, traduzioni (t) e formattazione di prezzi e date. */
export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n va usato dentro <I18nProvider>')
  return context
}
