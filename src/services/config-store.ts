import type { KVNamespaceLike, PublicSystemConfig, SystemConfig } from '../types';

const CONFIG_KEY = 'config:system';

export const DEFAULT_WS_INTENTS = (1 << 25) | (1 << 30);

export const DEFAULT_CONFIG: SystemConfig = {
  qqAppId: '',
  qqAppSecret: '',
  qqApiBaseUrl: 'https://api.sgroup.qq.com',
  qqTokenUrl: 'https://bots.qq.com/app/getAppAccessToken',
  logRetentionDays: 30,
  dryRun: false,
  autoReplyEnabled: true,
  autoReplyMessage: '✅ 绑定成功！备注已更新为：{remark}',
  wsIntents: DEFAULT_WS_INTENTS,
};

export function maskSecret(secret: string): string {
  if (!secret) return '';
  if (secret.length <= 6) return '******';
  return `${secret.slice(0, 3)}${'*'.repeat(Math.min(secret.length - 6, 12))}${secret.slice(-3)}`;
}

export function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);
  const maxLen = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return diff === 0;
}

export function isAdminTokenConfigured(adminToken?: string): boolean {
  return Boolean(adminToken && adminToken.trim().length > 0);
}

export function verifyAdminToken(provided: string | null | undefined, expected?: string): boolean {
  if (!provided || !expected || !expected.trim()) return false;
  return timingSafeEqual(provided.trim(), expected.trim());
}

export async function getSystemConfig(kv: KVNamespaceLike): Promise<SystemConfig> {
  const stored = await kv.get<Partial<SystemConfig>>(CONFIG_KEY, 'json');
  return {
    ...DEFAULT_CONFIG,
    ...(stored ?? {}),
    qqApiBaseUrl: (stored?.qqApiBaseUrl || DEFAULT_CONFIG.qqApiBaseUrl).replace(/\/+$/, ''),
    qqTokenUrl: stored?.qqTokenUrl || DEFAULT_CONFIG.qqTokenUrl,
    logRetentionDays:
      typeof stored?.logRetentionDays === 'number' && stored.logRetentionDays >= 1
        ? Math.min(365, Math.floor(stored.logRetentionDays))
        : DEFAULT_CONFIG.logRetentionDays,
    wsIntents:
      typeof stored?.wsIntents === 'number' && stored.wsIntents > 0
        ? stored.wsIntents
        : DEFAULT_CONFIG.wsIntents,
  };
}

export function toPublicConfig(config: SystemConfig): PublicSystemConfig {
  const { qqAppSecret, ...rest } = config;
  return {
    ...rest,
    hasQqAppSecret: Boolean(qqAppSecret),
    qqAppSecretMasked: maskSecret(qqAppSecret),
  };
}

export async function saveSystemConfig(
  kv: KVNamespaceLike,
  patch: Partial<SystemConfig> & { clearSecret?: boolean }
): Promise<SystemConfig> {
  const current = await getSystemConfig(kv);

  let nextSecret = current.qqAppSecret;
  if (patch.clearSecret) {
    nextSecret = '';
  } else if (typeof patch.qqAppSecret === 'string' && patch.qqAppSecret.trim() !== '') {
    nextSecret = patch.qqAppSecret.trim();
  }

  const nextConfig: SystemConfig = {
    qqAppId: typeof patch.qqAppId === 'string' ? patch.qqAppId.trim() : current.qqAppId,
    qqAppSecret: nextSecret,
    qqApiBaseUrl:
      typeof patch.qqApiBaseUrl === 'string' && patch.qqApiBaseUrl.trim()
        ? patch.qqApiBaseUrl.trim().replace(/\/+$/, '')
        : current.qqApiBaseUrl,
    qqTokenUrl:
      typeof patch.qqTokenUrl === 'string' && patch.qqTokenUrl.trim()
        ? patch.qqTokenUrl.trim()
        : current.qqTokenUrl,
    logRetentionDays:
      typeof patch.logRetentionDays === 'number' && Number.isFinite(patch.logRetentionDays)
        ? Math.min(365, Math.max(1, Math.floor(patch.logRetentionDays)))
        : current.logRetentionDays,
    dryRun: typeof patch.dryRun === 'boolean' ? patch.dryRun : current.dryRun,
    autoReplyEnabled:
      typeof patch.autoReplyEnabled === 'boolean' ? patch.autoReplyEnabled : current.autoReplyEnabled,
    autoReplyMessage:
      typeof patch.autoReplyMessage === 'string' && patch.autoReplyMessage.trim()
        ? patch.autoReplyMessage.trim()
        : current.autoReplyMessage,
    wsIntents:
      typeof patch.wsIntents === 'number' && Number.isFinite(patch.wsIntents) && patch.wsIntents > 0
        ? Math.floor(patch.wsIntents)
        : current.wsIntents,
    updatedAt: new Date().toISOString(),
  };

  await kv.put(CONFIG_KEY, JSON.stringify(nextConfig));
  // Invalidate cached QQ access token whenever AppID or Secret changes
  if (nextConfig.qqAppId !== current.qqAppId || nextConfig.qqAppSecret !== current.qqAppSecret) {
    await kv.delete('qq:access_token');
  }
  return nextConfig;
}
