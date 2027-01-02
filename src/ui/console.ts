export function renderConsoleHtml(options?: { isAuthenticated?: boolean }): string {
  const isAuthenticated = Boolean(options?.isAuthenticated);
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>QQBot Notify</title>
  <style>
    :root {
      --bg: #0b1120;
      --sidebar-bg: #0f172a;
      --surface: #111827;
      --surface-hover: #162033;
      --surface-muted: #172033;
      --border: #1e293b;
      --border-strong: #334155;
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --primary: #6366f1;
      --primary-hover: #4f46e5;
      --primary-soft: rgba(99, 102, 241, 0.16);
      --primary-ring: rgba(99, 102, 241, 0.28);
      --success: #34d399;
      --success-soft: rgba(16, 185, 129, 0.14);
      --danger: #fb7185;
      --danger-soft: rgba(244, 63, 94, 0.14);
      --warn: #fbbf24;
      --warn-soft: rgba(245, 158, 11, 0.14);
      --code-bg: #090e1a;
      --code-text: #e2e8f0;
      --radius: 10px;
      --shadow: 0 1px 2px rgba(0, 0, 0, 0.32);
      --mono: ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, Monaco, Consolas, monospace;
    }

    html[data-theme="light"] {
      --bg: #eef2f7;
      --sidebar-bg: #0f172a;
      --surface: #ffffff;
      --surface-hover: #f8fafc;
      --surface-muted: #f1f5f9;
      --border: #dbe3ee;
      --border-strong: #cbd5e1;
      --text: #0f172a;
      --text-muted: #64748b;
      --primary: #4f46e5;
      --primary-hover: #4338ca;
      --primary-soft: #eef2ff;
      --primary-ring: rgba(79, 70, 229, 0.18);
      --success: #16a34a;
      --success-soft: #ecfdf5;
      --danger: #dc2626;
      --danger-soft: #fef2f2;
      --warn: #d97706;
      --warn-soft: #fffbeb;
      --code-bg: #0f172a;
      --code-text: #e2e8f0;
      --shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.55;
      font-size: 14px;
      letter-spacing: 0.01em;
      -webkit-font-smoothing: antialiased;
    }
    button, input, select, textarea { font: inherit; color: inherit; }

    /* Login screen */
    .login-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background:
        radial-gradient(640px circle at 20% 15%, rgba(99, 102, 241, 0.16), transparent 60%),
        radial-gradient(520px circle at 82% 85%, rgba(56, 189, 248, 0.1), transparent 60%),
        var(--bg);
    }
    .login-card {
      width: 100%;
      max-width: 420px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 32px;
      box-shadow: 0 20px 48px rgba(0, 0, 0, 0.28);
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
    }
    .brand-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%);
      color: #fff;
      display: grid;
      place-items: center;
      font-weight: 700;
      font-size: 15px;
      letter-spacing: -0.5px;
      flex-shrink: 0;
    }
    .brand-title { font-size: 19px; font-weight: 700; margin: 0; letter-spacing: -0.02em; }

    /* App Shell */
    .shell {
      display: grid;
      grid-template-columns: 244px 1fr;
      min-height: 100vh;
    }
    .sidebar {
      background: var(--sidebar-bg);
      border-right: 1px solid #1e293b;
      color: #e2e8f0;
      display: flex;
      flex-direction: column;
      padding: 20px 14px;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 4px 8px 14px;
      border-bottom: 1px solid rgba(148, 163, 184, 0.14);
      margin-bottom: 12px;
    }
    .nav-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }
    .nav-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 10px 12px;
      border: 1px solid transparent;
      background: transparent;
      border-radius: 8px;
      text-align: left;
      cursor: pointer;
      color: #94a3b8;
      font-weight: 500;
      white-space: nowrap;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .nav-btn svg { width: 16px; height: 16px; flex-shrink: 0; opacity: 0.85; }
    .nav-btn:hover { background: rgba(148, 163, 184, 0.1); color: #f8fafc; }
    .nav-btn.active {
      background: rgba(99, 102, 241, 0.18);
      border-color: rgba(99, 102, 241, 0.34);
      color: #e0e7ff;
      font-weight: 600;
    }
    .nav-btn.active svg { color: #818cf8; opacity: 1; }

    .sidebar-footer {
      border-top: 1px solid rgba(148, 163, 184, 0.14);
      padding-top: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .sidebar-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 8px 12px;
      border-radius: 8px;
      border: 1px solid #334155;
      background: rgba(30, 41, 59, 0.65);
      color: #cbd5e1;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      transition: background 0.15s, color 0.15s, border-color 0.15s;
    }
    .sidebar-btn:hover { background: #1e293b; color: #f8fafc; border-color: #475569; }

    .main {
      padding: 26px 34px;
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
    .page-title { font-size: 20px; font-weight: 700; margin: 0; letter-spacing: -0.015em; }

    /* Cards & Grid */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 22px;
      box-shadow: var(--shadow);
      margin-bottom: 18px;
    }
    .card-title {
      font-size: 15px;
      font-weight: 600;
      margin: 0 0 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 18px 20px;
      box-shadow: var(--shadow);
    }
    .stat-label { font-size: 12px; color: var(--text-muted); font-weight: 500; }
    .stat-value {
      font-size: 26px;
      font-weight: 700;
      margin-top: 8px;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }
    .stat-hint { font-size: 12px; color: var(--text-muted); margin-top: 6px; font-variant-numeric: tabular-nums; }

    /* Form Controls */
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 14px;
    }
    .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .field label { font-size: 13px; font-weight: 500; color: var(--text); }
    .input, .select, .textarea {
      width: 100%;
      padding: 9px 12px;
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      background: var(--surface-muted);
      color: var(--text);
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
    }
    .input:focus, .select:focus, .textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--primary-ring);
      background: var(--surface);
    }
    .select option { background: var(--surface); color: var(--text); }
    .textarea { font-family: var(--mono); font-size: 12.5px; min-height: 128px; resize: vertical; }
    .checkbox-row { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13.5px; }
    .checkbox-row input[type="checkbox"] { accent-color: var(--primary); width: 16px; height: 16px; cursor: pointer; }

    /* WebSocket Intents Checklist Grid */
    .intents-section {
      margin: 6px 0 18px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
    }
    .intents-header {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 12px;
    }
    .intents-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    .intent-card {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border-radius: 10px;
      border: 1px solid var(--border-strong);
      background: var(--surface-muted);
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
      user-select: none;
    }
    .intent-card:hover {
      border-color: var(--primary);
      background: var(--surface-hover);
    }
    .intent-card.checked {
      border-color: var(--primary);
      background: var(--primary-soft);
      box-shadow: inset 0 0 0 1px rgba(99, 102, 241, 0.25);
    }
    .intent-card input[type="checkbox"] {
      margin-top: 2px;
      width: 17px;
      height: 17px;
      accent-color: var(--primary);
      cursor: pointer;
      flex-shrink: 0;
    }
    .intent-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text);
      line-height: 1.35;
    }
    .intent-desc {
      font-size: 12.5px;
      color: var(--text-muted);
      margin-top: 4px;
      line-height: 1.4;
    }
    .intents-footnote {
      margin-top: 10px;
      font-size: 12.5px;
      color: var(--text-muted);
      font-variant-numeric: tabular-nums;
    }
    .intents-footnote strong {
      color: var(--text);
      font-family: var(--mono);
      font-weight: 600;
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 16px;
      border-radius: 8px;
      border: 1px solid var(--border-strong);
      background: var(--surface-muted);
      color: var(--text);
      cursor: pointer;
      font-weight: 500;
      font-size: 13px;
      white-space: nowrap;
      transition: background 0.15s, border-color 0.15s, transform 0.12s;
    }
    .btn:hover { background: var(--surface-hover); border-color: var(--primary); }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .btn-primary { background: var(--primary); border-color: var(--primary); color: #fff; }
    .btn-primary:hover { background: var(--primary-hover); border-color: var(--primary-hover); }
    .btn-danger { color: var(--danger); border-color: rgba(244, 63, 94, 0.35); background: var(--danger-soft); }
    .btn-danger:hover { background: rgba(244, 63, 94, 0.22); border-color: var(--danger); }
    .btn-sm { padding: 5px 10px; font-size: 12px; }
    .btn-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }

    /* Semantic Status Labels (clean, restrained) */
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
    }
    .badge-success { background: var(--success-soft); color: var(--success); }
    .badge-danger { background: var(--danger-soft); color: var(--danger); }
    .badge-warn { background: var(--warn-soft); color: var(--warn); }
    .badge-info { background: var(--primary-soft); color: #818cf8; }
    html[data-theme="light"] .badge-info { color: var(--primary); }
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
    th {
      font-size: 12px;
      color: var(--text-muted);
      font-weight: 600;
      background: var(--surface-muted);
      white-space: nowrap;
    }
    tr:hover td { background: var(--surface-hover); }
    .mono { font-family: var(--mono); font-size: 12px; font-variant-numeric: tabular-nums; }
    .truncate { max-width: 240px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* Code blocks */
    pre.code-box {
      margin: 0;
      padding: 14px 16px;
      background: var(--code-bg);
      color: var(--code-text);
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow-x: auto;
      font-family: var(--mono);
      font-size: 12.5px;
      line-height: 1.55;
    }
    .copy-box {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--surface-muted);
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      padding: 9px 12px;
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
      background: rgba(2, 6, 23, 0.72);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 1000;
    }
    .modal-card {
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: 12px;
      max-width: 780px;
      width: 100%;
      max-height: 88vh;
      overflow-y: auto;
      padding: 22px 24px;
      box-shadow: 0 24px 54px rgba(0, 0, 0, 0.45);
    }

    /* Toast */
    .toast {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 1200;
      background: #1e293b;
      color: #f8fafc;
      border: 1px solid #334155;
      padding: 10px 16px;
      border-radius: 8px;
      font-size: 13px;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.35);
      max-width: 380px;
    }
    .toast.error { background: #9f1239; border-color: #be123c; }
    .toast.success { background: #065f46; border-color: #047857; }

    .alert {
      padding: 12px 14px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 14px;
      border: 1px solid transparent;
    }
    .alert-warn { background: var(--warn-soft); border-color: rgba(245, 158, 11, 0.35); color: var(--warn); }
    .alert-info { background: var(--primary-soft); border-color: rgba(99, 102, 241, 0.35); color: var(--text); }
    .alert-danger { background: var(--danger-soft); border-color: rgba(244, 63, 94, 0.35); color: var(--danger); }

    .tabs { display: flex; gap: 6px; border-bottom: 1px solid var(--border); margin-bottom: 14px; }
    .tab-btn {
      padding: 8px 14px;
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      cursor: pointer;
      color: var(--text-muted);
      font-weight: 500;
      white-space: nowrap;
      transition: color 0.15s, border-color 0.15s;
    }
    .tab-btn:hover { color: var(--text); }
    .tab-btn.active { color: var(--primary); border-bottom-color: var(--primary); font-weight: 600; }

    /* Agent Mode Switcher */
    .mode-switcher {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    .mode-card {
      text-align: left;
      padding: 18px 20px;
      border-radius: 12px;
      border: 1px solid var(--border-strong);
      background: var(--surface);
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
    }
    .mode-card:hover {
      border-color: var(--primary);
      background: var(--surface-hover);
    }
    .mode-card.active {
      border-color: var(--primary);
      background: var(--primary-soft);
      box-shadow: inset 0 0 0 1px rgba(99, 102, 241, 0.3);
    }
    .mode-card-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .mode-card-desc {
      font-size: 12.5px;
      color: var(--text-muted);
      line-height: 1.5;
    }
    .cap-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
    }
    .cap-item {
      padding: 12px 14px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface-muted);
    }
    .cap-item-name { font-family: var(--mono); font-size: 13px; font-weight: 600; color: var(--text); }
    .cap-item-desc { font-size: 12px; color: var(--text-muted); margin-top: 4px; }

    .hidden { display: none !important; }

    @media (max-width: 860px) {
      .shell { grid-template-columns: 1fr; }
      .sidebar { position: static; height: auto; border-right: 0; border-bottom: 1px solid #1e293b; }
      .nav-list { flex-direction: row; flex-wrap: wrap; }
      .nav-btn { width: auto; }
      .main { padding: 16px; }
      .intents-grid, .mode-switcher { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <!-- Login View -->
  <div id="loginView" class="login-wrap hidden">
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
  <div id="appView" class="shell ${isAuthenticated ? '' : 'hidden'}">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon" style="width:34px;height:34px;font-size:13px;">QQ</div>
        <div style="font-weight:700;font-size:15px;color:#f8fafc;letter-spacing:-0.01em;">QQBot Notify</div>
      </div>
      <nav class="nav-list" id="navList">
        <button class="nav-btn active" data-section="overview">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
          <span>系统总览</span>
        </button>
        <button class="nav-btn" data-section="logs">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>
          <span>审计日志</span>
        </button>
        <button class="nav-btn" data-section="tester">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          <span>消息测试</span>
        </button>
        <button class="nav-btn" data-section="tokens">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
          <span>来源 Token</span>
        </button>
        <button class="nav-btn" data-section="targets">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <span>目标 OpenID</span>
        </button>
        <button class="nav-btn" data-section="config">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          <span>系统配置</span>
        </button>
        <button class="nav-btn" data-section="agent">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a4 4 0 0 1 4 4v2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2V6a4 4 0 0 1 4-4z"/><circle cx="9" cy="14" r="1.2"/><circle cx="15" cy="14" r="1.2"/></svg>
          <span>AI Agent 接入</span>
        </button>
        <button class="nav-btn" data-section="docs">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
          <span>接口对接文档</span>
        </button>
      </nav>
      <div class="sidebar-footer">
        <button id="themeToggleBtn" class="sidebar-btn" type="button">切换浅色主题</button>
        <button id="logoutBtn" class="sidebar-btn" type="button">退出登录</button>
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
              <label>绑定成功自动回复文案</label>
              <input id="cfgAutoReplyMsg" class="input" />
            </div>
          </div>

          <div class="intents-section">
            <div class="intents-header">WebSocket 订阅事件（仅勾选机器人已开通的权限）</div>
            <div class="intents-grid" id="wsIntentsGrid">
              <label class="intent-card" data-intent-bit="33554432">
                <input type="checkbox" class="ws-intent-cb" value="33554432" />
                <div>
                  <div class="intent-title">群聊与单聊</div>
                  <div class="intent-desc">单聊消息、群 @消息、加好友与入群</div>
                </div>
              </label>
              <label class="intent-card" data-intent-bit="1073741824">
                <input type="checkbox" class="ws-intent-cb" value="1073741824" />
                <div>
                  <div class="intent-title">公域频道 @消息</div>
                  <div class="intent-desc">文字子频道中 @机器人的消息</div>
                </div>
              </label>
              <label class="intent-card" data-intent-bit="4096">
                <input type="checkbox" class="ws-intent-cb" value="4096" />
                <div>
                  <div class="intent-title">频道私信</div>
                  <div class="intent-desc">QQ 频道内的私信消息</div>
                </div>
              </label>
              <label class="intent-card" data-intent-bit="67108864">
                <input type="checkbox" class="ws-intent-cb" value="67108864" />
                <div>
                  <div class="intent-title">互动按钮回调</div>
                  <div class="intent-desc">消息内嵌 Keyboard 按钮点击</div>
                </div>
              </label>
              <label class="intent-card" data-intent-bit="512">
                <input type="checkbox" class="ws-intent-cb" value="512" />
                <div>
                  <div class="intent-title">私域频道全量消息</div>
                  <div class="intent-desc">仅私域机器人支持</div>
                </div>
              </label>
            </div>
            <div class="intents-footnote">
              仅 WebSocket 模式生效（当前已选掩码：<strong id="wsIntentsMaskValue">33554432</strong>）；HTTPS Webhook 在 QQ 开放平台后台直接勾选。
            </div>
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

      <!-- AI Agent Integration Section (OpenAPI Custom Connector + MCP) -->
      <section id="sec-agent" class="section hidden">
        <div class="topbar">
          <h2 class="page-title">AI Agent 接入</h2>
        </div>

        <div class="card">
          <div class="form-grid" style="align-items:end;">
            <div class="field" style="margin-bottom:0;">
              <label>选择绑定给 Agent 的来源授权 Token</label>
              <select id="agentTokenSelect" class="select"></select>
            </div>
            <div class="field" style="margin-bottom:0;">
              <label>鉴权方式（免脚本直连，自动记录审计日志）</label>
              <div class="copy-box">
                <code id="agentAuthHeaderText">Authorization: Bearer qbn_YOUR_SOURCE_TOKEN</code>
                <button class="btn btn-sm" id="copyAgentAuthBtn" type="button">复制</button>
              </div>
            </div>
          </div>
        </div>

        <div class="mode-switcher" id="agentModeSwitcher">
          <button type="button" class="mode-card active" data-agent-mode="mcp">
            <div class="mode-card-title">
              <span>方式一：MCP（Streamable HTTP）</span>
              <span class="badge badge-info">推荐</span>
            </div>
            <div class="mode-card-desc">
              原生 Model Context Protocol 远程服务，直接填入 Claude / Cursor / Windsurf / Dify / Coze / OpenAI Agents SDK，Agent 无需编写或执行脚本即可发现目标并推送 QQ 消息。
            </div>
          </button>
          <button type="button" class="mode-card" data-agent-mode="openapi">
            <div class="mode-card-title">
              <span>方式二：OpenAPI / Custom Connector</span>
              <span class="badge badge-muted">OpenAPI 3.1</span>
            </div>
            <div class="mode-card-desc">
              标准 OpenAPI 3.1 自定义连接器规范，直接导入 ChatGPT Actions、Dify、Coze、FastGPT、n8n 等平台，通过平台托管连接器安全调用，避免触发代码执行管控。
            </div>
          </button>
        </div>

        <!-- Mode: MCP -->
        <div id="agentPanelMcp">
          <div class="card">
            <div class="card-title">
              <span>MCP Server 地址（Streamable HTTP · JSON-RPC 2.0）</span>
              <button class="btn btn-sm btn-primary" id="testMcpBtn" type="button">一键测试 MCP 握手</button>
            </div>
            <div class="copy-box" style="margin-bottom:14px;">
              <code id="mcpEndpointUrl"></code>
              <button class="btn btn-sm" id="copyMcpUrlBtn" type="button">复制地址</button>
            </div>

            <div class="tabs" id="mcpClientTabs">
              <button class="tab-btn active" data-mcp-client="generic" type="button">通用 mcpServers JSON</button>
              <button class="tab-btn" data-mcp-client="gemini" type="button">Gemini / 标准 OAuth 2.1</button>
              <button class="tab-btn" data-mcp-client="cursor" type="button">Cursor / Windsurf</button>
              <button class="tab-btn" data-mcp-client="claudecode" type="button">Claude Code CLI</button>
              <button class="tab-btn" data-mcp-client="openai" type="button">OpenAI Agents SDK</button>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-bottom:8px;">
              <button id="copyMcpConfigBtn" class="btn btn-sm" type="button">复制配置</button>
            </div>
            <pre id="mcpConfigCodeBox" class="code-box"></pre>
          </div>

          <div class="card">
            <div class="card-title">内置 MCP Tools（4 个标准工具 + 1 个目标资源）</div>
            <div class="cap-grid">
              <div class="cap-item">
                <div class="cap-item-name">list_targets</div>
                <div class="cap-item-desc">按场景或备注关键字查询已收集的 QQ 单聊/群聊/频道目标</div>
              </div>
              <div class="cap-item">
                <div class="cap-item-name">send_qq_message</div>
                <div class="cap-item-desc">支持 targetId 或 targetRemark 备注名发送文本/Markdown/富媒体/卡片消息</div>
              </div>
              <div class="cap-item">
                <div class="cap-item-name">upload_qq_media</div>
                <div class="cap-item-desc">预上传图片/视频/语音/文件至 QQ 开放平台并获取 file_info</div>
              </div>
              <div class="cap-item">
                <div class="cap-item-name">get_recent_send_logs</div>
                <div class="cap-item-desc">查询当前来源 Token 最近的投递状态与审计记录（租户隔离）</div>
              </div>
            </div>
          </div>

          <div class="card hidden" id="mcpTestResultCard">
            <div class="card-title">MCP 实时连通测试结果</div>
            <pre id="mcpTestResultBox" class="code-box"></pre>
          </div>
        </div>

        <!-- Mode: OpenAPI / Custom Connector -->
        <div id="agentPanelOpenApi" class="hidden">
          <div class="card">
            <div class="card-title">
              <span>OpenAPI 3.1 Schema 地址（Custom Connector）</span>
              <div class="btn-row">
                <button class="btn btn-sm" id="downloadOpenApiBtn" type="button">下载 openapi.json</button>
                <button class="btn btn-sm btn-primary" id="testOpenApiBtn" type="button">一键测试连接器</button>
              </div>
            </div>
            <div class="copy-box" style="margin-bottom:14px;">
              <code id="openApiSchemaUrl"></code>
              <button class="btn btn-sm" id="copyOpenApiUrlBtn" type="button">复制地址</button>
            </div>

            <div class="cap-grid">
              <div class="cap-item">
                <div class="cap-item-name">GET /api/v1/targets</div>
                <div class="cap-item-desc">operationId: listTargets · 查找 QQ 接收目标及备注名</div>
              </div>
              <div class="cap-item">
                <div class="cap-item-name">POST /api/v1/messages/send</div>
                <div class="cap-item-desc">operationId: sendMessage · 支持 targetId / targetRemark 多类型发送</div>
              </div>
              <div class="cap-item">
                <div class="cap-item-name">POST /api/v1/media/upload</div>
                <div class="cap-item-desc">operationId: uploadMedia · 富媒体预上传返回 file_info</div>
              </div>
              <div class="cap-item">
                <div class="cap-item-name">GET /api/v1/logs</div>
                <div class="cap-item-desc">operationId: listRecentLogs · 查询本来源最近发送审计结果</div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-title">
              <span>自定义连接器导入参数</span>
              <button class="btn btn-sm" id="copyConnectorGuideBtn" type="button">复制配置摘要</button>
            </div>
            <pre id="openApiGuideBox" class="code-box"></pre>
          </div>

          <div class="card hidden" id="openApiTestResultCard">
            <div class="card-title">OpenAPI 连接器实时测试结果</div>
            <pre id="openApiTestResultBox" class="code-box"></pre>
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
    const SESSION_STORAGE_KEY = 'qqbot_notify_session';
    const SECTION_STORAGE_KEY = 'qqbot_notify_section';
    const THEME_STORAGE_KEY = 'qqbot_notify_theme';
    const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
    const SERVER_AUTHENTICATED = ${isAuthenticated ? 'true' : 'false'};

    function loadStoredToken() {
      try {
        const raw = localStorage.getItem(SESSION_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed.token === 'string' && parsed.token && Number(parsed.expiresAt) > Date.now()) {
            return parsed.token;
          }
          localStorage.removeItem(SESSION_STORAGE_KEY);
        }
        // Migrate legacy key if present
        const legacy = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (legacy) {
          localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ token: legacy, expiresAt: Date.now() + SESSION_TTL_MS }));
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          return legacy;
        }
      } catch {}
      return '';
    }

    function saveStoredToken(token, expiresAt) {
      try {
        const exp = Number(expiresAt) || (Date.now() + SESSION_TTL_MS);
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ token, expiresAt: exp }));
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {}
    }

    function clearStoredToken() {
      try {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {}
    }

    const VALID_SECTIONS = ['overview', 'logs', 'tester', 'tokens', 'targets', 'config', 'agent', 'docs'];
    const initialSection = (() => {
      try {
        const saved = localStorage.getItem(SECTION_STORAGE_KEY);
        if (saved && VALID_SECTIONS.includes(saved)) return saved;
      } catch {}
      return 'overview';
    })();

    const state = {
      adminToken: loadStoredToken(),
      authenticated: SERVER_AUTHENTICATED,
      theme: localStorage.getItem(THEME_STORAGE_KEY) || 'dark',
      section: initialSection,
      logsPage: 1,
      logsFullscreen: false,
      tokens: [],
      fullTokenCache: {},
      targets: [],
      docLang: 'curl',
      agentMode: 'mcp',
      mcpClient: 'generic',
    };

    const $ = (id) => document.getElementById(id);

    // Synchronously reveal the right shell before paint — prevents login flash on refresh
    if (state.authenticated || state.adminToken) {
      $('loginView').classList.add('hidden');
      $('appView').classList.remove('hidden');
    } else {
      $('appView').classList.add('hidden');
      $('loginView').classList.remove('hidden');
    }

    function applyTheme(theme) {
      state.theme = theme === 'light' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      localStorage.setItem(THEME_STORAGE_KEY, state.theme);
      const btn = $('themeToggleBtn');
      if (btn) {
        btn.textContent = state.theme === 'dark' ? '切换浅色主题' : '切换深色主题';
      }
    }
    applyTheme(state.theme);
    $('themeToggleBtn').addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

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
      const resp = await fetch(path, { credentials: 'same-origin', ...options, headers });
      const data = await resp.json().catch(() => ({}));
      if (resp.status === 401 && path.startsWith('/api/admin/')) {
        logout(false);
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

    async function logout(callServer = true) {
      state.adminToken = '';
      state.authenticated = false;
      clearStoredToken();
      $('appView').classList.add('hidden');
      $('loginView').classList.remove('hidden');
      if (callServer) {
        fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
      }
    }

    function switchSection(name) {
      const target = VALID_SECTIONS.includes(name) ? name : 'overview';
      state.section = target;
      try { localStorage.setItem(SECTION_STORAGE_KEY, target); } catch {}
      document.querySelectorAll('.nav-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.section === target);
      });
      document.querySelectorAll('.section').forEach((sec) => {
        sec.classList.toggle('hidden', sec.id !== 'sec-' + target);
      });
      if (target === 'overview') loadOverview();
      if (target === 'logs') loadLogs();
      if (target === 'tokens') loadTokens();
      if (target === 'targets') loadTargets();
      if (target === 'config') loadConfig();
      if (target === 'tester') loadTesterDeps();
      if (target === 'agent') loadAgentDeps();
      if (target === 'docs') loadDocsDeps();
    }

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.dataset.section));
    });
    $('logoutBtn').addEventListener('click', () => logout(true));

    // Login & Session Initialization
    async function checkAuthStatus() {
      if (state.authenticated || state.adminToken) {
        switchSection(state.section);
        return;
      }

      try {
        const res = await fetch('/api/auth/status', { credentials: 'same-origin' }).then((r) => r.json());
        if (res.authenticated) {
          state.authenticated = true;
          $('loginView').classList.add('hidden');
          $('appView').classList.remove('hidden');
          switchSection(state.section);
          return;
        }
        if (!res.configured) {
          const alert = $('loginStatusAlert');
          alert.textContent = '服务端尚未配置 ADMIN_TOKEN 环境变量。请在 Cloudflare Workers Settings → Variables and Secrets 中添加 Secret：ADMIN_TOKEN，或在本地 .dev.vars 中配置后重试。';
          alert.classList.remove('hidden');
        }
      } catch {}
    }

    $('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = $('adminPasswordInput').value.trim();
      if (!password) return;
      $('loginSubmitBtn').disabled = true;
      try {
        const resp = await fetch('/api/auth/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: password }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) throw new Error(data.error || '登录失败');
        state.adminToken = password;
        state.authenticated = true;
        saveStoredToken(password, data.expiresAt);
        $('adminPasswordInput').value = '';
        $('loginView').classList.add('hidden');
        $('appView').classList.remove('hidden');
        showToast('登录成功（7 天内免重复登录）', 'success');
        switchSection(state.section);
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

    // Config & WebSocket Intents checklist
    function getSelectedWsIntentsMask() {
      let mask = 0;
      document.querySelectorAll('.ws-intent-cb').forEach((cb) => {
        const card = cb.closest('.intent-card');
        if (cb.checked) {
          mask += Number(cb.value) || 0;
          if (card) card.classList.add('checked');
        } else if (card) {
          card.classList.remove('checked');
        }
      });
      $('wsIntentsMaskValue').textContent = String(mask);
      return mask;
    }

    function applyWsIntentsMask(maskValue) {
      const mask = Number(maskValue) || 33554432;
      document.querySelectorAll('.ws-intent-cb').forEach((cb) => {
        const bit = Number(cb.value) || 0;
        cb.checked = (mask & bit) === bit;
      });
      getSelectedWsIntentsMask();
    }

    $('wsIntentsGrid').addEventListener('change', getSelectedWsIntentsMask);

    async function loadConfig() {
      try {
        const { config } = await api('/api/admin/config');
        $('cfgAppId').value = config.qqAppId || '';
        $('cfgAppSecret').value = '';
        $('cfgSecretHint').textContent = config.hasQqAppSecret ? '(当前已配置: ' + config.qqAppSecretMasked + ')' : '(尚未配置)';
        $('cfgApiBase').value = config.qqApiBaseUrl || 'https://api.sgroup.qq.com';
        $('cfgTokenUrl').value = config.qqTokenUrl || 'https://bots.qq.com/app/getAppAccessToken';
        $('cfgRetentionDays').value = String(config.logRetentionDays ?? 30);
        applyWsIntentsMask(config.wsIntents ?? 33554432);
        $('cfgAutoReplyMsg').value = config.autoReplyMessage || '';
        $('cfgDryRun').checked = Boolean(config.dryRun);
        $('cfgAutoReply').checked = Boolean(config.autoReplyEnabled);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    $('saveConfigBtn').addEventListener('click', async () => {
      try {
        const selectedIntents = getSelectedWsIntentsMask();
        const payload = {
          qqAppId: $('cfgAppId').value.trim(),
          qqAppSecret: $('cfgAppSecret').value.trim(),
          qqApiBaseUrl: $('cfgApiBase').value.trim(),
          qqTokenUrl: $('cfgTokenUrl').value.trim(),
          logRetentionDays: Number($('cfgRetentionDays').value) || 30,
          wsIntents: selectedIntents || 33554432,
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

    // AI Agent Integration (MCP + OpenAPI Custom Connector)
    async function getSelectedAgentTokenValue() {
      const tokenId = $('agentTokenSelect').value;
      if (!tokenId) return 'qbn_YOUR_SOURCE_TOKEN';
      return getFullToken(tokenId).catch(() => 'qbn_YOUR_SOURCE_TOKEN');
    }

    function switchAgentMode(mode) {
      state.agentMode = mode === 'openapi' ? 'openapi' : 'mcp';
      $('agentModeSwitcher').querySelectorAll('.mode-card').forEach((card) => {
        card.classList.toggle('active', card.dataset.agentMode === state.agentMode);
      });
      $('agentPanelMcp').classList.toggle('hidden', state.agentMode !== 'mcp');
      $('agentPanelOpenApi').classList.toggle('hidden', state.agentMode !== 'openapi');
    }

    async function renderAgentConfigs() {
      const origin = window.location.origin;
      const mcpUrl = origin + '/mcp';
      const openApiUrl = origin + '/openapi.json';
      const tokenVal = await getSelectedAgentTokenValue();
      const NL = String.fromCharCode(10);
      const BS = String.fromCharCode(92);

      $('agentAuthHeaderText').textContent = 'Authorization: Bearer ' + tokenVal;
      $('mcpEndpointUrl').textContent = mcpUrl;
      $('openApiSchemaUrl').textContent = openApiUrl;

      let mcpCode = '';
      if (state.mcpClient === 'generic') {
        mcpCode = JSON.stringify(
          {
            mcpServers: {
              'qqbot-notify': {
                type: 'http',
                url: mcpUrl,
                headers: {
                  Authorization: 'Bearer ' + tokenVal,
                },
              },
            },
          },
          null,
          2
        );
      } else if (state.mcpClient === 'gemini') {
        mcpCode = [
          'MCP Server URL（直接填入 Gemini / Claude.ai 等支持 OAuth 2.1 的平台）:',
          '  ' + mcpUrl,
          '',
          '认证方式：标准 MCP OAuth 2.1（自动发现 + 动态客户端注册 + PKCE S256）',
          '  • Protected Resource Metadata:  ' + origin + '/.well-known/oauth-protected-resource',
          '  • Authorization Server Metadata: ' + origin + '/.well-known/oauth-authorization-server',
          '  • Dynamic Registration:          ' + origin + '/oauth/register',
          '  • Authorize Endpoint:            ' + origin + '/oauth/authorize',
          '  • Token Endpoint:                ' + origin + '/oauth/token',
          '',
          '连接步骤:',
          '  1. 在 Gemini 中添加 MCP 服务器时，仅需填写上方 MCP Server URL，选择 OAuth 连接。',
          '  2. 浏览器将自动跳转到本服务的授权确认页（若当前浏览器已登录控制台，可直接勾选来源 Token；否则粘贴上方来源 Token 点击「同意并授权」）。',
          '  3. 授权完成后，随时可在「来源 Token」中禁用对应 Token 立即撤销该 OAuth 连接权限。',
        ].join(NL);
      } else if (state.mcpClient === 'cursor') {
        mcpCode = JSON.stringify(
          {
            mcpServers: {
              'qqbot-notify': {
                url: mcpUrl,
                headers: {
                  Authorization: 'Bearer ' + tokenVal,
                },
              },
            },
          },
          null,
          2
        );
      } else if (state.mcpClient === 'claudecode') {
        mcpCode = [
          'claude mcp add --transport http qqbot-notify "' + mcpUrl + '" ' + BS,
          '  --header "Authorization: Bearer ' + tokenVal + '"',
        ].join(NL);
      } else {
        mcpCode = [
          'from agents.mcp import MCPServerStreamableHttp',
          '',
          'async with MCPServerStreamableHttp(',
          '    name="qqbot-notify",',
          '    params={',
          '        "url": "' + mcpUrl + '",',
          '        "headers": {"Authorization": "Bearer ' + tokenVal + '"},',
          '    },',
          ') as qqbot_mcp:',
          '    # 将 qqbot_mcp 加入 Agent(mcp_servers=[qqbot_mcp])',
          '    pass',
        ].join(NL);
      }
      $('mcpConfigCodeBox').textContent = mcpCode;

      $('openApiGuideBox').textContent = [
        '1. Schema 导入地址 (URL):',
        '   ' + openApiUrl,
        '',
        '2. 认证类型 (Authentication):',
        '   API Key / Bearer Token',
        '   Header Name:  Authorization',
        '   Header Value: Bearer ' + tokenVal,
        '   (或使用自定义 Header: X-Source-Token: ' + tokenVal + ')',
        '',
        '3. 推荐 Agent 系统提示词补充:',
        '   发送 QQ 通知前，如不确定接收目标 ID，请先调用 listTargets 查询可用目标；',
        '   发送消息时可调用 sendMessage，直接传入 targetRemark（备注名）或 scene + targetId。',
      ].join(NL);
    }

    async function loadAgentDeps() {
      try {
        const tokRes = await api('/api/admin/tokens');
        state.tokens = tokRes.items;
        const prev = $('agentTokenSelect').value;
        $('agentTokenSelect').innerHTML =
          '<option value="">qbn_YOUR_SOURCE_TOKEN</option>' +
          tokRes.items
            .map(
              (t) =>
                '<option value="' +
                escapeHtml(t.id) +
                '">' +
                escapeHtml(t.name) +
                ' (' +
                escapeHtml(t.tokenPreview) +
                ')' +
                (t.enabled ? '' : ' [已禁用]') +
                '</option>'
            )
            .join('');
        if (prev && tokRes.items.some((t) => t.id === prev)) {
          $('agentTokenSelect').value = prev;
        } else if (tokRes.items.length) {
          const firstEnabled = tokRes.items.find((t) => t.enabled) || tokRes.items[0];
          $('agentTokenSelect').value = firstEnabled.id;
        }
        await renderAgentConfigs();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    $('agentTokenSelect').addEventListener('change', renderAgentConfigs);
    $('agentModeSwitcher').addEventListener('click', (e) => {
      const card = e.target.closest('.mode-card');
      if (!card) return;
      switchAgentMode(card.dataset.agentMode);
    });
    $('mcpClientTabs').addEventListener('click', (e) => {
      const client = e.target.getAttribute('data-mcp-client');
      if (!client) return;
      state.mcpClient = client;
      $('mcpClientTabs').querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.mcpClient === client);
      });
      renderAgentConfigs();
    });

    $('copyAgentAuthBtn').addEventListener('click', () => copyText($('agentAuthHeaderText').textContent));
    $('copyMcpUrlBtn').addEventListener('click', () => copyText($('mcpEndpointUrl').textContent));
    $('copyMcpConfigBtn').addEventListener('click', () => copyText($('mcpConfigCodeBox').textContent));
    $('copyOpenApiUrlBtn').addEventListener('click', () => copyText($('openApiSchemaUrl').textContent));
    $('copyConnectorGuideBtn').addEventListener('click', () => copyText($('openApiGuideBox').textContent));

    $('downloadOpenApiBtn').addEventListener('click', async () => {
      try {
        const resp = await fetch('/openapi.json');
        const text = await resp.text();
        const blob = new Blob([text], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'qqbot-notify-openapi.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('已下载 openapi.json', 'success');
      } catch {
        showToast('下载失败', 'error');
      }
    });

    $('testMcpBtn').addEventListener('click', async () => {
      const tokenId = $('agentTokenSelect').value;
      if (!tokenId) return showToast('请先在上方选择一个来源 Token', 'error');
      try {
        const rawToken = await getFullToken(tokenId);
        const initResp = await fetch('/mcp', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + rawToken,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'initialize',
            params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'console-tester', version: '1.0' } },
          }),
        });
        const initData = await initResp.json().catch(() => ({}));

        const listResp = await fetch('/mcp', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + rawToken,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }),
        });
        const listData = await listResp.json().catch(() => ({}));

        const [oauthResMetaResp, oauthAuthMetaResp] = await Promise.all([
          fetch('/.well-known/oauth-protected-resource'),
          fetch('/.well-known/oauth-authorization-server'),
        ]);
        const oauthResMeta = await oauthResMetaResp.json().catch(() => ({}));
        const oauthAuthMeta = await oauthAuthMetaResp.json().catch(() => ({}));

        $('mcpTestResultCard').classList.remove('hidden');
        $('mcpTestResultBox').textContent = JSON.stringify(
          {
            httpStatus: listResp.status,
            initialize: initData.result || initData,
            toolsCount: listData.result?.tools?.length ?? 0,
            tools: (listData.result?.tools || []).map((t) => t.name),
            oauth21Discovery: {
              protectedResourceOk: oauthResMetaResp.ok,
              authorizationServerOk: oauthAuthMetaResp.ok,
              authorizationEndpoint: oauthAuthMeta.authorization_endpoint,
              tokenEndpoint: oauthAuthMeta.token_endpoint,
              registrationEndpoint: oauthAuthMeta.registration_endpoint,
            },
          },
          null,
          2
        );
        if (initResp.ok && listResp.ok && !initData.error && !listData.error && oauthResMetaResp.ok && oauthAuthMetaResp.ok) {
          showToast('MCP 握手、工具发现与 OAuth 2.1 元数据测试通过', 'success');
        } else {
          showToast('MCP 测试返回异常，请检查 Token 状态', 'error');
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    $('testOpenApiBtn').addEventListener('click', async () => {
      const tokenId = $('agentTokenSelect').value;
      if (!tokenId) return showToast('请先在上方选择一个来源 Token', 'error');
      try {
        const rawToken = await getFullToken(tokenId);
        const [schemaResp, targetsResp] = await Promise.all([
          fetch('/openapi.json'),
          fetch('/api/v1/targets', { headers: { Authorization: 'Bearer ' + rawToken } }),
        ]);
        const schemaData = await schemaResp.json().catch(() => ({}));
        const targetsData = await targetsResp.json().catch(() => ({}));

        $('openApiTestResultCard').classList.remove('hidden');
        $('openApiTestResultBox').textContent = JSON.stringify(
          {
            openapiVersion: schemaData.openapi,
            serverUrl: schemaData.servers?.[0]?.url,
            operations: Object.keys(schemaData.paths || {}),
            targetsCheckHttpStatus: targetsResp.status,
            targetsCheck: targetsData,
          },
          null,
          2
        );
        if (schemaResp.ok && targetsResp.ok && targetsData.ok) {
          showToast('OpenAPI Schema 与鉴权接口测试通过', 'success');
        } else {
          showToast(targetsData.error || '连接器测试返回异常', 'error');
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    checkAuthStatus();
  </script>
</body>
</html>`;
}
