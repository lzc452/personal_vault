# VaultDock 浏览器扩展（本地开发版）

这个扩展**不发布到应用商店**，改用 Chrome 开发者模式直接加载本地产物。

## 一、快速开始

```bash
# 在仓库根目录
pnpm install                                  # 首次
pnpm ext:chrome                               # 构建 + 打包
```

产物：

```
apps/browser-extension/release/
├── VaultDock-Chrome-v1.3.1/       <- 开发者模式加载这个目录
└── VaultDock-Chrome-v1.3.1.zip    <- 拷到别的机器上用

apps/web/public/downloads/
└── vaultdock-extension.zip        <- 网站里的下载入口（路径固定，不带版本号）
```

最后两个文件是 `package:chrome` 自动同步过去的：Web 端右上角菜单的「下载浏览器插件」直接指向 `vaultdock-extension.zip`，所以**发新版本只要重跑一次打包**，菜单链接不用改。

`extension-artifact.json` 是产物的指纹清单，CI 会重建一遍并比对：

```bash
pnpm ext:verify   # 提交的包和源码不一致时退出码非 0，并列出变化文件
```

改了扩展代码却忘了打包时，这个检查会把 CI 拦下来——否则线上会一直下发旧包。

加载步骤：

1. 打开 `chrome://extensions`
2. 右上角打开 **开发者模式**
3. 点 **加载已解压的扩展程序**，选中 `release/VaultDock-Chrome-v<version>` 目录
4. 首次打开面板会让你填服务地址和 API Key（默认已填 `https://vault.appdockai.cn`）

> 加载的是**目录**不是 zip。zip 只是方便备份和换电脑。

## 二、二次开发

| 场景 | 命令 | 说明 |
|---|---|---|
| 改代码后想立刻看效果 | `pnpm --filter @vaultdock/browser-extension watch:chrome` | `vite build --watch` 持续产出到 `dist/`，改完在 `chrome://extensions` 点该扩展的**刷新**按钮 |
| 需要调试/断点 | `pnpm --filter @vaultdock/browser-extension dev` | 起 crxjs 的开发服务器，支持热更新；Chrome 里加载它指定的目录 |
| 出正式包 | `pnpm ext:chrome` | 构建 + 生成 `release/` 目录与 zip |

**注意**：`release/` 里的目录是构建快照，改代码不会自动进 `release/`。要么用 `watch:chrome` + 加载 `dist/`，要么重新 `pnpm ext:chrome`。

## 三、本仓库对上游扩展的改动

| 改动 | 位置 | 原因 |
|---|---|---|
| 默认服务地址改为 `https://vault.appdockai.cn` | `src/utils/settings.ts` | 自建实例，不该默认连上游云 |
| `autoSave` 默认 `false` | 同上 | 上游默认 `true`，**打开面板即入库**，实测产生 8 条垃圾书签（含 3 条 dashboard 自身页面），其中一条 `description` 为 NULL 还把服务器采集器打崩了 |
| 一次性迁移 `lkConfirmV2` | 同上 | 只改默认值对已装用户无效，首次读取时强制把存量 `autoSave:true` 翻成 `false`，只跑一次 |
| 确认表单加 Cancel 按钮 | `src/SavePage.tsx` | 原版只有提交按钮，想放弃只能点面板外面关掉 |
| 客户端整页抓取默认开启 | `src/utils/settings.ts` | 与线上部署的产物保持一致（快照走 `linkPrecrawl`） |
| 品牌 `Karakeep` → `VaultDock` | 全量 | 见仓库根 `BRAND-RENAME.md` |

**保留上游行为**：设置页里仍然保留 `Auto-save on open` 开关（现在默认关）。如果手动打开，行为会回到"打开即入库"——这是刻意留的能力，不是漏洞。

## 四、发布与版本

不发布商店，所以不需要签名与审核。但要注意：

- **版本号在 `manifest.json`**，Chrome 用它判断更新；同版本重新加载也能生效，只是不会提示"已更新"。
- 想区分不同构建，看产物里的 `BUILD_INFO.txt`（记录 version / 构建时间 / commit）。
- 改版本号请只改 `manifest.json` 一处，打包脚本会自动带上。

## 五、Firefox

源码同时支持 Firefox 构建（`VITE_BUILD_FIREFOX=1 pnpm build`），但本仓库的本地打包脚本只产出 Chrome 版本——Firefox 需要 `browser_specific_settings.gecko.id`，开发者模式下用 `about:debugging` 临时加载。这部分没有验证过。

## 六、常见问题

| 现象 | 原因 | 处理 |
|---|---|---|
| 加载时报 `Unrecognized manifest key 'browser_specific_settings'` | 上游 manifest 带 Firefox 字段 | 打包脚本已自动删掉，如果还看到说明加载的是 `dist/` 而不是 `release/` |
| 面板打开后没反应，一直转圈 | API Key 不对或地址填错 | 设置页里核对地址与 Key（`/settings/api-keys` 生成） |
| 点了 Save 没入库 | 服务端 `CRAWLER_*` 或 workers 被禁用 | 看 `docker logs vaultdock-web` |
| 保存后没跳转到书签详情 | 版本与服务端 API 不匹配 | 服务端与扩展都保持本仓库同一 commit 构建 |
