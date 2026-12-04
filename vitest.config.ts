import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      // The obsidian package ships only types; point it at the test stub.
      obsidian: fileURLToPath(new URL("./test/helpers/obsidianStub.ts", import.meta.url)),
    },
  },
});
