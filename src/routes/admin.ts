import { Hono } from 'hono';
import {
  buildSessionSetCookieHeader,
  createAdminSessionCookieValue,
  isHttpsRequest,
  isRequestAdminAuthenticated,
  requireAdmin,
  SESSION_TTL_SECONDS,
} from '../middleware/auth';
import {
  getSystemConfig,
  isAdminTokenConfigured,
  saveSystemConfig,
  toPublicConfig,
  verifyAdminToken,
} from '../services/config-store';
import { handleQqEvent, type QqDispatchEvent } from '../services/event-handler';
import {
  clearAuditLogs,
  deleteAuditLog,
  deleteAuditLogsBatch,
  getAuditLog,
  queryAuditLogs,
} from '../services/log-store';
import {
  clearOAuthAuditLogs,
  deleteOAuthAuditLog,
  deleteOAuthAuditLogsBatch,
  listOAuthGrants,
  queryOAuthAuditLogs,
  revokeOAuthGrant,
  writeOAuthAuditLog,
} from '../services/oauth-store';
import { getGatewayUrl, testQqCredentials } from '../services/qq-client';
import {
  deleteTarget,
  listTargets,
  updateTargetRemark,
  upsertTarget,
} from '../services/target-store';
import {
  createToken,
  deleteToken,
  getTokenById,
  listTokens,
  updateToken,
} from '../services/token-store';
import type { AppBindings, AppVariables, SceneType, WsStatusRecord } from '../types';

const WS_STATUS_KEY = 'ws:status';
const VALID_SCENES: SceneType[] = ['c2c', 'group', 'channel', 'dms'];

