# QQBot 消息通知系统 · 接口对接文档

本文档面向需要通过本网关向 QQ 单聊、群聊或频道推送消息的第三方业务系统，以及管理员自动化对接场景。

---

## 1. 接入准备

1. 向管理员申请所属业务系统的 **来源授权 Token**（格式通常为 `qbn_...`），网关将自动关联该 Token 对应的来源系统名称并记录请求 IP 与消息内容。
2. 获取接收目标的 **`scene`** 与 **`targetId`**：
   - `c2c`（单聊）：`user_openid`（非 QQ 号，需对方先添加机器人并与机器人交互后通过控制台「目标 OpenID」获取）
   - `group`（群聊）：`group_openid`（非 QQ 群号，需拉机器人入群并在群里 `@机器人` 后获取）
   - `channel`（频道子频道）：`channel_id`
   - `dms`（频道私信）：`guild_id`
   - 在 QQ 私聊或群 `@` 机器人发送 `/bind 备注名`，可为该 `openid` 绑定易辨认的名称。

---

## 2. 鉴权规范

所有业务发送接口均需在 HTTP Header 中携带来源授权 Token（二选一）：

```http
Authorization: Bearer <YOUR_SOURCE_TOKEN>
```
或
```http
X-Source-Token: <YOUR_SOURCE_TOKEN>
```

---

## 3. 统一消息发送接口

- **URL**：`POST {BASE_URL}/api/v1/messages/send`
- **Content-Type**：`application/json; charset=utf-8`

### 3.1 请求参数

| 字段 | 类型 | 必填 | 说明 |
| :--- | :--- | :---: | :--- |
| `scene` | string | 否* | 发送场景：`c2c` \| `group` \| `channel` \| `dms`（传入 `targetRemark` 自动匹配时可省略） |
| `targetId` | string | 否* | 目标 ID（`user_openid` / `group_openid` / `channel_id` / `guild_id`；与 `targetRemark` 二选一） |
| `targetRemark` | string | 否* | 已收集目标的备注名（如 `运维告警群`），网关自动匹配对应 `scene` 与 `targetId` |
| `msgType` | string \| number | 否 | 消息类型：`text`(0) / `markdown`(2) / `ark`(3) / `embed`(4) / `input_notify`(6) / `media`(7) / `card`(8)，省略时根据传入内容自动推断 |
| `content` | string | 按类型 | 纯文本内容（`msgType=text` 或频道文本） |
| `markdown` | object | 按类型 | Markdown 内容：`{ "content": "..." }` 或模板 `{ "custom_template_id": "...", "params": [...] }` |
| `ark` | object | 按类型 | Ark 模板卡片：`{ "template_id": 23, "kv": [...] }` |
| `embed` | object | 按类型 | Embed 卡片：`{ "title": "...", "description": "...", "prompt": "...", "fields": [...] }` |
| `media` | object | 按类型 | 富媒体对象（图片/视频/语音/文件）：<br>• 已有 `file_info`：`{ "file_info": "..." }`<br>• 自动上传并发送：`{ "file_type": 1~4, "url": "https://..." }` 或 `{ "file_type": 1~4, "file_data": "<base64>", "file_name": "a.pdf" }` |
| `card` | object | 按类型 | 图文卡片消息（`msg_type=8`） |
| `input_notify` | object | 按类型 | 输入中状态（`msg_type=6`）：`{ "input_type": 1, "input_second": 5 }` |
| `image` | string | 按类型 | 频道 / 频道私信图片公网 URL |
| `keyboard` | object | 否 | 内嵌交互按钮键盘（支持模板 `{ "id": "..." }` 或自定义 `{ "content": { "rows": [...] } }`） |
| `message_reference` | object | 否 | 引用消息：`{ "message_id": "..." }` |
| `msg_id` | string | 否 | 被动回复的消息 ID（60 分钟内有效，不消耗主动消息配额） |
| `event_id` | string | 否 | 被动回复的事件 ID（与 `msg_id` 二选一） |
| `msg_seq` | number | 否 | 被动回复序号（同一 `msg_id` 多次回复需递增） |
| `extra` | object | 否 | 原样透传给 QQ OpenAPI 的任意扩展字段 |
| `dryRun` | boolean | 否 | 单次强制模拟开关，`true` 时不真正请求 QQ 但记录审计日志 |

> **富媒体 `file_type` 对照**：`1`=图片（jpg/png/gif/webp）、`2`=视频（mp4）、`3`=语音（silk/mp3/wav）、`4`=文件（任意格式）。

