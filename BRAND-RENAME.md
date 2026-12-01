# VaultDock 品牌重命名说明（基于 karakeep main）

> 生成时间：2026-11-27
> 基线：karakeep `main`（含 v0.35.0 发布说明）
> 目标仓库：https://github.com/lzc452/personal_vault
> 本地副本：`D:/studyspace/KaraKeep/vaultdock`

---

## 一、结论速览

| 项 | 结果 |
|---|---|
| 基线 | 官方 main 快照，**未做任何修改**，完整保留为第一个提交，便于逐行 diff；基线内 `karakeep` 共出现 6565 次，改名后仅剩 849 次（全部落在第四节列出的外部标识中） |
| 替换规模 | 1491 个文件、50 个文件/目录改名、5716 处命名替换（6565 - 849 保留），约 6163 行变更 |
| 包名 | 24 个工作区包 `@karakeep/*` → `@vaultdock/*`（含所有 import 与 tsconfig 映射） |
| 环境变量 | 211 处 `KARAKEEP_*` → `VAULTDOCK_*` |
| 镜像 | 90 处 `ghcr.io/karakeep-app/*` → `ghcr.io/lzc452/vaultdock*` |
| 保留项 | 上游 GitHub 仓库、应用商店、官方 SaaS 域名等 12 类外部标识（见第四节） |
| 验证 | 见第五节（依赖安装 / 类型检查 / 构建的真实输出） |

---

## 二、提交序列

| # | 提交 | 内容 |
|---|---|---|
| 1 | `chore: import karakeep main as VaultDock baseline` | 原封不动的上游快照，diff 基线 |
| 2 | `chore: enforce LF line endings across the repo` | 补 `.gitattributes`，避免 Windows checkout 出 CRLF 打坏 `.sh`/Dockerfile |
| 3 | `refactor(brand): rename workspace packages @karakeep/* to @vaultdock/*` | 纯包作用域替换，630 个文件 |
| 4 | `refactor(brand): rename identifiers, env vars, images, files and copy` | 标识符、环境变量、镜像、文件/目录、UI 文案 |
| 5 | `feat(extension): require explicit confirmation before saving a bookmark` | 自带产品改动：入库前显式确认 |

> 第 4 个提交同时包含了"把手动替换改错的地方纠回来"的修正（文档站身份、skills 安装命令、上游 issue 引用、真实域名还原），这些是盲目替换必然产生的副作用，处理方式见第四节。

---

## 三、替换范围清单

### 3.1 代码与包

| 类别 | 改前 | 改后 | 数量 |
|---|---|---|---|
| 包名/作用域 | `@karakeep/web`、`@karakeep/db` … | `@vaultdock/web`、`@vaultdock/db` … | 24 个包 / 1612 处 |
| 全部 import | `import { db } from "@karakeep/db"` | `@vaultdock/db` | 630 文件 |
| TS 路径映射 | `tsconfig.json` paths | 同步替换 | 全量 |
| 导出函数 | `createKarakeepClient` | `createVaultDockClient` | SDK / e2e |
| 组件 | `KarakeepIcon.tsx` | `VaultDockIcon.tsx` | 1 个 + 8 处 import |
| 拖拽 MIME | `application/x-karakeep-bookmark` | `application/x-vaultdock-bookmark` | 1 |
| 本地存储键 | `karakeep_search_history`、`karakeep-offline-library` | `vaultdock_*` | 各 1 |

### 3.2 环境变量与运行时

| 类别 | 改前 | 改后 |
|---|---|---|
| 版本/端口 | `KARAKEEP_VERSION`、`KARAKEEP_PORT`、`KARAKEEP_REMOTE_PORT` | `VAULTDOCK_*` |
| 客户端配置 | `KARAKEEP_API_KEY`、`KARAKEEP_API_ADDR`、`KARAKEEP_SERVER_ADDR`、`KARAKEEP_ADDRESS`、`KARAKEEP_CUSTOM_HEADERS` | `VAULTDOCK_*` |
| 容器相关 | `KARAKEEP_CHROME_IMAGE`、`KARAKEEP_CHROME_SANDBOX`、`KARAKEEP_DISABLE_PRIVILEGE_DROP` | `VAULTDOCK_*` |
| 测试开关 | `KARAKEEP_ADHOC_USE_REAL_DB`、`KARAKEEP_CLOUD` | `VAULTDOCK_*` |
| Prometheus 指标 | `karakeep_trpc_requests_total`、`karakeep_total_users` 等 | `vaultdock_*` |

