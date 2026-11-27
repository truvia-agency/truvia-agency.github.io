// Truvia saytı: sürüşdürdükcə 3D hissəcik obyekti hər xidmətə uyğun formaya düşür.
// Rejimlər: canlı (adi sayt) və video (?t= və ya postMessage {type:'t', t, id}) — videoya kadr-kadr çəkmək üçün.
import * as THREE from 'three';

const N = 7000;
const q = new URLSearchParams(location.search);
const VIDEO = window.parent !== window || q.has('t') || q.has('video');
if (VIDEO) document.documentElement.classList.add('video');

// ---------- formalar ----------
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shapes = {};
const make = (fn) => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const [x, y, z] = fn(i, rnd); a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; } return a; };
const GA = Math.PI * (3 - Math.sqrt(5));
shapes.sphere = make((i) => { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = GA * i; const R = 2.1 + 0.06 * Math.sin(i); return [Math.cos(th) * r * R, y * R, Math.sin(th) * r * R]; });
shapes.sphere2 = make((i, r) => { const y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = GA * i * 1.0001; const R = 1.6 + 0.9 * Math.pow(r(), 6); return [Math.cos(th) * rr * R, y * R, Math.sin(th) * rr * R]; });
shapes.rings = make((i, r) => { const k = i % 4, R = [0.55, 1.2, 1.85, 2.5][k], a = r() * Math.PI * 2, w = (r() - 0.5) * 0.12; return k === 0 && r() < 0.5 ? [(r() - .5) * 0.5, (r() - .5) * 0.5, (r() - .5) * 0.2] : [Math.cos(a) * (R + w), Math.sin(a) * (R + w), (r() - .5) * 0.18]; });
shapes.grid = make((i, r) => { const cell = i % 9, cx = (cell % 3) - 1, cy = Math.floor(cell / 3) - 1; const s = 1.25, g = 0.12; return [cx * s + (r() - .5) * (s - g), cy * s + (r() - .5) * (s - g), (r() - .5) * 0.15 + (cell === 4 ? 0.25 : 0)]; });
shapes.bubble = make((i, r) => {
  if (i % 7 === 0) { const t = r(); return [-1.3 + t * 0.7 + (r() - .5) * .1, -1.35 - t * 0.75 + (r() - .5) * .1, (r() - .5) * .15]; } // quyruq
  if (i % 11 === 0) { const d = Math.floor(r() * 3), a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.22; return [-0.75 + d * 0.75 + Math.cos(a) * rr, Math.sin(a) * rr, 0.2]; } // 3 nöqtə
  const w = 2.4, h = 1.4, rad = 0.6; let x = (r() * 2 - 1) * w, y = (r() * 2 - 1) * h;
  const ex = Math.max(Math.abs(x) - (w - rad), 0), ey = Math.max(Math.abs(y) - (h - rad), 0);
  if (ex * ex + ey * ey > rad * rad) { const f = rad / Math.hypot(ex, ey); x = Math.sign(x) * ((w - rad) + ex * f); y = Math.sign(y) * ((h - rad) + ey * f); }
  const edge = r() < 0.55; if (edge) { const t = r() * 4; } return [x, y, (r() - .5) * (edge ? 0.1 : 0.35)];
});
shapes.knot = make((i, r) => { const t = (i / N) * Math.PI * 2 * 1, p = 2, qq = 3; const u = t; const rr = 1.5 + 0.55 * Math.cos(qq * u); const cx = rr * Math.cos(p * u), cy = rr * Math.sin(p * u), cz = 0.55 * Math.sin(qq * u); const a = r() * Math.PI * 2, tube = 0.28 * Math.sqrt(r()); return [cx + Math.cos(a) * tube, cy + Math.sin(a) * tube, cz + (r() - .5) * tube]; });
shapes.phone = make((i, r) => {
  const w = 1.25, h = 2.45;
  const k = i % 5;
  if (k < 2) { // çərçivə
    const t = r() * 4; let x, y; if (t < 1) { x = -w + 2 * w * t; y = h; } else if (t < 2) { x = w; y = h - 2 * h * (t - 1); } else if (t < 3) { x = w - 2 * w * (t - 2); y = -h; } else { x = -w; y = -h + 2 * h * (t - 3); }
    return [x + (r() - .5) * .06, y + (r() - .5) * .06, (r() - .5) * .1];
  }
  if (k === 2) return [(r() - .5) * 1.8, 1.55 + (r() - .5) * 0.5, 0.05]; // hero blok
  if (k === 3) { const row = Math.floor(r() * 3); return [-0.9 + r() * (1.8 - row * 0.4), 0.6 - row * 0.45, 0.05]; } // mətn sətirləri
  return [(r() - .5) * 1.8, -1.6 + (r() - .5) * 0.36, 0.1]; // düymə
});
shapes.helix = make((i, r) => { const s = i % 2, t = (i / N) * Math.PI * 7, y = -2.4 + (i / N) * 4.8; const a = t + s * Math.PI; if (i % 9 === 0) { const f = r(); return [Math.cos(t) * 1.1 * (1 - 2 * f), y, Math.sin(t) * 1.1 * (1 - 2 * f)]; } return [Math.cos(a) * 1.1 + (r() - .5) * .08, y, Math.sin(a) * 1.1 + (r() - .5) * .08]; });

