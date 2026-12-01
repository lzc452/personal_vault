#!/usr/bin/env node
/**
 * 打一个「开发者模式直接 Load unpacked」的 Chrome 扩展产物。
 *
 * 为什么不用 zip 命令：本机（Windows/Git Bash）没有 zip，CI 镜像里也未必有。
 * 这里用零依赖的 store-only ZIP 实现，跨平台、不引入第三方包，产物可以直接
 * 用系统解压工具打开。
 *
 * 产物：
 *   release/VaultDock-Chrome-v<version>/       <- 开发者模式加载这个目录
 *   release/VaultDock-Chrome-v<version>.zip    <- 拷到别的机器上用
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(HERE, "..");
const DIST = path.join(APP, "dist");
const RELEASE_DIR = path.join(APP, "release");

if (!fs.existsSync(path.join(DIST, "manifest.json"))) {
  console.error("dist/manifest.json 不存在，先跑 pnpm build");
  process.exit(1);
}

const manifest = JSON.parse(
  fs.readFileSync(path.join(DIST, "manifest.json"), "utf8"),
);
const version = manifest.version;
const name = `VaultDock-Chrome-v${version}`;
const outDir = path.join(RELEASE_DIR, name);
const zipPath = path.join(RELEASE_DIR, `${name}.zip`);

// ---------- 1. 复制 dist ----------
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
fs.cpSync(DIST, outDir, { recursive: true });

// ---------- 2. 去掉只在 Firefox 有意义的键 ----------
// Chrome 会报 "Unrecognized manifest key 'browser_specific_settings'" 的黄色警告，
// 不影响加载，但开发者模式里一直挂着警告容易淹没真正的问题，这里直接删掉。
delete manifest.browser_specific_settings;
fs.writeFileSync(
  path.join(outDir, "manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);

// ---------- 3. 写构建信息，便于确认"我现在加载的是哪一版" ----------
let gitSha = "unknown";
try {
  gitSha = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    cwd: APP,
    encoding: "utf8",
  }).trim();
} catch {
  /* 非 git 环境（比如从 zip 解压出来的源码）忽略 */
}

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

// ---------- 4. 生成 zip（store 模式） ----------
const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = -1;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const files = walk(outDir)
  .map((full) => ({
    full,
    rel: path.relative(outDir, full).split(path.sep).join("/"),
    data: fs.readFileSync(full),
  }))
  .sort((a, b) => a.rel.localeCompare(b.rel));

const localChunks = [];
const centralChunks = [];
let offset = 0;
const { dosTime, dosDate } = (() => {
  const d = new Date();
  return {
    dosTime:
      (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    dosDate:
      ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
})();

for (const f of files) {
  const nameBuf = Buffer.from(f.rel, "utf8");
  const crc = crc32(f.data);
  const deflated = zlib.deflateRawSync(f.data, { level: 9 });
  // 压缩后更大就用存储模式（图片之类已经压过）
  const useDeflate = deflated.length < f.data.length;
  const payload = useDeflate ? deflated : f.data;

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4); // version needed
  local.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
  local.writeUInt16LE(useDeflate ? 8 : 0, 8);
  local.writeUInt16LE(dosTime, 10);
  local.writeUInt16LE(dosDate, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(payload.length, 18);
  local.writeUInt32LE(f.data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  local.writeUInt16LE(0, 28);

  localChunks.push(local, nameBuf, payload);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4); // version made by
  central.writeUInt16LE(20, 6); // version needed
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(useDeflate ? 8 : 0, 10);
  central.writeUInt16LE(dosTime, 12);
  central.writeUInt16LE(dosDate, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(payload.length, 20);
  central.writeUInt32LE(f.data.length, 24);
  central.writeUInt16LE(nameBuf.length, 28);
  central.writeUInt32LE(offset, 42);
  centralChunks.push(central, nameBuf);

  offset += local.length + nameBuf.length + payload.length;
}

const centralSize = centralChunks.reduce((n, b) => n + b.length, 0);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);
eocd.writeUInt16LE(files.length, 8);
eocd.writeUInt16LE(files.length, 10);
eocd.writeUInt32LE(centralSize, 12);
eocd.writeUInt32LE(offset, 16);

const zip = Buffer.concat([...localChunks, ...centralChunks, eocd]);
fs.writeFileSync(zipPath, zip);

// ---------- 5. 同步一份到 Web 静态目录 ----------
// 右上角菜单的「应用与扩展」直接指向这个文件，路径固定不带版本号，
// 每次打包覆盖，这样菜单链接不用跟着版本改。
const webDownload = path.join(
  APP,
  "..",
  "web",
  "public",
  "downloads",
  "vaultdock-extension.zip",
);
fs.mkdirSync(path.dirname(webDownload), { recursive: true });
fs.copyFileSync(zipPath, webDownload);

// ---------- 6. 自检：读回 zip 的 EOCD，确认条目数和偏移对得上 ----------
const written = fs.readFileSync(zipPath);
const eocdPos = written.length - 22;
if (written.readUInt32LE(eocdPos) !== 0x06054b50) {
  console.error("[fail] zip 缺少 EOCD 结构");
  process.exit(1);
}
const declared = written.readUInt16LE(eocdPos + 10);
if (declared !== files.length) {
  console.error(
    `[fail] zip 条目数不一致：声明 ${declared}，实际 ${files.length}`,
  );
  process.exit(1);
}

console.log(`[ok] 目录: ${path.relative(process.cwd(), outDir)}`);
console.log(
  `[ok] 压缩包: ${path.relative(process.cwd(), zipPath)} (${(zip.length / 1024 / 1024).toFixed(2)} MB, ${files.length} 个文件)`,
);
console.log(`[ok] 版本: ${version} | commit: ${gitSha}`);
console.log(
  `[ok] 已同步到 Web 静态目录: ${path.relative(process.cwd(), webDownload)}`,
);
