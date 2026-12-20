# Research & Structure Decisions: Git Repository README

**Feature**: `003-git-readme` | **Date**: 2026-12-20

## 1. Document Format & Language

- **Decision**: Author `README.md` at the repository root in **Vietnamese** using **GitHub Flavored Markdown (GFM)**.
- **Rationale**:
  - Matches the extension UI (`popup/popup.html`, `content/hud.js`), `manifest.json` description, and all project specifications.
  - GFM renders cleanly on GitHub, GitLab, Gitea, and local IDE Markdown previewers.
- **Alternatives Considered**:
  - *English-only README*: Creates a language mismatch with the Vietnamese UI labels referenced in usage instructions.

## 2. Content Outline & Accuracy Verification

- **Decision**: Organize `README.md` into clear, scannable sections aligned strictly with the verified codebase:
  1. **Title & Overview**: `Web Action Recorder` (Chrome Extension Manifest V3, zero-build Vanilla JS).
  2. **Tính năng chính**: Recording (`click`, `input`, `select`, `change`, `keydown`, `scroll`), replay (`1 lần`, `Lặp N lần`, `Lặp vô hạn`), Side Panel (`chrome.sidePanel`), in-page floating HUD with auto-save Stop button, local flow management (`chrome.storage.local`).
  3. **Yêu cầu hệ thống**: Chromium-based browser (Chrome 114+, Edge, Brave) with Manifest V3 and Side Panel support.
  4. **Cài đặt (Load unpacked)**: Step-by-step instructions to clone/download and load via `chrome://extensions`.
  5. **Hướng dẫn sử dụng**: Ghi thao tác, Dừng & Lưu (từ Side Panel hoặc HUD nổi), Phát lại (1 lần / vòng lặp), Quản lý & Chỉnh sửa kịch bản.
  6. **Cấu trúc dự án**: Exact directory tree matching `manifest.json`, `background/`, `content/`, `popup/`, `shared/`, `icons/`, `test-page/`.
  7. **Kiểm thử nhanh**: Using `test-page/index.html`.
  8. **Lưu ý & Giới hạn**: HTTP/HTTPS only; restricted browser pages (`chrome://`, `edge://`, Chrome Web Store) and anti-bot/CAPTCHA protections are out of scope.
- **Rationale**: Directly satisfies User Stories 1, 2, and 3 without inventing unimplemented features or non-existent files.
