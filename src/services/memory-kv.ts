import type { KVListOptions, KVListResult, KVNamespaceLike, KVPutOptions } from '../types';

interface StoredEntry {
  value: string;
  expiresAt?: number;
  metadata?: unknown;
}

// In-memory KV implementation used for local Node.js runtime (Cloudflare Workers uses real NOTIFY_KV)
export class MemoryKV implements KVNamespaceLike {
  private readonly store = new Map<string, StoredEntry>();

  private isExpired(entry: StoredEntry): boolean {
    return typeof entry.expiresAt === 'number' && Date.now() >= entry.expiresAt;
  }

  private getValidEntry(key: string): StoredEntry | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (this.isExpired(entry)) {
      this.store.delete(key);
      return null;
    }
    return entry;
  }

  async get(key: string): Promise<string | null>;
  async get<T = unknown>(key: string, type: 'json'): Promise<T | null>;
  async get<T = unknown>(key: string, type?: 'json'): Promise<string | T | null> {
    const entry = this.getValidEntry(key);
    if (!entry) return null;
    if (type === 'json') {
      try {
        return JSON.parse(entry.value) as T;
      } catch {
        return null;
      }
    }
    return entry.value;
  }

  async put(key: string, value: string, options?: KVPutOptions): Promise<void> {
    let expiresAt: number | undefined;
    if (options?.expiration) {
      expiresAt = options.expiration * 1000;
    } else if (options?.expirationTtl) {
      expiresAt = Date.now() + options.expirationTtl * 1000;
    }
    this.store.set(key, {
      value,
      expiresAt,
      metadata: options?.metadata,
    });
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async list(options?: KVListOptions): Promise<KVListResult> {
    const prefix = options?.prefix ?? '';
    const limit = Math.min(Math.max(options?.limit ?? 1000, 1), 1000);
    const startOffset = options?.cursor ? Number.parseInt(options.cursor, 10) || 0 : 0;

    const matchingKeys: Array<{ name: string; expiration?: number; metadata?: unknown }> = [];
    for (const [key, entry] of this.store.entries()) {
      if (this.isExpired(entry)) {
        this.store.delete(key);
        continue;
      }
      if (!prefix || key.startsWith(prefix)) {
        matchingKeys.push({
          name: key,
          expiration: entry.expiresAt ? Math.floor(entry.expiresAt / 1000) : undefined,
          metadata: entry.metadata,
        });
      }
    }

    matchingKeys.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

    const slice = matchingKeys.slice(startOffset, startOffset + limit);
    const nextOffset = startOffset + slice.length;
    const listComplete = nextOffset >= matchingKeys.length;

    return {
      keys: slice,
      list_complete: listComplete,
      cursor: listComplete ? undefined : String(nextOffset),
    };
  }
}
