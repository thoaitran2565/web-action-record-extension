# Internal Messaging & Storage Contracts: Web Action Recorder

**Feature**: `001-web-action-recorder` | **Date**: 2026-12-19

## 1. Chrome Runtime Messaging (`chrome.runtime.sendMessage` / `chrome.tabs.sendMessage`)

All internal messages use a JSON envelope:

```json
{
  "type": "MESSAGE_TYPE",
  "payload": {}
}
```

### 1.1 Popup → Background Service Worker

| Message Type | Payload | Response | Description |
|--------------|---------|----------|-------------|
| `GET_STATE` | `{}` | `{ ok: true, state: ExecutionState, flows: ActionFlow[] }` | Fetch current runtime state and all saved flows |
| `START_RECORDING` | `{ tabId: number, url: string }` | `{ ok: boolean, error?: string }` | Start recording on the specified active tab |
| `STOP_RECORDING` | `{ name?: string }` | `{ ok: boolean, flow?: ActionFlow, error?: string }` | Stop recording and save the recorded buffer as a flow |
| `START_REPLAY` | `{ tabId: number, flowId: string, config: ReplayConfig }` | `{ ok: boolean, error?: string }` | Start replaying a flow (once, count, or infinite) on the active tab |
| `STOP_REPLAY` | `{}` | `{ ok: true }` | Immediately abort active replay |
| `SAVE_FLOW` | `{ flow: ActionFlow }` | `{ ok: boolean, flow?: ActionFlow, error?: string }` | Create or update a flow (rename, edit step delays, delete steps) |
| `DELETE_FLOW` | `{ flowId: string }` | `{ ok: boolean }` | Delete a saved flow |
| `CLEAR_ERROR` | `{}` | `{ ok: true }` | Reset `error` state back to `idle` |

### 1.2 Content Script → Background Service Worker

| Message Type | Payload | Response | Description |
|--------------|---------|----------|-------------|
| `GET_TAB_STATE` | `{}` | `{ ok: true, state: ExecutionState, nextAction?: RecordedAction }` | Called on content script initialization to resume recording or replay after navigation |
| `RECORD_ACTION` | `{ action: RecordedAction }` | `{ ok: true, totalRecorded: number }` | Append a newly captured user interaction to `recordingBuffer` |
| `STEP_COMPLETED` | `{ stepIndex: number }` | `{ ok: true, command: 'NEXT_STEP' \| 'LOOP_WAIT' \| 'DONE' \| 'STOPPED', nextAction?: RecordedAction, loopDelayMs?: number }` | Report completion of a replayed step and request next instruction |
| `STEP_ERROR` | `{ stepIndex: number, message: string }` | `{ ok: true }` | Report a replay failure (e.g., element not found within timeout) |
| `REQUEST_STOP` | `{}` | `{ ok: true }` | Sent when user clicks "Stop" on the in-page floating HUD |

### 1.3 Background Service Worker → Content Script (`chrome.tabs.sendMessage`)

| Message Type | Payload | Expected Ack | Description |
|--------------|---------|--------------|-------------|
| `SET_RECORDING_MODE` | `{ active: boolean, count: number }` | `{ ok: true }` | Enable/disable DOM event listeners and update floating HUD |
| `EXECUTE_STEP` | `{ action: RecordedAction, stepIndex: number, totalSteps: number, currentLoop: number, targetLoops: number \| null, timeoutMs: number, speedMultiplier: number }` | `{ ok: true }` | Instruct content script to execute a single action |
| `ABORT_REPLAY` | `{}` | `{ ok: true }` | Cancel any pending element wait or step delay immediately and remove replay HUD |
| `SHOW_HUD` | `{ status: string, detail: string }` | `{ ok: true }` | Update in-page floating status indicator |

### 1.4 Broadcast State Updates (Background → Popup)

| Message Type | Payload | Description |
|--------------|---------|-------------|
| `STATE_UPDATED` | `{ state: ExecutionState }` | Pushed whenever `ExecutionState` changes while Popup is open |

## 2. Storage Schema (`chrome.storage`)

- **`chrome.storage.local`**:
  - `flows`: `ActionFlow[]` — Persisted user flows, ordered by `updatedAt` descending.
  - `defaultReplayConfig`: `ReplayConfig` — Last used replay settings (`mode`, `repeatCount`, `loopDelayMs`).
- **`chrome.storage.session`**:
  - `executionState`: `ExecutionState` — Active session state surviving MV3 service worker sleep and page navigations.
