# 品牌资源生成器

`VaultDock` 的 Logo 只有一套源：这里用代码生成所有落点，避免手工导出不同尺寸导致不一致。

## 几何来源

全部按设计稿像素实测，单位是 viewBox 单位（1 单位 = 圆环外径的 1/279）：

| 元素 | 参数 |
|---|---|
| 圆环 | 外径 279、线宽 41、居中于 (139.5, 139.5) |
| 竖针 | 宽 32，从环内顶面延伸到环心 |
| 圆点 | φ80，环心 |
| 底部横条 | 150 × 32，圆角 16，与环底间距 32 |
| 组合稿 | 图标 80×96、文字 499×68、间距 52（800×760 设计稿实测） |

配色：墨黑 `#14130F`、暖白 `#F7F6F2`、砖红 `#C8452E`。

## 重新生成

文字标需要用 Inter 900 转曲（只在这一步需要字体，产物是纯路径）：

```bash
# 取字体（一次性，不进入项目依赖）
cd /tmp && npm pack @fontsource/inter && tar -xzf fontsource-inter-*.tgz

cd <repo>
INTER_FONT=/tmp/package/files/inter-latin-900-normal.woff2 \
  node scripts/brand/build-assets.mjs
```

脚本会覆盖 26 个文件：Web/Landing/Docs 的 SVG 与 favicon、扩展的 9 个 PNG。

## 小尺寸例外

16px 用另一套几何（环更细、省略竖针、圆点略放大、横条加高）：把四个元素等比缩到 16px 会糊成一团，这是有意的光学修正，不是画错。`logo-16*.png` 和 favicon 的 16px 条目都走这套。

## 依赖

`sharp`（位图渲染）与 `fontkitten`（字体轮廓）已在根 `package.json` 的依赖里，无需额外安装。
