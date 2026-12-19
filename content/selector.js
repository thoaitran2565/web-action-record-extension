(function (root) {
  'use strict';

  const WAR = (root.__WAR__ = root.__WAR__ || {});

  function cssEscape(value) {
    if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
      return CSS.escape(value);
    }
    return String(value).replace(/([^\w-])/g, '\\$1');
  }

  function isUniqueSelector(selector) {
    try {
      return document.querySelectorAll(selector).length === 1;
    } catch (_) {
      return false;
    }
  }

  function computeCssSelector(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return '';
    if (el.id) {
      const byId = `#${cssEscape(el.id)}`;
      if (isUniqueSelector(byId)) return byId;
    }

    const parts = [];
    let current = el;
    while (current && current.nodeType === Node.ELEMENT_NODE && current !== document.documentElement) {
      let part = current.tagName.toLowerCase();
      if (current.id) {
        part = `#${cssEscape(current.id)}`;
        parts.unshift(part);
        break;
      }

      if (part === 'input' && current.getAttribute('type')) {
        part += `[type="${cssEscape(current.getAttribute('type'))}"]`;
      } else if (current.getAttribute('role')) {
        part += `[role="${cssEscape(current.getAttribute('role'))}"]`;
      }

      const parent = current.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter(
          (child) => child.tagName === current.tagName
        );
        if (siblings.length > 1) {
          const index = siblings.indexOf(current) + 1;
          part += `:nth-of-type(${index})`;
        }
      }

      parts.unshift(part);
      const candidate = parts.join(' > ');
      if (isUniqueSelector(candidate)) {
        return candidate;
      }
      current = parent;
    }

    return parts.join(' > ');
  }

  function computeXPath(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return '';
    if (el.id) {
      return `//*[@id="${el.id.replace(/"/g, '\\"')}"]`;
    }
    const segments = [];
    let current = el;
    while (current && current.nodeType === Node.ELEMENT_NODE) {
      let index = 1;
      let sibling = current.previousElementSibling;
      while (sibling) {
        if (sibling.tagName === current.tagName) {
          index += 1;
        }
        sibling = sibling.previousElementSibling;
      }
      const tag = current.tagName.toLowerCase();
      segments.unshift(`${tag}[${index}]`);
      current = current.parentElement;
    }
    return `/${segments.join('/')}`;
  }

  function generateLocator(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return null;
    const rawText = (el.innerText || el.value || el.getAttribute('placeholder') || '').trim();
    const textSnippet = rawText ? rawText.replace(/\s+/g, ' ').slice(0, 50) : null;

    return {
      id: el.id || null,
      testId: el.getAttribute('data-testid') || el.getAttribute('data-test') || null,
      ariaLabel: el.getAttribute('aria-label') || null,
      name: el.getAttribute('name') || null,
      css: computeCssSelector(el),
      xpath: computeXPath(el),
      tagName: el.tagName.toLowerCase(),
      textSnippet,
    };
  }

  function queryByXPath(xpath) {
    if (!xpath) return null;
    try {
      const result = document.evaluate(
        xpath,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
      );
      return result.singleNodeValue;
    } catch (_) {
      return null;
    }
  }

  function resolveElement(locator) {
    if (!locator) return null;

    const candidates = [];
    if (locator.id) candidates.push(`#${cssEscape(locator.id)}`);
    if (locator.testId) {
      candidates.push(`[data-testid="${cssEscape(locator.testId)}"]`);
      candidates.push(`[data-test="${cssEscape(locator.testId)}"]`);
    }
    if (locator.ariaLabel) {
      candidates.push(`${locator.tagName}[aria-label="${locator.ariaLabel.replace(/"/g, '\\"')}"]`);
    }
    if (locator.name) {
      candidates.push(`${locator.tagName}[name="${locator.name.replace(/"/g, '\\"')}"]`);
    }
    if (locator.css) candidates.push(locator.css);

    for (const selector of candidates) {
      try {
        const matches = document.querySelectorAll(selector);
        if (matches.length > 0) {
          const visibleMatch = Array.from(matches).find((m) => isElementVisible(m));
          return visibleMatch || matches[0];
        }
      } catch (_) {
        // Continue to next strategy
      }
    }

    if (locator.xpath) {
      const byXpath = queryByXPath(locator.xpath);
      if (byXpath) return byXpath;
    }

    return null;
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return true;
  }

  function waitForElement(locator, timeoutMs = 10000, signal = { aborted: false }) {
    return new Promise((resolve, reject) => {
      if (signal.aborted) {
        reject(new Error('ABORTED'));
        return;
      }

      const immediate = resolveElement(locator);
      if (immediate && isElementVisible(immediate)) {
        resolve(immediate);
        return;
      }

      let settled = false;
      let observer = null;
      let pollTimer = null;
      let timeoutTimer = null;

      const cleanup = () => {
        if (observer) observer.disconnect();
        if (pollTimer) clearInterval(pollTimer);
        if (timeoutTimer) clearTimeout(timeoutTimer);
      };

      const check = () => {
        if (settled) return;
        if (signal.aborted) {
          settled = true;
          cleanup();
          reject(new Error('ABORTED'));
          return;
        }
        const el = resolveElement(locator);
        if (el && isElementVisible(el)) {
          settled = true;
          cleanup();
          resolve(el);
        }
      };

      observer = new MutationObserver(check);
      observer.observe(document.documentElement || document.body, {
        childList: true,
        subtree: true,
        attributes: true,
      });

      pollTimer = setInterval(check, 150);

      timeoutTimer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        const desc = locator.textSnippet || locator.id || locator.css || locator.tagName;
        reject(new Error(`Không tìm thấy phần tử "${desc}" sau ${Math.round(timeoutMs / 1000)}s.`));
      }, timeoutMs);
    });
  }

  WAR.selector = {
    generateLocator,
    resolveElement,
    waitForElement,
  };
})(window);
