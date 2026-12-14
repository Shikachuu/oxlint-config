import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    globalSetup: ["./setup.ts"],
    testTimeout: 60_000,
  },
})
