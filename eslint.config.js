import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results', 'blob-report']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
  },
  {
    files: ['*.config.{js,ts}', 'e2e/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  // Module boundary (ADR-0003): core is pure — no React, no DOM framework, no app/features/shared.
  {
    files: ['src/core/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'src/core must stay framework-free (ADR-0003).' },
            { name: 'react-dom', message: 'src/core must stay framework-free (ADR-0003).' },
          ],
          patterns: [
            {
              group: ['react/*', 'react-dom/*'],
              message: 'src/core must stay framework-free (ADR-0003).',
            },
            {
              group: ['@/app', '@/app/*', '@/features', '@/features/*', '@/shared', '@/shared/*'],
              message: 'src/core must not depend on app, features or shared (ADR-0003).',
            },
          ],
        },
      ],
    },
  },
  prettier,
]);
