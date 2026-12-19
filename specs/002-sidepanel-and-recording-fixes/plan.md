# Implementation Plan: Mở trên Thanh bên (Side Panel), Sửa nút Dừng trên trang và Cải thiện Ghi thao tác

**Branch**: `002-sidepanel-and-recording-fixes` | **Date**: 2026-12-19 | **Spec**: [spec.md](file:///d:/Code/extensions/record-reaction-extension/specs/002-sidepanel-and-recording-fixes/spec.md)

**Input**: Feature specification from `/specs/002-sidepanel-and-recording-fixes/spec.md`

## Summary

Upgrade the existing Manifest V3 extension to: (1) open in the browser **Side Panel** (`chrome.sidePanel`) with responsive UI sharing `popup/popup.html`, (2) fix the in-page floating HUD **Stop** button (`REQUEST_STOP`) so stopping a recording from the page flushes pending inputs, saves the flow, and syncs live to the Side Panel, and (3) harden `content/recorder.js` and `background/service-worker.js` with synchronous input flushing, interactive ancestor resolution (`closest`), and serialized state mutations to eliminate dropped or out-of-order steps.

## Technical Context

**Language/Version**: Vanilla JavaScript (ES6+), HTML5, CSS3 (Chrome Extension Manifest V3)

**Primary Dependencies**: Chrome Extension APIs (`chrome.sidePanel`, `chrome.storage`, `chrome.tabs`, `chrome.runtime`, `chrome.scripting`)

**Storage**: `chrome.storage.local` (saved flows + `onChanged` reactivity), `chrome.storage.session` (active execution state)

**Testing**: Manual end-to-end verification in Chromium (`chrome://extensions` Load unpacked) against `test-page/index.html`

**Target Platform**: Chromium-based desktop browsers supporting `chrome.sidePanel` (Chrome 114+, Edge)

**Project Type**: Browser Extension (Chrome MV3)

**Performance Goals**: Zero dropped input steps on <150ms type-to-click sequences; instant Side Panel UI sync on HUD Stop

**Constraints**: Zero build step; single shared UI (`popup/popup.html`) adapting cleanly to both Side Panel and Popup widths

**Scale/Scope**: Targeted upgrade to existing extension files (`manifest.json`, `background/service-worker.js`, `content/recorder.js`, `content/hud.js`, `content/selector.js`, `popup/popup.css`, `popup/popup.js`, `test-page/index.html`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is an unconfigured template with no active project gates. No violations.

## Project Structure

### Documentation (this feature)

```text
specs/002-sidepanel-and-recording-fixes/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── quickstart.md        # Phase 1 output
└── contracts/
    └── sidepanel-and-recording-contract.md
```

### Source Code (repository root — existing files updated)

```text
manifest.json                 # Add "sidePanel" permission and "side_panel.default_path"
background/service-worker.js  # Set openPanelOnActionClick, fix REQUEST_STOP save, add enqueueStateOp
content/hud.js                # Flush pending inputs before sending REQUEST_STOP
content/recorder.js           # Input flush, deduplication, interactive ancestor click resolution, pagehide flush
content/selector.js           # Improved CSS selector attributes (type/role/placeholder) & visible element preference
popup/popup.css               # Responsive width for Side Panel + Popup
popup/popup.js                # chrome.storage.onChanged listener for live flow list sync
test-page/index.html          # Add button with inner <span>/icon to test interactive ancestor recording
```

**Structure Decision**: Reuse the existing flat MV3 extension structure and `popup/*` UI for Side Panel to avoid duplicating HTML/CSS/JS.

## Complexity Tracking

> No constitution violations to justify.
