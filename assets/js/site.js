(() => {
  "use strict";

  const clock = document.querySelector("[data-local-time]");
  const sky = document.querySelector("[data-sky]");
  if (!clock && !sky) return;

  const localTime = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Asia/Vladivostok",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const minuteDuration = 60_000;
  let nextUpdate;
  let shownMinute;

  function skyPeriod(hour) {
    if (hour < 6 || hour >= 21) return "night";
    if (hour < 9) return "dawn";
    if (hour < 17) return "day";
    return "dusk";
  }

  function update() {
    clearTimeout(nextUpdate);
    if (document.hidden) return;

    const now = Date.now();
    const currentMinute = Math.floor(now / minuteDuration);
    if (currentMinute !== shownMinute) {
      const currentTime = new Date(currentMinute * minuteDuration);
      const timeParts = localTime.formatToParts(currentTime);

      if (clock) {
        clock.textContent = timeParts.map(({ value }) => value).join("");
        clock.dateTime = currentTime.toISOString();
        clock.hidden = false;
      }
      if (sky) {
        const hour = Number(timeParts.find(({ type }) => type === "hour").value);
        const period = skyPeriod(hour);
        if (sky.dataset.period !== period) sky.dataset.period = period;
      }
      shownMinute = currentMinute;
    }

    nextUpdate = setTimeout(update, minuteDuration - now % minuteDuration);
  }

  document.addEventListener("visibilitychange", update);
  update();
})();