### 3.2 各消息类型请求示例

#### ① 纯文本消息（`text` / `0`）
```json
{
  "scene": "c2c",
  "targetId": "YOUR_USER_OPENID",
  "msgType": "text",
  "content": "【告警通知】支付服务响应超时，请尽快排查。"
}
```

#### ② Markdown 消息（`markdown` / `2`）+ 内嵌键盘
```json
{
  "scene": "group",
  "targetId": "YOUR_GROUP_OPENID",
  "msgType": "markdown",
  "markdown": {
    "content": "# 服务器告警\n- **节点**：prod-api-01\n- **CPU**：94%"
  },
  "keyboard": {
    "id": "YOUR_KEYBOARD_TEMPLATE_ID"
  }
}
```

#### ③ 富媒体消息（`media` / `7`，通过 URL 自动上传并发送）
```json
{
  "scene": "group",
  "targetId": "YOUR_GROUP_OPENID",
  "msgType": "media",
  "media": {
    "file_type": 1,
    "url": "https://example.com/monitor-chart.png"
  }
}
```

#### ④ Ark 模板消息（`ark` / `3`）
```json
{
  "scene": "group",
  "targetId": "YOUR_GROUP_OPENID",
  "msgType": "ark",
  "ark": {
    "template_id": 23,
    "kv": [
      { "key": "#DESC#", "value": "版本发布完成" },
      { "key": "#PROMPT#", "value": "v2.1.0 已上线" }
    ]
  }
}
```

#### ⑤ Embed 结构化消息（`embed` / `4`）
```json
{
  "scene": "c2c",
  "targetId": "YOUR_USER_OPENID",
  "msgType": "embed",
  "embed": {
    "title": "订单异常",
    "prompt": "订单 #20270101 支付回调失败",
    "fields": [
      { "name": "金额：199.00 元" },
      { "name": "重试次数：3" }
    ]
  }
}
```

#### ⑥ 图文卡片（`card` / `8`）与输入状态（`input_notify` / `6`）
```json
{
  "scene": "c2c",
  "targetId": "YOUR_USER_OPENID",
  "msgType": "card",
  "card": {
    "title": "日报推送",
    "description": "今日新增注册用户 128 人"
  }
}
```

#### ⑦ 频道消息（`channel` / `dms`）
```json
{
  "scene": "channel",
  "targetId": "YOUR_CHANNEL_ID",
  "content": "公告：系统将于今晚 23:00 维护",
  "image": "https://example.com/notice.png"
}
```

### 3.3 响应结构

**成功响应 (`HTTP 200`)**：
```json
{
  "ok": true,
  "logId": "uuid",
  "logKey": "log:8201210874647:uuid",
  "sourceName": "监控告警系统",
  "ip": "203.0.113.10",
  "status": "success",
  "dryRun": false,
  "durationMs": 312,
  "qqEndpoint": "/v2/users/YOUR_USER_OPENID/messages",
  "qqPayload": { "msg_type": 0, "content": "..." },
  "qqResponse": { "id": "qq_msg_id", "timestamp": 1735718400 }
}
```

**失败响应 (`HTTP 4xx / 5xx`)**：
```json
{
  "ok": false,
  "logId": "uuid",
  "logKey": "log:...",
  "sourceName": "监控告警系统",
  "ip": "203.0.113.10",
  "status": "failed",
  "error": "具体错误原因",
  "qqResponse": { "code": 11255, "err_code": 40011028, "message": "..." }
}
```

---

## 4. 富媒体预上传接口（可选）

若需先上传媒体获取 `file_info` 以便复用发送：

- **URL**：`POST {BASE_URL}/api/v1/media/upload`
- **请求体**：
```json
{
  "scene": "group",
  "targetId": "YOUR_GROUP_OPENID",
  "file_type": 1,
  "url": "https://example.com/pic.png",
  "srv_send_msg": false
}
```
- **返回**：`data.file_info` 可直接填入 `/api/v1/messages/send` 的 `media.file_info`。

### 4.1 目标列表与自身日志查询接口（来源 Token 鉴权）

- **查询可用目标**：`GET {BASE_URL}/api/v1/targets?scene=group&keyword=告警`
  - 返回已收集的目标 OpenID、场景与备注名，便于业务系统或 AI Agent 动态发现接收方。
- **查询本来源最近发送日志**：`GET {BASE_URL}/api/v1/logs?limit=20&status=success`
  - 严格按当前来源 Token 隔离，仅返回该来源自身的最近推送结果。

---

## 5. 多语言调用示例

