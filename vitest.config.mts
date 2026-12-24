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
      thresholds: { statements: 95, branches: 85, functions: 95, lines: 95 },
    },
  },
});
