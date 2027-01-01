export function renderConsoleHtml(): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>QQBot Notify</title>
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --surface-muted: #f1f5f9;
      --border: #e2e8f0;
      --text: #0f172a;
      --text-muted: #64748b;
      --primary: #2563eb;
      --primary-hover: #1d4ed8;
      --primary-soft: #eff6ff;
      --success: #16a34a;
      --success-soft: #f0fdf4;
      --danger: #dc2626;
      --danger-soft: #fef2f2;
      --warn: #d97706;
      --warn-soft: #fffbeb;
      --radius: 10px;
      --shadow: 0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04);
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      font-size: 14px;
    }
    button, input, select, textarea { font: inherit; color: inherit; }

    /* Login screen */
    .login-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: linear-gradient(135deg, #eff6ff 0%, #f8fafc 60%, #f1f5f9 100%);
    }
    .login-card {
      width: 100%;
      max-width: 420px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 32px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
    }
    .brand-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: var(--primary);
      color: #fff;
      display: grid;
      place-items: center;
      font-weight: 700;
      font-size: 16px;
      letter-spacing: -0.5px;
    }
    .brand-title { font-size: 18px; font-weight: 700; margin: 0; }
    .brand-sub { font-size: 12px; color: var(--text-muted); margin: 2px 0 0; }

    /* App Shell */
    .shell {
      display: grid;
      grid-template-columns: 240px 1fr;
      min-height: 100vh;
    }
    .sidebar {
      background: var(--surface);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      padding: 20px 14px;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .nav-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-top: 12px;
      flex: 1;
    }
    .nav-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 10px 12px;
      border: 0;
      background: transparent;
      border-radius: 8px;
      text-align: left;
      cursor: pointer;
      color: var(--text-muted);
      font-weight: 500;
      transition: background 0.15s, color 0.15s;
    }
    .nav-btn:hover { background: var(--surface-muted); color: var(--text); }
    .nav-btn.active { background: var(--primary-soft); color: var(--primary); font-weight: 600; }

    .main {
      padding: 24px 32px;
      min-width: 0;
      max-width: 1400px;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .page-title { font-size: 20px; font-weight: 700; margin: 0; }
    .page-desc { font-size: 13px; color: var(--text-muted); margin: 4px 0 0; }

    /* Cards & Grid */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      box-shadow: var(--shadow);
      margin-bottom: 16px;
    }
    .card-title { font-size: 15px; font-weight: 600; margin: 0 0 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 16px 18px;
      box-shadow: var(--shadow);
    }
    .stat-label { font-size: 12px; color: var(--text-muted); }
    .stat-value { font-size: 26px; font-weight: 700; margin-top: 6px; letter-spacing: -0.5px; }
    .stat-hint { font-size: 12px; color: var(--text-muted); margin-top: 4px; }

    /* Form Controls */
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 14px;
    }
    .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
    .field label { font-size: 13px; font-weight: 500; color: var(--text); }
    .field small { font-size: 12px; color: var(--text-muted); }
    .input, .select, .textarea {
      width: 100%;
      padding: 9px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--surface);
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .input:focus, .select:focus, .textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
    }
    .textarea { font-family: var(--mono); font-size: 12.5px; min-height: 120px; resize: vertical; }
    .checkbox-row { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13.5px; }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface);
      cursor: pointer;
      font-weight: 500;
      font-size: 13px;
      transition: background 0.15s, border-color 0.15s;
    }
    .btn:hover { background: var(--surface-muted); }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-primary { background: var(--primary); border-color: var(--primary); color: #fff; }
    .btn-primary:hover { background: var(--primary-hover); }
    .btn-danger { color: var(--danger); border-color: #fecaca; background: var(--danger-soft); }
    .btn-danger:hover { background: #fee2e2; }
    .btn-sm { padding: 5px 10px; font-size: 12px; }
    .btn-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }

    /* Badges */
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
    }
    .badge-success { background: var(--success-soft); color: var(--success); }
    .badge-danger { background: var(--danger-soft); color: var(--danger); }
    .badge-warn { background: var(--warn-soft); color: var(--warn); }
    .badge-info { background: var(--primary-soft); color: var(--primary); }
    .badge-muted { background: var(--surface-muted); color: var(--text-muted); }

    /* Tables */
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td {
      padding: 10px 12px;
      border-bottom: 1px solid var(--border);
      text-align: left;
      vertical-align: middle;
    }
    th { font-size: 12px; color: var(--text-muted); font-weight: 600; background: var(--bg); white-space: nowrap; }
    tr:hover td { background: #f8fafc; }
    .mono { font-family: var(--mono); font-size: 12px; }
    .truncate { max-width: 240px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* Code blocks */
    pre.code-box {
      margin: 0;
      padding: 14px;
      background: #0f172a;
      color: #e2e8f0;
      border-radius: 8px;
      overflow-x: auto;
      font-family: var(--mono);
      font-size: 12.5px;
      line-height: 1.55;
    }
    .copy-box {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--surface-muted);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 8px 12px;
    }
    .copy-box code { flex: 1; font-family: var(--mono); font-size: 12.5px; word-break: break-all; }

    /* Filter Bar */
    .filter-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 10px;
      margin-bottom: 14px;
    }

    /* Fullscreen audit logs */
    .logs-fullscreen {
      position: fixed;
      inset: 0;
      z-index: 900;
      background: var(--bg);
      padding: 20px 28px;
      overflow-y: auto;
    }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.48);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 1000;
    }
    .modal-card {
      background: var(--surface);
      border-radius: 12px;
      max-width: 780px;
      width: 100%;
      max-height: 88vh;
      overflow-y: auto;
      padding: 22px 24px;
      box-shadow: 0 20px 45px rgba(15, 23, 42, 0.2);
    }

    /* Toast */
    .toast {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 1200;
      background: #0f172a;
      color: #fff;
      padding: 10px 16px;
      border-radius: 8px;
      font-size: 13px;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.22);
      max-width: 380px;
    }
    .toast.error { background: var(--danger); }
    .toast.success { background: var(--success); }

    .alert {
      padding: 12px 14px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 14px;
      border: 1px solid transparent;
    }
    .alert-warn { background: var(--warn-soft); border-color: #fde68a; color: #92400e; }
    .alert-info { background: var(--primary-soft); border-color: #bfdbfe; color: #1e40af; }
    .alert-danger { background: var(--danger-soft); border-color: #fecaca; color: #991b1b; }

    .tabs { display: flex; gap: 6px; border-bottom: 1px solid var(--border); margin-bottom: 14px; }
    .tab-btn {
      padding: 8px 14px;
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      cursor: pointer;
      color: var(--text-muted);
      font-weight: 500;
    }
    .tab-btn.active { color: var(--primary); border-bottom-color: var(--primary); font-weight: 600; }

    .hidden { display: none !important; }

    @media (max-width: 860px) {
      .shell { grid-template-columns: 1fr; }
      .sidebar { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--border); }
      .nav-list { flex-direction: row; flex-wrap: wrap; }
      .nav-btn { width: auto; }
      .main { padding: 16px; }
    }
  </style>
</head>
<body>
  <!-- Login View -->
  <div id="loginView" class="login-wrap">
    <div class="login-card">
      <div class="brand-row">
        <div class="brand-icon">QQ</div>
        <div>
          <h1 class="brand-title">QQBot Notify</h1>
        </div>
      </div>
      <div id="loginStatusAlert" class="alert alert-warn hidden"></div>
      <form id="loginForm">
        <div class="field">
          <label for="adminPasswordInput">管理员密码</label>
          <input id="adminPasswordInput" class="input" type="password" required autocomplete="current-password" />
        </div>
        <button id="loginSubmitBtn" type="submit" class="btn btn-primary" style="width:100%;padding:10px 14px;">登录控制台</button>
      </form>
    </div>
  </div>

  <!-- Main Console View -->
  <div id="appView" class="shell hidden">
    <aside class="sidebar">
      <div class="brand-row" style="margin-bottom:8px;">
        <div class="brand-icon" style="width:34px;height:34px;font-size:14px;">QQ</div>
        <div style="font-weight:700;font-size:15px;">QQBot Notify</div>
      </div>
      <nav class="nav-list" id="navList">
        <button class="nav-btn active" data-section="overview">系统总览</button>
        <button class="nav-btn" data-section="logs">审计日志</button>
        <button class="nav-btn" data-section="tester">消息测试</button>
        <button class="nav-btn" data-section="tokens">来源 Token</button>
        <button class="nav-btn" data-section="targets">目标 OpenID</button>
        <button class="nav-btn" data-section="config">系统配置</button>
        <button class="nav-btn" data-section="docs">接口对接文档</button>
      </nav>
      <div style="border-top:1px solid var(--border);padding-top:12px;">
        <button id="logoutBtn" class="btn" style="width:100%;">退出登录</button>
      </div>
    </aside>

    <main class="main">
      <!-- Overview Section -->
      <section id="sec-overview" class="section">
        <div class="topbar">
          <h2 class="page-title">系统总览</h2>
          <button class="btn" id="refreshOverviewBtn">刷新数据</button>
        </div>
        <div class="stats-grid" id="overviewStats"></div>
      </section>

      <!-- Audit Logs Section -->
      <section id="sec-logs" class="section hidden">
        <div id="logsContainer">
          <div class="topbar">
            <h2 class="page-title">发送审计日志</h2>
            <div class="btn-row">
              <button class="btn" id="toggleLogsFullscreenBtn">沉浸全屏</button>
              <button class="btn btn-primary" id="refreshLogsBtn">查询刷新</button>
            </div>
          </div>

          <div class="card">
            <div class="filter-bar">
              <input id="logFilterSource" class="input" placeholder="来源系统名称" />
              <input id="logFilterIp" class="input" placeholder="请求 IP" />
              <select id="logFilterScene" class="select">
                <option value="">全部场景</option>
                <option value="c2c">单聊 (c2c)</option>
                <option value="group">群聊 (group)</option>
                <option value="channel">频道子频道 (channel)</option>
                <option value="dms">频道私信 (dms)</option>
              </select>
              <select id="logFilterStatus" class="select">
                <option value="">全部状态</option>
                <option value="success">成功</option>
                <option value="failed">失败</option>
              </select>
              <input id="logFilterKeyword" class="input" placeholder="关键字 / TargetID / 错误" />
            </div>

            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>来源系统</th>
                    <th>来源 IP</th>
                    <th>场景 / 目标</th>
                    <th>类型</th>
                    <th>内容摘要</th>
                    <th>状态 / 耗时</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody id="logsTableBody"></tbody>
              </table>
            </div>
            <div class="btn-row" style="justify-content:space-between;margin-top:14px;">
              <span id="logsPagerInfo" style="font-size:12px;color:var(--text-muted);"></span>
              <div class="btn-row">
                <button class="btn btn-sm" id="logsPrevBtn">上一页</button>
                <button class="btn btn-sm" id="logsNextBtn">下一页</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Message Tester Section -->
      <section id="sec-tester" class="section hidden">
        <div class="topbar">
          <h2 class="page-title">消息发送测试</h2>
        </div>

        <div class="card">
          <div class="form-grid">
            <div class="field">
              <label>选择来源 Token</label>
              <select id="testTokenSelect" class="select"></select>
            </div>
            <div class="field">
              <label>选择已收集的目标</label>
              <select id="testTargetPreset" class="select"></select>
            </div>
            <div class="field">
              <label>发送场景 (scene)</label>
              <select id="testScene" class="select">
                <option value="c2c">单聊 (c2c)</option>
                <option value="group">群聊 (group)</option>
                <option value="channel">频道子频道 (channel)</option>
                <option value="dms">频道私信 (dms)</option>
              </select>
            </div>
            <div class="field">
              <label>目标 ID (targetId)</label>
              <input id="testTargetId" class="input mono" />
            </div>
            <div class="field">
              <label>消息类型 (msgType)</label>
              <select id="testMsgType" class="select">
                <option value="text">纯文本 (text / 0)</option>
                <option value="markdown">Markdown (markdown / 2)</option>
                <option value="ark">Ark 模板 (ark / 3)</option>
                <option value="embed">Embed 卡片 (embed / 4)</option>
                <option value="input_notify">输入中状态 (input_notify / 6)</option>
                <option value="media">富媒体图片/文件 (media / 7)</option>
                <option value="card">图文卡片 (card / 8)</option>
              </select>
            </div>
            <div class="field" style="justify-content:flex-end;">
              <label class="checkbox-row">
                <input id="testDryRun" type="checkbox" checked />
                本次开启 DRY_RUN 模拟发送
              </label>
            </div>
          </div>

          <div class="field">
            <label>请求消息体 JSON</label>
            <textarea id="testPayloadJson" class="textarea"></textarea>
          </div>

          <div class="btn-row">
            <button id="sendTestBtn" class="btn btn-primary">立即发送测试</button>
          </div>
        </div>

        <div class="card">
          <div class="card-title">返回结果</div>
          <pre id="testResponseBox" class="code-box"></pre>
        </div>
      </section>

      <!-- Source Tokens Section -->
      <section id="sec-tokens" class="section hidden">
        <div class="topbar">
          <h2 class="page-title">来源授权 Token</h2>
        </div>

        <div class="card">
          <div class="card-title">分配新 Token</div>
          <div class="form-grid">
            <div class="field">
              <label>来源系统名称</label>
              <input id="newTokenName" class="input" />
            </div>
            <div class="field">
              <label>备注说明</label>
              <input id="newTokenRemark" class="input" />
            </div>
          </div>
          <button id="createTokenBtn" class="btn btn-primary">生成并分配 Token</button>
          <div id="newlyCreatedTokenBox" class="alert alert-info hidden" style="margin-top:14px;"></div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>已分配 Token 列表</span>
            <button class="btn btn-sm" id="refreshTokensBtn">刷新</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>来源系统</th>
                  <th>Token 预览</th>
                  <th>备注</th>
                  <th>状态</th>
                  <th>调用次数 / 最近使用</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody id="tokensTableBody"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Targets Section -->
      <section id="sec-targets" class="section hidden">
        <div class="topbar">
          <h2 class="page-title">目标 OpenID 管理</h2>
          <button class="btn" id="refreshTargetsBtn">刷新列表</button>
        </div>

        <div class="form-grid">
          <div class="card">
            <div class="card-title">方式一：HTTPS Webhook 回调</div>
            <div class="copy-box">
              <code id="webhookUrlText"></code>
              <button class="btn btn-sm" id="copyWebhookBtn">复制</button>
            </div>
          </div>
          <div class="card">
            <div class="card-title">
              <span>方式二：本地 WebSocket 桥接</span>
              <span id="wsStatusBadge" class="badge badge-muted">离线</span>
            </div>
            <div class="copy-box">
              <code id="wsCmdText"></code>
              <button class="btn btn-sm" id="copyWsCmdBtn">复制</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">手动添加目标 OpenID</div>
          <div class="form-grid">
            <div class="field">
              <label>场景</label>
              <select id="manualTargetScene" class="select">
                <option value="c2c">单聊 (c2c)</option>
                <option value="group">群聊 (group)</option>
                <option value="channel">频道子频道 (channel)</option>
                <option value="dms">频道私信 (dms)</option>
              </select>
            </div>
            <div class="field">
              <label>目标 OpenID / Channel ID</label>
              <input id="manualTargetId" class="input mono" />
            </div>
            <div class="field">
              <label>备注名称</label>
              <input id="manualTargetRemark" class="input" />
            </div>
          </div>
          <button id="addTargetBtn" class="btn btn-primary">添加目标</button>
        </div>

        <div class="card">
          <div class="card-title">已收集目标列表</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>场景</th>
                  <th>备注名称</th>
                  <th>Target ID (OpenID)</th>
                  <th>来源 / 最近事件</th>
                  <th>最近活跃</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody id="targetsTableBody"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- System Config Section -->
      <section id="sec-config" class="section hidden">
        <div class="topbar">
          <h2 class="page-title">系统配置</h2>
        </div>

        <div class="card">
          <div class="form-grid">
            <div class="field">
              <label>QQ AppID</label>
              <input id="cfgAppId" class="input mono" />
            </div>
            <div class="field">
              <label>QQ AppSecret <span id="cfgSecretHint" style="font-weight:400;color:var(--text-muted);"></span></label>
              <input id="cfgAppSecret" class="input mono" type="password" />
            </div>
            <div class="field">
              <label>QQ OpenAPI 基础域名</label>
              <input id="cfgApiBase" class="input mono" />
            </div>
            <div class="field">
              <label>AccessToken 获取地址</label>
              <input id="cfgTokenUrl" class="input mono" />
            </div>
            <div class="field">
              <label>审计日志保留天数</label>
              <input id="cfgRetentionDays" class="input" type="number" min="1" max="365" />
            </div>
            <div class="field">
              <label>WebSocket 订阅事件 Intents</label>
              <input id="cfgWsIntents" class="input mono" type="number" />
            </div>
          </div>

          <div class="field">
            <label>绑定成功自动回复文案</label>
            <input id="cfgAutoReplyMsg" class="input" />
          </div>

          <div class="btn-row" style="margin:12px 0 18px;gap:20px;">
            <label class="checkbox-row">
              <input id="cfgDryRun" type="checkbox" />
              开启全局 DRY_RUN 模拟模式
            </label>
            <label class="checkbox-row">
              <input id="cfgAutoReply" type="checkbox" />
              开启 /bind 自动回复确认消息
            </label>
          </div>

          <div class="btn-row">
            <button id="testConfigBtn" class="btn">测试 QQ 凭证连通性</button>
            <button id="saveConfigBtn" class="btn btn-primary">保存配置</button>
          </div>
        </div>
      </section>

      <!-- Interactive Docs Section -->
      <section id="sec-docs" class="section hidden">
        <div class="topbar">
          <h2 class="page-title">接口对接文档</h2>
        </div>

        <div class="card">
          <div class="form-grid">
            <div class="field">
              <label>代入来源 Token</label>
              <select id="docTokenSelect" class="select"></select>
            </div>
            <div class="field">
              <label>代入目标 OpenID</label>
              <select id="docTargetSelect" class="select"></select>
            </div>
            <div class="field">
              <label>示例消息类型</label>
              <select id="docMsgTypeSelect" class="select">
                <option value="text">纯文本 (text)</option>
                <option value="markdown">Markdown (markdown)</option>
                <option value="media">富媒体图片 (media)</option>
                <option value="embed">Embed 卡片 (embed)</option>
              </select>
            </div>
          </div>

          <div class="tabs" id="docLangTabs">
            <button class="tab-btn active" data-lang="curl">cURL</button>
            <button class="tab-btn" data-lang="node">Node.js</button>
            <button class="tab-btn" data-lang="python">Python</button>
            <button class="tab-btn" data-lang="go">Go</button>
          </div>

          <div style="display:flex;justify-content:flex-end;margin-bottom:8px;">
            <button id="copyDocCodeBtn" class="btn btn-sm">复制代码</button>
          </div>
          <pre id="docCodeBox" class="code-box"></pre>
        </div>
      </section>
    </main>
  </div>

  <!-- Detail Modal -->
  <div id="detailModal" class="modal-backdrop hidden">
    <div class="modal-card">
      <div class="card-title">
        <span id="modalTitle">详情</span>
        <button id="closeModalBtn" class="btn btn-sm">关闭</button>
      </div>
      <div id="modalBody"></div>
    </div>
  </div>

  <div id="toast" class="toast hidden"></div>

  <script>
    const TOKEN_STORAGE_KEY = 'qqbot_notify_admin_token';
    const state = {
      adminToken: localStorage.getItem(TOKEN_STORAGE_KEY) || '',
      section: 'overview',
      logsPage: 1,
      logsFullscreen: false,
      tokens: [],
      fullTokenCache: {},
      targets: [],
      docLang: 'curl',
    };

    const $ = (id) => document.getElementById(id);

    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    let toastTimer = null;
    function showToast(message, type = 'info') {
      const el = $('toast');
      el.textContent = message;
      el.className = 'toast ' + (type === 'error' ? 'error' : type === 'success' ? 'success' : '');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
    }

    async function copyText(text) {
      try {
        await navigator.clipboard.writeText(text);
        showToast('已复制到剪贴板', 'success');
      } catch {
        showToast('复制失败，请手动选中复制', 'error');
      }
    }

    async function api(path, options = {}) {
      const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      };
      if (state.adminToken && !headers.Authorization) {
        headers.Authorization = 'Bearer ' + state.adminToken;
      }
      const resp = await fetch(path, { ...options, headers });
      const data = await resp.json().catch(() => ({}));
      if (resp.status === 401 && path.startsWith('/api/admin/')) {
        logout();
        throw new Error(data.error || '登录已失效，请重新登录');
      }
      if (!resp.ok || data.ok === false) {
        throw new Error(data.error || '请求失败 (HTTP ' + resp.status + ')');
      }
      return data;
    }

    function formatTime(iso) {
      if (!iso) return '-';
      try {
        return new Date(iso).toLocaleString('zh-CN', { hour12: false });
      } catch {
        return iso;
      }
    }

    function openModal(title, html) {
      $('modalTitle').textContent = title;
      $('modalBody').innerHTML = html;
      $('detailModal').classList.remove('hidden');
    }
    function closeModal() {
      $('detailModal').classList.add('hidden');
    }
    $('closeModalBtn').addEventListener('click', closeModal);
    $('detailModal').addEventListener('click', (e) => {
      if (e.target === $('detailModal')) closeModal();
    });

    function logout() {
      state.adminToken = '';
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      $('appView').classList.add('hidden');
      $('loginView').classList.remove('hidden');
    }

    function switchSection(name) {
      state.section = name;
      document.querySelectorAll('.nav-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.section === name);
      });
      document.querySelectorAll('.section').forEach((sec) => {
        sec.classList.toggle('hidden', sec.id !== 'sec-' + name);
      });
      if (name === 'overview') loadOverview();
      if (name === 'logs') loadLogs();
      if (name === 'tokens') loadTokens();
      if (name === 'targets') loadTargets();
      if (name === 'config') loadConfig();
      if (name === 'tester') loadTesterDeps();
      if (name === 'docs') loadDocsDeps();
    }

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.dataset.section));
    });
    $('logoutBtn').addEventListener('click', logout);

    // Login Flow
    async function checkAuthStatus() {
      try {
        const res = await fetch('/api/auth/status').then((r) => r.json());
        if (!res.configured) {
          const alert = $('loginStatusAlert');
          alert.textContent = '服务端尚未配置 ADMIN_TOKEN 环境变量。请在 Cloudflare Workers Settings → Variables and Secrets 中添加 Secret：ADMIN_TOKEN，或在本地 .dev.vars 中配置后重试。';
          alert.classList.remove('hidden');
        }
      } catch {}

      if (state.adminToken) {
        try {
          await api('/api/admin/overview');
          $('loginView').classList.add('hidden');
          $('appView').classList.remove('hidden');
          loadOverview();
          return;
        } catch {
          logout();
        }
      }
    }

    $('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = $('adminPasswordInput').value.trim();
      if (!password) return;
      $('loginSubmitBtn').disabled = true;
      try {
        const resp = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: password }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) throw new Error(data.error || '登录失败');
        state.adminToken = password;
        localStorage.setItem(TOKEN_STORAGE_KEY, password);
        $('adminPasswordInput').value = '';
        $('loginView').classList.add('hidden');
        $('appView').classList.remove('hidden');
        showToast('登录成功', 'success');
        loadOverview();
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        $('loginSubmitBtn').disabled = false;
      }
    });

    // Overview
    async function loadOverview() {
      try {
        const { stats } = await api('/api/admin/overview');
        $('overviewStats').innerHTML = [
          {
            label: 'QQ 凭证状态',
            value: stats.qqConfigured ? '已配置' : '未配置',
            hint: stats.dryRun ? '当前处于 DRY_RUN 模拟模式' : '真实投递模式',
            color: stats.qqConfigured ? 'var(--success)' : 'var(--warn)',
          },
          {
            label: '来源授权 Token',
            value: stats.activeTokens + ' / ' + stats.totalTokens,
            hint: '启用中 / 总数',
          },
          {
            label: '已收集目标 OpenID',
            value: String(stats.totalTargets),
            hint: '单聊 / 群聊 / 频道目标',
          },
          {
            label: '审计日志总数',
            value: String(stats.totalLogs),
            hint: '近期成功 ' + stats.recentSuccess + ' · 失败 ' + stats.recentFailed,
          },
          {
            label: 'WebSocket 桥接器',
            value: stats.wsOnline ? '在线' : '离线',
            hint: stats.wsBotUsername ? 'Bot: ' + stats.wsBotUsername : '线上建议使用 HTTPS Webhook',
            color: stats.wsOnline ? 'var(--success)' : 'var(--text-muted)',
          },
        ]
          .map(
            (item) =>
              '<div class="stat-card">' +
              '<div class="stat-label">' + escapeHtml(item.label) + '</div>' +
              '<div class="stat-value" style="' + (item.color ? 'color:' + item.color : '') + '">' + escapeHtml(item.value) + '</div>' +
              '<div class="stat-hint">' + escapeHtml(item.hint) + '</div>' +
              '</div>'
          )
          .join('');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
    $('refreshOverviewBtn').addEventListener('click', loadOverview);

    // Logs
    async function loadLogs(page = state.logsPage) {
      state.logsPage = page;
      const qs = new URLSearchParams({
        page: String(page),
        pageSize: '20',
        sourceName: $('logFilterSource').value.trim(),
        ip: $('logFilterIp').value.trim(),
        scene: $('logFilterScene').value,
        status: $('logFilterStatus').value,
        keyword: $('logFilterKeyword').value.trim(),
      });
      try {
        const res = await api('/api/admin/logs?' + qs.toString());
        const tbody = $('logsTableBody');
        if (!res.items.length) {
          tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:28px;">暂无匹配的发送审计日志</td></tr>';
        } else {
          tbody.innerHTML = res.items
            .map(
              (item) =>
                '<tr>' +
                '<td class="mono" style="white-space:nowrap;">' + escapeHtml(formatTime(item.timestamp)) + '</td>' +
                '<td><strong>' + escapeHtml(item.sourceName) + '</strong></td>' +
                '<td class="mono">' + escapeHtml(item.ip) + '</td>' +
                '<td><span class="badge badge-info">' + escapeHtml(item.scene) + '</span> <span class="mono">' + escapeHtml(item.targetId.slice(0, 18)) + (item.targetId.length > 18 ? '…' : '') + '</span></td>' +
                '<td><span class="badge badge-muted">' + escapeHtml(item.msgType) + '</span></td>' +
                '<td class="truncate" title="' + escapeHtml(item.summary) + '">' + escapeHtml(item.summary) + '</td>' +
                '<td>' +
                  '<span class="badge ' + (item.status === 'success' ? 'badge-success' : 'badge-danger') + '">' +
                  (item.status === 'success' ? '成功' : '失败') + (item.dryRun ? ' · 模拟' : '') +
                  '</span> ' +
                  '<span class="mono" style="color:var(--text-muted);">' + item.durationMs + 'ms</span>' +
                '</td>' +
                '<td style="white-space:nowrap;">' +
                  '<button class="btn btn-sm" data-log-view="' + escapeHtml(item.logKey) + '">详情</button> ' +
                  '<button class="btn btn-sm btn-danger" data-log-del="' + escapeHtml(item.logKey) + '">删除</button>' +
                '</td>' +
                '</tr>'
            )
            .join('');
        }
        $('logsPagerInfo').textContent = '共 ' + res.total + ' 条 · 第 ' + res.page + ' / ' + res.totalPages + ' 页';
        $('logsPrevBtn').disabled = res.page <= 1;
        $('logsNextBtn').disabled = res.page >= res.totalPages;
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    $('refreshLogsBtn').addEventListener('click', () => loadLogs(1));
    $('logsPrevBtn').addEventListener('click', () => loadLogs(Math.max(1, state.logsPage - 1)));
    $('logsNextBtn').addEventListener('click', () => loadLogs(state.logsPage + 1));
    $('toggleLogsFullscreenBtn').addEventListener('click', () => {
      state.logsFullscreen = !state.logsFullscreen;
      $('logsContainer').classList.toggle('logs-fullscreen', state.logsFullscreen);
      $('toggleLogsFullscreenBtn').textContent = state.logsFullscreen ? '退出全屏' : '沉浸全屏';
    });

    $('logsTableBody').addEventListener('click', async (e) => {
      const viewKey = e.target.getAttribute('data-log-view');
      const delKey = e.target.getAttribute('data-log-del');
      if (viewKey) {
        try {
          const { item } = await api('/api/admin/logs/' + encodeURIComponent(viewKey));
          openModal(
            '审计日志详情 · ' + item.sourceName,
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:14px;font-size:13px;">' +
              '<div><strong>Log ID:</strong> <span class="mono">' + escapeHtml(item.logId) + '</span></div>' +
              '<div><strong>时间:</strong> ' + escapeHtml(formatTime(item.timestamp)) + '</div>' +
              '<div><strong>来源 IP:</strong> <span class="mono">' + escapeHtml(item.ip) + '</span></div>' +
              '<div><strong>目标:</strong> <span class="mono">' + escapeHtml(item.scene + ':' + item.targetId) + '</span></div>' +
              '<div><strong>QQ Endpoint:</strong> <span class="mono">' + escapeHtml(item.qqEndpoint) + '</span></div>' +
              '<div><strong>耗时:</strong> ' + item.durationMs + 'ms</div>' +
            '</div>' +
            (item.error ? '<div class="alert alert-danger"><strong>错误信息：</strong>' + escapeHtml(item.error) + '</div>' : '') +
            '<div class="field"><label>业务请求体 (Request Payload)</label><pre class="code-box">' + escapeHtml(JSON.stringify(item.requestPayload, null, 2)) + '</pre></div>' +
            '<div class="field"><label>发往 QQ 请求体 (QQ Payload)</label><pre class="code-box">' + escapeHtml(JSON.stringify(item.qqPayload, null, 2)) + '</pre></div>' +
            '<div class="field"><label>QQ 原始响应 (QQ Response)</label><pre class="code-box">' + escapeHtml(JSON.stringify(item.qqResponse, null, 2)) + '</pre></div>'
          );
        } catch (err) {
          showToast(err.message, 'error');
        }
      } else if (delKey) {
        try {
          await api('/api/admin/logs/' + encodeURIComponent(delKey), { method: 'DELETE' });
          showToast('日志已删除', 'success');
          loadLogs(state.logsPage);
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
    });

    // Tokens
    async function loadTokens() {
      try {
        const { items } = await api('/api/admin/tokens');
        state.tokens = items;
        const tbody = $('tokensTableBody');
        if (!items.length) {
          tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px;">暂未分配来源 Token</td></tr>';
          return;
        }
        tbody.innerHTML = items
          .map(
            (t) =>
              '<tr>' +
              '<td><strong>' + escapeHtml(t.name) + '</strong></td>' +
              '<td class="mono">' + escapeHtml(t.tokenPreview) + '</td>' +
              '<td>' + escapeHtml(t.remark || '-') + '</td>' +
              '<td><span class="badge ' + (t.enabled ? 'badge-success' : 'badge-danger') + '">' + (t.enabled ? '已启用' : '已禁用') + '</span></td>' +
              '<td>' + (t.usageCount || 0) + ' 次 <div style="font-size:11px;color:var(--text-muted);">' + escapeHtml(formatTime(t.lastUsedAt)) + '</div></td>' +
              '<td style="white-space:nowrap;">' +
                '<button class="btn btn-sm" data-tok-copy="' + escapeHtml(t.id) + '">查看/复制</button> ' +
                '<button class="btn btn-sm" data-tok-toggle="' + escapeHtml(t.id) + '" data-enabled="' + (t.enabled ? '1' : '0') + '">' + (t.enabled ? '禁用' : '启用') + '</button> ' +
                '<button class="btn btn-sm btn-danger" data-tok-del="' + escapeHtml(t.id) + '">删除</button>' +
              '</td>' +
              '</tr>'
          )
          .join('');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    async function getFullToken(id) {
      if (state.fullTokenCache[id]) return state.fullTokenCache[id];
      const { item } = await api('/api/admin/tokens/' + encodeURIComponent(id));
      state.fullTokenCache[id] = item.token;
      return item.token;
    }

    $('createTokenBtn').addEventListener('click', async () => {
      const name = $('newTokenName').value.trim();
      const remark = $('newTokenRemark').value.trim();
      if (!name) return showToast('请输入来源系统名称', 'error');
      try {
        const { item } = await api('/api/admin/tokens', {
          method: 'POST',
          body: JSON.stringify({ name, remark }),
        });
        state.fullTokenCache[item.id] = item.token;
        $('newTokenName').value = '';
        $('newTokenRemark').value = '';
        const box = $('newlyCreatedTokenBox');
        box.innerHTML = '已生成 <strong>' + escapeHtml(item.name) + '</strong> 的 Token：<code class="mono" style="user-select:all;">' + escapeHtml(item.token) + '</code> <button class="btn btn-sm" id="copyNewTokBtn" style="margin-left:8px;">复制 Token</button>';
        box.classList.remove('hidden');
        $('copyNewTokBtn').addEventListener('click', () => copyText(item.token));
        showToast('Token 创建成功', 'success');
        loadTokens();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
    $('refreshTokensBtn').addEventListener('click', loadTokens);

    $('tokensTableBody').addEventListener('click', async (e) => {
      const copyId = e.target.getAttribute('data-tok-copy');
      const toggleId = e.target.getAttribute('data-tok-toggle');
      const delId = e.target.getAttribute('data-tok-del');
      if (copyId) {
        try {
          const full = await getFullToken(copyId);
          copyText(full);
        } catch (err) {
          showToast(err.message, 'error');
        }
      } else if (toggleId) {
        const enabled = e.target.getAttribute('data-enabled') === '1';
        try {
          await api('/api/admin/tokens/' + encodeURIComponent(toggleId), {
            method: 'PATCH',
            body: JSON.stringify({ enabled: !enabled }),
          });
          showToast(enabled ? '已禁用该 Token' : '已启用该 Token', 'success');
          loadTokens();
        } catch (err) {
          showToast(err.message, 'error');
        }
      } else if (delId) {
        try {
          await api('/api/admin/tokens/' + encodeURIComponent(delId), { method: 'DELETE' });
          delete state.fullTokenCache[delId];
          showToast('Token 已删除', 'success');
          loadTokens();
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
    });

    // Targets
    async function loadTargets() {
      const origin = window.location.origin;
      $('webhookUrlText').textContent = origin + '/api/qq/webhook';
      $('wsCmdText').textContent = 'npm run ws -- --token <YOUR_ADMIN_TOKEN> --base ' + origin;

      try {
        const [{ items }, wsRes] = await Promise.all([
          api('/api/admin/targets'),
          api('/api/admin/ws/status'),
        ]);
        state.targets = items;

        const wsBadge = $('wsStatusBadge');
        if (wsRes.status?.connected) {
          wsBadge.className = 'badge badge-success';
          wsBadge.textContent = '在线 · ' + (wsRes.status.botUsername || '已连接');
        } else {
          wsBadge.className = 'badge badge-muted';
          wsBadge.textContent = '离线';
        }

        const tbody = $('targetsTableBody');
        if (!items.length) {
          tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px;">暂无收集到的目标 OpenID，可在 QQ 中向机器人发送 /bind 备注名 或上方手动添加</td></tr>';
          return;
        }
        tbody.innerHTML = items
          .map(
            (t) =>
              '<tr>' +
              '<td><span class="badge badge-info">' + escapeHtml(t.scene) + '</span></td>' +
              '<td><strong>' + escapeHtml(t.remark || '未命名') + '</strong></td>' +
              '<td class="mono">' + escapeHtml(t.targetId) + '</td>' +
              '<td><span class="badge badge-muted">' + escapeHtml(t.source) + '</span> ' + escapeHtml(t.lastEventType || '') + '</td>' +
              '<td class="mono" style="white-space:nowrap;">' + escapeHtml(formatTime(t.lastSeenAt)) + '</td>' +
              '<td style="white-space:nowrap;">' +
                '<button class="btn btn-sm" data-target-copy="' + escapeHtml(t.targetId) + '">复制 ID</button> ' +
                '<button class="btn btn-sm" data-target-edit="' + escapeHtml(t.key) + '" data-remark="' + escapeHtml(t.remark) + '">改备注</button> ' +
                '<button class="btn btn-sm btn-danger" data-target-del="' + escapeHtml(t.key) + '">删除</button>' +
              '</td>' +
              '</tr>'
          )
          .join('');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    $('copyWebhookBtn').addEventListener('click', () => copyText($('webhookUrlText').textContent));
    $('copyWsCmdBtn').addEventListener('click', () => copyText($('wsCmdText').textContent));
    $('refreshTargetsBtn').addEventListener('click', loadTargets);

    $('addTargetBtn').addEventListener('click', async () => {
      const scene = $('manualTargetScene').value;
      const targetId = $('manualTargetId').value.trim();
      const remark = $('manualTargetRemark').value.trim();
      if (!targetId) return showToast('请输入目标 OpenID', 'error');
      try {
        await api('/api/admin/targets', {
          method: 'POST',
          body: JSON.stringify({ scene, targetId, remark }),
        });
        $('manualTargetId').value = '';
        $('manualTargetRemark').value = '';
        showToast('目标已添加', 'success');
        loadTargets();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    $('targetsTableBody').addEventListener('click', async (e) => {
      const copyId = e.target.getAttribute('data-target-copy');
      const editKey = e.target.getAttribute('data-target-edit');
      const delKey = e.target.getAttribute('data-target-del');
      if (copyId) {
        copyText(copyId);
      } else if (editKey) {
        const currentRemark = e.target.getAttribute('data-remark') || '';
        openModal(
          '修改目标备注',
          '<div class="field"><label>备注名称</label><input id="editRemarkInput" class="input" value="' + escapeHtml(currentRemark) + '" /></div>' +
          '<button id="saveRemarkModalBtn" class="btn btn-primary">保存备注</button>'
        );
        $('saveRemarkModalBtn').addEventListener('click', async () => {
          try {
            await api('/api/admin/targets/' + encodeURIComponent(editKey), {
              method: 'PATCH',
              body: JSON.stringify({ remark: $('editRemarkInput').value.trim() }),
            });
            closeModal();
            showToast('备注已更新', 'success');
            loadTargets();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      } else if (delKey) {
        try {
          await api('/api/admin/targets/' + encodeURIComponent(delKey), { method: 'DELETE' });
          showToast('目标已删除', 'success');
          loadTargets();
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
    });

    // Config
    async function loadConfig() {
      try {
        const { config } = await api('/api/admin/config');
        $('cfgAppId').value = config.qqAppId || '';
        $('cfgAppSecret').value = '';
        $('cfgSecretHint').textContent = config.hasQqAppSecret ? '(当前已配置: ' + config.qqAppSecretMasked + ')' : '(尚未配置)';
        $('cfgApiBase').value = config.qqApiBaseUrl || 'https://api.sgroup.qq.com';
        $('cfgTokenUrl').value = config.qqTokenUrl || 'https://bots.qq.com/app/getAppAccessToken';
        $('cfgRetentionDays').value = String(config.logRetentionDays ?? 30);
        $('cfgWsIntents').value = String(config.wsIntents ?? 1107296256);
        $('cfgAutoReplyMsg').value = config.autoReplyMessage || '';
        $('cfgDryRun').checked = Boolean(config.dryRun);
        $('cfgAutoReply').checked = Boolean(config.autoReplyEnabled);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    $('saveConfigBtn').addEventListener('click', async () => {
      try {
        const payload = {
          qqAppId: $('cfgAppId').value.trim(),
          qqAppSecret: $('cfgAppSecret').value.trim(),
          qqApiBaseUrl: $('cfgApiBase').value.trim(),
          qqTokenUrl: $('cfgTokenUrl').value.trim(),
          logRetentionDays: Number($('cfgRetentionDays').value) || 30,
          wsIntents: Number($('cfgWsIntents').value) || 1107296256,
          autoReplyMessage: $('cfgAutoReplyMsg').value.trim(),
          dryRun: $('cfgDryRun').checked,
          autoReplyEnabled: $('cfgAutoReply').checked,
        };
        await api('/api/admin/config', { method: 'PUT', body: JSON.stringify(payload) });
        showToast('系统配置已保存并立即生效', 'success');
        loadConfig();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    $('testConfigBtn').addEventListener('click', async () => {
      try {
        const res = await api('/api/admin/config/test', {
          method: 'POST',
          body: JSON.stringify({
            qqAppId: $('cfgAppId').value.trim(),
            qqAppSecret: $('cfgAppSecret').value.trim(),
            qqTokenUrl: $('cfgTokenUrl').value.trim(),
          }),
        });
        showToast(res.message || '凭证连通性测试成功', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Tester
    const PAYLOAD_TEMPLATES = {
      text: { content: '【测试通知】来自 QQBot Notify 控制台的测试消息' },
      markdown: { markdown: { content: '### 服务通知\\n- **状态**：运行正常\\n- **时间**：' + new Date().toLocaleString('zh-CN') } },
      ark: { ark: { template_id: 23, kv: [{ key: '#DESC#', value: '版本发布完成' }, { key: '#PROMPT#', value: 'v1.0.0 已上线' }] } },
      embed: { embed: { title: '系统告警', prompt: '测试 Embed 卡片', fields: [{ name: '节点：worker-01' }] } },
      input_notify: { input_notify: { input_type: 1, input_second: 5 } },
      media: { media: { file_type: 1, url: 'https://example.com/chart.png' } },
      card: { card: { title: '日报推送', description: '今日指标一切正常' } },
    };

    function updateTestTemplate() {
      const type = $('testMsgType').value;
      $('testPayloadJson').value = JSON.stringify(PAYLOAD_TEMPLATES[type] || PAYLOAD_TEMPLATES.text, null, 2);
    }
    $('testMsgType').addEventListener('change', updateTestTemplate);

    async function loadTesterDeps() {
      try {
        const [tokRes, tgtRes] = await Promise.all([
          api('/api/admin/tokens'),
          api('/api/admin/targets'),
        ]);
        state.tokens = tokRes.items;
        state.targets = tgtRes.items;

        const tokSel = $('testTokenSelect');
        tokSel.innerHTML = tokRes.items.length
          ? tokRes.items.map((t) => '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + (t.enabled ? '' : ' (已禁用)') + '</option>').join('')
          : '<option value="">请先在「来源 Token」页面创建一个 Token</option>';

        const tgtSel = $('testTargetPreset');
        tgtSel.innerHTML = '<option value="">-- 手动输入或选择已收集目标 --</option>' +
          tgtRes.items.map((t) => '<option value="' + escapeHtml(t.scene + '|' + t.targetId) + '">[' + escapeHtml(t.scene) + '] ' + escapeHtml(t.remark || t.targetId) + '</option>').join('');

        if (!$('testPayloadJson').value.trim()) updateTestTemplate();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    $('testTargetPreset').addEventListener('change', () => {
      const val = $('testTargetPreset').value;
      if (!val) return;
      const [scene, targetId] = val.split('|');
      $('testScene').value = scene;
      $('testTargetId').value = targetId;
    });

    $('sendTestBtn').addEventListener('click', async () => {
      const tokenId = $('testTokenSelect').value;
      if (!tokenId) return showToast('请先创建并选择一个来源 Token', 'error');
      const targetId = $('testTargetId').value.trim();
      if (!targetId) return showToast('请填写 targetId', 'error');

      let bodyExtra;
      try {
        bodyExtra = JSON.parse($('testPayloadJson').value);
      } catch {
        return showToast('消息体 JSON 格式错误', 'error');
      }

      try {
        const rawSourceToken = await getFullToken(tokenId);
        const payload = {
          scene: $('testScene').value,
          targetId,
          msgType: $('testMsgType').value,
          dryRun: $('testDryRun').checked,
          ...bodyExtra,
        };
        const resp = await fetch('/api/v1/messages/send', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + rawSourceToken,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        const data = await resp.json().catch(() => ({}));
        $('testResponseBox').textContent = JSON.stringify({ httpStatus: resp.status, ...data }, null, 2);
        if (resp.ok && data.ok) {
          showToast('发送成功，已记录到审计日志', 'success');
        } else {
          showToast(data.error || '发送失败', 'error');
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Interactive Docs
    async function loadDocsDeps() {
      try {
        const [tokRes, tgtRes] = await Promise.all([
          api('/api/admin/tokens'),
          api('/api/admin/targets'),
        ]);
        state.tokens = tokRes.items;
        state.targets = tgtRes.items;

        $('docTokenSelect').innerHTML = '<option value="">qbn_YOUR_SOURCE_TOKEN</option>' +
          tokRes.items.map((t) => '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + ' (' + escapeHtml(t.tokenPreview) + ')</option>').join('');

        $('docTargetSelect').innerHTML = '<option value="c2c|YOUR_USER_OPENID">[c2c] YOUR_USER_OPENID</option>' +
          tgtRes.items.map((t) => '<option value="' + escapeHtml(t.scene + '|' + t.targetId) + '">[' + escapeHtml(t.scene) + '] ' + escapeHtml(t.remark || t.targetId) + '</option>').join('');

        renderDocCode();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    async function renderDocCode() {
      const baseUrl = window.location.origin;
      const tokenId = $('docTokenSelect').value;
      const tokenVal = tokenId ? await getFullToken(tokenId).catch(() => 'qbn_YOUR_SOURCE_TOKEN') : 'qbn_YOUR_SOURCE_TOKEN';
      const [scene, targetId] = ($('docTargetSelect').value || 'c2c|YOUR_USER_OPENID').split('|');
      const msgType = $('docMsgTypeSelect').value || 'text';
      const sampleBody = {
        scene,
        targetId,
        msgType,
        ...(PAYLOAD_TEMPLATES[msgType] || PAYLOAD_TEMPLATES.text),
      };
      const jsonPretty = JSON.stringify(sampleBody, null, 2);
      const jsonCompact = JSON.stringify(sampleBody);

      const NL = String.fromCharCode(10);
      const BS = String.fromCharCode(92);
      const BT = String.fromCharCode(96);

      let code = '';
      if (state.docLang === 'curl') {
        code = [
          'curl -X POST "' + baseUrl + '/api/v1/messages/send" ' + BS,
          '  -H "Authorization: Bearer ' + tokenVal + '" ' + BS,
          '  -H "Content-Type: application/json" ' + BS,
          "  -d '" + jsonPretty + "'",
        ].join(NL);
      } else if (state.docLang === 'node') {
        code = [
          "const resp = await fetch('" + baseUrl + "/api/v1/messages/send', {",
          "  method: 'POST',",
          '  headers: {',
          "    'Authorization': 'Bearer " + tokenVal + "',",
          "    'Content-Type': 'application/json',",
          '  },',
          '  body: JSON.stringify(' + jsonPretty.split(NL).join(NL + '  ') + '),',
          '});',
          'const result = await resp.json();',
          'if (!result.ok) throw new Error(result.error);',
        ].join(NL);
      } else if (state.docLang === 'python') {
        code = [
          'import requests',
          '',
          'resp = requests.post(',
          '    "' + baseUrl + '/api/v1/messages/send",',
          '    headers={',
          '        "Authorization": "Bearer ' + tokenVal + '",',
          '        "Content-Type": "application/json",',
          '    },',
          '    json=' + jsonPretty.split(NL).join(NL + '    ') + ',',
          '    timeout=15,',
          ')',
          'print(resp.status_code, resp.json())',
        ].join(NL);
      } else {
        code = [
          'payload := []byte(' + BT + jsonCompact + BT + ')',
          'req, _ := http.NewRequest("POST", "' + baseUrl + '/api/v1/messages/send", bytes.NewBuffer(payload))',
          'req.Header.Set("Authorization", "Bearer ' + tokenVal + '")',
          'req.Header.Set("Content-Type", "application/json")',
          'resp, err := http.DefaultClient.Do(req)',
        ].join(NL);
      }
      $('docCodeBox').textContent = code;
    }

    $('docTokenSelect').addEventListener('change', renderDocCode);
    $('docTargetSelect').addEventListener('change', renderDocCode);
    $('docMsgTypeSelect').addEventListener('change', renderDocCode);
    $('docLangTabs').addEventListener('click', (e) => {
      const lang = e.target.getAttribute('data-lang');
      if (!lang) return;
      state.docLang = lang;
      $('docLangTabs').querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
      renderDocCode();
    });
    $('copyDocCodeBtn').addEventListener('click', () => copyText($('docCodeBox').textContent));

    checkAuthStatus();
  </script>
</body>
</html>`;
}
