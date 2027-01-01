// Consent controls on the public home page. A normal page load serves banners.
(() => {
  const consent = document.getElementById("adsterra-consent");
  if (!consent || !window.WordMakerAds?.adsterra) return;
  const allow = document.getElementById("adsterra-allow");
  const stop = document.getElementById("adsterra-stop");
  const status = document.getElementById("adsterra-status");
  const key = "wm-adsterra-consent-v2";
  let allowed = false;
  try { allowed = sessionStorage.getItem(key) === "yes"; } catch {}
  consent.hidden = false;
  allow.hidden = allowed;
  stop.hidden = !allowed;
  const change = value => {
    try {
      if (value) sessionStorage.setItem(key, "yes");
      else sessionStorage.removeItem(key);
      location.reload();
    } catch {
      status.hidden = false;
      status.textContent = "Your browser does not allow advertising preferences to be stored. Optional ads remain off.";
      if (!value) {
        document.querySelectorAll(".ad-slot").forEach(slot => { slot.hidden = true; slot.replaceChildren(); });
        allow.hidden = false;
        stop.hidden = true;
      }
    }
  };
  allow.onclick = () => change(true);
  stop.onclick = () => change(false);
})();
