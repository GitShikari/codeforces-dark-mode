// Codeforces Dark Mode Toggle
// - Sites with a native theme (m1.codeforces.com etc.): drive <html data-theme="dark"> + localStorage "micro-theme".
// - Classic codeforces.com: set <html data-cf-dark>, styled by dark.css.
// - Adds ONE floating toggle button (top-right) on pages that don't already have the site's own toggle.
// - Remembers the last state: chrome.storage.sync (shared across tabs/subdomains) + a localStorage
//   cache so the right theme is applied instantly at page start (no white flash).
(() => {
  const root = document.documentElement;
  const CACHE = "cf-dark-cache";
  const BTN_ID = "cf-dark-toggle-btn";
  let applying = false;

  const readCache = () => { try { return localStorage.getItem(CACHE) === "1"; } catch (e) { return false; } };
  const writeCache = on => { try { localStorage.setItem(CACHE, on ? "1" : "0"); } catch (e) {} };

  const nativeToggle = () => document.querySelector(".theme-toggle:not(#" + BTN_ID + ")");
  const hasNative = () =>
    !!nativeToggle() || getComputedStyle(root).getPropertyValue("--color-background").trim() !== "";

  let state = readCache();

  function apply(on) {
    applying = true;
    writeCache(on);
    if (document.body && hasNative()) {
      root.removeAttribute("data-cf-dark");
      if (on) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
      try { localStorage.setItem("micro-theme", on ? "dark" : "light"); } catch (e) {}
      const b = nativeToggle();
      if (b) {
        b.setAttribute("aria-pressed", String(on));
        const t = on ? "Switch to light theme" : "Switch to dark theme";
        b.setAttribute("aria-label", t); b.title = t;
      }
      removeButton();
    } else {
      if (on) root.setAttribute("data-cf-dark", ""); else root.removeAttribute("data-cf-dark");
      if (document.body) ensureButton();
    }
    updateButton(on);
    applying = false;
  }

  function setState(on) {
    state = on;
    apply(on);
    chrome.storage.sync.set({ cfDark: on });
  }

  // ---------- floating button ----------
  function ensureButton() {
    if (document.getElementById(BTN_ID)) return;           // one button per page, ever
    const b = document.createElement("button");
    b.id = BTN_ID;
    b.type = "button";
    b.innerHTML = '<span class="cfdt-sun">\u2600</span><span class="cfdt-moon">\u263E</span><span class="cfdt-thumb"></span>';
    b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); setState(!state); });
    document.body.appendChild(b);
    updateButton(state);
  }
  function removeButton() { const b = document.getElementById(BTN_ID); if (b) b.remove(); }
  function updateButton(on) {
    const b = document.getElementById(BTN_ID);
    if (!b) return;
    b.setAttribute("aria-pressed", String(on));
    const t = on ? "Switch to light theme (Alt+Shift+D)" : "Switch to dark theme (Alt+Shift+D)";
    b.title = t; b.setAttribute("aria-label", t);
  }

  // ---------- startup ----------
  if (state) root.setAttribute(root.getAttribute("data-theme") === "dark" ? "data-theme" : "data-cf-dark", root.getAttribute("data-theme") === "dark" ? "dark" : "");

  chrome.storage.sync.get("cfDark").then(({ cfDark }) => {
    if (typeof cfDark === "boolean" && cfDark !== state) { state = cfDark; }
    apply(state);
  });
  const onReady = () => apply(state);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady); else onReady();

  // Other tabs / toolbar icon / keyboard shortcut
  chrome.storage.onChanged.addListener(ch => {
    if (ch.cfDark && ch.cfDark.newValue !== state) { state = ch.cfDark.newValue; apply(state); }
  });

  // Site's own toggle clicked (native sites) -> keep our setting in sync
  new MutationObserver(() => {
    if (applying || !document.body || !hasNative()) return;
    const on = root.getAttribute("data-theme") === "dark";
    if (on !== state) { state = on; writeCache(on); chrome.storage.sync.set({ cfDark: on }); }
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();
