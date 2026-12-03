import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['build', '.react-router']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
      // I moduli di rotta di React Router esportano anche funzioni non-componente.
      'react-refresh/only-export-components': [
        'warn',
        { allowExportNames: ['meta', 'links', 'headers', 'loader', 'action', 'clientLoader', 'clientAction', 'ErrorBoundary', 'HydrateFallback', 'Layout', 'handle', 'shouldRevalidate'] },
      ],
      // Sicurezza: niente codice costruito da stringhe.
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      // Sicurezza (XSS): l'HTML non sanificato non entra nel DOM. Se un giorno
      // servirà (es. descrizioni prodotto), passerà da un componente dedicato
      // che sanifica, con un'eccezione esplicita e motivata.
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'Vietato: rischio XSS. Usa il componente di sanificazione dedicato.',
        },
      ],
    },
  },
  {
    // File eseguiti da Node (configurazioni).
    files: ['*.config.js'],
    languageOptions: { globals: globals.node },
  },
])
