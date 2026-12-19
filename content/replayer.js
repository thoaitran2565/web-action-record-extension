(function (root) {
  'use strict';

  const WAR = (root.__WAR__ = root.__WAR__ || {});
  const { ACTION_TYPES } = root.WAR_CONSTANTS;

  let activeSignal = { aborted: false };
  let activeDelayTimer = null;

  function sleepCancellable(ms, signal) {
    if (ms <= 0) return Promise.resolve();
    return new Promise((resolve, reject) => {
      if (signal.aborted) {
        reject(new Error('ABORTED'));
        return;
      }
      activeDelayTimer = setTimeout(() => {
        activeDelayTimer = null;
        if (signal.aborted) {
          reject(new Error('ABORTED'));
        } else {
          resolve();
        }
      }, ms);
    });
  }

  function setNativeValue(el, value) {
    const tag = el.tagName.toLowerCase();
    let proto = null;
    if (tag === 'input') proto = HTMLInputElement.prototype;
    else if (tag === 'textarea') proto = HTMLTextAreaElement.prototype;
    else if (tag === 'select') proto = HTMLSelectElement.prototype;

    const descriptor = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null;
    if (descriptor && typeof descriptor.set === 'function') {
      descriptor.set.call(el, value);
    } else if (el.isContentEditable) {
      el.innerText = value;
    } else {
      el.value = value;
    }
  }

  async function executeStep(action, options = {}) {
    const signal = { aborted: false };
    activeSignal = signal;

    const timeoutMs = options.timeoutMs || 10000;
    const speedMultiplier = options.speedMultiplier || 1;
    const rawDelay = typeof action.delayMs === 'number' ? action.delayMs : 300;
    const waitMs = Math.max(0, Math.round(rawDelay / speedMultiplier));

    await sleepCancellable(waitMs, signal);
    if (signal.aborted) throw new Error('ABORTED');

    if (action.type === ACTION_TYPES.SCROLL) {
      const targetX = action.value?.x ?? 0;
      const targetY = action.value?.y ?? 0;
      window.scrollTo({ left: targetX, top: targetY, behavior: 'auto' });
      return;
    }

    if (action.type === ACTION_TYPES.NAVIGATE) {
      if (action.value && window.location.href !== action.value) {
        window.location.href = action.value;
      }
      return;
    }

    const el = await WAR.selector.waitForElement(action.locator, timeoutMs, signal);
    if (signal.aborted) throw new Error('ABORTED');

    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' });
    }

    switch (action.type) {
      case ACTION_TYPES.CLICK: {
        el.focus?.();
        el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window }));
        el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window }));
        el.click();
        break;
      }

      case ACTION_TYPES.INPUT: {
        el.focus?.();
        setNativeValue(el, action.value ?? '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        break;
      }

      case ACTION_TYPES.SELECT: {
        el.focus?.();
        setNativeValue(el, action.value ?? '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        break;
      }

      case ACTION_TYPES.CHANGE: {
        const checked = action.value === 'true';
        el.checked = checked;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        break;
      }

      case ACTION_TYPES.KEYDOWN: {
        const key = action.key || 'Enter';
        const eventInit = { key, code: key, bubbles: true, cancelable: true };
        el.dispatchEvent(new KeyboardEvent('keydown', eventInit));
        el.dispatchEvent(new KeyboardEvent('keypress', eventInit));
        el.dispatchEvent(new KeyboardEvent('keyup', eventInit));
        if (key === 'Enter' && el.form && typeof el.form.requestSubmit === 'function') {
          el.form.requestSubmit();
        }
        break;
      }

      default:
        throw new Error(`Loại hành động không được hỗ trợ: ${action.type}`);
    }
  }

  function abort() {
    activeSignal.aborted = true;
    if (activeDelayTimer !== null) {
      clearTimeout(activeDelayTimer);
      activeDelayTimer = null;
    }
    WAR.hud.hideHud();
  }

  WAR.replayer = {
    executeStep,
    abort,
  };
})(window);
