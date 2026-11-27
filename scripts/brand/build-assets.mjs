#!/usr/bin/env node
/**
 * 把 VaultDock 品牌资源写进仓库各处（Web / Landing / Docs / 浏览器扩展）。
 *
 * 用法：
 *   INTER_FONT=/path/to/inter-latin-900-normal.woff2 node tools/brand/build-assets.mjs
 *
 * 字体只用于把 "VaultDock" 转成路径；产物是纯字符的 SVG/PNG，运行时不需要字体。
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

import {
  ACCENT,
  INK,
  PAPER,
  appIconSvg,
  iconColorSvg,
  lockupSvg,
  wordmark,
} from "./brand-kit.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const FONT = process.env.INTER_FONT;
if (!FONT || !fs.existsSync(FONT)) {
  console.error("缺少 INTER_FONT 环境变量或文件不存在");
  process.exit(1);
}

const written = [];
const writeFile = (rel, content) => {
  const abs = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content);
  written.push(rel);
};

// ---------- SVG 文本资产 ----------
const lockup = lockupSvg(FONT, { color: "currentColor" });
const lockupInk = lockupSvg(FONT, { color: INK });
const lockupPaper = lockupSvg(FONT, { color: PAPER });

const wm = wordmark(FONT, "VaultDock", 1000, 0);
const textSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${wm.bbox.x0.toFixed(1)} ${wm.bbox.y0.toFixed(1)} ${wm.width.toFixed(1)} ${(wm.bbox.y1 - wm.bbox.y0).toFixed(1)}" role="img" aria-label="VaultDock"><g fill="currentColor">${wm.path}</g></svg>\n`;

const iconColor = iconColorSvg();
const app512 = appIconSvg(512);

// 单色图标沿用旧的 355×354 观感改成紧凑 viewBox，调用方只依赖 width/height=100%
for (const rel of [
  "apps/web/public/icons/vaultdock-full.svg",
  "apps/web/public/icons/vaultdock-text.svg",
  "apps/landing/public/icons/vaultdock-full.svg",
  "apps/landing/public/icons/vaultdock-text.svg",
]) {
  writeFile(rel, rel.endsWith("full.svg") ? lockup.svg : textSvg);
}
for (const rel of [
  "apps/landing/public/icons/logo-full.svg",
  "docs/static/img/logo-full.svg",
  "docs/static/img/logo-full-white.svg",
]) {
  writeFile(
    rel,
    rel.includes("white")
      ? lockupPaper.svg
      : lockup.svg.replace(/currentColor/g, INK),
  );
}
writeFile(
  "apps/landing/public/icons/logo-icon.svg",
  iconColor.replace(/currentColor/g, INK),
);
writeFile(
  "apps/landing/public/icons/logo-text.svg",
  textSvg.replace(/currentColor/g, INK),
);

// favicon：直接用应用图标（深色圆角方块 + 白环 + 红点），在明暗标签页上都可辨
writeFile("apps/web/public/favicon.svg", app512);
writeFile("apps/landing/public/favicon.svg", app512);

// ---------- PNG 资产 ----------
const png = (svg, opts = {}) =>
  sharp(Buffer.from(svg), { density: 384 })
    .resize(opts)
    .png({ compressionLevel: 9 });

async function writePng(rel, svgOrBuffer, opts) {
  const abs = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  await png(svgOrBuffer, opts).toFile(abs);
  written.push(rel);
}

/** 16px favicon 用的精简应用图标 */
function appIconSvgSmall(size) {
  const radius = Math.round(size * 0.2237);
  const s = (size * 0.92) / 343;
  const w = 279 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="${INK}"/><g transform="translate(${((size - w) / 2).toFixed(2)} ${(size * 0.04).toFixed(2)}) scale(${s.toFixed(5)})">${iconBody(PAPER, ACCENT, true)}</g></svg>`;
}

/**
 * 工具栏图标有两种几何：
 *   - 标准版：与品牌稿完全一致
 *   - 小尺寸版（≤16px）：加粗描边、放大圆点、去掉竖针与圆点的细缝，否则 16px 下会糊成一团
 * 两种都渲染到正方形画布（Chrome 工具栏按方形容器缩放），四周留 4% 安全边。
 */
function iconBody(color, accent, small = false) {
  const S = small ? 38 : 41;
  const R = 139.5;
  const MID = R - S / 2;
  const DOT = small ? 34 : 40;
  const NW = small ? 0 : 32; // 16px 下竖针与圆环糊在一起，直接省掉
  const BAR_W = small ? 150 : 150;
  const BAR_H = small ? 34 : 32;
  const BAR_Y = small ? 307 : 311;
  const needle =
    NW > 0
      ? `<rect x="${R - NW / 2}" y="${R - (R - S)}" width="${NW}" height="${R - S}" fill="${color}"/>`
      : "";
  return `<circle cx="${R}" cy="${R}" r="${MID}" fill="none" stroke="${color}" stroke-width="${S}"/>${needle}<circle cx="${R}" cy="${R}" r="${DOT}" fill="${accent ?? color}"/><rect x="${(279 - BAR_W) / 2}" y="${BAR_Y}" width="${BAR_W}" height="${BAR_H}" rx="${BAR_H / 2}" fill="${color}"/>`;
}

const iconSvg = (color, size) => {
  const small = size <= 16;
  const pad = 0.04;
  const h = 343 * (1 - pad * 2);
  const w = 279 * (h / 343);
  const s = h / 343;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 343 343" width="343" height="343"><g transform="translate(${(343 - w) / 2} ${343 * pad}) scale(${s})">${iconBody(color, null, small)}</g></svg>`;
};

