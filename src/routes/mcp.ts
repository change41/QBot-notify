import { Hono } from 'hono';
import { requireSourceToken } from '../middleware/auth';
import { getSystemConfig } from '../services/config-store';
import { queryAuditLogs } from '../services/log-store';
import {
  dispatchMessageWithAudit,
  type ExtendedSendRequest,
  VALID_SCENES,
  validateExternalMediaUrl,
} from '../services/message-dispatcher';
import { uploadMedia } from '../services/qq-client';
import { listTargets } from '../services/target-store';
import type { AppBindings, AppVariables, SceneType, SourceTokenRecord } from '../types';

const MCP_SUPPORTED_VERSIONS = ['2025-03-26', '2024-11-05'] as const;
const SERVER_INFO = {
  name: 'qqbot-notify',
  version: '1.1.0',
};

const MCP_TOOLS = [
  {
    name: 'list_targets',
    description:
      '查询已收集的 QQ 接收目标列表（包含单聊 c2c、群聊 group、频道 channel/dms 及其备注名）。如果不确定目标的 targetId，请先调用此工具。',
    inputSchema: {
      type: 'object',
      properties: {
        scene: {
          type: 'string',
          enum: ['c2c', 'group', 'channel', 'dms'],
          description: '可选：按发送场景过滤',
        },
        keyword: {
          type: 'string',
          description: '可选：按备注名或 targetId 关键字模糊搜索',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'send_qq_message',
    description:
      '通过 QQ 机器人通知网关发送消息，并自动写入发送审计日志。支持直接传 targetId，或传 targetRemark 按已绑定备注名自动匹配目标。',
    inputSchema: {
      type: 'object',
      properties: {
        scene: {
          type: 'string',
          enum: ['c2c', 'group', 'channel', 'dms'],
          description: '发送场景（传 targetId 时必填；传 targetRemark 时可省略自动推断）',
        },
        targetId: {
          type: 'string',
          description: '目标 OpenID / Channel ID（与 targetRemark 二选一）',
        },
        targetRemark: {
          type: 'string',
          description: '已绑定的目标备注名（例如「运维告警群」），自动解析 scene 与 targetId',
        },
        msgType: {
          type: 'string',
          enum: ['text', 'markdown', 'ark', 'embed', 'input_notify', 'media', 'card'],
          description: '消息类型，默认根据传入字段自动推断',
        },
        content: {
          type: 'string',
          description: '纯文本消息内容',
        },
        markdown: {
          type: 'object',
          description: 'Markdown 消息对象，如 {"content": "### 告警\\n详情"}',
        },
        media: {
          type: 'object',
          description: '富媒体对象，如 {"file_type": 1, "url": "https://..."} 或 {"file_info": "..."}',
        },
        embed: {
          type: 'object',
          description: 'Embed 结构化卡片对象',
        },
        ark: {
          type: 'object',
          description: 'Ark 模板消息对象',
        },
        card: {
          type: 'object',
          description: '图文卡片对象',
        },
        image: {
          type: 'string',
          description: '频道 / 频道私信图片公网 URL',
        },
        dryRun: {
          type: 'boolean',
          description: '设为 true 时仅模拟发送并写入审计日志，不真实调用 QQ 接口',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'upload_qq_media',
    description: '预上传图片/视频/语音/文件至 QQ 开放平台，返回可用于 send_qq_message 的 file_info。',
    inputSchema: {
      type: 'object',
      required: ['scene', 'targetId', 'file_type', 'url'],
      properties: {
        scene: {
          type: 'string',
          enum: ['c2c', 'group'],
          description: '富媒体上传仅支持 c2c 或 group',
        },
        targetId: {
          type: 'string',
          description: '目标 user_openid 或 group_openid',
        },
        file_type: {
          type: 'integer',
          enum: [1, 2, 3, 4],
          description: '1=图片, 2=视频, 3=语音, 4=文件',
        },
        url: {
          type: 'string',
          description: '公网可访问的媒体 URL',
        },
        dryRun: {
          type: 'boolean',
          description: '是否模拟上传',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_recent_send_logs',
    description: '查询当前来源 Token 最近的发送审计日志与投递状态（严格隔离，仅返回本 Token 的发送记录）。',
    inputSchema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['success', 'failed'],
          description: '可选：按成功/失败筛选',
        },
        scene: {
          type: 'string',
          enum: ['c2c', 'group', 'channel', 'dms'],
          description: '可选：按场景筛选',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          description: '返回条数（默认 10，最大 50）',
        },
      },
      additionalProperties: false,
    },
  },
];

const MCP_RESOURCES = [
  {
    uri: 'qqbot://targets',
    name: 'QQ 通知接收目标列表',
    description: '当前已收集的单聊、群聊与频道 OpenID 列表及备注名',
    mimeType: 'application/json',
  },
];

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

function rpcResult(id: string | number | null | undefined, result: unknown) {
  return {
    jsonrpc: '2.0',
    id: id ?? null,
    result,
  };
}

function rpcError(id: string | number | null | undefined, code: number, message: string, data?: unknown) {
  return {
    jsonrpc: '2.0',
    id: id ?? null,
    error: data !== undefined ? { code, message, data } : { code, message },
  };
}

async function executeMcpTool(
  kv: AppBindings['NOTIFY_KV'],
  source: SourceTokenRecord,
  ip: string,
  toolName: string,
  args: Record<string, unknown>
): Promise<{ isError: boolean; payload: unknown }> {
  switch (toolName) {
    case 'list_targets': {
      const sceneFilter = typeof args.scene === 'string' ? args.scene.trim().toLowerCase() : '';
      const keyword = typeof args.keyword === 'string' ? args.keyword.trim().toLowerCase() : '';
      if (sceneFilter && !VALID_SCENES.includes(sceneFilter as SceneType)) {
        return { isError: true, payload: { ok: false, error: 'scene 必须为 c2c | group | channel | dms 之一' } };
      }

      const targets = await listTargets(kv);
      const filtered = targets.filter((t) => {
        if (sceneFilter && t.scene !== sceneFilter) return false;
        if (keyword) {
          const hay = `${t.remark} ${t.targetId} ${t.scene}`.toLowerCase();
          if (!hay.includes(keyword)) return false;
        }
        return true;
      });

      return {
        isError: false,
        payload: {
          ok: true,
          total: filtered.length,
          items: filtered.map((t) => ({
            scene: t.scene,
            targetId: t.targetId,
            remark: t.remark,
            lastSeenAt: t.lastSeenAt,
          })),
        },
      };
    }

    case 'send_qq_message': {
      const res = await dispatchMessageWithAudit(kv, source, ip, args as ExtendedSendRequest);
      const { httpStatus: _unused, ...clean } = res;
      return {
        isError: !res.ok,
        payload: clean,
      };
    }

    case 'upload_qq_media': {
      const scene = typeof args.scene === 'string' ? args.scene.trim() : '';
      const targetId = typeof args.targetId === 'string' ? args.targetId.trim() : '';
      const fileType = Number(args.file_type);
      const url = typeof args.url === 'string' ? args.url.trim() : '';
      const dryRun = args.dryRun === true;

      if (scene !== 'c2c' && scene !== 'group') {
        return { isError: true, payload: { ok: false, error: '富媒体上传仅支持 c2c 或 group 场景' } };
      }
      if (!targetId) {
        return { isError: true, payload: { ok: false, error: 'targetId 必填' } };
      }
      if (![1, 2, 3, 4].includes(fileType)) {
        return { isError: true, payload: { ok: false, error: 'file_type 必须为 1/2/3/4' } };
      }
      if (!url) {
        return { isError: true, payload: { ok: false, error: 'url 必填' } };
      }
      const urlErr = validateExternalMediaUrl(url);
      if (urlErr) {
        return { isError: true, payload: { ok: false, error: urlErr } };
      }

      const config = await getSystemConfig(kv);
      try {
        const uploaded = await uploadMedia(kv, config, {
          scene,
          targetId,
          file_type: fileType,
          url,
          srv_send_msg: false,
          dryRun,
        });
        return {
          isError: false,
          payload: {
            ok: true,
            dryRun: uploaded.dryRun,
            qqEndpoint: uploaded.endpoint,
            data: uploaded.data,
          },
        };
      } catch (err) {
        const typedErr = err as Error & { qqResponse?: unknown };
        return {
          isError: true,
          payload: {
            ok: false,
            error: typedErr.message || '富媒体上传失败',
            qqResponse: typedErr.qqResponse ?? null,
          },
        };
      }
    }

    case 'get_recent_send_logs': {
      const status = typeof args.status === 'string' ? args.status.trim().toLowerCase() : '';
      const scene = typeof args.scene === 'string' ? args.scene.trim().toLowerCase() : '';
      const limitRaw = Number(args.limit ?? 10);
      const limit = Number.isFinite(limitRaw) ? Math.min(50, Math.max(1, Math.floor(limitRaw))) : 10;

      const result = await queryAuditLogs(kv, {
        sourceId: source.id,
        status: status === 'success' || status === 'failed' ? status : undefined,
        scene: scene && VALID_SCENES.includes(scene as SceneType) ? scene : undefined,
        page: 1,
        pageSize: limit,
      });

      const ownLogs = result.items.map((item) => ({
        logId: item.logId,
        timestamp: item.timestamp,
        scene: item.scene,
        targetId: item.targetId,
        msgType: item.msgType,
        status: item.status,
        dryRun: item.dryRun,
        durationMs: item.durationMs,
        summary: item.summary,
        error: item.error,
      }));

      return {
        isError: false,
        payload: {
          ok: true,
          sourceName: source.name,
          total: ownLogs.length,
          items: ownLogs,
        },
      };
    }

    default:
      return { isError: true, payload: { ok: false, error: `未知的 MCP 工具: ${toolName}` } };
  }
}

async function handleSingleRpc(
  kv: AppBindings['NOTIFY_KV'],
  source: SourceTokenRecord,
  ip: string,
  req: JsonRpcRequest
): Promise<Record<string, unknown> | null> {
  if (!req || typeof req !== 'object' || req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    return rpcError(req?.id, -32600, 'Invalid JSON-RPC 2.0 Request');
  }

  const isNotification = req.id === undefined;
  const params = (req.params && typeof req.params === 'object' ? req.params : {}) as Record<
    string,
    unknown
  >;

  switch (req.method) {
    case 'initialize': {
      const requestedVersion =
        typeof params.protocolVersion === 'string' ? params.protocolVersion : MCP_SUPPORTED_VERSIONS[0];
      const protocolVersion = MCP_SUPPORTED_VERSIONS.includes(
        requestedVersion as (typeof MCP_SUPPORTED_VERSIONS)[number]
      )
        ? requestedVersion
        : MCP_SUPPORTED_VERSIONS[0];

      return rpcResult(req.id, {
        protocolVersion,
        capabilities: {
          tools: { listChanged: false },
          resources: { listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions:
          'QQBot Notify MCP 服务：可直接向 QQ 单聊/群聊/频道推送消息。发送前如不清楚 targetId，请先调用 list_targets 查询可用目标，或在 send_qq_message 中使用 targetRemark 按备注名匹配。',
      });
    }

    case 'notifications/initialized':
    case 'notifications/cancelled':
      return null;

    case 'ping':
      return rpcResult(req.id, {});

    case 'tools/list':
      return rpcResult(req.id, { tools: MCP_TOOLS });

    case 'tools/call': {
      const toolName = typeof params.name === 'string' ? params.name : '';
      const toolArgs =
        params.arguments && typeof params.arguments === 'object'
          ? (params.arguments as Record<string, unknown>)
          : {};
      if (!toolName) {
        return rpcError(req.id, -32602, 'Missing tool name');
      }
      const executed = await executeMcpTool(kv, source, ip, toolName, toolArgs);
      return rpcResult(req.id, {
        content: [
          {
            type: 'text',
            text: JSON.stringify(executed.payload, null, 2),
          },
        ],
        isError: executed.isError,
      });
    }

    case 'resources/list':
      return rpcResult(req.id, { resources: MCP_RESOURCES });

    case 'resources/read': {
      const uri = typeof params.uri === 'string' ? params.uri : '';
      if (uri !== 'qqbot://targets') {
        return rpcError(req.id, -32602, `Resource not found: ${uri}`);
      }
      const targets = await listTargets(kv);
      return rpcResult(req.id, {
        contents: [
          {
            uri: 'qqbot://targets',
            mimeType: 'application/json',
            text: JSON.stringify(
              targets.map((t) => ({
                scene: t.scene,
                targetId: t.targetId,
                remark: t.remark,
                lastSeenAt: t.lastSeenAt,
              })),
              null,
              2
            ),
          },
        ],
      });
    }

    default:
      if (isNotification) return null;
      return rpcError(req.id, -32601, `Method not found: ${req.method}`);
  }
}

export function createMcpRoutes() {
  const router = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

  router.options('/mcp', (c) => {
    c.header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    c.header('Access-Control-Allow-Headers', 'Authorization, X-Source-Token, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id');
    c.header('Access-Control-Expose-Headers', 'WWW-Authenticate, Mcp-Session-Id');
    return c.body(null, 204);
  });

  router.use('/mcp', requireSourceToken);

  router.get('/mcp', (c) => {
    return c.json(
      {
        ok: false,
        error: 'QQBot Notify MCP Server 使用 Streamable HTTP (POST JSON-RPC 2.0)，请通过 POST /mcp 调用',
        protocolVersions: MCP_SUPPORTED_VERSIONS,
        serverInfo: SERVER_INFO,
      },
      405
    );
  });

  router.delete('/mcp', (c) => {
    return c.json({ ok: true, message: 'Session closed' }, 200);
  });

  router.post('/mcp', async (c) => {
    const source = c.get('sourceToken')!;
    const ip = c.get('clientIp') || '127.0.0.1';

    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json(rpcError(null, -32700, 'Parse error: Invalid JSON'), 400);
    }

    if (Array.isArray(body)) {
      if (body.length === 0) {
        return c.json(rpcError(null, -32600, 'Invalid Request: Empty batch'), 400);
      }
      if (body.length > 20) {
        return c.json(rpcError(null, -32600, 'Invalid Request: Batch size exceeds maximum of 20'), 400);
      }
      const responses = (
        await Promise.all(
          body.map((item) => handleSingleRpc(c.env.NOTIFY_KV, source, ip, item as JsonRpcRequest))
        )
      ).filter((res): res is Record<string, unknown> => res !== null);

      if (responses.length === 0) {
        return c.body(null, 202);
      }
      return c.json(responses, 200);
    }

    const response = await handleSingleRpc(c.env.NOTIFY_KV, source, ip, body as JsonRpcRequest);
    if (response === null) {
      return c.body(null, 202);
    }
    return c.json(response, 200);
  });

  return router;
}
