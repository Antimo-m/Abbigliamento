/**
 * Configurazione letta dalle variabili d'ambiente di Vite (file .env*).
 * Si legge solo qui: il resto dell'applicazione importa `env`.
 * Vale sia nel browser sia nel rendering sul server: le variabili VITE_*
 * vengono scritte nel codice al momento della build, quindi sono PUBBLICHE.
 */

function required(name) {
  const value = import.meta.env[name]
  if (!value) {
    throw new Error(`Variabile d'ambiente mancante: ${name} (vedi .env.example)`)
  }
  return value.replace(/\/+$/, '')
}

const apiUrl = required('VITE_API_URL')

export const env = Object.freeze({
  apiUrl,
  apiBaseUrl: `${apiUrl}/api/v1`,
  siteUrl: required('VITE_SITE_URL'),
  isDev: import.meta.env.DEV,
})
