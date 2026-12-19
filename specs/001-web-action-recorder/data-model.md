# Data Model: Web Action Recorder Extension

**Feature**: `001-web-action-recorder` | **Date**: 2026-12-19

## Entities

### 1. `ActionFlow` (Kịch bản thao tác)

Represents a saved sequence of recorded web actions. Stored in `chrome.storage.local` under key `flows` (array or map by `id`).

| Field | Type | Required | Validation / Constraints | Description |
|-------|------|----------|--------------------------|-------------|
| `id` | `string` | Yes | Unique UUID/timestamp ID | Unique identifier for the flow |
| `name` | `string` | Yes | Non-empty string, max 100 chars | User-friendly name of the flow |
| `startUrl` | `string` | Yes | Valid HTTP/HTTPS URL | URL where recording began |
| `actions` | `RecordedAction[]` | Yes | Ordered array (may be empty while recording) | Ordered list of recorded steps |
| `createdAt` | `number` | Yes | Unix timestamp (ms) | Creation time |
| `updatedAt` | `number` | Yes | Unix timestamp (ms) | Last modification time |

### 2. `RecordedAction` (Bước thao tác)

Represents a single user interaction within an `ActionFlow`.

| Field | Type | Required | Validation / Constraints | Description |
|-------|------|----------|--------------------------|-------------|
| `id` | `string` | Yes | Unique ID within flow | Step identifier |
| `type` | `'click' \| 'input' \| 'change' \| 'select' \| 'keydown' \| 'scroll' \| 'navigate'` | Yes | Must be one of supported action types | Type of user interaction |
| `locator` | `ElementLocator \| null` | Conditional | Required for DOM actions; `null` for `scroll` / `navigate` | Multi-strategy target element locator |
| `value` | `string \| { x: number, y: number } \| null` | Conditional | String for `input`/`select`/`keydown`/`navigate`; `{x,y}` for `scroll` | Payload for the action |
| `key` | `string \| null` | Conditional | Required when `type === 'keydown'` (e.g., `'Enter'`, `'Tab'`, `'Escape'`) | Keyboard key name |
| `delayMs` | `number` | Yes | Integer `>= 0`, default `300` | Wait time before executing this step (ms) |
| `url` | `string` | Yes | Page URL where action occurred | Context URL for debugging/display |
| `label` | `string` | No | Human-readable summary (e.g., `Click "Đăng nhập"`) | Display label in UI |

### 3. `ElementLocator` (Thông tin nhận diện phần tử)

Multi-strategy locator stored inside `RecordedAction` to reliably find target elements during replay.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | `string \| null` | No | Element `id` attribute if present |
| `testId` | `string \| null` | No | `data-testid` or `data-test` attribute |
| `ariaLabel` | `string \| null` | No | `aria-label` attribute |
| `name` | `string \| null` | No | `name` attribute (for form controls) |
| `css` | `string` | Yes | Computed unique CSS selector |
| `xpath` | `string` | Yes | Fallback XPath expression |
| `tagName` | `string` | Yes | Lowercase HTML tag name (e.g., `'button'`, `'input'`) |
| `textSnippet` | `string \| null` | No | Trimmed innerText snippet (up to 50 chars) for display/fallback |

### 4. `ReplayConfig` (Cấu hình phát lại)

Configuration for executing a flow.

| Field | Type | Required | Validation / Constraints | Description |
|-------|------|----------|--------------------------|-------------|
| `mode` | `'once' \| 'count' \| 'infinite'` | Yes | Default `'once'` | Replay mode |
| `repeatCount` | `number` | Conditional | Integer `>= 1` when `mode === 'count'` | Target number of loops |
| `loopDelayMs` | `number` | Yes | Integer `>= 0`, default `1000` | Pause duration between loops (ms) |
| `elementTimeoutMs` | `number` | Yes | Integer `>= 1000`, default `10000` | Max wait for element appearance (ms) |
| `speedMultiplier` | `number` | Yes | `0.5 \| 1 \| 2`, default `1` | Replay delay multiplier |

### 5. `ExecutionState` (Trạng thái phiên hoạt động)

Ephemeral runtime state managed by Background Service Worker and persisted in `chrome.storage.session`.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `status` | `'idle' \| 'recording' \| 'replaying' \| 'error'` | Yes | Current extension state |
| `tabId` | `number \| null` | Yes | Active browser tab bound to this session |
| `activeFlowId` | `string \| null` | No | ID of flow being recorded or replayed |
| `recordingBuffer` | `RecordedAction[]` | Yes | Actions captured in the current recording session |
| `recordingStartUrl` | `string \| null` | No | Initial URL when recording started |
| `replayConfig` | `ReplayConfig \| null` | No | Active replay configuration |
| `currentStepIndex` | `number` | Yes | Zero-based index of current step (`0` when idle) |
| `totalSteps` | `number` | Yes | Total steps in active flow |
| `currentLoop` | `number` | Yes | 1-based current loop iteration |
| `errorMessage` | `string \| null` | No | Last error message if `status === 'error'` |

## State Transitions

```text
[idle] ──(START_RECORDING)──> [recording]
[recording] ──(RECORD_ACTION)──> [recording] (appends action to recordingBuffer)
[recording] ──(STOP_RECORDING)──> [idle] (saves or prepares flow for naming)

[idle] ──(START_REPLAY)──> [replaying] (currentLoop = 1, currentStepIndex = 0)
[replaying] ──(STEP_COMPLETED)──> [replaying] (currentStepIndex++)
[replaying] ──(FLOW_END, mode='once')──> [idle]
[replaying] ──(FLOW_END, mode='count' & currentLoop < repeatCount)──> [replaying] (wait loopDelayMs, currentLoop++, currentStepIndex = 0)
[replaying] ──(FLOW_END, mode='count' & currentLoop == repeatCount)──> [idle]
[replaying] ──(FLOW_END, mode='infinite')──> [replaying] (wait loopDelayMs, currentLoop++, currentStepIndex = 0)
[replaying] ──(STOP_REPLAY | TAB_CLOSED)──> [idle]
[replaying] ──(STEP_ERROR)──> [error] (sets errorMessage, stops replay)
[error] ──(CLEAR_ERROR | START_RECORDING | START_REPLAY)──> [idle | recording | replaying]
```
