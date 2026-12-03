const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");
root.classList.add("js");

// ---- intro: a search that finds Umar ----
const intro = $("#intro");
const page = $("#page");
const QUERY = "who can grow my business online?";
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

function play() {
  timers.forEach(clearTimeout);
  timers = [];
  root.classList.add("intro-on");
  intro.classList.remove("leaving");
  page.inert = true;
  const query = $("#query"), suggest = $("#suggest");
  const reveal = [...$$(".results li"), $(".go")];
  reveal.forEach((el) => el.classList.remove("show"));
  query.textContent = suggest.textContent = "";
  const finish = () => {
    query.textContent = QUERY;
    suggest.textContent = "Showing the best match";
    reveal.forEach((el, i) => later(() => el.classList.add("show"), still.matches ? 0 : i * 180));
    later(() => $("#first-result").focus({ preventScroll: true }), still.matches ? 0 : 450);
  };
  if (still.matches) return finish();
  [...QUERY].forEach((_, i) => later(() => {
    query.textContent = QUERY.slice(0, i + 1);
    if (i === 8) suggest.textContent = "Searching…";
  }, 350 + i * 45));
  later(finish, 600 + QUERY.length * 45);
}

function enter() {
  if (!root.classList.contains("intro-on") || intro.classList.contains("leaving")) return;
  timers.forEach(clearTimeout);
  try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
  intro.classList.add("leaving");
  page.inert = false;
  dispatchEvent(new Event("entered"));
  later(() => {
    root.classList.remove("intro-on");
    $("#main").focus({ preventScroll: true });
  }, still.matches ? 0 : 880);
}

$$("#intro [data-enter]").forEach((b) => b.addEventListener("click", enter));
addEventListener("keydown", (e) => {
  if (!root.classList.contains("intro-on")) return;
  // a focused button handles its own Enter
  if (e.key === "Escape" || (e.key === "Enter" && !e.target.closest("button"))) enter();
});
$("#replay").addEventListener("click", () => { scrollTo({ top: 0, behavior: "instant" }); play(); });
if (root.classList.contains("intro-on")) play();

// ---- scrolling strips: each half must be at least as wide as its window, or a gap shows ----
function fillStrips() {
  $$(".chip-row, .ticker, .reel").forEach((strip) => {
    const track = strip.firstElementChild;
    const half = track.scrollWidth / 2;
    const times = Math.ceil(strip.clientWidth / half);
    if (!half || times < 2) return;
    // repeating the whole track keeps its two halves identical, so the loop stays seamless
    const originals = [...track.children];
    for (let n = 1; n < times; n++) originals.forEach((item) => {
      const copy = item.cloneNode(true);
      if (copy.matches("a")) { copy.tabIndex = -1; copy.setAttribute("aria-hidden", "true"); }
      track.append(copy);
    });
    // longer track, longer loop: same speed as before
    const base = parseFloat(getComputedStyle(track).animationDuration);
    if (base) track.style.animationDuration = `${base * times}s`;
  });
}
document.fonts.ready.then(fillStrips);
addEventListener("load", fillStrips);
addEventListener("resize", fillStrips);
addEventListener("fitted", fillStrips);

// ---- 3D tilt toward the pointer ----
if (!still.matches) $$(".tilt").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const b = card.getBoundingClientRect();
    card.style.setProperty("--ry", `${((e.clientX - b.left) / b.width - .5) * 7}deg`);
    card.style.setProperty("--rx", `${(.5 - (e.clientY - b.top) / b.height) * 6}deg`);
  });
  card.addEventListener("pointerleave", () => { card.style.removeProperty("--rx"); card.style.removeProperty("--ry"); });
});

// ---- reveal on first sight ----
const rise = new IntersectionObserver((seen) => seen.forEach((s) => {
  if (!s.isIntersecting) return;
  s.target.classList.add("seen");
  rise.unobserve(s.target);
  // hand the element back to its own hover transforms afterwards
  setTimeout(() => s.target.classList.remove("rise", "seen"), 900);
}), { threshold: .12 });
if (!still.matches) $$(".head, .skill-grid > *, .jobs > *, .projects > *, .glance > *").forEach((el) => { el.classList.add("rise"); rise.observe(el); });

// ---- navigation ----
const menu = $(".menu"), links = $("#links");
const setMenu = (open) => {
  links.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
};
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
const spy = new IntersectionObserver((seen) => seen.filter((s) => s.isIntersecting).forEach((s) => {
  $$("#links a").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === `#${s.target.id}`));
}), { rootMargin: "-45% 0px -50%" });
$$("main section").forEach((s) => spy.observe(s));

// ---- section links scroll without writing #fragments into the address bar ----
const toSection = (id) => document.getElementById(id)?.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" });
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  const id = a && a.getAttribute("href").slice(1);
  if (!id || id === "main" || !document.getElementById(id)) return;
  e.preventDefault();
  toSection(id);
});
// arriving from a case page (sessionStorage) or from an old #link: scroll there, then keep the URL clean
let wanted = location.hash.slice(1);
try { wanted = sessionStorage.getItem("goto") || wanted; sessionStorage.removeItem("goto"); } catch (e) {}
if (wanted) {
  history.replaceState(null, "", location.pathname + location.search);
  // wait until deck.js has sized the sections, then jump (no animation on arrival)
  // images and zoom still settle after load, so repeat the jump until the user scrolls
  let moved = false;
  ["wheel", "touchstart", "keydown"].forEach((t) => addEventListener(t, () => (moved = true), { once: true, passive: true }));
  const target = document.getElementById(wanted);
  const keep = setInterval(() => { if (!moved && target && Math.abs(target.getBoundingClientRect().top) > 2) target.scrollIntoView({ block: "start", behavior: "instant" }); }, 100);
  setTimeout(() => clearInterval(keep), 3000);
}

// ---- copy email ----
$("#copy").addEventListener("click", async () => {
  const state = $("#copy-state"), email = "umarjavaid4335@gmail.com";
  try {
    await navigator.clipboard.writeText(email);
    state.textContent = `Copied ${email}`;
  } catch (e) {
    state.textContent = `Couldn't copy. Select this address: ${email}`;
  }
});
