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

export const ignorePatterns: Array<string> = [
  ...agentDirectories.map((directory) => `**/${directory}/**`),
  "**/*.gen.ts",
  "**/src/gen/**",
]