// ---------- three ----------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: VIDEO });
renderer.setClearColor(0, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100); camera.position.set(0, 0, 9);
const geo = new THREE.BufferGeometry();
const pos = new Float32Array(N * 3); const col = new Float32Array(N * 3); const delay = new Float32Array(N);
const C1 = new THREE.Color('#8B3FFB'), C2 = new THREE.Color('#3D6BFF'), C3 = new THREE.Color('#55C8FD'), tmp = new THREE.Color();
for (let i = 0; i < N; i++) { delay[i] = rnd(); const g = rnd(); if (g < .5) tmp.copy(C1).lerp(C2, g * 2); else tmp.copy(C2).lerp(C3, (g - .5) * 2); col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b; }
geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
// yumşaq dairəvi nöqtə teksturu
const tc = document.createElement('canvas'); tc.width = tc.height = 64; const tx = tc.getContext('2d');
const gr = tx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); tx.fillStyle = gr; tx.fillRect(0, 0, 64, 64);
const mat = new THREE.PointsMaterial({ size: 0.075, map: new THREE.CanvasTexture(tc), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
const points = new THREE.Points(geo, mat); scene.add(points);

// ---------- bölmələr ----------
const sections = [...document.querySelectorAll('main section')];
const order = sections.map(s => s.dataset.shape);
const dots = document.getElementById('dots'); sections.forEach(() => dots.appendChild(document.createElement('i')));
const fx = sections.map(s => [...s.querySelectorAll('.fx')]);
const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

let W = 0, H = 0, wide = false;
function resize() {
  W = innerWidth; H = innerHeight; wide = W >= 900;
  renderer.setPixelRatio(VIDEO ? 2 : Math.min(2, devicePixelRatio)); renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / W - .5; my = e.clientY / H - .5; });

function frame(t, sy) {
  // hansı bölmələr arasındayıq
  const centers = sections.map(s => s.offsetTop + s.offsetHeight / 2);
  const vc = sy + H / 2; let i = 0;
  while (i < centers.length - 1 && vc > centers[i + 1]) i++;
  const span = (centers[i + 1] ?? centers[i] + 1) - centers[i];
  let f = clamp((vc - centers[i]) / span); if (i === centers.length - 1) f = 0;
  const A = shapes[order[i]], B = shapes[order[Math.min(i + 1, order.length - 1)]];
  const wob = 0.025;
  for (let k = 0; k < N; k++) {
    const d = delay[k] * 0.35; const ff = ease(clamp((f - d) / (1 - 0.35)));
    const j = k * 3;
    pos[j] = A[j] + (B[j] - A[j]) * ff + Math.sin(t * 1.3 + k) * wob;
    pos[j + 1] = A[j + 1] + (B[j + 1] - A[j + 1]) * ff + Math.cos(t * 1.1 + k * 1.3) * wob;
    pos[j + 2] = A[j + 2] + (B[j + 2] - A[j + 2]) * ff;
  }
  geo.attributes.position.needsUpdate = true;
  // yerləşmə: telefonda yuxarıda, geniş ekranda sağda
  // ölçü ekrana görə: obyekt həmişə görünən sahəyə sığır (iPhone-da görünən hündürlük qısadır)
  const vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), vw = vh * camera.aspect;
  const R = 2.65; // formaların ən böyük radiusu
  if (wide) {
    const d = Math.min(vw * 0.42, vh * 0.78); points.scale.setScalar(d / (2 * R)); points.position.set(vw * 0.22, 0, 0);
  } else {
    const last = order.length - 1;
    const hk = i === 0 ? 0.30 + 0.10 * f : i === last - 1 ? 0.40 - 0.12 * f : i === last ? 0.28 : 0.40; // ana səhifə və əlaqədə mətn çoxdur: kürə kiçik
    const d = Math.min(vw * 0.86, vh * hk); const sc = d / (2 * R); points.scale.setScalar(sc);
    const top = vh * 0.11; // menyu altı
    points.position.set(0, vh / 2 - top - d / 2, 0);
  }
  // yastı formalar (balon, telefon, tor) yandan görünməsin: davamlı fırlanma yox, yüngül yelləncək
  points.rotation.y = 0.42 * Math.sin(t * 0.45) + mx * 0.6;
  points.rotation.x = 0.15 * Math.sin(t * 0.4) + my * 0.4;
  renderer.render(scene, camera);
  // mətn effektləri: bölmə mərkəzinə yaxınlaşdıqca görünür
  sections.forEach((sec, n) => {
    const r = sec.getBoundingClientRect(); const c = r.top + r.height / 2 - H / 2;
    const v = clamp(1 - Math.abs(c) / (H * 0.62));
    fx[n].forEach((el, m) => { const vv = clamp(v * 1.25 - m * 0.06); el.style.opacity = vv; el.style.transform = `translateY(${(1 - vv) * 30}px)`; });
    dots.children[n].classList.toggle('on', n === (f > .5 ? i + 1 : i));
  });
}

