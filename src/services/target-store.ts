import type { KVNamespaceLike, SceneType, TargetRecord } from '../types';

const TARGET_PREFIX = 'target:';

export function buildTargetKey(scene: SceneType, targetId: string): string {
  return `${TARGET_PREFIX}${scene}:${targetId}`;
}

export async function listTargets(kv: KVNamespaceLike): Promise<TargetRecord[]> {
  const listed = await kv.list({ prefix: TARGET_PREFIX, limit: 1000 });
  const records = await Promise.all(
    listed.keys.map((k) => kv.get<TargetRecord>(k.name, 'json'))
  );
  return records
    .filter((item): item is TargetRecord => Boolean(item))
    .sort((a, b) => (a.lastSeenAt < b.lastSeenAt ? 1 : -1));
}

export async function upsertTarget(
  kv: KVNamespaceLike,
  input: {
    scene: SceneType;
    targetId: string;
    remark?: string;
    source: 'webhook' | 'ws' | 'manual';
    lastEventType?: string;
    lastMessagePreview?: string;
  }
): Promise<TargetRecord> {
  const key = buildTargetKey(input.scene, input.targetId.trim());
  const existing = await kv.get<TargetRecord>(key, 'json');
  const now = new Date().toISOString();

  const record: TargetRecord = {
    key,
    scene: input.scene,
    targetId: input.targetId.trim(),
    remark:
      typeof input.remark === 'string' && input.remark.trim()
        ? input.remark.trim()
        : existing?.remark ?? '',
    source: input.source,
    lastEventType: input.lastEventType ?? existing?.lastEventType,
    lastMessagePreview: input.lastMessagePreview ?? existing?.lastMessagePreview,
    firstSeenAt: existing?.firstSeenAt ?? now,
    lastSeenAt: now,
  };

  await kv.put(key, JSON.stringify(record));
  return record;
}

export async function updateTargetRemark(
  kv: KVNamespaceLike,
  key: string,
  remark: string
): Promise<TargetRecord | null> {
  const existing = await kv.get<TargetRecord>(key, 'json');
  if (!existing) return null;

  const updated: TargetRecord = {
    ...existing,
    remark: remark.trim(),
  };
  await kv.put(key, JSON.stringify(updated));
  return updated;
}

export async function deleteTarget(kv: KVNamespaceLike, key: string): Promise<boolean> {
  const existing = await kv.get(key);
  if (!existing) return false;
  await kv.delete(key);
  return true;
}
