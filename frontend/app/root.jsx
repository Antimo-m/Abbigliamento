import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from 'react-router'
import { AuthProvider } from './features/auth/AuthProvider.jsx'
import { I18nProvider } from './i18n/I18nProvider.jsx'
import { useI18n } from './i18n/i18nContext.js'
import { localeFromPath } from './i18n/locales.js'
import { ApiError } from './lib/api/ApiError.js'
import { errorMessage } from './lib/api/errorMessage.js'
import './app.css'

export const links = () => [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]

/** Struttura HTML comune. La lingua del documento segue l'URL (/ = it, /en = en). */
export function Layout({ children }) {
  const locale = localeFromPath(useLocation().pathname)

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <Meta />
        <Links />
      </head>
      <body>
        <I18nProvider locale={locale}>{children}</I18nProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  )
}

/** Errore imprevisto in qualunque pagina: niente schermo bianco né dettagli tecnici. */
export function ErrorBoundary({ error }) {
  const { t } = useI18n()

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <main className="app__main panel" role="alert">
        <h1>{t('notFound.title')}</h1>
        <p>{t('notFound.text')}</p>
      </main>
    )
  }

  return (
    <main className="app__main panel" role="alert">
      <h1>{t('error.title')}</h1>
      <p>{error instanceof ApiError ? errorMessage(error, t) : t('error.text')}</p>
      {error instanceof ApiError && error.requestId && <p className="muted">{t('error.supportCode', { id: error.requestId })}</p>}
    </main>
  )
}
