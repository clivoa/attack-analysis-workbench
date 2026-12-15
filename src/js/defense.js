/* Defense Planner — mitigations ranked by coverage of the threat profile's techniques. */

import { S, esc, profileHeat } from './app.js'
import { t } from './i18n.js'

export const Defense = (() => {

  function render() {
    S.dirty.defense = false;
    const heat = profileHeat();
    const el = document.getElementById("defense");

    const scope = heat.exact;
    const totalTechs = scope.size;
    const totalWeight = [...scope.values()].reduce((a, r) => a + r.count, 0);

    const ranked = Object.entries(S.data.mitigations).map(([mid, m]) => {
      const covered = m.techniques.filter((t) => scope.has(t));
      const weight = covered.reduce((a, t) => a + scope.get(t).count, 0);
      return { mid, m, covered, weight };
    }).filter((r) => r.covered.length)
      .sort((a, b) => b.weight - a.weight || b.covered.length - a.covered.length);

    const unmitigated = [...scope.keys()]
      .filter((t) => !S.idx.techMitigations.has(t))
      .sort((a, b) => scope.get(b).count - scope.get(a).count);

    const topTechs = [...scope.entries()]
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 15);
    const maxFreq = topTechs.length ? topTechs[0][1].count : 1;

    const banner = heat.isFallback
      ? `<div class="def-banner">${t("defense.bannerGlobal", { n: heat.size })}</div>`
      : `<div class="def-banner focus">${t("defense.bannerProfile", { n: heat.size, techs: totalTechs })}</div>`;

    el.innerHTML = `
      ${banner}
      <div class="def-grid">
        <div class="def-main">
          <div class="section-title">${t("defense.ranked")} <span class="count">${ranked.length}</span></div>
          <p class="def-explain">${t("defense.rankedExplain")}</p>
          <ol class="mit-list">
            ${ranked.map((r, i) => mitigationRow(r, i, totalWeight)).join("")}
          </ol>
        </div>

        <div class="def-side">
          <div class="section-title">${t("defense.mostUsed")} <span class="count">${t("defense.top", { n: topTechs.length })}</span></div>
          <ul class="freq-list">
            ${topTechs.map(([tid, rec]) => {
              const tech = S.data.techniques[tid];
              return `<li class="freq-item" data-id="${tid}">
                <span class="f-name"><span class="tid">${tid}</span>${esc(tech.name)}</span>
                <span class="overlap-bar"><div style="width:${(rec.count / maxFreq) * 100}%"></div></span>
                <span class="f-count">${rec.count}</span>
              </li>`;
            }).join("")}
          </ul>

          <div class="section-title">${t("defense.blind")} <span class="count">${unmitigated.length}</span></div>
          <p class="def-explain">${t("defense.blindExplain")}</p>
          <div class="chips">
            ${unmitigated.slice(0, 30).map((tid) =>
              `<span class="chip clickable warn" data-id="${tid}"><span class="tid">${tid}</span>${esc(S.data.techniques[tid].name)}</span>`
            ).join("")}
            ${unmitigated.length > 30 ? `<span class="chip">${t("common.more", { n: unmitigated.length - 30 })}</span>` : ""}
          </div>
        </div>
      </div>`;

    el.querySelectorAll("[data-id]").forEach((n) =>
      n.addEventListener("click", (ev) => {
        ev.stopPropagation();
        window.Panel.show(n.dataset.id);
      }));

    el.querySelectorAll(".mit-toggle").forEach((btn) =>
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const row = btn.closest(".mit-item");
        row.classList.toggle("open");
        btn.textContent = row.classList.contains("open") ? t("defense.hideTechs") : t("defense.showTechs");
      }));
  }

  function mitigationRow(r, i, totalWeight) {
    const pct = totalWeight ? (r.weight / totalWeight) * 100 : 0;
    const coveredSorted = [...r.covered].sort((a, b) => a.localeCompare(b));
    return `
      <li class="mit-item">
        <div class="mit-row">
          <span class="mit-rank">${i + 1}</span>
          <div class="mit-body">
            <div class="mit-head">
              <span class="mit-name" data-id="${r.mid}">${esc(r.m.name)} <span class="tid">${r.mid}</span></span>
              <span class="mit-stat">${t("defense.mitStat", { n: r.covered.length, pct: pct.toFixed(1) })}</span>
            </div>
            <div class="mit-bar"><div style="width:${pct}%"></div></div>
            <div class="mit-desc">${esc(r.m.desc)}</div>
            <button class="mit-toggle">${t("defense.showTechs")}</button>
            <div class="mit-techs chips">
              ${coveredSorted.map((tid) =>
                `<span class="chip clickable" data-id="${tid}"><span class="tid">${tid}</span>${esc(S.data.techniques[tid].name)}</span>`
              ).join("")}
            </div>
          </div>
        </div>
      </li>`;
  }

  function init() {}

  return { init, render };
})();
