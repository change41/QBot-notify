export interface KVPutOptions {
  expiration?: number;
  expirationTtl?: number;
  metadata?: unknown;
}

export interface KVListOptions {
  prefix?: string;
  limit?: number;
  cursor?: string;
}

export interface KVListResult {
  keys: Array<{ name: string; expiration?: number; metadata?: unknown }>;
  list_complete: boolean;
  cursor?: string;
}

export interface KVNamespaceLike {
  get(key: string): Promise<string | null>;
  get<T = unknown>(key: string, type: 'json'): Promise<T | null>;
  put(key: string, value: string, options?: KVPutOptions): Promise<void>;
  delete(key: string): Promise<void>;
  list(options?: KVListOptions): Promise<KVListResult>;
}

export interface AppBindings {
  NOTIFY_KV: KVNamespaceLike;
  ADMIN_TOKEN?: string;
}

export type SceneType = 'c2c' | 'group' | 'channel' | 'dms';

export type MsgTypeName =
  | 'text'
  | 'markdown'
  | 'ark'
  | 'embed'
  | 'input_notify'
  | 'media'
  | 'card';

export interface SystemConfig {
  qqAppId: string;
  qqAppSecret: string;
  qqApiBaseUrl: string;
  qqTokenUrl: string;
  logRetentionDays: number;
  dryRun: boolean;
  autoReplyEnabled: boolean;
  autoReplyMessage: string;
  wsIntents: number;
  updatedAt?: string;
}

export interface PublicSystemConfig extends Omit<SystemConfig, 'qqAppSecret'> {
  hasQqAppSecret: boolean;
  qqAppSecretMasked: string;
}

export interface SourceTokenRecord {
  id: string;
  name: string;
  remark: string;
  token: string;
  tokenPrefix: string;
  tokenHash: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
  usageCount: number;
}

export interface MediaPayload {
  file_info?: string;
  file_type?: number;
  url?: string;
  file_data?: string;
  file_name?: string;
  srv_send_msg?: boolean;
}

export interface SendMessageRequest {
  scene: SceneType;
  targetId: string;
  msgType?: MsgTypeName | number;
  content?: string;
  markdown?: Record<string, unknown>;
  ark?: Record<string, unknown>;
  embed?: Record<string, unknown>;
  media?: MediaPayload;
  card?: Record<string, unknown>;
  input_notify?: {
    input_type?: number;
    input_second?: number;
  };
  image?: string;
  keyboard?: Record<string, unknown>;
  message_reference?: {
    message_id: string;
    ignore_get_message_error?: boolean;
  };
  msg_id?: string;
  event_id?: string;
  msg_seq?: number;
  extra?: Record<string, unknown>;
  dryRun?: boolean;
}

export interface AuditLogRecord {
  logId: string;
  logKey: string;
  timestamp: string;
  sourceId: string;
  sourceName: string;
  ip: string;
  scene: SceneType;
  targetId: string;
  msgType: string;
  status: 'success' | 'failed';
  dryRun: boolean;
  durationMs: number;
  qqEndpoint: string;
  summary: string;
  requestPayload: Record<string, unknown>;
  qqPayload: Record<string, unknown>;
  qqResponse: unknown;
  error?: string;
}

export interface TargetRecord {
  key: string;
  scene: SceneType;
  targetId: string;
  remark: string;
  source: 'webhook' | 'ws' | 'manual';
  lastEventType?: string;
  lastMessagePreview?: string;
  firstSeenAt: string;
  lastSeenAt: string;
}

export interface WsStatusRecord {
  connected: boolean;
  lastHeartbeatAt?: string;
  sessionId?: string;
  botUsername?: string;
  eventsReceived: number;
}

export interface AppVariables {
  sourceToken?: SourceTokenRecord;
  clientIp: string;
}
