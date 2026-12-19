(function (root) {
  'use strict';

  const WAR = (root.__WAR__ = root.__WAR__ || {});
  const { MSG } = root.WAR_CONSTANTS;

  const HOST_ID = '__war_floating_hud_host__';
  let shadowRoot = null;
  let badgeEl = null;
  let detailEl = null;

  function ensureHud() {
    let host = document.getElementById(HOST_ID);
    if (host && shadowRoot) return host;

    host = document.createElement('div');
    host.id = HOST_ID;
    host.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:2147483647;font-family:system-ui,-apple-system,sans-serif;';

    shadowRoot = host.attachShadow({ mode: 'open' });
    shadowRoot.innerHTML = `
      <style>
        .pill {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(15, 23, 42, 0.94);
          color: #f8fafc;
          padding: 8px 12px;
          border-radius: 999px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
          border: 1px solid rgba(148, 163, 184, 0.3);
          font-size: 13px;
          line-height: 1.2;
          user-select: none;
        }
        .dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .dot.recording {
          background: #ef4444;
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.3);
        }
        .dot.replaying {
          background: #22c55e;
          box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.3);
        }
        .text {
          display: flex;
          flex-direction: column;
          gap: 2px;
          max-width: 240px;
        }
        .title {
          font-weight: 600;
          white-space: nowrap;
        }
        .detail {
          font-size: 11px;
          color: #cbd5e1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .stop-btn {
          background: #dc2626;
          color: #ffffff;
          border: none;
          border-radius: 999px;
          padding: 5px 10px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          flex-shrink: 0;
        }
        .stop-btn:hover {
          background: #b91c1c;
        }
      </style>
      <div class="pill" data-war-hud="true">
        <span class="dot"></span>
        <div class="text">
          <span class="title"></span>
          <span class="detail"></span>
        </div>
        <button class="stop-btn" type="button">Dừng</button>
      </div>
    `;

    badgeEl = shadowRoot.querySelector('.dot');
    detailEl = shadowRoot.querySelector('.detail');
    const stopBtn = shadowRoot.querySelector('.stop-btn');
    stopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (WAR.recorder && typeof WAR.recorder.flushPendingInputs === 'function') {
        WAR.recorder.flushPendingInputs();
      }
      chrome.runtime.sendMessage({ type: MSG.REQUEST_STOP, payload: {} }).catch(() => {});
    });

    (document.body || document.documentElement).appendChild(host);
    return host;
  }

  function showHud(mode, title, detail) {
    ensureHud();
    const titleEl = shadowRoot.querySelector('.title');
    badgeEl.className = `dot ${mode === 'recording' ? 'recording' : 'replaying'}`;
    titleEl.textContent = title || (mode === 'recording' ? 'Đang ghi...' : 'Đang phát lại...');
    detailEl.textContent = detail || '';
  }

  function hideHud() {
    const host = document.getElementById(HOST_ID);
    if (host) {
      host.remove();
    }
    shadowRoot = null;
    badgeEl = null;
    detailEl = null;
  }

  function isHudEvent(event) {
    const host = document.getElementById(HOST_ID);
    if (!host) return false;
    if (typeof event.composedPath === 'function') {
      return event.composedPath().includes(host);
    }
    return host.contains(event.target);
  }

  WAR.hud = {
    showHud,
    hideHud,
    isHudEvent,
  };
})(window);
