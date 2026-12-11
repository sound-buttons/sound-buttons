import { defineConfig } from 'vitest/config';

// Runner configuration merged by the `@angular/build:unit-test` builder.
// Coverage is only collected when the builder runs with `--coverage`
// (see the `test:ci` npm script).
export default defineConfig({
  test: {
    environment: 'jsdom',
    // Jasmine restored every spy after each spec; keep that isolation.
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reportsDirectory: 'coverage/sound-buttons',
      reporter: ['html', 'text-summary', 'json-summary'],
      // Behaviour-preservation gate: the suite must keep meaningful coverage so a
      // regression in observable behaviour is caught. The global floor is the 70%
      // target; behaviour-critical units carry stricter per-file floors.
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 70,
        lines: 70,
        'src/app/sound-buttons/context-menu/context-menu.component.ts': {
          statements: 90,
          branches: 75,
          functions: 90,
          lines: 90,
        },
        'src/app/services/share.service.ts': {
          statements: 90,
          branches: 60,
          functions: 90,
          lines: 90,
        },
        'src/app/services/audio.service.ts': {
          statements: 85,
          branches: 70,
          functions: 85,
          lines: 85,
        },
        'src/app/services/config.service.ts': {
          statements: 80,
          branches: 60,
          functions: 80,
          lines: 80,
        },
        'src/app/upload/upload.component.ts': {
          statements: 80,
          branches: 60,
          functions: 80,
          lines: 80,
        },
      },
    },
  },
});