### cURL
```bash
curl -X POST "https://your-worker.workers.dev/api/v1/messages/send" \
  -H "Authorization: Bearer qbn_YOUR_SOURCE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "scene": "c2c",
    "targetId": "YOUR_USER_OPENID",
    "msgType": "text",
    "content": "Hello from cURL!"
  }'
```

### Node.js / JavaScript (fetch)
```javascript
const resp = await fetch('https://your-worker.workers.dev/api/v1/messages/send', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer qbn_YOUR_SOURCE_TOKEN',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    scene: 'group',
    targetId: 'YOUR_GROUP_OPENID',
    msgType: 'markdown',
    markdown: { content: '### 发布通知\n服务已部署完成' },
  }),
});
const result = await resp.json();
if (!result.ok) throw new Error(result.error);
```

### Python (`requests`)
```python
import requests

resp = requests.post(
    "https://your-worker.workers.dev/api/v1/messages/send",
    headers={
        "Authorization": "Bearer qbn_YOUR_SOURCE_TOKEN",
        "Content-Type": "application/json",
    },
    json={
        "scene": "c2c",
        "targetId": "YOUR_USER_OPENID",
        "msgType": "text",
        "content": "任务执行完成",
    },
    timeout=15,
)
print(resp.status_code, resp.json())
```

### Go (`net/http`)
```go
payload := []byte(`{"scene":"c2c","targetId":"YOUR_USER_OPENID","msgType":"text","content":"Go 告警通知"}`)
req, _ := http.NewRequest("POST", "https://your-worker.workers.dev/api/v1/messages/send", bytes.NewBuffer(payload))
req.Header.Set("Authorization", "Bearer qbn_YOUR_SOURCE_TOKEN")
req.Header.Set("Content-Type", "application/json")
resp, err := http.DefaultClient.Do(req)
```

---

## 6. 常见错误码排查

| HTTP 状态码 | 常见原因 | 处理建议 |
| :---: | :--- | :--- |
| `400` | JSON 格式错误、缺少 `scene`/`targetId` 或消息体为空 | 检查请求体必填字段 |
| `401` | 缺少来源 Token 或 Token 无效 | 检查 `Authorization: Bearer <token>` 或 `X-Source-Token` |
| `403` | 该来源 Token 已被管理员禁用 | 在控制台「来源 Token」重新启用 |
| `500` | 未在控制台配置 QQ 凭证、或获取 AccessToken 失败 | 进入控制台「系统配置」检查并点击「测试 QQ 凭证连通性」 |
| QQ 错误 `40011028` | `targetId` 填成了 QQ 号/群号，或用户未加好友 | 改用控制台「目标 OpenID」收集到的 `user_openid` / `group_openid` |
| QQ 错误 `304004` / `304036` | 使用了未申请权限的 Markdown/Ark 模板 | 在 QQ 开放平台后台申请对应模板权限，或改用纯文本/自定义 Markdown |

---

## 7. 管理后台接口（Admin API）

管理接口需携带管理员密钥：`Authorization: Bearer <ADMIN_TOKEN>`（或 `X-Admin-Token`）。

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| `GET` | `/api/auth/status` | 查询服务端是否已配置 `ADMIN_TOKEN` 环境变量及当前登录态（公开） |
| `POST` | `/api/auth/login` | 校验管理员密码并下发 7 天有效 `HttpOnly` 会话 Cookie（公开） |
| `POST` | `/api/auth/logout` | 清除当前管理会话 Cookie（公开） |
| `GET` | `/api/admin/overview` | 获取总览 KPI、场景分布、高频来源与近期推送记录 |
| `GET` / `PUT` | `/api/admin/config` | 读取 / 保存系统与 QQ 凭证配置 |
| `POST` | `/api/admin/config/test` | 测试 QQ `AppID` / `AppSecret` 连通性 |
| `GET` / `POST` | `/api/admin/tokens` | 查询 / 分配来源授权 Token |
| `GET` / `PATCH` / `DELETE` | `/api/admin/tokens/:id` | 查看完整 Token / 启停与修改 / 删除 |
| `GET` | `/api/admin/logs` | 分页与多条件筛选审计日志（`sourceName`/`ip`/`scene`/`status`/`keyword`） |
| `GET` / `DELETE` | `/api/admin/logs/:key` | 查看完整日志详情 / 删除单条日志 |
| `POST` | `/api/admin/logs/batch-delete` | 批量删除选中的发送审计日志（请求体 `{ "keys": [...] }`） |
| `POST` | `/api/admin/logs/clear` | 按筛选条件或全量清空发送审计日志 |
| `GET` | `/api/admin/targets` | 列出 Webhook / WebSocket 自动收集的目标 OpenID |
| `PATCH` / `DELETE` | `/api/admin/targets/:key` | 修改目标备注 / 删除目标 |
| `GET` | `/api/admin/ws/info` | 获取 WebSocket Gateway URL、AccessToken 与 `intents` |
| `POST` | `/api/admin/ws/heartbeat` | 上报 WebSocket 桥接器在线心跳状态 |
| `POST` | `/api/admin/ws/event` | 接收 WebSocket 转发的 QQ Dispatch 事件 |
| `GET` / `DELETE` | `/api/admin/oauth/grants` / `:grantId` | 查看活跃 OAuth 授权连接 / 吊销单个连接 |
| `GET` / `DELETE` | `/api/admin/oauth/logs` / `:key` | 筛选 OAuth 注册、授权与换取令牌审计记录 / 删除单条记录 |
| `POST` | `/api/admin/oauth/logs/batch-delete` | 批量删除选中的 OAuth 审计记录（请求体 `{ "keys": [...] }`） |
| `POST` | `/api/admin/oauth/logs/clear` | 按筛选条件或全量清空 OAuth 审计记录 |

