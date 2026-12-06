(() => {
  "use strict";

  const toggle = document.getElementById("winter-toggle");
  if (!toggle) return;

  const root = document.documentElement;
  const hero = document.querySelector(".hero");
  const picture = hero?.querySelector(".hero-scene picture");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const highContrast = matchMedia("(forced-colors: active)");
  let effects;
  let frame = 0;
  let lastPaint = 0;
  let width = 0;
  let height = 0;
  let flakes = [];

  function decoration(tag, className) {
    const element = document.createElement(tag);
    element.className = className;
    element.setAttribute("aria-hidden", "true");
    return element;
  }

  function canvas(className, w, h) {
    const element = decoration("canvas", className);
    element.width = w;
    element.height = h;
    return element;
  }

  // Paint the fine vertical folds once. CSS moves the cached curtain as a single layer.
  function aurora() {
    const layer = canvas("winter-aurora", 1100, 430);
    const ctx = layer.getContext("2d");
    if (!ctx) return layer;
    ctx.globalCompositeOperation = "lighter";
    for (let x = 0; x < layer.width; x += 1) {
      const t = x / layer.width;
      const edge = 195 + 67 * Math.sin(t * 10) + 22 * Math.sin(t * 23);
      const shimmer = .68 + .13 * Math.sin(x * .4) + .12 * Math.random();
      const strength = shimmer * (.6 + .35 * Math.sin(t * 17));
      const band = ctx.createLinearGradient(0, edge - 225, 0, edge + 70);
      band.addColorStop(0, "rgba(113, 113, 255, 0)");
      band.addColorStop(.35, "rgba(143, 95, 255, " + strength * .4 + ")");
      band.addColorStop(.69, "rgba(25, 201, 193, " + strength * .74 + ")");
      band.addColorStop(.765, "rgba(85, 243, 172, " + strength * .85 + ")");
      band.addColorStop(.81, "rgba(32, 160, 151, " + strength * .35 + ")");
      band.addColorStop(1, "rgba(31, 155, 164, 0)");
      ctx.fillStyle = band;
      ctx.fillRect(x, 0, 1, layer.height);
    }
    return layer;
  }

  function stars() {
    const layer = canvas("winter-stars", 1100, 430);
    const ctx = layer.getContext("2d");
    if (!ctx) return layer;
    ctx.fillStyle = "#f2feff";
    for (let i = 0; i < 175; i += 1) {
      ctx.globalAlpha = .25 + Math.random() * .65;
      ctx.beginPath();
      ctx.arc(Math.random() * layer.width, Math.random() * 340, .35 + Math.random() * .72, 0, 2 * Math.PI);
      ctx.fill();
    }
    return layer;
  }

  function drawGarland() {
    const lights = effects.lights;
    const w = hero?.clientWidth || 0;
    if (!w) return;
    lights.width = w * 2;
    lights.height = 92;
    const ctx = lights.getContext("2d");
    if (!ctx) return;
    ctx.scale(2, 2);
    const spans = Math.max(2, Math.round(w / 240));
    const span = w / spans;
    const bulbs = Math.max(4, Math.round(span / 30));
    const colors = ["#ffda95", "#9dffdc", "#fff0c2", "#94d9ff"];
    const cord = x => 4 + 20 * Math.sin(Math.PI * x);
    ctx.strokeStyle = "rgba(174, 210, 226, .5)";
    for (let section = 0; section < spans; section += 1) {
      const start = section * span;
      ctx.beginPath();
      for (let step = 0; step <= 40; step += 1) {
        ctx.lineTo(start + span * step / 40, cord(step / 40));
      }
      ctx.stroke();
      for (let index = 0; index < bulbs; index += 1) {
        const x = start + (index + .5) * span / bulbs;
        const y = cord((index + .5) / bulbs);
        const color = colors[(section * bulbs + index) % colors.length];
        ctx.fillStyle = "#426074";
        ctx.fillRect(x - .8, y, 1.6, 5);
        const glow = ctx.createRadialGradient(x, y + 6, 1, x, y + 6, 13);
        glow.addColorStop(0, color + "a0");
        glow.addColorStop(1, color + "00");
        ctx.fillStyle = glow;
        ctx.fillRect(x - 13, y - 7, 26, 26);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x, y + 6, 1.8, 2.8, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  }

  function createEffects() {
    const sky = decoration("div", "winter-sky");
    sky.append(aurora(), stars());
    for (let i = 0; i < 3; i += 1) {
      const spark = decoration("span", "winter-spark");
      spark.textContent = "✦";
      sky.append(spark);
    }
    picture?.after(sky);
    const lights = canvas("winter-lights", 1, 1);
    hero?.append(lights);
    const snow = canvas("winter-snow", 1, 1);
    document.body.append(snow);
    return { sky, lights, snow, ctx: snow.getContext("2d") };
  }

  function fitViewport() {
    if (!effects) return;
    drawGarland();
    width = window.innerWidth;
    height = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    effects.snow.width = Math.round(width * scale);
    effects.snow.height = Math.round(height * scale);
    effects.ctx?.setTransform(scale, 0, 0, scale, 0, 0);
    const count = Math.min(180, Math.max(50, Math.round(width * height / 8500)));
    flakes = Array.from({ length: count }, () => {
      const depth = Math.random() ** 2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: .6 + depth * 2.1,
        opacity: .3 + Math.random() * .42,
        speed: 15 + depth * 48,
        drift: 5 + depth * 11,
        phase: Math.random() * 2 * Math.PI
      };
    });
    paintSnow(0);
  }

  function paintSnow(seconds) {
    const ctx = effects?.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#edfaff";
    for (const flake of flakes) {
      flake.phase += seconds * .85;
      flake.y += seconds * flake.speed;
      flake.x += seconds * (4 + Math.sin(flake.phase) * flake.drift);
      if (flake.y > height + 4) {
        flake.y = -4;
        flake.x = Math.random() * width;
      }
      if (flake.x > width + 4) flake.x = -4;
      if (flake.x < -4) flake.x = width + 4;
      ctx.globalAlpha = flake.opacity;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function animate(now) {
    if (now - lastPaint >= 1000 / 30) {
      paintSnow(Math.min((now - lastPaint) / 1000, .08));
      lastPaint = now;
    }
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    if (!effects) return;
    const paused = document.hidden || reduced.matches || highContrast.matches || root.dataset.motion === "off";
    effects.sky.classList.toggle("is-still", paused);
    if (!paused && effects.ctx) {
      lastPaint = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  function setWinter(enabled) {
    toggle.setAttribute("aria-pressed", String(enabled));
    toggle.title = enabled ? "Выключить новогоднее оформление" : "Включить новогоднее оформление";
    if (enabled) {
      root.dataset.winter = "on";
      effects = createEffects();
      fitViewport();
      window.addEventListener("resize", fitViewport);
    } else {
      delete root.dataset.winter;
      window.removeEventListener("resize", fitViewport);
      effects?.sky.remove();
      effects?.lights.remove();
      effects?.snow.remove();
      effects = null;
      flakes = [];
    }
    syncMotion();
  }

  toggle.addEventListener("click", () => setWinter(!effects));
  document.addEventListener("visibilitychange", syncMotion);
  reduced.addEventListener("change", syncMotion);
  highContrast.addEventListener("change", syncMotion);
  new MutationObserver(syncMotion).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  setWinter(false);
  toggle.hidden = false;
})();

