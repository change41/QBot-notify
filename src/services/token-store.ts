import type { KVNamespaceLike, SourceTokenRecord } from '../types';

const TOKEN_ID_PREFIX = 'token:id:';
const TOKEN_HASH_PREFIX = 'token:hash:';

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateRawToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `qbn_${hex}`;
}

export async function listTokens(kv: KVNamespaceLike): Promise<SourceTokenRecord[]> {
  const result = await kv.list({ prefix: TOKEN_ID_PREFIX, limit: 1000 });
  const records = await Promise.all(
    result.keys.map((k) => kv.get<SourceTokenRecord>(k.name, 'json'))
  );
  return records
    .filter((item): item is SourceTokenRecord => Boolean(item))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getTokenById(
  kv: KVNamespaceLike,
  id: string
): Promise<SourceTokenRecord | null> {
  return kv.get<SourceTokenRecord>(`${TOKEN_ID_PREFIX}${id}`, 'json');
}

export async function createToken(
  kv: KVNamespaceLike,
  name: string,
  remark = ''
): Promise<SourceTokenRecord> {
  const id = crypto.randomUUID();
  const rawToken = generateRawToken();
  const tokenHash = await sha256Hex(rawToken);
  const now = new Date().toISOString();

  const record: SourceTokenRecord = {
    id,
    name: name.trim(),
    remark: remark.trim(),
    token: rawToken,
    tokenPrefix: `${rawToken.slice(0, 10)}...${rawToken.slice(-4)}`,
    tokenHash,
    enabled: true,
    createdAt: now,
    updatedAt: now,
    usageCount: 0,
  };

  await kv.put(`${TOKEN_ID_PREFIX}${id}`, JSON.stringify(record));
  await kv.put(`${TOKEN_HASH_PREFIX}${tokenHash}`, id);
  return record;
}

export async function updateToken(
  kv: KVNamespaceLike,
  id: string,
  patch: { name?: string; remark?: string; enabled?: boolean }
): Promise<SourceTokenRecord | null> {
  const existing = await getTokenById(kv, id);
  if (!existing) return null;

  const updated: SourceTokenRecord = {
    ...existing,
    name: typeof patch.name === 'string' && patch.name.trim() ? patch.name.trim() : existing.name,
    remark: typeof patch.remark === 'string' ? patch.remark.trim() : existing.remark,
    enabled: typeof patch.enabled === 'boolean' ? patch.enabled : existing.enabled,
    updatedAt: new Date().toISOString(),
  };

  await kv.put(`${TOKEN_ID_PREFIX}${id}`, JSON.stringify(updated));
  return updated;
}

export async function deleteToken(kv: KVNamespaceLike, id: string): Promise<boolean> {
  const existing = await getTokenById(kv, id);
  if (!existing) return false;
  await Promise.all([
    kv.delete(`${TOKEN_ID_PREFIX}${id}`),
    kv.delete(`${TOKEN_HASH_PREFIX}${existing.tokenHash}`),
  ]);
  return true;
}

export async function verifySourceToken(
  kv: KVNamespaceLike,
  rawToken: string
): Promise<{ valid: boolean; disabled?: boolean; record?: SourceTokenRecord }> {
  const cleaned = rawToken.trim();
  if (!cleaned) return { valid: false };

  const hash = await sha256Hex(cleaned);
  const id = await kv.get(`${TOKEN_HASH_PREFIX}${hash}`);
  if (!id) return { valid: false };

  const record = await getTokenById(kv, id);
  if (!record) return { valid: false };
  if (!record.enabled) return { valid: false, disabled: true, record };

  const updated: SourceTokenRecord = {
    ...record,
    lastUsedAt: new Date().toISOString(),
    usageCount: (record.usageCount ?? 0) + 1,
  };
  await kv.put(`${TOKEN_ID_PREFIX}${record.id}`, JSON.stringify(updated));
  return { valid: true, record: updated };
}
