import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      // Everything that is pure logic. UI (.tsx), page content
      // (definitions) and browser-only glue are covered by Playwright.
      include: ["src/lib/**/*.ts", "src/calculators/**/*.ts"],
      exclude: [
        "**/*.test.ts",
        "src/calculators/**/definition.ts",
        "src/calculators/**/definitions.ts",
        "src/lib/shortcuts.ts",
        "src/lib/user-data.ts",
        "src/lib/share.ts",
      ],
      // Fail `npm run test:coverage` if coverage drops below today's level.
      // The maths (logic.ts, lib) is covered more tightly than this; what
      // pulls the totals down is result wording in specs.ts (optional rows
      // and notes), which every mode and select option still exercises.
      thresholds: { statements: 94, branches: 83, functions: 96, lines: 95 },
    },
  },
});
