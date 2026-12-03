import { Link, useLocation } from 'react-router'
import { useI18n } from '../i18n/i18nContext.js'
import { LOCALES, localizePath } from '../i18n/locales.js'

/** Passa dalla stessa pagina in italiano a quella in inglese e viceversa. */
export function LanguageSwitcher() {
  const { locale, t } = useI18n()
  const { pathname, search } = useLocation()

  return (
    <nav aria-label={t('language.label')} className="language-switcher">
      {Object.values(LOCALES).map((l) =>
        l.code === locale ? (
          <span key={l.code} aria-current="true" lang={l.code}>
            {l.name}
          </span>
        ) : (
          <Link key={l.code} to={`${localizePath(pathname, l.code)}${search}`} hrefLang={l.code} lang={l.code}>
            {l.name}
          </Link>
        ),
      )}
    </nav>
  )
}
