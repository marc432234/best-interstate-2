import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const root = process.cwd();

const serverOnlyPaths = [
  "middleware.ts",
  "app/dashboard",
  "app/jna",
  "app/api",
  "components/dashboard",
];

const tempDir = resolve(root, ".static-export-tmp");
const outDir = resolve(root, "out");

function stashPath(relativePath) {
  return resolve(tempDir, relativePath.replace(/[\\/]/g, "__"));
}

const moved = [];

function restore() {
  while (moved.length > 0) {
    const { from, to } = moved.pop();
    if (existsSync(from)) {
      renameSync(from, to);
    }
  }
  if (existsSync(tempDir)) {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

process.on("SIGINT", () => {
  restore();
  process.exit(1);
});
process.on("SIGTERM", () => {
  restore();
  process.exit(1);
});

try {
  if (existsSync(tempDir)) {
    rmSync(tempDir, { recursive: true, force: true });
  }
  mkdirSync(tempDir, { recursive: true });

  for (const relativePath of serverOnlyPaths) {
    const source = resolve(root, relativePath);
    if (!existsSync(source)) continue;
    const target = stashPath(relativePath);
    renameSync(source, target);
    moved.push({ from: target, to: source });
  }

  if (existsSync(outDir)) {
    rmSync(outDir, { recursive: true, force: true });
  }

  const command = process.platform === "win32" ? "npx.cmd" : "npx";
  const result = spawnSync(command, ["next", "build"], {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, STATIC_EXPORT: "1" },
    shell: process.platform === "win32",
  });

  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
  }
} finally {
  restore();
}
