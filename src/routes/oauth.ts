import { Hono } from 'hono';
import { isRequestAdminAuthenticated } from '../middleware/auth';
import { verifyAdminToken } from '../services/config-store';
import {
  consumeAuthorizationCode,
  consumeConsentChallenge,
  consumeRefreshToken,
  createAuthorizationCode,
  createConsentChallenge,
  getOAuthClient,
  isValidRedirectUri,
  issueOAuthTokenPair,
  registerOAuthClient,
  revokeOAuthToken,
  verifyClientSecret,
  verifyPkceS256,
} from '../services/oauth-store';
import { getTokenById, listTokens, verifySourceToken } from '../services/token-store';
import type { AppBindings, AppVariables, SourceTokenRecord } from '../types';
import { resolveBaseOrigin } from '../utils/origin';

const SUPPORTED_SCOPES = ['mcp:tools', 'mcp:resources'];
const DEFAULT_SCOPE = 'mcp:tools mcp:resources';

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getOrigin(c: {
  req: { url: string; header: (name: string) => string | undefined };
}): string {
  return resolveBaseOrigin(
    c.req.url,
    c.req.header('x-forwarded-proto'),
    c.req.header('x-forwarded-host') || c.req.header('host')
  );
}

function setPublicCors(c: { header: (k: string, v: string) => void }, methods = 'GET, POST, OPTIONS') {
  c.header('Access-Control-Allow-Origin', '*');
  c.header('Access-Control-Allow-Methods', methods);
  c.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, MCP-Protocol-Version');
}

function normalizeScope(rawScope?: string): string {
  if (!rawScope || !rawScope.trim()) return DEFAULT_SCOPE;
  const requested = rawScope
    .trim()
    .split(/\s+/)
    .filter((s) => SUPPORTED_SCOPES.includes(s));
  return requested.length > 0 ? Array.from(new Set(requested)).join(' ') : DEFAULT_SCOPE;
}

function parseBasicClientCredentials(
  authHeader?: string
): { clientId?: string; clientSecret?: string } {
  if (!authHeader || !authHeader.toLowerCase().startsWith('basic ')) {
    return {};
  }
  try {
    const decoded = atob(authHeader.slice(6).trim());
    const idx = decoded.indexOf(':');
    if (idx === -1) return {};
    return {
      clientId: decodeURIComponent(decoded.slice(0, idx)),
      clientSecret: decodeURIComponent(decoded.slice(idx + 1)),
    };
  } catch {
    return {};
  }
}

