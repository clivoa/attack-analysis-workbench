# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **Portuguese (Brasil) interface**, alongside English: menus, views, dialogs, tours, toasts and the Markdown detection plan. English is the default; Portuguese is used once chosen from the top bar or Help, and the choice is remembered. ATT&CK content stays in English.
- **Offline support** through a service worker: content-hashed app files are cache-first, the datasets and the page are network-first (the cache is only an offline fallback, so an online visit never gets an outdated ATT&CK release), each deploy gets its own cache, and an open tab offers to reload when a new version is published.
- End-to-end tests for both languages, offline use and stale-cache protection.
- **ARTEX** in the references (README and Help → References): the open-source agentic pentest framework abused by state-aligned and criminal groups since August 2026, with Microsoft's November 2026 report, its AntiFox fork, and more frameworks in the same space (Cairn, Agent Zero, RedAmon, Decepticon, Nebula, NeuroSploit, Cyber-AutoAgent, hackingBuddyGPT, Incalmo).

### Changed

- Vite 5 → 8 (Rolldown), lucide 0.468 → 1.x, d3 7.9.2, terser 5.51, Playwright 1.66; GitHub Actions bumped by Dependabot. The e2e CI job is pinned to `ubuntu-24.04`.

### Fixed

- **Export Navigator layer** named the layer ", " and opened the profile's entities in the side panel as a side effect.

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
