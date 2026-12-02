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

/* nav picks up a hairline once the page moves */
const nav = document.getElementById("nav");

if (nav) {
  const setNav = () => nav.classList.toggle("is-stuck", window.scrollY > 12);
  setNav();
  window.addEventListener("scroll", setNav, { passive: true });
}
