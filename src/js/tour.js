/* Guided tours — persona-based interactive walkthroughs. */

import { S, esc, switchView, profileChanged } from './app.js'
import { t } from './i18n.js'

export const Tour = (() => {
  const TOURED_KEY = "attack-workbench-toured";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const setProfile = (ids) => { S.profile = new Set(ids); profileChanged(); };

  const EXAMPLE_PROFILE = ["G0016", "G0032"]; // APT29 + Lazarus Group

  const TOURS = {
    overview: {
      title: t("tour.overview.title"),
      icon: "◉",
      color: "#5eead4",
      minutes: 2,
      desc: t("tour.overview.desc"),
      steps: [
        {
          title: t("tour.overview.0.title"),
          body: t("tour.overview.0.body"),
        },
        {
          target: ".tabs",
          title: t("tour.overview.1.title"),
          body: t("tour.overview.1.body"),
        },
        {
          target: ".search-wrap",
          title: t("tour.overview.2.title"),
          body: t("tour.overview.2.body"),
        },
        {
          target: ".profile-bar",
          title: t("tour.overview.3.title"),
          before: async () => setProfile(EXAMPLE_PROFILE),
          body: t("tour.overview.3.body"),
        },
        {
          target: "#panel",
          title: t("tour.overview.4.title"),
          before: async () => window.Panel.show("G0016"),
          body: t("tour.overview.4.body"),
        },
        {
          title: t("tour.overview.5.title"),
          body: t("tour.overview.5.body"),
          final: true,
        },
      ],
    },

    cti: {
      title: t("tour.cti.title"),
      icon: "◎",
      color: "#f472b6",
      minutes: 4,
      desc: t("tour.cti.desc"),
      steps: [
        {
          title: t("tour.cti.0.title"),
          body: t("tour.cti.0.body"),
        },
        {
          target: ".search-wrap",
          title: t("tour.cti.1.title"),
          body: t("tour.cti.1.body"),
        },
        {
          target: "#panel",
          title: t("tour.cti.2.title"),
          before: async () => window.Panel.show("G0016"),
          body: t("tour.cti.2.body"),
        },
        {
          target: ".profile-chips",
          title: t("tour.cti.3.title"),
          before: async () => setProfile(EXAMPLE_PROFILE),
          body: t("tour.cti.3.body"),
        },
        {
          view: "explore",
          target: ".graph-wrap",
          title: t("tour.cti.4.title"),
          before: async () => {
            window.Graph.clear();
            window.Graph.addEntity("G0016");
            window.Graph.addEntity("G0032");
            await sleep(120);
            window.Graph.expand("G0016");
            await sleep(400);
          },
          body: t("tour.cti.4.body"),
        },
        {
          view: "matrix",
          target: "#matrix",
          title: t("tour.cti.5.title"),
          body: t("tour.cti.5.body"),
        },
        {
          target: "#export-layer",
          title: t("tour.cti.6.title"),
          body: t("tour.cti.6.body"),
        },
        {
          title: t("tour.cti.7.title"),
          body: t("tour.cti.7.body"),
          final: true,
        },
      ],
    },

    engineer: {
      title: t("tour.engineer.title"),
      icon: "◈",
      color: "#fbbf24",
      minutes: 5,
      desc: t("tour.engineer.desc"),
      steps: [
        {
          title: t("tour.engineer.0.title"),
          body: t("tour.engineer.0.body"),
        },
        {
          target: ".profile-bar",
          title: t("tour.engineer.1.title"),
          before: async () => setProfile(EXAMPLE_PROFILE),
          body: t("tour.engineer.1.body"),
        },
        {
          view: "detect",
          target: "#dt-scoring-note",
          title: t("tour.engineer.2.title"),
          body: t("tour.engineer.2.body"),
        },
        {
          target: ".telemetry-rail",
          title: t("tour.engineer.3.title"),
          before: async () => { window.Detect.applyPreset("Windows"); await sleep(100); },
          body: t("tour.engineer.3.body"),
        },
        {
          target: "#dt-summary",
          title: t("tour.engineer.4.title"),
          body: t("tour.engineer.4.body"),
        },
        {
          target: ".wl-item .wl-row",
          title: t("tour.engineer.5.title"),
          body: t("tour.engineer.5.body"),
        },
        {
          target: ".dcard",
          title: t("tour.engineer.6.title"),
          before: async () => { window.Detect.focus("T1053.005"); await sleep(150); },
          body: t("tour.engineer.6.body"),
        },
        {
          target: ".wl-status",
          title: t("tour.engineer.7.title"),
          body: t("tour.engineer.7.body"),
        },
        {
          target: "#dt-export-md",
          title: t("tour.engineer.8.title"),
          before: async () => { window.Detect.clearFilter(); await sleep(100); },
          body: t("tour.engineer.8.body"),
        },
        {
          title: t("tour.engineer.9.title"),
          body: t("tour.engineer.9.body"),
          final: true,
        },
      ],
    },

    soc: {
      title: t("tour.soc.title"),
      icon: "◍",
      color: "#818cf8",
      minutes: 3,
      desc: t("tour.soc.desc"),
      steps: [
        {
          title: t("tour.soc.0.title"),
          body: t("tour.soc.0.body"),
        },
        {
          target: ".profile-bar",
          title: t("tour.soc.1.title"),
          before: async () => setProfile(EXAMPLE_PROFILE),
          body: t("tour.soc.1.body"),
        },
        {
          view: "detect",
          target: "#dt-summary",
          title: t("tour.soc.2.title"),
          before: async () => { window.Detect.applyPreset("Windows"); await sleep(100); },
          body: t("tour.soc.2.body"),
        },
        {
          view: "defense",
          target: ".mit-list",
          title: t("tour.soc.3.title"),
          body: t("tour.soc.3.body"),
        },
        {
          target: ".def-side",
          title: t("tour.soc.4.title"),
          body: t("tour.soc.4.body"),
        },
        {
          view: "matrix",
          target: ".matrix-toolbar",
          title: t("tour.soc.5.title"),
          body: t("tour.soc.5.body"),
        },
        {
          title: t("tour.soc.6.title"),
          body: t("tour.soc.6.body"),
          final: true,
        },
      ],
    },
  };

  let active = null;
  let ui = null;

  function snapshot() {
    return { profile: [...S.profile], telemetry: window.Detect.getTelemetry() };
  }

  function restore(snap) {
    S.profile = new Set(snap.profile);
    profileChanged();
    window.Detect.setTelemetry(snap.telemetry);
    window.Detect.clearFilter();
    window.Graph.clear();
  }

  function buildUi() {
    const block = document.createElement("div");
    block.className = "tour-block";
    const spot = document.createElement("div");
    spot.className = "tour-spotlight";
    const pop = document.createElement("div");
    pop.className = "tour-pop";
    document.body.append(block, spot, pop);
    ui = { block, spot, pop };
  }

  function destroyUi() {
    if (!ui) return;
    ui.block.remove(); ui.spot.remove(); ui.pop.remove();
    ui = null;
  }

  async function start(key, at = 0) {
    if (!TOURS[key]) return;
    closeLauncher();
    if (active) endTour(false);
    active = { key, tour: TOURS[key], idx: -1, snapshot: snapshot() };
    buildUi();
    document.addEventListener("keydown", onKey);
    for (let i = 0; i < at && i < TOURS[key].steps.length; i++) {
      const s = TOURS[key].steps[i];
      if (s.view && S.view !== s.view) switchView(s.view);
      if (s.before) await s.before();
    }
    await goto(Math.min(at, TOURS[key].steps.length - 1));
  }

  async function goto(i) {
    const { tour } = active;
    if (i < 0 || i >= tour.steps.length) return;
    active.idx = i;
    const step = tour.steps[i];

    if (step.view && S.view !== step.view) switchView(step.view);
    if (step.before) await step.before();
    await sleep(80);

    renderPop(step, i, tour);
    position(step);
  }

  function position(step) {
    const { spot, pop } = ui;
    const target = step.target ? document.querySelector(step.target) : null;

    if (!target) {
      spot.style.opacity = "0";
      pop.style.left = `${(window.innerWidth - pop.offsetWidth) / 2}px`;
      pop.style.top = `${(window.innerHeight - pop.offsetHeight) / 2}px`;
      return;
    }

    target.scrollIntoView({ block: "nearest" });
    const r = target.getBoundingClientRect();
    const pad = 6;
    spot.style.opacity = "1";
    spot.style.left = `${r.left - pad}px`;
    spot.style.top = `${r.top - pad}px`;
    spot.style.width = `${r.width + pad * 2}px`;
    spot.style.height = `${r.height + pad * 2}px`;

    const pw = pop.offsetWidth, ph = pop.offsetHeight, gap = 14;
    let top = r.bottom + gap;
    if (top + ph > window.innerHeight - 10) top = r.top - ph - gap;
    if (top < 10) top = Math.max(10, (window.innerHeight - ph) / 2);
    let left = r.left + r.width / 2 - pw / 2;
    left = Math.max(10, Math.min(left, window.innerWidth - pw - 10));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  function renderPop(step, i, tour) {
    const last = i === tour.steps.length - 1;
    ui.pop.style.setProperty("--tc", tour.color);
    ui.pop.innerHTML = `
      <div class="tour-pop-head">
        <span class="tour-pop-tag">${tour.icon} ${esc(tour.title)}</span>
        <span class="tour-pop-count">${i + 1}/${tour.steps.length}</span>
        <button class="tour-x" title="${t("tour.end")}">×</button>
      </div>
      <h3>${step.title}</h3>
      <p>${step.body}</p>
      <div class="tour-pop-actions">
        ${i > 0 ? `<button class="btn subtle mini tour-back">${t("tour.back")}</button>` : ""}
        ${last
          ? `<button class="btn subtle mini tour-restore">${t("tour.restore")}</button>
             <button class="btn mini tour-keep">${t("tour.keep")}</button>`
          : `<button class="btn mini tour-next">${t("tour.next")}</button>`}
      </div>`;

    ui.pop.querySelector(".tour-x").addEventListener("click", () => endTour(true));
    const back = ui.pop.querySelector(".tour-back");
    if (back) back.addEventListener("click", () => goto(active.idx - 1));
    const next = ui.pop.querySelector(".tour-next");
    if (next) next.addEventListener("click", () => goto(active.idx + 1));
    const keep = ui.pop.querySelector(".tour-keep");
    if (keep) keep.addEventListener("click", () => endTour(false));
    const rest = ui.pop.querySelector(".tour-restore");
    if (rest) rest.addEventListener("click", () => endTour(true));
  }

  function onKey(ev) {
    if (!active) return;
    if (ev.key === "Escape") endTour(true);
    else if (ev.key === "ArrowRight") goto(active.idx + 1);
    else if (ev.key === "ArrowLeft") goto(active.idx - 1);
  }

  function endTour(restoreState) {
    document.removeEventListener("keydown", onKey);
    if (restoreState && active) restore(active.snapshot);
    active = null;
    destroyUi();
  }

  /* ---------- Launcher ---------- */

  function openLauncher() {
    closeLauncher();
    const el = document.createElement("div");
    el.className = "tour-modal-backdrop";
    el.id = "tour-launcher";
    el.innerHTML = `
      <div class="tour-modal">
        <button class="tour-x tour-modal-x" aria-label="${t("common.close")}">×</button>
        <h2>${t("tour.launcher.title")}</h2>
        <p class="tour-modal-sub">${t("tour.launcher.sub")}</p>
        <div class="tour-cards">
          ${Object.entries(TOURS).map(([key, tour]) => `
            <button class="tour-card" data-tour="${key}" style="--tc:${tour.color}">
              <span class="tour-card-icon">${tour.icon}</span>
              <span class="tour-card-body">
                <b>${esc(tour.title)}</b>
                <span>${esc(tour.desc)}</span>
              </span>
              <span class="tour-card-min">${t("tour.minutes", { n: tour.minutes })}</span>
            </button>`).join("")}
        </div>
        <p class="tour-modal-sub tour-modal-foot">${t("tour.launcher.foot")}</p>
      </div>`;
    document.body.appendChild(el);

    el.addEventListener("click", (ev) => { if (ev.target === el) closeLauncher(); });
    el.querySelector(".tour-modal-x").addEventListener("click", closeLauncher);
    el.querySelector("[data-demos]").addEventListener("click", (ev) => {
      ev.preventDefault();
      closeLauncher();
      window.Workspace.openDemos();
    });
    el.querySelectorAll("[data-tour]").forEach((b) =>
      b.addEventListener("click", () => start(b.dataset.tour)));
  }

  function closeLauncher() {
    const el = document.getElementById("tour-launcher");
    if (el) el.remove();
  }

  function init() {
    window.addEventListener("resize", () => {
      if (active) position(active.tour.steps[active.idx]);
    });
    if (!localStorage.getItem(TOURED_KEY) && !location.hash) {
      localStorage.setItem(TOURED_KEY, "1");
      setTimeout(openLauncher, 600);
    }
  }

  return { init, open: openLauncher, start };
})();
