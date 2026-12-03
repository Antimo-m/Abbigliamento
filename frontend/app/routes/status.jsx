import { useEffect, useState } from 'react'
import { env } from '../config/env.js'
import { checkCsrfCookie, getHealth } from '../features/system/systemApi.js'
import { useI18n } from '../i18n/i18nContext.js'
import { localeFromPath } from '../i18n/locales.js'
import { localeMeta } from '../i18n/seo.js'
import { useApi } from '../i18n/useApi.js'
import { errorMessage } from '../lib/api/errorMessage.js'
import en from '../i18n/messages/en.js'
import it from '../i18n/messages/it.js'

export const meta = ({ location }) => [
  { title: (localeFromPath(location.pathname) === 'en' ? en : it)['meta.title'] },
  ...localeMeta(location.pathname),
]

/**
 * Pagina PROVVISORIA: verifica il collegamento con l'API, il cookie CSRF e la
 * lingua. Il testo è generato sul server (SSR); le verifiche dell'API partono
 * nel browser, come faranno le richieste vere del cliente.
 */
export default function StatusPage() {
  const { t, locale, formatPrice, formatDate } = useI18n()
  const api = useApi()
  const [health, setHealth] = useState({ state: 'loading' })
  const [csrf, setCsrf] = useState({ state: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    getHealth(api, { signal: controller.signal })
      .then(({ data }) => setHealth({ state: 'ok', data }))
      .catch((error) => {
        if (!controller.signal.aborted) setHealth({ state: 'error', error })
      })

    checkCsrfCookie()
      .then((ok) => setCsrf({ state: ok ? 'ok' : 'error' }))
      .catch((error) => setCsrf({ state: 'error', error }))

    return () => controller.abort()
  }, [api])

  return (
    <div className="panel">
      <h1>{t('status.title')}</h1>
      <p className="muted">{t('status.intro', { url: env.apiUrl })}</p>

      <dl className="checks">
        <dt>{t('status.locale')}</dt>
        <dd data-testid="locale" data-locale={locale}>
          {t('status.localeValue', { price: formatPrice(1890), date: formatDate('2026-12-02T12:00:00Z') })}
        </dd>

        <dt>{t('status.api')}</dt>
        <dd data-testid="health" data-state={health.state}>
          {health.state === 'loading' && t('status.checking')}
          {health.state === 'ok' && t('status.connected', { message: health.data.message, locale: health.data.locale })}
          {health.state === 'error' && t('status.notConnected', { message: errorMessage(health.error, t), code: health.error.code })}
        </dd>

        <dt>{t('status.csrf')}</dt>
        <dd data-testid="csrf" data-state={csrf.state}>
          {csrf.state === 'loading' && t('status.checking')}
          {csrf.state === 'ok' && t('status.received')}
          {csrf.state === 'error' && t('status.notReceived')}
        </dd>
      </dl>
    </div>
  )
}