function renderOAuthErrorPage(title: string, detail: string): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} · QQBot Notify OAuth</title>
  <style>
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; background:#0b1120; color:#e2e8f0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; }
    .card { width:100%; max-width:460px; background:#11192c; border:1px solid rgba(148,163,184,.18); border-radius:16px; padding:28px; box-shadow:0 20px 50px rgba(2,6,23,.5); }
    h1 { margin:0 0 10px; font-size:20px; color:#f8fafc; }
    p { margin:0; font-size:14px; line-height:1.6; color:#94a3b8; }
    .badge { display:inline-block; margin-bottom:14px; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:600; background:rgba(239,68,68,.15); color:#fca5a5; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">OAuth 授权请求无效</div>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(detail)}</p>
  </div>
</body>
</html>`;
}

function renderConsentPage(opts: {
  clientName: string;
  clientId: string;
  redirectUri: string;
  scope: string;
  csrfToken: string;
  isAdmin: boolean;
  tokens: SourceTokenRecord[];
  errorMessage?: string;
}): string {
  const enabledTokens = opts.tokens.filter((t) => t.enabled);
  const tokenOptionsHtml = enabledTokens
    .map(
      (t, idx) => `
      <label class="token-opt">
        <input type="radio" name="sourceTokenId" value="${escapeHtml(t.id)}" ${idx === 0 ? 'checked' : ''} />
        <div class="token-meta">
          <div class="token-name">${escapeHtml(t.name)}</div>
          <div class="token-sub">${escapeHtml(t.tokenPrefix)}${t.remark ? ' · ' + escapeHtml(t.remark) : ''}</div>
        </div>
      </label>`
    )
    .join('');

  const scopeLabels = opts.scope
    .split(/\s+/)
    .filter(Boolean)
    .map((s) =>
      s === 'mcp:tools'
        ? '调用 MCP 消息发送、目标查询、富媒体上传与自身日志工具'
        : s === 'mcp:resources'
          ? '读取已收集的 QQ 接收目标列表（qqbot://targets）'
          : s
    );

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>授权 MCP 连接 · QQBot Notify</title>
  <style>
    * { box-sizing:border-box; }
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; background:radial-gradient(circle at top, #172554 0%, #0b1120 55%); color:#e2e8f0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'PingFang SC',sans-serif; }
    .card { width:100%; max-width:500px; background:#11192c; border:1px solid rgba(148,163,184,.18); border-radius:18px; padding:28px; box-shadow:0 24px 60px rgba(2,6,23,.55); }
    .brand { display:flex; align-items:center; gap:10px; margin-bottom:18px; }
    .brand-dot { width:34px; height:34px; border-radius:10px; background:linear-gradient(135deg,#6366f1,#38bdf8); display:flex; align-items:center; justify-content:center; font-weight:700; color:#fff; font-size:15px; }
    .brand-title { font-size:16px; font-weight:700; color:#f8fafc; }
    .brand-sub { font-size:12px; color:#94a3b8; }
    h1 { margin:0 0 8px; font-size:20px; color:#f8fafc; line-height:1.35; }
    .desc { margin:0 0 18px; font-size:13.5px; color:#94a3b8; line-height:1.6; }
    .client-box { background:rgba(15,23,42,.7); border:1px solid rgba(148,163,184,.15); border-radius:12px; padding:12px 14px; margin-bottom:16px; font-size:13px; }
    .client-row { display:flex; justify-content:space-between; gap:12px; padding:4px 0; }
    .client-key { color:#94a3b8; flex-shrink:0; }
    .client-val { color:#e2e8f0; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; word-break:break-all; text-align:right; font-size:12px; }
    .perms { margin:0 0 18px; padding:12px 14px 12px 30px; background:rgba(99,102,241,.08); border:1px solid rgba(99,102,241,.22); border-radius:12px; font-size:13px; color:#cbd5e1; line-height:1.65; }
    .error-box { margin-bottom:16px; padding:10px 12px; border-radius:10px; background:rgba(239,68,68,.15); border:1px solid rgba(239,68,68,.35); color:#fecaca; font-size:13px; }
    .field { margin-bottom:16px; }
    .field label { display:block; font-size:13px; font-weight:600; color:#cbd5e1; margin-bottom:8px; }
    .input { width:100%; padding:11px 13px; border-radius:10px; border:1px solid rgba(148,163,184,.24); background:#0b1222; color:#f8fafc; font-size:14px; outline:none; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; }
    .input:focus { border-color:#6366f1; box-shadow:0 0 0 3px rgba(99,102,241,.2); }
    .hint { margin-top:6px; font-size:12px; color:#94a3b8; line-height:1.5; }
    .token-list { display:flex; flex-direction:column; gap:8px; max-height:220px; overflow:auto; }
    .token-opt { display:flex; align-items:flex-start; gap:10px; padding:10px 12px; border-radius:10px; border:1px solid rgba(148,163,184,.18); background:#0b1222; cursor:pointer; }
    .token-opt:hover { border-color:#6366f1; }
    .token-opt input { margin-top:3px; accent-color:#6366f1; }
    .token-name { font-size:13.5px; font-weight:600; color:#f8fafc; }
    .token-sub { font-size:12px; color:#94a3b8; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; }
    .actions { display:flex; gap:10px; margin-top:20px; }
    .btn { flex:1; padding:11px 16px; border-radius:10px; font-size:14px; font-weight:600; cursor:pointer; border:1px solid transparent; }
    .btn-primary { background:linear-gradient(135deg,#6366f1,#4f46e5); color:#fff; }
    .btn-primary:hover { filter:brightness(1.06); }
    .btn-secondary { background:rgba(148,163,184,.1); border-color:rgba(148,163,184,.2); color:#cbd5e1; }
    .btn-secondary:hover { background:rgba(148,163,184,.16); }
    .footer-note { margin-top:16px; font-size:12px; color:#64748b; text-align:center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">
      <div class="brand-dot">QQ</div>
      <div>
        <div class="brand-title">QQBot Notify · MCP OAuth 2.1</div>
        <div class="brand-sub">标准 OAuth 授权确认</div>
      </div>
    </div>

    <h1>允许「${escapeHtml(opts.clientName)}」连接你的 QQ 通知网关？</h1>
    <p class="desc">授权后，该 AI Agent 将通过标准 OAuth 令牌调用 MCP 接口；随时可在控制台禁用对应来源 Token 立即撤销访问权限。</p>

    <div class="client-box">
      <div class="client-row"><span class="client-key">客户端名称</span><span class="client-val">${escapeHtml(opts.clientName)}</span></div>
      <div class="client-row"><span class="client-key">Client ID</span><span class="client-val">${escapeHtml(opts.clientId)}</span></div>
      <div class="client-row"><span class="client-key">回调地址</span><span class="client-val">${escapeHtml(opts.redirectUri)}</span></div>
    </div>

    <ul class="perms">
      ${scopeLabels.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
    </ul>

    ${opts.errorMessage ? `<div class="error-box">${escapeHtml(opts.errorMessage)}</div>` : ''}

    <form method="POST" action="/oauth/authorize">
      <input type="hidden" name="csrf_token" value="${escapeHtml(opts.csrfToken)}" />

      ${
        opts.isAdmin && enabledTokens.length > 0
          ? `
        <div class="field">
          <label>选择要绑定的来源授权 Token（已识别管理员登录态）</label>
          <div class="token-list">${tokenOptionsHtml}</div>
          <div class="hint">发送审计日志将记录在所选来源名下，日志查询也严格按该来源隔离。</div>
        </div>
      `
          : `
        <div class="field">
          <label for="sourceTokenInput">输入来源授权 Token（qbn_...）</label>
          <input id="sourceTokenInput" name="source_token" type="password" class="input" placeholder="qbn_..." autocomplete="off" />
          <div class="hint">请在控制台「来源 Token」页面复制需要授予此 Agent 的 Token。若已在同浏览器登录管理后台，刷新此页即可直接勾选。</div>
        </div>
      `
      }

      <div class="actions">
        <button class="btn btn-secondary" type="submit" name="decision" value="deny">拒绝</button>
        <button class="btn btn-primary" type="submit" name="decision" value="approve">同意并授权</button>
      </div>
    </form>

    <div class="footer-note">OAuth 2.1 · PKCE (S256) · 令牌绑定至所选来源 Token</div>
  </div>
</body>
</html>`;
}

export function createOAuthRoutes() {
  const router = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

  // CORS preflight for discovery and OAuth endpoints
  const corsPaths = [
    '/.well-known/oauth-protected-resource',
    '/.well-known/oauth-protected-resource/mcp',
    '/.well-known/oauth-authorization-server',
    '/.well-known/openid-configuration',
    '/oauth/register',
    '/oauth/token',
    '/oauth/revoke',
  ];
  for (const path of corsPaths) {
    router.options(path, (c) => {
      setPublicCors(c);
      return c.body(null, 204);
    });
  }

  // RFC 9728: OAuth 2.0 Protected Resource Metadata (root and path-suffixed /mcp)
  const protectedResourceHandler = (c: {
    req: { url: string; header: (name: string) => string | undefined };
    header: (k: string, v: string) => void;
    json: (data: unknown) => Response;
  }) => {
    const origin = getOrigin(c);
    setPublicCors(c, 'GET, OPTIONS');
    c.header('Cache-Control', 'public, max-age=60');
    return c.json({
      resource: `${origin}/mcp`,
      authorization_servers: [origin],
      scopes_supported: SUPPORTED_SCOPES,
      bearer_methods_supported: ['header'],
      resource_name: 'QQBot Notify MCP Server',
    });
  };

  router.get('/.well-known/oauth-protected-resource', (c) => protectedResourceHandler(c));
  router.get('/.well-known/oauth-protected-resource/mcp', (c) => protectedResourceHandler(c));

  // RFC 8414: OAuth 2.0 Authorization Server Metadata (+ OpenID Configuration alias)
  const authServerMetadataHandler = (c: {
    req: { url: string; header: (name: string) => string | undefined };
    header: (k: string, v: string) => void;
    json: (data: unknown) => Response;
  }) => {
    const origin = getOrigin(c);
    setPublicCors(c, 'GET, OPTIONS');
    c.header('Cache-Control', 'public, max-age=60');
    return c.json({
      issuer: origin,
      authorization_endpoint: `${origin}/oauth/authorize`,
      token_endpoint: `${origin}/oauth/token`,
      registration_endpoint: `${origin}/oauth/register`,
      revocation_endpoint: `${origin}/oauth/revoke`,
      response_types_supported: ['code'],
      response_modes_supported: ['query'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      token_endpoint_auth_methods_supported: ['none', 'client_secret_post', 'client_secret_basic'],
      code_challenge_methods_supported: ['S256'],
      scopes_supported: SUPPORTED_SCOPES,
    });
  };

  router.get('/.well-known/oauth-authorization-server', (c) => authServerMetadataHandler(c));
  router.get('/.well-known/openid-configuration', (c) => authServerMetadataHandler(c));

  // RFC 7591: Dynamic Client Registration
  router.post('/oauth/register', async (c) => {
    setPublicCors(c, 'POST, OPTIONS');
    let body: Record<string, unknown>;
    try {
      body = (await c.req.json()) as Record<string, unknown>;
    } catch {
      return c.json({ error: 'invalid_client_metadata', error_description: 'Invalid JSON body' }, 400);
    }

    const rawRedirectUris = body.redirect_uris;
    if (!Array.isArray(rawRedirectUris) || rawRedirectUris.length === 0 || rawRedirectUris.length > 10) {
      return c.json(
        {
          error: 'invalid_redirect_uri',
          error_description: 'redirect_uris must be a non-empty array (max 10 URIs)',
        },
        400
      );
    }

    const redirectUris: string[] = [];
    for (const uri of rawRedirectUris) {
      if (typeof uri !== 'string' || !isValidRedirectUri(uri)) {
        return c.json(
          {
            error: 'invalid_redirect_uri',
            error_description: 'Each redirect_uri must be a valid https:// or localhost http:// URL without fragments',
          },
          400
        );
      }
      redirectUris.push(uri);
    }

    const rawMethod =
      typeof body.token_endpoint_auth_method === 'string'
        ? body.token_endpoint_auth_method.trim()
        : 'none';
    const tokenEndpointAuthMethod =
      rawMethod === 'client_secret_post' || rawMethod === 'client_secret_basic' ? rawMethod : 'none';

    const clientName =
      typeof body.client_name === 'string' && body.client_name.trim()
        ? body.client_name.trim()
        : 'MCP OAuth Client';

    const scope = normalizeScope(typeof body.scope === 'string' ? body.scope : undefined);

    const { client, clientSecret } = await registerOAuthClient(c.env.NOTIFY_KV, {
      clientName,
      redirectUris,
      tokenEndpointAuthMethod,
      scope,
    });

    const responsePayload: Record<string, unknown> = {
      client_id: client.clientId,
      client_id_issued_at: client.createdAt,
      client_name: client.clientName,
      redirect_uris: client.redirectUris,
      grant_types: client.grantTypes,
      response_types: client.responseTypes,
      token_endpoint_auth_method: client.tokenEndpointAuthMethod,
      scope: client.scope,
    };

    if (clientSecret) {
      responsePayload.client_secret = clientSecret;
      responsePayload.client_secret_expires_at = 0;
    }

    return c.json(responsePayload, 201);
  });

  // OAuth 2.1 Authorization Endpoint (GET: render consent screen)
  router.get('/oauth/authorize', async (c) => {
    const responseType = c.req.query('response_type') || '';
    const clientId = c.req.query('client_id') || '';
    const redirectUri = c.req.query('redirect_uri') || '';
    const state = c.req.query('state') || '';
    const scope = normalizeScope(c.req.query('scope'));
    const codeChallenge = c.req.query('code_challenge') || '';
    const codeChallengeMethod = c.req.query('code_challenge_method') || '';
    const resource = c.req.query('resource') || `${getOrigin(c)}/mcp`;

    const client = await getOAuthClient(c.env.NOTIFY_KV, clientId);
    if (!client) {
      return c.html(
        renderOAuthErrorPage('未注册的客户端', 'client_id 不存在或已过期，请让客户端重新发起 OAuth 注册。'),
        400
      );
    }

    if (!redirectUri || !client.redirectUris.includes(redirectUri)) {
      return c.html(
        renderOAuthErrorPage('回调地址不匹配', 'redirect_uri 与该客户端注册的地址不一致，已拒绝重定向。'),
        400
      );
    }

    const redirectError = (error: string, description: string) => {
      const target = new URL(redirectUri);
      target.searchParams.set('error', error);
      target.searchParams.set('error_description', description);
      if (state) target.searchParams.set('state', state);
      return c.redirect(target.toString(), 302);
    };

    if (responseType !== 'code') {
      return redirectError('unsupported_response_type', 'Only response_type=code is supported');
    }

    if (
      !codeChallenge ||
      codeChallengeMethod !== 'S256' ||
      !/^[A-Za-z0-9_-]{43,128}$/.test(codeChallenge)
    ) {
      return redirectError(
        'invalid_request',
        'PKCE S256 (valid base64url code_challenge & code_challenge_method=S256) is required'
      );
    }

    const csrfToken = await createConsentChallenge(c.env.NOTIFY_KV, {
      clientId: client.clientId,
      redirectUri,
      state,
      scope,
      codeChallenge,
      codeChallengeMethod: 'S256',
      resource,
    });

    const isAdmin = await isRequestAdminAuthenticated(c);
    const tokens = isAdmin ? await listTokens(c.env.NOTIFY_KV) : [];

    c.header('Cache-Control', 'no-store');
    return c.html(
      renderConsentPage({
        clientName: client.clientName,
        clientId: client.clientId,
        redirectUri,
        scope,
        csrfToken,
        isAdmin,
        tokens,
      })
    );
  });

  // OAuth 2.1 Authorization Endpoint (POST: process approval/denial)
  router.post('/oauth/authorize', async (c) => {
    const reqOrigin = c.req.header('origin');
    const expectedOrigin = getOrigin(c);
    if (reqOrigin && reqOrigin !== expectedOrigin) {
      return c.html(
        renderOAuthErrorPage('跨站请求被拒绝', '授权表单必须从本服务域名提交。'),
        403
      );
    }

    const form = await c.req.parseBody();
    const csrfToken = typeof form.csrf_token === 'string' ? form.csrf_token : '';
    const decision = typeof form.decision === 'string' ? form.decision : 'deny';
    const selectedTokenId = typeof form.sourceTokenId === 'string' ? form.sourceTokenId.trim() : '';
    const rawSourceToken = typeof form.source_token === 'string' ? form.source_token.trim() : '';
    const rawAdminToken = typeof form.admin_token === 'string' ? form.admin_token.trim() : '';

    const consentReq = await consumeConsentChallenge(c.env.NOTIFY_KV, csrfToken);
    if (!consentReq) {
      return c.html(
        renderOAuthErrorPage('授权会话已过期', '本次授权确认已超时或已被使用，请返回 AI Agent 平台重新发起连接。'),
        400
      );
    }

    const client = await getOAuthClient(c.env.NOTIFY_KV, consentReq.clientId);
    if (!client || !client.redirectUris.includes(consentReq.redirectUri)) {
      return c.html(renderOAuthErrorPage('客户端校验失败', '客户端或回调地址无效。'), 400);
    }

    if (decision !== 'approve') {
      const target = new URL(consentReq.redirectUri);
      target.searchParams.set('error', 'access_denied');
      target.searchParams.set('error_description', 'User denied the authorization request');
      if (consentReq.state) target.searchParams.set('state', consentReq.state);
      return c.redirect(target.toString(), 302);
    }

    const isAdmin =
      (await isRequestAdminAuthenticated(c)) ||
      (rawAdminToken ? verifyAdminToken(rawAdminToken, c.env.ADMIN_TOKEN) : false);

    let chosenSource: SourceTokenRecord | null = null;
    let errorMessage = '';

    if (isAdmin && selectedTokenId) {
      const rec = await getTokenById(c.env.NOTIFY_KV, selectedTokenId);
      if (!rec) {
        errorMessage = '所选来源 Token 不存在，请重新选择';
      } else if (!rec.enabled) {
        errorMessage = '所选来源 Token 已被禁用，请选择已启用的 Token';
      } else {
        chosenSource = rec;
      }
    } else if (rawSourceToken) {
      const verified = await verifySourceToken(c.env.NOTIFY_KV, rawSourceToken);
      if (verified.disabled) {
        errorMessage = '该来源授权 Token 已被禁用，请先在控制台启用';
      } else if (!verified.valid || !verified.record) {
        errorMessage = '来源授权 Token 无效，请检查是否完整复制了 qbn_...';
      } else {
        chosenSource = verified.record;
      }
    } else {
      errorMessage = '请选择或输入一个有效的来源授权 Token（qbn_...）';
    }

    if (!chosenSource) {
      const freshCsrf = await createConsentChallenge(c.env.NOTIFY_KV, {
        clientId: consentReq.clientId,
        redirectUri: consentReq.redirectUri,
        state: consentReq.state,
        scope: consentReq.scope,
        codeChallenge: consentReq.codeChallenge,
        codeChallengeMethod: 'S256',
        resource: consentReq.resource,
      });
      const tokens = isAdmin ? await listTokens(c.env.NOTIFY_KV) : [];
      c.header('Cache-Control', 'no-store');
      return c.html(
        renderConsentPage({
          clientName: client.clientName,
          clientId: client.clientId,
          redirectUri: consentReq.redirectUri,
          scope: consentReq.scope,
          csrfToken: freshCsrf,
          isAdmin,
          tokens,
          errorMessage,
        }),
        400
      );
    }

    const code = await createAuthorizationCode(c.env.NOTIFY_KV, {
      clientId: consentReq.clientId,
      redirectUri: consentReq.redirectUri,
      codeChallenge: consentReq.codeChallenge,
      codeChallengeMethod: 'S256',
      sourceTokenId: chosenSource.id,
      scope: consentReq.scope,
      resource: consentReq.resource,
    });

    const target = new URL(consentReq.redirectUri);
    target.searchParams.set('code', code);
    if (consentReq.state) {
      target.searchParams.set('state', consentReq.state);
    }
    return c.redirect(target.toString(), 302);
  });

  // OAuth 2.1 Token Endpoint (authorization_code + refresh_token)
  router.post('/oauth/token', async (c) => {
    setPublicCors(c, 'POST, OPTIONS');
    c.header('Cache-Control', 'no-store');
    c.header('Pragma', 'no-cache');

    let params: Record<string, string> = {};
    const contentType = (c.req.header('content-type') || '').toLowerCase();
    try {
      if (contentType.includes('application/json')) {
        const raw = (await c.req.json()) as Record<string, unknown>;
        for (const [k, v] of Object.entries(raw)) {
          if (typeof v === 'string') params[k] = v;
        }
      } else {
        const body = await c.req.parseBody();
        for (const [k, v] of Object.entries(body)) {
          if (typeof v === 'string') params[k] = v;
        }
      }
    } catch {
      return c.json({ error: 'invalid_request', error_description: 'Malformed token request body' }, 400);
    }

    const basicCreds = parseBasicClientCredentials(c.req.header('authorization'));
    const clientId = (basicCreds.clientId || params.client_id || '').trim();
    const clientSecret = basicCreds.clientSecret || params.client_secret;
    const grantType = (params.grant_type || '').trim();

    if (!clientId) {
      return c.json({ error: 'invalid_client', error_description: 'Missing client_id' }, 401);
    }

    const client = await getOAuthClient(c.env.NOTIFY_KV, clientId);
    if (!client) {
      return c.json({ error: 'invalid_client', error_description: 'Unknown client_id' }, 401);
    }

    const secretOk = await verifyClientSecret(client, clientSecret);
    if (!secretOk) {
      return c.json({ error: 'invalid_client', error_description: 'Invalid client credentials' }, 401);
    }

    if (grantType === 'authorization_code') {
      const code = (params.code || '').trim();
      const redirectUri = (params.redirect_uri || '').trim();
      const codeVerifier = (params.code_verifier || '').trim();

      if (!code || !redirectUri || !codeVerifier) {
        return c.json(
          {
            error: 'invalid_request',
            error_description: 'code, redirect_uri, and code_verifier are required',
          },
          400
        );
      }

      const authCode = await consumeAuthorizationCode(c.env.NOTIFY_KV, code);
      if (!authCode) {
        return c.json(
          { error: 'invalid_grant', error_description: 'Authorization code is invalid, expired, or already used' },
          400
        );
      }

      if (authCode.clientId !== client.clientId || authCode.redirectUri !== redirectUri) {
        return c.json(
          { error: 'invalid_grant', error_description: 'Authorization code does not match client or redirect_uri' },
          400
        );
      }

      const pkceOk = await verifyPkceS256(codeVerifier, authCode.codeChallenge);
      if (!pkceOk) {
        return c.json({ error: 'invalid_grant', error_description: 'PKCE code_verifier mismatch' }, 400);
      }

      const sourceRecord = await getTokenById(c.env.NOTIFY_KV, authCode.sourceTokenId);
      if (!sourceRecord || !sourceRecord.enabled) {
        return c.json(
          { error: 'invalid_grant', error_description: 'Bound source token is disabled or removed' },
          400
        );
      }

      const issued = await issueOAuthTokenPair(c.env.NOTIFY_KV, {
        clientId: client.clientId,
        sourceTokenId: sourceRecord.id,
        scope: authCode.scope,
        resource: authCode.resource,
      });

      return c.json({
        access_token: issued.accessToken,
        token_type: 'Bearer',
        expires_in: issued.expiresIn,
        refresh_token: issued.refreshToken,
        scope: issued.scope,
      });
    }

    if (grantType === 'refresh_token') {
      const refreshToken = (params.refresh_token || '').trim();
      if (!refreshToken) {
        return c.json({ error: 'invalid_request', error_description: 'Missing refresh_token' }, 400);
      }

      const stored = await consumeRefreshToken(c.env.NOTIFY_KV, refreshToken);
      if (!stored || stored.clientId !== client.clientId) {
        return c.json(
          { error: 'invalid_grant', error_description: 'Refresh token is invalid, expired, or revoked' },
          400
        );
      }

      const sourceRecord = await getTokenById(c.env.NOTIFY_KV, stored.sourceTokenId);
      if (!sourceRecord || !sourceRecord.enabled) {
        return c.json(
          { error: 'invalid_grant', error_description: 'Bound source token is disabled or removed' },
          400
        );
      }

      const issued = await issueOAuthTokenPair(c.env.NOTIFY_KV, {
        clientId: client.clientId,
        sourceTokenId: sourceRecord.id,
        scope: stored.scope,
        resource: stored.resource,
      });

      return c.json({
        access_token: issued.accessToken,
        token_type: 'Bearer',
        expires_in: issued.expiresIn,
        refresh_token: issued.refreshToken,
        scope: issued.scope,
      });
    }

    return c.json(
      { error: 'unsupported_grant_type', error_description: 'Supported grant_types: authorization_code, refresh_token' },
      400
    );
  });

  // RFC 7009: Token Revocation Endpoint
  router.post('/oauth/revoke', async (c) => {
    setPublicCors(c, 'POST, OPTIONS');
    try {
      const contentType = (c.req.header('content-type') || '').toLowerCase();
      let token = '';
      if (contentType.includes('application/json')) {
        const raw = (await c.req.json()) as Record<string, unknown>;
        token = typeof raw.token === 'string' ? raw.token.trim() : '';
      } else {
        const body = await c.req.parseBody();
        token = typeof body.token === 'string' ? body.token.trim() : '';
      }
      if (token) {
        await revokeOAuthToken(c.env.NOTIFY_KV, token);
      }
    } catch {
      // RFC 7009 specifies 200 OK even if token is invalid/unknown
    }
    return c.json({ ok: true }, 200);
  });

  return router;
}
