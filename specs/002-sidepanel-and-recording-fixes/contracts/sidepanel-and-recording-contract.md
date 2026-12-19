# Updated Contracts: Side Panel, HUD Stop & Recording Flush

**Feature**: `002-sidepanel-and-recording-fixes` | **Date**: 2026-12-19

## 1. Manifest & Side Panel Contract

- `manifest.json`:
  - `permissions`: includes `"sidePanel"`.
  - `side_panel.default_path`: `"popup/popup.html"`.
- `background/service-worker.js`:
  - Calls `chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })` on startup and `onInstalled` (guarded by `chrome.sidePanel?.setPanelBehavior`).

## 2. Updated Message Semantics

| Message | Sender → Receiver | Behavior |
|---------|-------------------|----------|
| `REQUEST_STOP` | `content/hud.js` → `service-worker.js` | When `status === 'recording'`, saves `recordingBuffer` as a new `ActionFlow` (if non-empty) using default timestamped name and transitions to `idle`. When `status === 'replaying'`, aborts replay and transitions to `idle`. |
| `RECORD_ACTION` | `content/recorder.js` → `service-worker.js` | Processed through serialized `enqueueStateOp` queue so rapid `INPUT` (flushed) + `CLICK` sequences never drop steps. |

## 3. Storage Reactivity Contract

- `popup/popup.js` subscribes to `chrome.storage.onChanged` for `areaName === 'local'` and key `flows`, updating `flows` state and re-rendering the flow selector and list automatically whenever a flow is saved from the in-page HUD.
