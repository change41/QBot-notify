import type {
  KVNamespaceLike,
  MediaPayload,
  SceneType,
  SendMessageRequest,
  SystemConfig,
} from '../types';

const ACCESS_TOKEN_KEY = 'qq:access_token';

interface CachedAccessToken {
  accessToken: string;
  expiresAt: number;
}

export const MSG_TYPE_MAP: Record<string, number> = {
  text: 0,
  '0': 0,
  markdown: 2,
  '2': 2,
  ark: 3,
  '3': 3,
  embed: 4,
  '4': 4,
  input_notify: 6,
  '6': 6,
  media: 7,
  '7': 7,
  card: 8,
  '8': 8,
};

export const MSG_TYPE_LABELS: Record<number, string> = {
  0: 'text',
  2: 'markdown',
  3: 'ark',
  4: 'embed',
  6: 'input_notify',
  7: 'media',
  8: 'card',
};

export async function getAccessToken(
  kv: KVNamespaceLike,
  config: SystemConfig,
  forceRefresh = false
): Promise<{ accessToken: string; expiresIn: number }> {
  if (!config.qqAppId || !config.qqAppSecret) {
    throw new Error('未配置 QQ AppID 或 AppSecret，请先在控制台「系统配置」中填写并保存');
  }

  if (!forceRefresh) {
    const cached = await kv.get<CachedAccessToken>(ACCESS_TOKEN_KEY, 'json');
    if (cached && cached.expiresAt > Date.now() + 60_000) {
      return {
        accessToken: cached.accessToken,
        expiresIn: Math.max(0, Math.floor((cached.expiresAt - Date.now()) / 1000)),
      };
    }
  }

  const resp = await fetch(config.qqTokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      appId: config.qqAppId,
      clientSecret: config.qqAppSecret,
    }),
  });

  const data = (await resp.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: string | number;
    message?: string;
    code?: number;
  };

  if (!resp.ok || !data.access_token) {
    throw new Error(
      `获取 QQ AccessToken 失败 (HTTP ${resp.status}): ${data.message || JSON.stringify(data)}`
    );
  }

  const expiresIn = Number(data.expires_in) || 7200;
  const ttlSeconds = Math.max(60, expiresIn - 60);
  const cachedValue: CachedAccessToken = {
    accessToken: data.access_token,
    expiresAt: Date.now() + ttlSeconds * 1000,
  };
  await kv.put(ACCESS_TOKEN_KEY, JSON.stringify(cachedValue), {
    expirationTtl: ttlSeconds,
  });

  return { accessToken: data.access_token, expiresIn };
}

export async function testQqCredentials(
  kv: KVNamespaceLike,
  config: SystemConfig
): Promise<{ ok: boolean; expiresIn?: number; message: string }> {
  const { expiresIn } = await getAccessToken(kv, config, true);
  return {
    ok: true,
    expiresIn,
    message: `QQ 凭证验证成功，AccessToken 有效期约 ${expiresIn} 秒`,
  };
}

export async function getGatewayUrl(
  kv: KVNamespaceLike,
  config: SystemConfig
): Promise<{ url: string; accessToken: string }> {
  const { accessToken } = await getAccessToken(kv, config);
  const resp = await fetch(`${config.qqApiBaseUrl}/gateway`, {
    method: 'GET',
    headers: {
      Authorization: `QQBot ${accessToken}`,
    },
  });

  const data = (await resp.json().catch(() => ({}))) as { url?: string; message?: string };
  if (!resp.ok || !data.url) {
    throw new Error(`获取 QQ WebSocket Gateway 失败 (HTTP ${resp.status}): ${data.message || JSON.stringify(data)}`);
  }

  return { url: data.url, accessToken };
}

export function resolveMessageEndpoint(scene: SceneType, targetId: string): string {
  const encodedId = encodeURIComponent(targetId);
  switch (scene) {
    case 'c2c':
      return `/v2/users/${encodedId}/messages`;
    case 'group':
      return `/v2/groups/${encodedId}/messages`;
    case 'channel':
      return `/channels/${encodedId}/messages`;
    case 'dms':
      return `/dms/${encodedId}/messages`;
  }
}

