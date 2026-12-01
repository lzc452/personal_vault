/**
 * 扩展产物（目录）的准备与指纹计算。
 *
 * 打包（package-chrome.mjs）和防呆校验（verify-artifact.mjs）共用这里的逻辑，
 * 保证「校验时算出来的指纹」和「打包时写进 JSON 的指纹」用的是同一套变换。
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/** 内容含构建时间与 commit，每次打包都不同，不参与指纹比对 */
const VOLATILE_FILES = new Set(["BUILD_INFO.txt"]);

/**
 * dist/ → outDir/：复制、去掉只在 Firefox 有意义的 manifest 键、写 BUILD_INFO。
 * 返回最终写入的 manifest。
 */
export function prepareArtifact({ distDir, outDir, name, version, gitSha }) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  fs.cpSync(distDir, outDir, { recursive: true });

  // Chrome 会报 "Unrecognized manifest key 'browser_specific_settings'" 的黄色警告，
  // 不影响加载，但开发者模式里一直挂着警告容易淹没真正的问题，这里直接删掉。
  const manifest = JSON.parse(
    fs.readFileSync(path.join(distDir, "manifest.json"), "utf8"),
  );
  delete manifest.browser_specific_settings;
  fs.writeFileSync(
    path.join(outDir, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );

  const info = [
    `name: ${name}`,
    `version: ${version}`,
    `builtAt: ${new Date().toISOString()}`,
    `git: ${gitSha}`,
    "",
    "defaults:",
    "  server address : https://vault.appdockai.cn",
    "  autoSave       : false  (打开面板只预填，必须点 Save bookmark)",
    "  useSingleFile  : true   (客户端整页快照)",
    "",
    "load:",
    "  chrome://extensions -> 打开右上角「开发者模式」-> 加载已解压的扩展程序 -> 选本目录",
  ].join("\n");
  fs.writeFileSync(path.join(outDir, "BUILD_INFO.txt"), info + "\n");

  return manifest;
}

/** 递归列出文件，返回按路径排序的 [{ path, sha256 }]，用于比对内容是否一致 */
export function hashEntries(dir) {
  const out = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      const rel = path.relative(dir, full).split(path.sep).join("/");
      if (VOLATILE_FILES.has(rel)) continue;
      out.push({
        path: rel,
        sha256: crypto
          .createHash("sha256")
          .update(fs.readFileSync(full))
          .digest("hex"),
      });
    }
  };
  walk(dir);
  return out.sort((a, b) => a.path.localeCompare(b.path));
}
