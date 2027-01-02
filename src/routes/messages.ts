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
import type { AppBindings, AppVariables, SceneType } from '../types';

export function createMessageRoutes() {
  const router = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

  router.use('/api/v1/*', requireSourceToken);

  // List available QQ targets (for OpenAPI Custom Connectors & AI Agents)
  router.get('/api/v1/targets', async (c) => {
    const sceneFilter = c.req.query('scene')?.trim().toLowerCase();
    const keyword = c.req.query('keyword')?.trim().toLowerCase();

    if (sceneFilter && !VALID_SCENES.includes(sceneFilter as SceneType)) {
      return c.json({ ok: false, error: 'scene 必须为 c2c | group | channel | dms 之一' }, 400);
    }

    const targets = await listTargets(c.env.NOTIFY_KV);
    const filtered = targets.filter((t) => {
      if (sceneFilter && t.scene !== sceneFilter) return false;
      if (keyword) {
        const hay = `${t.remark} ${t.targetId} ${t.scene}`.toLowerCase();
        if (!hay.includes(keyword)) return false;
      }
      return true;
    });

    return c.json({
      ok: true,
      total: filtered.length,
      items: filtered.map((t) => ({
        scene: t.scene,
        targetId: t.targetId,
        remark: t.remark,
        lastSeenAt: t.lastSeenAt,
      })),
    });
  });

  // List recent audit logs strictly scoped to the caller's source token
  router.get('/api/v1/logs', async (c) => {
    const source = c.get('sourceToken')!;
    const status = c.req.query('status')?.trim().toLowerCase();
    const scene = c.req.query('scene')?.trim().toLowerCase();
    const limitRaw = Number(c.req.query('limit') || 10);
    const limit = Number.isFinite(limitRaw) ? Math.min(50, Math.max(1, Math.floor(limitRaw))) : 10;

    const result = await queryAuditLogs(c.env.NOTIFY_KV, {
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

    return c.json({
      ok: true,
      sourceName: source.name,
      total: ownLogs.length,
      items: ownLogs,
    });
  });

  router.post('/api/v1/messages/send', async (c) => {
    const source = c.get('sourceToken')!;
    const ip = c.get('clientIp') || '127.0.0.1';

    let body: ExtendedSendRequest;
    try {
      body = (await c.req.json()) as ExtendedSendRequest;
    } catch {
      return c.json({ ok: false, error: '请求体必须为合法的 JSON 格式' }, 400);
    }

    const result = await dispatchMessageWithAudit(c.env.NOTIFY_KV, source, ip, body);
    const { httpStatus, ...payload } = result;
    return c.json(payload, httpStatus as 200 | 400 | 500);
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

    const urlErr = validateExternalMediaUrl(body.url);
    if (urlErr) {
      return c.json({ ok: false, error: urlErr }, 400);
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