### 3.3 镜像与编排

| 文件 | 改动 |
|---|---|
| `docker/docker-bake.hcl` | `CACHE_REPO` → `ghcr.io/lzc452/vaultdock-build-cache` |
| `docker/docker-compose*.yml` | 镜像名、`VAULTDOCK_PORT` 插值 |
| `kubernetes/*.yaml` | `image: ghcr.io/lzc452/vaultdock[-chrome]:release` |
| `.github/workflows/*.yml` | 镜像 tag、仓库条件 `github.repository == 'lzc452/personal_vault'` |
| `vaultdock-linux.sh`（原 `karakeep-linux.sh`） | 脚本内所有品牌、镜像、路径 |

### 3.4 文件与目录改名（节选）

```
karakeep-linux.sh                              -> vaultdock-linux.sh
apps/web/components/KarakeepIcon.tsx           -> VaultDockIcon.tsx
apps/web/public/icons/karakeep-{full,text}.svg -> vaultdock-*.svg
apps/landing/public/icons/karakeep-*.svg       -> vaultdock-*.svg
packages/open-api/karakeep-openapi-spec.json   -> vaultdock-openapi-spec.json
packages/sdk/src/karakeep-api.d.ts             -> vaultdock-api.d.ts
docs/docs/04-using-karakeep/                   -> 04-using-vaultdock/
docs/**/api/karakeep-api.info.mdx              -> vaultdock-api.info.mdx
docs/**/08-hoarder-to-karakeep-migration.md    -> hoarder-to-vaultdock-migration.md
apps/landing/src/content/blog/introducing-the-karakeep-blog.md -> ...-vaultdock-blog.md
```

`versioned_docs/` 下 v0.30–v0.35 六份历史文档同步改名，对应的 `versioned_sidebars/*.json` 文档 id 也一起替换，保证 Docusaurus 侧边栏不出现断链。

### 3.5 界面文案与文档

| 位置 | 改动 |
|---|---|
| Web/移动端 UI、i18n 文案 | `Karakeep` → `VaultDock` |
| README、CONTRIBUTING、SECURITY | 产品名、路径、脚本名 |
| `docs/` 全站（含 6 个历史版本） | 产品名、命令名、`vaultdock-linux.sh` |
| `skills/SKILL.md`、`.agents/skills/*` | 技能描述里的产品名与命令 |
| 扩展 `manifest.json` | `name: VaultDock`，描述改为"你的 VaultDock 实例" |

---

## 四、保留项：不能直接替换的外部标识

| # | 标识 | 出现位置 | 保留原因 |
|---|---|---|---|
| 1 | `github.com/karakeep-app/karakeep`（177 处） | README、docs、ISSUE 模板、changelog、badge | 上游源码仓库，是真实存在的引用；改成 `lzc452/personal_vault` 会变成"我们自己的 issue/PR 链接"，语义错误 |
| 2 | `raw.githubusercontent.com/karakeep-app/...`（24 处） | 文档图片、示例配置 | 同上，指向真实托管的静态资源 |
| 3 | `karakeep.com` / `cloud.karakeep.com`（61 处） | 官网、定价页、`ServerAddressPage` 文案、`security.txt`、support 邮箱 | 上游真实运营的商业服务与邮箱；我们并不运营该域名，替换成 `vaultdock.com` 会造出不存在的地址 |
| 4 | `docs.karakeep.com` / `docs.karakeep.app`（59 处） | 文档站 `url`、帮助链接 | 上游在线文档，内容与本仓库一致，删掉会让帮助链接 404 |
| 5 | `try.karakeep.app` / `try.karakeep.com`（40 处） | 文档"在线体验"章节 | 上游公共 demo 环境，账号密码写在同一段落里 |
| 6 | `chromewebstore.google.com/detail/karakeep/...`（17 处） | 安装文档 | Google 商店里上游发布的应用，我们未发布 |
| 7 | `addons.mozilla.org/.../karakeep/`（18 处） | 安装文档 | 同上，AMO 上游条目 |
| 8 | `apps.apple.com/.../karakeep-app/id6479258022`（34 处） | 落地页、文档 | App Store 上游应用；`karakeep-app` 是苹果侧的应用 slug，不是我们的 |
| 9 | `clawhub.ai/karakeep/karakeep-app`、`skills.sh/karakeep-app/...`（14 处） | 落地页技能市场 | 第三方索引平台里的上游条目，改路径即 404 |
| 10 | `forums.unraid.net`、`apps.truenas.com`、`aur.archlinux.org`（21 处） | 社区安装文档 | 第三方社区打包的上游应用页面 |
| 11 | `img.shields.io`、`api.github.com/repos/karakeep-app/karakeep`、`star-history.com` | README 徽章 | 徽章数据源指向上游仓库；我们从上游 fork，星标/版本本就该显示上游 |
| 12 | `api.karakeep.dev` / `status.karakeep.dev` | 状态页链接 | 上游服务状态页 |
| 13 | `LICENSE` 全文 | 仓库根 | MIT 许可证要求保留原始版权声明，**不可改写** |

