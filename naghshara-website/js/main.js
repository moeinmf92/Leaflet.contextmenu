import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas   = document.getElementById('globe-canvas');
const scene    = new THREE.Scene();
const camera   = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 1000);
camera.position.set(0, 0.6, 5.2);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);

const pivot = new THREE.Group();
scene.add(pivot);

const innerGeo = new THREE.SphereGeometry(2, 64, 64);
const innerMat = new THREE.MeshBasicMaterial({ color: 0x020b18, transparent: true, opacity: 0.96 });
pivot.add(new THREE.Mesh(innerGeo, innerMat));

const wireGeo = new THREE.SphereGeometry(2.005, 40, 40);
const wireMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff, wireframe: true, transparent: true, opacity: 0.13 });
pivot.add(new THREE.Mesh(wireGeo, wireMat));

function latLngToVec3(lat, lng, r) {
    const phi   = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function addLatLine(lat, opacity, color = 0x00d4ff) {
    const pts = [];
    for (let lng = 0; lng <= 360; lng += 4) pts.push(latLngToVec3(lat, lng, 2.012));
    pivot.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity })));
}

function addLngLine(lng, opacity, color = 0x00d4ff) {
    const pts = [];
    for (let lat = -90; lat <= 90; lat += 4) pts.push(latLngToVec3(lat, lng, 2.012));
    pivot.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity })));
}

addLatLine(0, 0.7); addLatLine(23.5, 0.2); addLatLine(-23.5, 0.2);
addLatLine(66.5, 0.12); addLatLine(-66.5, 0.12);
addLngLine(0, 0.55); addLngLine(180, 0.25);
[-120, -60, 60, 120].forEach(l => addLngLine(l, 0.1));

const atmGeo = new THREE.SphereGeometry(2.28, 32, 32);
pivot.add(new THREE.Mesh(atmGeo, new THREE.MeshBasicMaterial({ color: 0x0099cc, transparent: true, opacity: 0.07, side: THREE.BackSide })));
const atm2Geo = new THREE.SphereGeometry(2.14, 32, 32);
scene.add(new THREE.Mesh(atm2Geo, new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.045, side: THREE.BackSide })));

const cities = [
    { lat: 35.6892, lng: 51.3890 }, { lat: 32.6546, lng: 51.6680 },
    { lat: 29.5918, lng: 52.5836 }, { lat: 36.2972, lng: 59.6067 },
    { lat: 38.0962, lng: 46.2738 }, { lat: 30.2839, lng: 57.0834 },
    { lat: 27.1832, lng: 56.2663 }, { lat: 31.3183, lng: 48.6706 },
];

const dotGeo = new THREE.SphereGeometry(0.038, 8, 8);
const dotMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
const pulseGeo = new THREE.SphereGeometry(0.075, 8, 8);
const pulses = [];

cities.forEach(c => {
    const pos = latLngToVec3(c.lat, c.lng, 2.02);
    const dot = new THREE.Mesh(dotGeo, dotMat);
    dot.position.copy(pos);
    pivot.add(dot);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.4 });
    const pulse = new THREE.Mesh(pulseGeo, pMat);
    pulse.position.copy(pos);
    pivot.add(pulse);
    pulses.push({ mesh: pulse, phase: Math.random() * Math.PI * 2 });
});

const starsGeo = new THREE.BufferGeometry();
const N = 6000;
const sPos = new Float32Array(N * 3);
for (let i = 0; i < N; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    const r = 60 + Math.random() * 140;
    sPos[i*3] = r * Math.sin(phi) * Math.cos(theta);
    sPos[i*3+1] = r * Math.cos(phi);
    sPos[i*3+2] = r * Math.sin(phi) * Math.sin(theta);
}
starsGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.75, sizeAttenuation: true }));
scene.add(stars);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableZoom = false;
controls.enablePan = false;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.38;
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minPolarAngle = Math.PI / 3.2;
controls.maxPolarAngle = Math.PI * 2.2 / 3.2;

const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    pivot.rotation.y = t * 0.04;
    pulses.forEach(p => {
        const scale = 1 + 0.7 * Math.abs(Math.sin(t * 1.8 + p.phase));
        p.mesh.scale.setScalar(scale);
        p.mesh.material.opacity = 0.38 * (1 - Math.abs(Math.sin(t * 1.8 + p.phase)));
    });
    stars.rotation.y = t * 0.008;
    controls.update();
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
});

const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => { navbar.classList.toggle('scrolled', scrollY > 40); }, { passive: true });

const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
mobileMenu.querySelectorAll('a').forEach(a => { a.addEventListener('click', () => mobileMenu.classList.remove('open')); });

const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); } });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

function animateCount(el, target) {
    const dur = 2200, start = performance.now();
    const update = now => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target).toLocaleString('fa-IR');
        if (p < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
}

const cntObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { const t = +e.target.dataset.count; if (t) animateCount(e.target, t); cntObs.unobserve(e.target); } });
}, { threshold: 0.5 });
document.querySelectorAll('[data-count]').forEach(el => cntObs.observe(el));

document.querySelectorAll('.svc-card').forEach(card => {
    card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) - r.height/2) / (r.height/2) * -8;
        const ry = ((e.clientX - r.left) - r.width/2) / (r.width/2) * 8;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

document.getElementById('contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const btn = e.target.querySelector('.form-btn');
    btn.textContent = 'پیام ارسال شد ✓';
    btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
    setTimeout(() => { btn.textContent = 'ارسال پیام ←'; btn.style.background = ''; e.target.reset(); }, 3000);
});

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});