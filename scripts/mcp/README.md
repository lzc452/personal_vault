# 在任意 Agent 里接入 VaultDock MCP

给本地第三方 Agent（Claude Desktop / Cursor / VS Code / CodeBuddy / Cherry Studio …）用的接入模板。

官方文档里的 `npx @vaultdock/mcp` **用不了**：这个包是本仓库的 workspace 包，没发到 npm（`npm view @vaultdock/mcp` → 404）。下面给的都是实测能跑的写法。

## 一、先准备两个值

| 值 | 从哪来 |
|---|---|
| 地址 | 你的实例根地址，**只写到域名**，例如 `https://vault.appdockai.cn`（不要带 `/api/v1`，代码会自己拼） |
| Key | 登录后在 `/settings/api-keys` 生成，形如 `sk-...` |

## 二、构建一次（之后不用再管）

```bash
pnpm --filter @vaultdock/mcp build
```

产出单文件 `apps/mcp/dist/index.js`（约 1.4 MB，已把依赖打进去），只依赖 Node 运行。

## 三、通用配置片段

`scripts/mcp/vaultdock-mcp.template.json` 就是这段，改两处即可：

```json
{
  "mcpServers": {
    "vaultdock": {
      "command": "node",
      "args": ["D:/studyspace/KaraKeep/vaultdock/apps/mcp/dist/index.js"],
      "env": {
        "VAULTDOCK_API_ADDR": "https://vault.appdockai.cn",
        "VAULTDOCK_API_KEY": "sk-你的key"
      }
    }
  }
}
```

两个容易写错的地方：

- **路径要绝对路径**，Windows 下 JSON 里用正斜杠 `D:/...` 最省事（反斜杠要写成 `\\`）
- **`VAULTDOCK_API_ADDR` 不要带 `/api/v1`**，带了会变成 `/api/v1/api/v1/bookmarks` → 404

## 四、各客户端放哪

| 客户端 | 配置文件 | 顶层键 | 备注 |
|---|---|---|---|
| Claude Desktop (Windows) | `%APPDATA%\Claude\claude_desktop_config.json` | `mcpServers` | 改完要完全退出再启动 |
| Claude Desktop (macOS) | `~/Library/Application Support/Claude/claude_desktop_config.json` | `mcpServers` | |
| Cursor | `.cursor/mcp.json`（项目）或 `~/.cursor/mcp.json`（全局） | `mcpServers` | 设置里能看到绿灯即连通 |
| VS Code (Copilot) | `.vscode/mcp.json` | **`servers`** | 键名不是 `mcpServers`，别抄错 |
| CodeBuddy / WorkBuddy | `~/.workbuddy/mcp.json` | `mcpServers` | 注意不是 `.mcp.json`；写完要在连接器页点「信任」 |
| Cherry Studio | 设置 → MCP 服务器 → 添加（粘贴 JSON） | `mcpServers` | |

VS Code 那份要额外加 `"type": "stdio"`：

```json
{
  "servers": {
    "vaultdock": {
      "type": "stdio",
      "command": "node",
      "args": ["D:/studyspace/KaraKeep/vaultdock/apps/mcp/dist/index.js"],
      "env": {
        "VAULTDOCK_API_ADDR": "https://vault.appdockai.cn",
        "VAULTDOCK_API_KEY": "sk-你的key"
      }
    }
  }
}
```

## 五、关于「自动任务」

**MCP 协议本身没有调度能力**，它只是请求/响应通道。定时这件事必须由宿主提供，两条路：

### 方式 A：定时器 + Agent CLI（能理解自然语言）

```bash
# Linux crontab：每天 08:30 整理一周前的未归档书签
30 8 * * * cd /opt/agent && ./agent run --mcp-config /opt/mcp/vaultdock.json \
  "搜索 7 天前创建且未归档的书签，按主题归类，把纯链接的加入 Reading 列表，输出摘要"
```

```powershell
# Windows 任务计划程序里执行的命令
node C:\agent\cli.js run --mcp-config C:\mcp\vaultdock.json "整理未归档书签"
```

三个必须注意的点：

1. 用**能非交互退出**的调用方式（headless / `-p` / 子命令），不要拉起交互界面
2. 任务结束确保进程退出，否则下次触发会堆积子进程
3. MCP 工具**没有事务**，重复执行会重复写入，幂等性得自己在提示词里约束（例如「已存在就跳过」）

### 方式 B：定时器直连 HTTP API（纯搬运类任务，更稳）

不需要 Agent，也不需要 MCP：

```bash
curl -s -X POST https://vault.appdockai.cn/api/v1/bookmarks \
  -H "Authorization: Bearer $VAULTDOCK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"type":"link","url":"https://example.com"}'
```

选择标准：

| 任务 | 选 |
|---|---|
| 需要判断「该不该存」「归到哪一类」 | 方式 A |
| 固定动作、输入输出明确（拉取 / 去重 / 批量入库） | 方式 B |

## 六、可用工具（29 个）

| 分组 | 工具 |
|---|---|
| 书签 | `search-bookmarks` `get-bookmark` `get-bookmark-content` `get-bookmark-lists` `create-bookmark` `update-bookmark` `delete-bookmark` |
| 列表 | `get-lists` `get-list` `get-list-bookmarks` `create-list` `update-list` `delete-list` `add-bookmark-to-list` `remove-bookmark-from-list` |
| 标签 | `get-tags` `get-tag` `get-tag-bookmarks` `update-tag` `delete-tag` `attach-tag-to-bookmark` `detach-tag-from-bookmark` |
| 高亮 | `list-highlights` `get-highlight` `get-bookmark-highlights` `create-highlight` `update-highlight` `delete-highlight` |
| 资源 | `get-asset` |

## 七、排障

| 现象 | 原因 | 处理 |
|---|---|---|
| 客户端看不到工具 | 子进程没起来 | 把 `command`+`args` 在终端里单独跑一遍，看 stderr |
| 工具调用返回 `Unauthorized` | Key 失效或贴错 | 自查：`curl -H "Authorization: Bearer $KEY" https://<addr>/api/v1/bookmarks?limit=1`；401 就去 `/settings/api-keys` 重建 |
| 404 | 地址带了 `/api/v1` | 只写域名 |
| Windows 下起不来 | JSON 反斜杠没转义 | 改成正斜杠 |
| 改了代码不生效 | 用的是 `dist/` 旧产物 | 重新 build，或改用源码直跑（见下） |

### 免构建的临时写法

调试 MCP 服务端本身时不想每次 build：

```json
{
  "command": "node",
  "args": ["--import", "tsx", "D:/studyspace/KaraKeep/vaultdock/apps/mcp/src/index.ts"],
  "cwd": "D:/studyspace/KaraKeep/vaultdock/apps/mcp"
}
```

需要仓库已 `pnpm install`。

## 八、冒烟验证

不装客户端也能确认这条路通：

```bash
printf '%s\n' \
 '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"probe","version":"0"}}}' \
 '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
 '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
 | VAULTDOCK_API_ADDR=https://vault.appdockai.cn VAULTDOCK_API_KEY=sk-xxxx \
   node apps/mcp/dist/index.js
```

预期看到 `"serverInfo":{"name":"VaultDock","version":"0.35.0"}` 和 29 个工具。
