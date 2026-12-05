import esbuild from "esbuild";
import process from "process";
import { isBuiltin } from "node:module";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const production = process.argv[2] === "production";

// Load .env from the repo root (see .env.example). The real environment wins.
try {
  const envText = await readFile(new URL(".env", import.meta.url), "utf8");
  for (const line of envText.split("\n")) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match?.[1] && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2]?.replace(/^["']|["']$/g, "") ?? "";
    }
  }
} catch {
  // No .env file; the environment must provide the variables.
}

// The plugin folder inside the vault. Build output goes there so Obsidian can
// load it: real files, not a symlink, because sync services do not carry
// symlinks reliably to mobile.
const vaultDir = process.env.ACTIVE_QUESTIONS_VAULT_DIR;
if (!vaultDir) {
  console.error(
    "Set ACTIVE_QUESTIONS_VAULT_DIR in .env (see .env.example): the path of this plugin's folder inside your vault.",
  );
  process.exit(1);
}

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
  // Production builds land in the repo root, so main.js can be attached to a
  // GitHub release. Watch builds go straight into the vault for hot reload.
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
