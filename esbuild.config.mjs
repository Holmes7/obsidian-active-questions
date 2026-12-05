import esbuild from "esbuild";
import process from "process";
import { isBuiltin } from "node:module";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const production = process.argv[2] === "production";

// Production builds land in the repo root, so main.js can be attached to a
// GitHub release. Watch builds go straight into the vault for hot reload.
// Real files there sync through iCloud to mobile; a symlink would not.

// Build output goes straight into the vault's plugin folder. Real files there
// sync through iCloud to mobile; a symlink would not.
const vaultDir =
  process.env.ACTIVE_QUESTIONS_VAULT_DIR ??
  "/path/to/vault/.obsidian/plugins/active-questions";

// pjeby's Hot Reload only tracks plugin folders that hold a .git dir or a
// .hotreload marker, so keep the marker next to the built files.
async function syncStaticFiles() {
  await mkdir(vaultDir, { recursive: true });
  await copyFile("manifest.json", join(vaultDir, "manifest.json"));
  await copyFile("styles.css", join(vaultDir, "styles.css"));
  await writeFile(join(vaultDir, ".hotreload"), "", { flag: "wx" }).catch(() => undefined);
}

const context = await esbuild.context({
  banner: { js: "/* Active Questions - bundled Obsidian plugin. */" },
  entryPoints: ["src/main.ts"],
  bundle: true,
  external: ["obsidian", "electron"],
  format: "cjs",
  target: "es2018",
  logLevel: "info",
  sourcemap: production ? false : "inline",
  treeShaking: true,
  outfile: production ? "main.js" : join(vaultDir, "main.js"),
  minify: production,
  plugins: [
    {
      name: "node-builtins-external",
      setup(build) {
        build.onResolve({ filter: /.*/ }, (args) => {
          if (isBuiltin(args.path)) return { path: args.path, external: true };
        });
      },
    },
    {
      name: "sync-to-vault",
      setup(build) {
        build.onEnd(async () => {
          await syncStaticFiles();
          if (production) await copyFile("main.js", join(vaultDir, "main.js"));
        });
      },
    },
  ],
});

if (production) {
  await context.rebuild();
  await context.dispose();
} else {
  await context.watch();
}
