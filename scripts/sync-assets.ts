import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import path from "node:path";

const REPO_ROOT = process.cwd();
const NOTES_ROOT = path.join(REPO_ROOT, "notes");
const PUBLIC_ASSETS_ROOT = path.join(REPO_ROOT, "public", "content-assets");
const CHECK_ONLY = process.argv.includes("--check");

interface AssetMapping {
  /** Normalized POSIX key relative to public/content-assets/, e.g. os/deadlocks/bridge-crossing.svg */
  key: string;
  srcPath: string;
  destPath: string;
}

function sha256(filePath: string): string {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

function collectNoteAssets(dir: string, mappings: AssetMapping[], inAssetsDir = false, assetPrefix = ""): void {
  if (!existsSync(dir)) return;

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!inAssetsDir && entry.name === "assets") {
        // Map notes/<subject>/<topic>[/<subtopic>]/assets/... -> public/content-assets/<subject>/<topic>[/<subtopic>]/...
        const relParent = path.relative(NOTES_ROOT, dir).split(path.sep).join("/");
        collectNoteAssets(fullPath, mappings, true, relParent);
      } else {
        const nextPrefix = inAssetsDir ? `${assetPrefix}/${entry.name}` : "";
        collectNoteAssets(fullPath, mappings, inAssetsDir, nextPrefix);
      }
    } else if (entry.isFile() && inAssetsDir) {
      const key = `${assetPrefix}/${entry.name}`;
      mappings.push({
        key,
        srcPath: fullPath,
        destPath: path.join(PUBLIC_ASSETS_ROOT, ...key.split("/")),
      });
    }
  }
}

function collectExistingDestKeys(dir: string, keys: Set<string>): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectExistingDestKeys(fullPath, keys);
    } else if (entry.isFile()) {
      const key = path.relative(PUBLIC_ASSETS_ROOT, fullPath).split(path.sep).join("/");
      keys.add(key);
    }
  }
}

function pruneEmptyDirs(dir: string): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      pruneEmptyDirs(path.join(dir, entry.name));
    }
  }
  if (dir !== PUBLIC_ASSETS_ROOT && readdirSync(dir).length === 0) {
    rmSync(dir, { recursive: true, force: true });
  }
}

function main(): void {
  const mappings: AssetMapping[] = [];
  collectNoteAssets(NOTES_ROOT, mappings);
  mappings.sort((a, b) => a.key.localeCompare(b.key));

  // Detect collisions where two sources would map to the same destination key.
  const seenKeys = new Map<string, string>();
  for (const item of mappings) {
    const existing = seenKeys.get(item.key);
    if (existing) {
      throw new Error(`Asset key collision for "${item.key}":\n  - ${existing}\n  - ${item.srcPath}`);
    }
    seenKeys.set(item.key, item.srcPath);
  }

  const existingKeys = new Set<string>();
  collectExistingDestKeys(PUBLIC_ASSETS_ROOT, existingKeys);

  let copied = 0;
  let unchanged = 0;
  let removed = 0;
  const drifts: string[] = [];

  for (const item of mappings) {
    existingKeys.delete(item.key);
    const destExists = existsSync(item.destPath) && statSync(item.destPath).isFile();
    const isSame = destExists && sha256(item.srcPath) === sha256(item.destPath);

    if (isSame) {
      unchanged += 1;
      continue;
    }

    if (CHECK_ONLY) {
      drifts.push(destExists ? `outdated: ${item.key}` : `missing: ${item.key}`);
      continue;
    }

    mkdirSync(path.dirname(item.destPath), { recursive: true });
    copyFileSync(item.srcPath, item.destPath);
    copied += 1;
  }

  for (const staleKey of [...existingKeys].sort()) {
    if (CHECK_ONLY) {
      drifts.push(`stale: ${staleKey}`);
      continue;
    }
    const stalePath = path.join(PUBLIC_ASSETS_ROOT, ...staleKey.split("/"));
    rmSync(stalePath, { force: true });
    removed += 1;
  }

  if (!CHECK_ONLY) {
    pruneEmptyDirs(PUBLIC_ASSETS_ROOT);
  }

  if (CHECK_ONLY && drifts.length > 0) {
    console.error(`public/content-assets is out of sync (${drifts.length} issue(s)):`);
    for (const drift of drifts.slice(0, 50)) {
      console.error(`  - ${drift}`);
    }
    if (drifts.length > 50) {
      console.error(`  ... and ${drifts.length - 50} more`);
    }
    console.error("Run `npm run assets:sync` to update.");
    process.exit(1);
  }

  if (CHECK_ONLY) {
    console.log(`assets:check OK — ${mappings.length} asset(s) in sync.`);
  } else {
    console.log(
      `assets:sync complete — total: ${mappings.length}, copied: ${copied}, unchanged: ${unchanged}, removed: ${removed}.`,
    );
  }
}

main();
