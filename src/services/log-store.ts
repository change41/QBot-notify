import type { AuditLogRecord, KVNamespaceLike } from '../types';

const LOG_PREFIX = 'log:';
const MAX_TIMESTAMP = 9999999999999;

export function buildLogKey(logId: string, nowMs = Date.now()): string {
  const inverted = String(Math.max(0, MAX_TIMESTAMP - nowMs)).padStart(13, '0');
  return `${LOG_PREFIX}${inverted}:${logId}`;
}

export async function writeAuditLog(
  kv: KVNamespaceLike,
  record: AuditLogRecord,
  retentionDays = 30
): Promise<void> {
  const ttlSeconds = Math.max(60, Math.floor(retentionDays * 86400));
  await kv.put(record.logKey, JSON.stringify(record), {
    expirationTtl: ttlSeconds,
  });
}

export interface LogQueryParams {
  sourceId?: string;
  sourceName?: string;
  ip?: string;
  scene?: string;
  status?: string;
  keyword?: string;
  page?: number;
  pageSize?: number;
}

export interface LogListResponse {
  items: AuditLogRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function queryAuditLogs(
  kv: KVNamespaceLike,
  params: LogQueryParams
): Promise<LogListResponse> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 20));

  const keys: string[] = [];
  let cursor: string | undefined;
  let pagesFetched = 0;

  do {
    const listed = await kv.list({ prefix: LOG_PREFIX, limit: 500, cursor });
    for (const k of listed.keys) {
      keys.push(k.name);
    }
    cursor = listed.list_complete ? undefined : listed.cursor;
    pagesFetched += 1;
  } while (cursor && pagesFetched < 4);

  const records = (
    await Promise.all(keys.map((k) => kv.get<AuditLogRecord>(k, 'json')))
  ).filter((item): item is AuditLogRecord => Boolean(item));

  const sourceIdFilter = params.sourceId?.trim();
  const sourceFilter = params.sourceName?.trim().toLowerCase();
  const ipFilter = params.ip?.trim().toLowerCase();
  const sceneFilter = params.scene?.trim().toLowerCase();
  const statusFilter = params.status?.trim().toLowerCase();
  const keywordFilter = params.keyword?.trim().toLowerCase();

  const filtered = records.filter((item) => {
    if (sourceIdFilter && item.sourceId !== sourceIdFilter) return false;
    if (sourceFilter && !item.sourceName.toLowerCase().includes(sourceFilter)) return false;
    if (ipFilter && !item.ip.toLowerCase().includes(ipFilter)) return false;
    if (sceneFilter && item.scene.toLowerCase() !== sceneFilter) return false;
    if (statusFilter && item.status.toLowerCase() !== statusFilter) return false;
    if (keywordFilter) {
      const haystack = [
        item.logId,
        item.sourceName,
        item.targetId,
        item.ip,
        item.summary,
        item.error ?? '',
        JSON.stringify(item.requestPayload ?? {}),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(keywordFilter)) return false;
    }
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export async function getAuditLog(
  kv: KVNamespaceLike,
  key: string
): Promise<AuditLogRecord | null> {
  return kv.get<AuditLogRecord>(key, 'json');
}

export async function deleteAuditLog(kv: KVNamespaceLike, key: string): Promise<boolean> {
  if (!key.startsWith(LOG_PREFIX)) return false;
  const existing = await kv.get(key);
  if (!existing) return false;
  await kv.delete(key);
  return true;
}

export async function deleteAuditLogsBatch(
  kv: KVNamespaceLike,
  keys: string[]
): Promise<number> {
  const validKeys = Array.from(
    new Set(keys.filter((k) => typeof k === 'string' && k.startsWith(LOG_PREFIX)))
  );
  if (validKeys.length === 0) return 0;

  let deleted = 0;
  const chunkSize = 25;
  for (let i = 0; i < validKeys.length; i += chunkSize) {
    const chunk = validKeys.slice(i, i + chunkSize);
    await Promise.all(
      chunk.map(async (k) => {
        await kv.delete(k);
        deleted += 1;
      })
    );
  }
  return deleted;
}

export async function clearAuditLogs(
  kv: KVNamespaceLike,
  params: Omit<LogQueryParams, 'page' | 'pageSize'> = {}
): Promise<number> {
  const hasFilter = Boolean(
    params.sourceId?.trim() ||
      params.sourceName?.trim() ||
      params.ip?.trim() ||
      params.scene?.trim() ||
      params.status?.trim() ||
      params.keyword?.trim()
  );

  const keys: string[] = [];
  let cursor: string | undefined;
  let pagesFetched = 0;
  do {
    const listed = await kv.list({ prefix: LOG_PREFIX, limit: 500, cursor });
    for (const k of listed.keys) {
      keys.push(k.name);
    }
    cursor = listed.list_complete ? undefined : listed.cursor;
    pagesFetched += 1;
  } while (cursor && pagesFetched < 10);

  if (!hasFilter) {
    return deleteAuditLogsBatch(kv, keys);
  }

  const records = (
    await Promise.all(keys.map((k) => kv.get<AuditLogRecord>(k, 'json')))
  ).filter((item): item is AuditLogRecord => Boolean(item));

  const sourceIdFilter = params.sourceId?.trim();
  const sourceFilter = params.sourceName?.trim().toLowerCase();
  const ipFilter = params.ip?.trim().toLowerCase();
  const sceneFilter = params.scene?.trim().toLowerCase();
  const statusFilter = params.status?.trim().toLowerCase();
  const keywordFilter = params.keyword?.trim().toLowerCase();

  const matchingKeys = records
    .filter((item) => {
      if (sourceIdFilter && item.sourceId !== sourceIdFilter) return false;
      if (sourceFilter && !(item.sourceName || '').toLowerCase().includes(sourceFilter)) return false;
      if (ipFilter && !(item.ip || '').toLowerCase().includes(ipFilter)) return false;
      if (sceneFilter && (item.scene || '').toLowerCase() !== sceneFilter) return false;
      if (statusFilter && (item.status || '').toLowerCase() !== statusFilter) return false;
      if (keywordFilter) {
        const haystack = [
          item.logId,
          item.sourceName,
          item.targetId,
          item.ip,
          item.summary,
          item.error ?? '',
          JSON.stringify(item.requestPayload ?? {}),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(keywordFilter)) return false;
      }
      return true;
    })
    .map((item) => item.logKey);

  return deleteAuditLogsBatch(kv, matchingKeys);
}
