import { ensureCsrfCookie } from '../../lib/api/client.js'

/** @param {ReturnType<import('../../lib/api/client.js').createApi>} api */
export const getHealth = (api, options) => api.get('/health', options)

/** Verifica che il browser riceva il cookie CSRF dal backend (necessario per accesso e checkout). */
export async function checkCsrfCookie() {
  await ensureCsrfCookie({ force: true })
  return document.cookie.split('; ').some((c) => c.startsWith('XSRF-TOKEN='))
}
