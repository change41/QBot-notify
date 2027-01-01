# QQBot Notify · QQ 机器人消息通知网关

基于 **Cloudflare Pages Functions + KV + Hono** 构建的轻量级 QQ 机器人消息通知系统。**仓库无需 `wrangler.toml`**，代码托管在 GitHub，所有 KV 绑定、环境变量与域名配置均在 Cloudflare Dashboard 网页界面完成。

---

## 核心特性

- **零 `wrangler.toml` 配置**：通过 Cloudflare Pages Functions（`functions/[[path]].ts`）接入，直接关联 GitHub 仓库自动部署，所有绑定与环境变量均在 Cloudflare UI 操作且永不被代码推送覆盖。
- **来源授权 Token 管理**：为不同业务系统自动生成独立 Token（`qbn_...`），支持备注、启停、删除与 SHA-256 鉴权。
- **全屏发送审计日志**：自动记录每条通知的 **来源系统 + 请求真实 IP + 目标场景/ID + 消息类型 + 完整消息内容 + QQ 原始响应**，支持多维筛选、时间倒序分页与沉浸全屏浏览。
- **全场景 & 全消息类型支持**：
  - 场景：单聊 (`c2c`)、群聊 (`group`)、频道子频道 (`channel`)、频道私信 (`dms`)。
  - 消息类型：纯文本 (`0`)、Markdown (`2`)、Ark (`3`)、Embed (`4`)、输入中状态 (`6`)、富媒体图片/视频/语音/文件 (`7`，支持传 `file_info` 或传 `url`/`file_data` 自动上传)、图文卡片 (`8`)、频道 `image`、内嵌键盘 `keyboard`、引用 `message_reference`、被动回复参数与 `extra` 字段原样透传。
- **安全与易用分离的配置体系**：
  - **管理员密码 (`ADMIN_TOKEN`)**：严格通过环境变量控制，禁止在网页端修改。
  - **QQ 凭证与运行参数**：`AppID`、`AppSecret`、API 域名、日志保留天数、`DRY_RUN` 模拟开关、自动回复开关、WebSocket 订阅事件全部在内置 Web 控制台可视化配置并即时生效。
- **双模式接收事件与 OpenID 自动收集**：
  - **HTTPS Webhook 模式**：内置 `POST /api/qq/webhook`（原生 Web Crypto Ed25519 验签与 `op=13` 自动校验），适配 Cloudflare 线上部署。
  - **WebSocket Gateway 模式**：内置零依赖 Node.js 桥接脚本（`npm run ws`），适合本地开发或自有服务器免内网穿透实时收消息。
  - 在 QQ 私聊或群里 `@机器人` 发送 `/bind 备注名`（如 `/bind 张三-123456` 或 `/bind 告警群`），自动将名称绑定到对应 OpenID。

---

## 项目结构

```text
QQBot-ON-CF/
├── functions/
│   └── [[path]].ts               # Cloudflare Pages Functions 统一入口（桥接 Hono）
├── public/
│   └── robots.txt                # Pages 构建输出目录（不含 index.html，由根路由接管）
├── src/
│   ├── index.ts                  # Hono 应用与路由装配
│   ├── types.ts                  # 全局类型定义
│   ├── middleware/
│   │   └── auth.ts               # 管理员鉴权、来源 Token 鉴权、真实 IP 提取
│   ├── routes/
│   │   ├── admin.ts              # 登录认证、系统配置、Token/日志/目标/WS 管理接口
│   │   ├── messages.ts           # /api/v1/messages/send & /api/v1/media/upload
│   │   └── webhook.ts            # /api/qq/webhook (HTTPS Ed25519 验签)
│   ├── services/
│   │   ├── config-store.ts       # 系统配置 KV 读写与 ADMIN_TOKEN 校验
│   │   ├── event-handler.ts      # HTTPS/WebSocket 共用事件处理与 /bind 解析
│   │   ├── log-store.ts          # 审计日志反转时间戳倒序存储与筛选
│   │   ├── qq-client.ts          # QQ AccessToken 缓存刷新、消息发送、富媒体上传
│   │   ├── target-store.ts       # 自动收集目标 OpenID 存储
│   │   └── token-store.ts        # 来源授权 Token CRUD
│   └── ui/
│       └── console.ts            # 内置单页 Web 控制台（独立登录页 + 交互式文档）
├── scripts/
│   └── qq-ws-bridge.mjs          # 零依赖 QQ WebSocket Gateway 桥接脚本
├── .dev.vars.example             # 本地环境变量模板（仅 ADMIN_TOKEN）
├── API.md                        # 第三方系统接口对接文档
└── README.md
```

---

## 前置准备

