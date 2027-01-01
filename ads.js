(() => {
  if (!window.WordMakerAds?.adsterra) return;
  const units = {
    mobile: ["107b71a15397cdfc33209eb65f6ae1a9", 320, 50],
    desktop: ["5d0469228e18866065a8b9802b9a8177", 728, 90],
    footer: ["0d4391a1d27a31dbf98a8f4e6eba0794", 300, 250],
  };
  const slots = [...document.querySelectorAll("[data-adsterra]")];
  const consent = document.getElementById("adsterra-consent");
  let observer;
  function load(slot) {
    if (slot.querySelector("iframe")) return;
    const unit =
      units[
        slot.dataset.adsterra === "responsive"
          ? slot.clientWidth >= 728
            ? "desktop"
            : "mobile"
          : "footer"
      ];
    const [key, width, height] = unit;
    if (slot.clientWidth < width) return;
    const frame = document.createElement("iframe");
    frame.title = "Advertisement";
    frame.setAttribute("sandbox", "allow-scripts");
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.width = width;
    frame.height = height;
    frame.srcdoc = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;overflow:hidden"><script>window.atOptions=${JSON.stringify({ key, format: "iframe", height, width, params: {} })};<\/script><script data-cfasync="false" src="https://bauval.org/22/${key}"><\/script></body></html>`;
    slot.append(frame);
  }
  function enable() {
    slots.forEach((s) => (s.hidden = false));
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) load(e.target);
          }),
        { rootMargin: "150px" },
      );
      slots.forEach((s) => observer.observe(s));
    } else slots.forEach(load);
  }
  consent.hidden = false;
  document.getElementById("adsterra-allow").onclick = () => {
    enable();
    document.getElementById("adsterra-allow").hidden = true;
    document.getElementById("adsterra-stop").hidden = false;
  };
  document.getElementById("adsterra-stop").onclick = () => {
    observer?.disconnect();
    slots.forEach((s) => {
      s.querySelector("iframe")?.remove();
      s.hidden = true;
    });
    document.getElementById("adsterra-allow").hidden = false;
    document.getElementById("adsterra-stop").hidden = true;
  };
})();
