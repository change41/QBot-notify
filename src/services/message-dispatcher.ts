import type {
  AuditLogRecord,
  KVNamespaceLike,
  SceneType,
  SendMessageRequest,
  SourceTokenRecord,
} from '../types';
import { getSystemConfig } from './config-store';
import { buildLogKey, writeAuditLog } from './log-store';
import {
  inferMsgType,
  resolveMessageEndpoint,
  sendQqMessage,
  summarizeMessage,
} from './qq-client';
import { listTargets } from './target-store';

export const VALID_SCENES: SceneType[] = ['c2c', 'group', 'channel', 'dms'];

export interface ExtendedSendRequest extends Partial<SendMessageRequest> {
  targetRemark?: string;
}

export interface DispatchMessageResult {
  ok: boolean;
  httpStatus: number;
  logId?: string;
  logKey?: string;
  sourceName: string;
  ip: string;
  status?: 'success' | 'failed';
  dryRun?: boolean;
  durationMs?: number;
  scene?: SceneType;
  targetId?: string;
  qqEndpoint?: string;
  qqPayload?: Record<string, unknown>;
  qqResponse?: unknown;
  error?: string;
  candidates?: Array<{ scene: SceneType; targetId: string; remark: string }>;
}

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /^127\./,
  /^10\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\./,
  /^\[?::\]?$/,
  /^\[?::1\]?$/,
  /^\[?::ffff:/i,
  /^\[?fc/i,
  /^\[?fd/i,
  /^\[?fe80:/i,
];

export function validateExternalMediaUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return '媒体或图片 URL 格式不合法';
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return '媒体或图片 URL 仅支持 http/https 协议';
  }
  const host = parsed.hostname.toLowerCase();
  if (PRIVATE_HOST_PATTERNS.some((re) => re.test(host))) {
    return '媒体或图片 URL 不允许指向本地或内网地址';
  }
  return null;
}

async function resolveTargetByRemark(
  kv: KVNamespaceLike,
  remarkQuery: string,
  preferredScene?: SceneType
): Promise<
  | { matched: true; scene: SceneType; targetId: string }
  | {
      matched: false;
      error: string;
      candidates?: Array<{ scene: SceneType; targetId: string; remark: string }>;
    }
> {
  const q = remarkQuery.trim().toLowerCase();
  const targets = await listTargets(kv);
  const scoped = preferredScene ? targets.filter((t) => t.scene === preferredScene) : targets;

  const exact = scoped.filter((t) => t.remark.trim().toLowerCase() === q);
  if (exact.length === 1) {
    return { matched: true, scene: exact[0].scene, targetId: exact[0].targetId };
  }

  const partial = scoped.filter((t) => t.remark.trim().toLowerCase().includes(q));
  if (partial.length === 1) {
    return { matched: true, scene: partial[0].scene, targetId: partial[0].targetId };
  }

  if (partial.length > 1) {
    return {
      matched: false,
      error: `备注名「${remarkQuery}」匹配到多个目标，请明确指定 targetId 或更精确的备注名`,
      candidates: partial.slice(0, 10).map((t) => ({
        scene: t.scene,
        targetId: t.targetId,
        remark: t.remark,
      })),
    };
  }

  return {
    matched: false,
    error: `未找到备注名为「${remarkQuery}」的目标，请先调用目标列表接口确认可用目标`,
  };
}

export async function dispatchMessageWithAudit(
  kv: KVNamespaceLike,
  source: SourceTokenRecord,
  ip: string,
  body: ExtendedSendRequest
): Promise<DispatchMessageResult> {
  const startedAt = Date.now();

  if (!body || typeof body !== 'object') {
    return { ok: false, httpStatus: 400, sourceName: source.name, ip, error: '请求体不能为空' };
  }

  let scene = body.scene;
  let targetId = typeof body.targetId === 'string' ? body.targetId.trim() : '';

  if (scene && !VALID_SCENES.includes(scene)) {
    return {
      ok: false,
      httpStatus: 400,
      sourceName: source.name,
      ip,
      error: 'scene 必须为 c2c | group | channel | dms 之一',
    };
  }

  if (!targetId && typeof body.targetRemark === 'string' && body.targetRemark.trim()) {
    const resolved = await resolveTargetByRemark(kv, body.targetRemark.trim(), scene);
    if (!resolved.matched) {
      return {
        ok: false,
        httpStatus: 400,
        sourceName: source.name,
        ip,
        error: resolved.error,
        candidates: resolved.candidates,
      };
    }
    scene = resolved.scene;
    targetId = resolved.targetId;
  }

  if (!scene || !VALID_SCENES.includes(scene)) {
    return {
      ok: false,
      httpStatus: 400,
      sourceName: source.name,
      ip,
      error: 'scene 必填（c2c | group | channel | dms），或提供可唯一匹配的 targetRemark',
    };
  }

  if (!targetId) {
    return {
      ok: false,
      httpStatus: 400,
      sourceName: source.name,
      ip,
      error: 'targetId 或 targetRemark 必须至少提供一项',
    };
  }

  const mediaUrlErr = validateExternalMediaUrl(body.media?.url) || validateExternalMediaUrl(body.image);
  if (mediaUrlErr) {
    return { ok: false, httpStatus: 400, sourceName: source.name, ip, error: mediaUrlErr };
  }

  const req: SendMessageRequest = {
    ...(body as SendMessageRequest),
    scene,
    targetId,
  };

  const config = await getSystemConfig(kv);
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
    const result = await sendQqMessage(kv, config, req);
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

    await writeAuditLog(kv, auditRecord, config.logRetentionDays);

    return {
      ok: true,
      httpStatus: 200,
      logId,
      logKey,
      sourceName: source.name,
      ip,
      status: 'success',
      dryRun: result.dryRun,
      durationMs,
      scene: req.scene,
      targetId: req.targetId,
      qqEndpoint: result.endpoint,
      qqPayload: result.qqPayload,
      qqResponse: result.qqResponse,
    };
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

    await writeAuditLog(kv, auditRecord, config.logRetentionDays);

    const statusCode =
      typedErr.httpStatus && typedErr.httpStatus >= 400 && typedErr.httpStatus < 600
        ? typedErr.httpStatus
        : errorMessage.includes('不能为空') || errorMessage.includes('不支持')
          ? 400
          : 500;

    return {
      ok: false,
      httpStatus: statusCode,
      logId,
      logKey,
      sourceName: source.name,
      ip,
      status: 'failed',
      durationMs,
      scene: req.scene,
      targetId: req.targetId,
      error: errorMessage,
      qqResponse: typedErr.qqResponse ?? null,
    };
  }
}
