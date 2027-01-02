import type { KVNamespaceLike, SourceTokenRecord } from '../types';
import { timingSafeEqual } from './config-store';
import { getTokenById, sha256Hex } from './token-store';

const OAUTH_CLIENT_PREFIX = 'oauth:client:';
const OAUTH_CSRF_PREFIX = 'oauth:csrf:';
const OAUTH_CODE_PREFIX = 'oauth:code:';
const OAUTH_ACCESS_PREFIX = 'oauth:access:';
const OAUTH_REFRESH_PREFIX = 'oauth:refresh:';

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
  clientId: string;
  sourceTokenId: string;
  scope: string;
  resource: string;
  expiresAt: number;
  createdAt: number;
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
    clientId: string;
    sourceTokenId: string;
    scope: string;
    resource: string;
  }
): Promise<{
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  scope: string;
}> {
  const now = Date.now();
  const accessToken = `qbo_${generateRandomBase64Url(32)}`;
  const refreshToken = `qbr_${generateRandomBase64Url(32)}`;
  const [accessHash, refreshHash] = await Promise.all([
    sha256Hex(accessToken),
    sha256Hex(refreshToken),
  ]);

  const accessRecord: OAuthTokenRecord = {
    clientId: input.clientId,
    sourceTokenId: input.sourceTokenId,
    scope: input.scope,
    resource: input.resource,
    createdAt: now,
    expiresAt: now + OAUTH_ACCESS_TOKEN_TTL_SECONDS * 1000,
  };

  const refreshRecord: OAuthTokenRecord = {
    clientId: input.clientId,
    sourceTokenId: input.sourceTokenId,
    scope: input.scope,
    resource: input.resource,
    createdAt: now,
    expiresAt: now + OAUTH_REFRESH_TOKEN_TTL_SECONDS * 1000,
  };

  await Promise.all([
    kv.put(`${OAUTH_ACCESS_PREFIX}${accessHash}`, JSON.stringify(accessRecord), {
      expirationTtl: OAUTH_ACCESS_TOKEN_TTL_SECONDS,
    }),
    kv.put(`${OAUTH_REFRESH_PREFIX}${refreshHash}`, JSON.stringify(refreshRecord), {
      expirationTtl: OAUTH_REFRESH_TOKEN_TTL_SECONDS,
    }),
  ]);

  return {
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

export async function revokeOAuthToken(kv: KVNamespaceLike, rawToken: string): Promise<void> {
  if (!rawToken) return;
  const hash = await sha256Hex(rawToken);
  await Promise.all([
    kv.delete(`${OAUTH_ACCESS_PREFIX}${hash}`),
    kv.delete(`${OAUTH_REFRESH_PREFIX}${hash}`),
  ]);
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
