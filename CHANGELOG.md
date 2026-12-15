# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-15

### Added

- **File / Share / Help menubar.** Save, open and reset the whole workspace (threat profile, telemetry, imported rules, backlog, graph) as a JSON file (`⌘/Ctrl+S`, `⌘/Ctrl+O`); copy a link that carries the workspace (`#ws=…`, compressed, nothing uploaded); guided tours, demo scenarios, keyboard shortcuts (`?`), references, About, release notes and security policy under Help.
- **Demo scenarios**, including an **Agentic AI intrusion** built from ATT&CK's AI-orchestrated campaigns (C0062, C0064) and LLM-enabled malware. Mirrored as shareable files in [`scenarios/`](scenarios/).
- **References & related tools**: complementary frameworks (ATLAS, D3FEND, Mappings Explorer, Attack Flow, DeTT&CT, Atomic Red Team) and autonomous offensive AI agents (ARTEMIS, PentestGPT, PentAGI, Strix, CAI, Shannon, HexStrike AI, XBOW).
- Rule coverage analysis: import deployed rules (Sigma, CSV, JSON, Navigator layer), coverage overlay on the Matrix, gap filters and SigmaHQ suggestions in the Detection Designer.
- Favicon, web manifest, Open Graph / X cards and a social preview image.
- Playwright end-to-end tests, run in CI on every push and pull request.

### Changed

- ATT&CK dataset updated from v19.1 to **v20.1**; SigmaHQ index refreshed (2,818 rules).
- The tour button moved into **Help → Guided tours**.
- CI installs with `npm ci` from a committed lockfile.

### Security

- Shared links are untrusted input: size limits on the link and on its decompressed size (deflate bombs), strict validation that keeps only known ids and valid statuses, and a preview that loads nothing until you choose to open it.
- A Content Security Policy (`connect-src 'self'`, hashed inline scripts, `object-src`/`base-uri`/`form-action` `'none'`) ships with the built site, so the page cannot send data to another origin.
- The app refuses to run inside a frame (clickjacking), since GitHub Pages cannot send `frame-ancestors` headers.

### Fixed

- The top bar no longer overlaps itself between 1100 and 1440 px wide.
- Export/import buttons showed a missing-glyph box instead of an arrow.

### Removed

- The stale `js/` and `css/` copies at the repository root; the app lives in `src/`.

## [1.0.0] - 2026-07-08

First public release: Explore graph, Matrix heatmap with Navigator export, Detection Designer, Defense Planner and guided tours.

[Unreleased]: https://github.com/clivoa/attack-analysis-workbench/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/clivoa/attack-analysis-workbench/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/clivoa/attack-analysis-workbench/releases/tag/v1.0.0
