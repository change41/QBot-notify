import type { Context, MiddlewareHandler } from 'hono';
import { isAdminTokenConfigured, timingSafeEqual, verifyAdminToken } from '../services/config-store';
import { verifyOAuthAccessToken } from '../services/oauth-store';
import { verifySourceToken } from '../services/token-store';
import type { AppBindings, AppVariables } from '../types';
import { resolveBaseOrigin } from '../utils/origin';

export type AppContext = Context<{ Bindings: AppBindings; Variables: AppVariables }>;

export const SESSION_COOKIE_NAME = 'qqbot_session';
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function signSessionPayload(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret.trim()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return bytesToHex(new Uint8Array(sig));
}

export async function createAdminSessionCookieValue(
  adminToken: string,
  ttlSeconds = SESSION_TTL_SECONDS
): Promise<{ value: string; expiresAt: number }> {
  const expiresAt = Date.now() + ttlSeconds * 1000;
  const payload = `v1.${expiresAt}`;
  const sig = await signSessionPayload(payload, adminToken);
  return {
    value: `${payload}.${sig}`,
    expiresAt,
  };
}

function parseCookieHeader(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export async function verifyAdminSessionCookie(
  cookieHeader: string | undefined,
  adminToken?: string
): Promise<boolean> {
  if (!adminToken || !adminToken.trim()) return false;
  const raw = parseCookieHeader(cookieHeader, SESSION_COOKIE_NAME);
  if (!raw) return false;

  const parts = raw.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return false;

  const expiresAt = Number(parts[1]);
  const providedSig = parts[2];
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now() || !providedSig) {
    return false;
  }

  const expectedSig = await signSessionPayload(`v1.${expiresAt}`, adminToken);
  return timingSafeEqual(providedSig, expectedSig);
}

export function isHttpsRequest(c: AppContext): boolean {
  const proto = c.req.header('x-forwarded-proto');
  if (proto) return proto.split(',')[0].trim().toLowerCase() === 'https';
  return c.req.url.startsWith('https://');
}

export function buildSessionSetCookieHeader(
  value: string,
  isHttps: boolean,
  maxAgeSeconds = SESSION_TTL_SECONDS
): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
    'HttpOnly',
  ];
  if (isHttps) {
    parts.push('SameSite=None', 'Secure');
  } else {
    parts.push('SameSite=Lax');
  }
  return parts.join('; ');
}

export function extractBearerOrHeader(c: AppContext, headerName: string): string | null {
  const authHeader = c.req.header('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const direct = c.req.header(headerName);
  return direct?.trim() || null;
}

export async function isRequestAdminAuthenticated(c: AppContext): Promise<boolean> {
  if (!isAdminTokenConfigured(c.env.ADMIN_TOKEN)) return false;

  const provided = extractBearerOrHeader(c, 'x-admin-token');
  if (provided && verifyAdminToken(provided, c.env.ADMIN_TOKEN)) {
    return true;
  }

  return verifyAdminSessionCookie(c.req.header('cookie'), c.env.ADMIN_TOKEN);
}

export function extractClientIp(c: AppContext): string {
  const cfIp = c.req.header('cf-connecting-ip');
  if (cfIp) return cfIp.trim();

  const forwarded = c.req.header('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  const realIp = c.req.header('x-real-ip');
  if (realIp) return realIp.trim();

  return '127.0.0.1';
}

export const attachClientIp: MiddlewareHandler<{
  Bindings: AppBindings;
  Variables: AppVariables;
}> = async (c, next) => {
  c.set('clientIp', extractClientIp(c));
  await next();
};

export const requireAdmin: MiddlewareHandler<{
  Bindings: AppBindings;
  Variables: AppVariables;
}> = async (c, next) => {
  if (!isAdminTokenConfigured(c.env.ADMIN_TOKEN)) {
    return c.json(
      {
        ok: false,
        error: '服务端未配置 ADMIN_TOKEN 环境变量，请先在 Cloudflare Workers Variables/Secrets 或 .dev.vars 中配置',
      },
      503
    );
  }

  const authenticated = await isRequestAdminAuthenticated(c);
  if (!authenticated) {
    return c.json({ ok: false, error: '管理员认证失败，请重新登录' }, 401);
  }

  await next();
};

function attachWwwAuthenticate(c: AppContext, errorCode?: string) {
  const origin = resolveBaseOrigin(
    c.req.url,
    c.req.header('x-forwarded-proto'),
    c.req.header('x-forwarded-host') || c.req.header('host')
  );
  const metadataUrl = `${origin}/.well-known/oauth-protected-resource`;
  const parts = [`Bearer realm="qqbot-notify"`, `resource_metadata="${metadataUrl}"`];
  if (errorCode) {
    parts.push(`error="${errorCode}"`);
  }
  c.header('WWW-Authenticate', parts.join(', '));
  c.header('Access-Control-Expose-Headers', 'WWW-Authenticate, Mcp-Session-Id');
}

export const requireSourceToken: MiddlewareHandler<{
  Bindings: AppBindings;
  Variables: AppVariables;
}> = async (c, next) => {
  if (c.req.method === 'OPTIONS') {
    await next();
    return;
  }

  const rawToken = extractBearerOrHeader(c, 'x-source-token');
  if (!rawToken) {
    attachWwwAuthenticate(c);
    return c.json(
      {
        ok: false,
        error: '缺少授权令牌，请通过 OAuth 2.1 授权或使用 Authorization: Bearer <token> 传递',
      },
      401
    );
  }

  const result = rawToken.startsWith('qbo_')
    ? await verifyOAuthAccessToken(c.env.NOTIFY_KV, rawToken)
    : await verifySourceToken(c.env.NOTIFY_KV, rawToken);

  if (result.disabled) {
    return c.json({ ok: false, error: '该来源授权 Token 已被管理员禁用' }, 403);
  }
  if (!result.valid || !result.record) {
    attachWwwAuthenticate(c, 'invalid_token');
    return c.json({ ok: false, error: '授权令牌无效或已过期' }, 401);
  }

  c.set('sourceToken', result.record);
  await next();
};