---

## 8. AI Agent 免脚本接入（MCP / OpenAPI 自定义连接器）

为避免 AI Agent 通过编写并执行脚本调用接口而触发安全管控，系统原生同时提供 **MCP** 与 **OpenAPI 自定义连接器** 两种标准协议，均复用控制台分配的来源授权 Token（`Authorization: Bearer qbn_...` 或 `X-Source-Token`），用户可按所用的 Agent 平台自由选择：

### 8.1 方式 A：MCP（Model Context Protocol · Streamable HTTP）

- **端点**：`POST {BASE_URL}/mcp`（支持 JSON-RPC 2.0 单请求与批量请求，兼容协议版本 `2025-03-26` / `2024-11-05`）
- **鉴权方式（二选一，同时兼容）**：
  1. **标准 MCP OAuth 2.1（推荐用于 Gemini / Claude.ai 等远程平台）**：
     - 未携带令牌访问 `/mcp` 返回 `401` 与 RFC 9728 `WWW-Authenticate` 头
     - 自动发现端点：`GET /.well-known/oauth-protected-resource`（含 `/mcp` 后缀别名）、`GET /.well-known/oauth-authorization-server`（含 `/.well-known/openid-configuration` 别名）
     - 动态客户端注册：`POST /oauth/register`（RFC 7591）
     - PKCE (`S256`) 授权与令牌换取：`GET/POST /oauth/authorize`、`POST /oauth/token`、`POST /oauth/revoke`
     - 签发的 OAuth 令牌绑定至所选来源 Token，在控制台禁用该来源 Token 后立即失效
  2. **静态来源 Token（适用于 Cursor / Windsurf / Claude Code / SDK）**：`Authorization: Bearer <YOUR_SOURCE_TOKEN>`
- **内置工具（Tools）**：
  - `list_targets`：按场景或关键字查询已收集的 QQ 接收目标及备注名
  - `send_qq_message`：发送文本/Markdown/富媒体/卡片消息；支持直接传 `targetRemark` 按已绑定备注名自动匹配目标，无需记忆 OpenID
  - `upload_qq_media`：预上传媒体并获取可复用的 `file_info`
  - `get_recent_send_logs`：查询当前来源 Token 最近的发送审计记录（按 Token 严格隔离）
- **内置资源（Resources）**：`qqbot://targets`

### 8.2 方式 B：OpenAPI / 自定义连接器（Custom Connector）

- **Schema 地址（公开，OpenAPI 3.1.0）**：`GET {BASE_URL}/openapi.json`（别名：`GET {BASE_URL}/api/openapi.json`）
- **鉴权方式**：`BearerAuth`（`Authorization: Bearer <YOUR_SOURCE_TOKEN>`）
- **已声明的 Agent 业务接口**：
  - `GET /api/v1/targets`（`listTargets`）：查询可用目标与备注名
  - `POST /api/v1/messages/send`（`sendMessage`）：发送消息（新增支持 `targetRemark` 自动匹配）
  - `POST /api/v1/media/upload`（`uploadMedia`）：富媒体预上传
  - `GET /api/v1/logs`（`listRecentLogs`）：查询当前来源 Token 的最近发送记录

可在控制台左侧 **「AI Agent 接入」** 页面一键切换两种方式，复制对应客户端配置并在页面内直接点击连通性测试。

