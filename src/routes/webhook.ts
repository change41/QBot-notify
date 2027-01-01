import { Hono } from 'hono';
import { getSystemConfig } from '../services/config-store';
import { handleQqEvent, type QqDispatchEvent } from '../services/event-handler';
import type { AppBindings, AppVariables } from '../types';

// PKCS#8 ASN.1 header for a 32-byte raw Ed25519 private seed
const ED25519_PKCS8_PREFIX = new Uint8Array([
  0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06,
  0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04, 0x20,
]);

function buildEd25519Seed(secret: string): Uint8Array {
  let repeated = secret;
  while (repeated.length < 32) {
    repeated += secret;
  }
  const encoded = new TextEncoder().encode(repeated);
  return encoded.slice(0, 32);
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> | null {
  const clean = hex.trim();
  if (!clean || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    return null;
  }
  const buffer = new ArrayBuffer(clean.length / 2);
  const out = new Uint8Array(buffer);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function importEd25519PrivateKey(secret: string, extractable = false): Promise<CryptoKey> {
  const seed = buildEd25519Seed(secret);
  const buffer = new ArrayBuffer(ED25519_PKCS8_PREFIX.length + seed.length);
  const pkcs8 = new Uint8Array(buffer);
  pkcs8.set(ED25519_PKCS8_PREFIX, 0);
  pkcs8.set(seed, ED25519_PKCS8_PREFIX.length);

  return crypto.subtle.importKey('pkcs8', pkcs8, { name: 'Ed25519' }, extractable, ['sign']);
}

async function signChallenge(secret: string, eventTs: string, plainToken: string): Promise<string> {
  const privateKey = await importEd25519PrivateKey(secret, false);
  const message = new TextEncoder().encode(`${eventTs}${plainToken}`);
  const sig = await crypto.subtle.sign('Ed25519', privateKey, message);
  return bytesToHex(new Uint8Array(sig));
}

async function verifyWebhookSignature(
  secret: string,
  timestamp: string,
  rawBody: string,
  signatureHex: string
): Promise<boolean> {
  const sigBytes = hexToBytes(signatureHex);
  if (!sigBytes) return false;

  try {
    const privateKey = await importEd25519PrivateKey(secret, true);
    const jwk = (await crypto.subtle.exportKey('jwk', privateKey)) as { x?: string };
    if (!jwk.x) return false;

    const publicKey = await crypto.subtle.importKey(
      'jwk',
      { kty: 'OKP', crv: 'Ed25519', x: jwk.x },
      { name: 'Ed25519' },
      false,
      ['verify']
    );

    const payload = new TextEncoder().encode(`${timestamp}${rawBody}`);
    return await crypto.subtle.verify('Ed25519', publicKey, sigBytes, payload);
  } catch {
    return false;
  }
}

export function createWebhookRoutes() {
  const router = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

  router.post('/api/qq/webhook', async (c) => {
    const rawBody = await c.req.text();
    let payload: {
      op?: number;
      t?: string;
      id?: string;
      d?: Record<string, unknown>;
    };

    try {
      payload = JSON.parse(rawBody);
    } catch {
      return c.json({ ok: false, error: 'Invalid JSON payload' }, 400);
    }

    const config = await getSystemConfig(c.env.NOTIFY_KV);

    // op=13: QQ Webhook URL ownership validation challenge
    if (payload.op === 13) {
      const plainToken = String(payload.d?.plain_token ?? '');
      const eventTs = String(payload.d?.event_ts ?? '');
      if (!plainToken || !eventTs) {
        return c.json({ ok: false, error: 'Missing plain_token or event_ts' }, 400);
      }
      if (!config.qqAppSecret) {
        return c.json(
          { ok: false, error: '请先在控制台「系统配置」保存 QQ AppSecret 后再验证 Webhook' },
          500
        );
      }

      const signature = await signChallenge(config.qqAppSecret, eventTs, plainToken);
      return c.json({
        plain_token: plainToken,
        signature,
      });
    }

    // Verify Ed25519 signature for dispatch callbacks when headers are present
    const sigHeader = c.req.header('x-signature-ed25519');
    const tsHeader = c.req.header('x-signature-timestamp');
    if (config.qqAppSecret && sigHeader && tsHeader) {
      const valid = await verifyWebhookSignature(config.qqAppSecret, tsHeader, rawBody, sigHeader);
      if (!valid) {
        return c.json({ ok: false, error: 'Invalid Ed25519 webhook signature' }, 401);
      }
    }

    // op=0: Dispatch event
    if (payload.op === 0) {
      await handleQqEvent(c.env.NOTIFY_KV, payload as QqDispatchEvent, 'webhook');
      return c.json({ op: 12, d: 0 });
    }

    return c.json({ ok: true });
  });

  return router;
}
