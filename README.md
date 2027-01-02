# QQBot Notify · QQ 机器人消息通知网关

基于 **Cloudflare Workers + KV + Hono** 构建的轻量级 QQ 机器人消息通知与 **AI Agent 接入网关**。提供可视化 Web 管理控制台、多来源 Token 隔离鉴权、全链路发送审计、**MCP（标准 OAuth 2.1）** 与 **OpenAPI 3.1 自定义连接器**双协议支持，以及 HTTPS Webhook / 本地 WebSocket 双模式事件收集。

---

## 界面预览

| 系统总览（深色主题） | AI Agent 接入（MCP / OpenAPI） |
| :---: | :---: |
| ![系统总览](./docs/screenshots/overview.jpg) | ![AI Agent 接入](./docs/screenshots/agent-mcp.jpg) |

| OAuth 授权与申请记录 | 系统配置（浅色主题） |
| :---: | :---: |
| ![OAuth 授权与申请记录](./docs/screenshots/oauth-records.jpg) | ![系统配置（浅色主题）](./docs/screenshots/config-light.jpg) |

---

## 核心特性

- **Cloudflare Workers 原生部署**：通过 `wrangler.jsonc` 直接声明 Worker 入口（`src/index.ts`）与 `NOTIFY_KV` 绑定，并开启 `"keep_vars": true`，Git 自动部署不覆盖线上 Secret。
- **AI Agent 免脚本双模式接入**：
  - **MCP（Streamable HTTP · `/mcp`）**：内置 4 个标准工具（`list_targets`、`send_qq_message`、`upload_qq_media`、`get_recent_send_logs`）与 1 个目标资源（`qqbot://targets`），同时兼容 **标准 MCP OAuth 2.1**（RFC 9728 / RFC 8414 / RFC 7591 动态注册 + PKCE S256，原生适配 Gemini、Claude.ai）与 **静态 Bearer Token**（Cursor、Windsurf、Claude Code CLI、OpenAI Agents SDK）。
  - **OpenAPI 3.1 自定义连接器（`/openapi.json`）**：可直接导入 ChatGPT Actions、Dify、Coze、FastGPT、n8n 等平台，避免 Agent 编写脚本触发安全管控。
- **OAuth 授权管理与全流程审计**：
  - 控制台内置「OAuth 记录」页面，集中展示所有已授权的活跃 OAuth 连接，支持一键吊销单个连接。
  - 完整记录动态客户端注册、打开授权页、同意/拒绝授权、换取令牌、刷新令牌与吊销事件，支持多维筛选与清理。
- **来源授权 Token 与租户隔离**：为不同业务系统或 AI Agent 生成独立令牌（`qbn_...`），采用 SHA-256 哈希索引鉴权，支持备注、调用统计、随时启停与删除；通过 Token 或 OAuth 令牌查询日志时严格按来源隔离。
- **全场景 & 全消息类型支持**：
  - 场景：单聊 (`c2c`)、群聊 (`group`)、频道子频道 (`channel`)、频道私信 (`dms`)，支持直接传入 `targetRemark` 按备注名自动匹配目标。
  - 类型：纯文本 (`0`)、Markdown (`2`)、Ark (`3`)、Embed (`4`)、输入中状态 (`6`)、富媒体图片/视频/语音/文件 (`7`，支持 `file_info` 或 `url`/`file_data` 自动上传)、图文卡片 (`8`)、频道 `image`、内嵌键盘 `keyboard`、引用 `message_reference`、被动回复及 `extra` 透传。
- **安全与易用分离的配置与会话体系**：
  - **管理员密码 (`ADMIN_TOKEN`)**：仅通过环境变量 / Secret 配置，禁止在网页端修改；登录成功后自动签发 **7 天有效**的 `HttpOnly` 会话 Cookie，刷新页面无闪跳、免重复登录。
  - **QQ 凭证与运行参数**：`AppID`、`AppSecret`、API 域名、日志保留天数、`DRY_RUN` 模拟开关、`/bind` 自动回复开关与 WebSocket 订阅事件均在网页端可视化配置并即时生效。
- **双模式接收事件与 OpenID 自动收集**：
  - **HTTPS Webhook 模式**：内置 `POST /api/qq/webhook`（原生 Web Crypto Ed25519 验签与 `op=13` 自动校验），适配 Cloudflare 线上部署。
  - **WebSocket Gateway 模式**：内置零依赖 Node.js 桥接脚本（`npm run ws`），免内网穿透实时收消息。
  - 在 QQ 私聊或群里 `@机器人` 发送 `/bind 备注名`（如 `/bind 张三` 或 `/bind 告警群`），自动将备注名绑定到对应 OpenID。

