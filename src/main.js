import "./style.css";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ *
 * 1. Scroll reveals
 * ------------------------------------------------------------------ */
const revealTargets = document.querySelectorAll(".reveal, .strike-item, [data-reveal-mask]");

if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
  );
  revealTargets.forEach((el) => io.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("is-in"));
}

/* ------------------------------------------------------------------ *
 * 2. Nav state, mobile menu, scroll progress
 * ------------------------------------------------------------------ */
const nav = document.getElementById("nav");
const toggle = document.getElementById("nav-toggle");
const panel = document.getElementById("nav-mobile");
const progress = document.getElementById("progress");
let navOpen = false;

const setNav = (open) => {
  if (!toggle || !panel) return;
  navOpen = open;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  panel.classList.toggle("hidden", !open);
  const bars = toggle.querySelectorAll("span > span");
  if (bars.length === 2) {
    bars[0].classList.toggle("translate-y-[3.25px]", open);
    bars[0].classList.toggle("rotate-45", open);
    bars[1].classList.toggle("-translate-y-[3.25px]", open);
    bars[1].classList.toggle("-rotate-45", open);
  }
};

const navFade = (() => {
  let last = window.scrollY;
  return {
    tick(y) {
      if (!nav || navOpen) return;
      if (y < last) nav.classList.remove("nav-hidden");
      last = y;
    },
  };
})();

let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.setProperty("--p", String(max > 0 ? Math.min(y / max, 1) : 0));
    if (nav) {
      nav.classList.toggle("nav-solid", y > 24);
      nav.classList.toggle("nav-hidden", y > 420 && !navOpen);
    }
    navFade.tick(y);
    ticking = false;
  });
};

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();

toggle?.addEventListener("click", () => setNav(!navOpen));
panel?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navOpen) setNav(false);
});

/* ------------------------------------------------------------------ *
 * 3. Spotlight cards follow the pointer
 * ------------------------------------------------------------------ */
document.querySelectorAll("[data-spotlight]").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

/* ------------------------------------------------------------------ *
 * 4. Anatomy: parts list <-> drawing hotspots
 * ------------------------------------------------------------------ */
const rows = [...document.querySelectorAll(".part-row[data-part]")];
const hotspots = [...document.querySelectorAll(".hotspot[data-part]")];
let stopCycle = () => {};

if (rows.length) {
  const setPart = (id) => {
    rows.forEach((r) => (r.dataset.active = String(r.dataset.part === id)));
    hotspots.forEach((h) => (h.dataset.active = String(h.dataset.part === id)));
  };

  let locked = false;
  let timer = null;
  let index = 0;

  stopCycle = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
  };

  const activate = (id) => {
    if (!id) return;
    setPart(id);
    locked = true;
    stopCycle();
  };

  const startCycle = () => {
    if (reduceMotion || locked || timer || window.innerWidth < 1024) return;
    timer = window.setInterval(() => {
      index = (index + 1) % rows.length;
      setPart(rows[index].dataset.part);
    }, 2200);
  };

  setPart(rows[0].dataset.part);

  rows.forEach((row) => {
    const id = row.dataset.part;
    row.addEventListener("pointerenter", () => activate(id));
    row.addEventListener("focus", () => activate(id));
    row.addEventListener("click", () => activate(id));
  });

  hotspots.forEach((h) => {
    h.addEventListener("pointerenter", () => activate(h.dataset.part));
  });

  const anatomy = document.getElementById("anatomy");
  if (anatomy && "IntersectionObserver" in window && !reduceMotion) {
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? startCycle() : stopCycle()), {
      threshold: 0.35,
    }).observe(anatomy);
  }
}

/* ------------------------------------------------------------------ *
 * 5. Parallax on the drawings
 * ------------------------------------------------------------------ */
const parallaxEls = [...document.querySelectorAll("[data-parallax]")];

if (parallaxEls.length && !reduceMotion) {
  parallaxEls.forEach((el) => (el.style.willChange = "transform"));

  let frame = null;
  const runParallax = () => {
    frame = null;
    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const offset = (r.top + r.height / 2 - vh / 2) / vh;
      const depth = parseFloat(el.dataset.parallax) || 0.02;
      el.style.transform = `translate3d(0, ${(-offset * depth * 240).toFixed(2)}px, 0)`;
    });
  };

  const queueParallax = () => {
    if (frame) return;
    frame = requestAnimationFrame(runParallax);
  };

  window.addEventListener("scroll", queueParallax, { passive: true });
  window.addEventListener("resize", queueParallax);
  queueParallax();
}
