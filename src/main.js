import './style.css';
import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import { EXHIBITS } from './exhibits.js';
import { buildMuseum, ROOM_HALF_SIZE } from './museum.js';

// --- Initialisation Three.js ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.7, 6.5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const { interactiveMeshes, centerpiece } = buildMuseum(scene, EXHIBITS);
const controls = new PointerLockControls(camera, document.body);

// --- Références UI ---
const overlay = document.getElementById('overlay');
const hud = document.getElementById('hud');
const crosshair = document.getElementById('crosshair');
const interactPrompt = document.getElementById('interact-prompt');
const promptTitle = document.getElementById('prompt-title');

const exhibitModal = document.getElementById('exhibit-modal');
const modalYear = document.getElementById('modal-year');
const modalCategory = document.getElementById('modal-category');
const modalTitle = document.getElementById('modal-title');
const modalSummary = document.getElementById('modal-summary');
const modalDetails = document.getElementById('modal-details');

const directoryModal = document.getElementById('directory-modal');
const directoryList = document.getElementById('directory-list');

let hoveredExhibit = null;

// --- Construction du catalogue accessible ---
function renderDirectory() {
  directoryList.innerHTML = '';
  for (const item of EXHIBITS) {
    const li = document.createElement('li');
    li.className = 'directory-item';
    li.innerHTML = `
      <div>
        <h3>${item.year} — ${item.title}</h3>
        <p>${item.category} • ${item.summary}</p>
      </div>
      <div class="directory-actions">
        <button class="btn-secondary btn-read" type="button">Lire</button>
        <button class="btn-primary btn-tp" type="button">Aller voir</button>
      </div>
    `;
    li.querySelector('.btn-read').addEventListener('click', () => {
      directoryModal.classList.add('hidden');
      openExhibitModal(item);
    });
    li.querySelector('.btn-tp').addEventListener('click', () => {
      teleportToExhibit(item);
    });
    directoryList.appendChild(li);
  }
}
renderDirectory();

function openExhibitModal(exhibit) {
  if (controls.isLocked) controls.unlock();
  modalYear.textContent = exhibit.year;
  modalCategory.textContent = exhibit.category;
  modalTitle.textContent = exhibit.title;
  modalSummary.textContent = exhibit.summary;
  modalDetails.textContent = exhibit.details;
  exhibitModal.classList.remove('hidden');
  overlay.classList.add('hidden');
}

function closeExhibitModal(resumeLock = false) {
  exhibitModal.classList.add('hidden');
  if (resumeLock) controls.lock();
}

function teleportToExhibit(exhibit) {
  const [px, , pz] = exhibit.position;
  const [ox, , oz] = exhibit.viewOffset;
  camera.position.set(px + ox, 1.7, pz + oz);
  camera.lookAt(px, 2.0, pz);
  directoryModal.classList.add('hidden');
  overlay.classList.add('hidden');
  controls.lock();
}

// --- Événements UI ---
document.getElementById('btn-enter').addEventListener('click', () => controls.lock());
document.getElementById('btn-accessible').addEventListener('click', () => {
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  directoryModal.classList.remove('hidden');
});
document.getElementById('btn-directory').addEventListener('click', () => {
  if (controls.isLocked) controls.unlock();
  directoryModal.classList.remove('hidden');
});
document.getElementById('btn-close-dir').addEventListener('click', () => {
  directoryModal.classList.add('hidden');
});
document.getElementById('btn-close-modal').addEventListener('click', () => closeExhibitModal(false));
document.getElementById('btn-continue').addEventListener('click', () => closeExhibitModal(true));

controls.addEventListener('lock', () => {
  overlay.classList.add('hidden');
  exhibitModal.classList.add('hidden');
  directoryModal.classList.add('hidden');
  hud.classList.remove('hidden');
});

controls.addEventListener('unlock', () => {
  const modalOpen =
    !exhibitModal.classList.contains('hidden') || !directoryModal.classList.contains('hidden');
  if (!modalOpen) {
    overlay.classList.remove('hidden');
  }
});

// --- Déplacements clavier (ZQSD + Flèches) ---
const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;

  if (e.code === 'KeyE' && controls.isLocked && hoveredExhibit) {
    openExhibitModal(hoveredExhibit);
  }
  if (e.code === 'KeyM' && exhibitModal.classList.contains('hidden')) {
    if (directoryModal.classList.contains('hidden')) {
      if (controls.isLocked) controls.unlock();
      directoryModal.classList.remove('hidden');
      overlay.classList.add('hidden');
    } else {
      directoryModal.classList.add('hidden');
    }
  }
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// --- Clic pour inspecter une œuvre ---
window.addEventListener('click', () => {
  if (controls.isLocked && hoveredExhibit) {
    openExhibitModal(hoveredExhibit);
  }
});

// --- Raycaster pour détecter l'œuvre visée ---
const raycaster = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);

function updateHover() {
  if (!controls.isLocked) {
    hoveredExhibit = null;
    crosshair.classList.remove('active');
    interactPrompt.classList.add('hidden');
    return;
  }

  raycaster.setFromCamera(screenCenter, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes);

  if (hits.length > 0 && hits[0].distance < 7) {
    hoveredExhibit = hits[0].object.userData.exhibit;
    promptTitle.textContent = `${hoveredExhibit.year} — ${hoveredExhibit.title}`;
    crosshair.classList.add('active');
    interactPrompt.classList.remove('hidden');
  } else {
    hoveredExhibit = null;
    crosshair.classList.remove('active');
    interactPrompt.classList.add('hidden');
  }
}

// --- Boucle d'animation ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);

  centerpiece.rotation.y += delta * 0.6;
  centerpiece.rotation.x += delta * 0.25;

  if (controls.isLocked) {
    const speed = (keys['ShiftLeft'] ? 6.5 : 4.0) * delta;
    if (keys['KeyW'] || keys['ArrowUp']) controls.moveForward(speed);
    if (keys['KeyS'] || keys['ArrowDown']) controls.moveForward(-speed);
    if (keys['KeyA'] || keys['ArrowLeft']) controls.moveRight(-speed);
    if (keys['KeyD'] || keys['ArrowRight']) controls.moveRight(speed);

    // Maintient le visiteur à l'intérieur des murs
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -ROOM_HALF_SIZE, ROOM_HALF_SIZE);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -ROOM_HALF_SIZE, ROOM_HALF_SIZE);
  }

  updateHover();
  renderer.render(scene, camera);
}

animate();

// --- Redimensionnement fenêtre ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
