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
    card.style.setProperty("--ry", `${((e.clientX - b.left) / b.width - .5) * 16}deg`);
    card.style.setProperty("--rx", `${(.5 - (e.clientY - b.top) / b.height) * 14}deg`);
  });
  card.addEventListener("pointerleave", () => { card.style.removeProperty("--rx"); card.style.removeProperty("--ry"); });
});

// ---- flip cards ----
$$(".flip").forEach((card) => card.addEventListener("click", () => card.setAttribute("aria-pressed", String(card.getAttribute("aria-pressed") !== "true"))));

// ---- playbook: "Your business" climbs the board ----
const rows = $$("#ranks li");
const steps = $$(".steps button");
const POSITIONS = [5, 3, 1, 0];
let step = 0, touched = false;
function setStep(n) {
  step = n;
  const mine = POSITIONS[n];
  let slot = 0;
  rows.slice(0, -1).forEach((row) => {
    if (slot === mine) slot++;
    row.style.setProperty("--slot", slot++);
  });
  rows.at(-1).style.setProperty("--slot", mine);
  rows.at(-1).dataset.rank = mine + 1;
  steps.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
}
setStep(0);
steps.forEach((b, i) => b.addEventListener("click", () => { touched = true; setStep(i); }));
let boardSeen = false;
new IntersectionObserver(([entry]) => (boardSeen = entry.isIntersecting), { threshold: .4 }).observe($(".board"));
// plays by itself until the visitor picks a step
if (!still.matches) setInterval(() => { if (boardSeen && !touched) setStep((step + 1) % 4); }, 1800);

// ---- reveal on first sight ----
const rise = new IntersectionObserver((seen) => seen.forEach((s) => {
  if (!s.isIntersecting) return;
  s.target.classList.add("seen");
  rise.unobserve(s.target);
  // hand the element back to its own hover transforms afterwards
  setTimeout(() => s.target.classList.remove("rise", "seen"), 900);
}), { threshold: .12 });
if (!still.matches) $$(".head, .flips > *, .versus > *, .jobs > *, .certs li, .sheet, .faq details, .ventures > *").forEach((el) => { el.classList.add("rise"); rise.observe(el); });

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
  $$("#links a").forEach((a) => a.toggleAttribute("aria-current", a.hash === `#${s.target.id}`));
}), { rootMargin: "-45% 0px -50%" });
$$("main section").forEach((s) => spy.observe(s));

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
