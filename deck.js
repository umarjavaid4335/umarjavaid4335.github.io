// One section per screen: fit each section's content, and add dots to jump between them.
(() => {
  const root = document.documentElement;
  const large = matchMedia("(min-width: 900px) and (min-height: 560px)");
  const sections = [...document.querySelectorAll("main > section")];
  const NAMES = { top: "Home", projects: "Projects and Ventures", experience: "Experience", skills: "Skills", contact: "Contact" };
  // case-study pages have no ids: name the dots by section class
  const CLASS_NAMES = { "case-hero": "Overview", "wip-band": "Status", metrics: "Results", "client-about": "The client", strategy: "What I did", proof: "Proof", rankproof: "Rankings", outcome: "Outcome", more: "More projects" };
  const nameOf = (s) => NAMES[s.id] || CLASS_NAMES[[...s.classList].find((c) => CLASS_NAMES[c])] || s.id;

  // wrap each section's content so it can be scaled as one block (the hero's 3D layers stay outside)
  const boxes = sections.map((section) => {
    const box = document.createElement("div");
    box.className = "fit";
    box.append(...[...section.children].filter((el) => !el.matches("canvas, .chips")));
    section.append(box);
    return box;
  });

  const FLOOR = document.querySelector(".case-hero") ? 0.88 : 0.62; // smaller is hard to read: case pages scroll inside the screen instead
  function fit() {
    const ticker = document.querySelector(".ticker");
    root.style.setProperty("--ticker", `${ticker ? ticker.offsetHeight : 0}px`);
    boxes.forEach((box, i) => {
      const section = sections[i];
      box.style.zoom = "";
      section.classList.remove("tall");
      if (!large.matches) return;
      const style = getComputedStyle(section);
      const room = section.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      let zoom = 1;
      // zooming reflows the text, so measure again until it fits
      for (let pass = 0; pass < 5; pass++) {
        const height = box.getBoundingClientRect().height;
        if (height <= room + 1) return;
        zoom *= Math.max(0.85, room / height);
        if (zoom < FLOOR) break;
        box.style.zoom = zoom;
      }
      if (box.getBoundingClientRect().height > room + 1) section.classList.add("tall");
    });
  }

  // ---- the dot rail ----
  const rail = document.createElement("nav");
  rail.className = "rail";
  rail.setAttribute("aria-label", "Sections");
  const make = (className, label, html, act) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.setAttribute("aria-label", label);
    button.innerHTML = html;
    button.addEventListener("click", act);
    rail.append(button);
    return button;
  };
  let now = 0;
  const go = (i) => sections[Math.max(0, Math.min(sections.length - 1, i))].scrollIntoView({ block: "start" });
  const up = make("arrow", "Previous section", "↑", () => go(now - 1));
  const dots = sections.map((s, i) => make("dot", nameOf(s), `<span aria-hidden="true">${nameOf(s)}</span>`, () => go(i)));
  const down = make("arrow", "Next section", "↓", () => go(now + 1));
  (document.querySelector("#page") || document.body).append(rail);

  function mark() {
    // the last section whose top has passed the middle of the screen
    now = sections.reduce((found, s, i) => (s.getBoundingClientRect().top < innerHeight / 2 ? i : found), 0);
    dots.forEach((d, i) => d.toggleAttribute("aria-current", i === now));
    up.disabled = now === 0;
    down.disabled = now === sections.length - 1;
  }
  addEventListener("scroll", mark, { passive: true });

  // native snapping springs back after a small wheel notch, so one gesture is turned into one section
  function step(direction) {
    mark();
    const box = sections[now].getBoundingClientRect();
    // inside a taller section, and past the last one, scroll normally
    if (direction > 0 && sections[now].classList.contains("tall") && box.bottom > innerHeight + 2) return null;
    // below the last section only the footer is left: native snapping springs back to the section, so scroll to the end ourselves
    if (direction > 0 && now === sections.length - 1) {
      const end = root.scrollHeight - innerHeight;
      return scrollY < end - 2 ? () => scrollTo({ top: end, behavior: "smooth" }) : null;
    }
    if (direction < 0 && ((sections[now].classList.contains("tall") && box.top < -2) || (now === 0))) return null;
    // coming back up from the footer lands on the top of the current section first
    return () => go(direction < 0 && box.top < -2 ? now : now + direction);
  }
  const busy = () => !large.matches || root.classList.contains("intro-on");
  let moved = -1e4, lastWheel = -1e4;
  addEventListener("wheel", (e) => {
    if (busy() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const pause = e.timeStamp - lastWheel;
    lastWheel = e.timeStamp;
    const since = e.timeStamp - moved;
    // the tail of a trackpad swipe must not skip further sections
    if (since < 700 || (pause < 150 && since < 1200)) return e.preventDefault();
    const move = step(Math.sign(e.deltaY));
    if (!move) return;
    e.preventDefault();
    moved = e.timeStamp;
    move();
  }, { passive: false });
  addEventListener("keydown", (e) => {
    if (busy() || e.altKey || e.ctrlKey || e.metaKey || e.target.closest("button, a, summary, input, textarea") && e.key === " ") return;
    const direction = { ArrowDown: 1, PageDown: 1, " ": e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
    const move = direction && step(direction);
    if (!move) return;
    e.preventDefault();
    move();
  });

  let waiting;
  const refit = () => {
    clearTimeout(waiting);
    waiting = setTimeout(() => { fit(); mark(); dispatchEvent(new Event("fitted")); }, 120);
  };
  addEventListener("resize", refit);
  addEventListener("load", refit);
  document.fonts.ready.then(refit);
  // lazy images change a section's height when they arrive, so measure again
  document.querySelectorAll("main img").forEach((img) => { if (!img.complete) img.addEventListener("load", refit); });
  document.querySelectorAll("details").forEach((d) => d.addEventListener("toggle", refit));
  fit();
  mark();
})();
