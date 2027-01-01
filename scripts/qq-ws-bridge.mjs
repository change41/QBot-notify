#!/usr/bin/env node
/**
 * Zero-dependency QQ Bot WebSocket Gateway Bridge (Node.js 22+)
 * Usage:
 *   npm run ws -- --token <ADMIN_TOKEN> [--base http://127.0.0.1:8787]
 */

const args = process.argv.slice(2);
function getArg(name, fallback) {
  const idx = args.indexOf(`--${name}`);
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

const BASE_URL = (getArg('base', process.env.QQBOT_BASE_URL || 'http://127.0.0.1:8787')).replace(/\/+$/, '');
const ADMIN_TOKEN = getArg('token', process.env.ADMIN_TOKEN || '');

if (!ADMIN_TOKEN) {
  console.error('❌ 请通过 --token <ADMIN_TOKEN> 或环境变量 ADMIN_TOKEN 提供管理员密码');
  process.exit(1);
}

async function apiFetch(path, options = {}) {
  const resp = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${ADMIN_TOKEN}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || data.ok === false) {
    throw new Error(data.error || `HTTP ${resp.status}`);
  }
  return data;
}

let heartbeatTimer = null;
let bridgeHeartbeatTimer = null;
let lastSeq = null;
let sessionId = null;
let botUsername = null;

async function connect() {
  console.log(`🔌 正在从 ${BASE_URL}/api/admin/ws/info 获取 QQ Gateway 信息...`);
  const info = await apiFetch('/api/admin/ws/info');
  console.log(`🌐 正在连接 QQ WebSocket Gateway: ${info.url}`);

  const ws = new WebSocket(info.url);

  ws.addEventListener('open', () => {
    console.log('✅ WebSocket 已连接，等待 Hello (op=10)...');
  });

  ws.addEventListener('message', async (evt) => {
    let payload;
    try {
      payload = JSON.parse(String(evt.data));
    } catch {
      return;
    }

    if (typeof payload.s === 'number') {
      lastSeq = payload.s;
    }

    switch (payload.op) {
      case 10: {
        const interval = payload.d?.heartbeat_interval || 41250;
        console.log(`💓 收到 Hello，心跳间隔 ${interval}ms，发送 Identify 鉴权...`);
        ws.send(
          JSON.stringify({
            op: 2,
            d: {
              token: `QQBot ${info.accessToken}`,
              intents: info.intents,
              shard: [0, 1],
              properties: {
                $os: process.platform,
                $browser: 'qqbot-notify',
                $device: 'qqbot-notify',
              },
            },
          })
        );

        clearInterval(heartbeatTimer);
        heartbeatTimer = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ op: 1, d: lastSeq }));
          }
        }, interval);
        break;
      }

      case 0: {
        if (payload.t === 'READY') {
          sessionId = payload.d?.session_id || null;
          botUsername = payload.d?.user?.username || 'QQBot';
          console.log(`🎉 鉴权成功 READY！Bot: ${botUsername} (session: ${sessionId})，开始实时监听 QQ 消息...`);
          await apiFetch('/api/admin/ws/heartbeat', {
            method: 'POST',
            body: JSON.stringify({ sessionId, botUsername }),
          }).catch(() => {});

          clearInterval(bridgeHeartbeatTimer);
          bridgeHeartbeatTimer = setInterval(() => {
            apiFetch('/api/admin/ws/heartbeat', {
              method: 'POST',
              body: JSON.stringify({ sessionId, botUsername }),
            }).catch(() => {});
          }, 30_000);
          return;
        }

        console.log(`📨 收到事件 ${payload.t}，转发至通知网关...`);
        try {
          const res = await apiFetch('/api/admin/ws/event', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
          if (res.result?.handled) {
            console.log(
              `✅ 已处理 ${res.result.eventType} -> [${res.result.scene}] ${res.result.targetId}` +
                (res.result.boundRemark ? ` (绑定备注: ${res.result.boundRemark})` : '')
            );
          }
        } catch (err) {
          console.error('⚠️ 转发事件失败:', err.message);
        }
        break;
      }

      case 7: {
        console.warn('🔄 服务端要求重连，即将重新建立连接...');
        ws.close();
        break;
      }
    }
  });

  ws.addEventListener('close', (evt) => {
    clearInterval(heartbeatTimer);
    clearInterval(bridgeHeartbeatTimer);
    console.warn(`⚠️ 连接断开 (code=${evt.code})，5 秒后自动重连...`);
    setTimeout(() => {
      connect().catch((err) => {
        console.error('❌ 重连失败:', err.message);
        setTimeout(connect, 5000);
      });
    }, 5000);
  });

  ws.addEventListener('error', (err) => {
    console.error('❌ WebSocket 错误:', err.message || err);
  });
}

connect().catch((err) => {
  console.error('❌ 启动失败:', err.message);
  process.exit(1);
});
