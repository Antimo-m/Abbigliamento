import { useEffect, useMemo, useState } from 'react'
import { onApiEvent } from '../../lib/api/events.js'
import { AuthContext } from './authContext.js'

/**
 * Stato di autenticazione del portale (predisposizione).
 *
 * L'utente è riconosciuto dal cookie di sessione httpOnly impostato da
 * Laravel: il JavaScript non vede né conserva token o password (niente
 * localStorage), quindi un eventuale XSS non può rubare la sessione.
 *
 * Gli endpoint di accesso, registrazione e profilo non esistono ancora:
 * quando arriveranno, `refresh()` chiederà al backend l'utente corrente
 * (GET /api/v1/me) e `login()` / `logout()` useranno il client API.
 *
 * status: 'guest' | 'authenticated'
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  // Sessione scaduta o revocata: qualunque risposta 401 riporta a "ospite".
  useEffect(() => onApiEvent('unauthenticated', () => setUser(null)), [])

  const value = useMemo(
    () => ({
      user,
      status: user ? 'authenticated' : 'guest',
      isAuthenticated: Boolean(user),
      // Da collegare agli endpoint di autenticazione nella fase di sviluppo.
      setUser,
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
