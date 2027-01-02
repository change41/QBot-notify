import { Hono } from 'hono';
import { isRequestAdminAuthenticated } from '../middleware/auth';
import { getSystemConfig, verifyAdminToken } from '../services/config-store';
import {
  consumeAuthorizationCode,
  consumeConsentChallenge,
  consumeRefreshToken,
  createAuthorizationCode,
  createConsentChallenge,
  getOAuthClient,
  isValidRedirectUri,
  issueOAuthTokenPair,
  type OAuthAuditEventType,
  registerOAuthClient,
  revokeOAuthToken,
  verifyClientSecret,
  verifyPkceS256,
  writeOAuthAuditLog,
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

async function logOAuthEvent(
  kv: AppBindings['NOTIFY_KV'],
  ip: string,
  userAgent: string | undefined,
  data: {
    event: OAuthAuditEventType;
    status: 'success' | 'failed' | 'denied';
    clientId?: string;
    clientName?: string;
    redirectUri?: string;
    sourceTokenId?: string;
    sourceTokenName?: string;
    scope?: string;
    detail?: string;
    error?: string;
  }
) {
  try {
    const cfg = await getSystemConfig(kv);
    await writeOAuthAuditLog(
      kv,
      {
        ...data,
        ip,
        userAgent,
      },
      cfg.logRetentionDays
    );
  } catch {
    // Do not block OAuth flow on audit write failure
  }
}

function renderOAuthErrorPage(title: string, detail: string): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} · QQBot Notify</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing:border-box; }
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; background-color:#070b14; background-image:radial-gradient(840px circle at 12% -8%, rgba(99,102,241,.22), transparent 56%), radial-gradient(720px circle at 92% 4%, rgba(244,63,94,.16), transparent 52%), radial-gradient(rgba(148,163,184,.1) 1px, transparent 1px); background-size:100% 100%, 100% 100%, 26px 26px; color:#f1f5f9; font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif; }
    .card { width:100%; max-width:440px; background:linear-gradient(180deg, rgba(21,30,50,.92), rgba(13,19,34,.96)); border:1px solid rgba(148,163,184,.24); border-radius:16px; padding:30px; box-shadow:0 28px 70px rgba(2,6,23,.7), inset 0 1px 0 rgba(255,255,255,.08); backdrop-filter:blur(16px); }
    h1 { margin:0 0 10px; font-size:20px; font-weight:700; color:#f8fafc; letter-spacing:-0.02em; }
    p { margin:0; font-size:14px; line-height:1.65; color:#94a3b8; }
    .status-label { display:inline-block; margin-bottom:14px; padding:3px 8px; border-radius:5px; font-size:12px; font-weight:600; background:rgba(244,63,94,.15); color:#fb7185; }
  </style>
</head>
<body>
  <div class="card">
    <div class="status-label">授权请求无效</div>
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
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing:border-box; }
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; background-color:#070b14; background-image:radial-gradient(900px circle at 12% -8%, rgba(99,102,241,.24), transparent 56%), radial-gradient(760px circle at 92% 6%, rgba(14,165,233,.18), transparent 52%), radial-gradient(640px circle at 70% 96%, rgba(139,92,246,.14), transparent 58%), radial-gradient(rgba(148,163,184,.09) 1px, transparent 1px); background-size:100% 100%, 100% 100%, 100% 100%, 26px 26px; color:#f1f5f9; font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif; -webkit-font-smoothing:antialiased; }
    .card { width:100%; max-width:520px; background:linear-gradient(180deg, rgba(21,30,50,.9), rgba(13,19,34,.96)); border:1px solid rgba(148,163,184,.24); border-radius:18px; padding:32px; box-shadow:0 28px 70px rgba(2,6,23,.7), inset 0 1px 0 rgba(255,255,255,.08); backdrop-filter:blur(18px); }
    .brand { display:flex; align-items:center; gap:11px; margin-bottom:20px; }
    .brand-icon { width:36px; height:36px; border-radius:10px; background:linear-gradient(135deg,#6366f1 0%,#3b82f6 58%,#06b6d4 100%); display:grid; place-items:center; color:#fff; box-shadow:inset 0 1px 0 rgba(255,255,255,.28), 0 6px 18px -4px rgba(59,130,246,.55); flex-shrink:0; }
    .brand-icon svg { width:18px; height:18px; }
    .brand-title { font-size:15.5px; font-weight:700; color:#f8fafc; letter-spacing:-0.02em; }
    .brand-sub { font-size:12px; color:#93a3bc; margin-top:1px; }
    h1 { margin:0 0 8px; font-size:20px; font-weight:700; color:#f8fafc; line-height:1.35; letter-spacing:-0.02em; text-wrap:balance; }
    .desc { margin:0 0 18px; font-size:13.5px; color:#93a3bc; line-height:1.6; }
    .client-box { background:rgba(9,14,26,.72); border:1px solid rgba(148,163,184,.16); border-radius:11px; padding:12px 14px; margin-bottom:16px; font-size:13px; }
    .client-row { display:flex; justify-content:space-between; gap:12px; padding:5px 0; border-bottom:1px solid rgba(148,163,184,.1); }
    .client-row:last-child { border-bottom:0; }
    .client-key { color:#93a3bc; flex-shrink:0; }
    .client-val { color:#e2e8f0; font-family:"JetBrains Mono",ui-monospace,monospace; word-break:break-all; text-align:right; font-size:12px; }
    .perms { margin:0 0 18px; padding:12px 14px 12px 30px; background:linear-gradient(135deg, rgba(99,102,241,.14), rgba(56,189,248,.1)); border:1px solid rgba(129,140,248,.28); border-radius:11px; font-size:13px; color:#e2e8f0; line-height:1.65; }
    .error-box { margin-bottom:16px; padding:10px 12px; border-radius:8px; background:rgba(244,63,94,.15); border:1px solid rgba(244,63,94,.34); color:#fda4af; font-size:13px; }
    .field { margin-bottom:16px; }
    .field label { display:block; font-size:13px; font-weight:600; color:#cbd5e1; margin-bottom:8px; }
    .input { width:100%; padding:10px 12px; border-radius:9px; border:1px solid rgba(148,163,184,.26); background:rgba(9,14,26,.78); color:#f8fafc; font-size:13.5px; outline:none; font-family:"JetBrains Mono",ui-monospace,monospace; transition:border-color .15s, box-shadow .15s; }
    .input:focus { border-color:#6366f1; box-shadow:0 0 0 3px rgba(99,102,241,.28); }
    .hint { margin-top:6px; font-size:12px; color:#93a3bc; line-height:1.5; }
    .token-list { display:flex; flex-direction:column; gap:8px; max-height:220px; overflow:auto; }
    .token-opt { display:flex; align-items:flex-start; gap:10px; padding:10px 12px; border-radius:10px; border:1px solid rgba(148,163,184,.2); background:rgba(9,14,26,.72); cursor:pointer; transition:border-color .15s, background .15s; }
    .token-opt:hover { border-color:#6366f1; background:rgba(30,42,68,.85); }
    .token-opt input { margin-top:3px; accent-color:#6366f1; }
    .token-name { font-size:13.5px; font-weight:600; color:#f8fafc; }
    .token-sub { font-size:12px; color:#93a3bc; font-family:"JetBrains Mono",ui-monospace,monospace; margin-top:2px; }
    .actions { display:flex; gap:10px; margin-top:20px; }
    .btn { flex:1; padding:10px 16px; border-radius:9px; font-size:13.5px; font-weight:600; cursor:pointer; border:1px solid transparent; transition:background .15s, border-color .15s, transform .12s, box-shadow .15s; }
    .btn:active { transform:scale(.985); }
    .btn-primary { background:linear-gradient(135deg,#6366f1 0%,#4f46e5 52%,#2563eb 100%); border-color:rgba(129,140,248,.45); color:#fff; box-shadow:inset 0 1px 0 rgba(255,255,255,.24), 0 8px 22px -6px rgba(79,70,229,.6); }
    .btn-primary:hover { background:linear-gradient(135deg,#7376f8 0%,#5b52f0 52%,#3b82f6 100%); }
    .btn-secondary { background:rgba(9,14,26,.72); border-color:rgba(148,163,184,.26); color:#cbd5e1; }
    .btn-secondary:hover { background:rgba(30,42,68,.85); border-color:#6366f1; }
    .footer-note { margin-top:18px; font-size:12px; color:#64748b; text-align:center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">
      <div class="brand-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
      </div>
      <div>
        <div class="brand-title">QQBot Notify</div>
        <div class="brand-sub">MCP OAuth 2.1 授权确认</div>
      </div>
    </div>

    <h1>允许「${escapeHtml(opts.clientName)}」连接你的通知网关？</h1>
    <p class="desc">授权后，该 AI Agent 将通过标准 OAuth 令牌调用 MCP 接口；随时可在控制台「OAuth 记录」或「来源 Token」中立即撤销访问权限。</p>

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
    const ip = c.get('clientIp') || '127.0.0.1';
    const ua = c.req.header('user-agent');

    let body: Record<string, unknown>;
    try {
      body = (await c.req.json()) as Record<string, unknown>;
    } catch {
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'register',
        status: 'failed',
        error: 'Invalid JSON body',
      });
      return c.json({ error: 'invalid_client_metadata', error_description: 'Invalid JSON body' }, 400);
    }

    const clientName =
      typeof body.client_name === 'string' && body.client_name.trim()
        ? body.client_name.trim()
        : 'MCP OAuth Client';

    const rawRedirectUris = body.redirect_uris;
    if (!Array.isArray(rawRedirectUris) || rawRedirectUris.length === 0 || rawRedirectUris.length > 10) {
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'register',
        status: 'failed',
        clientName,
        error: 'redirect_uris 必须为 1~10 个合法回调地址',
      });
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
        await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
          event: 'register',
          status: 'failed',
          clientName,
          error: '包含非法 redirect_uri（仅允许 https 或本地 loopback）',
        });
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

    const scope = normalizeScope(typeof body.scope === 'string' ? body.scope : undefined);

    const { client, clientSecret } = await registerOAuthClient(c.env.NOTIFY_KV, {
      clientName,
      redirectUris,
      tokenEndpointAuthMethod,
      scope,
    });

    await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
      event: 'register',
      status: 'success',
      clientId: client.clientId,
      clientName: client.clientName,
      redirectUri: redirectUris[0],
      scope: client.scope,
      detail: `动态注册成功（认证方式: ${client.tokenEndpointAuthMethod}，回调数: ${redirectUris.length}）`,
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
    const ip = c.get('clientIp') || '127.0.0.1';
    const ua = c.req.header('user-agent');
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
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'authorize_view',
        status: 'failed',
        clientId: clientId || undefined,
        error: 'client_id 不存在或已过期',
      });
      return c.html(
        renderOAuthErrorPage('未注册的客户端', 'client_id 不存在或已过期，请让客户端重新发起 OAuth 注册。'),
        400
      );
    }

    if (!redirectUri || !client.redirectUris.includes(redirectUri)) {
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'authorize_view',
        status: 'failed',
        clientId: client.clientId,
        clientName: client.clientName,
        redirectUri: redirectUri || undefined,
        error: 'redirect_uri 与客户端注册地址不匹配',
      });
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
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'authorize_view',
        status: 'failed',
        clientId: client.clientId,
        clientName: client.clientName,
        redirectUri,
        error: `不支持的 response_type: ${responseType}`,
      });
      return redirectError('unsupported_response_type', 'Only response_type=code is supported');
    }

    if (
      !codeChallenge ||
      codeChallengeMethod !== 'S256' ||
      !/^[A-Za-z0-9_-]{43,128}$/.test(codeChallenge)
    ) {
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'authorize_view',
        status: 'failed',
        clientId: client.clientId,
        clientName: client.clientName,
        redirectUri,
        error: '缺少或非法的 PKCE S256 参数',
      });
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

    await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
      event: 'authorize_view',
      status: 'success',
      clientId: client.clientId,
      clientName: client.clientName,
      redirectUri,
      scope,
      detail: isAdmin ? '已打开授权确认页（管理员登录态）' : '已打开授权确认页（等待输入来源 Token）',
    });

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
    const ip = c.get('clientIp') || '127.0.0.1';
    const ua = c.req.header('user-agent');
    const reqOrigin = c.req.header('origin');
    const expectedOrigin = getOrigin(c);
    if (reqOrigin && reqOrigin !== expectedOrigin) {
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'authorize_approve',
        status: 'failed',
        error: '拦截跨站授权表单提交',
      });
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
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'authorize_approve',
        status: 'failed',
        error: '授权表单防伪令牌过期或重复提交',
      });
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
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'authorize_deny',
        status: 'denied',
        clientId: client.clientId,
        clientName: client.clientName,
        redirectUri: consentReq.redirectUri,
        scope: consentReq.scope,
        detail: '用户拒绝了该客户端的授权申请',
      });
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
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'authorize_approve',
        status: 'failed',
        clientId: client.clientId,
        clientName: client.clientName,
        redirectUri: consentReq.redirectUri,
        scope: consentReq.scope,
        error: errorMessage,
      });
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

    await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
      event: 'authorize_approve',
      status: 'success',
      clientId: client.clientId,
      clientName: client.clientName,
      redirectUri: consentReq.redirectUri,
      sourceTokenId: chosenSource.id,
      sourceTokenName: chosenSource.name,
      scope: consentReq.scope,
      detail: `已同意授权并签发一次性授权码（绑定来源: ${chosenSource.name}）`,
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
    const ip = c.get('clientIp') || '127.0.0.1';
    const ua = c.req.header('user-agent');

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
    const eventType: OAuthAuditEventType =
      grantType === 'refresh_token' ? 'token_refresh' : 'token_exchange';

    if (!clientId) {
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: eventType,
        status: 'failed',
        error: '缺少 client_id',
      });
      return c.json({ error: 'invalid_client', error_description: 'Missing client_id' }, 401);
    }

    const client = await getOAuthClient(c.env.NOTIFY_KV, clientId);
    if (!client) {
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: eventType,
        status: 'failed',
        clientId,
        error: '未知的 client_id',
      });
      return c.json({ error: 'invalid_client', error_description: 'Unknown client_id' }, 401);
    }

    const secretOk = await verifyClientSecret(client, clientSecret);
    if (!secretOk) {
      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: eventType,
        status: 'failed',
        clientId: client.clientId,
        clientName: client.clientName,
        error: '客户端密钥校验失败',
      });
      return c.json({ error: 'invalid_client', error_description: 'Invalid client credentials' }, 401);
    }

    if (grantType === 'authorization_code') {
      const code = (params.code || '').trim();
      const redirectUri = (params.redirect_uri || '').trim();
      const codeVerifier = (params.code_verifier || '').trim();

      if (!code || !redirectUri || !codeVerifier) {
        await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
          event: 'token_exchange',
          status: 'failed',
          clientId: client.clientId,
          clientName: client.clientName,
          error: '缺少 code / redirect_uri / code_verifier',
        });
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
        await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
          event: 'token_exchange',
          status: 'failed',
          clientId: client.clientId,
          clientName: client.clientName,
          redirectUri,
          error: '授权码无效、已过期或已使用',
        });
        return c.json(
          { error: 'invalid_grant', error_description: 'Authorization code is invalid, expired, or already used' },
          400
        );
      }

      if (authCode.clientId !== client.clientId || authCode.redirectUri !== redirectUri) {
        await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
          event: 'token_exchange',
          status: 'failed',
          clientId: client.clientId,
          clientName: client.clientName,
          redirectUri,
          error: '授权码与客户端或回调地址不匹配',
        });
        return c.json(
          { error: 'invalid_grant', error_description: 'Authorization code does not match client or redirect_uri' },
          400
        );
      }

      const pkceOk = await verifyPkceS256(codeVerifier, authCode.codeChallenge);
      if (!pkceOk) {
        await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
          event: 'token_exchange',
          status: 'failed',
          clientId: client.clientId,
          clientName: client.clientName,
          redirectUri,
          error: 'PKCE code_verifier 校验失败',
        });
        return c.json({ error: 'invalid_grant', error_description: 'PKCE code_verifier mismatch' }, 400);
      }

      const sourceRecord = await getTokenById(c.env.NOTIFY_KV, authCode.sourceTokenId);
      if (!sourceRecord || !sourceRecord.enabled) {
        await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
          event: 'token_exchange',
          status: 'failed',
          clientId: client.clientId,
          clientName: client.clientName,
          sourceTokenId: authCode.sourceTokenId,
          error: '绑定的来源 Token 已被禁用或删除',
        });
        return c.json(
          { error: 'invalid_grant', error_description: 'Bound source token is disabled or removed' },
          400
        );
      }

      const issued = await issueOAuthTokenPair(c.env.NOTIFY_KV, {
        clientId: client.clientId,
        clientName: client.clientName,
        sourceTokenId: sourceRecord.id,
        sourceTokenName: sourceRecord.name,
        scope: authCode.scope,
        resource: authCode.resource,
        ip,
      });

      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'token_exchange',
        status: 'success',
        clientId: client.clientId,
        clientName: client.clientName,
        redirectUri,
        sourceTokenId: sourceRecord.id,
        sourceTokenName: sourceRecord.name,
        scope: issued.scope,
        detail: `PKCE 校验通过，已签发访问令牌与刷新令牌（Grant: ${issued.grantId.slice(0, 8)}）`,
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
        await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
          event: 'token_refresh',
          status: 'failed',
          clientId: client.clientId,
          clientName: client.clientName,
          error: '缺少 refresh_token',
        });
        return c.json({ error: 'invalid_request', error_description: 'Missing refresh_token' }, 400);
      }

      const stored = await consumeRefreshToken(c.env.NOTIFY_KV, refreshToken);
      if (!stored || stored.clientId !== client.clientId) {
        await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
          event: 'token_refresh',
          status: 'failed',
          clientId: client.clientId,
          clientName: client.clientName,
          error: 'refresh_token 无效、已过期或已吊销',
        });
        return c.json(
          { error: 'invalid_grant', error_description: 'Refresh token is invalid, expired, or revoked' },
          400
        );
      }

      const sourceRecord = await getTokenById(c.env.NOTIFY_KV, stored.sourceTokenId);
      if (!sourceRecord || !sourceRecord.enabled) {
        await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
          event: 'token_refresh',
          status: 'failed',
          clientId: client.clientId,
          clientName: client.clientName,
          sourceTokenId: stored.sourceTokenId,
          error: '绑定的来源 Token 已被禁用或删除',
        });
        return c.json(
          { error: 'invalid_grant', error_description: 'Bound source token is disabled or removed' },
          400
        );
      }

      const issued = await issueOAuthTokenPair(c.env.NOTIFY_KV, {
        grantId: stored.grantId,
        clientId: client.clientId,
        clientName: client.clientName,
        sourceTokenId: sourceRecord.id,
        sourceTokenName: sourceRecord.name,
        scope: stored.scope,
        resource: stored.resource,
        ip,
      });

      await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
        event: 'token_refresh',
        status: 'success',
        clientId: client.clientId,
        clientName: client.clientName,
        sourceTokenId: sourceRecord.id,
        sourceTokenName: sourceRecord.name,
        scope: issued.scope,
        detail: `已轮换刷新令牌并签发新访问令牌（Grant: ${issued.grantId.slice(0, 8)}）`,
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
    const ip = c.get('clientIp') || '127.0.0.1';
    const ua = c.req.header('user-agent');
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
        const revoked = await revokeOAuthToken(c.env.NOTIFY_KV, token);
        await logOAuthEvent(c.env.NOTIFY_KV, ip, ua, {
          event: 'revoke',
          status: 'success',
          clientId: revoked.clientId,
          sourceTokenId: revoked.sourceTokenId,
          detail: revoked.grantId
            ? `客户端主动吊销 OAuth 连接（Grant: ${revoked.grantId.slice(0, 8)}）`
            : '收到客户端令牌吊销请求',
        });
      }
    } catch {
      // RFC 7009 specifies 200 OK even if token is invalid/unknown
    }
    return c.json({ ok: true }, 200);
  });

  return router;
}