export function createAdminRoutes() {
  const router = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

  // Public auth status check
  router.get('/api/auth/status', async (c) => {
    const authenticated = await isRequestAdminAuthenticated(c);
    return c.json({
      ok: true,
      configured: isAdminTokenConfigured(c.env.ADMIN_TOKEN),
      authenticated,
      kvBound: Boolean(c.env.NOTIFY_KV),
    });
  });

  // Public admin login verification — issues 7-day HttpOnly session cookie
  router.post('/api/auth/login', async (c) => {
    if (!isAdminTokenConfigured(c.env.ADMIN_TOKEN)) {
      return c.json(
        {
          ok: false,
          error: '服务端未配置 ADMIN_TOKEN 环境变量',
        },
        503
      );
    }

    const body = (await c.req.json().catch(() => ({}))) as { token?: string; password?: string };
    const provided = body.token ?? body.password ?? '';
    if (!verifyAdminToken(provided, c.env.ADMIN_TOKEN)) {
      return c.json({ ok: false, error: '管理员密码错误' }, 401);
    }

    const session = await createAdminSessionCookieValue(c.env.ADMIN_TOKEN!, SESSION_TTL_SECONDS);
    c.header('Set-Cookie', buildSessionSetCookieHeader(session.value, isHttpsRequest(c), SESSION_TTL_SECONDS));

    return c.json({
      ok: true,
      message: '登录成功',
      expiresAt: session.expiresAt,
      maxAgeSeconds: SESSION_TTL_SECONDS,
    });
  });

  // Public logout — clears session cookie
  router.post('/api/auth/logout', (c) => {
    c.header('Set-Cookie', buildSessionSetCookieHeader('', isHttpsRequest(c), 0));
    return c.json({ ok: true });
  });

  // Protect all /api/admin/* routes
  router.use('/api/admin/*', requireAdmin);

  // Dashboard summary
  router.get('/api/admin/overview', async (c) => {
    const [config, tokens, targets, recentLogs, wsStatus, oauthGrants] = await Promise.all([
      getSystemConfig(c.env.NOTIFY_KV),
      listTokens(c.env.NOTIFY_KV),
      listTargets(c.env.NOTIFY_KV),
      queryAuditLogs(c.env.NOTIFY_KV, { page: 1, pageSize: 50 }),
      c.env.NOTIFY_KV.get<WsStatusRecord>(WS_STATUS_KEY, 'json'),
      listOAuthGrants(c.env.NOTIFY_KV),
    ]);

    const successCount = recentLogs.items.filter((l) => l.status === 'success').length;
    const failedCount = recentLogs.items.filter((l) => l.status === 'failed').length;
    const wsOnline = Boolean(
      wsStatus?.lastHeartbeatAt &&
        Date.now() - new Date(wsStatus.lastHeartbeatAt).getTime() < 90_000
    );

    const sceneBreakdown: Record<SceneType, number> = {
      c2c: 0,
      group: 0,
      channel: 0,
      dms: 0,
    };
    for (const t of targets) {
      if (t.scene in sceneBreakdown) {
        sceneBreakdown[t.scene] += 1;
      }
    }

    const topTokens = [...tokens]
      .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0))
      .slice(0, 4)
      .map((t) => ({
        id: t.id,
        name: t.name,
        enabled: t.enabled,
        usageCount: t.usageCount || 0,
        lastUsedAt: t.lastUsedAt,
      }));

    return c.json({
      ok: true,
      stats: {
        totalTokens: tokens.length,
        activeTokens: tokens.filter((t) => t.enabled).length,
        totalTargets: targets.length,
        totalLogs: recentLogs.total,
        recentSuccess: successCount,
        recentFailed: failedCount,
        activeOAuthGrants: oauthGrants.length,
        dryRun: config.dryRun,
        qqConfigured: Boolean(config.qqAppId && config.qqAppSecret),
        wsOnline,
        wsBotUsername: wsStatus?.botUsername,
        wsLastHeartbeatAt: wsStatus?.lastHeartbeatAt,
      },
      sceneBreakdown,
      topTokens,
      recentLogs: recentLogs.items.slice(0, 8).map((l) => ({
        logKey: l.logKey,
        timestamp: l.timestamp,
        sourceName: l.sourceName,
        scene: l.scene,
        targetId: l.targetId,
        msgType: l.msgType,
        summary: l.summary,
        status: l.status,
        dryRun: l.dryRun,
        durationMs: l.durationMs,
      })),
    });
  });

  // System config
  router.get('/api/admin/config', async (c) => {
    const config = await getSystemConfig(c.env.NOTIFY_KV);
    return c.json({ ok: true, config: toPublicConfig(config) });
  });

  router.put('/api/admin/config', async (c) => {
    const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return c.json({ ok: false, error: '请求体必须为合法 JSON' }, 400);
    }

    const updated = await saveSystemConfig(c.env.NOTIFY_KV, {
      qqAppId: typeof body.qqAppId === 'string' ? body.qqAppId : undefined,
      qqAppSecret: typeof body.qqAppSecret === 'string' ? body.qqAppSecret : undefined,
      clearSecret: body.clearSecret === true,
      qqApiBaseUrl: typeof body.qqApiBaseUrl === 'string' ? body.qqApiBaseUrl : undefined,
      qqTokenUrl: typeof body.qqTokenUrl === 'string' ? body.qqTokenUrl : undefined,
      logRetentionDays:
        typeof body.logRetentionDays === 'number'
          ? body.logRetentionDays
          : typeof body.logRetentionDays === 'string'
            ? Number(body.logRetentionDays)
            : undefined,
      dryRun: typeof body.dryRun === 'boolean' ? body.dryRun : undefined,
      autoReplyEnabled:
        typeof body.autoReplyEnabled === 'boolean' ? body.autoReplyEnabled : undefined,
      autoReplyMessage:
        typeof body.autoReplyMessage === 'string' ? body.autoReplyMessage : undefined,
      wsIntents:
        typeof body.wsIntents === 'number'
          ? body.wsIntents
          : typeof body.wsIntents === 'string'
            ? Number(body.wsIntents)
            : undefined,
    });

    return c.json({ ok: true, config: toPublicConfig(updated) });
  });

  router.post('/api/admin/config/test', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      qqAppId?: string;
      qqAppSecret?: string;
      qqTokenUrl?: string;
    };
    const stored = await getSystemConfig(c.env.NOTIFY_KV);
    const effectiveConfig = {
      ...stored,
      qqAppId: body.qqAppId?.trim() || stored.qqAppId,
      qqAppSecret: body.qqAppSecret?.trim() || stored.qqAppSecret,
      qqTokenUrl: body.qqTokenUrl?.trim() || stored.qqTokenUrl,
    };

    try {
      const result = await testQqCredentials(c.env.NOTIFY_KV, effectiveConfig);
      return c.json(result);
    } catch (err) {
      return c.json(
        {
          ok: false,
          error: err instanceof Error ? err.message : '测试 QQ 凭证失败',
        },
        400
      );
    }
  });

  // Source tokens CRUD
  router.get('/api/admin/tokens', async (c) => {
    const tokens = await listTokens(c.env.NOTIFY_KV);
    return c.json({
      ok: true,
      items: tokens.map(({ token, ...rest }) => ({
        ...rest,
        tokenPreview: rest.tokenPrefix,
      })),
    });
  });

  router.post('/api/admin/tokens', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as { name?: string; remark?: string };
    const name = body.name?.trim();
    if (!name) {
      return c.json({ ok: false, error: '请填写来源系统名称 (name)' }, 400);
    }

    const created = await createToken(c.env.NOTIFY_KV, name, body.remark ?? '');
    return c.json({ ok: true, item: created }, 201);
  });

  router.get('/api/admin/tokens/:id', async (c) => {
    const id = c.req.param('id');
    const record = await getTokenById(c.env.NOTIFY_KV, id);
    if (!record) {
      return c.json({ ok: false, error: 'Token 不存在' }, 404);
    }
    return c.json({ ok: true, item: record });
  });

  router.patch('/api/admin/tokens/:id', async (c) => {
    const id = c.req.param('id');
    const body = (await c.req.json().catch(() => ({}))) as {
      name?: string;
      remark?: string;
      enabled?: boolean;
    };
    const updated = await updateToken(c.env.NOTIFY_KV, id, body);
    if (!updated) {
      return c.json({ ok: false, error: 'Token 不存在' }, 404);
    }
    return c.json({ ok: true, item: updated });
  });

  router.delete('/api/admin/tokens/:id', async (c) => {
    const id = c.req.param('id');
    const deleted = await deleteToken(c.env.NOTIFY_KV, id);
    if (!deleted) {
      return c.json({ ok: false, error: 'Token 不存在' }, 404);
    }
    return c.json({ ok: true });
  });

  // Audit logs
  router.get('/api/admin/logs', async (c) => {
    const page = Number(c.req.query('page') || 1) || 1;
    const pageSize = Number(c.req.query('pageSize') || 20) || 20;
    const data = await queryAuditLogs(c.env.NOTIFY_KV, {
      sourceName: c.req.query('sourceName') || undefined,
      ip: c.req.query('ip') || undefined,
      scene: c.req.query('scene') || undefined,
      status: c.req.query('status') || undefined,
      keyword: c.req.query('keyword') || undefined,
      page,
      pageSize,
    });
    return c.json({ ok: true, ...data });
  });

  router.post('/api/admin/logs/batch-delete', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as { keys?: unknown };
    if (!Array.isArray(body.keys) || body.keys.length === 0) {
      return c.json({ ok: false, error: '请先勾选需要删除的日志记录' }, 400);
    }
    const keys = body.keys.filter((k): k is string => typeof k === 'string');
    const deletedCount = await deleteAuditLogsBatch(c.env.NOTIFY_KV, keys);
    return c.json({ ok: true, deletedCount });
  });

  router.post('/api/admin/logs/clear', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      sourceName?: string;
      ip?: string;
      scene?: string;
      status?: string;
      keyword?: string;
    };
    const deletedCount = await clearAuditLogs(c.env.NOTIFY_KV, {
      sourceName: body.sourceName || undefined,
      ip: body.ip || undefined,
      scene: body.scene || undefined,
      status: body.status || undefined,
      keyword: body.keyword || undefined,
    });
    return c.json({ ok: true, deletedCount });
  });

  router.get('/api/admin/logs/:key', async (c) => {
    const key = decodeURIComponent(c.req.param('key'));
    const record = await getAuditLog(c.env.NOTIFY_KV, key);
    if (!record) {
      return c.json({ ok: false, error: '审计日志不存在' }, 404);
    }
    return c.json({ ok: true, item: record });
  });

  router.delete('/api/admin/logs/:key', async (c) => {
    const key = decodeURIComponent(c.req.param('key'));
    const deleted = await deleteAuditLog(c.env.NOTIFY_KV, key);
    if (!deleted) {
      return c.json({ ok: false, error: '审计日志不存在' }, 404);
    }
    return c.json({ ok: true });
  });

  // Collected targets
  router.get('/api/admin/targets', async (c) => {
    const items = await listTargets(c.env.NOTIFY_KV);
    return c.json({ ok: true, items });
  });

  router.post('/api/admin/targets', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      scene?: SceneType;
      targetId?: string;
      remark?: string;
    };
    if (!body.scene || !VALID_SCENES.includes(body.scene)) {
      return c.json({ ok: false, error: 'scene 必须为 c2c / group / channel / dms' }, 400);
    }
    if (!body.targetId || !body.targetId.trim()) {
      return c.json({ ok: false, error: '请填写 targetId' }, 400);
    }
    const item = await upsertTarget(c.env.NOTIFY_KV, {
      scene: body.scene,
      targetId: body.targetId.trim(),
      remark: body.remark?.trim() || '',
      source: 'manual',
    });
    return c.json({ ok: true, item }, 201);
  });

  router.patch('/api/admin/targets/:key', async (c) => {
    const key = decodeURIComponent(c.req.param('key'));
    const body = (await c.req.json().catch(() => ({}))) as { remark?: string };
    const updated = await updateTargetRemark(c.env.NOTIFY_KV, key, body.remark ?? '');
    if (!updated) {
      return c.json({ ok: false, error: '目标不存在' }, 404);
    }
    return c.json({ ok: true, item: updated });
  });

  router.delete('/api/admin/targets/:key', async (c) => {
    const key = decodeURIComponent(c.req.param('key'));
    const deleted = await deleteTarget(c.env.NOTIFY_KV, key);
    if (!deleted) {
      return c.json({ ok: false, error: '目标不存在' }, 404);
    }
    return c.json({ ok: true });
  });

  // WebSocket bridge management endpoints
  router.get('/api/admin/ws/info', async (c) => {
    const config = await getSystemConfig(c.env.NOTIFY_KV);
    try {
      const { url, accessToken } = await getGatewayUrl(c.env.NOTIFY_KV, config);
      return c.json({
        ok: true,
        url,
        accessToken,
        intents: config.wsIntents,
        qqAppId: config.qqAppId,
      });
    } catch (err) {
      return c.json(
        {
          ok: false,
          error: err instanceof Error ? err.message : '获取 Gateway 信息失败',
        },
        400
      );
    }
  });

  router.get('/api/admin/ws/status', async (c) => {
    const wsStatus = await c.env.NOTIFY_KV.get<WsStatusRecord>(WS_STATUS_KEY, 'json');
    const online = Boolean(
      wsStatus?.lastHeartbeatAt &&
        Date.now() - new Date(wsStatus.lastHeartbeatAt).getTime() < 90_000
    );
    return c.json({
      ok: true,
      status: {
        connected: online,
        lastHeartbeatAt: wsStatus?.lastHeartbeatAt,
        sessionId: wsStatus?.sessionId,
        botUsername: wsStatus?.botUsername,
        eventsReceived: wsStatus?.eventsReceived ?? 0,
      },
    });
  });

  router.post('/api/admin/ws/heartbeat', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      sessionId?: string;
      botUsername?: string;
    };
    const existing = await c.env.NOTIFY_KV.get<WsStatusRecord>(WS_STATUS_KEY, 'json');
    const status: WsStatusRecord = {
      connected: true,
      lastHeartbeatAt: new Date().toISOString(),
      sessionId: body.sessionId ?? existing?.sessionId,
      botUsername: body.botUsername ?? existing?.botUsername,
      eventsReceived: existing?.eventsReceived ?? 0,
    };
    await c.env.NOTIFY_KV.put(WS_STATUS_KEY, JSON.stringify(status), { expirationTtl: 300 });
    return c.json({ ok: true, status });
  });

  router.post('/api/admin/ws/event', async (c) => {
    const event = (await c.req.json().catch(() => null)) as QqDispatchEvent | null;
    if (!event) {
      return c.json({ ok: false, error: '无效的事件负载' }, 400);
    }

    const result = await handleQqEvent(c.env.NOTIFY_KV, event, 'ws');
    const existing = await c.env.NOTIFY_KV.get<WsStatusRecord>(WS_STATUS_KEY, 'json');
    await c.env.NOTIFY_KV.put(
      WS_STATUS_KEY,
      JSON.stringify({
        connected: true,
        lastHeartbeatAt: new Date().toISOString(),
        sessionId: existing?.sessionId,
        botUsername: existing?.botUsername,
        eventsReceived: (existing?.eventsReceived ?? 0) + 1,
      }),
      { expirationTtl: 300 }
    );

    return c.json({ ok: true, result });
  });

  // OAuth 2.1 grants & application audit logs
  router.get('/api/admin/oauth/grants', async (c) => {
    const items = await listOAuthGrants(c.env.NOTIFY_KV);
    return c.json({ ok: true, total: items.length, items });
  });

  router.delete('/api/admin/oauth/grants/:grantId', async (c) => {
    const grantId = c.req.param('grantId');
    const revoked = await revokeOAuthGrant(c.env.NOTIFY_KV, grantId);
    if (!revoked) {
      return c.json({ ok: false, error: '该 OAuth 授权连接不存在或已吊销' }, 404);
    }
    const cfg = await getSystemConfig(c.env.NOTIFY_KV);
    await writeOAuthAuditLog(
      c.env.NOTIFY_KV,
      {
        event: 'revoke',
        status: 'success',
        ip: c.get('clientIp') || '127.0.0.1',
        clientId: revoked.clientId,
        clientName: revoked.clientName,
        sourceTokenId: revoked.sourceTokenId,
        sourceTokenName: revoked.sourceTokenName,
        scope: revoked.scope,
        detail: `管理员在控制台手动吊销连接（Grant: ${revoked.grantId.slice(0, 8)}）`,
      },
      cfg.logRetentionDays
    );
    return c.json({ ok: true });
  });

  router.get('/api/admin/oauth/logs', async (c) => {
    const limitRaw = Number(c.req.query('limit') || 50);
    const limit = Number.isFinite(limitRaw) ? Math.min(200, Math.max(1, Math.floor(limitRaw))) : 50;
    const data = await queryOAuthAuditLogs(c.env.NOTIFY_KV, {
      event: c.req.query('event') || undefined,
      status: c.req.query('status') || undefined,
      keyword: c.req.query('keyword') || undefined,
      limit,
    });
    return c.json({ ok: true, ...data });
  });

  router.post('/api/admin/oauth/logs/batch-delete', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as { keys?: unknown };
    if (!Array.isArray(body.keys) || body.keys.length === 0) {
      return c.json({ ok: false, error: '请先勾选需要删除的 OAuth 记录' }, 400);
    }
    const keys = body.keys.filter((k): k is string => typeof k === 'string');
    const deletedCount = await deleteOAuthAuditLogsBatch(c.env.NOTIFY_KV, keys);
    return c.json({ ok: true, deletedCount });
  });

  router.post('/api/admin/oauth/logs/clear', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      event?: string;
      status?: string;
      keyword?: string;
    };
    const deletedCount = await clearOAuthAuditLogs(c.env.NOTIFY_KV, {
      event: body.event || undefined,
      status: body.status || undefined,
      keyword: body.keyword || undefined,
    });
    return c.json({ ok: true, deletedCount });
  });

  router.delete('/api/admin/oauth/logs/:key', async (c) => {
    const key = decodeURIComponent(c.req.param('key'));
    const deleted = await deleteOAuthAuditLog(c.env.NOTIFY_KV, key);
    if (!deleted) {
      return c.json({ ok: false, error: 'OAuth 申请记录不存在' }, 404);
    }
    return c.json({ ok: true });
  });

  return router;
}
