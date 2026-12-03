import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { profile, projects } from './projects.js';
import { U, H, PALETTE, NEUTRAL, colorAt, brick, brickGeo, studsGeo, plastic, createBuild, FONT } from './bricks.js';

/* ---------------------------------------------------------------
   HTML content
---------------------------------------------------------------- */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Nama: satu warna, huruf kapital di awal kata
$('#name').textContent = profile.name.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
$('#role').textContent = profile.role;
$('#tagline').textContent = profile.tagline;
$('#email').textContent = profile.email;
$('#email').href = `mailto:${profile.email}`;
$('#github').href = profile.github;
$('#linkedin').href = profile.linkedin;
$('#year').textContent = new Date().getFullYear();
$('#about-headline').textContent = profile.about.headline;
$('#about-summary').textContent = profile.about.summary;
$('#about-highlights').innerHTML = profile.about.highlights.map((h) => `<li>${esc(h)}</li>`).join('');

const techSet = new Set(projects.flatMap((p) => p.tech));
const years = projects.map((p) => p.year);
$('#stats').innerHTML = [
  [String(projects.length).padStart(2, '0') + '+', 'Project selesai'],
  [String(techSet.size).padStart(2, '0'), 'Teknologi dikuasai'],
  [String(Math.max(...years) - Math.min(...years) + 1).padStart(2, '0'), 'Tahun pengalaman'],
]
  .map(([n, l], i) => `<div class="stat" style="--a:${PALETTE[[2, 1, 0][i]].hex}"><strong>${n}</strong><span>${l}</span></div>`)
  .join('');
$('#skills').innerHTML = profile.skills.map((s, i) => `<span style="transition-delay:${i * 35}ms">${esc(s)}</span>`).join('');

const categories = ['Semua', ...new Set(projects.map((p) => p.category))];
$('#filters').innerHTML = categories
  .map((c, i) => `<button data-cat="${esc(c)}" class="chip ${i === 0 ? 'active' : ''}">${esc(c)}</button>`)
  .join('');

/* ---------------------------------------------------------------
   Renderer / scene / camera / lights
---------------------------------------------------------------- */
const canvas = $('#webgl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#090D16', 15, 46);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 0, 11);

scene.add(new THREE.HemisphereLight('#c9d6f2', '#0b1020', 1.5));
const sun = new THREE.DirectionalLight('#ffffff', 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#5b8cff', 1.3);
fill.position.set(-8, 4, 6);
scene.add(fill);

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);

/* ---------------------------------------------------------------
   Background: floating bricks
---------------------------------------------------------------- */
const SIZES = [[1, 1], [1, 2], [2, 2], [2, 3], [2, 4], [1, 4], [1, 3]];
const floaters = [];
for (let i = 0; i < 46; i++) {
  const [w, d] = SIZES[(Math.random() * SIZES.length) | 0];
  const m = new THREE.Mesh(brickGeo(w, d), plastic(i % 2 ? NEUTRAL.slate : NEUTRAL.slateDark));
  m.position.set(rand(-26, 26), rand(-56, 12), rand(-34, -8));
  m.rotation.set(rand(0, TAU), rand(0, TAU), rand(0, TAU));
  m.userData = { spin: new THREE.Vector3(rand(-0.15, 0.15), rand(-0.15, 0.15), rand(-0.15, 0.15)), y: m.position.y, ph: rand(0, TAU) };
  scene.add(m);
  floaters.push(m);
}

/* ---------------------------------------------------------------
   HERO: inisial nama disusun dari brick
---------------------------------------------------------------- */
const hero = new THREE.Group();
scene.add(hero);
const heroModel = new THREE.Group();
hero.add(heroModel);

const initials = profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).filter((c) => FONT[c]);
const cols = initials.length * 5 + (initials.length - 1);
const heroParts = [];
initials.forEach((ch, li) => {
  const col = NEUTRAL.light;
  FONT[ch].forEach((row, r) => {
    let c = 0;
    while (c < 5) {
      if (row[c] !== '#') { c++; continue; }
      let len = 0;
      while (c + len < 5 && row[c + len] === '#') len++;
      const m = brick(len, 2, col);
      const x = (li * 6 + c + len / 2) * U - (cols * U) / 2;
      m.userData.target = new THREE.Vector3(x, H / 3 + (4 - r) * H, 0);
      heroModel.add(m);
      heroParts.push(m);
      c += len;
    }
  });
});
heroParts.sort((a, b) => a.userData.target.y - b.userData.target.y || a.userData.target.x - b.userData.target.x);
// tiga brick aksen saja — sisanya netral
[[0.18, 0], [0.55, 2], [0.86, 1]].forEach(([f, a]) => {
  const m = heroParts[Math.floor(heroParts.length * f)];
  if (m) m.material = plastic(PALETTE[a].hex);
});
const heroBuild = createBuild(heroParts, { dropH: 10, step: 0.045 });

