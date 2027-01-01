import { Hono } from 'hono';
import { requireSourceToken } from '../middleware/auth';
import { getSystemConfig } from '../services/config-store';
import { buildLogKey, writeAuditLog } from '../services/log-store';
import {
  inferMsgType,
  resolveMessageEndpoint,
  sendQqMessage,
  summarizeMessage,
  uploadMedia,
} from '../services/qq-client';
import type {
  AppBindings,
  AppVariables,
  AuditLogRecord,
  SceneType,
  SendMessageRequest,
} from '../types';

const VALID_SCENES: SceneType[] = ['c2c', 'group', 'channel', 'dms'];

export function createMessageRoutes() {
  const router = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

  router.use('/api/v1/*', requireSourceToken);

  router.post('/api/v1/messages/send', async (c) => {
    const startedAt = Date.now();
    const source = c.get('sourceToken')!;
    const ip = c.get('clientIp') || '127.0.0.1';

    let body: SendMessageRequest;
    try {
      body = (await c.req.json()) as SendMessageRequest;
    } catch {
      return c.json({ ok: false, error: '请求体必须为合法的 JSON 格式' }, 400);
    }

    if (!body || typeof body !== 'object') {
      return c.json({ ok: false, error: '请求体不能为空' }, 400);
    }

    if (!body.scene || !VALID_SCENES.includes(body.scene)) {
      return c.json(
        { ok: false, error: 'scene 必填，且必须为 c2c | group | channel | dms 之一' },
        400
      );
    }

    if (!body.targetId || typeof body.targetId !== 'string' || !body.targetId.trim()) {
      return c.json({ ok: false, error: 'targetId 必填' }, 400);
    }

    const req: SendMessageRequest = {
      ...body,
      targetId: body.targetId.trim(),
    };

    const config = await getSystemConfig(c.env.NOTIFY_KV);
    const logId = crypto.randomUUID();
    const logKey = buildLogKey(logId, startedAt);
    const endpoint = resolveMessageEndpoint(req.scene, req.targetId);

    let msgTypeLabel = 'text';
    try {
      msgTypeLabel = inferMsgType(req).label;
    } catch {
      msgTypeLabel = String(req.msgType ?? 'unknown');
    }

    try {
      const result = await sendQqMessage(c.env.NOTIFY_KV, config, req);
      const durationMs = Date.now() - startedAt;

      const auditRecord: AuditLogRecord = {
        logId,
        logKey,
        timestamp: new Date(startedAt).toISOString(),
        sourceId: source.id,
        sourceName: source.name,
        ip,
        scene: req.scene,
        targetId: req.targetId,
        msgType: result.msgTypeLabel,
        status: 'success',
        dryRun: result.dryRun,
        durationMs,
        qqEndpoint: result.endpoint,
        summary: summarizeMessage(req, result.msgTypeLabel),
        requestPayload: req as unknown as Record<string, unknown>,
        qqPayload: result.qqPayload,
        qqResponse: result.qqResponse,
      };

      await writeAuditLog(c.env.NOTIFY_KV, auditRecord, config.logRetentionDays);

      return c.json({
        ok: true,
        logId,
        logKey,
        sourceName: source.name,
        ip,
        status: 'success',
        dryRun: result.dryRun,
        durationMs,
        qqEndpoint: result.endpoint,
        qqPayload: result.qqPayload,
        qqResponse: result.qqResponse,
      });
    } catch (err) {
      const durationMs = Date.now() - startedAt;
      const typedErr = err as Error & {
        qqResponse?: unknown;
        qqPayload?: Record<string, unknown>;
        qqEndpoint?: string;
        httpStatus?: number;
      };
      const errorMessage = typedErr.message || '发送失败';

      const auditRecord: AuditLogRecord = {
        logId,
        logKey,
        timestamp: new Date(startedAt).toISOString(),
        sourceId: source.id,
        sourceName: source.name,
        ip,
        scene: req.scene,
        targetId: req.targetId,
        msgType: msgTypeLabel,
        status: 'failed',
        dryRun: Boolean(req.dryRun || config.dryRun),
        durationMs,
        qqEndpoint: typedErr.qqEndpoint || endpoint,
        summary: summarizeMessage(req, msgTypeLabel),
        requestPayload: req as unknown as Record<string, unknown>,
        qqPayload: typedErr.qqPayload ?? {},
        qqResponse: typedErr.qqResponse ?? null,
        error: errorMessage,
      };

      await writeAuditLog(c.env.NOTIFY_KV, auditRecord, config.logRetentionDays);

      const statusCode =
        typedErr.httpStatus && typedErr.httpStatus >= 400 && typedErr.httpStatus < 600
          ? typedErr.httpStatus
          : errorMessage.includes('不能为空') || errorMessage.includes('不支持')
            ? 400
            : 500;

      return c.json(
        {
          ok: false,
          logId,
          logKey,
          sourceName: source.name,
          ip,
          status: 'failed',
          durationMs,
          error: errorMessage,
          qqResponse: typedErr.qqResponse ?? null,
        },
        statusCode as 400 | 500
      );
    }
  });

  router.post('/api/v1/media/upload', async (c) => {
    let body: {
      scene?: SceneType;
      targetId?: string;
      file_type?: number;
      url?: string;
      file_data?: string;
      file_name?: string;
      srv_send_msg?: boolean;
      dryRun?: boolean;
    };

    try {
      body = await c.req.json();
    } catch {
      return c.json({ ok: false, error: '请求体必须为合法的 JSON 格式' }, 400);
    }

    if (!body.scene || (body.scene !== 'c2c' && body.scene !== 'group')) {
      return c.json({ ok: false, error: '富媒体上传仅支持 c2c 或 group 场景' }, 400);
    }
    if (!body.targetId || !body.targetId.trim()) {
      return c.json({ ok: false, error: 'targetId 必填' }, 400);
    }
    if (!body.file_type || ![1, 2, 3, 4].includes(Number(body.file_type))) {
      return c.json({ ok: false, error: 'file_type 必须为 1(图片)/2(视频)/3(语音)/4(文件)' }, 400);
    }
    if (!body.url && !body.file_data) {
      return c.json({ ok: false, error: 'url 与 file_data 必须至少提供一项' }, 400);
    }

    const config = await getSystemConfig(c.env.NOTIFY_KV);
    try {
      const uploaded = await uploadMedia(c.env.NOTIFY_KV, config, {
        scene: body.scene,
        targetId: body.targetId.trim(),
        file_type: Number(body.file_type),
        url: body.url,
        file_data: body.file_data,
        file_name: body.file_name,
        srv_send_msg: body.srv_send_msg,
        dryRun: body.dryRun,
      });

      return c.json({
        ok: true,
        dryRun: uploaded.dryRun,
        qqEndpoint: uploaded.endpoint,
        data: uploaded.data,
      });
    } catch (err) {
      const typedErr = err as Error & { qqResponse?: unknown; httpStatus?: number };
      return c.json(
        {
          ok: false,
          error: typedErr.message || '媒体上传失败',
          qqResponse: typedErr.qqResponse ?? null,
        },
        (typedErr.httpStatus && typedErr.httpStatus >= 400 ? typedErr.httpStatus : 500) as 400 | 500
      );
    }
  });

  return router;
}
