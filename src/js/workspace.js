/* Workspace — the File / Share / Help menus. Saves, opens and resets the whole
 * analysis state (threat profile, telemetry, rule inventory, backlog, graph),
 * encodes it into shareable links, stages demo scenarios, and hosts the
 * About, references and shortcuts dialogs. */

import {
  createElement, FilePlus, FolderOpen, Save, Sparkles, Upload, Layers, FileText, Braces,
  FileDown, Share2, Link, Link2, Download, CircleHelp, Compass, Keyboard, BookOpen, Info,
  Github, Bug, ScrollText, ShieldCheck,
} from 'lucide'
import { S, esc, getEnt, switchView, profileChanged } from './app.js'
import { version } from '../../package.json'

export const Workspace = (() => {
  const FORMAT = "attack-analysis-workbench/workspace";
  const VERSION = 1;
  const STATUSES = new Set(["planned", "done", "na"]);

  /* Shared links and opened files are untrusted input: size checks come
   * before parsing, then apply() keeps only known, valid ids. */
  const LIMITS = {
    linkChars: 8000,        // share link URL (common browser/chat limits)
    tokenChars: 20000,      // #ws= token accepted on open
    decodedBytes: 2000000,  // token after decompression (deflate bombs)
    fileBytes: 20000000,    // workspace file
    rules: 50000,
    list: 5000,             // profile / graph / telemetry entries
  };

  const REPO = "https://github.com/clivoa/attack-analysis-workbench";
  const LINKS = {
    repo: REPO,
    issues: `${REPO}/issues/new`,
    changelog: `${REPO}/blob/main/CHANGELOG.md`,
    security: `${REPO}/security/policy`,
    license: `${REPO}/blob/main/LICENSE`,
  };

  /* ---------- Demo scenarios (mirrored as files in scenarios/) ---------- */

  const DEMOS = {
    classic: {
      title: "Nation-state espionage",
      icon: "◉",
      color: "#5eead4",
      desc: "APT29 + Lazarus Group with Windows telemetry — the example the guided tours use.",
      profile: ["G0016", "G0032"],
      presets: ["Windows"],
      graph: ["G0016", "G0032"],
      view: "matrix",
    },
    agentic: {
      title: "Agentic AI intrusion",
      icon: "⌬",
      color: "#f472b6",
      desc: "AI-orchestrated campaigns (C0062 GTG-1002 via Claude Code + MCP, C0064) and LLM-built or LLM-querying malware (LAMEHUG, BACKUPOSINT, MiniFast). Same techniques autonomous pentest agents automate.",
      profile: ["C0062", "C0064", "S9035", "S9045", "S9052"],
      presets: ["Windows", "Linux", "Cloud", "Network"],
      graph: ["C0062", "C0064"],
      view: "detect",
    },
  };

  /* ---------- State capture / apply ---------- */

  function collect() {
    return {
      format: FORMAT,
      version: VERSION,
      attackVersion: S.data.attackVersion || null,
      saved: new Date().toISOString(),
      profile: [...S.profile],
      telemetry: window.Detect.getTelemetry(),
      backlog: window.Detect.getBacklog(),
      rules: window.Rules.getAll(),
      graph: window.Graph.nodeIds(),
    };
  }

  /* Applies a workspace object, silently dropping ids this dataset lacks
   * (e.g. a workspace saved against another ATT&CK release). */
  function apply(ws) {
    if (!ws || typeof ws !== "object" || Array.isArray(ws)) throw new Error("not a workspace");
    const logs = new Set(S.data.logsources);
    const list = (v) => (Array.isArray(v) ? v.slice(0, LIMITS.list).map(String) : []);

    S.profile = new Set(list(ws.profile).filter((id) => getEnt(id)));
    profileChanged();
    window.Detect.setTelemetry(list(ws.telemetry).filter((n) => logs.has(n)));
    const backlog = {};
    if (ws.backlog && typeof ws.backlog === "object") {
      for (const [tid, st] of Object.entries(ws.backlog)) {
        if (S.data.techniques[tid] && STATUSES.has(st)) backlog[tid] = st;
      }
    }
    window.Detect.setBacklog(backlog);
    window.Rules.setAll(Array.isArray(ws.rules) ? ws.rules.slice(0, LIMITS.rules) : []);
    window.Graph.clear();
    list(ws.graph).filter((id) => getEnt(id)).forEach((id) => window.Graph.addEntity(id));
  }

  function isEmpty() {
    const ws = collect();
    return !ws.profile.length && !ws.telemetry.length && !ws.rules.length &&
      !Object.keys(ws.backlog).length && !ws.graph.length;
  }

  /* ---------- File ---------- */

  function download(name, text, type = "application/json") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function save() {
    const stamp = new Date().toISOString().slice(0, 10);
    download(`attack-workspace-${stamp}.json`, JSON.stringify(collect(), null, 2));
    toast("Workspace saved");
  }

  async function openFile(file) {
    try {
      if (file.size > LIMITS.fileBytes) throw new Error("too large");
      const ws = JSON.parse(await file.text());
      if (ws.format !== FORMAT) throw new Error("format");
      apply(ws);
      toast(`Opened ${file.name}`);
    } catch {
      toast("That file is not a workbench workspace");
    }
  }

  function pickFile() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", () => { if (input.files[0]) openFile(input.files[0]); });
    input.click();
  }

  function reset() {
    if (!isEmpty() && !confirm("Start a new workspace? This clears the threat profile, telemetry, imported rules, backlog and graph. Save first if you want to keep them.")) return;
    apply({});
    toast("New empty workspace");
  }

  function loadDemo(key) {
    const demo = DEMOS[key];
    if (!demo) return;
    if (!isEmpty() && !confirm(`Load the "${demo.title}" demo? It replaces your current workspace — save first to keep it.`)) return;
    apply({ profile: demo.profile, graph: demo.graph });
    demo.presets.forEach((p) => window.Detect.applyPreset(p));
    switchView(demo.view);
    closeModal();
    toast(`Demo loaded: ${demo.title}`);
  }

  /* ---------- Share ---------- */

  const b64url = (bytes) => {
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const unb64url = (s) => Uint8Array.from(
    atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

  /* Reasons a shared link is refused; anything else thrown while decoding reads as "damaged". */
  class LinkError extends Error {}

  /* Runs bytes through a (de)compression stream, refusing output past `cap`. */
  async function pipe(bytes, stream, cap = Infinity) {
    const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > cap) { reader.cancel(); throw new LinkError("expands to more data than a workspace can hold"); }
      chunks.push(value);
    }
    const out = new Uint8Array(size);
    let at = 0;
    for (const c of chunks) { out.set(c, at); at += c.length; }
    return out;
  }

  /* "1." prefix = deflate-raw compressed, "0." = plain (no CompressionStream). */
  async function encode(obj) {
    const raw = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream === "undefined") return `0.${b64url(raw)}`;
    return `1.${b64url(await pipe(raw, new CompressionStream("deflate-raw")))}`;
  }

  async function decode(token) {
    if (token.length > LIMITS.tokenChars) throw new LinkError("is too long to be a workspace link");
    const m = token.match(/^([01])\.([A-Za-z0-9_-]+)$/);
    if (!m) throw new LinkError("is damaged");
    let bytes = unb64url(m[2]);
    if (m[1] === "1") bytes = await pipe(bytes, new DecompressionStream("deflate-raw"), LIMITS.decodedBytes);
    const ws = JSON.parse(new TextDecoder().decode(bytes));
    if (!ws || ws.format !== FORMAT) throw new LinkError("is not a workbench workspace");
    return ws;
  }

  async function shareLink() {
    const { format, version, attackVersion, profile, telemetry, backlog, rules, graph } = collect();
    const ws = { format, version, attackVersion, profile, telemetry, backlog, rules, graph };
    const base = `${location.origin}${location.pathname}#ws=`;
    let url = base + await encode(ws);
    let note = "";
    if (url.length > LIMITS.linkChars && rules.length) {
      ws.rules = [];
      url = base + await encode(ws);
      note = " — rule inventory too large for a link, use File → Save workspace";
    }
    if (url.length > LIMITS.linkChars) {
      toast("Workspace too large for a link — use File → Save workspace instead");
      return;
    }
    await copy(url, `Workspace link copied${note}`);
  }

  async function copy(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      toast(msg);
    } catch {
      prompt("Copy this link:", text);
    }
  }

  /* Called on boot for #ws=… links: preview, then load only on consent. */
  async function openShared(token) {
    history.replaceState(null, "", location.pathname);
    let ws;
    try {
      ws = await decode(token);
    } catch (err) {
      toast(`This shared link ${err instanceof LinkError ? err.message : "is damaged"}`);
      return;
    }

    const n = (v) => (Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 0);
    const names = (Array.isArray(ws.profile) ? ws.profile : []).map((id) => getEnt(String(id))).filter(Boolean).map((e) => e.name);
    modal(`
      <h2>Shared workspace</h2>
      <p class="tour-modal-sub">Someone shared an analysis with you${ws.attackVersion ? ` (built on ATT&CK v${esc(ws.attackVersion)})` : ""}. Opening it <b>replaces</b> your current workspace. Nothing in it runs code — it only selects data.</p>
      <ul class="ws-facts">
        <li><b>${n(ws.profile)}</b> profile entities${names.length ? `: ${esc(names.slice(0, 6).join(", "))}${names.length > 6 ? "…" : ""}` : ""}</li>
        <li><b>${n(ws.telemetry)}</b> log sources</li>
        <li><b>${n(ws.rules)}</b> detection rules</li>
        <li><b>${n(ws.backlog)}</b> backlog decisions</li>
      </ul>
      <div class="ws-actions">
        ${isEmpty() ? "" : `<button class="btn subtle mini" data-act="save-mine">Save mine first ↓</button>`}
        <button class="btn subtle mini" data-act="cancel">Keep mine</button>
        <button class="btn mini" data-act="load">Open shared workspace</button>
      </div>`, (act) => {
      if (act === "save-mine") { save(); return false; }
      if (act === "load") { apply(ws); toast("Shared workspace opened"); }
    });
  }

  /* ---------- Dialogs ---------- */

  function openDemos() {
    modal(`
      <h2>Demo scenarios</h2>
      <p class="tour-modal-sub">Load a ready-made workspace to see every view populated. Your current data is replaced — use File → Save workspace first to keep it. More shared workspaces live in the repository's <a href="${REPO}/tree/main/scenarios" target="_blank" rel="noopener noreferrer">scenarios/</a> folder.</p>
      <div class="tour-cards">
        ${Object.entries(DEMOS).map(([key, d]) => `
          <button class="tour-card" data-demo="${key}" style="--tc:${d.color}">
            <span class="tour-card-icon">${d.icon}</span>
            <span class="tour-card-body"><b>${esc(d.title)}</b><span>${esc(d.desc)}</span></span>
          </button>`).join("")}
      </div>`, null, (el) => el.querySelectorAll("[data-demo]").forEach((b) =>
      b.addEventListener("click", () => loadDemo(b.dataset.demo))));
  }

  const SHORTCUTS = [
    ["/", "Focus search"],
    ["↑ ↓ Enter", "Pick a search result"],
    ["Esc", "Close search, dialogs, menus and tours"],
    ["?", "This shortcut list"],
    ["Double-click node", "Expand its relationships (Explore)"],
    ["Drag / scroll", "Move nodes · zoom the graph"],
    ["← →", "Previous / next tour step"],
    ["Ctrl/⌘ + S", "Save workspace"],
    ["Ctrl/⌘ + O", "Open workspace"],
  ];

  function openShortcuts() {
    modal(`
      <h2>Keyboard shortcuts</h2>
      <table class="ws-keys">
        ${SHORTCUTS.map(([k, v]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(v)}</td></tr>`).join("")}
      </table>
      <p class="tour-modal-sub ws-gap">Deep links: <code>#matrix</code>, <code>#detect</code>, <code>#defense</code>, any ATT&CK ID (<code>#G0016</code>, <code>#T1055.001</code>), <code>#detect=T1053.005</code>, <code>#tour=engineer</code>.</p>`);
  }

  const REFS = [
    ["Data sources", [
      ["MITRE ATT&CK", "https://attack.mitre.org/", "the knowledge base every view is built on"],
      ["attack-stix-data", "https://github.com/mitre-attack/attack-stix-data", "official STIX 2.1 bundles this site is generated from"],
      ["SigmaHQ", "https://github.com/SigmaHQ/sigma", "public detection rules behind the per-technique suggestions"],
    ]],
    ["Complementary frameworks & tools", [
      ["ATT&CK Navigator", "https://github.com/mitre-attack/attack-navigator", "opens the layers exported from the Matrix"],
      ["MITRE ATLAS", "https://atlas.mitre.org/", "adversary tactics against AI/ML systems — the counterpart to ATT&CK's AI techniques"],
      ["MITRE D3FEND", "https://d3fend.mitre.org/", "defensive countermeasure ontology mapped to ATT&CK"],
      ["Mappings Explorer", "https://center-for-threat-informed-defense.github.io/mappings-explorer/", "security controls & products mapped to ATT&CK"],
      ["Attack Flow", "https://github.com/center-for-threat-informed-defense/attack-flow", "model multi-step attack sequences"],
      ["DeTT&CT", "https://github.com/rabobank-cdc/DeTTECT", "data-source and detection coverage scoring"],
      ["Atomic Red Team", "https://github.com/redcanaryco/atomic-red-team", "small tests to validate the detections you plan here"],
    ]],
    ["Autonomous offensive AI agents", [
      ["ARTEMIS", "https://github.com/Stanford-Trinity/ARTEMIS", "Stanford/CMU multi-agent red team; placed 2nd against 10 human pentesters (arXiv 2512.09882)"],
      ["PentestGPT", "https://github.com/GreyDGL/PentestGPT", "LLM-driven pentest agent (USENIX Security 2024)"],
      ["PentAGI", "https://github.com/vxcontrol/pentagi", "self-hosted multi-agent pentest system with containerised tooling"],
      ["Strix", "https://github.com/usestrix/strix", "autonomous agents that find and validate app/API vulnerabilities"],
      ["CAI", "https://github.com/aliasrobotics/cai", "Cybersecurity AI framework for offensive & defensive agents"],
      ["Shannon", "https://github.com/KeygraphHQ/shannon", "autonomous web-app pentester that proves exploits"],
      ["HexStrike AI", "https://github.com/0x4m4/hexstrike-ai", "MCP server exposing 150+ offensive tools to LLM agents"],
      ["XBOW", "https://xbow.com/", "commercial autonomous offensive platform"],
    ]],
    ["Agentic threats in the wild", [
      ["C0062 — Anthropic AI-orchestrated Campaign", "https://attack.mitre.org/campaigns/C0062/", "GTG-1002 drove Claude Code + MCP tools through recon, exploitation and exfiltration"],
      ["C0064 — AI-assisted breach of Mexico's government", "https://attack.mitre.org/campaigns/C0064/", "operators used Claude Code and GPT-4.1 across the kill chain"],
      ["Anthropic threat report", "https://www.anthropic.com/news/disrupting-AI-espionage", "Disrupting the first reported AI-orchestrated cyber espionage campaign"],
      ["Comparing AI agents to pentesters", "https://arxiv.org/abs/2512.09882", "the ARTEMIS field study (Dec 2025)"],
    ]],
  ];

  function openReferences() {
    modal(`
      <h2>References & related tools</h2>
      <p class="tour-modal-sub">Autonomous agents now chain ATT&CK techniques at machine speed — load the <a href="#" data-act="agentic">Agentic AI intrusion</a> demo to see which of those techniques your telemetry and rules would catch.</p>
      ${REFS.map(([title, items]) => `
        <div class="section-title ws-gap">${esc(title)}</div>
        <ul class="ws-refs">
          ${items.map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${esc(n)}</a><span>${esc(d)}</span></li>`).join("")}
        </ul>`).join("")}`,
    (act) => { if (act === "agentic") { loadDemo("agentic"); return false; } });
  }

  function openAbout() {
    const sigma = window.Rules.sigmaMeta();
    const ext = `target="_blank" rel="noopener noreferrer"`;
    modal(`
      <div class="ws-about">
        <div class="brand-mark ws-about-mark">◉</div>
        <h2>ATT&CK Analysis Workbench</h2>
        <p class="ws-about-tag">threat-informed detection & defense planning</p>
        <p class="ws-about-meta">Version ${esc(version)} · MIT License · ATT&CK Enterprise v${esc(S.data.attackVersion || "?")}${sigma ? ` · ${sigma.ruleCount.toLocaleString()} SigmaHQ rules (${esc(sigma.generated)})` : ""}</p>
        <p class="tour-modal-sub">Turns the ATT&CK knowledge base into a threat profile, a detection backlog and a mitigation plan — entirely in your browser. Your workspace never leaves it unless you save or share it.</p>
        <div class="ws-actions ws-about-actions">
          <a class="btn mini" href="${LINKS.repo}" ${ext}>★ Star on GitHub</a>
          <a class="btn subtle mini" href="${LINKS.issues}" ${ext}>Report an issue</a>
        </div>
        <div class="ws-about-links">
          <a href="${LINKS.changelog}" ${ext}>Release notes</a>
          <a href="${LINKS.security}" ${ext}>Security policy</a>
          <a href="${LINKS.license}" ${ext}>License</a>
          <a href="#" data-act="refs">References</a>
        </div>
        <p class="ws-about-legal">ATT&CK data © The MITRE Corporation, used under the <a href="https://attack.mitre.org/resources/legal-and-branding/terms-of-use/" ${ext}>ATT&CK Terms of Use</a>. Not affiliated with or endorsed by MITRE. Icons by <a href="https://lucide.dev/" ${ext}>Lucide</a>.</p>
      </div>`,
    (act) => { if (act === "refs") { openReferences(); return false; } });
  }

  /* ---------- Modal & toast ---------- */

  /* onAct(act) runs for [data-act] clicks; returning false keeps it open. */
  function modal(html, onAct, setup) {
    closeModal();
    const el = document.createElement("div");
    el.className = "tour-modal-backdrop";
    el.id = "ws-modal";
    el.innerHTML = `<div class="tour-modal ws-modal" role="dialog" aria-modal="true"><button class="tour-x tour-modal-x" aria-label="Close">×</button>${html}</div>`;
    document.body.appendChild(el);
    el.addEventListener("click", (ev) => { if (ev.target === el) closeModal(); });
    el.querySelector(".tour-modal-x").addEventListener("click", closeModal);
    el.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", (ev) => {
      ev.preventDefault();
      if (!onAct || onAct(b.dataset.act) !== false) closeModal();
    }));
    if (setup) setup(el);
    (el.querySelector(".ws-actions .btn:last-child") || el.querySelector(".tour-modal-x")).focus();
  }

  function closeModal() {
    const el = document.getElementById("ws-modal");
    if (el) el.remove();
  }

  let toastTimer = null;
  function toast(msg) {
    let el = document.getElementById("app-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "app-toast";
      el.className = "toast app-toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3600);
  }

  /* ---------- Menus ---------- */

  const sep = { sep: true };
  const MENUS = [
    { id: "file", label: "File", icon: FileText, items: [
      { label: "New workspace", icon: FilePlus, run: reset },
      { label: "Open workspace…", icon: FolderOpen, run: pickFile, hint: "⌘O · .json" },
      { label: "Save workspace", icon: Save, run: save, hint: "⌘S" },
      sep,
      { label: "Load demo scenario…", icon: Sparkles, run: openDemos },
      sep,
      { label: "Import detection rules…", icon: Upload, run: () => document.getElementById("rules-file").click(), hint: "Sigma · CSV · JSON" },
      { label: "Export Navigator layer", icon: Layers, run: () => document.getElementById("export-layer").click() },
      { label: "Export detection plan", icon: FileDown, run: () => document.getElementById("dt-export-md").click(), hint: ".md" },
      { label: "Export detection plan", icon: Braces, run: () => document.getElementById("dt-export-json").click(), hint: ".json" },
    ] },
    { id: "share", label: "Share", icon: Share2, items: [
      { label: "Copy workspace link", icon: Link, run: shareLink, hint: "profile · telemetry · rules", disabled: isEmpty },
      { label: "Copy link to this view", icon: Link2, run: () => copy(location.href, "Link to this view copied") },
      sep,
      { label: "Download workspace file", icon: Download, run: save, hint: ".json" },
    ] },
    { id: "help", label: "Help", icon: CircleHelp, items: [
      { label: "Guided tours…", icon: Compass, run: () => window.Tour.open() },
      { label: "Demo scenarios…", icon: Sparkles, run: openDemos },
      { label: "Keyboard shortcuts", icon: Keyboard, run: openShortcuts, hint: "?" },
      { label: "References & related tools", icon: BookOpen, run: openReferences },
      sep,
      { label: "Source on GitHub", icon: Github, href: LINKS.repo },
      { label: "Report an issue", icon: Bug, href: LINKS.issues },
      { label: "Release notes", icon: ScrollText, href: LINKS.changelog },
      { label: "Security policy", icon: ShieldCheck, href: LINKS.security },
      sep,
      { label: "About", icon: Info, run: openAbout },
    ] },
  ];

  const icon = (node) => {
    const svg = createElement(node);
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("menu-ico");
    return svg;
  };

  function renderMenus() {
    const bar = document.getElementById("menubar");
    for (const m of MENUS) {
      const menu = document.createElement("div");
      menu.className = "menu";
      menu.dataset.menu = m.id;
      const btn = document.createElement("button");
      btn.className = "menu-btn";
      btn.setAttribute("aria-haspopup", "menu");
      btn.setAttribute("aria-expanded", "false");
      btn.append(icon(m.icon), m.label);
      const pop = document.createElement("div");
      pop.className = "menu-list";
      pop.setAttribute("role", "menu");
      pop.setAttribute("aria-label", m.label);
      for (const it of m.items) {
        if (it.sep) {
          pop.appendChild(Object.assign(document.createElement("div"), { className: "menu-sep" }));
          continue;
        }
        const el = document.createElement(it.href ? "a" : "button");
        el.className = "menu-item";
        el.setAttribute("role", "menuitem");
        if (it.href) Object.assign(el, { href: it.href, target: "_blank", rel: "noopener noreferrer" });
        el.append(icon(it.icon), Object.assign(document.createElement("span"), { className: "menu-label", textContent: it.label }));
        if (it.hint) el.append(Object.assign(document.createElement("span"), { className: "menu-hint", textContent: it.hint }));
        el.addEventListener("click", () => { closeMenus(); if (it.run) it.run(); });
        it.el = el;
        pop.appendChild(el);
      }
      menu.append(btn, pop);
      bar.appendChild(menu);

      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const open = !menu.classList.contains("open");
        closeMenus();
        if (open) openMenu(menu, m);
      });
      // Hovering across the bar switches menus once one is open, like a desktop menubar.
      btn.addEventListener("mouseenter", () => {
        const current = document.querySelector(".menu.open");
        if (current && current !== menu) { closeMenus(); openMenu(menu, m); }
      });
    }
    document.addEventListener("click", (ev) => { if (!ev.target.closest(".menu")) closeMenus(); });
  }

  function openMenu(menu, m) {
    for (const it of m.items) if (it.el && it.disabled) it.el.disabled = it.disabled();
    menu.classList.add("open");
    menu.querySelector(".menu-btn").setAttribute("aria-expanded", "true");
  }

  function closeMenus() {
    document.querySelectorAll(".menu.open").forEach((m) => {
      m.classList.remove("open");
      m.querySelector(".menu-btn").setAttribute("aria-expanded", "false");
    });
  }

  function setupKeys() {
    document.addEventListener("keydown", (ev) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if (ev.key === "Escape") { closeMenus(); closeModal(); return; }
      if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey) {
        const k = ev.key.toLowerCase();
        if (k === "s") { ev.preventDefault(); save(); }
        else if (k === "o") { ev.preventDefault(); pickFile(); }
        return;
      }
      if (ev.key === "?" && !typing) { ev.preventDefault(); openShortcuts(); }
    });
  }

  function init() {
    renderMenus();
    setupKeys();
  }

  return { init, openShared, loadDemo, openDemos, snapshot: collect, toast };
})();
