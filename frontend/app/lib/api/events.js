/**
 * Avvisi globali sulle risposte dell'API, per reagire in un punto solo
 * (es. sessione scaduta → l'AuthProvider riporta l'utente a "ospite").
 */
const listeners = new Map()

export function onApiEvent(name, callback) {
  if (!listeners.has(name)) listeners.set(name, new Set())
  listeners.get(name).add(callback)
  return () => listeners.get(name).delete(callback)
}

export function emitApiEvent(name, payload) {
  listeners.get(name)?.forEach((callback) => callback(payload))
}
