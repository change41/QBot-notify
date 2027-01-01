import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { serve } from '@hono/node-server';
import app from './index';
import { MemoryKV } from './services/memory-kv';

function loadEnvFile(filename: string) {
  const fullPath = resolve(process.cwd(), filename);
  if (!existsSync(fullPath)) return;
  const content = readFileSync(fullPath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile('.dev.vars');
loadEnvFile('.env');

const memoryKv = new MemoryKV();
const port = Number(process.env.PORT) || 3000;

serve(
  {
    port,
    hostname: '0.0.0.0',
    fetch: (request) => {
      return app.fetch(request, {
        NOTIFY_KV: memoryKv,
        ADMIN_TOKEN: process.env.ADMIN_TOKEN,
      });
    },
  },
  (info) => {
    console.log(`[QQBot Notify] Local server listening on http://0.0.0.0:${info.port}`);
  }
);
