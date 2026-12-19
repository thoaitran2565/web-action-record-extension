# Research & Technical Decisions: Side Panel, HUD Stop Fix & Recording Improvements

**Feature**: `002-sidepanel-and-recording-fixes` | **Date**: 2026-12-19

## 1. Browser Side Panel Integration (`chrome.sidePanel`)

- **Decision**: Enable the Chrome `sidePanel` API (`"sidePanel"` permission + `"side_panel": { "default_path": "popup/popup.html" }` in `manifest.json`) and configure `chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })` in `background/service-worker.js`.
- **Rationale**:
  - Reuses the existing `popup/popup.html`, `popup/popup.css`, and `popup/popup.js` UI with responsive layout (`min-width: 320px; width: 100%`) so both Side Panel and Popup share one codebase.
  - Opening the Side Panel on toolbar icon click keeps the extension UI docked beside the web page while the user clicks, types, and navigates during recording and replay.
- **Alternatives Considered**:
  - *Separate `sidepanel.html` duplicate*: Doubles maintenance for UI and state binding; unnecessary when CSS adapts cleanly to both container widths.

## 2. Saving Recorded Flows from the In-Page HUD Stop Button

- **Decision**: Unify `REQUEST_STOP` (from `content/hud.js`) with `STOP_RECORDING` when `state.status === 'recording'`, flush pending inputs in `content/hud.js` before sending `REQUEST_STOP`, and listen to `chrome.storage.onChanged` in `popup/popup.js` for real-time flow list updates.
- **Rationale**:
  - Previously, `REQUEST_STOP` called `stopActiveSession()`, which cleared `executionState` without saving `recordingBuffer`.
  - Flushing pending inputs before stopping ensures the last typed characters are never lost.
  - Subscribing to `chrome.storage.onChanged` (`flows` key) in `popup/popup.js` guarantees the Side Panel immediately displays the newly saved flow.

## 3. Recording Reliability & Race-Condition Elimination

- **Decision**:
  1. **Input Flush Mechanism (`content/recorder.js`)**: Replace isolated `setTimeout` timers with a `pendingInputs` map and a synchronous `flushPendingInputs()` invoked before `click`, `change`, `keydown`, `stop()`, and `pagehide`/`beforeunload`, plus deduplication when an element's value hasn't changed since the last emitted `INPUT`.
  2. **Interactive Ancestor Resolution (`content/recorder.js`)**: Resolve `e.target.closest('button, a, [role="button"], [role="link"], [role="menuitem"], [role="tab"], input, select, textarea, label')` for `click` events so clicking an inner `<span>` or `<svg>` records the actual interactive control.
  3. **Serialized State Queue (`background/service-worker.js`)**: Wrap `RECORD_ACTION`, `STOP_RECORDING`, and `REQUEST_STOP` storage read-modify-write operations in a promise queue (`enqueueStateOp`) to prevent concurrent `RECORD_ACTION` messages (e.g., flushed `INPUT` + `CLICK`) from overwriting each other in `chrome.storage.session`.
- **Rationale**:
  - Eliminates the two most common causes of broken recordings: lost/out-of-order inputs on fast form submission and brittle selectors targeting decorative child nodes.
