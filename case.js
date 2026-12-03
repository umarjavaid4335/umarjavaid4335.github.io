// Case-study pages: mobile menu, bars that fill when seen, and a gentle rise-in.
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  root.classList.add("js");

  const menu = $(".menu"), links = $("#links");
  const setMenu = (open) => { links.classList.toggle("open", open); menu.setAttribute("aria-expanded", String(open)); };
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // links back to a home-page section keep the URL clean: the target is passed through sessionStorage
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-go]");
    if (a) try { sessionStorage.setItem("goto", a.dataset.go); } catch (err) {}
  });

  // tilt toward the pointer, as on the home page
  if (!still.matches) $$(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const b = card.getBoundingClientRect();
      card.style.setProperty("--ry", `${((e.clientX - b.left) / b.width - .5) * 7}deg`);
      card.style.setProperty("--rx", `${(.5 - (e.clientY - b.top) / b.height) * 5}deg`);
    });
    card.addEventListener("pointerleave", () => { card.style.removeProperty("--rx"); card.style.removeProperty("--ry"); });
  });

  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("seen");
    seen.unobserve(e.target);
  }), { threshold: 0.25 });
  $$(".pair").forEach((el) => (still.matches ? el.classList.add("seen") : seen.observe(el)));

  // movement only, no fading, so content is readable even on a slow device
  const rise = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("risen");
    rise.unobserve(e.target);
    setTimeout(() => e.target.classList.remove("lift", "risen"), 900);
  }), { threshold: 0.1 });
  if (!still.matches) $$(".head, .stat, .step, .needs .card, .results-table, .shotproof, .client").forEach((el) => { el.classList.add("lift"); rise.observe(el); });
})();
