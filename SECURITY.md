# Security policy

## Supported versions

Only the latest release and the `main` branch receive security fixes.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Report it privately through GitHub:

**https://github.com/clivoa/attack-analysis-workbench/security/advisories/new**

Include what you found, how to reproduce it, the version or commit, and the impact you expect. This is a one-person project, so timelines are best effort: expect an acknowledgement within 7 days and an update on a fix within 30 days. You are welcome to be credited in the advisory.

## Threat model

- The workbench is a static site. There is no server, account or database; your workspace lives in your browser's `localStorage`.
- **Workspace links and files are untrusted input.** A `#ws=` link or an opened `.json` file is written by someone else. The defenses:
  1. **Consent.** Opening a link shows what it contains and loads nothing until you choose *Open shared workspace*. A workspace holds data only — no code.
  2. **Size limits.** Links over 20,000 characters, links that decompress past 2 MB (deflate bombs) and files over 20 MB are refused before parsing.
  3. **Strict validation.** Only ATT&CK ids present in the bundled dataset, known log sources, valid backlog statuses and well-formed `T####(.###)` rule mappings are kept; everything else is dropped.
  4. **Output encoding.** Every string from a workspace (rule names, sources) is HTML-escaped before rendering.
  5. **Content Security Policy.** The built site sets `connect-src 'self'`, so neither the page nor injected markup can send data to another origin; inline scripts are allowed by hash only.
  6. **Clickjacking.** GitHub Pages cannot send `frame-ancestors` or `X-Frame-Options`, so the app refuses to run inside a frame and offers to open in its own tab.
- These defenses are covered by end-to-end tests (`e2e/security-shared-link.spec.js`): damaged and oversized links, a deflate bomb, script payloads in every field, a cross-origin request attempt and framing.
- **Sharing is publishing.** A workspace link carries your threat profile, telemetry, rule names and backlog in the URL; anyone with the link can read them, and links end up in chat logs and browser history. Do not share links containing internal rule names you consider sensitive.
- **Offline cache.** A service worker caches only this site's own files (GET requests on its origin and path); it never caches or forwards requests to other origins, and it holds no workspace data — that stays in `localStorage`.
- The site shares its origin, `clivoa.github.io`, with other GitHub Pages sites of the same account.
- Worth reporting: any way for a link or file to run script, reach another origin, load without consent, or hang or crash the app.
