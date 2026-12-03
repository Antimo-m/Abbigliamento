import { useMemo } from 'react'
import { createApi } from '../lib/api/client.js'
import { useI18n } from './i18nContext.js'

/** Client API che chiede le risposte nella lingua della pagina (Accept-Language). */
export function useApi() {
  const { locale } = useI18n()
  return useMemo(() => createApi({ locale }), [locale])
}