const heroPlate = brick(cols + 4, 6, NEUTRAL.plate, 1 / 3);
heroPlate.castShadow = false;
heroModel.add(heroPlate);
/* ---------------------------------------------------------------
   PROJECTS: carousel kartu-brick di atas baseplate bundar
---------------------------------------------------------------- */
const RING_Y = -14.5;
const CARD_W = 3.0, CARD_H = 1.875;
const R = Math.max(5, (projects.length * (CARD_W + 0.9)) / TAU);
const gallery = new THREE.Group();
gallery.position.y = RING_Y;
scene.add(gallery);

const PLATE_R = R + 2.6;
const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(PLATE_R, PLATE_R, 0.3, 96), plastic(NEUTRAL.plate));
basePlate.position.y = -0.15;
basePlate.receiveShadow = true;
gallery.add(basePlate);
{
  const pts = [];
  for (let x = -PLATE_R; x <= PLATE_R; x += U)
    for (let z = -PLATE_R; z <= PLATE_R; z += U) if (Math.hypot(x, z) < PLATE_R - 0.3) pts.push([x, z]);
  const studs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 12), plastic(NEUTRAL.plate), pts.length);
  const mtx = new THREE.Matrix4();
  pts.forEach(([x, z], i) => studs.setMatrixAt(i, mtx.makeTranslation(x, 0.05, z)));
  studs.receiveShadow = true;
  gallery.add(studs);
}

function wrapLines(g, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  words.forEach((w) => {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  });
  lines.push(line);
  return lines;
}
function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function cardTexture(p, i, col) {
  const W = 1024, Hh = 640;
  const c = document.createElement('canvas');
  c.width = W; c.height = Hh;
  const g = c.getContext('2d');
  g.fillStyle = '#0f1522';
  g.fillRect(0, 0, W, Hh);

  // grid stud halus di pojok kanan atas
  g.fillStyle = 'rgba(255,255,255,.07)';
  for (let a = 0; a < 9; a++)
    for (let b = 0; b < 5; b++) { g.beginPath(); g.arc(W - 60 - a * 36, 96 + b * 36, 4, 0, TAU); g.fill(); }

  // aksen: garis atas + penanda kotak
  g.fillStyle = col.hex;
  g.fillRect(0, 0, W, 10);
  g.fillRect(58, 74, 18, 18);

  g.font = '500 28px "JetBrains Mono", monospace';
  g.fillStyle = '#8a94ab';
  g.fillText(`${String(i + 1).padStart(2, '0')} / ${p.category.toUpperCase()} / ${p.year}`, 92, 93);

  // judul (maks 2 baris)
  let size = 92, lines;
  do {
    g.font = `800 ${size}px "Plus Jakarta Sans", sans-serif`;
    lines = wrapLines(g, p.title, W - 120);
    size -= 4;
  } while ((lines.length > 2 || lines.some((l) => g.measureText(l).width > W - 120)) && size > 40);
  const lh = size * 1.12;
  const top = Hh - 150 - lh * (lines.length - 1);
  g.fillStyle = '#eef1f7';
  lines.forEach((l, k) => g.fillText(l, 56, top + k * lh));

  // badge teknologi (biru)
  g.font = '500 24px "JetBrains Mono", monospace';
  let x = 58;
  p.tech.slice(0, 4).forEach((t) => {
    const w = g.measureText(t).width + 30;
    if (x + w > W - 40) return;
    g.fillStyle = 'rgba(0,85,191,.28)';
    rr(g, x, Hh - 96, w, 46, 6); g.fill();
    g.strokeStyle = 'rgba(70,140,255,.8)';
    g.lineWidth = 2;
    rr(g, x, Hh - 96, w, 46, 6); g.stroke();
    g.fillStyle = '#cfe0ff';
    g.fillText(t, x + 15, Hh - 64);
    x += w + 12;
  });

  g.strokeStyle = 'rgba(255,255,255,.14)';
  g.lineWidth = 3;
  g.strokeRect(1.5, 1.5, W - 3, Hh - 3);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

const items = [];
const tileGeo = new RoundedBoxGeometry(CARD_W, CARD_H, 0.3, 2, 0.025);
const faceGeo = new THREE.PlaneGeometry(CARD_W - 0.14, CARD_H - 0.14);
const STUDS_ACROSS = Math.round(CARD_W / U);

function buildCards() {
  projects.forEach((p, i) => {
    const col = colorAt(i);
    const holder = new THREE.Group();
    const stand = brick(STUDS_ACROSS, 2, NEUTRAL.slate);
    const tile = new THREE.Mesh(tileGeo, plastic(NEUTRAL.slateDark));
    tile.castShadow = tile.receiveShadow = true;
    tile.position.y = H + CARD_H / 2 - 0.05;
    const studs = new THREE.Mesh(studsGeo(STUDS_ACROSS, 1), plastic(NEUTRAL.slate));
    studs.position.y = H + CARD_H - 0.05;
    studs.castShadow = true;
    const tex = cardTexture(p, i, col);
    const face = new THREE.Mesh(faceGeo, new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.5 }));
    face.position.set(0, tile.position.y, 0.152);
    face.receiveShadow = true;
    holder.add(stand, tile, studs, face);
    tile.userData.index = face.userData.index = i;
    gallery.add(holder);
    items.push({ p, col, holder, tile, face, angle: 0, targetAngle: 0, scale: 1, targetScale: 1, hover: 0, visible: true });
  });
  layoutCards();
}

