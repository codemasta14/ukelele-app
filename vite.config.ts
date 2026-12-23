import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",
  test: {
    // Skip copies of the project made for side sessions in .claude/worktrees/
    exclude: ["**/node_modules/**", ".claude/**"],
  },
});
