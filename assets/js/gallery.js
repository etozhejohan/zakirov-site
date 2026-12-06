(() => {
  "use strict";
  const dialog = document.querySelector(".gallery-viewer");
  if (!dialog || typeof dialog.showModal !== "function") return;

  const links = Array.from(document.querySelectorAll(".gallery-link"));
  const stage = dialog.querySelector(".gallery-stage");
  const title = dialog.querySelector(".gallery-viewer-title");
  const position = dialog.querySelector(".gallery-position");
  const description = dialog.querySelector(".gallery-description");
  const error = dialog.querySelector(".gallery-error");
  const close = dialog.querySelector(".gallery-viewer-close");
  let current = 0;
  let opener;

  function clearStage() {
    const video = stage.querySelector("video");
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    stage.replaceChildren();
  }

  function show(index) {
    clearStage();
    current = (index + links.length) % links.length;
    const link = links[current];
    title.textContent = link.querySelector(".gallery-label").textContent;
    description.textContent = link.parentElement.querySelector("figcaption")?.textContent || "";
    description.hidden = !description.textContent;
    position.textContent = (current + 1) + " из " + links.length;
    error.hidden = true;
    error.querySelector("a").href = link.href;
    const isVideo = link.dataset.kind === "video";
    const media = document.createElement(isVideo ? "video" : "img");
    if (isVideo) {
      media.controls = true;
      media.playsInline = true;
      media.setAttribute("aria-label", title.textContent);
    } else {
      media.alt = link.querySelector("img").alt || title.textContent;
    }
    media.addEventListener("error", () => {
      if (media.parentNode !== stage) return;
      media.remove();
      error.hidden = false;
    }, { once: true });
    stage.append(media);
    media.src = link.href;
    dialog.scrollTop = 0;
  }

  links.forEach((link, index) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      show(index);
      dialog.showModal();
      close.focus({ preventScroll: true });
    });
  });

  close.addEventListener("click", () => dialog.close());
  dialog.querySelector(".gallery-prev").addEventListener("click", () => show(current - 1));
  dialog.querySelector(".gallery-next").addEventListener("click", () => show(current + 1));
  dialog.addEventListener("keydown", (event) => {
    if (links.length < 2 || event.target.tagName === "VIDEO" || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      show(current + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    clearStage();
    if (opener && document.activeElement !== opener) opener.focus({ preventScroll: true });
    opener = undefined;
  });
})();