// 扩展工具栏图标：16/48/128，亮色主题用墨黑，暗色主题用暖白
for (const size of [16, 48, 128]) {
  await writePng(
    `apps/browser-extension/public/logo-${size}.png`,
    iconSvg(INK, size),
    { width: size, height: size },
  );
  await writePng(
    `apps/browser-extension/public/logo-${size}-darkmode.png`,
    iconSvg(PAPER, size),
    { width: size, height: size },
  );
}

// 扩展弹窗里的整条标志
await writePng("apps/browser-extension/public/logo-full.png", lockupInk.svg, {
  height: 96,
});
await writePng(
  "apps/browser-extension/public/logo-full-white.png",
  lockupPaper.svg,
  { height: 96 },
);
await writePng("apps/browser-extension/public/logo.png", app512, {
  width: 512,
  height: 512,
});

// 应用图标位图
await writePng("apps/landing/public/icons/icon.png", app512, {
  width: 512,
  height: 512,
});
await writePng("apps/landing/public/icons/apple-icon.png", app512, {
  width: 180,
  height: 180,
});
await writePng("docs/static/img/logo.png", app512, { width: 512, height: 512 });

// ---------- favicon.ico（多尺寸，内嵌 PNG） ----------
async function writeIco(rel, sizes) {
  const entries = [];
  for (const size of sizes) {
    // 16px 用精简版几何（无竖针、环更细），否则红点与环糊在一起
    const source = size <= 16 ? appIconSvgSmall(size) : app512;
    entries.push({
      size,
      data: await png(source, { width: size, height: size }).toBuffer(),
    });
  }
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = icon
  header.writeUInt16LE(entries.length, 4);

  const dirs = [];
  let offset = 6 + entries.length * 16;
  for (const e of entries) {
    const dir = Buffer.alloc(16);
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, 0); // width
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, 1); // height
    dir.writeUInt8(0, 2); // palette
    dir.writeUInt8(0, 3); // reserved
    dir.writeUInt16LE(1, 4); // color planes
    dir.writeUInt16LE(32, 6); // bpp
    dir.writeUInt32LE(e.data.length, 8);
    dir.writeUInt32LE(offset, 12);
    dirs.push(dir);
    offset += e.data.length;
  }
  const out = Buffer.concat([header, ...dirs, ...entries.map((e) => e.data)]);
  const abs = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, out);
  written.push(rel);
}

for (const rel of [
  "apps/web/public/favicon.ico",
  "apps/landing/public/favicon.ico",
  "docs/static/img/favicon.ico",
]) {
  await writeIco(rel, [16, 32, 48]);
}

console.log(`写入 ${written.length} 个文件：`);
for (const w of written) console.log("  " + w);
console.log(
  `\n锁定时字距参数：fontSize=${lockup.fontSize.toFixed(1)} letterSpacing=${lockup.letterSpacing.toFixed(2)}`,
);
