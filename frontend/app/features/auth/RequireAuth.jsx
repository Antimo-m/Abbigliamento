import { Navigate, useLocation } from 'react-router'
import { useI18n } from '../../i18n/i18nContext.js'
import { localizePath } from '../../i18n/locales.js'
import { useAuth } from './authContext.js'

/**
 * Protegge le pagine dell'area personale (ordini, indirizzi, preferiti).
 * È solo comodità di navigazione: la vera protezione è nel backend, che
 * verifica sessione e permessi a ogni richiesta.
 */
export function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth()
  const { locale } = useI18n()
  const location = useLocation()

  if (!isAuthenticated) {
    // Il percorso della pagina di accesso sarà definito con le pagine vere.
    return <Navigate to={localizePath('/accedi', locale)} replace state={{ from: location.pathname }} />
  }

  return children
}