const visibleItems = () => items.filter((it) => it.visible);
let rot = 0, rotTarget = 0, focusIndex = 0;
const nearestRot = (target) => target + TAU * Math.round((rot - target) / TAU);

function layoutCards() {
  const vis = visibleItems();
  vis.forEach((it, k) => { it.targetAngle = (k / vis.length) * TAU; it.targetScale = 1; });
  items.filter((it) => !it.visible).forEach((it) => { it.targetScale = 0.001; });
  focusIndex = 0;
  rotTarget = nearestRot(0);
}
function focusCard(k) {
  const vis = visibleItems();
  if (!vis.length) return;
  focusIndex = ((k % vis.length) + vis.length) % vis.length;
  rotTarget = nearestRot(-vis[focusIndex].targetAngle);
  updateCounter();
}
function updateCounter() {
  const vis = visibleItems();
  $('#counter').textContent = `${String(focusIndex + 1).padStart(2, '0')} / ${String(vis.length).padStart(2, '0')}`;
}
$('#prev').addEventListener('click', () => focusCard(focusIndex - 1));
$('#next').addEventListener('click', () => focusCard(focusIndex + 1));
$('#filters').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  document.querySelectorAll('#filters button').forEach((x) => x.classList.toggle('active', x === b));
  const cat = b.dataset.cat;
  items.forEach((it) => { it.visible = cat === 'Semua' || it.p.category === cat; });
  layoutCards();
  updateCounter();
});

/* ---------------------------------------------------------------
   ABOUT: menara skill (setiap skill = 1 brick 2x4 berlabel)
---------------------------------------------------------------- */
const about = new THREE.Group();
scene.add(about);
const tower = new THREE.Group();
about.add(tower);
const towerPlate = brick(8, 8, NEUTRAL.plate, 1 / 3);
towerPlate.castShadow = false;
about.add(towerPlate);

function labelTexture(text, col) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 150;
  const g = c.getContext('2d');
  g.fillStyle = col.hex;
  g.fillRect(0, 0, 512, 150);
  let size = 64;
  do { g.font = `500 ${size}px "JetBrains Mono", monospace`; size -= 4; } while (g.measureText(text).width > 440);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = col.text;
  g.fillText(text, 256, 80);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const towerParts = [];
const labelGeo = new THREE.PlaneGeometry(4 * U - 0.1, H - 0.12);
profile.skills.forEach((s, i) => {
  const accent = i % 5 === 2;
  const col = accent ? colorAt((i - 2) / 5) : { hex: i % 2 ? NEUTRAL.slate : NEUTRAL.slateDark, text: '#dfe4ee' };
  const b = brick(4, 2, col.hex);
  const label = new THREE.Mesh(labelGeo, new THREE.MeshStandardMaterial({ map: labelTexture(s, col), roughness: 0.4 }));
  label.position.set(0, H / 2 - 0.01, U + 0.002);
  b.add(label);
  b.userData.target = new THREE.Vector3(0, H / 3 + i * H, 0);
  b.userData.rotY = i * 0.42;
  tower.add(b);
  towerParts.push(b);
});
const towerBuild = createBuild(towerParts, { dropH: 8, step: 0.11, dur: 0.6 });

