import type { KVNamespaceLike, SourceTokenRecord } from '../types';
import { timingSafeEqual } from './config-store';
import { getTokenById, sha256Hex } from './token-store';

const OAUTH_CLIENT_PREFIX = 'oauth:client:';
const OAUTH_CSRF_PREFIX = 'oauth:csrf:';
const OAUTH_CODE_PREFIX = 'oauth:code:';
const OAUTH_ACCESS_PREFIX = 'oauth:access:';
const OAUTH_REFRESH_PREFIX = 'oauth:refresh:';
const OAUTH_GRANT_PREFIX = 'oauth:grant:';
const OAUTH_LOG_PREFIX = 'oauth:log:';
const MAX_TIMESTAMP = 9999999999999;

export const OAUTH_ACCESS_TOKEN_TTL_SECONDS = 24 * 60 * 60; // 24 hours
export const OAUTH_REFRESH_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
export const OAUTH_AUTH_CODE_TTL_SECONDS = 180; // 3 minutes
export const OAUTH_CSRF_TTL_SECONDS = 600; // 10 minutes
export const OAUTH_CLIENT_TTL_SECONDS = 90 * 24 * 60 * 60; // 90 days

export interface OAuthClientRecord {
  clientId: string;
  clientSecretHash?: string;
  clientName: string;
  redirectUris: string[];
  grantTypes: string[];
  responseTypes: string[];
  tokenEndpointAuthMethod: 'none' | 'client_secret_post' | 'client_secret_basic';
  scope: string;
  createdAt: number;
}

export interface OAuthConsentRequest {
  clientId: string;
  redirectUri: string;
  state: string;
  scope: string;
  codeChallenge: string;
  codeChallengeMethod: 'S256';
  resource: string;
  createdAt: number;
}

export interface OAuthAuthCodeRecord {
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  codeChallengeMethod: 'S256';
  sourceTokenId: string;
  scope: string;
  resource: string;
  expiresAt: number;
}

export interface OAuthTokenRecord {
  grantId?: string;
  clientId: string;
  sourceTokenId: string;
  scope: string;
  resource: string;
  expiresAt: number;
  createdAt: number;
}

export interface OAuthGrantRecord {
  grantId: string;
  clientId: string;
  clientName: string;
  sourceTokenId: string;
  sourceTokenName: string;
  scope: string;
  resource: string;
  accessHash: string;
  refreshHash: string;
  ip: string;
  createdAt: string;
  updatedAt: string;
  accessExpiresAt: string;
  refreshExpiresAt: string;
}

export type OAuthAuditEventType =
  | 'register'
  | 'authorize_view'
  | 'authorize_approve'
  | 'authorize_deny'
  | 'token_exchange'
  | 'token_refresh'
  | 'revoke';

