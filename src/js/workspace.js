/* Workspace — the File / Share / Help menus. Saves, opens and resets the whole
 * analysis state (threat profile, telemetry, rule inventory, backlog, graph),
 * encodes it into shareable links, stages demo scenarios, and hosts the
 * About, references and shortcuts dialogs. */

import {
  createElement, FilePlus, FolderOpen, Save, Sparkles, Upload, Layers, FileText, Braces,
  FileDown, Share2, Link, Link2, Download, CircleHelp, Compass, Keyboard, BookOpen, Info,
  FolderGit2, Bug, ScrollText, ShieldCheck, Languages,
} from 'lucide'
import { S, esc, getEnt, switchView, profileChanged } from './app.js'
import { t, lang, LANGS, setLang } from './i18n.js'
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
      title: t("demo.classic.title"),
      icon: "◉",
      color: "#5eead4",
      desc: t("demo.classic.desc"),
      profile: ["G0016", "G0032"],
      presets: ["Windows"],
      graph: ["G0016", "G0032"],
      view: "matrix",
    },
    agentic: {
      title: t("demo.agentic.title"),
      icon: "⌬",
      color: "#f472b6",
      desc: t("demo.agentic.desc"),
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
    toast(t("ws.saved"));
  }

  async function openFile(file) {
    try {
      if (file.size > LIMITS.fileBytes) throw new Error("too large");
      const ws = JSON.parse(await file.text());
      if (ws.format !== FORMAT) throw new Error("format");
      apply(ws);
      toast(t("ws.opened", { name: file.name }));
    } catch {
      toast(t("ws.notWorkspace"));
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
    if (!isEmpty() && !confirm(t("ws.confirmNew"))) return;
    apply({});
    toast(t("ws.new"));
  }

  function loadDemo(key) {
    const demo = DEMOS[key];
    if (!demo) return;
    if (!isEmpty() && !confirm(t("ws.confirmDemo", { title: demo.title }))) return;
    apply({ profile: demo.profile, graph: demo.graph });
    demo.presets.forEach((p) => window.Detect.applyPreset(p));
    switchView(demo.view);
    closeModal();
    toast(t("ws.demoLoaded", { title: demo.title }));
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
      if (size > cap) { reader.cancel(); throw new LinkError(t("link.tooBig")); }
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
    if (token.length > LIMITS.tokenChars) throw new LinkError(t("link.tooLong"));
    const m = token.match(/^([01])\.([A-Za-z0-9_-]+)$/);
    if (!m) throw new LinkError(t("link.damaged"));
    let bytes = unb64url(m[2]);
    if (m[1] === "1") bytes = await pipe(bytes, new DecompressionStream("deflate-raw"), LIMITS.decodedBytes);
    const ws = JSON.parse(new TextDecoder().decode(bytes));
    if (!ws || ws.format !== FORMAT) throw new LinkError(t("link.foreign"));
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
      note = ` — ${t("share.noRules")}`;
    }
    if (url.length > LIMITS.linkChars) {
      toast(t("share.tooLarge"));
      return;
    }
    await copy(url, t("share.copied") + note);
  }

  async function copy(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      toast(msg);
    } catch {
      prompt(t("share.prompt"), text);
    }
  }

  /* Called on boot for #ws=… links: preview, then load only on consent. */
  async function openShared(token) {
    history.replaceState(null, "", location.pathname);
    let ws;
    try {
      ws = await decode(token);
    } catch (err) {
      toast(err instanceof LinkError ? err.message : t("link.damaged"));
      return;
    }

    const n = (v) => (Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 0);
    const names = (Array.isArray(ws.profile) ? ws.profile : []).map((id) => getEnt(String(id))).filter(Boolean).map((e) => e.name);
    modal(`
      <h2>${t("shared.title")}</h2>
      <p class="tour-modal-sub">${t("shared.sub", { built: ws.attackVersion ? t("shared.built", { v: esc(ws.attackVersion) }) : "" })}</p>
      <ul class="ws-facts">
        <li>${t("shared.profile", { n: n(ws.profile) })}${names.length ? `: ${esc(names.slice(0, 6).join(", "))}${names.length > 6 ? "…" : ""}` : ""}</li>
        <li>${t("shared.logs", { n: n(ws.telemetry) })}</li>
        <li>${t("shared.rules", { n: n(ws.rules) })}</li>
        <li>${t("shared.backlog", { n: n(ws.backlog) })}</li>
      </ul>
      <div class="ws-actions">
        ${isEmpty() ? "" : `<button class="btn subtle mini" data-act="save-mine">${t("shared.saveMine")}</button>`}
        <button class="btn subtle mini" data-act="cancel">${t("shared.keep")}</button>
        <button class="btn mini" data-act="load">${t("shared.open")}</button>
      </div>`, (act) => {
      if (act === "save-mine") { save(); return false; }
      if (act === "load") { apply(ws); toast(t("shared.opened")); }
    });
  }

  /* ---------- Dialogs ---------- */

  function openDemos() {
    modal(`
      <h2>${t("demos.title")}</h2>
      <p class="tour-modal-sub">${t("demos.sub", { link: `<a href="${REPO}/tree/main/scenarios" target="_blank" rel="noopener noreferrer">scenarios/</a>` })}</p>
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
    ["/", t("keys.search")],
    ["↑ ↓ Enter", t("keys.pick")],
    ["Esc", t("keys.esc")],
    ["?", t("keys.help")],
    [t("keys.dblclickKey"), t("keys.dblclick")],
    [t("keys.dragKey"), t("keys.drag")],
    ["← →", t("keys.tour")],
    ["Ctrl/⌘ + S", t("menu.save")],
    ["Ctrl/⌘ + O", t("menu.open")],
  ];

  function openShortcuts() {
    modal(`
      <h2>${t("keys.title")}</h2>
      <table class="ws-keys">
        ${SHORTCUTS.map(([k, v]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(v)}</td></tr>`).join("")}
      </table>
      <p class="tour-modal-sub ws-gap">${t("keys.deepLinks")} <code>#matrix</code>, <code>#detect</code>, <code>#defense</code>, any ATT&CK ID (<code>#G0016</code>, <code>#T1055.001</code>), <code>#detect=T1053.005</code>, <code>#tour=engineer</code>.</p>`);
  }

  const REFS = [
    [t("refs.data"), [
      ["MITRE ATT&CK", "https://attack.mitre.org/", t("refs.attack")],
      ["attack-stix-data", "https://github.com/mitre-attack/attack-stix-data", t("refs.stix")],
      ["SigmaHQ", "https://github.com/SigmaHQ/sigma", t("refs.sigma")],
    ]],
    [t("refs.tools"), [
      ["ATT&CK Navigator", "https://github.com/mitre-attack/attack-navigator", t("refs.navigator")],
      ["MITRE ATLAS", "https://atlas.mitre.org/", t("refs.atlas")],
      ["MITRE D3FEND", "https://d3fend.mitre.org/", t("refs.d3fend")],
      ["Mappings Explorer", "https://center-for-threat-informed-defense.github.io/mappings-explorer/", t("refs.mappings")],
      ["Attack Flow", "https://github.com/center-for-threat-informed-defense/attack-flow", t("refs.flow")],
      ["DeTT&CT", "https://github.com/rabobank-cdc/DeTTECT", t("refs.dettect")],
      ["Atomic Red Team", "https://github.com/redcanaryco/atomic-red-team", t("refs.atomic")],
    ]],
    [t("refs.agents"), [
      ["ARTEX", "https://github.com/BaaRai/ARTEX", t("refs.artex")],
      ["ARTEMIS", "https://github.com/Stanford-Trinity/ARTEMIS", t("refs.artemis")],
      ["PentestGPT", "https://github.com/GreyDGL/PentestGPT", t("refs.pentestgpt")],
      ["PentAGI", "https://github.com/vxcontrol/pentagi", t("refs.pentagi")],
      ["Strix", "https://github.com/usestrix/strix", t("refs.strix")],
      ["CAI", "https://github.com/aliasrobotics/cai", t("refs.cai")],
      ["Shannon", "https://github.com/KeygraphHQ/shannon", t("refs.shannon")],
      ["HexStrike AI", "https://github.com/0x4m4/hexstrike-ai", t("refs.hexstrike")],
      ["Cairn", "https://github.com/oritera/Cairn", t("refs.cairn")],
      ["XBOW", "https://xbow.com/", t("refs.xbow")],
    ]],
    [t("refs.wild"), [
      [t("refs.c0062.name"), "https://attack.mitre.org/campaigns/C0062/", t("refs.c0062")],
      [t("refs.c0064.name"), "https://attack.mitre.org/campaigns/C0064/", t("refs.c0064")],
      [t("refs.report.name"), "https://www.anthropic.com/news/disrupting-AI-espionage", t("refs.report")],
      [t("refs.artexReport.name"), "https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/", t("refs.artexReport")],
      [t("refs.study.name"), "https://arxiv.org/abs/2512.09882", t("refs.study")],
    ]],
  ];

  function openReferences() {
    modal(`
      <h2>${t("menu.refs")}</h2>
      <p class="tour-modal-sub">${t("refs.intro")}</p>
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
        <p class="ws-about-tag">${t("about.tag")}</p>
        <p class="ws-about-meta">${t("about.meta", { v: esc(version), attack: esc(S.data.attackVersion || "?") })}${sigma ? ` · ${t("about.sigma", { n: sigma.ruleCount, date: esc(sigma.generated) })}` : ""}</p>
        <p class="tour-modal-sub">${t("about.text")}</p>
        <div class="ws-actions ws-about-actions">
          <a class="btn mini" href="${LINKS.repo}" ${ext}>${t("about.star")}</a>
          <a class="btn subtle mini" href="${LINKS.issues}" ${ext}>${t("menu.issue")}</a>
        </div>
        <div class="ws-about-links">
          <a href="${LINKS.changelog}" ${ext}>${t("menu.releases")}</a>
          <a href="${LINKS.security}" ${ext}>${t("menu.security")}</a>
          <a href="${LINKS.license}" ${ext}>${t("about.license")}</a>
          <a href="#" data-act="refs">${t("about.refs")}</a>
        </div>
        <p class="ws-about-legal">${t("about.legal", { tou: `<a href="https://attack.mitre.org/resources/legal-and-branding/terms-of-use/" ${ext}>${t("about.tou")}</a>`, lucide: `<a href="https://lucide.dev/" ${ext}>Lucide</a>` })}</p>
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
    el.innerHTML = `<div class="tour-modal ws-modal" role="dialog" aria-modal="true"><button class="tour-x tour-modal-x" aria-label="${t("common.close")}">×</button>${html}</div>`;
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
    { id: "file", label: t("menu.file"), icon: FileText, items: [
      { label: t("menu.new"), icon: FilePlus, run: reset },
      { label: t("menu.open") + "…", icon: FolderOpen, run: pickFile, hint: "⌘O · .json" },
      { label: t("menu.save"), icon: Save, run: save, hint: "⌘S" },
      sep,
      { label: t("menu.demo"), icon: Sparkles, run: openDemos },
      sep,
      { label: t("menu.importRules"), icon: Upload, run: () => document.getElementById("rules-file").click(), hint: "Sigma · CSV · JSON" },
      { label: t("menu.exportLayer"), icon: Layers, run: () => document.getElementById("export-layer").click() },
      { label: t("menu.exportPlan"), icon: FileDown, run: () => document.getElementById("dt-export-md").click(), hint: ".md" },
      { label: t("menu.exportPlan"), icon: Braces, run: () => document.getElementById("dt-export-json").click(), hint: ".json" },
    ] },
    { id: "share", label: t("menu.share"), icon: Share2, items: [
      { label: t("menu.shareLink"), icon: Link, run: shareLink, hint: t("menu.shareLinkHint"), disabled: isEmpty },
      { label: t("menu.viewLink"), icon: Link2, run: () => copy(location.href, t("share.viewCopied")) },
      sep,
      { label: t("menu.download"), icon: Download, run: save, hint: ".json" },
    ] },
    { id: "help", label: t("menu.help"), icon: CircleHelp, items: [
      { label: t("menu.tours"), icon: Compass, run: () => window.Tour.open() },
      { label: t("menu.demos"), icon: Sparkles, run: openDemos },
      { label: t("keys.title"), icon: Keyboard, run: openShortcuts, hint: "?" },
      { label: t("menu.refs"), icon: BookOpen, run: openReferences },
      sep,
      ...Object.entries(LANGS).map(([code, l]) => ({
        label: l.label, icon: Languages, run: () => setLang(code), hint: code === lang ? "✓" : "",
      })),
      sep,
      { label: t("menu.source"), icon: FolderGit2, href: LINKS.repo },
      { label: t("menu.issue"), icon: Bug, href: LINKS.issues },
      { label: t("menu.releases"), icon: ScrollText, href: LINKS.changelog },
      { label: t("menu.security"), icon: ShieldCheck, href: LINKS.security },
      sep,
      { label: t("menu.about"), icon: Info, run: openAbout },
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

  /* Top-bar language switch: shows the current language, cycles to the next. */
  function setupLangToggle() {
    const codes = Object.keys(LANGS);
    const next = codes[(codes.indexOf(lang) + 1) % codes.length];
    const btn = document.getElementById("lang-toggle");
    btn.textContent = LANGS[lang].short;
    btn.title = t("lang.switch", { current: LANGS[lang].label, next: LANGS[next].label });
    btn.setAttribute("aria-label", btn.title);
    btn.addEventListener("click", () => setLang(next));
  }

  function init() {
    renderMenus();
    setupLangToggle();
    setupKeys();
  }

  return { init, openShared, loadDemo, openDemos, snapshot: collect, toast };
})();
