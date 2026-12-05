import { defineConfig, globalIgnores } from "eslint/config";
import eslintComments from "@eslint-community/eslint-plugin-eslint-comments";
import obsidianmd from "eslint-plugin-obsidianmd";
import tseslint from "typescript-eslint";

export default defineConfig([
  // Build output and the Node build script are not plugin code.
  globalIgnores(["node_modules/**", "main.js", "esbuild.config.mjs"]),
  obsidianmd.configs.recommended,
  // Keep the repo's stricter type-aware baseline, for plugin code only.
  {
    files: ["src/**/*.ts", "test/**/*.ts", "eslint.config.mjs"],
    extends: [tseslint.configs.strictTypeChecked],
  },
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ["eslint.config.*", "vitest.config.ts"] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    linterOptions: { reportUnusedDisableDirectives: "error" },
  },
  {
    files: ["src/**/*.ts", "test/**/*.ts"],
    plugins: { "eslint-comments": eslintComments },
    rules: {
      "max-lines": ["error", { max: 200, skipBlankLines: true, skipComments: true }],
      "max-depth": ["error", 2],
      complexity: ["error", 6],
      "eslint-comments/no-use": "error",
    },
  },
  // Tests need the real moment runtime through the stub. Shipped code imports
  // moment from the obsidian API, never from the npm package.
  {
    files: ["test/**/*.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": "off",
    },
  },
  // moment stays as a dev-only dependency for the test stub.
  {
    files: ["package.json"],
    rules: {
      "depend/ban-dependencies": ["error", { allowed: ["moment"] }],
    },
  },
]);
