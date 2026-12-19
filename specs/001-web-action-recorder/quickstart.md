# Quickstart Validation Guide: Web Action Recorder Extension

**Feature**: `001-web-action-recorder` | **Date**: 2026-12-19

## Prerequisites

- Google Chrome, Microsoft Edge, or another Chromium-based browser (Manifest V3 support).
- No Node.js or build tools required (pure Vanilla JS/HTML/CSS extension).

## Installation (Load Unpacked)

1. Open `chrome://extensions` (or `edge://extensions`) in the browser.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select the repository root directory: `d:\Code\extensions\record-reaction-extension`.
4. Pin the **Web Action Recorder** extension icon to the browser toolbar.

## End-to-End Validation Scenarios

### Scenario 1: Record and Replay Once (US1)

1. Navigate to a standard web page with interactive elements (e.g., a search page or local test form).
2. Click the extension icon → click **Bắt đầu ghi** (Start Recording).
3. Perform 3–4 actions on the page: click an input field, type text, click a submit/search button, scroll down.
4. Click **Dừng ghi** (on the floating HUD or in the popup), enter a name (e.g., `Test Search`), and save.
5. Reset/reload the page, open the extension popup, select `Test Search`, choose **1 lần** (Once), and click **Phát** (Play).
6. **Expected**: All recorded steps execute in order with accurate values, and the extension returns to **Sẵn sàng** (Idle) after the final step.

### Scenario 2: Loop Replay & Immediate Stop (US2)

1. Select `Test Search` in the popup.
2. Choose **Vòng lặp** (Loop), set **Số lần lặp** to `3` and **Nghỉ giữa các vòng** to `1000` ms.
3. Click **Phát**.
4. **Expected**: The floating HUD displays `Vòng 1/3`, `Vòng 2/3`, `Vòng 3/3`, executes all steps 3 times, and stops automatically after loop 3.
5. Next, switch to **Lặp vô hạn** (Infinite), click **Phát**, wait until loop 2 begins, and click **Dừng** (Stop).
6. **Expected**: Replay aborts immediately (< 0.5s) and status returns to **Sẵn sàng**.

### Scenario 3: Flow Persistence & Step Editing (US3)

1. Open the saved flow's detail view in the popup.
2. Delete one unnecessary step (e.g., an extra scroll) and adjust a step's delay, then save.
3. Close and reopen the browser completely.
4. Reopen the extension popup.
5. **Expected**: The flow and its edited steps remain persisted in `chrome.storage.local` and replay without the deleted step.

## Reference

- Data structures and state transitions: [data-model.md](file:///d:/Code/extensions/record-reaction-extension/specs/001-web-action-recorder/data-model.md)
- Message types and storage keys: [messaging-contract.md](file:///d:/Code/extensions/record-reaction-extension/specs/001-web-action-recorder/contracts/messaging-contract.md)
