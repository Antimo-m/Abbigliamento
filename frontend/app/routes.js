import { index, layout, prefix, route } from '@react-router/dev/routes'

/*
 * Mappa delle pagine, una volta per lingua:
 *   italiano (predefinito)  /            /qualcosa
 *   inglese                 /en          /en/something
 * Le pagine sono le stesse; quando arriveranno catalogo e prodotti, i
 * percorsi potranno essere tradotti per lingua (es. prodotti/:slug ↔ products/:slug).
 * Per ora solo la pagina provvisoria di verifica.
 */
const pages = (locale) => [
  index('routes/status.jsx', { id: `${locale}-status` }),
  route('*', 'routes/not-found.jsx', { id: `${locale}-not-found` }),
]

export default [
  layout('routes/locale-layout.jsx', { id: 'it' }, pages('it')),
  ...prefix('en', [layout('routes/locale-layout.jsx', { id: 'en' }, pages('en'))]),
]
