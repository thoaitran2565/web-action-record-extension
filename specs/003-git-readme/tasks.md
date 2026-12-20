---

description: "Task list for Git Repository README"
---

# Tasks: Tài liệu README cho Kho lưu trữ Git của Dự án

**Input**: Design documents from `/specs/003-git-readme/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story (`US1`, `US2`, `US3`) to build and verify `README.md` at the repository root.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)

---

## Phase 1: User Story 1 - Giới thiệu, Tính năng & Cài đặt nhanh (Priority: P1) 🎯 MVP

**Goal**: Create `README.md` at the repository root with project overview, full feature summary, browser requirements, and step-by-step unpacked installation instructions.

**Independent Test**: Follow the installation section in `README.md` from scratch on a Chromium browser and open the extension Side Panel.

- [X] T001 [US1] Create `README.md` with project title, overview, implemented features list, browser requirements (Chromium MV3 + Side Panel), and step-by-step installation guide (`chrome://extensions` Load unpacked) in `README.md`

---

## Phase 2: User Story 2 - Hướng dẫn sử dụng & Giới hạn phạm vi (Priority: P2)

**Goal**: Document step-by-step usage for recording, auto-save via the in-page HUD Stop button, replaying (`1 lần`, `Lặp N lần`, `Lặp vô hạn`), managing/editing flows, and known limitations.

**Independent Test**: Follow the usage guide in `README.md` to record a flow, stop via the floating HUD, replay in loop mode, and edit/delete a step.

- [X] T002 [US2] Add detailed usage instructions (Ghi thao tác, Dừng & Lưu từ HUD/Side Panel, Phát lại 1 lần & vòng lặp, Quản lý/Chỉnh sửa kịch bản) and scope limitations (`chrome://`, `edge://`, Chrome Web Store, CAPTCHA) to `README.md`

---

## Phase 3: User Story 3 - Cấu trúc dự án & Kiểm thử (Priority: P3)

**Goal**: Document the exact repository directory tree, module responsibilities, and how to test using `test-page/index.html`.

**Independent Test**: Verify every file path in the project structure section exists and open `test-page/index.html` per the testing instructions.

- [X] T003 [US3] Add verified project directory structure (`manifest.json`, `background/`, `content/`, `popup/`, `shared/`, `icons/`, `test-page/`) and quick testing guide (`test-page/index.html`) to `README.md`

---

## Phase 4: Polish & Validation

**Purpose**: Verify path accuracy, feature completeness, and Markdown formatting

- [X] T004 Validate all file paths referenced in `README.md` against the repository and verify checklist criteria in `specs/003-git-readme/quickstart.md`

---

## Dependencies & Execution Order

- `T001` → `T002` → `T003` sequentially edit `README.md` (can be authored cleanly in one cohesive pass during implementation), followed by `T004` validation.
