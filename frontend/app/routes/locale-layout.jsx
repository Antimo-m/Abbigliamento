import { Outlet } from 'react-router'
import { LanguageSwitcher } from '../components/LanguageSwitcher.jsx'
import { useI18n } from '../i18n/i18nContext.js'

/** Intestazione comune a ogni pagina, in entrambe le lingue (provvisoria: la grafica arriverà nella fase dedicata). */
export default function LocaleLayout() {
  const { t } = useI18n()

  return (
    <div className="app">
      <header className="app__header">
        <span>{t('header.brand')}</span>
        <LanguageSwitcher />
      </header>
      <main className="app__main">
        <Outlet />
      </main>
    </div>
  )
}
