/** Testo da mostrare per un ApiError: dal backend (già tradotto) o dalle traduzioni locali se la rete non risponde. */
export function errorMessage(error, t) {
  if (error?.isNetworkError) return t(`errors.${error.code}`)
  return error?.message ?? t('error.text')
}