1. **Node.js 22+**（本地调试及运行原生 WebSocket 桥接脚本）。
2. **QQ 机器人凭证**：前往 [QQ 开放平台](https://q.qq.com) 申请机器人并获取 `AppID` 与 `AppSecret`。
3. **GitHub 账号 + Cloudflare 账号**（免费套餐即可运行）。

---

## 一、本地开发与调试指导

### 1. 安装依赖

```bash
npm install
```

### 2. 配置本地管理员密码

复制模板文件创建 `.dev.vars`（已在 `.gitignore` 中忽略，不会推送到 GitHub）：

```bash
# Windows PowerShell
Copy-Item .dev.vars.example .dev.vars

# macOS / Linux
cp .dev.vars.example .dev.vars
```

编辑 `.dev.vars`（**仅需这 1 个环境变量**，QQ 凭证直接在网页中配置）：

```env
ADMIN_TOKEN=dev-admin-token-123456
```

### 3. 启动本地开发服务

```bash
npm run dev
```

底层执行 `wrangler pages dev public --kv NOTIFY_KV --port 8787`，自动模拟本地 KV 并加载 `.dev.vars`，访问地址：

```text
http://127.0.0.1:8787
```

### 4. 登录控制台并配置 QQ 凭证

1. 浏览器打开 `http://127.0.0.1:8787`，输入 `.dev.vars` 中的 `ADMIN_TOKEN` 登录。
2. 进入左侧 **「系统配置」**：
   - 填写你的 `QQ AppID` 和 `QQ AppSecret`；
   - 点击 **「测试 QQ 凭证连通性」** 验证能正常换取 AccessToken；
   - 点击 **「保存配置」** 即刻生效。
   - 如暂不发送真实消息，可先开启 **DRY_RUN 本地模拟模式** 进行联调。

### 5. 本地收集目标 OpenID（单聊 / 群聊）

QQ 官方出于隐私保护，发送消息必须使用 `user_openid` / `group_openid`（不能直接填 QQ 号/群号）。

#### 方式 A：WebSocket 免穿透模式（本地最推荐）

新开一个终端，在项目根目录执行：

```bash
npm run ws -- --token dev-admin-token-123456
```

- 终端出现 `鉴权成功 READY！... 开始实时监听 QQ 消息...` 即表示直连成功，**无需任何内网穿透**。
- 在 QQ 中私聊机器人或在群里 `@机器人` 发送任意消息（或发 `/bind 备注名`，例如 `/bind 我的QQ`），控制台 **「目标 OpenID」** 即可自动记录。

#### 方式 B：HTTPS Webhook 临时穿透模式

如需本地调试 HTTPS Webhook，可用 `cloudflared` / `ngrok` / `serveo` 将 `127.0.0.1:8787` 映射为公网 HTTPS 地址，在 QQ 开放平台回调配置中填入 `https://<临时域名>/api/qq/webhook`。

### 6. 分配来源 Token 与发送测试

1. 在 **「来源 Token」** 输入来源系统名称，点击 **「生成并分配 Token」**。
2. 在 **「消息测试」** 下拉选择刚创建的来源 Token 与目标 OpenID，选择任意消息类型发送测试。
3. 在 **「审计日志」** 查看完整记录（支持多维筛选、详情弹窗及右上角 **「沉浸全屏」**）。

---

## 二、Cloudflare 生产部署指导（GitHub + 全 UI 配置）

> 全程**无需 `wrangler.toml`**、**无需本地执行 `wrangler deploy`**，所有配置均在 Cloudflare Dashboard 网页界面操作。

### 第 1 步：推送代码到 GitHub

将本项目推送到你的 GitHub 仓库（确认 `.dev.vars` 未被提交，`.gitignore` 已自动排除）。

### 第 2 步：在 Cloudflare 创建 KV 命名空间

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)。
2. 左侧菜单进入 **Storage & Databases → KV**（或 **Workers & Pages → KV**）。
3. 点击 **Create a namespace**，名称填写 `NOTIFY_KV`（可自定义），点击创建。

### 第 3 步：创建 Cloudflare Pages 项目并关联 GitHub

1. 左侧菜单进入 **Workers & Pages** → 点击 **Create** → 切换到 **Pages** 标签页 → 选择 **Import an existing Git repository（Connect to Git）**。
2. 授权并选中你的 GitHub 仓库。
3. 填写构建配置（**关键配置如下**）：
   - **Project name**：自定义项目名（例如 `qqbot-notify`）
   - **Production branch**：`main`（与你的主分支一致）
   - **Framework preset**：`None`
   - **Build command**：**留空**（无需构建，Cloudflare Pages 自动编译 `functions/[[path]].ts`）
   - **Build output directory**：填写 `public`