/* ---------------------------------------------------------------
   CONTACT: brick raksasa yang bisa diklik
---------------------------------------------------------------- */
const contact = new THREE.Group();
scene.add(contact);
const bigBrick = brick(4, 2, PALETTE[0].hex);
bigBrick.geometry = bigBrick.geometry.clone();
bigBrick.geometry.translate(0, -H / 2, 0);
contact.add(bigBrick);
let bigColor = 0, bigPunch = 0;
const orbiters = [];
for (let i = 0; i < 8; i++) {
  const [w, d] = SIZES[i % SIZES.length];
  const m = brick(w, d, i % 2 ? NEUTRAL.slate : NEUTRAL.light);
  m.userData = { r: rand(1.9, 2.6), sp: rand(0.3, 0.7) * (i % 2 ? 1 : -1), ph: (i / 8) * TAU, tilt: rand(-0.6, 0.6) };
  m.scale.setScalar(0.45);
  contact.add(m);
  orbiters.push(m);
}

/* ---------------------------------------------------------------
   Layout responsif & keyframe kamera
---------------------------------------------------------------- */
let keys = [];
function layout() {
  const aspect = innerWidth / innerHeight;
  const wide = aspect > 1.05;
  hero.position.set(wide ? Math.min(4.4, 2.5 * aspect) : 0, wide ? -1.2 : 0.9, 0);
  hero.scale.setScalar(wide ? Math.min(0.78, aspect / 2.1) : 0.58);
  about.position.set(wide ? -Math.min(4.6, 2.6 * aspect) : 0, wide ? -31.2 : -30.6, 0);
  // menara mengecil otomatis bila skill lebih dari 14 agar puncaknya tidak terpotong
  const towerFit = 14 / Math.max(14, profile.skills.length);
  about.scale.setScalar((wide ? Math.min(0.62, aspect / 2.6) : 0.42) * towerFit);
  contact.position.set(wide ? Math.min(4.2, 2.4 * aspect) : 0, wide ? -42 : -40.4, 0);
  contact.scale.setScalar(wide ? 1.7 : 1.1);
  const ringDist = R + (wide ? 6.4 : 6.4 + (1 / aspect) * 5);
  keys = [
    { pos: new THREE.Vector3(0, 0.6, 11), look: new THREE.Vector3(0, 0.2, 0) },
    { pos: new THREE.Vector3(0, RING_Y + 2.7, ringDist), look: new THREE.Vector3(0, RING_Y + 1.25, 0) },
    { pos: new THREE.Vector3(0, -27.4, 11), look: new THREE.Vector3(0, -28, 0) },
    { pos: new THREE.Vector3(0, -41.6, 11), look: new THREE.Vector3(0, -42, 0) },
  ];
}
layout();

/* ---------------------------------------------------------------
   Input
---------------------------------------------------------------- */
let scrollTarget = 0, scrollCur = 0;
const sectionH = () => $('#hero').offsetHeight;
function onScroll() { scrollTarget = scrollY / sectionH(); }
addEventListener('scroll', onScroll, { passive: true });

const mouse = new THREE.Vector2(), mouseSmooth = new THREE.Vector2();
const ndc = new THREE.Vector2(-10, -10);
const raycaster = new THREE.Raycaster();
const section = () => Math.round(scrollCur);
const galleryActive = () => Math.abs(scrollCur - 1) < 0.35 && !modalOpen;

addEventListener('pointermove', (e) => {
  mouse.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (dragging) {
    const dx = e.clientX - dragX;
    dragX = e.clientX;
    rotTarget += dx * 0.006;
  }
  if (pressed) dragDist += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
});

function pick(objects) {
  raycaster.setFromCamera(ndc, camera);
  return raycaster.intersectObjects(objects, false)[0] || null;
}
function pickCard() {
  const hit = pick(visibleItems().flatMap((it) => [it.face, it.tile]));
  return hit ? items[hit.object.userData.index] : null;
}

