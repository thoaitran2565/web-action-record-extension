---

description: "Task list for Side Panel, HUD Stop Fix, and Recording Improvements"
---

# Tasks: Mở trên Thanh bên, Sửa nút Dừng trên trang và Cải thiện Ghi thao tác

**Input**: Design documents from `/specs/002-sidepanel-and-recording-fixes/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `contracts/sidepanel-and-recording-contract.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story (`US1`, `US2`, `US3`) to enable independent implementation and verification.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)

---

## Phase 1: Foundational Serialization (Blocking Prerequisites)

**Purpose**: Prevent concurrent `RECORD_ACTION` / `STOP_RECORDING` / `REQUEST_STOP` race conditions in the Background Service Worker

- [X] T001 Add serialized promise queue (`enqueueStateOp`) for state-mutating operations (`RECORD_ACTION`, `STOP_RECORDING`, `REQUEST_STOP`, `STEP_COMPLETED`) in `background/service-worker.js`

---

## Phase 2: User Story 1 - Sửa nút Dừng trên trang web để lưu kịch bản đang ghi (Priority: P1)

**Goal**: Clicking "Dừng" on the in-page floating HUD during recording flushes pending inputs, saves the recorded flow to `chrome.storage.local`, and updates the Side Panel / Popup immediately.

**Independent Test**: Record 2+ actions on `test-page/index.html`, click "Dừng" on the floating HUD on the page, and verify the new flow is saved and appears in the Side Panel's flow list.

- [X] T002 [P] [US1] Flush pending inputs via `WAR.recorder?.flushPendingInputs?.()` before sending `REQUEST_STOP` in `content/hud.js`
- [X] T003 [US1] Extract shared `stopAndSaveRecording(options)` helper and update `REQUEST_STOP` in `background/service-worker.js` to save `recordingBuffer` (if non-empty) when `status === 'recording'` and abort replay when `status === 'replaying'`
- [X] T004 [P] [US1] Subscribe to `chrome.storage.onChanged` (`areaName === 'local'`, key `flows`) in `popup/popup.js` so flows saved from the in-page HUD appear immediately in the UI

---

## Phase 3: User Story 2 - Mở và sử dụng tiện ích ở Thanh bên (Side Panel) (Priority: P1)

**Goal**: Open the extension in the browser Side Panel when clicking the toolbar icon, keep it open while interacting with the web page, and adapt the UI layout cleanly for both Side Panel and Popup.

**Independent Test**: Click the extension toolbar icon; verify it opens in the browser Side Panel, stays open while clicking/typing on `test-page/index.html`, and updates recorded step count live.

- [X] T005 [P] [US2] Add `"sidePanel"` permission and `"side_panel": { "default_path": "popup/popup.html" }` in `manifest.json`
- [X] T006 [P] [US2] Configure `chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })` on startup and `chrome.runtime.onInstalled` in `background/service-worker.js`
- [X] T007 [P] [US2] Update layout styles (`width: 100%; min-width: 320px;`) for responsive Side Panel and Popup rendering in `popup/popup.css`

---

## Phase 4: User Story 3 - Cải thiện độ chính xác và độ tin cậy khi ghi thao tác (Priority: P1)

**Goal**: Eliminate dropped or mis-targeted steps during fast typing + clicking, inner-icon clicks, and page navigation.

**Independent Test**: Type into an input and click a button containing an inner `<span>` within 150ms, then replay once and verify both the typed text and button click execute accurately in order.

- [X] T008 [US3] Implement `pendingInputs` map with synchronous `flushPendingInputs()`, input deduplication, `pagehide`/`beforeunload` flush, and `resolveInteractiveTarget()` (`closest(...)` for `button, a, [role="button"], [role="link"], [role="menuitem"], [role="tab"], input, select, textarea, label`) in `content/recorder.js`
- [X] T009 [P] [US3] Enhance CSS selector generation (`type`, `placeholder`, `role` attributes when `id` is absent) and prefer visible elements in `resolveElement` in `content/selector.js`

---

## Phase 5: Polish & Validation

**Purpose**: Update test fixture and verify all scenarios

- [X] T010 [P] Add a button with nested `<span>` / SVG icon to `test-page/index.html` for testing interactive ancestor click recording
- [X] T011 Validate `manifest.json` and all updated files, then verify Scenarios 1–3 per `specs/002-sidepanel-and-recording-fixes/quickstart.md`

---

## Dependencies & Execution Order

- **Phase 1 (`T001`)**: Must be completed before `T003` so `REQUEST_STOP` and `RECORD_ACTION` execute serially.
- **Phase 2 (`T002`–`T004`)**, **Phase 3 (`T005`–`T007`)**, and **Phase 4 (`T008`–`T009`)**: Can be implemented in parallel across different files (`content/hud.js`, `manifest.json`, `popup/popup.css`, `popup/popup.js`, `content/recorder.js`, `content/selector.js`), with `background/service-worker.js` edits (`T001`, `T003`, `T006`) applied together cleanly.
- **Phase 5 (`T010`–`T011`)**: Runs after Phases 1–4.
