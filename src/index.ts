import { Hono } from 'hono';
import { attachClientIp } from './middleware/auth';
import { createAdminRoutes } from './routes/admin';
import { createMessageRoutes } from './routes/messages';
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

app.get('/', (c) => {
  return c.html(renderConsoleHtml());
});

app.route('/', createAdminRoutes());
app.route('/', createMessageRoutes());
app.route('/', createWebhookRoutes());

app.notFound((c) => {
  if (c.req.path.startsWith('/api/')) {
    return c.json({ ok: false, error: 'API 路由不存在' }, 404);
  }
  return c.html(renderConsoleHtml(), 200);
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
