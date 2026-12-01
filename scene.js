// Chunky 3D marketing objects, drawn like stickers: flat toon shading and ink outlines.
// They float around the headline, and one picture of each becomes a service card's art.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

const canvas = document.querySelector("#toys");
const hero = canvas.parentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const C = { orange: 0xee4f0c, cream: 0xf8ebd0, ink: 0x191210, yellow: 0xffc928, blue: 0x2f45e0, white: 0xfffaf0, green: 0x1fa463 };

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

// three flat bands of light give the printed, cartoon look
const bands = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
bands.needsUpdate = true;
const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: bands });
// ink outline: the back faces of a copy, pushed outward along the normals
const ink = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
ink.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normalize(normal) * 0.075;");
};
function part(geometry, color, x = 0, y = 0, z = 0, outline = geometry) {
  const mesh = new THREE.Mesh(geometry, toon(color));
  mesh.add(new THREE.Mesh(outline, ink));
  mesh.position.set(x, y, z);
  return mesh;
}
const group = (...parts) => new THREE.Group().add(...parts);
const box = (w, h, d, color, x, y, z) => part(new RoundedBoxGeometry(w, h, d, 4, Math.min(w, h, d) * 0.3), color, x, y, z);
const ball = (r, color, x, y, z) => part(new THREE.SphereGeometry(r, 40, 24), color, x, y, z);
const ring = (r, tube, color, x, y, z) => part(new THREE.TorusGeometry(r, tube, 24, 64), color, x, y, z);
const rod = (r, length, color, x, y, z) => part(new THREE.CapsuleGeometry(r, length, 8, 24), color, x, y, z);

const MAKE = {
  magnifier() {
    const handle = rod(0.27, 1.1, C.blue, 1.05, -1.05, 0);
    handle.rotation.z = Math.PI / 4;
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), new THREE.MeshBasicMaterial({ color: 0xcfe3ff, side: THREE.DoubleSide }));
    glass.position.set(-0.3, 0.3, 0);
    return group(glass, ring(1, 0.25, C.yellow, -0.3, 0.3, 0), handle);
  },
  pin() {
    // one smooth teardrop turned on a lathe
    const outline = [[0.001, -1.6], [0.2, -1.35], [0.62, -0.65], [0.98, 0.05], [1.1, 0.5], [0.98, 1], [0.62, 1.38], [0.001, 1.55]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = part(new THREE.LatheGeometry(new THREE.SplineCurve(outline).getPoints(48), 48), C.orange);
    return group(body, ring(0.42, 0.16, C.white, 0, 0.45, 1.05));
  },
  page() {
    const lines = [0.35, -0.15, -0.65].map((y, i) => box(1.5 - (i % 2) * 0.35, 0.2, 0.15, C.ink, -(i % 2) * 0.17, y, 0.27));
    return group(box(2.2, 2.9, 0.35, C.white), box(1.5, 0.42, 0.18, C.orange, 0, 0.92, 0.27), ...lines, box(0.9, 0.35, 0.2, C.yellow, 0.3, -1.12, 0.27));
  },
  link() {
    const a = ring(0.75, 0.26, C.yellow, -0.55, -0.3, 0);
    const b = ring(0.75, 0.26, C.blue, 0.55, 0.3, 0);
    b.rotation.x = 1.05;
    a.rotation.y = 0.35;
    return group(a, b);
  },
  phone() {
    const heart = group(ball(0.27, C.orange, -0.18, 0.12, 0), ball(0.27, C.orange, 0.18, 0.12, 0));
    const point = box(0.42, 0.42, 0.34, C.orange, 0, -0.1, 0);
    point.rotation.z = Math.PI / 4;
    heart.add(point);
    heart.position.set(0.85, 1.1, 0.55);
    return group(box(1.75, 3, 0.35, C.blue), box(1.45, 2.4, 0.12, C.white, 0, 0, 0.21), box(1.1, 0.9, 0.12, C.yellow, 0, 0.4, 0.3), box(1.1, 0.18, 0.12, C.ink, 0, -0.35, 0.3), box(0.75, 0.18, 0.12, C.ink, -0.17, -0.72, 0.3), heart);
  },
  megaphone() {
    const profile = [[0.001, -0.9], [0.38, -0.9], [0.45, -0.55], [0.62, 0.15], [1.18, 0.95], [1.1, 1.05], [0.001, 0.85]].map(([x, y]) => new THREE.Vector2(x, y));
    const horn = group(part(new THREE.LatheGeometry(profile, 48), C.yellow), ring(1.14, 0.14, C.orange, 0, 1, 0), rod(0.18, 0.6, C.blue, 0.75, -0.55, 0));
    horn.children[1].rotation.x = Math.PI / 2;
    horn.rotation.z = -1.15;
    return group(horn);
  },
  chart() {
    const bars = [[-0.95, 0.9, C.yellow], [0, 1.6, C.blue], [0.95, 2.4, C.green]].map(([x, h, color]) => box(0.7, h, 0.7, color, x, h / 2 - 1.35, 0));
    return group(box(3.2, 0.25, 1, C.white, 0, -1.5, 0), ...bars, ball(0.28, C.orange, 0.95, 1.65, 0));
  },
  star() {
    const shape = new THREE.Shape();
    for (let i = 0; i <= 10; i++) {
      const r = i % 2 ? 0.55 : 1.25, a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      shape[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 3 }).center();
    // the extruded edges are split, which tears the outline: weld them for the outline only
    const welded = geometry.clone();
    welded.deleteAttribute("normal");
    welded.deleteAttribute("uv");
    const outline = mergeVertices(welded);
    outline.computeVertexNormals();
    return group(part(geometry, C.yellow, 0, 0, 0, outline));
  },
};

