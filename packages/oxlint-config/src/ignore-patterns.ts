const agentDirectories = [
  ".agent",
  ".agents",
  ".claude",
  ".codex",
  ".continue",
  ".cursor",
  ".gemini",
  ".opencode",
  ".pi",
  ".roo",
  ".windsurf",
]

export const ignorePatterns = [
  ...agentDirectories.map((directory) => `**/${directory}/**`),
  "**/*.gen.ts",
  "**/src/gen/**",
]
