// Shared finishing touches: reading progress, cursor ring and number count-up.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;

  const bar = Object.assign(document.createElement("div"), { className: "progress" });
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const move = () => bar.style.setProperty("--p", (scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4));
  addEventListener("scroll", move, { passive: true });
  addEventListener("resize", move);
  move();

  // a ring that trails the mouse and grows over things you can click
  if (matchMedia("(pointer: fine)").matches && !still.matches) {
    const ring = Object.assign(document.createElement("div"), { className: "ring" });
    ring.setAttribute("aria-hidden", "true");
    document.body.append(ring);
    let x = 0, y = 0, tx = 0, ty = 0, running = false;
    const draw = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      ring.style.transform = `translate(${x}px, ${y}px)`;
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) requestAnimationFrame(draw); else running = false;
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      ring.classList.add("on");
      ring.classList.toggle("big", Boolean(e.target.closest("a, button, summary, .flip, .tilt")));
      if (!running) { running = true; requestAnimationFrame(draw); }
    }, { passive: true });
    addEventListener("pointerdown", () => ring.classList.add("press"));
    addEventListener("pointerup", () => ring.classList.remove("press"));
    document.addEventListener("pointerleave", () => ring.classList.remove("on"));
  }

  // numbers count up the first time they are seen
  const counters = [...document.querySelectorAll("[data-count-to]")];
  const run = (el) => {
    const end = parseFloat(el.dataset.countTo), decimals = (el.dataset.countTo.split(".")[1] || "").length;
    if (still.matches) return;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1300);
      el.textContent = (end * (1 - (1 - t) ** 3)).toFixed(decimals);
      if (t < 1) requestAnimationFrame(tick);
    };
    el.textContent = (0).toFixed(decimals);
    requestAnimationFrame(tick);
  };
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { run(e.target); seen.unobserve(e.target); }
  }), { threshold: 0.6 });
  counters.forEach((el) => seen.observe(el));
})();
