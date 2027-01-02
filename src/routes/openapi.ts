import { Hono } from 'hono';
import type { AppBindings, AppVariables } from '../types';

const VALID_HOST_PATTERN = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/;

function resolveBaseOrigin(reqUrl: string, protoHeader?: string, hostHeader?: string): string {
  try {
    const parsed = new URL(reqUrl);
    const rawProto = (protoHeader ? protoHeader.split(',')[0].trim() : parsed.protocol.replace(':', '')).toLowerCase();
    const proto = rawProto === 'http' || rawProto === 'https' ? rawProto : 'https';
    const rawHost = hostHeader ? hostHeader.split(',')[0].trim() : parsed.host;
    const host = VALID_HOST_PATTERN.test(rawHost) ? rawHost : parsed.host;
    return `${proto}://${host}`;
  } catch {
    return 'https://your-worker.workers.dev';
  }
}

export function buildOpenApiDocument(baseUrl: string) {
  return {
    openapi: '3.1.0',
    info: {
      title: 'QQBot Notify Gateway API',
      version: '1.1.0',
      description:
        'QQ 机器人消息通知网关 OpenAPI 自定义连接器规范。支持 AI Agent 免写脚本直接查询 QQ 接收目标、向单聊/群聊/频道发送多种格式消息、上传富媒体并查询自身发送审计结果。所有接口使用来源授权 Token（Bearer Auth）鉴权。',
    },
    servers: [
      {
        url: baseUrl,
        description: 'QQBot Notify Gateway Server',
      },
    ],
    security: [{ BearerAuth: [] }],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          description: '在控制台「来源 Token」页面生成的 qbn_... 来源授权 Token',
        },
      },
      schemas: {
        Scene: {
          type: 'string',
          enum: ['c2c', 'group', 'channel', 'dms'],
          description: '发送场景：c2c(单聊)、group(群聊)、channel(频道子频道)、dms(频道私信)',
        },
        SendMessageRequest: {
          type: 'object',
          properties: {
            scene: { $ref: '#/components/schemas/Scene' },
            targetId: {
              type: 'string',
              description: '接收目标 ID（user_openid / group_openid / channel_id / guild_id）。若未知可改传 targetRemark。',
            },
            targetRemark: {
              type: 'string',
              description: '可选：按已绑定的备注名自动匹配目标（例如「运维告警群」或「张三」），无需手动传 targetId 与 scene。',
            },
            msgType: {
              type: 'string',
              enum: ['text', 'markdown', 'ark', 'embed', 'input_notify', 'media', 'card'],
              description: '消息类型，省略时根据内容字段自动推断。',
            },
            content: {
              type: 'string',
              description: '纯文本消息内容（msgType=text 时必填）。',
            },
            markdown: {
              type: 'object',
              description: 'Markdown 消息体，例如 {"content": "### 标题\\n内容"}。',
              properties: {
                content: { type: 'string' },
                custom_template_id: { type: 'string' },
              },
            },
            media: {
              type: 'object',
              description: '富媒体图片/视频/语音/文件对象。',
              properties: {
                file_type: {
                  type: 'integer',
                  enum: [1, 2, 3, 4],
                  description: '1=图片, 2=视频, 3=语音, 4=文件',
                },
                url: { type: 'string', description: '公网可访问的媒体 URL' },
                file_info: { type: 'string', description: '已通过 uploadMedia 预上传返回的 file_info' },
              },
            },
            embed: {
              type: 'object',
              description: 'Embed 结构化卡片内容。',
            },
            ark: {
              type: 'object',
              description: 'Ark 模板卡片内容。',
            },
            card: {
              type: 'object',
              description: '图文卡片内容（msgType=card）。',
            },
            image: {
              type: 'string',
              description: '频道 / 频道私信图片公网 URL。',
            },
            dryRun: {
              type: 'boolean',
              description: '设为 true 时仅模拟发送并写入审计日志，不向 QQ 发送真实消息。',
            },
          },
        },
        UploadMediaRequest: {
          type: 'object',
          required: ['scene', 'targetId', 'file_type', 'url'],
          properties: {
            scene: { type: 'string', enum: ['c2c', 'group'] },
            targetId: { type: 'string', description: 'user_openid 或 group_openid' },
            file_type: {
              type: 'integer',
              enum: [1, 2, 3, 4],
              description: '1=图片, 2=视频, 3=语音, 4=文件',
            },
            url: { type: 'string', description: '媒体公网 URL' },
            srv_send_msg: { type: 'boolean', default: false },
            dryRun: { type: 'boolean', default: false },
          },
        },
      },
    },
    paths: {
      '/api/v1/targets': {
        get: {
          operationId: 'listTargets',
          summary: '查询可用的 QQ 接收目标列表',
          description:
            '列出已收集的单聊(c2c)、群聊(group)、频道(channel/dms)接收目标及其备注名。发送消息前如果不确定 targetId，应先调用此接口查找。',
          parameters: [
            {
              name: 'scene',
              in: 'query',
              required: false,
              schema: { $ref: '#/components/schemas/Scene' },
              description: '按场景过滤',
            },
            {
              name: 'keyword',
              in: 'query',
              required: false,
              schema: { type: 'string' },
              description: '按备注名或 targetId 关键字模糊搜索',
            },
          ],
          responses: {
            '200': {
              description: '目标列表',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      ok: { type: 'boolean' },
                      total: { type: 'integer' },
                      items: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            scene: { $ref: '#/components/schemas/Scene' },
                            targetId: { type: 'string' },
                            remark: { type: 'string' },
                            lastSeenAt: { type: 'string' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/v1/messages/send': {
        post: {
          operationId: 'sendMessage',
          summary: '发送 QQ 机器人通知消息',
          description:
            '向指定 QQ 单聊、群聊或频道发送文本、Markdown、富媒体或卡片消息，并自动记录发送审计日志。支持直接传 targetId，或传 targetRemark 自动按备注名解析目标。',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SendMessageRequest' },
              },
            },
          },
          responses: {
            '200': {
              description: '发送成功响应',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      ok: { type: 'boolean' },
                      logId: { type: 'string' },
                      status: { type: 'string' },
                      dryRun: { type: 'boolean' },
                      durationMs: { type: 'integer' },
                      qqEndpoint: { type: 'string' },
                      qqResponse: { type: 'object' },
                    },
                  },
                },
              },
            },
            '400': { description: '参数校验失败或备注名未匹配' },
            '401': { description: '来源 Token 无效' },
            '403': { description: '来源 Token 已被禁用' },
          },
        },
      },
      '/api/v1/media/upload': {
        post: {
          operationId: 'uploadMedia',
          summary: '预上传 QQ 富媒体文件',
          description: '上传图片、视频、语音或文件到 QQ 开放平台并获取可复用的 file_info。',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UploadMediaRequest' },
              },
            },
          },
          responses: {
            '200': {
              description: '上传成功',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      ok: { type: 'boolean' },
                      dryRun: { type: 'boolean' },
                      data: { type: 'object' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/v1/logs': {
        get: {
          operationId: 'listRecentLogs',
          summary: '查询当前来源 Token 最近的发送日志',
          description: '查看本来源 Token 最近推送的审计记录与成功/失败状态（严格隔离，仅返回当前 Token 的记录）。',
          parameters: [
            {
              name: 'status',
              in: 'query',
              required: false,
              schema: { type: 'string', enum: ['success', 'failed'] },
            },
            {
              name: 'scene',
              in: 'query',
              required: false,
              schema: { $ref: '#/components/schemas/Scene' },
            },
            {
              name: 'limit',
              in: 'query',
              required: false,
              schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
            },
          ],
          responses: {
            '200': {
              description: '最近发送记录',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      ok: { type: 'boolean' },
                      sourceName: { type: 'string' },
                      total: { type: 'integer' },
                      items: { type: 'array', items: { type: 'object' } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };
}

export function createOpenApiRoutes() {
  const router = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

  const handler = (c: { req: { url: string; header: (name: string) => string | undefined }; header: (k: string, v: string) => void; json: (data: unknown) => Response }) => {
    const baseUrl = resolveBaseOrigin(
      c.req.url,
      c.req.header('x-forwarded-proto'),
      c.req.header('x-forwarded-host') || c.req.header('host')
    );
    c.header('Access-Control-Allow-Origin', '*');
    c.header('Cache-Control', 'public, max-age=60');
    return c.json(buildOpenApiDocument(baseUrl));
  };

  router.get('/openapi.json', (c) => handler(c));
  router.get('/api/openapi.json', (c) => handler(c));

  return router;
}