let dragging = false, pressed = false, dragX = 0, dragDist = 0, downX = 0, downY = 0;
canvas.addEventListener('pointerdown', (e) => {
  pressed = true; dragDist = 0; downX = e.clientX; downY = e.clientY;
  if (galleryActive()) { dragging = true; dragX = e.clientX; canvas.setPointerCapture(e.pointerId); }
});
canvas.addEventListener('pointerup', (e) => {
  const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
  const wasDragging = dragging;
  pressed = false; dragging = false;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (moved < 6) return handleClick();
  if (wasDragging) snapToNearest();
});
// Hentikan carousel tepat di kartu terdekat
function snapToNearest() {
  const vis = visibleItems();
  let best = 0, bestD = Infinity;
  vis.forEach((it, k) => {
    const d = Math.abs(Math.atan2(Math.sin(it.targetAngle + rotTarget), Math.cos(it.targetAngle + rotTarget)));
    if (d < bestD) { bestD = d; best = k; }
  });
  focusCard(best);
}

function handleClick() {
  const t = clock.elapsedTime;
  const sec = section();
  if (sec === 0 && pick(heroParts)) heroBuild.explode(t);
  else if (sec === 1 && galleryActive()) {
    const hit = pickCard();
    if (hit) {
      focusCard(visibleItems().indexOf(hit));
      setTimeout(() => openModal(hit), 350);
    }
  } else if (sec === 2 && pick(towerParts)) towerBuild.explode(t);
  else if (sec === 3 && pick([bigBrick])) {
    bigColor = (bigColor + 1) % PALETTE.length;
    bigBrick.material = plastic(PALETTE[bigColor].hex);
    bigPunch = 1;
  }
}

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  if (!galleryActive()) return;
  if (e.key === 'ArrowRight') focusCard(focusIndex + 1);
  if (e.key === 'ArrowLeft') focusCard(focusIndex - 1);
});

