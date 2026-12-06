(() => {
  "use strict";

  const root = document.documentElement;
  const toggle = document.getElementById("motion-toggle");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const hero = document.querySelector(".hero");
  const scene = hero?.querySelector(".hero-scene");
  const ribbon = document.querySelector(".river-type");
  let userPaused = false;
  let frame = 0;
  let heroVisible = true;

  // Two equal runs meet at the same separator, even after the fonts load.
  if (ribbon?.children.length && ribbon.getAttribute("aria-hidden") === "true") {
    const run = document.createElement("div");
    run.className = "river-run";
    run.append(...ribbon.childNodes);
    if (!run.lastElementChild.matches("i")) run.append(document.createElement("i"));

    const track = document.createElement("div");
    track.className = "river-track";
    track.append(run, run.cloneNode(true));
    ribbon.append(track);
    ribbon.classList.add("river-loop");
  }

  if (scene) {
    const reflection = document.createElement("div");
    reflection.className = "river-reflection";
    reflection.setAttribute("aria-hidden", "true");
    scene.append(reflection);
  }

  function queueParallax() {
    if (!hero || !heroVisible || document.hidden || root.dataset.motion !== "on" || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (root.dataset.motion !== "on") return;
      const bounds = hero.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -bounds.top / Math.max(1, bounds.height)));
      // The image has 4.5% overscan on each edge.
      hero.style.setProperty("--river-lift", (progress * 4).toFixed(2) + "%");
    });
  }

  function syncMotion() {
    const paused = reduced.matches || userPaused || !toggle;
    root.dataset.motion = paused ? "off" : "on";
    if (toggle) {
      toggle.hidden = reduced.matches;
      toggle.setAttribute("aria-label", "Пауза анимации");
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.title = paused ? "Продолжить анимацию" : "Остановить анимацию";
    }
    if (paused) {
      hero?.classList.remove("motion-intro");
      document.querySelectorAll(".motion-enter").forEach(item => item.classList.remove("motion-enter"));
    }
    window.dispatchEvent(new CustomEvent("site:motion", { detail: { paused } }));
    queueParallax();
  }

  toggle?.addEventListener("click", () => {
    userPaused = !userPaused;
    syncMotion();
  });
  reduced.addEventListener("change", syncMotion);
  syncMotion();

  if (hero && root.dataset.motion === "on" && !location.hash) {
    hero.classList.add("motion-intro");
    window.setTimeout(() => hero.classList.remove("motion-intro"), 1450);
  }

  if ("IntersectionObserver" in window) {
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle("motion-outside", !entry.isIntersecting);
        if (entry.target === hero) {
          heroVisible = entry.isIntersecting;
          queueParallax();
        }
      }
    });
    [hero, ribbon, document.querySelector(".monogram-art")].forEach(item => {
      if (item) visibility.observe(item);
    });

    // Keep the resting state fully visible. Navigation, printing and a failed
    // observer must all leave every heading and action accessible.
    const entrances = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entrances.unobserve(entry.target);
        if (root.dataset.motion === "on" && !entry.target.closest(":target")) {
          entry.target.classList.add("motion-enter");
          window.setTimeout(() => entry.target.classList.remove("motion-enter"), 750);
        }
      }
    }, { rootMargin: "0px 0px -4%" });
    document.querySelectorAll(
      ".section h2, .steps li, .service-list li, .faq-list details, .monogram-art"
    ).forEach(item => entrances.observe(item));
  }

  window.addEventListener("scroll", queueParallax, { passive: true });
  window.addEventListener("resize", queueParallax);
  document.addEventListener("visibilitychange", queueParallax);

  const art = document.querySelector(".monogram-art");
  if (art && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    art.addEventListener("pointermove", event => {
      if (root.dataset.motion !== "on") return;
      const box = art.getBoundingClientRect();
      art.style.setProperty("--glow-x", (event.clientX - box.left) + "px");
      art.style.setProperty("--glow-y", (event.clientY - box.top) + "px");
    });
  }
})();

