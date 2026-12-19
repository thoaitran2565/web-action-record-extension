# Implementation Plan: Tiện ích Ghi và Phát lại Hành động trên Web (Web Action Recorder)

**Branch**: `001-web-action-recorder` | **Date**: 2026-12-19 | **Spec**: [spec.md](file:///d:/Code/extensions/record-reaction-extension/specs/001-web-action-recorder/spec.md)

**Input**: Feature specification from `/specs/001-web-action-recorder/spec.md`

## Summary

Build a Chrome Extension (Manifest V3) in zero-build Vanilla JavaScript (ES6+), HTML5, and CSS3 that records user interactions on web pages (clicks, text inputs, selects, key presses, scrolling, navigation) and replays them either **once** or in a **configurable loop** (fixed N iterations or infinite until stopped). Active session state is coordinated by the Background Service Worker and persisted in `chrome.storage.session` to survive page navigations and MV3 worker suspension, while saved flows reside in `chrome.storage.local`.

## Technical Context

**Language/Version**: Vanilla JavaScript (ES6+), HTML5, CSS3 (Manifest V3)

**Primary Dependencies**: None (zero external runtime or build dependencies; native Web & Chrome Extension APIs only: `chrome.storage`, `chrome.tabs`, `chrome.runtime`, `chrome.scripting`)

**Storage**: `chrome.storage.local` (persisted flows & default replay config), `chrome.storage.session` (active execution state across page navigations)

**Testing**: Manual end-to-end verification in Chromium (`chrome://extensions` Load unpacked) against a local test fixture page + browser automation validation

**Target Platform**: Chromium-based desktop browsers (Google Chrome, Microsoft Edge, Brave) supporting Manifest V3

**Project Type**: Browser Extension (Chrome MV3)

**Performance Goals**: Start/Stop response < 0.5s; negligible DOM overhead while idle; accurate step timing and loop transitions

**Constraints**: Zero build step (must load directly as unpacked extension); Shadow DOM isolation for in-page floating HUD; safe handling of restricted `chrome://` / `edge://` pages; immediate abort on user Stop or tab close

**Scale/Scope**: Single-user local browser storage; tens of saved flows with dozens to hundreds of steps per flow

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is currently an unconfigured template with no active project-specific gates or constraints. No violations detected. Post-design check: architecture remains minimal, modular, and self-contained with zero unnecessary dependencies.

## Project Structure

### Documentation (this feature)

```text
specs/001-web-action-recorder/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── messaging-contract.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
manifest.json                 # Chrome Extension Manifest V3 configuration
icons/                        # Extension icons (16, 48, 128 px)
shared/
├── constants.js              # Message types, action types, default config values
└── storage.js                # Helpers for chrome.storage.local & chrome.storage.session
background/
└── service-worker.js         # Central state machine, navigation/tab lifecycle, loop coordinator
content/
├── selector.js               # Multi-strategy ElementLocator generator & resolver + waitForElement
├── hud.js                    # Shadow DOM floating status pill & quick-stop button
├── recorder.js               # DOM event capture (click, input, select, keydown, scroll)
├── replayer.js               # DOM event simulation & step execution engine
└── index.js                  # Content script entrypoint, state sync on load & message router
popup/
├── popup.html                # Extension popup markup
├── popup.css                 # Extension popup styles
└── popup.js                  # Popup UI controller (record, replay once/loop, flow management)
test-page/
└── index.html                # Local HTML fixture for testing forms, buttons, dynamic elements, navigation
```

**Structure Decision**: Flat, zero-build Chrome Extension MV3 layout at the repository root so the root directory can be loaded directly via `chrome://extensions` ("Load unpacked") without a build step, while cleanly separating shared utilities, background service worker, content scripts, and popup UI.

## Complexity Tracking

> No constitution violations to justify.
