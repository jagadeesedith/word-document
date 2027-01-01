/* Runs synchronously while the browser parses an ad position on the public page.
 * The provider's original atOptions + script pair is inserted in page order.
 * Never import this file in editor.html. No artificial refreshes or impressions.
 */
(() => {
  const script = document.currentScript;
  if (!script || document.readyState !== "loading" || !window.WordMakerAds?.adsterra) return;
  let allowed = false;
  try { allowed = sessionStorage.getItem("wm-adsterra-consent-v2") === "yes"; } catch {}
  if (!allowed) return;
  const placement = script.dataset.placement;
  const slot = script.closest(".ad-slot");
  if (!slot) return;
  const width = document.documentElement.clientWidth;
  // Allow for container padding / scrollbar. Do not load an oversized unit.
  const units = {
    desktop: ["5d0469228e18866065a8b9802b9a8177", 728, 90],
    mobile: ["107b71a15397cdfc33209eb65f6ae1a9", 320, 50],
    footer: ["0d4391a1d27a31dbf98a8f4e6eba0794", 300, 250]
  };
  const name = placement === "responsive" ? (width >= 780 ? "desktop" : "mobile") : placement === "footer" ? "footer" : null;
  if (!name) return;
  const [key, w, h] = units[name];
  if (width < w + 28) return;
  slot.hidden = false;
  slot.style.minHeight = (h + 26) + "px";
  const options = { key, format: "iframe", height: h, width: w, params: {} };
  // The supplied embed expects a global atOptions. Parser insertion preserves
  // the order and placement of the official snippet without a custom sandbox.
  document.write('<script>atOptions = ' + JSON.stringify(options) + ';<\/script>' +
    '<script data-cfasync="false" src="https://bauval.org/22/' + key + '"><\/script>');
})();
