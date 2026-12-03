/**
 * Errore unico per tutte le chiamate all'API.
 *
 * Il backend risponde sempre con:
 *   { "error": { "code", "message", "details"?, "request_id" } }
 * Il portale decide cosa fare guardando `code` (stabile), e mostra `message`.
 */
export class ApiError extends Error {
  constructor({ status, code, message, details = {}, requestId = null, cause } = {}) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
    this.requestId = requestId
  }

  /** Errori di validazione per campo: { email: ['...'], ... } */
  get fieldErrors() {
    return this.details?.fields ?? {}
  }

  get isNetworkError() {
    return this.status === 0
  }

  static fromResponse(status, payload, requestId) {
    const error = payload?.error
    return new ApiError({
      status,
      code: error?.code ?? 'http_error',
      message: error?.message ?? 'Richiesta non riuscita.',
      details: error?.details ?? {},
      requestId: error?.request_id ?? requestId,
    })
  }

  /** Errore senza risposta dal server: il testo lo traduce l'interfaccia (chiave errors.<code>). */
  static network(code, cause) {
    return new ApiError({ status: 0, code, message: code, cause })
  }
}
