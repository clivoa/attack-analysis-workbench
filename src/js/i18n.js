/* Internationalisation — UI strings only. ATT&CK content (names, descriptions,
 * analytics) stays in English, the language of the official dataset.
 *
 * The language is fixed for the lifetime of a page: it is resolved once at
 * load (saved choice → browser language → English) and switching saves the
 * choice and reloads, which is cheap because all state lives in localStorage. */

import en from '../i18n/en.js'
import ptBR from '../i18n/pt-BR.js'

export const LANGS = {
  en: { label: "English", short: "EN", dict: en },
  "pt-BR": { label: "Português (Brasil)", short: "PT", dict: ptBR },
};

const LANG_KEY = "aaw-lang";

function resolve() {
  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch { /* storage blocked */ }
  if (saved && LANGS[saved]) return saved;
  for (const l of navigator.languages || [navigator.language || ""]) {
    if (LANGS[l]) return l;
    if (l.toLowerCase().startsWith("pt")) return "pt-BR";
  }
  return "en";
}

export const lang = resolve();
const dict = LANGS[lang].dict;
const plurals = new Intl.PluralRules(lang);
const numbers = new Intl.NumberFormat(lang);

/* t("key", { n: 3, name }) — `{var}` placeholders; numbers are localised.
 * An entry may be { one, other } (CLDR plural forms), picked by vars.n.
 * Values are inserted as-is: escape user data before passing it in. */
export function t(key, vars = {}) {
  let s = dict[key] ?? en[key] ?? key;
  if (typeof s === "object") s = s[plurals.select(vars.n ?? 0)] ?? s.other;
  return s.replace(/\{(\w+)\}/g, (m, k) => {
    if (!(k in vars)) return m;
    const v = vars[k];
    return typeof v === "number" ? numbers.format(v) : v;
  });
}

export const fmt = (n) => numbers.format(n);

export function setLang(l) {
  if (!LANGS[l] || l === lang) return;
  try { localStorage.setItem(LANG_KEY, l); } catch { /* storage blocked */ }
  location.reload();
}

/* Static markup: data-i18n (text), data-i18n-html (trusted markup from the
 * dictionaries) and data-i18n-attr="placeholder:key;title:key". */
export function applyStatic(root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  root.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    for (const pair of el.dataset.i18nAttr.split(";")) {
      const [attr, key] = pair.split(":");
      el.setAttribute(attr, t(key));
    }
  });
}