> 另有 3 处"假域名"是本仓库自己的东西，已按品牌改名：`karakeep.invalid`（扩展 content-script 的哨兵 host，永远不发起真实请求）→ `vaultdock.invalid`；`karakeep.example.com`、`your-karakeep-instance.com`、`karakeep.test`、`karakeep.mydomain.com` → 对应 `vaultdock.*`。

### 4.1 反向处理：被误替换后修正回来的地方

全局替换会把"别人的仓库"改成"我们的仓库"，这几处已手工纠正：

| 位置 | 替换结果 | 修正为 | 原因 |
|---|---|---|---|
| `docs/docusaurus.config.ts` | `organizationName: "vaultdock-app"` | `"lzc452"` | GitHub Pages 部署路径必须指向真实归属 |
| 同上 | `projectName: "vaultdock"` | `"personal_vault"` | 同上 |
| 同上 | `editUrl` → `vaultdock-app/vaultdock` | `lzc452/personal_vault/tree/main/docs/` | "编辑此页"要能打开真实文件 |
| `docs/**/07-agentic-skills.md` 等 | `npx skills add vaultdock-app/vaultdock` | `npx skills add lzc452/personal_vault` | 该仓库不存在，命令会失败 |
| `docker/Dockerfile:201` | `vaultdock-app/vaultdock#2758` | `karakeep-app/karakeep#2758` | 注释引用的是上游真实 issue |

---

## 五、验证结果

> 本节内容以实际执行输出为准，见下方"实测记录"。

### 5.1 静态检查

| 项 | 方法 | 结果 |
|---|---|---|
| 包作用域残留 | `git grep "@karakeep/"` | 0 |
| 环境变量残留 | `git grep "KARAKEEP_"` | 0 |
| 镜像引用残留 | `git grep "ghcr.io/karakeep-app"` | 0 |
| 文件/目录名残留 | `find . -iname "*karakeep*"` | 0（外部链接除外） |
| 剩余 karakeep 出现位置 | 脚本分类 | 全部落在外部 URL 或保留注释内 |
| 被 URL 保护规则误伤的标识符 | 二次扫描 | 发现 2 类共 7 处并修正（`${karakeepPort}`、`${KARAKEEP_PORT}`） |

### 5.2 实测记录

环境：Windows 11 + Node 22.22.2 + pnpm 11.28.9（`packageManager` 指定版本）+ npmmirror 源。

| 步骤 | 命令 | 结果 |
|---|---|---|
| 依赖安装 | `pnpm install` | ✅ 解析 2916 个包、下载 2631 个、链接 2882 个，耗时 21m49s；`re2`/`swc`/`esbuild` 原生模块全部编译成功 |
| 类型检查 | `pnpm typecheck`（turbo） | ✅ **22/22 任务通过**，含 web、mobile、browser-extension、workers、docs、landing |
| 构建 | `pnpm exec turbo build` | ✅ **9/9 有产出的任务通过**，耗时 2m34s（web 的 Next 路由表、扩展的 `dist/`、文档站静态文件均生成） |
| 运行冒烟 | `next start` + `curl /api/health` | ✅ `200 {"status":"ok","message":"Web app is working"}` |
| 品牌落地 | `curl /signin` | ✅ `<title>VaultDock</title>`，页面内 `VaultDock` 出现 8 次、`Karakeep` 0 次 |
| 扩展产物 | `dist/manifest.json` | ✅ `name: VaultDock`、`gecko.id: addon@vaultdock.app` |

