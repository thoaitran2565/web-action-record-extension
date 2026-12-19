# Quickstart Validation Guide: Side Panel & Recording Fixes

**Feature**: `002-sidepanel-and-recording-fixes` | **Date**: 2026-12-19

## Prerequisites

- Reload the unpacked extension in `chrome://extensions` after applying updates.
- Open `test-page/index.html` via local HTTP server or `http://` / `https://` page.

## Validation Scenarios

### Scenario 1: Open in Side Panel & Live Sync (US2)
1. Click the **Web Action Recorder** extension icon in the browser toolbar.
2. **Expected**: The extension opens in the browser **Side Panel** and stays open while you click and type on the web page.
3. Click **Bắt đầu ghi** in the Side Panel, perform 2 actions on the page.
4. **Expected**: The step counter in the Side Panel updates live (`1 bước`, `2 bước`) without closing.

### Scenario 2: In-Page HUD Stop Saves Flow (US1)
1. While recording (with >= 1 action recorded), click the **Dừng** button on the floating HUD on the web page (not in the Side Panel).
2. **Expected**: Recording stops, the flow is automatically saved with a timestamped name, and it appears immediately in the Side Panel's flow list and selector.

### Scenario 3: Fast Input + Click & Inner Icon Click (US3)
1. Start recording on a page with a text input and a button containing an inner `<span>` or `<svg>`.
2. Type text into the input and **immediately** (< 150ms) click the inner `<span>` of the button (or press `Enter`).
3. Stop recording and replay the flow once.
4. **Expected**: Both the `INPUT` step (with full typed text) and the `CLICK`/`KEYDOWN` step (targeting the parent `<button>`) are recorded in exact order and replay accurately.
