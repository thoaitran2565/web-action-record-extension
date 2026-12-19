# Research & Technical Decisions: Web Action Recorder Extension

**Feature**: `001-web-action-recorder` | **Date**: 2026-12-19

## 1. Extension Platform & Build Architecture

- **Decision**: Chrome Extension **Manifest V3 (MV3)** using **Vanilla JavaScript (ES6+)**, HTML5, and CSS3 with zero build step.
- **Rationale**:
  - Compatible with all Chromium-based browsers (Google Chrome, Microsoft Edge, Brave, Arc).
  - Zero-build architecture allows loading the extension directly via `chrome://extensions` ("Load unpacked") without requiring Node.js, bundlers, or compilation steps.
  - Keeps code transparent, lightweight, and fast to iterate and debug.
- **Alternatives Considered**:
  - *TypeScript + Vite/Webpack*: Adds build tooling complexity and requires Node.js in the environment; unnecessary for the scope of a focused MV3 extension.
  - *Manifest V2*: Deprecated by Chrome Web Store and modern Chromium versions.

## 2. State Management Across Page Navigations & MV3 Lifecycle

- **Decision**: Centralize session state in the **Background Service Worker** (`background/service-worker.js`) backed by `chrome.storage.session` for active runtime state and `chrome.storage.local` for persisted flows.
- **Rationale**:
  - Content scripts are destroyed whenever the user clicks a link or submits a form that navigates to a new page.
  - MV3 Service Workers can go idle after ~30 seconds of inactivity; persisting active session state (`status`, `flowId`, `currentStepIndex`, `currentLoop`, `targetLoops`, `tabId`) in `chrome.storage.session` ensures state survives both page navigations and service worker suspension.
  - On every page load, the injected content script queries the Service Worker (`GET_TAB_STATE`) to seamlessly resume recording or continue replaying from `currentStepIndex`.
- **Alternatives Considered**:
  - *Content-script-only state*: Fails immediately on any page navigation or reload.
  - *In-memory service worker variables only*: Lost if MV3 terminates the idle service worker during long waits or loops.

## 3. Element Identification & Resilient Replay

- **Decision**: Capture a **multi-strategy element locator** for each DOM interaction and wait for element readiness with `MutationObserver` + polling before executing each step.
- **Rationale**:
  - Single selectors (like brittle nth-child CSS paths) break easily when dynamic classes change.
  - Priority order for element resolution:
    1. Stable `#id` (excluding obviously generated/random IDs if needed, or tried first with fallback)
    2. Semantic attributes: `[data-testid]`, `[data-test]`, `[aria-label]`, `[name]`
    3. Unique CSS selector path
    4. Fallback XPath
  - Waiting up to a configurable timeout (default `10000ms`) for the element to appear in DOM and be interactable handles SPA rendering delays and network latency.
- **Alternatives Considered**:
  - *Coordinate-based clicking (`x, y`)*: Breaks on different screen sizes, window resizes, or responsive layouts.
  - *Single CSS selector*: Fails on dynamic attributes or slight DOM shifts.

## 4. Event Simulation for Modern Web Frameworks

- **Decision**: Dispatch native-compatible DOM events and use native property setters for form inputs.
- **Rationale**:
  - Frameworks like React, Vue, and Angular override element value setters and listen to `input`/`change` events. Setting `el.value = ...` directly does not trigger React state updates.
  - Using `Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value)` (and similarly for `HTMLTextAreaElement`, `HTMLSelectElement`) followed by `new Event('input', { bubbles: true })` and `new Event('change', { bubbles: true })` ensures compatibility across both vanilla HTML and modern SPAs.
- **Alternatives Considered**:
  - *`chrome.debugger` CDP trusted events*: Requires the intrusive "started debugging this browser" banner and broad debugger permissions. DOM event simulation covers standard web forms and buttons cleanly without the debugger banner.

## 5. Loop Replay & Popup UX

- **Decision**: Support `once`, `count` (N >= 1), and `infinite` replay modes coordinated by the Service Worker, paired with an optional lightweight **in-page floating status HUD** during active recording/replay.
- **Rationale**:
  - Extension popups automatically close whenever the user clicks inside the web page.
  - An in-page floating indicator (rendered inside a Shadow DOM container so page CSS does not interfere) lets the user see "Recording (N steps)" or "Replaying: Loop 2/5 · Step 3/8" and click "Stop" directly on the page without reopening the popup.
- **Alternatives Considered**:
  - *Popup-only UI*: User loses visibility and quick-stop access as soon as they interact with the page.
  - *Side Panel API*: Good alternative, but a Shadow DOM floating pill is immediately visible on the active tab without taking horizontal viewport space.
