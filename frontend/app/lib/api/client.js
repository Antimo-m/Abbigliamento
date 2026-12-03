import { env } from '../../config/env.js'
import { DEFAULT_LOCALE } from '../../i18n/locales.js'
import { ApiError } from './ApiError.js'
import { emitApiEvent } from './events.js'

/**
 * Client HTTP del portale, basato su fetch (nessuna libreria esterna).
 *
 * - Invia i cookie (credentials: 'include'): l'autenticazione usa la
 *   sessione di Laravel Sanctum, non token salvati nel browser.
 * - Protezione CSRF: prima di una richiesta che modifica dati ottiene il
 *   cookie XSRF-TOKEN e lo rimanda nell'intestazione X-XSRF-TOKEN.
 * - Trasforma ogni errore in ApiError, con la stessa forma del backend.
 * - Interrompe le richieste troppo lente (timeout).
 * - Chiede la risposta nella lingua della pagina (Accept-Language): messaggi
 *   ed errori del backend arrivano già tradotti.
 *
 * Nei componenti usare `useApi()` (app/i18n/useApi.js), che imposta la lingua.
 */

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])
const DEFAULT_TIMEOUT_MS = 15_000

function readCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

let csrfRequest = null

/** Chiede al backend il cookie CSRF (una sola richiesta anche se chiamata più volte). */
export function ensureCsrfCookie({ force = false } = {}) {
  if (!force && readCookie('XSRF-TOKEN')) return Promise.resolve()

  csrfRequest ??= fetch(`${env.apiUrl}/sanctum/csrf-cookie`, {
    credentials: 'include',
    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
  })
    .then((response) => {
      if (!response.ok) throw ApiError.fromResponse(response.status, null, response.headers.get('X-Request-Id'))
    })
    .finally(() => {
      csrfRequest = null
    })

  return csrfRequest
}

async function parseBody(response) {
  if (response.status === 204) return null
  const type = response.headers.get('Content-Type') ?? ''
  if (!type.includes('application/json')) return null
  try {
    return await response.json()
  } catch {
    return null
  }
}

/**
 * @param {string} path percorso relativo a /api/v1, es. '/health'
 * @param {{ method?: string, body?: unknown, headers?: Record<string,string>, signal?: AbortSignal, timeoutMs?: number, locale?: string }} options
 */
export async function apiRequest(path, options = {}, attempt = 0) {
  const { body, headers = {}, signal, timeoutMs = DEFAULT_TIMEOUT_MS, locale = DEFAULT_LOCALE } = options
  const method = (options.method ?? 'GET').toUpperCase()
  const mutating = !SAFE_METHODS.has(method)

  if (mutating) await ensureCsrfCookie()

  const requestHeaders = {
    Accept: 'application/json',
    'Accept-Language': locale,
    'X-Requested-With': 'XMLHttpRequest',
    ...headers,
  }
  let requestBody = body
  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders['Content-Type'] = 'application/json'
    requestBody = JSON.stringify(body)
  }
  if (mutating) {
    const token = readCookie('XSRF-TOKEN')
    if (token) requestHeaders['X-XSRF-TOKEN'] = token
  }

  const timeout = AbortSignal.timeout(timeoutMs)
  let response
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers: requestHeaders,
      body: requestBody,
      credentials: 'include',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch (cause) {
    if (signal?.aborted) throw cause // annullata da chi ha chiamato: non è un errore da mostrare
    throw ApiError.network(timeout.aborted ? 'timeout' : 'network_error', cause)
  }

  const payload = await parseBody(response)

  if (response.ok) return payload

  const error = ApiError.fromResponse(response.status, payload, response.headers.get('X-Request-Id'))

  // Token CSRF scaduto: se ne chiede uno nuovo e si riprova una sola volta.
  if (error.status === 419 && attempt === 0) {
    await ensureCsrfCookie({ force: true })
    return apiRequest(path, options, attempt + 1)
  }

  if (error.status === 401) emitApiEvent('unauthenticated', error)
  if (env.isDev) console.warn(`[API] ${method} ${path} → ${error.status} ${error.code}`, error.requestId)

  throw error
}

/** Client legato a una lingua. */
export function createApi({ locale = DEFAULT_LOCALE } = {}) {
  const request = (path, options) => apiRequest(path, { ...options, locale })
  return {
    get: (path, options) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
    put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
    delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
  }
}

/** Client nella lingua predefinita, per il codice fuori dai componenti React. */
export const api = createApi()
