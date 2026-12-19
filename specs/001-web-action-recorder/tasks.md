---

description: "Task list for Web Action Recorder Extension"
---

# Tasks: Tiện ích Ghi và Phát lại Hành động trên Web (Web Action Recorder)

**Input**: Design documents from `/specs/001-web-action-recorder/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/messaging-contract.md`, `quickstart.md`

**Tests**: No automated test suite requested in spec; end-to-end validation is performed via local test fixture (`test-page/index.html`) and Chromium unpacked extension per `quickstart.md`.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`)
- Every task includes exact file paths and data-model constraints where applicable

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize Chrome Extension Manifest V3 structure, icons, and local test fixture

- [X] T001 Create Chrome Extension Manifest V3 configuration with permissions (`storage`, `tabs`, `activeTab`, `scripting`), background service worker, popup, and content script declarations in `manifest.json`
- [X] T002 [P] Create extension icons (16x16, 48x48, 128x128 PNG) in `icons/icon16.png`, `icons/icon48.png`, and `icons/icon128.png`
- [X] T003 [P] Create local HTML test fixture page with form inputs, select dropdown, buttons, scrollable area, and navigation link in `test-page/index.html`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core constants, storage layer, element locator, Shadow DOM HUD, and central service worker state machine

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Define message types (`GET_STATE`, `START_RECORDING`, `STOP_RECORDING`, `START_REPLAY`, `STOP_REPLAY`, `SAVE_FLOW`, `DELETE_FLOW`, `CLEAR_ERROR`, `GET_TAB_STATE`, `RECORD_ACTION`, `STEP_COMPLETED`, `STEP_ERROR`, `REQUEST_STOP`, `SET_RECORDING_MODE`, `EXECUTE_STEP`, `ABORT_REPLAY`, `SHOW_HUD`, `STATE_UPDATED`), action types (`click`, `input`, `change`, `select`, `keydown`, `scroll`, `navigate`), and default `ReplayConfig` values (`mode: 'once'`, `repeatCount: 1`, `loopDelayMs: 1000`, `elementTimeoutMs: 10000`, `speedMultiplier: 1`) in `shared/constants.js`
- [X] T005 [P] Implement `chrome.storage.local` (`flows`, `defaultReplayConfig`) and `chrome.storage.session` (`executionState`) read/write helpers with `ActionFlow` validation (`id` required, `name` non-empty max 100 chars, `startUrl` valid HTTP/HTTPS URL, `actions` ordered array, `createdAt`/`updatedAt` timestamps) in `shared/storage.js`
- [X] T006 [P] Implement multi-strategy `ElementLocator` generator (`id`, `testId`, `ariaLabel`, `name`, unique `css`, fallback `xpath`, `tagName`, `textSnippet` up to 50 chars) and `resolveElement` / `waitForElement` (`MutationObserver` + polling up to `elementTimeoutMs`) in `content/selector.js`
- [X] T007 [P] Implement Shadow DOM floating status HUD (`showHud`, `updateHud`, `hideHud`) with quick-stop button dispatching `REQUEST_STOP` in `content/hud.js`
- [X] T008 Implement base Background Service Worker state machine (`idle`, `recording`, `replaying`, `error`), `chrome.storage.session` hydration on startup, `tabs.onRemoved` cleanup, and `GET_STATE` / `GET_TAB_STATE` / `CLEAR_ERROR` message handlers in `background/service-worker.js`

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 - Ghi lại và phát lại chuỗi hành động 1 lần (Priority: P1) 🎯 MVP

**Goal**: Record user interactions on a web page (`click`, `input`, `change`, `select`, `keydown`, `scroll`, `navigate`) and replay the recorded sequence once accurately across page navigations, with immediate Stop support.

**Independent Test**: Open `test-page/index.html`, click "Bắt đầu ghi", perform click + input + select + scroll actions, click "Dừng ghi", reload the page, and click "Phát" in `once` mode; verify all steps execute in order and stop automatically after the final step.

### Implementation for User Story 1

- [X] T009 [P] [US1] Implement DOM event recorder capturing `click`, `input`/`change`, `select`, `keydown` (special keys `Enter`, `Tab`, `Escape`), and debounced `scroll` with relative `delayMs` (`>= 0`, default `300`) and human-readable `label` in `content/recorder.js`
- [X] T010 [P] [US1] Implement DOM action replayer using native property setters (`HTMLInputElement`/`HTMLTextAreaElement`/`HTMLSelectElement`) and event dispatching (`mousedown`, `mouseup`, `click`, `input`, `change`, `keydown`, `window.scrollTo`), cancellable step `delayMs`, and element-not-found `STEP_ERROR` reporting in `content/replayer.js`
- [X] T011 [US1] Implement content script entrypoint that calls `GET_TAB_STATE` on load to resume recording or replay after navigation and routes `SET_RECORDING_MODE`, `EXECUTE_STEP`, `ABORT_REPLAY`, and `SHOW_HUD` messages in `content/index.js`
- [X] T012 [US1] Add `START_RECORDING`, `RECORD_ACTION`, `STOP_RECORDING`, `START_REPLAY` (`mode: 'once'`), `STEP_COMPLETED`, `STEP_ERROR`, `STOP_REPLAY`, and `REQUEST_STOP` handlers plus `STATE_UPDATED` broadcasting in `background/service-worker.js`
- [X] T013 [P] [US1] Create extension popup HTML structure with status badge, Record/Stop controls, flow selector, Play Once button, and error banner in `popup/popup.html`
- [X] T014 [P] [US1] Create extension popup CSS styling for status indicators, buttons, and compact layout in `popup/popup.css`
- [X] T015 [US1] Implement popup controller for `GET_STATE`, `START_RECORDING`, `STOP_RECORDING`, `START_REPLAY` (`once`), `STOP_REPLAY`, and live `STATE_UPDATED` listener in `popup/popup.js`

**Checkpoint**: User Story 1 (MVP) is complete and independently testable

---

## Phase 4: User Story 2 - Phát lại theo vòng lặp (Priority: P2)

**Goal**: Support replaying any saved flow in a loop — either a fixed count (`repeatCount >= 1`) or `infinite` until the user clicks Stop — with configurable `loopDelayMs` between iterations and live loop/step progress display.

**Independent Test**: Select a saved flow, set mode to `count` with `repeatCount = 3` and `loopDelayMs = 1000`, click "Phát", verify HUD shows `Vòng 1/3` → `Vòng 2/3` → `Vòng 3/3` and stops after loop 3; then test `infinite` mode and click "Dừng" mid-loop to verify immediate abort.

### Implementation for User Story 2

- [X] T016 [US2] Extend `START_REPLAY` and `STEP_COMPLETED` in `background/service-worker.js` to support `mode: 'count'` (`repeatCount >= 1`), `mode: 'infinite'`, cancellable `loopDelayMs` wait between iterations, `currentLoop` tracking, and `defaultReplayConfig` persistence
- [X] T017 [US2] Update `EXECUTE_STEP` / `SHOW_HUD` handling in `content/index.js` and `content/hud.js` to display live loop progress (`Vòng X/N` or `Vòng X · ∞`) and current step index (`Bước Y/Z`) during replay
- [X] T018 [US2] Add loop mode controls (`once`, `count`, `infinite`), `repeatCount` input (validated integer `>= 1`), `loopDelayMs` input (`>= 0`), and live loop progress readout in `popup/popup.html`, `popup/popup.css`, and `popup/popup.js`

**Checkpoint**: User Stories 1 and 2 both work independently

---

## Phase 5: User Story 3 - Quản lý và tinh chỉnh kịch bản đã ghi (Priority: P3)

**Goal**: Allow users to save multiple named flows, inspect recorded steps, rename flows, delete individual steps, adjust per-step `delayMs`, and delete saved flows from local browser storage.

**Independent Test**: Record 2 flows, rename them, close and reopen the browser to verify persistence, open a flow's step list, delete 1 step and edit another step's `delayMs`, save, and replay to confirm the deleted step is skipped.

### Implementation for User Story 3

- [X] T019 [US3] Implement `SAVE_FLOW` (create/update with `name` validation and `updatedAt` timestamp) and `DELETE_FLOW` handlers in `background/service-worker.js`
- [X] T020 [US3] Add saved flows list UI, rename input, flow detail / step editor panel (delete step, edit `delayMs`), and delete flow confirmation in `popup/popup.html` and `popup/popup.css`
- [X] T021 [US3] Implement flow list rendering, rename, step deletion, step `delayMs` editing, and `SAVE_FLOW` / `DELETE_FLOW` actions in `popup/popup.js`

**Checkpoint**: All user stories (US1, US2, US3) are independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Restricted-page safety, navigation edge cases, and end-to-end validation

- [X] T022 [P] Add restricted URL guard (`chrome://`, `edge://`, `about:`, Chrome Web Store) with clear user-facing Vietnamese error messages in `background/service-worker.js` and `popup/popup.js`
- [X] T023 [P] Handle `webNavigation` / `tabs.onUpdated` page-load completion checks before resuming replay on a newly navigated URL in `background/service-worker.js`
- [X] T024 Run full end-to-end validation of Scenarios 1–3 against `test-page/index.html` per `specs/001-web-action-recorder/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS** all user stories
- **User Story 1 (Phase 3, P1)**: Depends on Phase 2 — delivers core MVP
- **User Story 2 (Phase 4, P2)**: Depends on Phase 2 and integrates with US1 replay loop in `service-worker.js`, `hud.js`, and `popup/*`
- **User Story 3 (Phase 5, P3)**: Depends on Phase 2 and extends flow management in `service-worker.js` and `popup/*`
- **Polish (Phase 6)**: Depends on Phases 3–5

### Parallel Opportunities

- **Phase 1**: `T002` (icons) and `T003` (test-page) can run in parallel with or right after `T001`.
- **Phase 2**: `T005` (`storage.js`), `T006` (`selector.js`), and `T007` (`hud.js`) can all run in parallel after `T004` (`constants.js`).
- **Phase 3 (US1)**: `T009` (`recorder.js`), `T010` (`replayer.js`), `T013` (`popup.html`), and `T014` (`popup.css`) can run in parallel.
- **Phase 6**: `T022` and `T023` can run in parallel.

---

## Parallel Example: User Story 1

```text
Parallel batch 1:
- T009 [P] [US1] Implement DOM event recorder in content/recorder.js
- T010 [P] [US1] Implement DOM action replayer in content/replayer.js
- T013 [P] [US1] Create extension popup HTML in popup/popup.html
- T014 [P] [US1] Create extension popup CSS in popup/popup.css

Sequential integration:
- T011 [US1] Content script entrypoint in content/index.js (depends on T009, T010)
- T012 [US1] Background service worker handlers in background/service-worker.js
- T015 [US1] Popup controller in popup/popup.js (depends on T013, T014)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup) + Phase 2 (Foundational).
2. Complete Phase 3 (User Story 1: Record & Replay Once).
3. Load unpacked in Chrome and validate Scenario 1 on `test-page/index.html`.

### Incremental Delivery

1. Setup + Foundational → Core MV3 extension skeleton ready.
2. Add User Story 1 → Record & Replay Once working (MVP).
3. Add User Story 2 → Loop Replay (`count` & `infinite`) with live HUD & Stop.
4. Add User Story 3 → Multi-flow persistence, rename, step editing & deletion.
5. Complete Phase 6 → Restricted page guards, navigation sync, and full `quickstart.md` verification.