---

## 项目结构

```text
qqbot-notify-cf/
├── docs/
│   └── screenshots/              # 控制台界面预览截图
│       ├── overview.jpg
│       ├── agent-mcp.jpg
│       ├── oauth-records.jpg
│       └── config-light.jpg
├── scripts/
│   └── qq-ws-bridge.mjs          # 零依赖 QQ WebSocket Gateway 桥接脚本
├── src/
│   ├── index.ts                  # Cloudflare Workers / Hono 主入口与路由装配
│   ├── server.ts                 # 本地 Node.js 预览服务入口（端口 3000 + MemoryKV）
│   ├── types.ts                  # 全局 TypeScript 类型定义
│   ├── middleware/
│   │   └── auth.ts               # 7 天签名会话、管理员鉴权、来源 Token / OAuth 鉴权、真实 IP 提取
│   ├── routes/
│   │   ├── admin.ts              # 登录/登出、总览、系统配置、Token/日志/目标/OAuth/WS 管理接口
│   │   ├── messages.ts           # /api/v1/messages/send、/media/upload、/targets、/logs
│   │   ├── mcp.ts                # /mcp Streamable HTTP JSON-RPC 2.0 服务端
│   │   ├── oauth.ts              # /.well-known/* 发现文档与 /oauth/* OAuth 2.1 授权服务器
│   │   ├── openapi.ts            # /openapi.json OpenAPI 3.1 自定义连接器规范
│   │   └── webhook.ts            # /api/qq/webhook (HTTPS Ed25519 验签)
│   ├── services/
│   │   ├── config-store.ts       # 系统配置 KV 读写与 ADMIN_TOKEN 常量时间校验
│   │   ├── event-handler.ts      # HTTPS/WebSocket 共用事件处理与 /bind 解析
│   │   ├── log-store.ts          # 发送审计日志反转时间戳倒序存储与多维筛选
│   │   ├── memory-kv.ts          # 本地预览用 KVNamespace 内存实现
│   │   ├── message-dispatcher.ts # REST 与 MCP 共用消息分发、备注名解析与审计落盘
│   │   ├── oauth-store.ts        # OAuth 动态客户端、PKCE 授权码、访问/刷新令牌与审计日志存储
│   │   ├── qq-client.ts          # QQ AccessToken 缓存刷新、消息发送、富媒体上传
│   │   ├── target-store.ts       # 目标 OpenID 存储与备注管理
│   │   └── token-store.ts        # 来源授权 Token CRUD 与使用统计
│   ├── ui/
│   │   └── console.ts            # 内置单页 Web 控制台（深浅双主题 + 交互式文档）
│   └── utils/
│       └── origin.ts             # 反代与 Workers 环境公网 Origin 解析
├── .dev.vars.example             # Wrangler 本地开发环境变量模板
├── .env.example                  # 通用环境变量模板
├── API.md                        # 业务系统、管理后台与 AI Agent 接口文档
├── wrangler.jsonc                # Cloudflare Workers 部署与 KV 绑定配置
├── package.json
├── tsconfig.json
└── README.md
```

---

## 前置准备

