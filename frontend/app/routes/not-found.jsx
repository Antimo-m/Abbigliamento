import { data, Link } from 'react-router'
import { useI18n } from '../i18n/i18nContext.js'
import { localizePath } from '../i18n/locales.js'

/** Risponde 404 anche al server (non 200 con una pagina "non trovata"): importante per la SEO. */
export function loader() {
  return data(null, { status: 404 })
}

export const meta = () => [{ name: 'robots', content: 'noindex' }]

export default function NotFound() {
  const { t, locale } = useI18n()

  return (
    <div className="panel">
      <h1>{t('notFound.title')}</h1>
      <p>{t('notFound.text')}</p>
      <Link to={localizePath('/', locale)}>{t('notFound.back')}</Link>
    </div>
  )
}
