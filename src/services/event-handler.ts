import type { KVNamespaceLike, SceneType } from '../types';
import { getSystemConfig } from './config-store';
import { sendQqMessage } from './qq-client';
import { upsertTarget } from './target-store';

export interface QqDispatchEvent {
  t?: string;
  id?: string;
  d?: Record<string, unknown>;
}

export interface EventHandleResult {
  handled: boolean;
  eventType: string;
  scene?: SceneType;
  targetId?: string;
  boundRemark?: string;
  autoReplied?: boolean;
}

function extractTargetFromEvent(eventType: string, d: Record<string, unknown>): {
  scene?: SceneType;
  targetId?: string;
  content?: string;
  msgId?: string;
} {
  const author = (d.author as Record<string, unknown> | undefined) ?? {};
  const content = typeof d.content === 'string' ? d.content.trim() : undefined;
  const msgId = typeof d.id === 'string' ? d.id : undefined;

  switch (eventType) {
    case 'C2C_MESSAGE_CREATE':
      return {
        scene: 'c2c',
        targetId: String(author.user_openid ?? author.id ?? ''),
        content,
        msgId,
      };
    case 'FRIEND_ADD':
      return {
        scene: 'c2c',
        targetId: String(d.openid ?? ''),
      };
    case 'GROUP_AT_MESSAGE_CREATE':
      return {
        scene: 'group',
        targetId: String(d.group_openid ?? ''),
        content,
        msgId,
      };
    case 'GROUP_ADD_ROBOT':
      return {
        scene: 'group',
        targetId: String(d.group_openid ?? ''),
      };
    case 'AT_MESSAGE_CREATE':
    case 'MESSAGE_CREATE':
      return {
        scene: 'channel',
        targetId: String(d.channel_id ?? ''),
        content,
        msgId,
      };
    case 'DIRECT_MESSAGE_CREATE':
      return {
        scene: 'dms',
        targetId: String(d.guild_id ?? ''),
        content,
        msgId,
      };
    default:
      return {};
  }
}

function parseBindCommand(content?: string): string | null {
  if (!content) return null;
  // Strip leading @mention tags like <@!12345>
  const cleaned = content.replace(/^<@!?\d+>\s*/g, '').trim();
  const match = cleaned.match(/^\/bind\s+(.+)$/i);
  if (!match) return null;
  return match[1].trim().slice(0, 64);
}

export async function handleQqEvent(
  kv: KVNamespaceLike,
  event: QqDispatchEvent,
  source: 'webhook' | 'ws'
): Promise<EventHandleResult> {
  const eventType = event.t || 'UNKNOWN';
  const d = event.d ?? {};
  const { scene, targetId, content, msgId } = extractTargetFromEvent(eventType, d);

  if (!scene || !targetId) {
    return { handled: false, eventType };
  }

  const boundRemark = parseBindCommand(content) ?? undefined;
  await upsertTarget(kv, {
    scene,
    targetId,
    remark: boundRemark,
    source,
    lastEventType: eventType,
    lastMessagePreview: content?.slice(0, 120),
  });

  let autoReplied = false;
  if (boundRemark && msgId) {
    const config = await getSystemConfig(kv);
    if (config.autoReplyEnabled && config.qqAppId && config.qqAppSecret) {
      try {
        const replyText = config.autoReplyMessage.replace(/\{remark\}/g, boundRemark);
        await sendQqMessage(kv, config, {
          scene,
          targetId,
          msgType: 'text',
          content: replyText,
          msg_id: msgId,
          msg_seq: 1,
        });
        autoReplied = true;
      } catch {
        autoReplied = false;
      }
    }
  }

  return {
    handled: true,
    eventType,
    scene,
    targetId,
    boundRemark,
    autoReplied,
  };
}