1. **Node.js 22+**（本地运行预览服务及原生 WebSocket 桥接脚本）。
2. **QQ 机器人凭证**：前往 [QQ 开放平台](https://q.qq.com) 创建机器人并获取 `AppID` 与 `AppSecret`。
3. **Cloudflare 账号**（Workers + KV 免费套餐即可运行）。

---

## 一、本地开发与调试指导

### 1. 安装依赖

```bash
npm install
```

### 2. 配置本地管理员密码

复制模板文件创建 `.dev.vars`（已在 `.gitignore` 中忽略，不会推送到 Git）：

```bash
# Windows PowerShell
Copy-Item .dev.vars.example .dev.vars

# macOS / Linux
cp .dev.vars.example .dev.vars
```

编辑 `.dev.vars`（仅需这 1 个环境变量，QQ 凭证直接在网页中配置）：

```env
ADMIN_TOKEN=dev-admin-token-123456
```

### 3. 启动本地开发服务

```bash
# 方式 A：轻量本地 Node.js 预览（端口 3000，内置内存 KV）
npm run dev

# 方式 B：Wrangler 本地模拟 Cloudflare Workers + 持久化本地 KV（端口 8787）
npm run dev:worker
```

### 4. 登录控制台并完成初始化

1. 浏览器打开 `http://127.0.0.1:3000`（或 `8787`），输入 `ADMIN_TOKEN` 登录（自动保持 7 天登录态）。
2. 进入左侧 **「系统配置」**：
   - 填写 `QQ AppID` 和 `QQ AppSecret`，点击 **「测试 QQ 凭证连通性」** 并保存；
   - 如暂不发送真实消息，可先勾选 **「开启全局 DRY_RUN 模拟模式」**。
3. 收集目标 OpenID（单聊 / 群聊）：
   - **本地 WebSocket 免穿透（推荐）**：新开终端运行 `npm run ws -- --token dev-admin-token-123456`，在 QQ 私聊或群内 `@机器人` 发送 `/bind 备注名` 即可自动入库。
   - **HTTPS Webhook**：部署到公网后，在 QQ 开放平台回调地址填入 `https://<你的域名>/api/qq/webhook`。
4. 在 **「来源 Token」** 生成令牌后，即可在 **「消息测试」**、**「AI Agent 接入」** 或 **「接口对接文档」** 中一键调试与复制配置。

---

## 二、Cloudflare Workers 生产部署指导

项目根目录已提供 `wrangler.jsonc`，声明了 Worker 名称 `qbot-notify`、入口 `src/index.ts`、`NOTIFY_KV` 命名空间绑定以及 `"keep_vars": true`。

### 方式 A：Cloudflare Dashboard Git 自动部署（Workers Builds）

1. 将代码推送到你的 GitHub 仓库（`.dev.vars` 已被 `.gitignore` 排除）。
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → 选择 **Workers** → **Import a repository**。
3. 选中仓库并确认配置：
   - **Build command**：`npm run build`（或留空）
   - **Deploy command**：`npx wrangler deploy`
4. 点击 **Save and Deploy**，Wrangler 会根据 `wrangler.jsonc` 自动构建并绑定 `NOTIFY_KV`。
5. 首次部署完成后，进入 Worker 的 **Settings → Variables and Secrets** → 点击 **Add**：
   - **Type**：选择 **Secret**
   - **Variable name**：`ADMIN_TOKEN`
   - **Value**：填入高强度管理员密码并保存部署。

### 方式 B：本地 CLI 一键部署

```bash
npm install
npx wrangler login
npx wrangler secret put ADMIN_TOKEN
npm run deploy
```

> 如需复用已有 KV 命名空间，可在 `wrangler.jsonc` 的 `kv_namespaces` 项中补充 `"id": "<你的 KV Namespace ID>"`。

---

## 三、Cloudflare WAF / Zero Trust 放行路径说明

若域名开启了 Cloudflare Access、Bot Fight Mode 或自定义 WAF 规则，请对以下路径配置 **Bypass / 放行**，确保 QQ 官方回调、业务系统与外部 AI Agent（如 Gemini / ChatGPT / Cursor）正常访问：

| 用途分类 | 需要放行的路径（Path） | 鉴权保护方式 |
| :--- | :--- | :--- |
| **QQ 官方 Webhook** | `/api/qq/webhook` | 原生 Ed25519 签名校验 |
| **业务系统 & OpenAPI 连接器** | `/openapi.json`、`/api/openapi.json`、`/api/v1/*` | 业务接口强制 `Bearer qbn_...` 校验 |
| **MCP 远程服务** | `/mcp` | 强制 `OAuth 2.1 Bearer` 或 `qbn_...` 校验 |
| **MCP OAuth 2.1 发现与注册** | `/.well-known/oauth-protected-resource`、`/.well-known/oauth-protected-resource/mcp`、`/.well-known/oauth-authorization-server`、`/.well-known/openid-configuration` | 公开元数据（RFC 9728 / 8414） |
| **MCP OAuth 2.1 授权与令牌** | `/oauth/register`、`/oauth/authorize`、`/oauth/token`、`/oauth/revoke` | PKCE (`S256`) + 人工授权确认页 + CSRF |
| **健康检查（可选）** | `/health` | 仅返回服务存活状态 |

> 管理后台页面（`/`）及 `/api/admin/*` 可继续保留在 Cloudflare Access 保护下；仅在使用外部浏览器完成 OAuth 授权跳转时需确保 `/oauth/authorize` 可访问。

---

## 四、第三方对接与常用命令

- **完整接口与 AI Agent 协议文档**：查看 [API.md](./API.md)。

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动本地 Node.js 预览服务（端口 `3000`，内置内存 KV） |
| `npm run dev:worker` | 使用 Wrangler 本地模拟 Cloudflare Workers + KV（端口 `8787`） |
| `npm run deploy` | 执行 `wrangler deploy` 部署至 Cloudflare Workers |
| `npm run ws -- --token <ADMIN_TOKEN>` | 启动本地 QQ WebSocket 网关桥接器（免穿透收消息） |
| `npm run typecheck` | 执行 TypeScript 类型检查 |
