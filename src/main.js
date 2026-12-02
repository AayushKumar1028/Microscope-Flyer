const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* entrance reveals */
const revealables = document.querySelectorAll("[data-reveal]");

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealables.forEach((el) => el.classList.add("is-in"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
  );

  // anything already on screen at load should not wait for a scroll
  revealables.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-in");
    else observer.observe(el);
  });
}

/* drawing-sheet viewer */
const viewer = document.getElementById("sheet-viewer");

if (viewer) {
  const stage = viewer.querySelector(".sheet-viewer__stage");
  const picture = stage ? stage.querySelector("img") : null;
  const zoomBtn = viewer.querySelector("[data-sheet-zoom]");
  const isZoomed = () => viewer.classList.contains("is-zoomed");

  const setZoom = (zoomed) => {
    viewer.classList.toggle("is-zoomed", zoomed);
    if (zoomBtn) zoomBtn.textContent = zoomed ? "Fit sheet" : "Zoom in";
    if (zoomed && stage) {
      stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
      stage.scrollTop = 0;
    }
  };

  const openSheet = () => {
    if (viewer.open) return;
    setZoom(false);
    if (typeof viewer.showModal === "function") viewer.showModal();
    else viewer.setAttribute("open", "");
    document.documentElement.style.overflow = "hidden";
  };

  document.querySelectorAll("[data-sheet-open]").forEach((btn) => {
    btn.addEventListener("click", openSheet);
  });

  viewer.querySelectorAll("[data-sheet-close]").forEach((btn) => {
    btn.addEventListener("click", () => viewer.close());
  });

  if (zoomBtn) {
    zoomBtn.addEventListener("click", () => setZoom(!isZoomed()));
  }

  if (picture) {
    picture.addEventListener("click", () => setZoom(!isZoomed()));
  }

  // clicking the dark backdrop (the dialog box itself) closes the viewer
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer && !isZoomed()) viewer.close();
  });

  viewer.addEventListener("close", () => {
    document.documentElement.style.overflow = "";
  });
}

/* nav picks up a hairline once the page moves */
const nav = document.getElementById("nav");

if (nav) {
  const setNav = () => nav.classList.toggle("is-stuck", window.scrollY > 12);
  setNav();
  window.addEventListener("scroll", setNav, { passive: true });
}
