export function renderConsoleHtml(options?: { isAuthenticated?: boolean }): string {
  const isAuthenticated = Boolean(options?.isAuthenticated);
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>QQBot Notify</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #070b14;
      --bg-mesh:
        radial-gradient(900px circle at 10% -6%, rgba(99, 102, 241, 0.22), transparent 56%),
        radial-gradient(760px circle at 92% 4%, rgba(14, 165, 233, 0.16), transparent 52%),
        radial-gradient(680px circle at 72% 96%, rgba(139, 92, 246, 0.13), transparent 58%);
      --grid-dot: rgba(148, 163, 184, 0.08);
      --sidebar-bg: rgba(10, 15, 28, 0.8);
      --sidebar-border: rgba(148, 163, 184, 0.14);
      --sidebar-text: #94a3b8;
      --sidebar-text-active: #f8fafc;
      --sidebar-hover: rgba(148, 163, 184, 0.1);
      --sidebar-active-bg: linear-gradient(135deg, rgba(99, 102, 241, 0.24) 0%, rgba(56, 189, 248, 0.14) 100%);
      --sidebar-active-border: rgba(129, 140, 248, 0.42);
      --surface: linear-gradient(180deg, rgba(21, 30, 50, 0.88) 0%, rgba(13, 19, 34, 0.94) 100%);
      --surface-solid: #11192b;
      --surface-hover: rgba(30, 42, 68, 0.85);
      --surface-muted: rgba(9, 14, 26, 0.72);
      --border: rgba(148, 163, 184, 0.15);
      --border-strong: rgba(148, 163, 184, 0.26);
      --specular: inset 0 1px 0 rgba(255, 255, 255, 0.07);
      --text: #f1f5f9;
      --text-secondary: #cbd5e1;
      --text-muted: #93a3bc;
      --primary: #6366f1;
      --primary-grad: linear-gradient(135deg, #6366f1 0%, #4f46e5 52%, #2563eb 100%);
      --primary-grad-hover: linear-gradient(135deg, #7376f8 0%, #5b52f0 52%, #3b82f6 100%);
      --primary-hover: #4f46e5;
      --primary-ink: #a5b4fc;
      --primary-soft: rgba(99, 102, 241, 0.16);
      --primary-ring: rgba(99, 102, 241, 0.3);
      --accent-sky: #38bdf8;
      --accent-sky-soft: rgba(56, 189, 248, 0.14);
      --accent-violet: #a78bfa;
      --accent-violet-soft: rgba(167, 139, 250, 0.15);
      --success: #34d399;
      --success-soft: rgba(16, 185, 129, 0.15);
      --danger: #fb7185;
      --danger-soft: rgba(244, 63, 94, 0.15);
      --warn: #fbbf24;
      --warn-soft: rgba(245, 158, 11, 0.15);
      --code-bg: #060a13;
      --code-text: #e2e8f0;
      --hero-bg: linear-gradient(135deg, rgba(67, 56, 202, 0.34) 0%, rgba(14, 116, 144, 0.24) 52%, rgba(15, 23, 42, 0.92) 100%);
      --hero-border: rgba(129, 140, 248, 0.34);
      --hero-title: #f8fafc;
      --hero-sub: #cbd5e1;
      --hero-chip-bg: rgba(15, 23, 42, 0.54);
      --hero-chip-border: rgba(148, 163, 184, 0.22);
      --radius: 14px;
      --radius-sm: 9px;
      --shadow: 0 10px 30px -12px rgba(2, 6, 23, 0.65), 0 1px 2px rgba(0, 0, 0, 0.4);
      --shadow-lg: 0 28px 70px -14px rgba(2, 6, 23, 0.72);
      --ease: cubic-bezier(0.16, 1, 0.3, 1);
      --sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    html[data-theme="light"] {
      --bg: #eef2f9;
      --bg-mesh:
        radial-gradient(960px circle at 8% -10%, rgba(99, 102, 241, 0.16), transparent 55%),
        radial-gradient(840px circle at 94% 0%, rgba(14, 165, 233, 0.15), transparent 52%),
        radial-gradient(760px circle at 60% 100%, rgba(139, 92, 246, 0.1), transparent 58%);
      --grid-dot: rgba(71, 85, 105, 0.09);
      --sidebar-bg: rgba(255, 255, 255, 0.78);
      --sidebar-border: rgba(148, 163, 184, 0.26);
      --sidebar-text: #475569;
      --sidebar-text-active: #0f172a;
      --sidebar-hover: rgba(99, 102, 241, 0.07);
      --sidebar-active-bg: linear-gradient(135deg, rgba(99, 102, 241, 0.14) 0%, rgba(56, 189, 248, 0.12) 100%);
      --sidebar-active-border: rgba(99, 102, 241, 0.32);
      --surface: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(248, 251, 255, 0.92) 100%);
      --surface-solid: #ffffff;
      --surface-hover: rgba(241, 245, 255, 0.92);
      --surface-muted: rgba(241, 245, 249, 0.85);
      --border: rgba(148, 163, 184, 0.24);
      --border-strong: rgba(148, 163, 184, 0.38);
      --specular: inset 0 1px 0 rgba(255, 255, 255, 0.9);
      --text: #0f172a;
      --text-secondary: #334155;
      --text-muted: #64748b;
      --primary: #4f46e5;
      --primary-grad: linear-gradient(135deg, #6366f1 0%, #4f46e5 52%, #2563eb 100%);
      --primary-grad-hover: linear-gradient(135deg, #4f46e5 0%, #4338ca 52%, #1d4ed8 100%);
      --primary-hover: #4338ca;
      --primary-ink: #4338ca;
      --primary-soft: rgba(79, 70, 229, 0.1);
      --primary-ring: rgba(79, 70, 229, 0.2);
      --accent-sky: #0284c7;
      --accent-sky-soft: rgba(14, 165, 233, 0.12);
      --accent-violet: #7c3aed;
      --accent-violet-soft: rgba(124, 58, 237, 0.11);
      --success: #059669;
      --success-soft: rgba(16, 185, 129, 0.12);
      --danger: #e11d48;
      --danger-soft: rgba(225, 29, 72, 0.1);
      --warn: #d97706;
      --warn-soft: rgba(217, 119, 6, 0.12);
      --code-bg: #0b1120;
      --code-text: #e2e8f0;
      --hero-bg: linear-gradient(135deg, #1e1b4b 0%, #312e81 48%, #0c4a6e 100%);
      --hero-border: rgba(99, 102, 241, 0.35);
      --hero-title: #ffffff;
      --hero-sub: #cbd5e1;
      --hero-chip-bg: rgba(255, 255, 255, 0.1);
      --hero-chip-border: rgba(255, 255, 255, 0.18);
      --shadow: 0 10px 28px -10px rgba(30, 41, 59, 0.1), 0 2px 6px -1px rgba(15, 23, 42, 0.04);
      --shadow-lg: 0 24px 60px -12px rgba(30, 41, 59, 0.18);
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--sans);
      background-color: var(--bg);
      background-image: var(--bg-mesh), radial-gradient(var(--grid-dot) 1px, transparent 1px);
      background-size: 100% 100%, 26px 26px;
      background-attachment: fixed;
      color: var(--text);
      line-height: 1.55;
      font-size: 14px;
      letter-spacing: 0.008em;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }
    button, input, select, textarea { font: inherit; color: inherit; }
    button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
      outline: 2px solid var(--primary);
      outline-offset: 2px;
    }

    /* Split Atmospheric Login Screen */
    .login-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 28px;
    }
    .login-shell {
      width: 100%;
      max-width: 880px;
      display: grid;
      grid-template-columns: 1.12fr 1fr;
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid var(--border-strong);
      background: var(--surface);
      box-shadow: var(--shadow-lg), var(--specular);
      backdrop-filter: blur(18px);
    }
    .login-showcase {
      position: relative;
      padding: 40px 36px;
      background: linear-gradient(145deg, #1e1b4b 0%, #312e81 46%, #0c4a6e 100%);
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .login-showcase::before {
      content: "";
      position: absolute;
      inset: 0;
      background-image:
        radial-gradient(420px circle at 90% 10%, rgba(56, 189, 248, 0.28), transparent 60%),
        radial-gradient(360px circle at 10% 95%, rgba(167, 139, 250, 0.25), transparent 60%),
        radial-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 22px 22px;
      pointer-events: none;
    }
    .login-showcase > * { position: relative; z-index: 1; }
    .login-hero-title {
      font-size: 26px;
      font-weight: 700;
      line-height: 1.3;
      margin: 22px 0 12px;
      letter-spacing: -0.025em;
      text-wrap: balance;
    }
    .login-hero-desc {
      margin: 0 0 24px;
      font-size: 13.5px;
      color: rgba(226, 232, 240, 0.86);
      line-height: 1.65;
    }
    .login-feature-list {
      display: flex;
      flex-direction: column;
      gap: 11px;
    }
    .login-feature {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 13px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.14);
      font-size: 13px;
      color: #f1f5f9;
      backdrop-filter: blur(8px);
    }
    .login-feature svg { width: 16px; height: 16px; color: #7dd3fc; flex-shrink: 0; }
    .login-form-pane {
      padding: 44px 38px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .login-form-title {
      font-size: 20px;
      font-weight: 700;
      margin: 0 0 6px;
      letter-spacing: -0.02em;
    }
    .login-form-sub {
      font-size: 13px;
      color: var(--text-muted);
      margin: 0 0 24px;
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-icon {
      width: 38px;
      height: 38px;
      border-radius: 11px;
      background: linear-gradient(135deg, #6366f1 0%, #3b82f6 58%, #06b6d4 100%);
      color: #fff;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 6px 18px -4px rgba(59, 130, 246, 0.55);
    }
    .brand-icon svg { width: 20px; height: 20px; }
    .brand-title { font-size: 18px; font-weight: 700; margin: 0; letter-spacing: -0.02em; }

    /* App Shell */
    .shell {
      display: grid;
      grid-template-columns: 248px minmax(0, 1fr);
      min-height: 100vh;
    }
    .sidebar {
      background: var(--sidebar-bg);
      border-right: 1px solid var(--sidebar-border);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      color: var(--sidebar-text);
      display: flex;
      flex-direction: column;
      padding: 18px 14px 16px;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
    }
    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 8px 16px;
      margin-bottom: 8px;
      border-bottom: 1px solid var(--sidebar-border);
    }
    .sidebar-brand-name {
      font-weight: 700;
      font-size: 15.5px;
      color: var(--sidebar-text-active);
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    .nav-list {
      display: flex;
      flex-direction: column;
      gap: 3px;
      flex: 1;
    }
    .nav-group-label {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--text-muted);
      padding: 13px 10px 5px;
      letter-spacing: 0.015em;
    }
    .nav-group-label:first-child { padding-top: 4px; }
    .nav-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 9px 11px;
      border: 1px solid transparent;
      background: transparent;
      border-radius: 9px;
      text-align: left;
      cursor: pointer;
      color: var(--sidebar-text);
      font-size: 13.5px;
      font-weight: 500;
      white-space: nowrap;
      transition: background 0.16s var(--ease), color 0.16s var(--ease), border-color 0.16s var(--ease), transform 0.14s var(--ease);
    }
    .nav-btn svg { width: 16px; height: 16px; flex-shrink: 0; opacity: 0.78; transition: opacity 0.16s var(--ease), color 0.16s var(--ease); }
    .nav-btn:hover { background: var(--sidebar-hover); color: var(--sidebar-text-active); }
    .nav-btn:hover svg { opacity: 1; }
    .nav-btn.active {
      background: var(--sidebar-active-bg);
      border-color: var(--sidebar-active-border);
      color: var(--sidebar-text-active);
      font-weight: 600;
      box-shadow: 0 4px 14px -6px rgba(99, 102, 241, 0.45);
    }
    .nav-btn.active svg { color: var(--primary-ink); opacity: 1; }

    .sidebar-footer {
      border-top: 1px solid var(--sidebar-border);
      padding-top: 12px;
      margin-top: 12px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .sidebar-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 10px;
      border-radius: 9px;
      border: 1px solid var(--border-strong);
      background: var(--surface-muted);
      color: var(--text-secondary);
      cursor: pointer;
      font-size: 12.5px;
      font-weight: 500;
      white-space: nowrap;
      transition: background 0.16s var(--ease), color 0.16s var(--ease), border-color 0.16s var(--ease);
    }
    .sidebar-btn:hover { background: var(--surface-hover); color: var(--text); border-color: var(--primary); }

    .main-shell {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 100vh;
    }
    .workspace-header {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 13px 32px;
      border-bottom: 1px solid var(--border);
      background: color-mix(in srgb, var(--bg) 74%, transparent);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
    }
    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--text-muted);
      white-space: nowrap;
    }
    .breadcrumb-current { color: var(--text); font-weight: 600; }

    .main {
      padding: 24px 32px 36px;
      min-width: 0;
      width: 100%;
      max-width: 1680px;
      margin: 0 auto;
      flex: 1;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 18px;
      flex-wrap: wrap;
    }
    .page-title {
      font-size: 22px;
      font-weight: 700;
      margin: 0;
      letter-spacing: -0.025em;
      text-wrap: balance;
    }

    /* Overview Hero Command Banner */
    .hero-banner {
      position: relative;
      border-radius: 16px;
      padding: 24px 28px;
      margin-bottom: 18px;
      background: var(--hero-bg);
      border: 1px solid var(--hero-border);
      box-shadow: var(--shadow-lg), inset 0 1px 0 rgba(255, 255, 255, 0.14);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      flex-wrap: wrap;
      overflow: hidden;
    }
    .hero-banner::after {
      content: "";
      position: absolute;
      right: -60px;
      top: -80px;
      width: 340px;
      height: 340px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(56, 189, 248, 0.24) 0%, transparent 68%);
      pointer-events: none;
    }
    .hero-left {
      position: relative;
      z-index: 1;
      min-width: 0;
      flex: 1 1 420px;
    }
    .hero-title {
      margin: 0 0 6px;
      font-size: 21px;
      font-weight: 700;
      color: var(--hero-title);
      letter-spacing: -0.025em;
    }
    .hero-sub {
      margin: 0 0 14px;
      font-size: 13.5px;
      color: var(--hero-sub);
    }
    .hero-status-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px 18px;
      font-size: 12.5px;
      color: rgba(241, 245, 249, 0.92);
    }
    .hero-status-item {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 5px 10px;
      border-radius: 7px;
      background: var(--hero-chip-bg);
      border: 1px solid var(--hero-chip-border);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .hero-actions {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .hero-btn-ghost {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.24);
      color: #ffffff;
    }
    .hero-btn-ghost:hover {
      background: rgba(255, 255, 255, 0.2);
      border-color: rgba(255, 255, 255, 0.42);
      color: #ffffff;
    }

    /* Cards & Grids */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px 22px;
      box-shadow: var(--shadow), var(--specular);
      margin-bottom: 18px;
      backdrop-filter: blur(12px);
    }
    .card-title {
      font-size: 15px;
      font-weight: 600;
      margin: 0 0 15px;
      letter-spacing: -0.01em;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    /* 4-column symmetric KPI strip */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 18px;
    }
    .stat-card {
      position: relative;
      overflow: hidden;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 18px 20px;
      box-shadow: var(--shadow), var(--specular);
      transition: border-color 0.18s var(--ease), transform 0.18s var(--ease), box-shadow 0.18s var(--ease);
    }
    .stat-card::before {
      content: "";
      position: absolute;
      inset: 0 0 auto 0;
      height: 2px;
      background: var(--stat-accent, var(--primary-grad));
      opacity: 0.85;
    }
    .stat-card:hover {
      border-color: var(--border-strong);
      transform: translateY(-2px);
    }
    .stat-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .stat-icon {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      background: var(--stat-icon-bg, var(--primary-soft));
      color: var(--stat-icon-color, var(--primary-ink));
    }
    .stat-icon svg { width: 17px; height: 17px; }
    .stat-label { font-size: 13px; color: var(--text-muted); font-weight: 500; }
    .stat-value {
      font-size: 28px;
      font-weight: 700;
      margin-top: 12px;
      letter-spacing: -0.03em;
      font-variant-numeric: tabular-nums;
      line-height: 1.15;
    }
    .stat-hint {
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 8px;
      font-variant-numeric: tabular-nums;
    }

    /* Multi-column balanced workspaces */
    .overview-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
      gap: 18px;
      align-items: stretch;
    }
    .overview-right-stack {
      display: flex;
      flex-direction: column;
      gap: 18px;
      min-width: 0;
    }
    .overview-left-card {
      display: flex;
      flex-direction: column;
      margin-bottom: 0;
      min-height: 100%;
    }
    .overview-left-card .table-wrap { flex: 1; }
    .ratio-bar-wrap {
      margin-bottom: 14px;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface-muted);
    }
    .ratio-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 12px;
      color: var(--text-muted);
      margin-bottom: 8px;
      font-variant-numeric: tabular-nums;
    }
    .ratio-track {
      height: 7px;
      border-radius: 99px;
      background: rgba(148, 163, 184, 0.18);
      overflow: hidden;
      display: flex;
    }
    .ratio-fill-ok {
      background: linear-gradient(90deg, #10b981, #34d399);
      height: 100%;
      transition: width 0.35s var(--ease);
    }
    .ratio-fill-err {
      background: linear-gradient(90deg, #f43f5e, #fb7185);
      height: 100%;
      transition: width 0.35s var(--ease);
    }

    /* Scene Distribution & Token Bars */
    .dist-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 14px;
    }
    .dist-item {
      padding: 11px 12px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface-muted);
    }
    .dist-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12.5px;
      margin-bottom: 7px;
    }
    .dist-name { color: var(--text-secondary); font-weight: 500; }
    .dist-val { font-family: var(--mono); font-weight: 600; color: var(--text); }
    .dist-bar {
      height: 5px;
      border-radius: 99px;
      background: rgba(148, 163, 184, 0.18);
      overflow: hidden;
    }
    .dist-bar > span {
      display: block;
      height: 100%;
      border-radius: 99px;
      background: var(--primary-grad);
    }
    .mini-token-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }
    .mini-token-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 12.5px;
    }
    .mini-token-name { font-weight: 600; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mini-token-count { font-family: var(--mono); font-size: 12px; color: var(--text-muted); white-space: nowrap; }

    /* Dedicated 2-column page splits */
    .split-tester {
      display: grid;
      grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
      gap: 18px;
      align-items: stretch;
    }
    .split-tester > .card {
      margin-bottom: 0;
      display: flex;
      flex-direction: column;
    }
    .split-tester .response-box {
      flex: 1;
      min-height: 360px;
    }
    .split-tokens {
      display: grid;
      grid-template-columns: minmax(300px, 360px) minmax(0, 1fr);
      gap: 18px;
      align-items: stretch;
    }
    .split-tokens > .card {
      margin-bottom: 0;
      display: flex;
      flex-direction: column;
    }
    .split-config {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
      gap: 18px;
      align-items: stretch;
    }
    .split-config > .card {
      margin-bottom: 0;
      display: flex;
      flex-direction: column;
    }
    .config-form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px 14px;
    }
    .config-form-grid .field { margin-bottom: 0; }
    .config-label {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      white-space: nowrap;
      overflow: hidden;
    }
    .label-hint {
      font-size: 11.5px;
      font-weight: 400;
      color: var(--text-muted);
      font-family: var(--mono);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .config-switches {
      margin-top: auto;
      padding-top: 18px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      gap: 14px 24px;
      align-items: center;
    }
    .split-docs {
      display: grid;
      grid-template-columns: minmax(300px, 370px) minmax(0, 1fr);
      gap: 18px;
      align-items: stretch;
    }
    .split-docs > .card {
      margin-bottom: 0;
      display: flex;
      flex-direction: column;
    }
    .split-docs .code-box {
      flex: 1;
      min-height: 340px;
    }
    .split-agent {
      display: grid;
      grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
      gap: 18px;
      align-items: stretch;
    }
    .split-agent > .card {
      margin-bottom: 0;
      display: flex;
      flex-direction: column;
    }
    .split-agent .code-box {
      flex: 1;
      min-height: 220px;
    }
    .split-agent .cap-grid {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .split-agent .cap-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .agent-top-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      align-items: end;
    }
    .agent-top-grid .select {
      min-height: 44px;
    }
    .agent-top-grid .copy-box {
      min-height: 44px;
      padding: 6px 10px 6px 12px;
    }

    .shortcut-list {
      display: flex;
      flex-direction: column;
      border-top: 1px solid var(--border);
    }
    .shortcut-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      width: 100%;
      padding: 12px 6px;
      border: 0;
      border-bottom: 1px solid var(--border);
      background: transparent;
      text-align: left;
      cursor: pointer;
      color: var(--text);
      transition: background 0.15s var(--ease), padding-left 0.15s var(--ease);
    }
    .shortcut-item:hover {
      background: var(--surface-hover);
      padding-left: 10px;
    }
    .shortcut-title { font-size: 13.5px; font-weight: 600; color: var(--text); }
    .shortcut-desc { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
    .shortcut-arrow { color: var(--primary-ink); font-size: 14px; flex-shrink: 0; }
    .endpoint-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 14px;
    }
    .endpoint-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 11px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: var(--surface-muted);
    }
    .endpoint-meta { min-width: 0; flex: 1; }
    .endpoint-label { font-size: 11.5px; color: var(--text-muted); }
    .endpoint-path {
      font-family: var(--mono);
      font-size: 12px;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* Form Controls */
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 14px;
    }
    .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .field label { font-size: 13px; font-weight: 500; color: var(--text-secondary); }
    .input, .select, .textarea {
      width: 100%;
      padding: 9px 12px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--surface-muted);
      color: var(--text);
      outline: none;
      transition: border-color 0.16s var(--ease), box-shadow 0.16s var(--ease), background 0.16s var(--ease);
    }
    .input:focus, .select:focus, .textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--primary-ring);
      background: var(--surface-solid);
    }
    .select option { background: var(--surface-solid); color: var(--text); }
    .textarea { font-family: var(--mono); font-size: 12.5px; min-height: 150px; resize: vertical; }
    .checkbox-row { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13.5px; }
    .checkbox-row input[type="checkbox"] { accent-color: var(--primary); width: 16px; height: 16px; cursor: pointer; }

    /* WebSocket Intents Checklist Grid */
    .intents-section {
      margin: 0 0 18px;
    }
    .intents-header {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 12px;
    }
    .intents-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
    }
    .intent-card {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 13px 15px;
      border-radius: 10px;
      border: 1px solid var(--border-strong);
      background: var(--surface-muted);
      cursor: pointer;
      transition: border-color 0.16s var(--ease), background 0.16s var(--ease), box-shadow 0.16s var(--ease);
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
      font-size: 13.5px;
      font-weight: 600;
      color: var(--text);
      line-height: 1.35;
    }
    .intent-desc {
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 3px;
      line-height: 1.4;
    }
    .intents-footnote {
      margin-top: 10px;
      font-size: 12px;
      color: var(--text-muted);
      font-variant-numeric: tabular-nums;
      line-height: 1.5;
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
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-strong);
      background: var(--surface-muted);
      color: var(--text);
      cursor: pointer;
      font-weight: 500;
      font-size: 13px;
      white-space: nowrap;
      flex-shrink: 0;
      transition: background 0.16s var(--ease), border-color 0.16s var(--ease), transform 0.12s var(--ease), box-shadow 0.16s var(--ease);
    }
    .btn:hover { background: var(--surface-hover); border-color: var(--primary); }
    .btn:active { transform: scale(0.985); }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .btn-primary {
      background: var(--primary-grad);
      border-color: rgba(129, 140, 248, 0.45);
      color: #fff;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 6px 18px -6px rgba(79, 70, 229, 0.55);
    }
    .btn-primary:hover {
      background: var(--primary-grad-hover);
      border-color: rgba(165, 180, 252, 0.6);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 8px 22px -6px rgba(79, 70, 229, 0.7);
    }
    .btn-danger { color: var(--danger); border-color: rgba(244, 63, 94, 0.3); background: var(--danger-soft); }
    .btn-danger:hover { background: rgba(244, 63, 94, 0.22); border-color: var(--danger); }
    .btn-sm { padding: 5px 11px; font-size: 12px; }
    .btn-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }

    /* Semantic Status Labels */
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 7px;
      border-radius: 5px;
      font-size: 11.5px;
      font-weight: 600;
      white-space: nowrap;
      letter-spacing: 0.01em;
    }
    .badge-success, .badge-ok { background: var(--success-soft); color: var(--success); }
    .badge-danger, .badge-err { background: var(--danger-soft); color: var(--danger); }
    .badge-warn { background: var(--warn-soft); color: var(--warn); }
    .badge-info { background: var(--primary-soft); color: var(--primary-ink); }
    .badge-muted { background: var(--surface-muted); color: var(--text-muted); border: 1px solid var(--border); }

    /* Tables */
    .table-wrap { overflow-x: auto; border-radius: var(--radius-sm); }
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
    tr:last-child td { border-bottom: 0; }
    tbody tr { transition: background 0.12s var(--ease); }
    tbody tr:hover td { background: var(--surface-hover); }
    .mono { font-family: var(--mono); font-size: 12px; font-variant-numeric: tabular-nums; }
    .truncate { max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* Code blocks */
    pre.code-box {
      margin: 0;
      padding: 15px 16px;
      background: var(--code-bg);
      color: var(--code-text);
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: var(--radius-sm);
      overflow-x: auto;
      font-family: var(--mono);
      font-size: 12.5px;
      line-height: 1.62;
    }
    .copy-box {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--surface-muted);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      padding: 9px 12px;
    }
    .copy-box code { flex: 1; font-family: var(--mono); font-size: 12.5px; word-break: break-all; }

    /* Filter Bar & Batch Management Bar */
    .filter-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 10px;
      margin-bottom: 12px;
    }
    .batch-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 9px 13px;
      margin-bottom: 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--surface-muted);
    }
    .batch-bar.has-selection {
      border-color: rgba(99, 102, 241, 0.35);
      background: var(--primary-soft);
    }
    .batch-info {
      font-size: 12.5px;
      color: var(--text-secondary);
      font-weight: 500;
    }
    .batch-bar.has-selection .batch-info {
      color: var(--primary-ink);
      font-weight: 600;
    }
    .col-check {
      width: 38px;
      text-align: center;
      padding-left: 10px;
      padding-right: 6px;
    }
    .row-check {
      width: 15px;
      height: 15px;
      accent-color: var(--primary);
      cursor: pointer;
      vertical-align: middle;
    }
    tbody tr.row-selected td {
      background: var(--primary-soft);
    }

    /* Fullscreen audit logs */
    .logs-fullscreen {
      position: fixed;
      inset: 0;
      z-index: 900;
      background-color: var(--bg);
      background-image: var(--bg-mesh);
      padding: 20px 28px;
      overflow-y: auto;
    }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(2, 6, 23, 0.72);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 1000;
    }
    .modal-card {
      background: var(--surface-solid);
      border: 1px solid var(--border-strong);
      border-radius: 16px;
      max-width: 800px;
      width: 100%;
      max-height: 88vh;
      overflow-y: auto;
      padding: 24px 26px;
      box-shadow: var(--shadow-lg), var(--specular);
    }

    /* Toast */
    .toast {
      position: fixed;
      right: 22px;
      bottom: 22px;
      z-index: 1200;
      background: #0f172a;
      color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.28);
      padding: 11px 16px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 500;
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.4);
      max-width: 380px;
    }
    .toast.error { background: #881337; border-color: #e11d48; }
    .toast.success { background: #064e3b; border-color: #10b981; }

    .alert {
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      font-size: 13px;
      margin-bottom: 14px;
      border: 1px solid transparent;
    }
    .alert-warn { background: var(--warn-soft); border-color: rgba(245, 158, 11, 0.32); color: var(--warn); }
    .alert-info { background: var(--primary-soft); border-color: rgba(99, 102, 241, 0.32); color: var(--text); }
    .alert-danger { background: var(--danger-soft); border-color: rgba(244, 63, 94, 0.32); color: var(--danger); }

    .tabs {
      display: flex;
      gap: 4px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 14px;
      overflow-x: auto;
    }
    .tab-btn {
      padding: 9px 14px;
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      cursor: pointer;
      color: var(--text-muted);
      font-size: 13px;
      font-weight: 500;
      white-space: nowrap;
      flex-shrink: 0;
      transition: color 0.15s var(--ease), border-color 0.15s var(--ease);
    }
    .tab-btn:hover { color: var(--text); }
    .tab-btn.active { color: var(--primary-ink); border-bottom-color: var(--primary); font-weight: 600; }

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
      border-radius: var(--radius);
      border: 1px solid var(--border-strong);
      background: var(--surface);
      box-shadow: var(--shadow), var(--specular);
      cursor: pointer;
      transition: border-color 0.16s var(--ease), background 0.16s var(--ease), transform 0.16s var(--ease), box-shadow 0.16s var(--ease);
    }
    .mode-card:hover {
      border-color: var(--primary);
      transform: translateY(-1px);
    }
    .mode-card.active {
      border-color: var(--primary);
      background: linear-gradient(135deg, var(--primary-soft) 0%, var(--accent-sky-soft) 100%);
      box-shadow: inset 0 0 0 1px rgba(99, 102, 241, 0.28), 0 10px 26px -10px rgba(99, 102, 241, 0.35);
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
      grid-template-columns: 1fr;
      gap: 10px;
    }
    .cap-item {
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--surface-muted);
    }
    .cap-item-name { font-family: var(--mono); font-size: 13px; font-weight: 600; color: var(--primary-ink); }
    .cap-item-desc { font-size: 12px; color: var(--text-muted); margin-top: 4px; line-height: 1.45; }

    .api-ref-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
    }
    .api-ref-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 12px;
      padding: 8px 10px;
      border-radius: 8px;
      background: var(--surface-muted);
      border: 1px solid var(--border);
    }
    .api-ref-path { font-family: var(--mono); color: var(--text); }

    .hidden { display: none !important; }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
    }

    @media (max-width: 1180px) {
      .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .overview-grid, .split-tester, .split-tokens, .split-config, .split-docs, .split-agent {
        grid-template-columns: 1fr;
      }
      .split-tester .response-box, .split-docs .code-box { min-height: 220px; }
    }

    @media (max-width: 860px) {
      .login-shell { grid-template-columns: 1fr; max-width: 460px; }
      .login-showcase { padding: 28px 24px; }
      .login-form-pane { padding: 28px 24px; }
      .shell { grid-template-columns: 1fr; }
      .sidebar { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--sidebar-border); }
      .nav-list { flex-direction: row; flex-wrap: wrap; gap: 6px; }
      .nav-group-label { display: none; }
      .nav-btn { width: auto; }
      .workspace-header { padding: 12px 16px; }
      .main { padding: 18px 16px 32px; }
      .mode-switcher, .stats-grid, .config-form-grid, .agent-top-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <!-- Login View -->
  <div id="loginView" class="login-wrap hidden">
    <div class="login-shell">
      <div class="login-showcase">
        <div>
          <div class="brand-row">
            <div class="brand-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </div>
            <h1 class="brand-title" style="color:#fff;">QQBot Notify</h1>
          </div>
          <div class="login-hero-title">统一 QQ 消息推送与 AI Agent 网关</div>
          <p class="login-hero-desc">集中管理多来源推送令牌、目标 OpenID、MCP OAuth 2.1 连接授权与全链路发送审计。</p>
        </div>
        <div class="login-feature-list">
          <div class="login-feature">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            <span>单聊 / 群聊 / 频道多类型消息统一投递与 DRY_RUN 演练</span>
          </div>
          <div class="login-feature">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            <span>原生 MCP OAuth 2.1 与 OpenAPI 3.1 自定义连接器双模式</span>
          </div>
          <div class="login-feature">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            <span>来源租户隔离审计日志与 OAuth 活跃连接实时吊销</span>
          </div>
        </div>
      </div>
      <div class="login-form-pane">
        <h2 class="login-form-title">登录管理控制台</h2>
        <p class="login-form-sub">验证通过后将自动保持 7 天登录态</p>
        <div id="loginStatusAlert" class="alert alert-warn hidden"></div>
        <form id="loginForm">
          <div class="field">
            <label for="adminPasswordInput">管理员密码</label>
            <input id="adminPasswordInput" class="input" type="password" required autocomplete="current-password" />
          </div>
          <button id="loginSubmitBtn" type="submit" class="btn btn-primary" style="width:100%;padding:11px 16px;">登录控制台</button>
        </form>
      </div>
    </div>
  </div>

  <!-- Main Console View -->
  <div id="appView" class="shell ${isAuthenticated ? '' : 'hidden'}">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon" style="width:32px;height:32px;border-radius:9px;" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:17px;height:17px;"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
        </div>
        <div class="sidebar-brand-name">QQBot Notify</div>
      </div>
      <nav class="nav-list" id="navList">
        <div class="nav-group-label">监控与推送</div>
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

        <div class="nav-group-label">接入与安全</div>
        <button class="nav-btn" data-section="agent">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a4 4 0 0 1 4 4v2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2V6a4 4 0 0 1 4-4z"/><circle cx="9" cy="14" r="1.2"/><circle cx="15" cy="14" r="1.2"/></svg>
          <span>AI Agent 接入</span>
        </button>
        <button class="nav-btn" data-section="oauth">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
          <span>OAuth 记录</span>
        </button>
        <button class="nav-btn" data-section="tokens">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
          <span>来源 Token</span>
        </button>
        <button class="nav-btn" data-section="targets">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <span>目标 OpenID</span>
        </button>

        <div class="nav-group-label">系统管理</div>
        <button class="nav-btn" data-section="config">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          <span>系统配置</span>
        </button>
        <button class="nav-btn" data-section="docs">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
          <span>接口对接文档</span>
        </button>
      </nav>
      <div class="sidebar-footer">
        <button id="themeToggleBtn" class="sidebar-btn" type="button">浅色主题</button>
        <button id="logoutBtn" class="sidebar-btn" type="button">退出登录</button>
      </div>
    </aside>

    <div class="main-shell">
      <header class="workspace-header">
        <div class="breadcrumb">
          <span>QQBot Notify</span>
          <span aria-hidden="true">/</span>
          <span id="breadcrumbCurrent" class="breadcrumb-current">系统总览</span>
        </div>
      </header>

      <main class="main">
        <!-- Overview Section -->
        <section id="sec-overview" class="section">
          <div class="hero-banner">
            <div class="hero-left">
              <h2 class="hero-title">消息网关运行总览</h2>
              <p class="hero-sub">实时掌握 QQ 投递通道、来源令牌、OAuth 2.1 会话与近期推送动态。</p>
              <div class="hero-status-row" id="overviewHeroStatus">
                <span class="hero-status-item">正在读取网关状态...</span>
              </div>
            </div>
            <div class="hero-actions">
              <button class="btn hero-btn-ghost" id="refreshOverviewBtn" type="button">刷新数据</button>
              <button class="btn hero-btn-ghost" data-jump-section="agent" type="button">接入 AI Agent</button>
              <button class="btn btn-primary" data-jump-section="tester" type="button">发送测试消息</button>
            </div>
          </div>

          <div class="stats-grid" id="overviewStats"></div>

          <div class="overview-grid">
            <div class="card overview-left-card">
              <div class="card-title">
                <span>最近推送记录</span>
                <button class="btn btn-sm" id="overviewGoLogsBtn" type="button">查看全部审计</button>
              </div>
              <div class="ratio-bar-wrap" id="overviewRatioBox">
                <div class="ratio-meta">
                  <span id="overviewRatioLabel">近期投递成功率</span>
                  <span id="overviewRatioCounts" class="mono">-</span>
                </div>
                <div class="ratio-track">
                  <div id="overviewRatioOk" class="ratio-fill-ok" style="width:0%"></div>
                  <div id="overviewRatioErr" class="ratio-fill-err" style="width:0%"></div>
                </div>
              </div>
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>时间</th>
                      <th>来源</th>
                      <th>场景 / 内容摘要</th>
                      <th>状态 / 耗时</th>
                    </tr>
                  </thead>
                  <tbody id="overviewRecentLogsBody"></tbody>
                </table>
              </div>
            </div>

            <div class="overview-right-stack">
              <div class="card" style="margin-bottom:0;">
                <div class="card-title">
                  <span>目标场景分布与活跃来源</span>
                  <button class="btn btn-sm" data-jump-section="targets" type="button">管理目标</button>
                </div>
                <div class="dist-grid" id="overviewSceneDist"></div>
                <div class="mini-token-list" id="overviewTopTokens"></div>
              </div>

              <div class="card" style="margin-bottom:0;">
                <div class="card-title">
                  <span>常用入口与网关地址</span>
                </div>
                <div class="shortcut-list">
                  <button class="shortcut-item" data-jump-section="agent" type="button">
                    <div>
                      <div class="shortcut-title">AI Agent 接入（MCP / OpenAPI）</div>
                      <div class="shortcut-desc">Gemini OAuth 2.1、Cursor 与自定义连接器配置</div>
                    </div>
                    <span class="shortcut-arrow" aria-hidden="true">→</span>
                  </button>
                  <button class="shortcut-item" data-jump-section="oauth" type="button">
                    <div>
                      <div class="shortcut-title">OAuth 授权与申请记录</div>
                      <div class="shortcut-desc" id="overviewOAuthShortcutDesc">查看活跃连接、授权审计并按需吊销</div>
                    </div>
                    <span class="shortcut-arrow" aria-hidden="true">→</span>
                  </button>
                  <button class="shortcut-item" data-jump-section="tokens" type="button">
                    <div>
                      <div class="shortcut-title">管理来源授权 Token</div>
                      <div class="shortcut-desc">分配独立令牌、查看调用频次与随时启停</div>
                    </div>
                    <span class="shortcut-arrow" aria-hidden="true">→</span>
                  </button>
                </div>
                <div class="endpoint-list" id="overviewEndpointsList"></div>
              </div>
            </div>
          </div>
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

            <div class="batch-bar" id="logsBatchBar">
              <span id="logsSelectedInfo" class="batch-info">勾选记录可批量清理，或按当前筛选条件一键清空</span>
              <div class="btn-row">
                <button class="btn btn-sm" id="logsClearSelectionBtn" type="button" disabled>取消勾选</button>
                <button class="btn btn-sm btn-danger" id="logsBatchDeleteBtn" type="button" disabled>批量删除已选 (0)</button>
                <button class="btn btn-sm btn-danger" id="logsClearAllBtn" type="button">清空全部日志</button>
              </div>
            </div>

            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th class="col-check"><input type="checkbox" id="logsSelectAll" class="row-check" aria-label="全选当前页" /></th>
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

        <div class="split-tester">
          <div class="card">
            <div class="card-title">请求参数与消息体</div>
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

            <div class="field" style="flex:1;">
              <label>请求消息体 JSON</label>
              <textarea id="testPayloadJson" class="textarea" style="min-height:175px;"></textarea>
            </div>

            <div class="btn-row">
              <button id="sendTestBtn" class="btn btn-primary">立即发送测试</button>
            </div>
          </div>

          <div class="card">
            <div class="card-title">实时返回结果</div>
            <pre id="testResponseBox" class="code-box response-box">点击左侧「立即发送测试」后，此处将展示完整网关响应与 QQ 返回结果</pre>
          </div>
        </div>
      </section>

      <!-- Source Tokens Section -->
      <section id="sec-tokens" class="section hidden">
        <div class="topbar">
          <h2 class="page-title">来源授权 Token</h2>
          <button class="btn" id="refreshTokensBtn">刷新列表</button>
        </div>

        <div class="split-tokens">
          <div class="card">
            <div class="card-title">分配新 Token</div>
            <div class="field">
              <label>来源系统名称</label>
              <input id="newTokenName" class="input" />
            </div>
            <div class="field">
              <label>备注说明</label>
              <input id="newTokenRemark" class="input" />
            </div>
            <button id="createTokenBtn" class="btn btn-primary" style="width:100%;">生成并分配 Token</button>
            <div id="newlyCreatedTokenBox" class="alert alert-info hidden" style="margin-top:14px;"></div>
          </div>

          <div class="card">
            <div class="card-title">
              <span>已分配 Token 列表</span>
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
          <div class="btn-row">
            <button id="testConfigBtn" class="btn">测试 QQ 凭证连通性</button>
            <button id="saveConfigBtn" class="btn btn-primary">保存配置</button>
          </div>
        </div>

        <div class="split-config">
          <div class="card">
            <div class="card-title">QQ 机器人凭证与基础策略</div>
            <div class="config-form-grid">
              <div class="field">
                <label class="config-label"><span>QQ AppID</span></label>
                <input id="cfgAppId" class="input mono" />
              </div>
              <div class="field">
                <label class="config-label"><span>QQ AppSecret</span><span id="cfgSecretHint" class="label-hint"></span></label>
                <input id="cfgAppSecret" class="input mono" type="password" placeholder="留空表示保持当前密钥不变" />
              </div>
              <div class="field">
                <label class="config-label"><span>QQ OpenAPI 基础域名</span></label>
                <input id="cfgApiBase" class="input mono" />
              </div>
              <div class="field">
                <label class="config-label"><span>AccessToken 获取地址</span></label>
                <input id="cfgTokenUrl" class="input mono" />
              </div>
              <div class="field">
                <label class="config-label"><span>审计日志保留天数</span></label>
                <input id="cfgRetentionDays" class="input" type="number" min="1" max="365" />
              </div>
              <div class="field">
                <label class="config-label"><span>绑定成功自动回复文案</span></label>
                <input id="cfgAutoReplyMsg" class="input" />
              </div>
            </div>

            <div class="config-switches">
              <label class="checkbox-row">
                <input id="cfgDryRun" type="checkbox" />
                开启全局 DRY_RUN 模拟模式
              </label>
              <label class="checkbox-row">
                <input id="cfgAutoReply" type="checkbox" />
                开启 /bind 自动回复确认消息
              </label>
            </div>
          </div>

          <div class="card">
            <div class="card-title">WebSocket 订阅事件</div>
            <div class="intents-section" style="margin-bottom:0;display:flex;flex-direction:column;flex:1;">
              <div class="intents-header" style="font-weight:500;color:var(--text-muted);font-size:12.5px;">仅勾选机器人已在 QQ 开放平台开通的权限</div>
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
              <div class="intents-footnote" style="margin-top:auto;padding-top:12px;">
                仅 WebSocket 模式生效（当前已选掩码：<strong id="wsIntentsMaskValue">33554432</strong>）；HTTPS Webhook 在 QQ 开放平台后台直接勾选。
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- AI Agent Integration Section (OpenAPI Custom Connector + MCP) -->
      <section id="sec-agent" class="section hidden">
        <div class="topbar">
          <h2 class="page-title">AI Agent 接入</h2>
        </div>

        <div class="card">
          <div class="agent-top-grid">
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
          <div class="split-agent" style="margin-bottom:18px;">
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
              <div class="card-title">内置 MCP Tools（4 工具 + 1 资源）</div>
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
                <div class="cap-item">
                  <div class="cap-item-name">qqbot://targets <span class="badge badge-muted" style="margin-left:6px;font-weight:500;">Resource</span></div>
                  <div class="cap-item-desc">只读资源，直接读取当前已收集 QQ 接收目标的完整 JSON 列表</div>
                </div>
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
          <div class="split-agent" style="margin-bottom:18px;">
            <div class="card">
              <div class="card-title">
                <span>OpenAPI 3.1 Schema（Custom Connector）</span>
                <div class="btn-row">
                  <button class="btn btn-sm" id="downloadOpenApiBtn" type="button">下载 openapi.json</button>
                  <button class="btn btn-sm btn-primary" id="testOpenApiBtn" type="button">一键测试连接器</button>
                </div>
              </div>
              <div class="copy-box" style="margin-bottom:14px;">
                <code id="openApiSchemaUrl"></code>
                <button class="btn btn-sm" id="copyOpenApiUrlBtn" type="button">复制地址</button>
              </div>
              <div class="card-title" style="margin-top:6px;">
                <span>自定义连接器导入参数</span>
                <button class="btn btn-sm" id="copyConnectorGuideBtn" type="button">复制配置摘要</button>
              </div>
              <pre id="openApiGuideBox" class="code-box"></pre>
            </div>

            <div class="card">
              <div class="card-title">连接器核心 Operations</div>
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
          </div>

          <div class="card hidden" id="openApiTestResultCard">
            <div class="card-title">OpenAPI 连接器实时测试结果</div>
            <pre id="openApiTestResultBox" class="code-box"></pre>
          </div>
        </div>
      </section>

      <!-- OAuth Records & Active Grants Section -->
      <section id="sec-oauth" class="section hidden">
        <div class="topbar">
          <h2 class="page-title">OAuth 授权与申请记录</h2>
          <button class="btn" id="refreshOAuthBtn" type="button">刷新记录</button>
        </div>

        <div class="card">
          <div class="card-title">
            <span>已授权的活跃 OAuth 连接</span>
            <span id="oauthGrantsCount" style="font-size:12px;color:var(--text-muted);font-weight:500;"></span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>客户端名称 / Client ID</th>
                  <th>绑定来源 Token</th>
                  <th>权限范围</th>
                  <th>最近活动 / 令牌到期</th>
                  <th>来源 IP</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody id="oauthGrantsTableBody"></tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>OAuth 申请与操作审计日志</span>
            <span id="oauthLogsCount" style="font-size:12px;color:var(--text-muted);font-weight:500;"></span>
          </div>
          <div class="filter-bar">
            <select id="oauthFilterEvent" class="select">
              <option value="">全部事件类型</option>
              <option value="register">客户端动态注册</option>
              <option value="authorize_view">打开授权页</option>
              <option value="authorize_approve">同意授权</option>
              <option value="authorize_deny">拒绝授权</option>
              <option value="token_exchange">换取令牌</option>
              <option value="token_refresh">刷新令牌</option>
              <option value="revoke">吊销连接</option>
            </select>
            <select id="oauthFilterStatus" class="select">
              <option value="">全部状态</option>
              <option value="success">成功</option>
              <option value="denied">已拒绝</option>
              <option value="failed">失败</option>
            </select>
            <input id="oauthFilterKeyword" class="input" placeholder="客户端名 / Client ID / 来源 / IP / 详情" />
            <button class="btn btn-primary" id="oauthFilterApplyBtn" type="button">筛选</button>
          </div>
          <div class="batch-bar" id="oauthLogsBatchBar">
            <span id="oauthLogsSelectedInfo" class="batch-info">勾选记录可批量清理，或按当前筛选条件一键清空</span>
            <div class="btn-row">
              <button class="btn btn-sm" id="oauthLogsClearSelectionBtn" type="button" disabled>取消勾选</button>
              <button class="btn btn-sm btn-danger" id="oauthLogsBatchDeleteBtn" type="button" disabled>批量删除已选 (0)</button>
              <button class="btn btn-sm btn-danger" id="oauthLogsClearAllBtn" type="button">清空全部记录</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th class="col-check"><input type="checkbox" id="oauthLogsSelectAll" class="row-check" aria-label="全选当前列表" /></th>
                  <th>时间</th>
                  <th>事件</th>
                  <th>客户端</th>
                  <th>绑定来源</th>
                  <th>来源 IP</th>
                  <th>状态</th>
                  <th>详情 / 原因</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody id="oauthLogsTableBody"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Interactive Docs Section -->
      <section id="sec-docs" class="section hidden">
        <div class="topbar">
          <h2 class="page-title">接口对接文档</h2>
        </div>

        <div class="split-docs">
          <div class="card">
            <div class="card-title">示例参数配置</div>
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

            <div class="api-ref-list">
              <div style="font-size:12.5px;font-weight:600;color:var(--text-secondary);">对外业务接口速查</div>
              <div class="api-ref-item"><span class="badge badge-info">POST</span><span class="api-ref-path">/api/v1/messages/send</span></div>
              <div class="api-ref-item"><span class="badge badge-info">POST</span><span class="api-ref-path">/api/v1/media/upload</span></div>
              <div class="api-ref-item"><span class="badge badge-success">GET</span><span class="api-ref-path">/api/v1/targets</span></div>
              <div class="api-ref-item"><span class="badge badge-success">GET</span><span class="api-ref-path">/api/v1/logs</span></div>
            </div>
          </div>

          <div class="card">
            <div class="card-title">
              <span>多语言调用示例</span>
              <button id="copyDocCodeBtn" class="btn btn-sm btn-primary">复制代码</button>
            </div>
            <div class="tabs" id="docLangTabs">
              <button class="tab-btn active" data-lang="curl">cURL</button>
              <button class="tab-btn" data-lang="node">Node.js</button>
              <button class="tab-btn" data-lang="python">Python</button>
              <button class="tab-btn" data-lang="go">Go</button>
            </div>
            <pre id="docCodeBox" class="code-box"></pre>
          </div>
        </div>
      </section>
      </main>
    </div>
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

    const VALID_SECTIONS = ['overview', 'logs', 'tester', 'tokens', 'targets', 'config', 'agent', 'oauth', 'docs'];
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
      currentLogKeys: [],
      selectedLogKeys: new Set(),
      logsTotal: 0,
      currentOAuthLogKeys: [],
      selectedOAuthLogKeys: new Set(),
      oauthLogsTotal: 0,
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
        btn.textContent = state.theme === 'dark' ? '浅色主题' : '深色主题';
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

    const SECTION_TITLES = {
      overview: '系统总览',
      logs: '发送审计日志',
      tester: '消息发送测试',
      agent: 'AI Agent 接入',
      oauth: 'OAuth 授权与申请记录',
      tokens: '来源授权 Token',
      targets: '目标 OpenID 管理',
      config: '系统与机器人配置',
      docs: '接口对接文档',
    };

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
      const crumb = $('breadcrumbCurrent');
      if (crumb) crumb.textContent = SECTION_TITLES[target] || '系统总览';
      if (target === 'overview') loadOverview();
      if (target === 'logs') loadLogs();
      if (target === 'tokens') loadTokens();
      if (target === 'targets') loadTargets();
      if (target === 'config') loadConfig();
      if (target === 'tester') loadTesterDeps();
      if (target === 'agent') loadAgentDeps();
      if (target === 'oauth') loadOAuthData();
      if (target === 'docs') loadDocsDeps();
    }

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.dataset.section));
    });
    $('overviewGoLogsBtn').addEventListener('click', () => switchSection('logs'));
    document.querySelectorAll('[data-jump-section]').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.getAttribute('data-jump-section')));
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

    // Shared Log Detail Modal
    async function openLogDetail(logKey) {
      try {
        const { item } = await api('/api/admin/logs/' + encodeURIComponent(logKey));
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
    }

    // Overview
    async function loadOverview() {
      try {
        const { stats, recentLogs = [], sceneBreakdown = {}, topTokens = [] } = await api('/api/admin/overview');

        $('overviewHeroStatus').innerHTML = [
          'QQ 凭证：<strong>' + (stats.qqConfigured ? '已就绪' : '未配置') + '</strong>',
          '投递模式：<strong>' + (stats.dryRun ? 'DRY_RUN 模拟' : '真实投递') + '</strong>',
          'WebSocket 桥接：<strong>' + (stats.wsOnline ? '在线' : '离线') + '</strong>',
          'MCP OAuth 2.1：<strong>已启用</strong>',
        ]
          .map((html) => '<span class="hero-status-item">' + html + '</span>')
          .join('');

        const recentTotal = (stats.recentSuccess || 0) + (stats.recentFailed || 0);
        const successRate = recentTotal > 0 ? Math.round((stats.recentSuccess / recentTotal) * 100) : 100;

        $('overviewStats').innerHTML = [
          {
            label: '审计日志总数',
            value: String(stats.totalLogs),
            hint: recentTotal > 0 ? '近期成功率 ' + successRate + '% · 失败 ' + stats.recentFailed : '暂无近期投递记录',
            accent: 'linear-gradient(90deg, #6366f1, #3b82f6)',
            iconBg: 'var(--primary-soft)',
            iconColor: 'var(--primary-ink)',
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
          },
          {
            label: '来源授权 Token',
            value: stats.activeTokens + ' / ' + stats.totalTokens,
            hint: '启用中 / 累计分配',
            accent: 'linear-gradient(90deg, #0ea5e9, #06b6d4)',
            iconBg: 'var(--accent-sky-soft)',
            iconColor: 'var(--accent-sky)',
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>',
          },
          {
            label: '活跃 OAuth 连接',
            value: String(stats.activeOAuthGrants ?? 0),
            hint: 'MCP OAuth 2.1 有效授权会话',
            accent: 'linear-gradient(90deg, #8b5cf6, #a855f7)',
            iconBg: 'var(--accent-violet-soft)',
            iconColor: 'var(--accent-violet)',
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>',
          },
          {
            label: '已收集目标 OpenID',
            value: String(stats.totalTargets),
            hint: '单聊 / 群聊 / 频道接收目标',
            accent: 'linear-gradient(90deg, #10b981, #14b8a6)',
            iconBg: 'var(--success-soft)',
            iconColor: 'var(--success)',
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
          },
        ]
          .map(
            (item) =>
              '<div class="stat-card" style="--stat-accent:' + item.accent + ';--stat-icon-bg:' + item.iconBg + ';--stat-icon-color:' + item.iconColor + ';">' +
              '<div class="stat-card-top">' +
              '<div class="stat-label">' + escapeHtml(item.label) + '</div>' +
              '<div class="stat-icon" aria-hidden="true">' + item.icon + '</div>' +
              '</div>' +
              '<div class="stat-value">' + escapeHtml(item.value) + '</div>' +
              '<div class="stat-hint">' + escapeHtml(item.hint) + '</div>' +
              '</div>'
          )
          .join('');

        $('overviewRatioLabel').textContent = recentTotal > 0 ? '近 50 条投递成功率 ' + successRate + '%' : '近期投递分布';
        $('overviewRatioCounts').textContent = '成功 ' + (stats.recentSuccess || 0) + ' · 失败 ' + (stats.recentFailed || 0);
        $('overviewRatioOk').style.width = recentTotal > 0 ? Math.round((stats.recentSuccess / recentTotal) * 100) + '%' : '0%';
        $('overviewRatioErr').style.width = recentTotal > 0 ? Math.round((stats.recentFailed / recentTotal) * 100) + '%' : '0%';

        const sceneItems = [
          { key: 'c2c', label: '单聊 (c2c)' },
          { key: 'group', label: '群聊 (group)' },
          { key: 'channel', label: '频道 (channel)' },
          { key: 'dms', label: '私信 (dms)' },
        ];
        const totalTargets = Math.max(1, stats.totalTargets || 0);
        $('overviewSceneDist').innerHTML = sceneItems
          .map((s) => {
            const count = Number(sceneBreakdown[s.key] || 0);
            const pct = stats.totalTargets > 0 ? Math.max(count > 0 ? 8 : 0, Math.round((count / totalTargets) * 100)) : 0;
            return (
              '<div class="dist-item">' +
              '<div class="dist-head"><span class="dist-name">' + escapeHtml(s.label) + '</span><span class="dist-val">' + count + '</span></div>' +
              '<div class="dist-bar"><span style="width:' + pct + '%"></span></div>' +
              '</div>'
            );
          })
          .join('');

        $('overviewTopTokens').innerHTML = topTokens.length
          ? '<div style="font-size:12px;color:var(--text-muted);font-weight:600;">高频来源 Token</div>' +
            topTokens
              .map(
                (t) =>
                  '<div class="mini-token-row">' +
                  '<span class="mini-token-name">' + escapeHtml(t.name) + (t.enabled ? '' : '（已禁用）') + '</span>' +
                  '<span class="mini-token-count">' + (t.usageCount || 0) + ' 次调用</span>' +
                  '</div>'
              )
              .join('')
          : '<div style="font-size:12px;color:var(--text-muted);">暂未分配来源 Token，点击下方入口即可快速创建</div>';

        $('overviewOAuthShortcutDesc').textContent =
          '当前 ' + (stats.activeOAuthGrants ?? 0) + ' 个活跃连接 · 查看注册/授权审计与吊销';

        const recentBody = $('overviewRecentLogsBody');
        recentBody.innerHTML = recentLogs.length
          ? recentLogs
              .map(
                (item) =>
                  '<tr style="cursor:pointer;" data-overview-log="' + escapeHtml(item.logKey) + '">' +
                  '<td class="mono" style="white-space:nowrap;color:var(--text-muted);">' + escapeHtml(formatTime(item.timestamp)) + '</td>' +
                  '<td style="font-weight:600;white-space:nowrap;">' + escapeHtml(item.sourceName) + '</td>' +
                  '<td><div class="truncate" style="max-width:300px;" title="' + escapeHtml(item.summary) + '">' + escapeHtml(item.summary) + '</div>' +
                  '<div style="font-size:11.5px;color:var(--text-muted);">' + escapeHtml(item.scene) + ' · ' + escapeHtml(item.msgType) + '</div></td>' +
                  '<td style="white-space:nowrap;"><span class="badge ' + (item.status === 'success' ? 'badge-success' : 'badge-danger') + '">' +
                  (item.status === 'success' ? '成功' : '失败') + (item.dryRun ? ' · 模拟' : '') + '</span> ' +
                  '<span class="mono" style="color:var(--text-muted);font-size:11.5px;">' + (item.durationMs || 0) + 'ms</span></td>' +
                  '</tr>'
              )
              .join('')
          : '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:42px 16px;">暂无推送记录，点击上方「发送测试消息」即可体验</td></tr>';

        const origin = window.location.origin;
        const endpoints = [
          { label: 'MCP Streamable HTTP（支持 OAuth 2.1）', url: origin + '/mcp' },
          { label: 'OpenAPI 3.1 自定义连接器', url: origin + '/openapi.json' },
          { label: '统一消息发送 REST 接口', url: origin + '/api/v1/messages/send' },
        ];
        $('overviewEndpointsList').innerHTML = endpoints
          .map(
            (ep) =>
              '<div class="endpoint-row">' +
              '<div class="endpoint-meta">' +
              '<div class="endpoint-label">' + escapeHtml(ep.label) + '</div>' +
              '<div class="endpoint-path" title="' + escapeHtml(ep.url) + '">' + escapeHtml(ep.url) + '</div>' +
              '</div>' +
              '<button class="btn btn-sm" data-copy-url="' + escapeHtml(ep.url) + '" type="button">复制</button>' +
              '</div>'
          )
          .join('');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
    $('refreshOverviewBtn').addEventListener('click', loadOverview);
    $('overviewRecentLogsBody').addEventListener('click', (e) => {
      const tr = e.target.closest('[data-overview-log]');
      if (!tr) return;
      openLogDetail(tr.getAttribute('data-overview-log'));
    });
    $('overviewEndpointsList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-copy-url]');
      if (!btn) return;
      copyText(btn.getAttribute('data-copy-url'));
    });

    // Logs & Batch Management
    function getLogFilterValues() {
      return {
        sourceName: $('logFilterSource').value.trim(),
        ip: $('logFilterIp').value.trim(),
        scene: $('logFilterScene').value,
        status: $('logFilterStatus').value,
        keyword: $('logFilterKeyword').value.trim(),
      };
    }

    function hasActiveLogFilters(filters) {
      return Boolean(filters.sourceName || filters.ip || filters.scene || filters.status || filters.keyword);
    }

    function resetConfirmButton(btn, label) {
      if (!btn) return;
      btn.dataset.confirmed = '0';
      btn.textContent = label;
    }

    function syncLogsBatchUI() {
      const selectedCount = state.selectedLogKeys.size;
      const totalVisible = state.currentLogKeys.length;
      const bar = $('logsBatchBar');
      const selectAll = $('logsSelectAll');
      const delBtn = $('logsBatchDeleteBtn');
      const clearSelBtn = $('logsClearSelectionBtn');
      const clearAllBtn = $('logsClearAllBtn');
      const infoEl = $('logsSelectedInfo');
      const filters = getLogFilterValues();
      const filtered = hasActiveLogFilters(filters);

      bar.classList.toggle('has-selection', selectedCount > 0);
      infoEl.textContent =
        selectedCount > 0
          ? '已勾选 ' + selectedCount + ' 条发送审计日志（当前页共 ' + totalVisible + ' 条）'
          : '勾选记录可批量清理，或按当前筛选条件一键清空';

      delBtn.disabled = selectedCount === 0;
      clearSelBtn.disabled = selectedCount === 0;
      resetConfirmButton(delBtn, '批量删除已选 (' + selectedCount + ')');

      const clearLabel = filtered ? '清空当前筛选' : '清空全部日志';
      clearAllBtn.disabled = state.logsTotal === 0;
      resetConfirmButton(clearAllBtn, clearLabel);

      if (totalVisible === 0) {
        selectAll.checked = false;
        selectAll.indeterminate = false;
        selectAll.disabled = true;
      } else {
        selectAll.disabled = false;
        selectAll.checked = selectedCount === totalVisible;
        selectAll.indeterminate = selectedCount > 0 && selectedCount < totalVisible;
      }
    }

    async function loadLogs(page = state.logsPage) {
      state.logsPage = page;
      state.selectedLogKeys.clear();
      const filters = getLogFilterValues();
      const qs = new URLSearchParams({
        page: String(page),
        pageSize: '20',
        ...filters,
      });
      try {
        const res = await api('/api/admin/logs?' + qs.toString());
        state.logsTotal = Number(res.total) || 0;
        state.currentLogKeys = (res.items || []).map((item) => item.logKey);
        const tbody = $('logsTableBody');
        if (!res.items.length) {
          tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:28px;">暂无匹配的发送审计日志</td></tr>';
        } else {
          tbody.innerHTML = res.items
            .map(
              (item) =>
                '<tr data-log-row="' + escapeHtml(item.logKey) + '">' +
                '<td class="col-check"><input type="checkbox" class="row-check log-row-check" data-log-key="' + escapeHtml(item.logKey) + '" aria-label="勾选日志" /></td>' +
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
        syncLogsBatchUI();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    $('refreshLogsBtn').addEventListener('click', () => loadLogs(1));
    $('logsPrevBtn').addEventListener('click', () => loadLogs(Math.max(1, state.logsPage - 1)));
    $('logsNextBtn').addEventListener('click', () => loadLogs(state.logsPage + 1));
    $('logFilterScene').addEventListener('change', () => loadLogs(1));
    $('logFilterStatus').addEventListener('change', () => loadLogs(1));
    ['logFilterSource', 'logFilterIp', 'logFilterKeyword'].forEach((id) => {
      $(id).addEventListener('keydown', (e) => {
        if (e.key === 'Enter') loadLogs(1);
      });
    });
    $('toggleLogsFullscreenBtn').addEventListener('click', () => {
      state.logsFullscreen = !state.logsFullscreen;
      $('logsContainer').classList.toggle('logs-fullscreen', state.logsFullscreen);
      $('toggleLogsFullscreenBtn').textContent = state.logsFullscreen ? '退出全屏' : '沉浸全屏';
    });

    $('logsSelectAll').addEventListener('change', (e) => {
      const checked = e.target.checked;
      state.selectedLogKeys.clear();
      document.querySelectorAll('.log-row-check').forEach((cb) => {
        cb.checked = checked;
        const key = cb.getAttribute('data-log-key');
        const tr = cb.closest('tr');
        if (checked && key) state.selectedLogKeys.add(key);
        if (tr) tr.classList.toggle('row-selected', checked);
      });
      syncLogsBatchUI();
    });

    $('logsClearSelectionBtn').addEventListener('click', () => {
      state.selectedLogKeys.clear();
      document.querySelectorAll('.log-row-check').forEach((cb) => {
        cb.checked = false;
        const tr = cb.closest('tr');
        if (tr) tr.classList.remove('row-selected');
      });
      syncLogsBatchUI();
    });

    $('logsBatchDeleteBtn').addEventListener('click', async () => {
      const keys = Array.from(state.selectedLogKeys);
      if (!keys.length) return;
      const btn = $('logsBatchDeleteBtn');
      if (btn.dataset.confirmed !== '1') {
        btn.dataset.confirmed = '1';
        btn.textContent = '再次点击确认删除 (' + keys.length + ')';
        setTimeout(() => {
          if (btn.isConnected && btn.dataset.confirmed === '1') {
            resetConfirmButton(btn, '批量删除已选 (' + state.selectedLogKeys.size + ')');
          }
        }, 4000);
        return;
      }
      btn.disabled = true;
      try {
        const res = await api('/api/admin/logs/batch-delete', {
          method: 'POST',
          body: JSON.stringify({ keys }),
        });
        showToast('已批量删除 ' + (res.deletedCount || 0) + ' 条审计日志', 'success');
        loadLogs(state.logsPage);
      } catch (err) {
        showToast(err.message, 'error');
        syncLogsBatchUI();
      }
    });

    $('logsClearAllBtn').addEventListener('click', async () => {
      const btn = $('logsClearAllBtn');
      const filters = getLogFilterValues();
      const filtered = hasActiveLogFilters(filters);
      const baseLabel = filtered ? '清空当前筛选' : '清空全部日志';
      if (btn.dataset.confirmed !== '1') {
        btn.dataset.confirmed = '1';
        btn.textContent = filtered ? '再次点击确认清空筛选结果' : '再次点击确认清空全部';
        setTimeout(() => {
          if (btn.isConnected && btn.dataset.confirmed === '1') {
            resetConfirmButton(btn, baseLabel);
          }
        }, 4000);
        return;
      }
      btn.disabled = true;
      try {
        const res = await api('/api/admin/logs/clear', {
          method: 'POST',
          body: JSON.stringify(filters),
        });
        showToast('已清理 ' + (res.deletedCount || 0) + ' 条审计日志', 'success');
        loadLogs(1);
      } catch (err) {
        showToast(err.message, 'error');
        syncLogsBatchUI();
      }
    });

    $('logsTableBody').addEventListener('change', (e) => {
      const cb = e.target.closest('.log-row-check');
      if (!cb) return;
      const key = cb.getAttribute('data-log-key');
      if (!key) return;
      if (cb.checked) {
        state.selectedLogKeys.add(key);
      } else {
        state.selectedLogKeys.delete(key);
      }
      const tr = cb.closest('tr');
      if (tr) tr.classList.toggle('row-selected', cb.checked);
      syncLogsBatchUI();
    });

    $('logsTableBody').addEventListener('click', async (e) => {
      const viewKey = e.target.getAttribute('data-log-view');
      const delKey = e.target.getAttribute('data-log-del');
      if (viewKey) {
        openLogDetail(viewKey);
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
        $('cfgSecretHint').textContent = config.hasQqAppSecret ? '已配置: ' + config.qqAppSecretMasked : '尚未配置';
        $('cfgSecretHint').title = config.hasQqAppSecret ? '当前已配置: ' + config.qqAppSecretMasked : '尚未配置';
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

    // OAuth 2.1 Active Grants & Application Audit Logs
    const OAUTH_EVENT_LABELS = {
      register: '动态注册',
      authorize_view: '打开授权页',
      authorize_approve: '同意授权',
      authorize_deny: '拒绝授权',
      token_exchange: '换取令牌',
      token_refresh: '刷新令牌',
      revoke: '吊销连接',
    };

    function renderOAuthStatusBadge(status) {
      if (status === 'success') return '<span class="badge badge-ok">成功</span>';
      if (status === 'denied') return '<span class="badge badge-warn">已拒绝</span>';
      return '<span class="badge badge-err">失败</span>';
    }

    function getOAuthFilterValues() {
      return {
        event: $('oauthFilterEvent').value,
        status: $('oauthFilterStatus').value,
        keyword: $('oauthFilterKeyword').value.trim(),
      };
    }

    function hasActiveOAuthFilters(filters) {
      return Boolean(filters.event || filters.status || filters.keyword);
    }

    function syncOAuthLogsBatchUI() {
      const selectedCount = state.selectedOAuthLogKeys.size;
      const totalVisible = state.currentOAuthLogKeys.length;
      const bar = $('oauthLogsBatchBar');
      const selectAll = $('oauthLogsSelectAll');
      const delBtn = $('oauthLogsBatchDeleteBtn');
      const clearSelBtn = $('oauthLogsClearSelectionBtn');
      const clearAllBtn = $('oauthLogsClearAllBtn');
      const infoEl = $('oauthLogsSelectedInfo');
      const filters = getOAuthFilterValues();
      const filtered = hasActiveOAuthFilters(filters);

      bar.classList.toggle('has-selection', selectedCount > 0);
      infoEl.textContent =
        selectedCount > 0
          ? '已勾选 ' + selectedCount + ' 条 OAuth 审计记录（当前列表共 ' + totalVisible + ' 条）'
          : '勾选记录可批量清理，或按当前筛选条件一键清空';

      delBtn.disabled = selectedCount === 0;
      clearSelBtn.disabled = selectedCount === 0;
      resetConfirmButton(delBtn, '批量删除已选 (' + selectedCount + ')');

      const clearLabel = filtered ? '清空当前筛选' : '清空全部记录';
      clearAllBtn.disabled = state.oauthLogsTotal === 0;
      resetConfirmButton(clearAllBtn, clearLabel);

      if (totalVisible === 0) {
        selectAll.checked = false;
        selectAll.indeterminate = false;
        selectAll.disabled = true;
      } else {
        selectAll.disabled = false;
        selectAll.checked = selectedCount === totalVisible;
        selectAll.indeterminate = selectedCount > 0 && selectedCount < totalVisible;
      }
    }

    async function loadOAuthData() {
      state.selectedOAuthLogKeys.clear();
      const filters = getOAuthFilterValues();
      const qs = new URLSearchParams({ limit: '80' });
      if (filters.event) qs.set('event', filters.event);
      if (filters.status) qs.set('status', filters.status);
      if (filters.keyword) qs.set('keyword', filters.keyword);

      try {
        const [grantsRes, logsRes] = await Promise.all([
          api('/api/admin/oauth/grants'),
          api('/api/admin/oauth/logs?' + qs.toString()),
        ]);

        const grants = grantsRes.items || [];
        $('oauthGrantsCount').textContent = '共 ' + grants.length + ' 个活跃连接';
        $('oauthGrantsTableBody').innerHTML = grants.length
          ? grants
              .map(
                (g) =>
                  '<tr>' +
                  '<td><div style="font-weight:600;">' +
                  escapeHtml(g.clientName) +
                  '</div><div class="mono" style="font-size:11.5px;color:var(--text-muted);">' +
                  escapeHtml(g.clientId) +
                  '</div></td>' +
                  '<td><div>' +
                  escapeHtml(g.sourceTokenName) +
                  '</div>' +
                  (g.sourceTokenEnabled
                    ? '<span class="badge badge-ok">启用中</span>'
                    : '<span class="badge badge-err">来源已禁用</span>') +
                  '</td>' +
                  '<td class="mono" style="font-size:12px;">' +
                  escapeHtml(g.scope || '-') +
                  '</td>' +
                  '<td style="font-size:12px;"><div>更新：' +
                  escapeHtml(formatTime(g.updatedAt)) +
                  '</div><div style="color:var(--text-muted);">刷新到期：' +
                  escapeHtml(formatTime(g.refreshExpiresAt)) +
                  '</div></td>' +
                  '<td class="mono" style="font-size:12px;">' +
                  escapeHtml(g.ip || '-') +
                  '</td>' +
                  '<td><button class="btn btn-sm btn-danger" data-revoke-grant="' +
                  escapeHtml(g.grantId) +
                  '" type="button">吊销连接</button></td>' +
                  '</tr>'
              )
              .join('')
          : '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px;">暂无活跃的 OAuth 授权连接</td></tr>';

        const logs = logsRes.items || [];
        state.oauthLogsTotal = Number(logsRes.total ?? logs.length) || 0;
        state.currentOAuthLogKeys = logs.map((l) => l.key);
        $('oauthLogsCount').textContent = '共 ' + state.oauthLogsTotal + ' 条记录';
        $('oauthLogsTableBody').innerHTML = logs.length
          ? logs
              .map(
                (l) =>
                  '<tr data-oauth-log-row="' +
                  escapeHtml(l.key) +
                  '">' +
                  '<td class="col-check"><input type="checkbox" class="row-check oauth-log-row-check" data-oauth-log-key="' +
                  escapeHtml(l.key) +
                  '" aria-label="勾选记录" /></td>' +
                  '<td style="font-size:12px;white-space:nowrap;">' +
                  escapeHtml(formatTime(l.timestamp)) +
                  '</td>' +
                  '<td><span class="badge badge-info">' +
                  escapeHtml(OAUTH_EVENT_LABELS[l.event] || l.event) +
                  '</span></td>' +
                  '<td><div style="font-weight:500;">' +
                  escapeHtml(l.clientName || '-') +
                  '</div>' +
                  (l.clientId
                    ? '<div class="mono" style="font-size:11.5px;color:var(--text-muted);">' +
                      escapeHtml(l.clientId) +
                      '</div>'
                    : '') +
                  '</td>' +
                  '<td style="font-size:12.5px;">' +
                  escapeHtml(l.sourceTokenName || '-') +
                  '</td>' +
                  '<td class="mono" style="font-size:12px;">' +
                  escapeHtml(l.ip || '-') +
                  '</td>' +
                  '<td>' +
                  renderOAuthStatusBadge(l.status) +
                  '</td>' +
                  '<td style="font-size:12.5px;max-width:300px;word-break:break-word;">' +
                  escapeHtml(l.error || l.detail || '-') +
                  (l.redirectUri
                    ? '<div class="mono" style="font-size:11px;color:var(--text-muted);margin-top:2px;">' +
                      escapeHtml(l.redirectUri) +
                      '</div>'
                    : '') +
                  '</td>' +
                  '<td><button class="btn btn-sm btn-danger" data-del-oauth-log="' +
                  escapeHtml(l.key) +
                  '" type="button">删除</button></td>' +
                  '</tr>'
              )
              .join('')
          : '<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:24px;">暂无 OAuth 申请记录</td></tr>';
        syncOAuthLogsBatchUI();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    $('refreshOAuthBtn').addEventListener('click', loadOAuthData);
    $('oauthFilterApplyBtn').addEventListener('click', loadOAuthData);
    $('oauthFilterEvent').addEventListener('change', loadOAuthData);
    $('oauthFilterStatus').addEventListener('change', loadOAuthData);
    $('oauthFilterKeyword').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') loadOAuthData();
    });

    $('oauthLogsSelectAll').addEventListener('change', (e) => {
      const checked = e.target.checked;
      state.selectedOAuthLogKeys.clear();
      document.querySelectorAll('.oauth-log-row-check').forEach((cb) => {
        cb.checked = checked;
        const key = cb.getAttribute('data-oauth-log-key');
        const tr = cb.closest('tr');
        if (checked && key) state.selectedOAuthLogKeys.add(key);
        if (tr) tr.classList.toggle('row-selected', checked);
      });
      syncOAuthLogsBatchUI();
    });

    $('oauthLogsClearSelectionBtn').addEventListener('click', () => {
      state.selectedOAuthLogKeys.clear();
      document.querySelectorAll('.oauth-log-row-check').forEach((cb) => {
        cb.checked = false;
        const tr = cb.closest('tr');
        if (tr) tr.classList.remove('row-selected');
      });
      syncOAuthLogsBatchUI();
    });

    $('oauthLogsBatchDeleteBtn').addEventListener('click', async () => {
      const keys = Array.from(state.selectedOAuthLogKeys);
      if (!keys.length) return;
      const btn = $('oauthLogsBatchDeleteBtn');
      if (btn.dataset.confirmed !== '1') {
        btn.dataset.confirmed = '1';
        btn.textContent = '再次点击确认删除 (' + keys.length + ')';
        setTimeout(() => {
          if (btn.isConnected && btn.dataset.confirmed === '1') {
            resetConfirmButton(btn, '批量删除已选 (' + state.selectedOAuthLogKeys.size + ')');
          }
        }, 4000);
        return;
      }
      btn.disabled = true;
      try {
        const res = await api('/api/admin/oauth/logs/batch-delete', {
          method: 'POST',
          body: JSON.stringify({ keys }),
        });
        showToast('已批量删除 ' + (res.deletedCount || 0) + ' 条 OAuth 记录', 'success');
        loadOAuthData();
      } catch (err) {
        showToast(err.message, 'error');
        syncOAuthLogsBatchUI();
      }
    });

    $('oauthLogsClearAllBtn').addEventListener('click', async () => {
      const btn = $('oauthLogsClearAllBtn');
      const filters = getOAuthFilterValues();
      const filtered = hasActiveOAuthFilters(filters);
      const baseLabel = filtered ? '清空当前筛选' : '清空全部记录';
      if (btn.dataset.confirmed !== '1') {
        btn.dataset.confirmed = '1';
        btn.textContent = filtered ? '再次点击确认清空筛选结果' : '再次点击确认清空全部';
        setTimeout(() => {
          if (btn.isConnected && btn.dataset.confirmed === '1') {
            resetConfirmButton(btn, baseLabel);
          }
        }, 4000);
        return;
      }
      btn.disabled = true;
      try {
        const res = await api('/api/admin/oauth/logs/clear', {
          method: 'POST',
          body: JSON.stringify(filters),
        });
        showToast('已清理 ' + (res.deletedCount || 0) + ' 条 OAuth 审计记录', 'success');
        loadOAuthData();
      } catch (err) {
        showToast(err.message, 'error');
        syncOAuthLogsBatchUI();
      }
    });

    $('oauthGrantsTableBody').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-revoke-grant]');
      if (!btn) return;
      const grantId = btn.getAttribute('data-revoke-grant');
      if (!grantId) return;
      if (btn.dataset.confirmed !== '1') {
        btn.dataset.confirmed = '1';
        btn.textContent = '再次点击确认吊销';
        setTimeout(() => {
          if (btn.isConnected && btn.dataset.confirmed === '1') {
            btn.dataset.confirmed = '0';
            btn.textContent = '吊销连接';
          }
        }, 4000);
        return;
      }
      try {
        await api('/api/admin/oauth/grants/' + encodeURIComponent(grantId), { method: 'DELETE' });
        showToast('已吊销该 OAuth 连接', 'success');
        loadOAuthData();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    $('oauthLogsTableBody').addEventListener('change', (e) => {
      const cb = e.target.closest('.oauth-log-row-check');
      if (!cb) return;
      const key = cb.getAttribute('data-oauth-log-key');
      if (!key) return;
      if (cb.checked) {
        state.selectedOAuthLogKeys.add(key);
      } else {
        state.selectedOAuthLogKeys.delete(key);
      }
      const tr = cb.closest('tr');
      if (tr) tr.classList.toggle('row-selected', cb.checked);
      syncOAuthLogsBatchUI();
    });

    $('oauthLogsTableBody').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-del-oauth-log]');
      if (!btn) return;
      const key = btn.getAttribute('data-del-oauth-log');
      if (!key) return;
      try {
        await api('/api/admin/oauth/logs/' + encodeURIComponent(key), { method: 'DELETE' });
        showToast('已删除该条记录', 'success');
        loadOAuthData();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    checkAuthStatus();
  </script>
</body>
</html>`;
}
