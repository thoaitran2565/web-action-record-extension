# Quickstart Validation Guide: Git README

**Feature**: `003-git-readme` | **Date**: 2026-12-20

## Validation Checks

1. **File Presence**: Confirm `README.md` exists at the repository root (`d:\Code\extensions\record-reaction-extension\README.md`).
2. **Path Accuracy**: Verify every file and directory path mentioned in `README.md` (`manifest.json`, `background/service-worker.js`, `content/`, `popup/`, `shared/`, `icons/`, `test-page/index.html`) exists in the repository.
3. **Feature Coverage**: Confirm `README.md` documents:
   - Extension overview and installation (`chrome://extensions` Load unpacked)
   - Recording and in-page HUD Stop auto-save
   - Side Panel usage
   - Replay modes (`once`, `count`, `infinite`)
   - Flow management (rename, edit delay, delete step, delete flow)
   - Browser requirements and restricted-URL limitations
4. **Markdown Rendering**: Confirm clean GFM formatting (valid headings, code blocks, lists, and tables with no broken relative links).