4. 点击 **Save and Deploy** 完成首次部署。

### 第 4 步：在 Cloudflare UI 绑定 KV 与管理员密码

首次部署完成后，进入该 Pages 项目的 **Settings** 页面完成以下两项配置：

1. **绑定 KV 命名空间**：
   - 进入 **Settings → Bindings**（或 **Functions → KV namespace bindings**）→ 点击 **Add** → 选择 **KV namespace**。
   - **Variable name**（必须严格一致）：`NOTIFY_KV`
   - **KV namespace**：选择第 2 步创建的 KV 命名空间。
   - 点击 **Save**（注意选择 **Production** 环境，如需 Preview 预览环境也可同样绑定）。

2. **配置管理员登录密码环境变量**：
   - 进入 **Settings → Variables and Secrets**（或 **Environment variables**）→ 点击 **Add**。
   - **Type**：选择 **Secret**（加密存储）
   - **Variable name**：`ADMIN_TOKEN`
   - **Value**：填入你的高强度管理员密码
   - 点击 **Save**。

3. **触发一次重新部署使绑定生效**：
   - 进入项目的 **Deployments** 页面，点击最新一次部署右侧的 `...` → **Retry deployment**（重新部署后，后续每次向 GitHub `push` 代码都会自动部署，且**永久保留**上述 KV 和 Secret 配置）。

### 第 5 步：线上配置 QQ 凭证与 Webhook 回调

1. 打开你的 Pages 线上域名（`https://<项目名>.pages.dev`，或自定义域名），输入 `ADMIN_TOKEN` 登录控制台。
2. 进入 **「系统配置」**：填写 `QQ AppID` 与 `QQ AppSecret`，点击 **「测试 QQ 凭证连通性」** 验证通过后点击 **「保存配置」**。
3. 进入 **「目标 OpenID」**，复制 **方式一：HTTPS Webhook 模式** 的回调地址：
   ```text
   https://<你的线上域名>/api/qq/webhook
   ```
4. 登录 [QQ 开放平台](https://q.qq.com) → 进入你的机器人 → **开发设置 / 回调配置**：
   - 填入上述 HTTPS 回调地址；
   - 勾选需要订阅的事件（如单聊消息、群 `@` 消息、好友/入群事件）；
   - 点击保存（系统内置原生 Ed25519 验签，会自动通过 `op=13` 校验）。
5. （可选）绑定自定义域名：在 Pages 项目 → **Custom domains** 中添加自己的域名（建议在大陆访问环境下绑定自定义域名，避免 `*.pages.dev` 访问受限）。

---

## 三、第三方业务系统对接

- **完整接口文档**：查看 [API.md](./API.md)（含鉴权规范、全消息类型 JSON 示例、富媒体上传、`cURL / Node.js / Python / Go` 示例与错误码排查）。
- **控制台交互式文档**：登录控制台点击左侧 **「接口对接文档」**，可直接下拉代入已分配的来源 Token 与目标 OpenID，一键复制调用代码。

---

## 四、常见问题与注意事项

1. **为什么不能直接用 QQ 号或 QQ 群号发消息？**
   - QQ 官方机器人出于隐私保护不下发真实 QQ 号/群号，必须使用 `user_openid` / `group_openid`。
   - 可在 QQ 中对机器人发 `/bind 备注名`（如 `/bind 张三-123456` 或 `/bind 生产告警群`）或在控制台「目标 OpenID」手动改备注。
2. **部署到 Cloudflare 后遇到 QQ IP 白名单拦截怎么办？**
   - QQ 开放平台对部分服务端接口校验出口 IP 白名单，而 Cloudflare 出口 IP 不固定。
   - 如遇拦截，可用一台固定 IP 服务器对 `https://api.sgroup.qq.com` 做简单 HTTPS 反代，然后在控制台 **「系统配置 → QQ OpenAPI 基础域名」** 填入反代域名保存即可，无需改代码或重新部署。
3. **为什么线上用 HTTPS Webhook 而本地推荐 WebSocket？**
   - Cloudflare Pages Functions 为无状态短生命周期运行模型，HTTPS Webhook 零闲置成本、永不断线，天然适配线上；
   - 本地开发没有公网固定 HTTPS 域名时，运行 `npm run ws -- --token <ADMIN_TOKEN>` 即可免穿透直连 QQ Gateway。
4. **常用本地命令**

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动本地 Pages 开发服务（自动绑定本地 KV `NOTIFY_KV`，端口 `8787`） |
| `npm run ws -- --token <ADMIN_TOKEN>` | 启动本地 QQ WebSocket 网关桥接器（免穿透收消息） |
| `npm run typecheck` | 执行 TypeScript 类型检查（同时检查 `src/` 与 `functions/`） |