export interface OAuthAuditLogRecord {
  id: string;
  key: string;
  timestamp: string;
  event: OAuthAuditEventType;
  status: 'success' | 'failed' | 'denied';
  ip: string;
  clientId?: string;
  clientName?: string;
  redirectUri?: string;
  sourceTokenId?: string;
  sourceTokenName?: string;
  scope?: string;
  detail?: string;
  error?: string;
  userAgent?: string;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function generateRandomBase64Url(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

export async function computePkceS256(codeVerifier: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
  return bytesToBase64Url(new Uint8Array(digest));
}

export async function verifyPkceS256(
  codeVerifier: string,
  expectedChallenge: string
): Promise<boolean> {
  // RFC 7636: verifier length 43..128, unreserved characters only
  if (
    typeof codeVerifier !== 'string' ||
    codeVerifier.length < 43 ||
    codeVerifier.length > 128 ||
    !/^[A-Za-z0-9._~-]+$/.test(codeVerifier)
  ) {
    return false;
  }
  const computed = await computePkceS256(codeVerifier);
  return timingSafeEqual(computed, expectedChallenge);
}

export function isValidRedirectUri(rawUri: string): boolean {
  if (typeof rawUri !== 'string' || rawUri.length === 0 || rawUri.length > 2048) {
    return false;
  }
  let parsed: URL;
  try {
    parsed = new URL(rawUri);
  } catch {
    return false;
  }
  // OAuth 2.1 forbids fragments in redirect URIs
  if (parsed.hash) {
    return false;
  }
  if (parsed.protocol === 'https:') {
    return Boolean(parsed.hostname);
  }
  // RFC 8252 allows http loopback redirect URIs for native/local MCP clients
  if (parsed.protocol === 'http:') {
    const host = parsed.hostname.toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1';
  }
  return false;
}

export async function registerOAuthClient(
  kv: KVNamespaceLike,
  input: {
    clientName: string;
    redirectUris: string[];
    tokenEndpointAuthMethod: 'none' | 'client_secret_post' | 'client_secret_basic';
    scope: string;
  }
): Promise<{ client: OAuthClientRecord; clientSecret?: string }> {
  const clientId = `qbc_${generateRandomBase64Url(18)}`;
  let clientSecret: string | undefined;
  let clientSecretHash: string | undefined;

  if (input.tokenEndpointAuthMethod !== 'none') {
    clientSecret = `qbs_${generateRandomBase64Url(32)}`;
    clientSecretHash = await sha256Hex(clientSecret);
  }

  const client: OAuthClientRecord = {
    clientId,
    clientSecretHash,
    clientName: input.clientName.slice(0, 120),
    redirectUris: input.redirectUris,
    grantTypes: ['authorization_code', 'refresh_token'],
    responseTypes: ['code'],
    tokenEndpointAuthMethod: input.tokenEndpointAuthMethod,
    scope: input.scope,
    createdAt: Math.floor(Date.now() / 1000),
  };

  await kv.put(`${OAUTH_CLIENT_PREFIX}${clientId}`, JSON.stringify(client), {
    expirationTtl: OAUTH_CLIENT_TTL_SECONDS,
  });

  return { client, clientSecret };
}

export async function getOAuthClient(
  kv: KVNamespaceLike,
  clientId: string
): Promise<OAuthClientRecord | null> {
  if (!clientId || clientId.length > 200) return null;
  return kv.get<OAuthClientRecord>(`${OAUTH_CLIENT_PREFIX}${clientId}`, 'json');
}

export async function verifyClientSecret(
  client: OAuthClientRecord,
  providedSecret?: string
): Promise<boolean> {
  if (client.tokenEndpointAuthMethod === 'none') {
    return true;
  }
  if (!client.clientSecretHash || !providedSecret) {
    return false;
  }
  const providedHash = await sha256Hex(providedSecret);
  return timingSafeEqual(providedHash, client.clientSecretHash);
}

export async function createConsentChallenge(
  kv: KVNamespaceLike,
  req: Omit<OAuthConsentRequest, 'createdAt'>
): Promise<string> {
  const csrfToken = generateRandomBase64Url(24);
  const hash = await sha256Hex(csrfToken);
  const record: OAuthConsentRequest = {
    ...req,
    createdAt: Date.now(),
  };
  await kv.put(`${OAUTH_CSRF_PREFIX}${hash}`, JSON.stringify(record), {
    expirationTtl: OAUTH_CSRF_TTL_SECONDS,
  });
  return csrfToken;
}

export async function consumeConsentChallenge(
  kv: KVNamespaceLike,
  csrfToken: string
): Promise<OAuthConsentRequest | null> {
  if (!csrfToken) return null;
  const hash = await sha256Hex(csrfToken);
  const key = `${OAUTH_CSRF_PREFIX}${hash}`;
  const record = await kv.get<OAuthConsentRequest>(key, 'json');
  if (!record) return null;
  await kv.delete(key);
  return record;
}

export async function createAuthorizationCode(
  kv: KVNamespaceLike,
  input: Omit<OAuthAuthCodeRecord, 'expiresAt'>
): Promise<string> {
  const code = `qba_${generateRandomBase64Url(32)}`;
  const hash = await sha256Hex(code);
  const record: OAuthAuthCodeRecord = {
    ...input,
    expiresAt: Date.now() + OAUTH_AUTH_CODE_TTL_SECONDS * 1000,
  };
  await kv.put(`${OAUTH_CODE_PREFIX}${hash}`, JSON.stringify(record), {
    expirationTtl: OAUTH_AUTH_CODE_TTL_SECONDS,
  });
  return code;
}

export async function consumeAuthorizationCode(
  kv: KVNamespaceLike,
  code: string
): Promise<OAuthAuthCodeRecord | null> {
  if (!code) return null;
  const hash = await sha256Hex(code);
  const key = `${OAUTH_CODE_PREFIX}${hash}`;
  const record = await kv.get<OAuthAuthCodeRecord>(key, 'json');
  if (!record) return null;
  // Single-use: delete immediately before validation completes
  await kv.delete(key);
  if (record.expiresAt <= Date.now()) {
    return null;
  }
  return record;
}

export async function issueOAuthTokenPair(
  kv: KVNamespaceLike,
  input: {
    grantId?: string;
    clientId: string;
    clientName?: string;
    sourceTokenId: string;
    sourceTokenName?: string;
    scope: string;
    resource: string;
    ip?: string;
  }
): Promise<{
  grantId: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  scope: string;
}> {
  const now = Date.now();
  const grantId = input.grantId || crypto.randomUUID();
  const accessToken = `qbo_${generateRandomBase64Url(32)}`;
  const refreshToken = `qbr_${generateRandomBase64Url(32)}`;
  const [accessHash, refreshHash] = await Promise.all([
    sha256Hex(accessToken),
    sha256Hex(refreshToken),
  ]);

  const existingGrant = input.grantId
    ? await kv.get<OAuthGrantRecord>(`${OAUTH_GRANT_PREFIX}${input.grantId}`, 'json')
    : null;

  const accessExpiresAtMs = now + OAUTH_ACCESS_TOKEN_TTL_SECONDS * 1000;
  const refreshExpiresAtMs = now + OAUTH_REFRESH_TOKEN_TTL_SECONDS * 1000;

  const accessRecord: OAuthTokenRecord = {
    grantId,
    clientId: input.clientId,
    sourceTokenId: input.sourceTokenId,
    scope: input.scope,
    resource: input.resource,
    createdAt: now,
    expiresAt: accessExpiresAtMs,
  };

  const refreshRecord: OAuthTokenRecord = {
    grantId,
    clientId: input.clientId,
    sourceTokenId: input.sourceTokenId,
    scope: input.scope,
    resource: input.resource,
    createdAt: now,
    expiresAt: refreshExpiresAtMs,
  };

  const grantRecord: OAuthGrantRecord = {
    grantId,
    clientId: input.clientId,
    clientName: input.clientName || existingGrant?.clientName || 'MCP OAuth Client',
    sourceTokenId: input.sourceTokenId,
    sourceTokenName: input.sourceTokenName || existingGrant?.sourceTokenName || input.sourceTokenId,
    scope: input.scope,
    resource: input.resource,
    accessHash,
    refreshHash,
    ip: input.ip || existingGrant?.ip || '127.0.0.1',
    createdAt: existingGrant?.createdAt || new Date(now).toISOString(),
    updatedAt: new Date(now).toISOString(),
    accessExpiresAt: new Date(accessExpiresAtMs).toISOString(),
    refreshExpiresAt: new Date(refreshExpiresAtMs).toISOString(),
  };

  const writes: Promise<void>[] = [
    kv.put(`${OAUTH_ACCESS_PREFIX}${accessHash}`, JSON.stringify(accessRecord), {
      expirationTtl: OAUTH_ACCESS_TOKEN_TTL_SECONDS,
    }),
    kv.put(`${OAUTH_REFRESH_PREFIX}${refreshHash}`, JSON.stringify(refreshRecord), {
      expirationTtl: OAUTH_REFRESH_TOKEN_TTL_SECONDS,
    }),
    kv.put(`${OAUTH_GRANT_PREFIX}${grantId}`, JSON.stringify(grantRecord), {
      expirationTtl: OAUTH_REFRESH_TOKEN_TTL_SECONDS,
    }),
  ];

  // Clean up previous access token when rotating via refresh_token
  if (existingGrant?.accessHash && existingGrant.accessHash !== accessHash) {
    writes.push(kv.delete(`${OAUTH_ACCESS_PREFIX}${existingGrant.accessHash}`));
  }

  await Promise.all(writes);

  return {
    grantId,
    accessToken,
    refreshToken,
    expiresIn: OAUTH_ACCESS_TOKEN_TTL_SECONDS,
    scope: input.scope,
  };
}

export async function consumeRefreshToken(
  kv: KVNamespaceLike,
  rawRefreshToken: string
): Promise<OAuthTokenRecord | null> {
  if (!rawRefreshToken) return null;
  const hash = await sha256Hex(rawRefreshToken);
  const key = `${OAUTH_REFRESH_PREFIX}${hash}`;
  const record = await kv.get<OAuthTokenRecord>(key, 'json');
  if (!record) return null;
  // Refresh token rotation: delete old refresh token upon use
  await kv.delete(key);
  if (record.expiresAt <= Date.now()) {
    return null;
  }
  return record;
}

export async function revokeOAuthToken(
  kv: KVNamespaceLike,
  rawToken: string
): Promise<{ grantId?: string; clientId?: string; sourceTokenId?: string }> {
  if (!rawToken) return {};
  const hash = await sha256Hex(rawToken);
  const [accessRec, refreshRec] = await Promise.all([
    kv.get<OAuthTokenRecord>(`${OAUTH_ACCESS_PREFIX}${hash}`, 'json'),
    kv.get<OAuthTokenRecord>(`${OAUTH_REFRESH_PREFIX}${hash}`, 'json'),
  ]);
  const matched = accessRec || refreshRec;
  if (matched?.grantId) {
    await revokeOAuthGrant(kv, matched.grantId);
    return {
      grantId: matched.grantId,
      clientId: matched.clientId,
      sourceTokenId: matched.sourceTokenId,
    };
  }
  await Promise.all([
    kv.delete(`${OAUTH_ACCESS_PREFIX}${hash}`),
    kv.delete(`${OAUTH_REFRESH_PREFIX}${hash}`),
  ]);
  return {
    clientId: matched?.clientId,
    sourceTokenId: matched?.sourceTokenId,
  };
}

export async function listOAuthGrants(kv: KVNamespaceLike): Promise<
  Array<
    Omit<OAuthGrantRecord, 'accessHash' | 'refreshHash'> & {
      sourceTokenEnabled: boolean;
    }
  >
> {
  const listed = await kv.list({ prefix: OAUTH_GRANT_PREFIX, limit: 200 });
  const records = (
    await Promise.all(listed.keys.map((k) => kv.get<OAuthGrantRecord>(k.name, 'json')))
  ).filter((r): r is OAuthGrantRecord => Boolean(r));

  const now = Date.now();
  const active = records.filter((r) => new Date(r.refreshExpiresAt).getTime() > now);

  const enriched = await Promise.all(
    active.map(async (g) => {
      const tok = await getTokenById(kv, g.sourceTokenId);
      const { accessHash: _a, refreshHash: _r, ...publicGrant } = g;
      return {
        ...publicGrant,
        sourceTokenName: tok?.name || g.sourceTokenName,
        sourceTokenEnabled: Boolean(tok && tok.enabled),
      };
    })
  );

  return enriched.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

export async function revokeOAuthGrant(
  kv: KVNamespaceLike,
  grantId: string
): Promise<OAuthGrantRecord | null> {
  if (!grantId) return null;
  const key = `${OAUTH_GRANT_PREFIX}${grantId}`;
  const grant = await kv.get<OAuthGrantRecord>(key, 'json');
  if (!grant) return null;

  await Promise.all([
    kv.delete(key),
    grant.accessHash ? kv.delete(`${OAUTH_ACCESS_PREFIX}${grant.accessHash}`) : Promise.resolve(),
    grant.refreshHash ? kv.delete(`${OAUTH_REFRESH_PREFIX}${grant.refreshHash}`) : Promise.resolve(),
  ]);
  return grant;
}

export async function writeOAuthAuditLog(
  kv: KVNamespaceLike,
  input: Omit<OAuthAuditLogRecord, 'id' | 'key' | 'timestamp'>,
  retentionDays = 30
): Promise<OAuthAuditLogRecord> {
  const nowMs = Date.now();
  const id = crypto.randomUUID();
  const inverted = String(Math.max(0, MAX_TIMESTAMP - nowMs)).padStart(13, '0');
  const key = `${OAUTH_LOG_PREFIX}${inverted}:${id}`;
  const record: OAuthAuditLogRecord = {
    id,
    key,
    timestamp: new Date(nowMs).toISOString(),
    ...input,
    userAgent: input.userAgent ? input.userAgent.slice(0, 180) : undefined,
  };
  const ttlSeconds = Math.max(60, Math.floor(retentionDays * 86400));
  await kv.put(key, JSON.stringify(record), { expirationTtl: ttlSeconds });
  return record;
}

export async function queryOAuthAuditLogs(
  kv: KVNamespaceLike,
  params: {
    event?: string;
    status?: string;
    keyword?: string;
    limit?: number;
  } = {}
): Promise<{ items: OAuthAuditLogRecord[]; total: number }> {
  const limit = Math.min(200, Math.max(1, params.limit ?? 50));
  const listed = await kv.list({ prefix: OAUTH_LOG_PREFIX, limit: 300 });
  const records = (
    await Promise.all(listed.keys.map((k) => kv.get<OAuthAuditLogRecord>(k.name, 'json')))
  ).filter((r): r is OAuthAuditLogRecord => Boolean(r));

  const eventFilter = params.event?.trim().toLowerCase();
  const statusFilter = params.status?.trim().toLowerCase();
  const keywordFilter = params.keyword?.trim().toLowerCase();

  const filtered = records.filter((item) => {
    if (eventFilter && item.event.toLowerCase() !== eventFilter) return false;
    if (statusFilter && item.status.toLowerCase() !== statusFilter) return false;
    if (keywordFilter) {
      const hay = [
        item.clientName ?? '',
        item.clientId ?? '',
        item.sourceTokenName ?? '',
        item.ip ?? '',
        item.redirectUri ?? '',
        item.detail ?? '',
        item.error ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(keywordFilter)) return false;
    }
    return true;
  });

  return {
    items: filtered.slice(0, limit),
    total: filtered.length,
  };
}

export async function deleteOAuthAuditLog(kv: KVNamespaceLike, key: string): Promise<boolean> {
  if (!key.startsWith(OAUTH_LOG_PREFIX)) return false;
  const existing = await kv.get(key);
  if (!existing) return false;
  await kv.delete(key);
  return true;
}

export async function deleteOAuthAuditLogsBatch(
  kv: KVNamespaceLike,
  keys: string[]
): Promise<number> {
  const validKeys = Array.from(
    new Set(keys.filter((k) => typeof k === 'string' && k.startsWith(OAUTH_LOG_PREFIX)))
  );
  if (validKeys.length === 0) return 0;

  let deleted = 0;
  const chunkSize = 25;
  for (let i = 0; i < validKeys.length; i += chunkSize) {
    const chunk = validKeys.slice(i, i + chunkSize);
    await Promise.all(
      chunk.map(async (k) => {
        await kv.delete(k);
        deleted += 1;
      })
    );
  }
  return deleted;
}

export async function clearOAuthAuditLogs(
  kv: KVNamespaceLike,
  params: { event?: string; status?: string; keyword?: string } = {}
): Promise<number> {
  const hasFilter = Boolean(
    params.event?.trim() || params.status?.trim() || params.keyword?.trim()
  );

  const keys: string[] = [];
  let cursor: string | undefined;
  let pagesFetched = 0;
  do {
    const listed = await kv.list({ prefix: OAUTH_LOG_PREFIX, limit: 500, cursor });
    for (const k of listed.keys) {
      keys.push(k.name);
    }
    cursor = listed.list_complete ? undefined : listed.cursor;
    pagesFetched += 1;
  } while (cursor && pagesFetched < 10);

  if (!hasFilter) {
    return deleteOAuthAuditLogsBatch(kv, keys);
  }

  const records = (
    await Promise.all(keys.map((k) => kv.get<OAuthAuditLogRecord>(k, 'json')))
  ).filter((r): r is OAuthAuditLogRecord => Boolean(r));

  const eventFilter = params.event?.trim().toLowerCase();
  const statusFilter = params.status?.trim().toLowerCase();
  const keywordFilter = params.keyword?.trim().toLowerCase();

  const matchingKeys = records
    .filter((item) => {
      if (eventFilter && item.event.toLowerCase() !== eventFilter) return false;
      if (statusFilter && item.status.toLowerCase() !== statusFilter) return false;
      if (keywordFilter) {
        const hay = [
          item.clientName ?? '',
          item.clientId ?? '',
          item.sourceTokenName ?? '',
          item.ip ?? '',
          item.redirectUri ?? '',
          item.detail ?? '',
          item.error ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(keywordFilter)) return false;
      }
      return true;
    })
    .map((item) => item.key);

  return deleteOAuthAuditLogsBatch(kv, matchingKeys);
}

export async function verifyOAuthAccessToken(
  kv: KVNamespaceLike,
  rawAccessToken: string
): Promise<{ valid: boolean; disabled?: boolean; record?: SourceTokenRecord }> {
  const cleaned = rawAccessToken.trim();
  if (!cleaned.startsWith('qbo_')) {
    return { valid: false };
  }
  const hash = await sha256Hex(cleaned);
  const tokenRec = await kv.get<OAuthTokenRecord>(`${OAUTH_ACCESS_PREFIX}${hash}`, 'json');
  if (!tokenRec || tokenRec.expiresAt <= Date.now()) {
    return { valid: false };
  }

  const sourceRecord = await getTokenById(kv, tokenRec.sourceTokenId);
  if (!sourceRecord) {
    return { valid: false };
  }
  if (!sourceRecord.enabled) {
    return { valid: false, disabled: true, record: sourceRecord };
  }

  return { valid: true, record: sourceRecord };
}
