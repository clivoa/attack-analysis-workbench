# ATT&CK Analysis Workbench

[![CI](https://github.com/clivoa/attack-analysis-workbench/actions/workflows/ci.yml/badge.svg)](https://github.com/clivoa/attack-analysis-workbench/actions/workflows/ci.yml)
[![Pages](https://github.com/clivoa/attack-analysis-workbench/actions/workflows/deploy.yml/badge.svg)](https://github.com/clivoa/attack-analysis-workbench/actions/workflows/deploy.yml)
[![ATT&CK](https://img.shields.io/badge/ATT%26CK-v20.1-e11d48)](https://attack.mitre.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**[Open the live workbench →](https://clivoa.github.io/attack-analysis-workbench/)** · or jump straight into the [agentic AI intrusion demo](https://clivoa.github.io/attack-analysis-workbench/#ws=1.lVZbb9s2FP4rhp7jJU0vwPSmKHZqzLKNyE02DEVBU0cyYYrUSMqOW_S_94gSJVlu6vWJ5OG5Xz7ym5dKlRPj-R4xhtDdmAjCj5rp8UGq3QYE3V5XO10QCt6VtwelmRSe_-aqkXhyFO_25o83yFIomTIOnv-vF97cfLhFUrW-wzX-8-bt-3p916zvb73PV54BDjkYdayknpmY7EGYucz8-KhzVH51SgRaKmaOQ_JRG8gHxJU8gIq3wPngIigKzigx7Ex9xKiSWqZmjNREHrRbR1Om4EA4Hz0zsx0FyZ4ICsnI-XPt7l9VOJvF41CKlGWl-j3T95CCSEBdLwuoRcnrZobCIclRaDRVuKK3av9LPc_R7KLmpzi-yBPKBGbCQGZz87o9xvSAsiZ6F9MtJCUHNbg70Tqs6f20cuvABFQkjqRkS4uLnsbRXcgZXl-_0lqdyDJNGYVxgI6Zods_KcA8WIyD0si66AP-v0BtACUuGLtelhiK3AVJwkQkBTNymBTcP0YXvUF7Avj4TkpzLn_SZRdVrcPVbHU-UXNJd_9D2mV5HDHDMtsV-rr2LsLyXpS_Q9wpL5c1XEa_NS4WJrBtVeUBKRNmEj_-Jw6D-RwJnInyxddHjW3VHlt8atgnf0_Cp0l7LfV_Jahjd78K1h_bW8pZt1d9NeFyMZ09fAk_BouHSUeezua906d48vhlvnyYLVotpDTbnrHHZbiereedP4jNNNUdRxQFq_YyZXnPVNztc8hR0AA1Ha2C-LGdMt3lpoHZhuU-mETLRXcOPtnYyddSga9ZJpjAVFbiwXPsh1yWyVoRxlseK4cnTYj25c4Q3O_KTdUnBrRPCqYtliE5f_vhvV8KljJI3FHa6XHyzGKGA11LOtGfIaSXG3d6hEJOXHSWsnqMwJCEWC8qh59W4ZTLw7wOoe_XiVopMw79J9SSNccW7kf-TAzdtpEXEt-mowvkJFdW_KuUudtv5ItjhBe6JSKrrCR2En1VCsPyipDRwm_dcC5WREbyjh9zehqMVIjD2mDiLOg0hUk6CW1Il6Sm_6wzCVP6KKi7ooiAvMQPRc-7hEA9Pc257SeroCjVnsHBKUiZILV04wQ1bF9DdW2vw646xYSDxu9Nl_Sz4OCkwlRyTjay7ZE691uisBewexxbLOQh5WQHjiXHnsUiuJzW3u0LmmJ3dKb7v40q7Y69VgFakww_QHWLtF2BLacY1T0tWlPFikF7JYrtuygpRW3tEDQlqa-SHJNos2Av-21A3QvV-J9nJda910mQMW0sllXsg_ggrwfXqjVAcjfWG3RO2lbvRm7UlggdxYxU50Uc-dNaIdamatQE9ji-HeBWj35Vt1FMiThja2QXNXGEQFJNf6MYX1-B6FU9M87U_CemajxOhPYdag9sdN-7gaDL3SnZpbehuuk4ZUqZyg_EPjnWsV_YMEryghMBZ5fdmDfhGhDmjGt2HzccqbOCf-8NIlGVYf_b9ytP4Y9L4ycc6QiWxfb8F__5-w8)

![Detection Designer with the agentic AI intrusion demo loaded](docs/screenshots/detection-designer.png)

An interactive analysis workbench for [MITRE ATT&CK®](https://attack.mitre.org/) Enterprise. Explore the relationships between threat groups, software, techniques, tactics, campaigns and mitigations — then build a **threat profile** and turn it into actionable outputs: a technique heatmap, a prioritized detection-engineering worklist, and a mitigation investment ranking. Import your **deployed detection rules** to run a three-layer gap analysis (threat × telemetry × rules) and get **SigmaHQ rule suggestions** for the gaps. Save, reopen and **share whole workspaces** as a file or a link, and load **demo scenarios** — including an **agentic AI intrusion** built from the AI-orchestrated campaigns now tracked in ATT&CK. Fully static site: no backend, built with Vite for GitHub Pages.

> Not related to MITRE's own [ATT&CK Workbench](https://github.com/mitre-attack/attack-workbench-frontend) (a tool for editing ATT&CK datasets). This project consumes the official dataset for SOC / detection engineering / CTI analysis.

## Who is it for

- **CTI analysts** — actor dossiers, ecosystem graphs, technique-overlap peer analysis, combined footprints, Navigator layer exports.
- **Detection engineers** — a scored worklist of what to detect and why, visibility verdicts against your real telemetry, rule-coverage gap analysis against your imported rule inventory, SigmaHQ rule suggestions per technique, per-technique detection cards with MITRE analytics, exportable detection plans.
- **SOC leads** — coverage KPIs, mitigation ROI ranking, blind-spot lists, exec-ready artifacts.

## Take a tour

First visit opens a tour launcher (also available anytime via **Help → Guided tours**). Four interactive, role-based walkthroughs stage a live example (APT29 + Lazarus Group) inside the app, spotlight each control, and offer to restore your own data at the end:

- **Platform overview** (~2 min) — views, search, threat profile, detail panel.
- **CTI Analyst** (~4 min) — actor dossiers, ecosystem graph, combined footprint, Navigator export.
- **Detection Engineer** (~5 min) — telemetry declaration, priority scoring, detection cards, backlog, plan export.
- **SOC Lead** (~3 min) — coverage KPIs, mitigation ROI, blind spots, exec reporting.

Tours are deep-linkable too: `#tour=cti`, `#tour=engineer`, `#tour=soc` (optionally with a step, e.g. `#tour=engineer:6`).

## File, Share & Help

The top bar has a desktop-style menubar:

- **File** — *New workspace* (clean slate), *Open workspace…* / *Save workspace* (`⌘/Ctrl+O`, `⌘/Ctrl+S`) as a single JSON file holding the threat profile, telemetry, imported rules, backlog decisions and graph; *Load demo scenario…*; plus every import/export (rules, Navigator layer, detection plan).
- **Share** — *Copy workspace link* encodes the whole workspace into the URL (`#ws=…`, deflate-compressed, nothing is uploaded anywhere). Whoever opens the link sees a preview and chooses whether to replace their own workspace. Very large rule inventories are left out of the link — share the file instead. *Copy link to this view* copies the current deep link.
- **Help** — guided tours, demo scenarios, keyboard shortcuts (`?`), *References & related tools* (complementary frameworks, autonomous offensive AI agents), language, source, issue reporting, release notes, security policy and *About* (version, dataset versions, license).

<img src="docs/screenshots/file-menu.png" width="560" alt="The File menu: new, open and save workspace, demo scenarios, imports and exports" />

Workspace files and links are validated on load: ids missing from the current ATT&CK release are dropped instead of breaking the app. Treat a link like a document you publish — it carries your profile, telemetry and rule names in the URL (see [SECURITY.md](SECURITY.md)).

## Languages

The interface is available in **English** and **Português (Brasil)**. The default is English; switch it with the **EN/PT** button in the top bar or under **Help**, and the choice is remembered. ATT&CK content — names, descriptions, analytics — stays in English, the language of the official dataset. Detection-plan Markdown exports use the interface language; JSON exports and Navigator layers stay in English for tooling.

Adding a language: copy `src/i18n/en.js` to `src/i18n/<code>.js`, translate the values (keep the `{placeholders}` and the `one`/`other` plural forms), and register it in `LANGS` in `src/js/i18n.js`.

## Works offline

After the first visit the workbench keeps working without a network connection, through a service worker that caches the app and the datasets. It never serves you an outdated ATT&CK release while you are online: the datasets are fetched from the network first and the cache is only a fallback, while the content-hashed app files are served from the cache. Each deploy gets its own cache and the previous one is deleted; when a new version is published, an open tab offers a **Reload** instead of mixing old and new code.

## Demo scenarios

**File → Load demo scenario…** stages a complete workspace in one click:

| Demo | Profile | Telemetry | Opens in |
|---|---|---|---|
| **Nation-state espionage** | APT29 + Lazarus Group (the tours' example) | Windows | Matrix |
| **Agentic AI intrusion** | [C0062](https://attack.mitre.org/campaigns/C0062/) Anthropic AI-orchestrated Campaign (GTG-1002 driving Claude Code + MCP tools), [C0064](https://attack.mitre.org/campaigns/C0064/) AI-assisted breach of Mexico's government, and LLM-built or LLM-querying malware (LAMEHUG, BACKUPOSINT v9.0, MiniFast) | Windows, Linux, Cloud, Network | Detection Designer |

The same workspaces live in [`scenarios/`](scenarios/) as files and share links — contributions welcome: save a workspace, add it there and open a pull request.

![Matrix heatmap for the agentic AI intrusion profile](docs/screenshots/matrix.png)

## Agentic AI threats

Autonomous offensive agents chain reconnaissance, exploitation, credential access, lateral movement and exfiltration with little human input. The most consequential so far is **[ARTEX](https://github.com/BaaRai/ARTEX)**, an open-source agentic penetration-testing framework that state-aligned and criminal groups have used in real intrusions since August 2026 — Microsoft's [November 2026 report](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/) names Onyx Sleet, Pearl Sleet, Crystal Typhoon and Salt Typhoon among its users — along with renamed forks such as [AntiFox](https://github.com/AntiFox-AI/antifox). Around it sit dozens of similar frameworks — PentAGI, HexStrike AI, Strix, CAI, Shannon, Cairn, PentestGPT and more (see [Related projects](#related-projects--references)). ATT&CK now tracks the trend: real AI-orchestrated campaigns (C0062, C0064), AI-generated malware, and AI-specific techniques such as **T1588.007 Obtain Capabilities: Artificial Intelligence**, **T1682 Query Public AI Services**, **T1698/T1699 Indirect/Direct Prompt Injection**, **T1608.007 AI Result Poisoning** and **T1685.007 Impair Autonomous Defenses**.

Agents don't invent new techniques — they run the existing ones faster, wider and noisier, so the workbench treats them like any other adversary in your threat profile. Load the *Agentic AI intrusion* demo to see which of those techniques your telemetry and rules would catch; the worklist surfaces mostly discovery and collection techniques with no ATT&CK mitigation, where detection is the only control. For attacks *against* AI/ML systems themselves, see [MITRE ATLAS](https://atlas.mitre.org/).

## The workflow

1. **Explore** — an expandable relationship graph. Search for any entity (group, malware, technique, campaign, mitigation), add it to the canvas, and double-click nodes to expand their relationships: who uses what, which campaigns deployed which malware, what mitigates what.
2. **Build a threat profile** — from any group/software/campaign panel, click *＋ Threat profile*. The profile (persisted in your browser) represents the adversaries you care about.
3. **Matrix** — the ATT&CK matrix as a heatmap. Cell intensity shows how many profile entities use each technique (or global group usage when the profile is empty). Toggle sub-techniques, filter to profile-only, overlay your **rule coverage** (green outline = covered by an imported rule, dashed red = used by the profile but no rule), and **export as an ATT&CK Navigator layer**.
4. **Detection Designer** — the detection-engineering workbench (see below).
5. **Defense Planner** — mitigations ranked by weighted coverage of your profile's techniques: which single control blunts the most of what these actors actually do. Also surfaces the profile's most-used techniques and its **blind spots** (techniques with no mapped mitigation).

Deep links work: `#matrix`, `#detect`, `#defense`, any ATT&CK ID (`#G0016`, `#T1055.001`), a detection card directly (`#detect=T1053.005`), a guided tour (`#tour=engineer`) or a shared workspace (`#ws=…`, from **Share → Copy workspace link**).

## Detection Designer (SOC / detection engineering / CTI)

Answers *what should we detect* and *why*:

- **Prioritized worklist** — every technique in scope (threat profile, or all groups) ranked by a transparent score: **threat** (usage by your profiled actors, 0–50) + **prevalence** (global group usage, log-scaled, 0–30) + **exposure** (+20 when ATT&CK maps no mitigation, i.e. detection is the only control).
- **Telemetry profile** — tick the log sources your SOC actually ingests (271 sources from ATT&CK's analytics corpus, grouped by product, with presets for Windows/Linux/macOS/Cloud/Network). Each technique gets a **Full / Partial / Blind** visibility verdict computed against it, plus an overall visibility percentage.
- **Detection cards** per technique — *Why detect this* (CTI context: profiled actors, global actor count, campaigns), *What to collect* (channel-level log sources, ✓/✗ against your telemetry), *Detection use-cases* (ATT&CK v18+ analytics: behavior description, platforms, required log sources, tuning knobs).
- **Rule inventory & gap analysis** — import the detection rules you actually have deployed (see formats below). Every technique in the worklist gets a **✓ rule / no rule** verdict, the summary shows your **rule coverage %** and the count of **gaps ready to close** (no rule, but telemetry already available — the cheapest wins), and a dedicated filter isolates covered / uncovered / actionable-gap techniques. Coverage rolls up across the hierarchy: a rule tagged with a sub-technique counts toward its parent, and a parent-level rule covers its sub-techniques (marked *via TXXXX*).
- **SigmaHQ rule suggestions** — each detection card lists the top public [SigmaHQ](https://github.com/SigmaHQ/sigma) rules for that technique (stable/critical first, linked to GitHub), from a bundled index of ~2,800 ATT&CK-tagged rules across ~390 techniques. Sub-techniques with no rules of their own fall back to the parent technique.
- **Backlog tracking** — mark techniques To review / Planned / Implemented / N-A (persisted locally); summary cards show backlog progress at a glance.
- **Exports** — full detection plan as **Markdown** (for wikis/tickets) or **JSON** (machine-readable backlog: scores, visibility, rule coverage, required log sources, analytic IDs), plus per-technique card copy.

### Importing your rules

**Detection Designer → Your detection rules → Import rules…** (multiple files allowed, stored only in your browser). Supported formats:

| Format | How techniques are matched |
|---|---|
| **Sigma YAML** (`.yml`/`.yaml`) | `title:`, `status:` and `attack.tXXXX` entries under `tags:` — the same convention SigmaHQ uses |
| **CSV** (`.csv`) | header row with a name column (`name`/`title`/`rule`), a technique column (`technique`/`attack`/`mitre`/`tid` — any cell text containing `T####`/`T####.###` IDs) and an optional `status` column |
| **JSON** (`.json`) | an array of objects with `name`/`title` + `techniques`/`technique`/`attack` (string or array) + optional `status`/`enabled` |
| **ATT&CK Navigator layer** (`.json`) | each `techniqueID` with a positive (or absent) score is marked covered, as a single inventory entry named after the layer |

Rules with status `disabled`, `deprecated`, `unsupported` or `enabled: false` are kept in the inventory but don't count toward coverage. Example CSV:

```csv
rule_name,techniques,status
Credential Dumping via LSASS,T1003.001,active
Process Injection Detector,"T1055, T1055.001",active
Scheduled Task Creation,T1053.005,disabled
```

## Running locally

Requires Node.js 18 or newer (CI uses Node 24). Install dependencies and run the Vite dev server:

```bash
git clone https://github.com/clivoa/attack-analysis-workbench.git
cd attack-analysis-workbench
npm install
npm run dev
```

For a production preview, run `npm run build` followed by `npm run preview`. The service worker and the Content Security Policy are only added to production builds, so check offline behaviour there, not in the dev server.

## Tests

```bash
npx playwright install chromium   # once
npm run e2e                       # builds the site and runs the Playwright flows against it
```

The flows in `e2e/` cover the menus, the demo scenarios, save → open and share-link round trips, the security properties of shared links (damaged/oversized links, deflate bombs, script payloads, cross-origin requests, framing), both languages, and the service worker (offline use, no stale dataset online). CI runs them on every push and pull request.

## Project structure

```
attack-analysis-workbench/
├── src/
│   ├── index.html          # single page: topbar, tabs, the four views, side panel
│   ├── main.js             # Vite entrypoint (frame check, app start, service worker registration)
│   ├── sw.js               # service worker template (version and precache list filled in at build)
│   ├── i18n/               # UI dictionaries: en.js (source), pt-BR.js
│   ├── css/style.css       # all styling (dark + light themes)
│   └── js/
│       ├── app.js          # state (S), data load, indexes, search, threat profile, tabs, deep links
│       ├── graph.js        # Explore: expandable D3 force-directed relationship graph
│       ├── matrix.js       # Matrix: tactics x techniques heatmap + Navigator layer export
│       ├── detect.js       # Detection Designer: scoring, telemetry model, cards, backlog, exports
│       ├── rules.js        # rule inventory: Sigma/CSV/JSON import, coverage layer, SigmaHQ suggestions
│       ├── defense.js      # Defense Planner: mitigation ranking, blind spots
│       ├── panel.js        # universal entity detail panel with cross-navigation
│       ├── tour.js         # guided tours: engine + persona walkthrough definitions
│       ├── workspace.js    # File/Share/Help menus: save/open/share workspaces, demo scenarios, references
│       ├── i18n.js         # t(), plurals, language detection and switching
│       └── sw-client.js    # service worker registration and the update prompt
├── public/                 # data/ (attack-data.json, sigma-index.json), favicon, manifest, social preview
├── scenarios/              # shareable demo workspaces (.workspace.json + .url.txt)
├── e2e/                    # Playwright end-to-end flows
├── docs/                   # screenshots/ for this README, examples/ with role-based usage guides
├── .github/                # CI (e2e), GitHub Pages deploy, Dependabot
├── data/                   # source copies of the compact datasets
├── vite.config.js          # GitHub Pages base path, CSP and service worker build plugins
└── scripts/
    ├── build_data.py       # regenerates attack-data.json from enterprise-attack.json
    └── build_sigma_index.py # regenerates sigma-index.json from the SigmaHQ repo
```

All user state (threat profile, telemetry, rule inventory, detection backlog, theme, language, tour flag) lives in `localStorage`, and the offline copy of the app and datasets in the service worker's Cache Storage — nothing leaves the browser unless you save a workspace file or copy a share link.

## Updating the data

The site ships with a compact snapshot generated from the official ATT&CK STIX bundle. To refresh it:

```bash
curl -LO https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/enterprise-attack/enterprise-attack.json
python3 scripts/build_data.py enterprise-attack.json
```

The script updates both `data/attack-data.json` and `public/data/attack-data.json`.

The script extracts active (non-revoked, non-deprecated) tactics, techniques, groups, software, campaigns and mitigations, plus the `uses`, `attributed-to`, `mitigates` and `detects` relationships between them. From the ATT&CK v18+ detection model it also extracts detection strategies, analytics (description, platforms, channel-level log source references, mutable/tuning elements) and a normalized log-source catalog.

The SigmaHQ suggestion index is refreshed the same way, from a checkout or tarball of the [SigmaHQ/sigma](https://github.com/SigmaHQ/sigma) repository:

```bash
curl -sL -o sigma.tar.gz https://github.com/SigmaHQ/sigma/archive/refs/heads/master.tar.gz
mkdir sigma-master && tar xzf sigma.tar.gz -C sigma-master --strip-components=1
python3 scripts/build_sigma_index.py sigma-master
```

It parses every rule under `rules/`, keeps title, level, status and the `attack.tXXXX` tags, and writes an inverted technique → rules index to `data/sigma-index.json` and `public/data/sigma-index.json` (rules sorted stable-before-experimental, critical-before-low).

## Deploying to GitHub Pages

GitHub Pages must use **GitHub Actions**, not "Deploy from a branch". The workflow in `.github/workflows/deploy.yml` builds the Vite app into `dist/` and deploys that artifact.

In the repository settings, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**. After pushing to `main`, the site will be served at `https://clivoa.github.io/attack-analysis-workbench/`. CI installs with `npm ci`, so keep `package-lock.json` committed.

## Security

The site has no backend; a workspace link or file is the only input someone else controls. It is size-limited, strictly validated, escaped on render and loaded only on consent, under a Content Security Policy that blocks requests to other origins. Details and reporting: [SECURITY.md](SECURITY.md).

## Stack

- [D3.js v7](https://d3js.org/) (force simulation, zoom, drag)
- Vite
- Vanilla JS / CSS — no framework
- [Lucide](https://lucide.dev/) icons · [Playwright](https://playwright.dev/) for end-to-end tests

## Related projects & references

**Data sources** — [MITRE ATT&CK](https://attack.mitre.org/) · [attack-stix-data](https://github.com/mitre-attack/attack-stix-data) · [SigmaHQ](https://github.com/SigmaHQ/sigma)

**Complementary frameworks & tools**

| Project | Use alongside the workbench |
|---|---|
| [ATT&CK Navigator](https://github.com/mitre-attack/attack-navigator) | open the layers exported from the Matrix |
| [MITRE ATLAS](https://atlas.mitre.org/) | adversary tactics against AI/ML systems |
| [MITRE D3FEND](https://d3fend.mitre.org/) | defensive countermeasures mapped to ATT&CK |
| [Mappings Explorer](https://center-for-threat-informed-defense.github.io/mappings-explorer/) | security controls and products mapped to ATT&CK |
| [Attack Flow](https://github.com/center-for-threat-informed-defense/attack-flow) | model multi-step attack sequences |
| [DeTT&CT](https://github.com/rabobank-cdc/DeTTECT) | data-source and detection coverage scoring |
| [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team) | validate the detections you plan here |

**Autonomous offensive AI agents** — the tooling behind the agentic threat model above

| Agent | Notes |
|---|---|
| [ARTEX](https://github.com/BaaRai/ARTEX) | open-source agentic pentest framework abused in real intrusions by state-aligned and criminal groups since August 2026; forks include [AntiFox](https://github.com/AntiFox-AI/antifox) ([Microsoft report](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/)) |
| [ARTEMIS](https://github.com/Stanford-Trinity/ARTEMIS) | Stanford/CMU multi-agent red team; placed 2nd against 10 human pentesters on a live ~8,000-host network ([arXiv 2512.09882](https://arxiv.org/abs/2512.09882)) |
| [PentestGPT](https://github.com/GreyDGL/PentestGPT) | LLM-driven pentest agent (USENIX Security 2024) |
| [PentAGI](https://github.com/vxcontrol/pentagi) | self-hosted multi-agent pentest system with containerised tooling |
| [Strix](https://github.com/usestrix/strix) | autonomous agents that find and validate app/API vulnerabilities |
| [CAI](https://github.com/aliasrobotics/cai) | Cybersecurity AI framework for offensive and defensive agents |
| [Shannon](https://github.com/KeygraphHQ/shannon) | autonomous web-app pentester that proves exploits |
| [HexStrike AI](https://github.com/0x4m4/hexstrike-ai) | MCP server exposing 150+ offensive tools to LLM agents |
| [XBOW](https://xbow.com/) | commercial autonomous offensive platform |
| [Cairn](https://github.com/oritera/Cairn) | engine that hands an intrusion to coding agents (Claude Code, Codex) running inside a Kali container |

Others in the same space: [Agent Zero](https://github.com/agent0ai/agent-zero), [RedAmon](https://github.com/samugit83/redamon), [Decepticon](https://github.com/BitterSecurity/Decepticon), [Nebula](https://github.com/BerylliumSec/nebula), [NeuroSploit](https://github.com/JoasASantos/NeuroSploit), [Cyber-AutoAgent](https://github.com/westonbrown/Cyber-AutoAgent), and the research systems [hackingBuddyGPT](https://github.com/ipa-lab/hackingBuddyGPT) and [Incalmo](https://github.com/cylabcyberautonomy/Incalmo) (CMU).

**Agentic threats in the wild** — [C0062](https://attack.mitre.org/campaigns/C0062/) · [C0064](https://attack.mitre.org/campaigns/C0064/) · [Anthropic: Disrupting the first reported AI-orchestrated cyber espionage campaign](https://www.anthropic.com/news/disrupting-AI-espionage) · [Microsoft: What defenders need to know about ARTEX](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/)

## License & attribution

Code under the [MIT License](LICENSE); release notes in the [CHANGELOG](CHANGELOG.md). ATT&CK data © The MITRE Corporation, used under the [ATT&CK Terms of Use](https://attack.mitre.org/resources/legal-and-branding/terms-of-use/). This project is not affiliated with or endorsed by MITRE.
