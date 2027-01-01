import type { Context, MiddlewareHandler } from 'hono';
import { isAdminTokenConfigured, verifyAdminToken } from '../services/config-store';
import { verifySourceToken } from '../services/token-store';
import type { AppBindings, AppVariables } from '../types';

export type AppContext = Context<{ Bindings: AppBindings; Variables: AppVariables }>;

export function extractBearerOrHeader(c: AppContext, headerName: string): string | null {
  const authHeader = c.req.header('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const direct = c.req.header(headerName);
  return direct?.trim() || null;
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

  const provided = extractBearerOrHeader(c, 'x-admin-token');
  if (!verifyAdminToken(provided, c.env.ADMIN_TOKEN)) {
    return c.json({ ok: false, error: '管理员认证失败，请检查 ADMIN_TOKEN' }, 401);
  }

  await next();
};

export const requireSourceToken: MiddlewareHandler<{
  Bindings: AppBindings;
  Variables: AppVariables;
}> = async (c, next) => {
  const rawToken = extractBearerOrHeader(c, 'x-source-token');
  if (!rawToken) {
    return c.json(
      {
        ok: false,
        error: '缺少来源授权 Token，请通过 Authorization: Bearer <token> 或 X-Source-Token 传递',
      },
      401
    );
  }

  const result = await verifySourceToken(c.env.NOTIFY_KV, rawToken);
  if (result.disabled) {
    return c.json({ ok: false, error: '该来源授权 Token 已被管理员禁用' }, 403);
  }
  if (!result.valid || !result.record) {
    return c.json({ ok: false, error: '来源授权 Token 无效' }, 401);
  }

  c.set('sourceToken', result.record);
  await next();
};
