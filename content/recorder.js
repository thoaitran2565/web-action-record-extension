(function (root) {
  'use strict';

  const WAR = (root.__WAR__ = root.__WAR__ || {});
  const { MSG, ACTION_TYPES } = root.WAR_CONSTANTS;

  let isRecording = false;
  let lastActionTime = 0;
  let scrollTimer = null;
  const pendingInputs = new Map();
  let lastEmittedValues = new WeakMap();

  const INTERACTIVE_SELECTOR =
    'button, a, [role="button"], [role="link"], [role="menuitem"], [role="tab"], input, select, textarea, label';

  function computeDelayMs() {
    const now = Date.now();
    if (!lastActionTime) {
      lastActionTime = now;
      return 300;
    }
    const delta = Math.max(0, Math.min(now - lastActionTime, 15000));
    lastActionTime = now;
    return delta;
  }

  function buildLabel(type, el, extra) {
    const name =
      (el && (el.innerText || el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.name || el.id)) ||
      (el && el.tagName ? el.tagName.toLowerCase() : '');
    const shortName = String(name).trim().replace(/\s+/g, ' ').slice(0, 28);
    switch (type) {
      case ACTION_TYPES.CLICK:
        return shortName ? `Nhấp "${shortName}"` : 'Nhấp chuột';
      case ACTION_TYPES.INPUT:
      case ACTION_TYPES.CHANGE:
        return `Nhập "${String(extra || '').slice(0, 20)}" vào ${shortName || 'ô nhập'}`;
      case ACTION_TYPES.SELECT:
        return `Chọn "${extra || ''}" ở ${shortName || 'danh sách'}`;
      case ACTION_TYPES.KEYDOWN:
        return `Nhấn phím ${extra || ''}`;
      case ACTION_TYPES.SCROLL:
        return `Cuộn trang (${extra?.x ?? 0}, ${extra?.y ?? 0})`;
      default:
        return type;
    }
  }

  function emitAction(type, el, value = null, key = null) {
    if (!isRecording) return;
    const locator = el ? WAR.selector.generateLocator(el) : null;
    const action = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      locator,
      value,
      key,
      delayMs: computeDelayMs(),
      url: window.location.href,
      label: buildLabel(type, el, key || value),
    };

    chrome.runtime
      .sendMessage({ type: MSG.RECORD_ACTION, payload: { action } })
      .then((res) => {
        if (res && res.ok && isRecording) {
          WAR.hud.showHud('recording', 'Đang ghi thao tác', `Đã ghi ${res.totalRecorded} bước`);
        }
      })
      .catch(() => {});
  }

  function flushPendingInputs(onlyTarget = null) {
    if (!isRecording || pendingInputs.size === 0) return;

    const entries = onlyTarget
      ? pendingInputs.has(onlyTarget)
        ? [[onlyTarget, pendingInputs.get(onlyTarget)]]
        : []
      : Array.from(pendingInputs.entries());

    for (const [el, entry] of entries) {
      clearTimeout(entry.timer);
      pendingInputs.delete(el);
      const currentVal = el.isContentEditable ? el.innerText : el.value;
      if (lastEmittedValues.get(el) === currentVal) continue;
      lastEmittedValues.set(el, currentVal);
      emitAction(ACTION_TYPES.INPUT, el, currentVal, null);
    }
  }

  function resolveInteractiveTarget(rawTarget) {
    if (!rawTarget || rawTarget.nodeType !== Node.ELEMENT_NODE) return null;
    const closest = rawTarget.closest(INTERACTIVE_SELECTOR);
    if (closest && closest !== document.body && closest !== document.documentElement) {
      return closest;
    }
    return rawTarget;
  }

  function onClick(e) {
    if (!isRecording || WAR.hud.isHudEvent(e)) return;
    flushPendingInputs();
    const target = resolveInteractiveTarget(e.target);
    if (!target) return;
    const tag = target.tagName.toLowerCase();
    // Avoid recording clicks on <select> or <option>; handled by onChange -> SELECT
    if (tag === 'option' || tag === 'select') return;
    emitAction(ACTION_TYPES.CLICK, target, null, null);
  }

  function onInput(e) {
    if (!isRecording || WAR.hud.isHudEvent(e)) return;
    const target = e.target;
    if (!target || target.nodeType !== Node.ELEMENT_NODE) return;
    const tag = target.tagName.toLowerCase();
    if (tag !== 'input' && tag !== 'textarea' && !target.isContentEditable) return;
    const inputType = (target.getAttribute('type') || '').toLowerCase();
    if (inputType === 'checkbox' || inputType === 'radio' || inputType === 'button' || inputType === 'submit') {
      return;
    }

    const existing = pendingInputs.get(target);
    if (existing) clearTimeout(existing.timer);

    const val = target.isContentEditable ? target.innerText : target.value;
    const timer = setTimeout(() => {
      pendingInputs.delete(target);
      if (!isRecording) return;
      if (lastEmittedValues.get(target) === val) return;
      lastEmittedValues.set(target, val);
      emitAction(ACTION_TYPES.INPUT, target, val, null);
    }, 250);
    pendingInputs.set(target, { timer, value: val });
  }

  function onChange(e) {
    if (!isRecording || WAR.hud.isHudEvent(e)) return;
    const target = e.target;
    if (!target || target.nodeType !== Node.ELEMENT_NODE) return;
    const tag = target.tagName.toLowerCase();
    if (tag === 'select') {
      flushPendingInputs();
      emitAction(ACTION_TYPES.SELECT, target, target.value, null);
    } else if (tag === 'input') {
      const inputType = (target.getAttribute('type') || '').toLowerCase();
      if (inputType === 'checkbox' || inputType === 'radio') {
        flushPendingInputs();
        emitAction(ACTION_TYPES.CHANGE, target, String(target.checked), null);
      } else {
        flushPendingInputs(target);
      }
    } else if (tag === 'textarea') {
      flushPendingInputs(target);
    }
  }

  function onKeyDown(e) {
    if (!isRecording || WAR.hud.isHudEvent(e)) return;
    if (e.key === 'Enter' || e.key === 'Escape' || e.key === 'Tab') {
      flushPendingInputs();
      const target = e.target && e.target.nodeType === Node.ELEMENT_NODE ? e.target : document.body;
      emitAction(ACTION_TYPES.KEYDOWN, target, null, e.key);
    }
  }

  function onScroll() {
    if (!isRecording) return;
    if (scrollTimer) clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      scrollTimer = null;
      emitAction(
        ACTION_TYPES.SCROLL,
        null,
        { x: Math.round(window.scrollX), y: Math.round(window.scrollY) },
        null
      );
    }, 300);
  }

  function onPageHide() {
    if (isRecording) {
      flushPendingInputs();
    }
  }

  function start(initialCount = 0) {
    if (!isRecording) {
      isRecording = true;
      lastActionTime = Date.now();
      lastEmittedValues = new WeakMap();
      document.addEventListener('click', onClick, true);
      document.addEventListener('input', onInput, true);
      document.addEventListener('change', onChange, true);
      document.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('pagehide', onPageHide, true);
    }
    WAR.hud.showHud('recording', 'Đang ghi thao tác', `Đã ghi ${initialCount} bước`);
  }

  function stop() {
    if (!isRecording) return;
    flushPendingInputs();
    isRecording = false;
    if (scrollTimer) {
      clearTimeout(scrollTimer);
      scrollTimer = null;
    }
    pendingInputs.clear();
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('input', onInput, true);
    document.removeEventListener('change', onChange, true);
    document.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('scroll', onScroll, { passive: true });
    window.removeEventListener('pagehide', onPageHide, true);
    WAR.hud.hideHud();
  }

  WAR.recorder = {
    start,
    stop,
    flushPendingInputs,
    isActive: () => isRecording,
  };
})(window);