未覆盖的部分（如实说明）：

- **移动端未执行 `expo export`**：`typecheck` 已通过，但打包需要 Expo/Android 工具链，本轮未验证。
- **Docker 镜像未实际构建**：`ghcr.io/lzc452/vaultdock*` 尚未发布，`docker build` 需要数 GB 基础镜像与较长时间，本轮只验证了源码级构建。
- **e2e 测试未跑**：需要 Docker 拉起 web + chrome + meili，与本机 Docker 环境未验证。

---

## 六、开发须知

1. **升级上游**：本仓库是 fork，建议 `git remote add upstream https://github.com/karakeep-app/karakeep.git`，每次 merge 后重跑一次品牌替换，或维护一份替换脚本（`rename_brand.py` 可由提交历史还原）。
2. **镜像**：`ghcr.io/lzc452/vaultdock*` 目前**并未发布**。要跑容器，要么用 `docker build -f docker/Dockerfile` 本地构建，要么把 compose 里的 `image:` 改回官方 `ghcr.io/karakeep-app/karakeep:release`（功能等价，但界面是 Karakeep 品牌）。
3. **环境变量改了名**：已有的部署配置（`.env`、compose、systemd）必须同步从 `KARAKEEP_*` 换成 `VAULTDOCK_*`，否则会静默用默认值。
4. **监控指标改了名**：`karakeep_*` → `vaultdock_*`，已有 Grafana 面板/告警规则需要同步改查询。
5. **浏览器扩展**：`addon@karakeep.app` → `addon@vaultdock.app`，扩展 ID 变化，已装用户需要重新加载；本地 `chrome.storage.sync` 里的设置不会丢（同 profile 同扩展目录）。

---

## 七、镜像发布与部署（2026-11-27 落地）

### 7.1 镜像已发布

`.github/workflows/docker.yml` 每次 push 到 main 自动构建 amd64 + arm64 并合并 manifest：

| 镜像 | 说明 |
|---|---|
| `ghcr.io/lzc452/vaultdock:latest` | aio 镜像（web + workers + s6），**生产在用** |
| `ghcr.io/lzc452/vaultdock-web` / `-workers` / `-cli` / `-mcp` | 拆分镜像 |
| `ghcr.io/lzc452/vaultdock-build-cache` | BuildKit 缓存 |

改动要点：

- 登录改用 `github.token`（fork 没有上游的 `GHCR_GITHUB_PAT` 这个 secret，原工作流每次 18 秒就失败）
- 去掉 `ghcr.io/hoarder-app/*` 上游别名（本仓库无推送权限，会把整个 job 拖挂）
- 镜像 label `org.opencontainers.image.source` 指向本仓库
- `docker-compose.yml` 保留 pull 语义，同时加 `build` 段：镜像还没发布时 `docker compose up -d --build` 直接本地构建，不用改配置

> **chrome 镜像没有 `:release` tag**：`chrome.yml` 按 Chrome 版本号打 tag。服务器上继续复用官方 `karakeep-app/karakeep-chrome:release`——它只是无头浏览器，不涉及产品品牌。

### 7.2 线上实例已切换

`vault.appdockai.cn` 从官方 Karakeep 镜像切到 VaultDock，**数据卷未动**：

| 项 | 改前 | 改后 |
|---|---|---|
| web 镜像 | `ghcr.nju.edu.cn/karakeep-app/karakeep:release` | `ghcr.nju.edu.cn/lzc452/vaultdock:latest` |
| 容器名 | `karakeep-web` / `karakeep-chrome` | `vaultdock-web` / `vaultdock-chrome` |
| `.env` | 含 `KARAKEEP_VERSION` | 该变量已删除（compose 里固定 tag） |
| 数据卷 | `karakeep_data` | **不变**（改名会挂到空卷，等于丢数据） |
| 部署目录 | `/opt/karakeep` | **不变**（compose project 名由目录推导，改名同样会换卷） |