// ---------- əlaqə linkləri ----------
// Nömrə repoda saxlanmır: GitHub Actions yığarkən __CONTACT__ yerinə gizli açardan (PHONE_B64) qoyur.
const CONTACT = '__CONTACT__';
if (!CONTACT.startsWith('__')) {
  const ph = atob(CONTACT).replace(/\D/g, '');
  const msg = encodeURIComponent('Salam, saytınızdan yazıram. Xidmətləriniz haqqında məlumat almaq istəyirəm.');
  document.querySelectorAll('[data-c="wa"]').forEach(a => { a.href = `https://wa.me/${ph}?text=${msg}`; a.target = '_blank'; a.rel = 'noopener'; });
  document.querySelectorAll('[data-c="tel"]').forEach(a => { a.href = `tel:+${ph}`; });
}

// ---------- xidmətlər səhifəsi ----------
const sheet = document.getElementById('svc');
const openSvc = (e) => { if (e) e.preventDefault(); sheet.classList.add('open'); document.body.classList.add('lock'); };
const closeSvc = () => { sheet.classList.remove('open'); document.body.classList.remove('lock'); };
document.querySelectorAll('[data-open-svc]').forEach(b => b.addEventListener('click', openSvc));
document.querySelectorAll('[data-close-svc]').forEach(b => b.addEventListener('click', closeSvc));
sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSvc(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSvc(); });
if (!VIDEO && (q.has('xidmetler') || location.hash === '#xidmetler')) openSvc();
sheet.querySelectorAll('.svc').forEach(a => a.addEventListener('click', (e) => {
  e.preventDefault(); closeSvc();
  const el = document.querySelector(a.getAttribute('href'));
  if (el) setTimeout(() => window.scrollTo({ top: el.offsetTop + el.offsetHeight / 2 - innerHeight / 2, behavior: 'smooth' }), 120);
}));

// ---------- canlı rejim ----------
if (!VIDEO) {
  const t0 = performance.now();
  const loop = () => { frame((performance.now() - t0) / 1000, scrollY); requestAnimationFrame(loop); };
  loop();
}

// ---------- video rejimi: vaxt -> sürüşmə ----------
// Plan: 0–2.2 hero; sonra hər bölmə üçün 1.0 san sürüşmə + 0.7 san dayanma
const HOLD0 = 2.2, MOVE = 1.0, HOLD = 0.7;
function scrollAt(t) {
  const tops = sections.map(s => s.offsetTop);
  if (t < HOLD0) return 0;
  let tt = t - HOLD0;
  for (let n = 1; n < tops.length; n++) {
    if (tt < MOVE) return tops[n - 1] + (tops[n] - tops[n - 1]) * ease(tt / MOVE);
    tt -= MOVE; if (tt < HOLD) return tops[n]; tt -= HOLD;
  }
  return tops[tops.length - 1];
}
window.videoLength = () => HOLD0 + (sections.length - 1) * (MOVE + HOLD);
window.renderAt = (t) => { const y = scrollAt(t); document.scrollingElement.scrollTop = y; frame(t, y); };
if (VIDEO) {
  addEventListener('message', (e) => { const d = e.data || {}; if (d.type === 't') { window.renderAt(d.t); requestAnimationFrame(() => parent.postMessage({ type: 'done', id: d.id }, '*')); } });
  document.fonts.ready.then(() => { window.renderAt(q.has('t') ? parseFloat(q.get('t')) : 0); if (window.parent !== window) parent.postMessage({ type: 'ready' }, '*'); });
}
