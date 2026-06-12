import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Standard Next.js 15 flat-config setup. Loading the shareable config via
// FlatCompat is the supported path for ESLint 9 (it is what create-next-app
// generates). Importing `eslint-config-next` directly trips the legacy
// @rushstack/eslint-patch under ESLint 9 and crashes the linter.
const compat = new FlatCompat({
  baseDirectory: __dirname,
})

export default [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'build/**',
      'coverage/**',
      'next-env.d.ts',
      'scripts/**',
      '.cursor/**',
      // Vendored standalone package — linted on its own, not as part of the app
      'webauthn-mfa-package/**',
    ],
  },
  {
    rules: {
      // Allow any types during development
      '@typescript-eslint/no-explicit-any': 'off',
      // Allow unused variables during development
      '@typescript-eslint/no-unused-vars': 'off',
      // Allow unescaped entities in JSX
      'react/no-unescaped-entities': 'off',
      // Allow missing dependencies in useEffect
      'react-hooks/exhaustive-deps': 'off',
      // Allow img tags (Next.js Image optimization can be added later)
      '@next/next/no-img-element': 'off',
      // Allow missing alt props (can be added later)
      'jsx-a11y/alt-text': 'off',
      // The codebase uses intentional dynamic require() for server-only and
      // lazily-loaded modules (e.g. polyfills, conditional client imports)
      '@typescript-eslint/no-require-imports': 'off',
      // Empty interfaces are used as named prop aliases (shadcn/Radix pattern)
      '@typescript-eslint/no-empty-object-type': 'off',
    },
  },
]
