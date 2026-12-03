import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Satuan dasar brick
export const U = 0.5; // jarak antar-stud
export const H = 0.6; // tinggi 1 brick

// Tiga aksen primer — dipakai hemat, hanya sebagai penanda
export const PALETTE = [
  { name: 'red', hex: '#E3000B', text: '#ffffff' },
  { name: 'blue', hex: '#0055BF', text: '#ffffff' },
  { name: 'yellow', hex: '#FFD700', text: '#090D16' },
];
// Warna netral untuk sebagian besar brick
export const NEUTRAL = { light: '#dfe4ee', slate: '#3a4868', slateDark: '#232d45', plate: '#1b2439' };
export const colorAt = (i) => PALETTE[((i % PALETTE.length) + PALETTE.length) % PALETTE.length];

const geoCache = new Map();
const ni = (g) => (g.index ? g.toNonIndexed() : g);
const studGeoBase = new THREE.CylinderGeometry(0.15, 0.15, 0.1, 20);

/** Kumpulan stud (w x d) yang bagian bawahnya di y = 0 */
export function studsGeo(w, d) {
  const key = `s${w}x${d}`;
  if (geoCache.has(key)) return geoCache.get(key);
  const parts = [];
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const s = ni(studGeoBase.clone());
      s.translate((i - (w - 1) / 2) * U, 0.05, (j - (d - 1) / 2) * U);
      parts.push(s);
    }
  const g = mergeGeometries(parts);
  geoCache.set(key, g);
  return g;
}

/** Brick w x d stud, tinggi h (1 = brick, 1/3 = plate). Alas di y = 0. */
export function brickGeo(w, d, h = 1) {
  const key = `b${w}x${d}x${h}`;
  if (geoCache.has(key)) return geoCache.get(key);
  const hh = H * h;
  const body = ni(new RoundedBoxGeometry(w * U - 0.02, hh - 0.02, d * U - 0.02, 2, 0.035));
  body.translate(0, hh / 2, 0);
  const studs = studsGeo(w, d).clone();
  studs.translate(0, hh, 0);
  const g = mergeGeometries([body, studs]);
  g.computeBoundingBox();
  geoCache.set(key, g);
  return g;
}

const matCache = new Map();
export function plastic(hex) {
  if (matCache.has(hex)) return matCache.get(hex);
  const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.32, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  matCache.set(hex, m);
  return m;
}

export function brick(w, d, hex, h = 1) {
  const m = new THREE.Mesh(brickGeo(w, d, h), plastic(hex));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export const easeOutBounce = (x) => {
  const n1 = 7.5625, d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
};

/**
 * Animasi "menyusun brick": setiap part jatuh dari atas lalu memantul ke posisinya.
 * Part butuh userData.target (Vector3) dan opsional userData.rotY.
 */
export function createBuild(parts, { dropH = 9, step = 0.05, dur = 0.75 } = {}) {
  const b = { parts, mode: 'idle', start: 0, expT: 0 };
  parts.forEach((m, i) => {
    m.userData.delay = i * step;
    m.userData.vel = new THREE.Vector3();
    m.userData.spin = new THREE.Vector3();
    m.userData.pop = 0;
    m.visible = false;
  });
  b.play = (t) => {
    b.mode = 'build';
    b.start = t;
    parts.forEach((m) => m.rotation.set(0, m.userData.rotY || 0, 0));
  };
  b.explode = (t) => {
    if (b.mode !== 'done') return;
    b.mode = 'explode';
    b.expT = t;
    parts.forEach((m) => {
      m.userData.vel.set((Math.random() - 0.5) * 9, 4 + Math.random() * 7, (Math.random() - 0.2) * 8);
      m.userData.spin.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    });
  };
  b.update = (t, dt) => {
    if (b.mode === 'build') {
      let finished = true;
      parts.forEach((m) => {
        const k = (t - b.start - m.userData.delay) / dur;
        const tg = m.userData.target;
        if (k < 0) { m.visible = false; finished = false; return; }
        m.visible = true;
        if (k < 1) finished = false;
        const e = k >= 1 ? 1 : easeOutBounce(k);
        m.position.set(tg.x, tg.y + dropH * (1 - e), tg.z);
      });
      if (finished) b.mode = 'done';
    } else if (b.mode === 'explode') {
      parts.forEach((m) => {
        m.userData.vel.y -= 20 * dt;
        m.position.addScaledVector(m.userData.vel, dt);
        m.rotation.x += m.userData.spin.x * dt;
        m.rotation.y += m.userData.spin.y * dt;
        m.rotation.z += m.userData.spin.z * dt;
      });
      if (t - b.expT > 1.3) b.play(t);
    }
  };
  return b;
}

/* Font piksel 5x5 untuk inisial nama */
export const FONT = {
  A: ['.###.', '#...#', '#####', '#...#', '#...#'], B: ['####.', '#...#', '####.', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '.####'], D: ['####.', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '####.', '#....', '#####'], F: ['#####', '#....', '####.', '#....', '#....'],
  G: ['.####', '#....', '#..##', '#...#', '.###.'], H: ['#...#', '#...#', '#####', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '#####'], J: ['..###', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '###..', '#..#.', '#...#'], L: ['#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '.###.'], P: ['####.', '#...#', '####.', '#....', '#....'],
  Q: ['.###.', '#...#', '#.#.#', '#..#.', '.##.#'], R: ['####.', '#...#', '####.', '#..#.', '#...#'],
  S: ['.####', '#....', '.###.', '....#', '####.'], T: ['#####', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '.###.'], V: ['#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], X: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..'], Z: ['#####', '...#.', '..#..', '.#...', '#####'],
};
