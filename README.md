# learntree（Tree-based AI Learning Platform）

[English](./README.md) | [简体中文](./README.zh-CN.md)

[![ci](https://github.com/IMUskyworld/learntree/actions/workflows/ci.yml/badge.svg)](https://github.com/IMUskyworld/learntree/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-20%2B-green.svg)](https://nodejs.org/)

**Turn the questions that pop up while learning into a tree — AI does exactly one thing: help you break a node apart.**

When learning an unfamiliar field, the difficulty is not a straight line but a tree: "Learn RAG" → "Retrieval" → "How do I evaluate retrieval quality?" → "What is nDCG actually measuring?". Most people keep a flat to-do list, so they cannot see which level they are stuck on, how much they have actually solved, or get help turning a big question into actionable small ones.

learntree's model is simple:

- Root node = your learning goal;
- Intermediate nodes = decomposed sub-questions / concepts;
- Leaf nodes = minimal problems small enough to act on directly;
- **Progress counts leaves**: only solving a leaf visibly moves the tree's progress bar.

![learntree main UI: a "Learn RAG" question tree, leaf-based progress and outline](assets/screenshot.png)

| Principle | How it works |
| --- | --- |
| Pure static | Hand-written HTML/CSS/ES Modules — no build step, zero dependencies, zero bundling. Just `python -m http.server` |
| Local-first | Data lives in browser `localStorage`; JSON export/import moves it anywhere. No accounts, no server, no telemetry |
| AI optional | With no key configured, creating trees / changing status / progress / collapse / search all work; AI Decompose unlocks only when configured |
| AI only decomposes | One node → 3–6 sub-questions with rationale-style hints. Explanations/quizzes/diagnostics are later milestones, not part of the MVP |
| Editable before adopting | AI output opens in a preview dialog: check/uncheck items, edit titles in place, and only write to the tree after confirming |
| Never pretends | Empty list / malformed JSON / all-duplicate output → explicit error stating "your tree was not modified", never silently treated as success |
| Keys stay local | API key only lives in `localStorage` and request headers; exports strip it by default; settings show the full payload to be sent (with the key masked) |

## Quick start

**Online demo**: <https://imuskyworld.github.io/learntree/> (GitHub Pages; fully usable with no key, and data still stays only in your browser)

```powershell
cd learntree
python -m http.server 8080       # then open http://127.0.0.1:8080/
```

> Double-clicking `index.html` does not work — browsers block ES Modules on `file://` pages.
> learntree shows a readable notice (with the command above) instead of a blank page.

After opening, click **Load sample tree** to see a 43-node "Learn RAG" tree.

### Want to try AI decomposition without an API key?

```powershell
python scripts/fake_llm.py --port 8931
```

In Settings fill: base URL `http://127.0.0.1:8931/v1`, model `fake`, any key.
**It returns template items derived from your prompt — it only proves the pipeline works, not real decomposition quality.**

### Connect a real model

Settings → tick "Enable AI decomposition" → fill any OpenAI-compatible endpoint (base URL / model / key).
If that endpoint lacks CORS (most vendors don't enable it), run the bundled local proxy:

```powershell
python scripts/llm_proxy.py --port 8932 --upstream https://api.example.com/v1
# fill the Settings base URL with http://127.0.0.1:8932/v1
```

The proxy strips a duplicated `/v1` when the upstream already ends with `/v1`, and loopback upstreams (e.g. local Ollama on `127.0.0.1`) bypass any system HTTP proxy.

## How to use (30 seconds)

1. **New** → write down what you most want to figure out right now (this becomes the root node);
2. Select a node → **+ Sub-question** to split manually, or **AI Decompose** to get candidates and adopt them after checking;
3. Select a node and press `d` to mark it done (or click a status button); the bottom-right progress counts leaves;
4. Collapse branches you're stuck on (the `−` at the node's bottom-right) to focus on the branch you're working on;
5. Moving machines: **Export** → **Import**;
6. Interface language: click **English / 中文** in the top bar to switch between Chinese and English; the choice is remembered in localStorage.

Shortcuts: `/` search · `Enter` add sub-question · `Tab`/`Shift+Tab` drill down / up to parent · `1/2/3` switch status · `d` done/undo done · `c` collapse · `F2` rename · `Delete` delete (one-level undo).

## Command cheat sheet

| Command | Purpose |
| --- | --- |
| `python -m http.server 8080` | Serve the app locally |
| `node --test` | Core unit tests (111 tests, no `npm install` needed, auto-discovers `tests/`) |
| `python scripts/fake_llm.py --port 8931` | Fake LLM (with CORS) for verification / trying out the UI |
| `python scripts/llm_proxy.py --port 8932 --upstream <url>` | Local CORS proxy for real endpoints |
| `python scripts/verify_mvp.py` | Verify every §20 definition-of-done item (starts real HTTP servers and sends real requests) |
| `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check.ps1` | Full quality gate |

`verify_mvp.py` exit codes: `0` all green; `1` has a FAIL. Current output: **12 PASS / 1 SKIP / 0 FAIL** (SKIP is the browser end-to-end item — the script does not launch a browser; evidence is recorded in `DEVELOPMENT.md` §24.6 and §24.8).

> `check.ps1` must be run with `-ExecutionPolicy Bypass`: the default execution policy blocks `-File`.

## Data & security

- Storage key: `learntree.library.v1` (`localStorage`). Corrupted data is **never overwritten** — the app opens with an empty library and tells you what happened while leaving the original content untouched.
- Export files are self-describing: `{app:"learntree", schemaVersion:1, exportedAt, treeCount, library}`. A missing `app` / `schemaVersion` / `exportedAt` / `library` is rejected item by item without guessing; `treeCount`, if present, must match `library.trees.length`.
- Exports strip `apiKey` by default; only when you explicitly choose "Include key" is it written in plain text, with a warning in the UI.
- A whole-library Replace import preserves the API key already stored in this browser when the incoming file has none.
- Zero external resources: no CDN, no web fonts, no analytics — enforced by a static check in `verify_mvp.py` (the CI badge at the top of this README is hosted by GitHub itself).
- The only content sent to the model: learning goal, path titles from root to the current node, current node title/note, and existing child titles. Never the whole tree.
- Malformed `final_result`-style error data and malicious titles/notes/hints are escaped everywhere; the project has exactly one audited `innerHTML` assignment (the escaped SVG mount point).

## Known limitations

See `DEVELOPMENT.md` §24.5: AI decomposition quality has only had one real-model sampling round (§24.7), the layout algorithm is simple, undo is one-shot, no mobile tuning, search matches title and note substrings only.

## Docs

- `DEVELOPMENT.md` — product definition, architecture, executable §20 definition of done, §24 real-machine records (including browser walkthroughs and the 2026-12-25 hardening pass in §24.8)
- `docs/protocol.md` — data protocol and examples
- `docs/adr/` — three key decisions: why zero-build, why local-first, why AI is optional
- `docs/known-deviations.md` — deviations from the spec and honest list

## License

MIT