/* ---------------------------------------------------------------
   Modal
---------------------------------------------------------------- */
const modal = $('#modal');
let modalOpen = false;
function openModal(it) {
  const p = it.p;
  const banner = $('#m-banner');
  banner.style.setProperty('--c', it.col.hex);
  $('#m-cat').textContent = p.category;
  $('#m-title').textContent = p.title;
  $('#m-meta').textContent = `${p.year} · ${p.role}`;
  $('#m-desc').textContent = p.summary;
  const cs = p.caseStudy;
  const list = (arr) => `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  $('#m-case').innerHTML = cs
    ? `<div class="star">
        <div><h4><b>S</b>Situation</h4><p>${esc(cs.situation)}</p></div>
        <div><h4><b>T</b>Task</h4><p>${esc(cs.task)}</p></div>
        <div><h4><b>A</b>Action</h4>${list(cs.action)}</div>
        <div class="result"><h4><b>R</b>Result</h4>${list(cs.result)}</div>
      </div>`
    : '';
  $('#m-tech').innerHTML = p.tech.map((t) => `<span>${esc(t)}</span>`).join('');
  $('#m-url').href = p.url;
  $('#m-repo').href = p.repo;
  setTab('summary');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  modalOpen = true;
}
function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  modalOpen = false;
}
function setTab(name) {
  modal.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
  modal.querySelectorAll('[data-panel]').forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
}
modal.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) closeModal();
  const tab = e.target.closest('[data-tab]');
  if (tab) setTab(tab.dataset.tab);
});

/* ---------------------------------------------------------------
   Resize
---------------------------------------------------------------- */
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  layout();
  onScroll();
});

/* ---------------------------------------------------------------
   Loop
---------------------------------------------------------------- */
const clock = new THREE.Clock();
const tmpPos = new THREE.Vector3(), tmpLook = new THREE.Vector3();
const navLinks = document.querySelectorAll('.nav-links a');
const ease = (t) => t * t * (3 - 2 * t);
let lastSection = -1;

function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // kamera mengikuti scroll
  scrollCur += (scrollTarget - scrollCur) * Math.min(1, dt * 4);
  const s = THREE.MathUtils.clamp(scrollCur, 0, keys.length - 1);
  const i0 = Math.min(Math.floor(s), keys.length - 2);
  const f = ease(s - i0);
  tmpPos.lerpVectors(keys[i0].pos, keys[i0 + 1].pos, f);
  tmpLook.lerpVectors(keys[i0].look, keys[i0 + 1].look, f);
  mouseSmooth.lerp(mouse, Math.min(1, dt * 3));
  tmpPos.x += mouseSmooth.x * 1.2;
  tmpPos.y -= mouseSmooth.y * 0.8;
  camera.position.copy(tmpPos);
  camera.lookAt(tmpLook);

  // matahari mengikuti area yang dilihat agar bayangan tetap tajam
  sun.position.set(tmpLook.x + 6, tmpLook.y + 13, tmpLook.z + 9);
  sun.target.position.copy(tmpLook);

  const sec = section();
  if (sec !== lastSection) {
    lastSection = sec;
    navLinks.forEach((a) => a.classList.toggle('active', +a.dataset.i === sec));
    $('#skills').classList.toggle('show', sec >= 2);
    if (sec === 2 && towerBuild.mode !== 'build') towerBuild.play(t);
    if (sec === 1 && items.length) snapToNearest();
    if (sec === 0 && heroBuild.mode === 'idle') heroBuild.play(t);
  }

  // brick latar
  floaters.forEach((m) => {
    m.rotation.x += m.userData.spin.x * dt;
    m.rotation.y += m.userData.spin.y * dt;
    m.position.y = m.userData.y + Math.sin(t * 0.6 + m.userData.ph) * 0.4 + scrollCur * 1.2;
  });

  // hero
  heroBuild.update(t, dt);
  heroModel.rotation.y = -0.35 + mouseSmooth.x * 0.7;
  heroModel.rotation.x = 0.12 + mouseSmooth.y * 0.25;
  let heroHover = null;
  if (sec === 0 && heroBuild.mode === 'done' && !modalOpen) heroHover = pick(heroParts)?.object || null;
  if (heroBuild.mode === 'done')
    heroParts.forEach((m) => {
      m.userData.pop += ((m === heroHover ? 1 : 0) - m.userData.pop) * Math.min(1, dt * 10);
      const tg = m.userData.target;
      m.position.set(tg.x, tg.y + m.userData.pop * 0.45, tg.z + m.userData.pop * 0.2);
      m.rotation.z = Math.sin(t * 20) * 0.03 * m.userData.pop;
    });

  // galeri
  rot += (rotTarget - rot) * Math.min(1, dt * (dragging ? 12 : 5));
  if (!dragging && Math.abs(scrollCur - 1) > 0.6) rotTarget += dt * 0.08;
  const hovered = galleryActive() && !dragging ? pickCard() : null;
  items.forEach((it, k) => {
    it.angle += (it.targetAngle - it.angle) * Math.min(1, dt * 4);
    it.scale += (it.targetScale - it.scale) * Math.min(1, dt * 5);
    it.hover += ((hovered === it ? 1 : 0) - it.hover) * Math.min(1, dt * 9);
    const a = it.angle + rot;
    it.holder.position.set(Math.sin(a) * R, it.hover * 0.35, Math.cos(a) * R);
    it.holder.rotation.set(0, a, Math.sin(t * 18 + k) * 0.015 * it.hover);
    it.holder.scale.setScalar(it.scale);
  });

  // about
  towerBuild.update(t, dt);
  tower.rotation.y = t * 0.25 + mouseSmooth.x * 0.6;
  let towerHover = null;
  if (sec === 2 && towerBuild.mode === 'done') towerHover = pick(towerParts)?.object || null;

  // contact
  bigPunch *= Math.exp(-dt * 5);
  bigBrick.rotation.y = t * 0.35 + mouseSmooth.x * 1.2;
  bigBrick.rotation.x = 0.35 + mouseSmooth.y * 0.6;
  bigBrick.scale.setScalar(1 + Math.sin(bigPunch * 10) * bigPunch * 0.15);
  bigBrick.position.y = Math.sin(t * 1.2) * 0.12;
  orbiters.forEach((m) => {
    const u = m.userData, a = t * u.sp + u.ph;
    m.position.set(Math.cos(a) * u.r, Math.sin(a * 1.3) * 0.5 + u.tilt, Math.sin(a) * u.r);
    m.rotation.x += dt * 0.8;
    m.rotation.y += dt * 1.1;
  });
  const bigHover = sec === 3 && !modalOpen && !!pick([bigBrick]);

  canvas.style.cursor = hovered || heroHover || towerHover || bigHover ? 'pointer' : dragging ? 'grabbing' : galleryActive() ? 'grab' : 'default';

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

/* ---------------------------------------------------------------
   Boot: tunggu font agar teks di tekstur kartu benar
---------------------------------------------------------------- */
(async () => {
  await Promise.race([
    Promise.all([document.fonts.load('800 60px "Plus Jakarta Sans"'), document.fonts.load('500 28px "JetBrains Mono"')]),
    new Promise((r) => setTimeout(r, 2500)),
  ]).catch(() => {});
  buildCards();
  updateCounter();
  onScroll();
  scrollCur = scrollTarget;
  tick();
  setTimeout(() => {
    $('#loader').classList.add('hide');
    heroBuild.play(clock.elapsedTime);
  }, 400);
})();
