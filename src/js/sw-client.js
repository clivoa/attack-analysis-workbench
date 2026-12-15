/* Service worker registration and the "new version available" prompt.
 * Production builds only: the dev server's hot reload and a caching worker
 * do not mix. */

import { t } from './i18n.js'

export function registerServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  const base = import.meta.env.BASE_URL;
  let requested = false;

  navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).then((reg) => {
    // A worker that is installed while another controls the page is an update.
    const offer = (worker) => { if (worker && navigator.serviceWorker.controller) showUpdate(worker); };
    offer(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const worker = reg.installing;
      worker.addEventListener("statechange", () => { if (worker.state === "installed") offer(worker); });
    });
    // Long-lived tabs: look for a new deploy every hour.
    setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
  }).catch(() => { /* no offline support — the app still works online */ });

  // Reload only for an update the user accepted, not for the first install's clients.claim().
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (requested) location.reload();
  });

  function showUpdate(worker) {
    if (document.getElementById("update-banner")) return;
    const bar = document.createElement("div");
    bar.id = "update-banner";
    bar.className = "update-banner";
    bar.setAttribute("role", "status");
    const btn = Object.assign(document.createElement("button"), { className: "btn mini", textContent: t("sw.reload") });
    btn.addEventListener("click", () => {
      requested = true;
      worker.postMessage({ type: "SKIP_WAITING" });
    });
    bar.append(Object.assign(document.createElement("span"), { textContent: t("sw.update") }), btn);
    document.body.appendChild(bar);
  }

  window.addEventListener("offline", () => window.Workspace.toast(t("sw.offline")));
  window.addEventListener("online", () => window.Workspace.toast(t("sw.online")));
}