验证：`/api/health` → 200；`/signin` → `<title>VaultDock</title>`，页面内 VaultDock ×8、Karakeep ×0；公网 `https://vault.appdockai.cn/signin` 同样 200；书签数 62 条、归档 5 条，与切换前一致；采集器 dry-run 仍能拉到 62 条。

回滚：

```bash
cd /opt/karakeep
cp backup-20261127-153406/docker-compose.yml backup-20261127-153406/.env ./
docker compose up -d
```

### 7.3 e2e

- 三个服务各自使用独立默认镜像名（共用同一个 tag 会让 `docker compose build web web-remote sandbox` 并发写同一个 tag，报 `already exists`）
- 需要复用已发布镜像时指定 `VAULTDOCK_IMAGE`，三个服务会指向同一镜像，compose 直接复用、不再构建：
  ```bash
  cd packages/e2e_tests
  VAULTDOCK_IMAGE=ghcr.io/lzc452/vaultdock:latest docker compose up -d   # 注意：不要再加 build
  ```
- 本机 Docker 不可用（Rancher 权限被拒），服务器访问不到 GitHub/npm，跑不了测试栈构建，所以 e2e 由 GitHub Actions 的 `tests` job 执行。

**最终结果：CI 全绿，e2e `32/32` 测试文件通过（235s）。**

过程中修掉两个问题：

| 问题 | 现象 | 根因 | 处理 |
|---|---|---|---|
| PDF fixture 未跟随改名 | `expected 'Karakeep asset summarization…' to contain 'VaultDock…'`（31/32 通过） | `fixtures/test-with-text.pdf` 是二进制，重命名脚本跳过；但测试断言已改 | 按原结构重新生成最小合法 PDF（`/Length`、xref 偏移全对），并用 pdfjs 验证抽取结果 |
| e2e 三服务共用镜像名 | `image "docker.io/library/vaultdock-aio:e2e": already exists` | 三个服务并发构建同一个 tag | 改为每个服务独立默认 tag，`VAULTDOCK_IMAGE` 仍可统一覆盖 |

> 第二个问题是我自己引入的，CI 直接拦下了——这也说明把 e2e 放进 CI 是有价值的：本地跑不了的东西，不能靠"看起来对"。

---

## 八、品牌视觉（Logo）替换

### 8.1 源与几何

新标识（圆环 + 竖针 + 红点 + 底部横条）在仓库里**没有矢量源**，只有位图。按设计稿实测比例重建为 SVG，几何写在 `scripts/brand/brand-kit.mjs`：

| 元素 | viewBox 单位（1 单位 = 环外径 1/279） |
|---|---|
| 圆环 | 外径 279、线宽 41 |
| 竖针 | 宽 32（环内顶 → 环心） |
| 圆点 | φ80（环心） |
| 横条 | 150 × 32、圆角 16、与环底间距 32 |
| 组合稿 | 图标 80×96、文字 499×68、间距 52（从 800×760 设计稿像素实测） |

配色：墨黑 `#14130F`、暖白 `#F7F6F2`、砖红 `#C8452E`。

文字标用 **Inter 900** 转曲（与原稿字形最接近的一档，宽度比原稿窄约 3%，用字距补足）。

### 8.2 产物与覆盖范围

`node scripts/brand/build-assets.mjs` 一次写 26 个文件：

| 位置 | 文件 |
|---|---|
| `apps/web/public/` | `favicon.svg`、`favicon.ico`（16/32/48）、`icons/vaultdock-full.svg`、`icons/vaultdock-text.svg` |
| `apps/landing/public/` | `favicon.svg`、`favicon.ico`、`icons/logo-{full,icon,text}.svg`、`icons/vaultdock-{full,text}.svg`、`icons/{icon,apple-icon}.png` |
| `docs/static/img/` | `logo-full.svg`、`logo-full-white.svg`、`logo.png`、`favicon.ico` |
| `apps/browser-extension/public/` | `logo-{16,48,128}{,-darkmode}.png`、`logo-full.png`、`logo-full-white.png`、`logo.png` |