export function resolveMediaEndpoint(scene: SceneType, targetId: string): string {
  const encodedId = encodeURIComponent(targetId);
  if (scene === 'c2c') return `/v2/users/${encodedId}/files`;
  if (scene === 'group') return `/v2/groups/${encodedId}/files`;
  throw new Error(`场景 ${scene} 不支持 /files 富媒体预上传接口（频道场景请直接传 image URL）`);
}

export function inferMsgType(req: SendMessageRequest): { numeric: number; label: string } {
  if (req.msgType !== undefined && req.msgType !== null && String(req.msgType).trim() !== '') {
    const key = String(req.msgType).trim().toLowerCase();
    if (key in MSG_TYPE_MAP) {
      const numeric = MSG_TYPE_MAP[key];
      return { numeric, label: MSG_TYPE_LABELS[numeric] ?? String(numeric) };
    }
    const parsed = Number(key);
    if (Number.isInteger(parsed)) {
      return { numeric: parsed, label: MSG_TYPE_LABELS[parsed] ?? String(parsed) };
    }
    throw new Error(`不支持的 msgType: ${req.msgType}`);
  }

  if (req.media) return { numeric: 7, label: 'media' };
  if (req.markdown) return { numeric: 2, label: 'markdown' };
  if (req.ark) return { numeric: 3, label: 'ark' };
  if (req.embed) return { numeric: 4, label: 'embed' };
  if (req.input_notify) return { numeric: 6, label: 'input_notify' };
  if (req.card) return { numeric: 8, label: 'card' };
  return { numeric: 0, label: 'text' };
}

export function summarizeMessage(req: SendMessageRequest, msgTypeLabel: string): string {
  if (req.content) return req.content.slice(0, 120);
  if (req.markdown && typeof req.markdown.content === 'string') {
    return `[Markdown] ${req.markdown.content.slice(0, 100)}`;
  }
  if (req.media) {
    return `[Media type=${req.media.file_type ?? '?'}] ${req.media.url || req.media.file_name || req.media.file_info?.slice(0, 24) || 'file'}`;
  }
  if (req.embed && typeof req.embed.title === 'string') {
    return `[Embed] ${req.embed.title}`;
  }
  if (req.ark) return `[Ark template=${req.ark.template_id ?? ''}]`;
  if (req.card && typeof req.card.title === 'string') return `[Card] ${req.card.title}`;
  if (req.image) return `[Image] ${req.image}`;
  return `[${msgTypeLabel}]`;
}

