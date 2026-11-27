#!/usr/bin/env node
/**
 * VaultDock 品牌资源生成器。
 *
 * 几何全部来自设计稿的实测像素：
 *   512 应用图标：圆环外径 279、线宽 41、红点 φ80、竖针宽 32、横条 150×32（r16）
 *   800×760 组合稿：图标 80×96、文字 499×68、间距 52
 * 也就是「文字高 ≈ 图标高 × 0.708，文字宽 / 文字高 = 7.34，间距 ≈ 图标高 × 0.542」。
 *
 * 文字标用 Inter 900 转曲，运行时不依赖字体。
 */
import fs from "node:fs";
import { create as createFont } from "fontkitten";

export const INK = "#14130F";
export const PAPER = "#F7F6F2";
export const ACCENT = "#C8452E";

// ---- 从设计稿量得的几何（viewBox 单位，1 单位 = 1/279 圆环宽） ----
const R_OUTER = 139.5;
const STROKE = 41;
const R_MID = R_OUTER - STROKE / 2;
const DOT_R = 40;
const NEEDLE_W = 32;
const BAR_W = 150;
const BAR_H = 32;
const BAR_RX = 16;
const ICON_W = R_OUTER * 2; // 279
const RING_CY = R_OUTER;
const BAR_Y = 311;
const ICON_H = BAR_Y + BAR_H; // 343

// 设计稿里「文字高 / 图标高」
const TEXT_H_RATIO = 68 / 96;
// 设计稿里「文字宽 / 文字高」
const TEXT_AR_RATIO = 499 / 68;
// 设计稿里「间距 / 图标高」
const GAP_RATIO = 52 / 96;

/**
 * fill 只写在最外层：外层用 currentColor 作兜底，页面上的 fill-foreground 之类的
 * CSS 类可以覆盖它（CSS 优先级高于 presentation attribute），子元素继承即可。
 * 红点是唯一需要固定颜色的元素，单独写死。
 */
const mark = (color, accent) => `
  <circle cx="${R_OUTER}" cy="${RING_CY}" r="${R_MID}" fill="none" stroke="${color}" stroke-width="${STROKE}"/>
  <rect x="${R_OUTER - NEEDLE_W / 2}" y="${RING_CY - (R_OUTER - STROKE)}" width="${NEEDLE_W}" height="${R_OUTER - STROKE}"/>
  <circle cx="${R_OUTER}" cy="${RING_CY}" r="${DOT_R}" fill="${accent ?? color}"/>
  <rect x="${(ICON_W - BAR_W) / 2}" y="${BAR_Y}" width="${BAR_W}" height="${BAR_H}" rx="${BAR_RX}"/>`;

export const iconMonoSvg = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ICON_W} ${ICON_H}" fill="currentColor" role="img" aria-label="VaultDock">${mark("currentColor", null)}\n</svg>\n`;

export const iconColorSvg = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ICON_W} ${ICON_H}" fill="currentColor" role="img" aria-label="VaultDock">${mark("currentColor", ACCENT)}\n</svg>\n`;

/** 圆角方块应用图标 / favicon */
export const appIconSvg = (size = 512) => {
  const radius = Math.round(size * 0.2237);
  const pad = Math.round(size * 0.2);
  const s = (size - pad * 2) / ICON_W;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="VaultDock">
  <rect width="${size}" height="${size}" rx="${radius}" fill="${INK}"/>
  <g transform="translate(${pad} ${((size - ICON_H * s) / 2).toFixed(2)}) scale(${s.toFixed(5)})">${mark(PAPER, ACCENT)}
  </g>
</svg>
`;
};

/**
 * 把文字转成路径，返回 d 串与度量。
 * 字体坐标 Y 向上，这里翻成 SVG 的 Y 向下，基线落在 y=0。
 */
export function wordmark(fontPath, text, fontSize, letterSpacing = 0) {
  const font = createFont(fs.readFileSync(fontPath));
  const scale = fontSize / font.unitsPerEm;

  let pen = 0;
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  const parts = [];
  const glyphs = [...text].map((ch) =>
    font.glyphForCodePoint(ch.codePointAt(0)),
  );

  glyphs.forEach((g, i) => {
    if (i > 0 && typeof font.getKerning === "function") {
      pen += (font.getKerning(glyphs[i - 1].id, g.id) || 0) * scale;
    }
    const b = g.path.bbox;
    if (b.maxX > b.minX) {
      x0 = Math.min(x0, pen + b.minX * scale);
      x1 = Math.max(x1, pen + b.maxX * scale);
      y0 = Math.min(y0, -b.maxY * scale);
      y1 = Math.max(y1, -b.minY * scale);
    }
    parts.push(
      `<path transform="translate(${pen.toFixed(3)} 0) scale(${scale.toFixed(6)} -${scale.toFixed(6)})" d="${g.path.toSVG()}"/>`,
    );
    pen += g.advanceWidth * scale + letterSpacing;
  });

  return {
    path: parts.join(""),
    width: x1 - x0,
    bbox: { x0, y0, x1, y1 },
    penX: pen - letterSpacing,
  };
}

/**
 * 按设计稿比例生成横向组合。
 * 先解字号使文字高度命中 TEXT_H_RATIO，再解字距使宽高比命中 TEXT_AR_RATIO。
 */
export function lockupSvg(
  fontPath,
  { color = "currentColor", accent = null } = {},
) {
  const targetH = ICON_H * TEXT_H_RATIO;

  // 1) 用 1000px 试排，按高度求字号
  const probe = wordmark(fontPath, "VaultDock", 1000, 0);
  const probeH = probe.bbox.y1 - probe.bbox.y0;
  const fontSize = (1000 * targetH) / probeH;

  // 2) 按宽度比求字距（6 个间隔）
  const base = wordmark(fontPath, "VaultDock", fontSize, 0);
  const targetW = targetH * TEXT_AR_RATIO;
  const letterSpacing = (targetW - base.width) / 6;
  const wm = wordmark(fontPath, "VaultDock", fontSize, letterSpacing);

  const gap = ICON_H * GAP_RATIO;
  const textX = ICON_W + gap;
  // 文字的视觉中线对齐圆环中心
  const textMidY = (wm.bbox.y0 + wm.bbox.y1) / 2;
  const baselineY = RING_CY - textMidY;
  // 右侧留 2% 视觉边距，避免最后一个字母贴边
  const totalW = textX + wm.width * 1.02;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW.toFixed(1)} ${ICON_H}" fill="${color}" role="img" aria-label="VaultDock">${mark(color, accent)}
  <g fill="${color}" transform="translate(${textX.toFixed(2)} ${baselineY.toFixed(2)})">${wm.path}</g>
</svg>
`;
  return { svg, width: totalW, fontSize, letterSpacing, textWidth: wm.width };
}