`apps/web/components/VaultDockIcon.tsx` 只是 `import` 那个 SVG，**替换资源不需要改组件代码**；Fill 写在 SVG 根节点，页面上的 `fill-foreground` 类仍可覆盖。

### 8.3 小尺寸例外

16px 用另一套光学几何（环更细、省略竖针、圆点略放大、横条加高）：等比缩放会让四个元素糊成一团。仅 `logo-16*.png` 与 favicon 的 16px 条目使用，48/128 与网页仍用标准几何。

### 8.4 已知限制

- 文字标是**重建**而非原稿导出，字形与原设计存在细微差异（笔画端点、个别字母开口）。拿到官方矢量后替换 `scripts/brand/brand-kit.mjs` 的 `lockupSvg` 即可。
- `docs/static/img/logo-full.svg` 与 landing 的版本是**写死墨色**的（这些地方不在运行时切主题）；Web 端用的那份是 `currentColor`。

---

## 九、镜像分发与部署（阿里云 ACR，2026-12-01）

### 9.1 为什么放弃 ghcr 直连

服务器在 `cn-guangzhou`，实测网络情况：

| 目标 | 结果 |
|---|---|
| `ghcr.io` | 不可达（TLS 握手超时） |
| `ghcr.m.daocloud.io` | 可达但只放行白名单，报「这镜像不在白名单」 |
| `ghcr.1ms.run` | 跳转到 Cloudflare 域名，服务器访问不到 |
| `ghcr.nju.edu.cn` | 可达，但**对冷层反复超时**：`net/http: timeout awaiting response headers`，连续重试 15 次、每次卡在不同 blob 上 |

镜像约 470 MB / 11 层，只要有一层拉不下来就整次失败。结论：**镜像必须推到一个国内稳定可达的私有仓库**，公共镜像站不可依赖。

### 9.2 ACR 一次性配置

1. **地域必须与 ECS 一致**（本次是 `cn-guangzhou`）。跨地域也能用，但走公网、慢、计流量费。
2. 开通**个人版**，建命名空间（本次 `vaultdock`，私有）。代码源不用绑——镜像由 GitHub Actions 从外部推送。
3. 仓库地址是**新版个人版格式**，带实例 ID：

```
公网  crpi-<实例ID>.cn-guangzhou.personal.cr.aliyuncs.com
内网  crpi-<实例ID>-vpc.cn-guangzhou.personal.cr.aliyuncs.com   # 同地域 ECS 用这个
```

4. 设「固定密码」。**注意：新版个人版设完之后页面仍显示「设置固定密码」，不会变成「已设置」**，看起来像没生效。判断标准只有一条：

```bash
printf '%s' "$PASSWORD" | docker login <registry> -u <username> --password-stdin
```

### 9.3 GitHub 侧配置

| 类型 | 名称 | 说明 |
|---|---|---|
| variable | `ACR_ENABLED` | 总开关，`true` 才跑 acr 任务 |
| variable | `ACR_REGISTRY` | 公网域名（CI 在 GitHub 上跑，用公网） |
| variable | `ACR_NAMESPACE` | `vaultdock` |
| secret | `ACR_USERNAME` | 个人版是 `dt_<数字>` 或账号全名 |
| secret | `ACR_PASSWORD` | 上面那个固定密码 |

```bash
gh variable set ACR_REGISTRY  --body "crpi-xxxx.cn-guangzhou.personal.cr.aliyuncs.com"
gh variable set ACR_NAMESPACE --body "vaultdock"
gh secret   set ACR_USERNAME  --body "dt_xxxx"
gh secret   set ACR_PASSWORD  --body "****"
gh variable set ACR_ENABLED   --body "true"    # 最后再开
```

`ACR_ENABLED` 是刻意加的总开关：registry 变量是显式的，如果只按它判断，凭据没配好时每次 push 都会把 acr 任务弄红。

### 9.4 坑：ACR 个人版不接受 attestation 清单

第一次同步 5 个镜像全部失败：

```
denied: unknown manifest class for application/vnd.oci.empty.v1+json
```