export async function uploadMedia(
  kv: KVNamespaceLike,
  config: SystemConfig,
  params: {
    scene: SceneType;
    targetId: string;
    file_type: number;
    url?: string;
    file_data?: string;
    file_name?: string;
    srv_send_msg?: boolean;
    dryRun?: boolean;
  }
): Promise<{ endpoint: string; data: Record<string, unknown>; dryRun: boolean }> {
  const endpoint = resolveMediaEndpoint(params.scene, params.targetId);
  const effectiveDryRun = Boolean(params.dryRun || config.dryRun);

  const body: Record<string, unknown> = {
    file_type: params.file_type,
    srv_send_msg: Boolean(params.srv_send_msg),
  };
  if (params.url) body.url = params.url;
  if (params.file_data) body.file_data = params.file_data;
  if (params.file_name) body.file_name = params.file_name;

  if (effectiveDryRun) {
    return {
      endpoint,
      dryRun: true,
      data: {
        file_uuid: `dryrun_${crypto.randomUUID()}`,
        file_info: `DRY_RUN_FILE_INFO_${crypto.randomUUID().slice(0, 12)}`,
        ttl: 3600,
      },
    };
  }

  const { accessToken } = await getAccessToken(kv, config);
  const resp = await fetch(`${config.qqApiBaseUrl}${endpoint}`, {
    method: 'POST',
    headers: {
      Authorization: `QQBot ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
  if (!resp.ok) {
    const errMsg =
      typeof data.message === 'string'
        ? data.message
        : `QQ 富媒体上传失败 (HTTP ${resp.status})`;
    const err = new Error(errMsg) as Error & { qqResponse?: unknown; httpStatus?: number };
    err.qqResponse = data;
    err.httpStatus = resp.status;
    throw err;
  }

  return { endpoint, data, dryRun: false };
}

export async function sendQqMessage(
  kv: KVNamespaceLike,
  config: SystemConfig,
  req: SendMessageRequest
): Promise<{
  endpoint: string;
  msgTypeLabel: string;
  qqPayload: Record<string, unknown>;
  qqResponse: unknown;
  dryRun: boolean;
}> {
  const endpoint = resolveMessageEndpoint(req.scene, req.targetId);
  const { numeric: msgTypeNum, label: msgTypeLabel } = inferMsgType(req);
  const effectiveDryRun = Boolean(req.dryRun || config.dryRun);

  const qqPayload: Record<string, unknown> = {};
  const isV2 = req.scene === 'c2c' || req.scene === 'group';

  if (isV2) {
    qqPayload.msg_type = msgTypeNum;
  }

  if (req.content !== undefined) qqPayload.content = req.content;
  if (req.markdown) qqPayload.markdown = req.markdown;
  if (req.ark) qqPayload.ark = req.ark;
  if (req.embed) qqPayload.embed = req.embed;
  if (req.card) qqPayload.card = req.card;
  if (req.input_notify) qqPayload.input_notify = req.input_notify;
  if (req.image) qqPayload.image = req.image;
  if (req.keyboard) qqPayload.keyboard = req.keyboard;
  if (req.message_reference) qqPayload.message_reference = req.message_reference;
  if (req.msg_id) qqPayload.msg_id = req.msg_id;
  if (req.event_id) qqPayload.event_id = req.event_id;
  if (req.msg_seq !== undefined) qqPayload.msg_seq = req.msg_seq;

  if (req.media) {
    let fileInfo = req.media.file_info;
    if (!fileInfo && (req.media.url || req.media.file_data)) {
      const mediaReq: MediaPayload = req.media;
      const uploaded = await uploadMedia(kv, config, {
        scene: req.scene,
        targetId: req.targetId,
        file_type: mediaReq.file_type ?? 1,
        url: mediaReq.url,
        file_data: mediaReq.file_data,
        file_name: mediaReq.file_name,
        srv_send_msg: false,
        dryRun: effectiveDryRun,
      });
      fileInfo = String(uploaded.data.file_info ?? '');
    }
    if (!fileInfo) {
      throw new Error('富媒体消息必须提供 media.file_info 或 media.url / media.file_data');
    }
    qqPayload.media = { file_info: fileInfo };
  }

  if (req.extra && typeof req.extra === 'object') {
    Object.assign(qqPayload, req.extra);
  }

  // Validate non-empty payload
  const hasContent =
    Boolean(qqPayload.content) ||
    Boolean(qqPayload.markdown) ||
    Boolean(qqPayload.ark) ||
    Boolean(qqPayload.embed) ||
    Boolean(qqPayload.media) ||
    Boolean(qqPayload.card) ||
    Boolean(qqPayload.input_notify) ||
    Boolean(qqPayload.image) ||
    Boolean(req.extra && Object.keys(req.extra).length > 0);

  if (!hasContent) {
    throw new Error('消息体不能为空，请提供 content、markdown、media、ark、embed、card 或 image');
  }

  if (effectiveDryRun) {
    return {
      endpoint,
      msgTypeLabel,
      qqPayload,
      dryRun: true,
      qqResponse: {
        id: `dryrun_${crypto.randomUUID()}`,
        timestamp: Math.floor(Date.now() / 1000),
        simulated: true,
      },
    };
  }

  const { accessToken } = await getAccessToken(kv, config);
  const resp = await fetch(`${config.qqApiBaseUrl}${endpoint}`, {
    method: 'POST',
    headers: {
      Authorization: `QQBot ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(qqPayload),
  });

  const data = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
  if (!resp.ok) {
    const errMsg =
      typeof data.message === 'string'
        ? data.message
        : `QQ 消息发送失败 (HTTP ${resp.status})`;
    const err = new Error(errMsg) as Error & {
      qqResponse?: unknown;
      qqPayload?: Record<string, unknown>;
      qqEndpoint?: string;
      httpStatus?: number;
    };
    err.qqResponse = data;
    err.qqPayload = qqPayload;
    err.qqEndpoint = endpoint;
    err.httpStatus = resp.status;
    throw err;
  }

  return {
    endpoint,
    msgTypeLabel,
    qqPayload,
    qqResponse: data,
    dryRun: false,
  };
}
