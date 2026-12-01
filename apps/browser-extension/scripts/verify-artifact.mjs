#!/usr/bin/env node
/**
 * 防呆校验：仓库里提交的扩展包是否和当前源码一致。
 *
 * 背景：Web 端「下载浏览器插件」直接发 apps/web/public/downloads 里的静态 zip，
 * 而那个 zip 是 `pnpm ext:chrome` 打出来的。改了扩展代码却忘了重新打包时，
 * 线上就会下发旧包，肉眼几乎发现不了。
 *
 * 做法：用同一套变换（artifact.mjs）重新产出一份指纹，和打包时写下的
 * extension-artifact.json 比对。BUILD_INFO.txt 含构建时间，不参与比对。
 *
 * 用法（CI 与本地一致）：
 *   pnpm --filter @vaultdock/browser-extension build
 *   node apps/browser-extension/scripts/verify-artifact.mjs
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { hashEntries, prepareArtifact } from "./artifact.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(HERE, "..");
const DIST = path.join(APP, "dist");
const FINGERPRINT = path.resolve(
  APP,
  "..",
  "web",
  "public",
  "downloads",
  "extension-artifact.json",
);

function fail(message) {
  console.error(`\n[失败] ${message}\n`);
  console.error("修复：在仓库根目录跑 `pnpm ext:chrome`，然后提交产物。\n");
  process.exit(1);
}

if (!fs.existsSync(path.join(DIST, "manifest.json"))) {
  fail(
    "dist/manifest.json 不存在，先跑 pnpm --filter @vaultdock/browser-extension build",
  );
}
if (!fs.existsSync(FINGERPRINT)) {
  fail(`缺少指纹清单 ${path.relative(process.cwd(), FINGERPRINT)}`);
}

const committed = JSON.parse(fs.readFileSync(FINGERPRINT, "utf8"));
const version = JSON.parse(
  fs.readFileSync(path.join(DIST, "manifest.json"), "utf8"),
).version;

if (committed.version !== version) {
  fail(`提交的产物版本是 ${committed.version}，源码 manifest 是 ${version}`);
}

// 重新准备一份到临时目录，避免覆盖仓库里的 release/ 与已提交的 zip
let gitSha = "unknown";
try {
  gitSha = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    cwd: APP,
    encoding: "utf8",
  }).trim();
} catch {
  /* 忽略 */
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vd-ext-"));
const name = `VaultDock-Chrome-v${version}`;
try {
  prepareArtifact({ distDir: DIST, outDir: tmp, name, version, gitSha });

  const fresh = hashEntries(tmp);
  const before = new Map(committed.entries.map((e) => [e.path, e.sha256]));
  const after = new Map(fresh.map((e) => [e.path, e.sha256]));

  const added = [...after.keys()].filter((p) => !before.has(p));
  const removed = [...before.keys()].filter((p) => !after.has(p));
  const changed = [...after.entries()]
    .filter(([p, h]) => before.has(p) && before.get(p) !== h)
    .map(([p]) => p);

  if (added.length || removed.length || changed.length) {
    console.error("\n[失败] 提交的扩展包与当前源码不一致：");
    for (const p of added) console.error(`  新增 ${p}`);
    for (const p of removed) console.error(`  删除 ${p}`);
    for (const p of changed) console.error(`  内容变化 ${p}`);
    fail("产物已过期");
  }

  console.log(
    `[ok] 扩展包与源码一致（${version}，${fresh.length} 个文件比对通过）`,
  );
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
