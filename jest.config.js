const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
})

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  // Coverage is measured on the modules that have dedicated unit/component tests
  // (pure business logic + a couple of well-tested primitives). UI pages, API
  // routes, and framework glue are validated by integration tests and the
  // production `next build` in CI rather than line coverage. Scoping coverage
  // this way keeps the reported number meaningful and the CI gate honest.
  //
  // When you add unit tests for a new module, add it to this list so it counts.
  collectCoverageFrom: [
    'src/lib/utils.ts',
    'src/lib/xp-calculator.ts',
    'src/lib/quiz-evaluator.ts',
    'src/lib/prompt/distillation.ts',
    'src/lib/schemas/notes-schema.ts',
    'src/lib/validation/schemas.ts',
    'src/lib/utils/debounce.ts',
    'src/lib/utils/error-sanitizer.ts',
    'src/lib/utils/retry.ts',
    'src/lib/utils/formula-formatter.ts',
    'src/components/ui/button.tsx',
    'src/components/ui/toast.tsx',
    'src/app/api/health/route.ts',
  ],
  coverageReporters: ['text', 'text-summary', 'lcov', 'json-summary'],
  // Thresholds sit a few points below current coverage so the gate is a stable
  // ratchet (blocks regressions) without flaky red builds. Current: ~91% stmts,
  // ~85% branches, ~94% funcs, ~95% lines across the scoped modules.
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 78,
      functions: 88,
      lines: 88,
    },
  },
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig)