构建带 `sbom: true`（以及默认 provenance）时，镜像索引里会附加 attestation 清单，ACR 个人版不认这个 media type。

定位方法（不用等 CI，10 秒就能确认）：在服务器上推一个 `scratch` 空镜像做对照——

```bash
cd /tmp && echo ok > hello
printf 'FROM scratch\nCOPY hello /hello\n' > Dockerfile
docker build -t <registry>/<ns>/ping:test .      # buildx：失败
docker push <registry>/<ns>/ping:test            # denied: unknown manifest class
DOCKER_BUILDKIT=0 docker build -t <registry>/<ns>/ping:test2 .
docker push <registry>/<ns>/ping:test2           # 成功
```

解法：`.github/workflows/docker.yml` 的构建步骤关掉附件——

```yaml
          push: true
          sbom: false
          provenance: false
```

代价是 ghcr 上的镜像不再带 SBOM/来源证明。对自建自用影响很小，换来的是 ACR 能收、索引里只剩 amd64/arm64 两个平台清单。

### 9.5 工作流结构

```
build (amd64 + arm64，各自 push 到 ghcr)
  └─ manifest（把 <tag>-amd64/-arm64 合并成多架构 index）
       └─ acr（buildx imagetools create 直接复制 index 到 ACR，不重新构建）
```

`acr` 是 matrix job，五个镜像（`vaultdock` / `-web` / `-workers` / `-cli` / `-mcp`）并行复制。

### 9.6 部署脚本

`scripts/deploy/deploy_image.sh <image-ref>`，服务器上执行：

```bash
bash deploy_image.sh crpi-xxxx-vpc.cn-guangzhou.personal.cr.aliyuncs.com/vaultdock/vaultdock:latest
```

脚本做的事，按顺序：

| 步骤 | 内容 | 为什么 |
|---|---|---|
| 1 | 备份 compose 与 .env 到 `/opt/karakeep/backup-<时间戳>/` | 出问题一条命令回滚 |
| 2 | 只替换 web 的 `image:` 行 | 用 regex 定位 vaultdock 镜像行，找不到就中止，不会误改 chrome/meili |
| 3 | `docker pull` | 失败即停，不动线上 |
| 4 | `docker compose up -d web` | **只重建 web**，chrome/meilisearch 不动 |
| 5 | 轮询 `/api/health` 30 次 | 起不来直接打印回滚命令 |
| 6 | 核验 logo `viewBox` 与扩展包可下载 | 这两项能同时反映「镜像真的换了」和「静态资源没丢」 |

**两条硬约束，改脚本时别踩：**

- **不要改部署目录名**（`/opt/karakeep`）和**数据卷名**（`karakeep_data`）。compose 的 project 名由目录推导，改名会挂到一个新的空卷上，等于丢数据。品牌切换时只改了容器名，目录和卷故意保留。
- **不要用 `docker compose down`**。会连带停掉 meilisearch 与 chrome，且 `down` 默认保留卷但容易误加 `-v`。

### 9.7 部署前置：ACR 登录

私有仓库要先登录，凭据会持久化在 `~/.docker/config.json`（root），一次即可：

```bash
printf '%s' "$PASSWORD" | docker login <registry-vpc> -u <username> --password-stdin
```

### 9.8 部署后核验清单

```bash
curl -s http://127.0.0.1:3000/api/health                       # {"status":"ok"}
curl -s http://127.0.0.1:3000/signin | grep -o 'viewBox="0 0 [0-9.]* [0-9.]*"'   # 0 0 2298.5 343
curl -s -o /tmp/e.zip -w '%{http_code} %{size_download}\n' \
  http://127.0.0.1:3000/downloads/vaultdock-extension.zip      # 200 489345
```

菜单类改动（隐藏项、下载入口）无法用 HTML 验证——都在登录态之后才渲染。实测走浏览器的可见 DOM：

- `/settings` 侧栏逐项核对（RSS/规则/网络钩子应缺席，API 密钥应在场）
- 用户菜单需先点头像触发 Radix 下拉，再读一次 DOM；「键盘快捷键」只在 `/dashboard/bookmarks` 的网格分支里出现，**必须在书签页测**才有效