function stage() {
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(4, 6, 7);
  scene.add(key);
  return scene;
}

// ---- one picture of each object for the service cards ----
{
  const studio = stage();
  const lens = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  lens.position.set(0, 0, 8.6);
  renderer.setPixelRatio(1);
  renderer.setSize(440, 440, false);
  document.querySelectorAll("img[data-icon]").forEach((img) => {
    const object = MAKE[img.dataset.icon]();
    object.rotation.set(0.22, -0.5, 0);
    studio.add(object);
    renderer.render(studio, lens);
    img.src = canvas.toDataURL("image/png");
    studio.remove(object);
  });
}

// ---- the floating objects around the headline ----
const scene = stage();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.z = 20;
// x, y: position as a share of half the screen; s: size
const WIDE = [["magnifier", -0.84, 0.46, 1.15], ["pin", 0.83, 0.5, 1.15], ["chart", -0.8, -0.2, 0.95], ["phone", 0.84, -0.12, 0.95], ["megaphone", -0.6, 0.08, 0.7], ["star", 0.7, 0.1, 0.65], ["link", 0.66, -0.55, 0.7], ["page", -0.62, -0.62, 0.65]];
// on phones the second number is pixels from the top, so the objects sit clear of the text
const NARROW = [["magnifier", -0.62, 150, 0.55], ["pin", 0.64, 148, 0.58], ["star", 0.02, 140, 0.36]];
let toys = [];
let narrow;
let born = performance.now();
function layout() {
  const { clientWidth: w, clientHeight: h } = hero;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  const halfW = halfH * camera.aspect;
  // below this width there is no room beside the headline (matches the CSS breakpoint)
  if (narrow !== innerWidth < 1200) {
    narrow = innerWidth < 1200;
    toys.forEach((t) => scene.remove(t.object));
    toys = (narrow ? NARROW : WIDE).map(([name, x, y, s], i) => {
      const object = MAKE[name]();
      scene.add(object);
      return { object, x, y, s, i, spin: 0 };
    });
  }
  toys.forEach((t) => {
    t.home = [t.x * halfW, (narrow ? 1 - (2 * t.y) / h : t.y) * halfH];
    t.size = t.s * Math.min(1.15, Math.max(0.65, halfW / 11));
  });
}

const mouse = new THREE.Vector2();
hero.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") mouse.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
});
// click an object to spin it
const ray = new THREE.Raycaster();
hero.addEventListener("pointerdown", (e) => {
  if (e.target.closest("a, button")) return;
  const b = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera);
  const hit = toys.find((t) => ray.intersectObject(t.object, true).length);
  if (hit) hit.spin += Math.PI * 2;
});
addEventListener("entered", () => { born = performance.now(); });

const back = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; // overshoot ease
function frame(now) {
  const calm = still.matches;
  const time = calm ? 0 : now / 1000;
  const away = Math.min(1, scrollY / hero.clientHeight); // scrolling scatters them
  toys.forEach((t) => {
    const grow = calm ? 1 : back(Math.min(1, Math.max(0, (now - born - 250 - t.i * 90) / 700)));
    const depth = 0.4 + t.s;
    t.object.position.set(
      t.home[0] * (1 + away * 0.35) + mouse.x * depth * 1.4,
      t.home[1] + Math.sin(time * 1.1 + t.i * 1.7) * 0.28 - mouse.y * depth + away * depth * 5,
      0,
    );
    t.object.scale.setScalar(Math.max(0.001, t.size * grow));
    t.spin *= calm ? 0 : 0.93;
    t.object.rotation.set(
      0.18 + Math.sin(time * 0.7 + t.i) * 0.16 + mouse.y * 0.5,
      (t.x > 0 ? -0.45 : 0.45) + Math.sin(time * 0.55 + t.i * 2) * 0.45 + mouse.x * 0.8 + t.spin + away * 3,
      Math.sin(time * 0.45 + t.i) * 0.12,
    );
  });
  renderer.render(scene, camera);
}

let seen = true;
function run() {
  const live = seen && !still.matches && !document.hidden;
  renderer.setAnimationLoop(live ? frame : null);
  if (!live) frame(performance.now() + 5000);
}
layout();
run();
new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run(); }).observe(hero);
new ResizeObserver(() => { layout(); run(); }).observe(hero);
document.addEventListener("visibilitychange", run);
still.addEventListener("change", run);
