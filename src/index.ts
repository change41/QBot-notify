import { Hono } from 'hono';
import { attachClientIp, isRequestAdminAuthenticated } from './middleware/auth';
import { createAdminRoutes } from './routes/admin';
import { createMcpRoutes } from './routes/mcp';
import { createMessageRoutes } from './routes/messages';
import { createOAuthRoutes } from './routes/oauth';
import { createOpenApiRoutes } from './routes/openapi';
import { createWebhookRoutes } from './routes/webhook';
import type { AppBindings, AppVariables } from './types';
import { renderConsoleHtml } from './ui/console';

const app = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

app.use('*', attachClientIp);

app.get('/robots.txt', (c) => {
  return c.text('User-agent: *\nDisallow: /\n');
});

app.get('/health', (c) => {
  return c.json({
    ok: true,
    service: 'qqbot-notify',
    runtime: 'cloudflare-workers-compatible',
    kvBound: Boolean(c.env?.NOTIFY_KV),
  });
});

app.get('/', async (c) => {
  const isAuthenticated = await isRequestAdminAuthenticated(c);
  return c.html(renderConsoleHtml({ isAuthenticated }));
});

app.route('/', createAdminRoutes());
app.route('/', createMessageRoutes());
app.route('/', createOpenApiRoutes());
app.route('/', createOAuthRoutes());
app.route('/', createMcpRoutes());
app.route('/', createWebhookRoutes());

app.notFound(async (c) => {
  if (
    c.req.path.startsWith('/api/') ||
    c.req.path === '/mcp' ||
    c.req.path.startsWith('/oauth/') ||
    c.req.path.startsWith('/.well-known/')
  ) {
    return c.json({ ok: false, error: 'API 路由不存在' }, 404);
  }
  const isAuthenticated = await isRequestAdminAuthenticated(c);
  return c.html(renderConsoleHtml({ isAuthenticated }), 200);
});

app.onError((err, c) => {
  console.error('[QQBot Notify Error]', err);
  return c.json(
    {
      ok: false,
      error: err instanceof Error ? err.message : 'Internal Server Error',
    },
    500
  );
});

export default app;
