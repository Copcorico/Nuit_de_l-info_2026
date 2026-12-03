import './style.css';
import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import { ATRIUM_INFO, DOMAINS, ALL_EXHIBITS } from './data/domains.js';
import { getExhibitArtworkUrl } from './art/illustrations.js';
import { buildModularMuseum } from './scene/museumBuilder.js';
import { museumAudio } from './audio/sound.js';

// --- État persistant des souvenirs préservés ---
const STORAGE_KEY = 'musee_humanite_2046_discovered';
const discoveredIds = new Set(loadDiscovered());

function loadDiscovered() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDiscovered() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...discoveredIds]));
  } catch {
    // Ignore storage quota errors
  }
}

// --- Initialisation Three.js (Rendu moderne lumineux) ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 100);
camera.rotation.order = 'YXZ';

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
document.body.appendChild(renderer.domElement);

const museum = buildModularMuseum(scene, discoveredIds);
const controls = new PointerLockControls(camera, document.body);

// Position initiale dans l'Atrium
const startRoom = museum.setActiveRoom('atrium');
camera.position.set(...startRoom.spawn.pos);
camera.lookAt(...startRoom.spawn.lookAt);

// --- Références UI ---
const overlay = document.getElementById('overlay');
const overlayDomains = document.getElementById('overlay-domains');
const hud = document.getElementById('hud');
const hudRoomDot = document.getElementById('hud-room-dot');
const hudRoomName = document.getElementById('hud-room-name');
const hudProgressLabel = document.getElementById('hud-progress-label');
const hudProgressBar = document.getElementById('hud-progress-bar');
const hudTimeline = document.getElementById('hud-timeline');
const hudTimelineNodes = document.getElementById('hud-timeline-nodes');

const crosshair = document.getElementById('crosshair');
const interactPrompt = document.getElementById('interact-prompt');
const promptBadge = document.getElementById('prompt-badge');
const promptText = document.getElementById('prompt-text');

const teleportVeil = document.getElementById('teleport-veil');
const veilEyebrow = document.getElementById('veil-eyebrow');
const veilTitle = document.getElementById('veil-title');
const veilSubtitle = document.getElementById('veil-subtitle');

const exhibitModal = document.getElementById('exhibit-modal');
const modalDomain = document.getElementById('modal-domain');
const modalYear = document.getElementById('modal-year');
const modalEra = document.getElementById('modal-era');
const modalOrigin = document.getElementById('modal-origin');
const modalImage = document.getElementById('modal-image');
const modalReleaseDate = document.getElementById('modal-release-date');
const modalTitle = document.getElementById('modal-title');
const modalSummary = document.getElementById('modal-summary');
const modalDescription = document.getElementById('modal-description');
const modalInnovation = document.getElementById('modal-innovation');
const modalImpact = document.getElementById('modal-impact');
const modalStepIndicator = document.getElementById('modal-step-indicator');
const btnPrevExhibit = document.getElementById('btn-prev-exhibit');
const btnNextExhibit = document.getElementById('btn-next-exhibit');

const teleporterModal = document.getElementById('teleporter-modal');
const teleporterAtriumSlot = document.getElementById('teleporter-atrium-slot');
const teleporterGrid = document.getElementById('teleporter-grid');

const directoryModal = document.getElementById('directory-modal');
const directoryFilters = document.getElementById('directory-filters');
const directoryContent = document.getElementById('directory-content');

let currentExhibit = null;
let activeTarget = null; // Cible raycast ou dalle de téléportation sous les pieds
let directoryFilter = 'all';
let isTeleporting = false;
let guidedMode = false;

// --- Mise à jour HUD & Progression ---
function updateProgressUI() {
  const count = discoveredIds.size;
  const total = ALL_EXHIBITS.length;
  hudProgressLabel.textContent = `${count} / ${total} mémoires`;
  hudProgressBar.style.width = `${Math.round((count / total) * 100)}%`;
}

function updateRoomHud() {
  const room = museum.getActiveRoom();
  if (room.id === 'atrium') {
    hudRoomDot.style.background = ATRIUM_INFO.accent;
    hudRoomName.textContent = ATRIUM_INFO.shortName;
    hudTimeline.classList.add('hidden');
  } else {
    const d = room.domain;
    hudRoomDot.style.background = d.accent;
    hudRoomName.textContent = `Bloc 0${d.index} • ${d.shortName}`;
    hudTimeline.style.setProperty('--timeline-accent', d.accent);
    hudTimeline.classList.remove('hidden');
    renderHudTimeline(d);
  }
}

function renderHudTimeline(domain) {
  hudTimelineNodes.innerHTML = '';
  domain.exhibits.forEach((ex, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hud-tl-chip';
    btn.dataset.exhibitId = ex.id;
    btn.dataset.stepIdx = String(idx);
    btn.textContent = String(ex.year);
    if (discoveredIds.has(ex.id)) btn.classList.add('discovered');
    btn.title = `${ex.year} — ${ex.title}`;
    btn.addEventListener('click', () => {
      teleportToExhibit(ex.id, false);
    });
    hudTimelineNodes.appendChild(btn);
  });
}

function updateNearestTimelineHighlight() {
  const room = museum.getActiveRoom();
  if (!room || room.id === 'atrium') return;
  const xPositions = [-8.6, -4.3, 0.0, 4.3, 8.6];
  let nearestIdx = 0;
  let minDist = Infinity;
  xPositions.forEach((px, idx) => {
    const dist = Math.abs(camera.position.x - px);
    if (dist < minDist) {
      minDist = dist;
      nearestIdx = idx;
    }
  });
  const chips = hudTimelineNodes.querySelectorAll('.hud-tl-chip');
  chips.forEach((chip, idx) => {
    chip.classList.toggle('nearest', idx === nearestIdx);
  });
}

// --- Puces des 5 domaines sur l'écran d'accueil ---
function renderOverlayDomains() {
  overlayDomains.innerHTML = '';
  for (const domain of DOMAINS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'overlay-domain-chip';
    btn.style.setProperty('--chip-bg', domain.accentLight);
    btn.style.setProperty('--chip-color', domain.accent);
    btn.innerHTML = `<span>${domain.icon}</span><span>Bloc 0${domain.index} · ${domain.shortName}</span>`;
    btn.addEventListener('click', () => {
      teleportToRoom(domain.id, { lockAfter: true });
    });
    overlayDomains.appendChild(btn);
  }
}

// --- Système de Téléportation fluide avec transition lumineuse ---
function teleportToRoom(roomId, { customPos = null, customLookAt = null, lockAfter = true, subtitleOverride = null } = {}) {
  if (isTeleporting) return;
  const targetRoom = museum.rooms.get(roomId);
  if (!targetRoom) return;

  isTeleporting = true;
  closeAllModals();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');

  const isAtrium = roomId === 'atrium';
  const accent = isAtrium ? ATRIUM_INFO.accent : targetRoom.domain.accent;
  const eyebrow = isAtrium
    ? 'Hall principal du musée'
    : `Téléportation • Bloc 0${targetRoom.domain.index}`;
  const title = isAtrium ? ATRIUM_INFO.name : targetRoom.domain.name;
  const subtitle =
    subtitleOverride ||
    (isAtrium
      ? 'Les 5 portails lumineux des domaines'
      : `Timeline : ${targetRoom.domain.exhibits[0].year} (Passé) ───▶ ${targetRoom.domain.exhibits[targetRoom.domain.exhibits.length - 1].year} (Futur)`);

  teleportVeil.style.setProperty('--veil-accent', accent);
  veilEyebrow.textContent = eyebrow;
  veilTitle.textContent = title;
  veilSubtitle.textContent = subtitle;
  teleportVeil.classList.add('visible');

  // Demander le PointerLock dans le geste utilisateur initial pour éviter le blocage navigateur
  if (lockAfter && !controls.isLocked) {
    try {
      controls.lock();
    } catch {
      // Ignore if pointer lock is unavailable
    }
  }

  museumAudio.playTeleport();

  setTimeout(() => {
    museum.setActiveRoom(roomId);
    const spawnPos = customPos || targetRoom.spawn.pos;
    const spawnLook = customLookAt || targetRoom.spawn.lookAt;
    camera.position.set(...spawnPos);
    camera.lookAt(...spawnLook);

    updateRoomHud();
    renderTeleporterConsole();

    setTimeout(() => {
      teleportVeil.classList.remove('visible');
      isTeleporting = false;
    }, 220);
  }, 210);
}

function teleportToExhibit(exhibitId, openCardAfter = false) {
  const vp = museum.exhibitViewpoints.get(exhibitId);
  const exhibit = ALL_EXHIBITS.find((e) => e.id === exhibitId);
  if (!vp || !exhibit) return;

  teleportToRoom(vp.roomId, {
    customPos: vp.pos,
    customLookAt: vp.lookAt,
    lockAfter: !openCardAfter,
    subtitleOverride: `${exhibit.year} — ${exhibit.title}`,
  });

  if (openCardAfter) {
    setTimeout(() => {
      openExhibitModal(exhibit);
    }, 440);
  }
}

// --- Fiche détaillée d'une œuvre ---
function openExhibitModal(exhibit) {
  if (controls.isLocked) controls.unlock();
  currentExhibit = exhibit;

  // Préserver le souvenir
  const wasNew = !discoveredIds.has(exhibit.id);
  if (wasNew) {
    discoveredIds.add(exhibit.id);
    saveDiscovered();
    museum.markExhibitDiscovered(exhibit.id);
    museumAudio.playDiscover();
    updateProgressUI();
    updateRoomHud();
    renderTeleporterConsole();
    renderDirectory();
  }

  // Positionner la caméra devant cette œuvre si on y accède via Précédent/Suivant ou Visite guidée
  const vp = museum.exhibitViewpoints.get(exhibit.id);
  if (vp) {
    if (museum.getActiveRoomId() !== vp.roomId) {
      museum.setActiveRoom(vp.roomId);
      updateRoomHud();
    }
    camera.position.set(...vp.pos);
    camera.lookAt(...vp.lookAt);
  }

  const eraLabel =
    exhibit.era === 'future'
      ? '✦ Futur imaginé'
      : exhibit.era === 'present'
        ? '● Présent (2026)'
        : '● Histoire (Passé)';

  exhibitModal.style.setProperty('--modal-accent', exhibit.accent);
  exhibitModal.style.setProperty('--modal-accent-light', exhibit.accentLight);

  modalDomain.textContent = exhibit.domainShortName;
  modalYear.textContent = String(exhibit.year);
  modalEra.textContent = eraLabel;
  modalOrigin.textContent = exhibit.origin;

  modalImage.src = getExhibitArtworkUrl(exhibit);
  modalImage.alt = `Illustration : ${exhibit.title}`;
  modalReleaseDate.textContent = `Date de sortie : ${exhibit.releaseDate}`;

  modalTitle.textContent = exhibit.title;
  modalSummary.textContent = exhibit.summary;
  modalDescription.textContent = exhibit.description;
  modalInnovation.textContent = exhibit.innovationAdded;
  modalImpact.textContent = exhibit.impact;

  // Navigation chronologique (dans le domaine ou sur tout le musée en visite guidée)
  const list = guidedMode
    ? ALL_EXHIBITS
    : ALL_EXHIBITS.filter((e) => e.domainId === exhibit.domainId);
  const idx = list.findIndex((e) => e.id === exhibit.id);

  modalStepIndicator.textContent = guidedMode
    ? `Visite guidée • ${idx + 1} / ${list.length}`
    : `Timeline du domaine • ${idx + 1} / ${list.length}`;

  btnPrevExhibit.disabled = idx <= 0;
  btnNextExhibit.disabled = idx >= list.length - 1;
  btnPrevExhibit.dataset.targetId = idx > 0 ? list[idx - 1].id : '';
  btnNextExhibit.dataset.targetId = idx < list.length - 1 ? list[idx + 1].id : '';

  closeAllModals();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  exhibitModal.classList.remove('hidden');
}

function closeAllModals() {
  exhibitModal.classList.add('hidden');
  teleporterModal.classList.add('hidden');
  directoryModal.classList.add('hidden');
}

function anyModalOpen() {
  return (
    !exhibitModal.classList.contains('hidden') ||
    !teleporterModal.classList.contains('hidden') ||
    !directoryModal.classList.contains('hidden')
  );
}

// --- Console de Téléportation (T) ---
function renderTeleporterConsole() {
  const activeId = museum.getActiveRoomId();

  // Carte Atrium Central
  teleporterAtriumSlot.innerHTML = `
    <div class="tp-atrium-banner ${activeId === 'atrium' ? 'current' : ''}">
      <div>
        <div class="tp-domain-badge" style="color:#0f172a">Hall Principal • Touche 0</div>
        <h3>${ATRIUM_INFO.name}</h3>
        <p style="font-size:0.85rem;color:#475569">${ATRIUM_INFO.description}</p>
      </div>
      <button class="btn-primary" type="button" id="btn-tp-atrium">
        ${activeId === 'atrium' ? 'Vous êtes ici' : 'Téléporter à l’Atrium'}
      </button>
    </div>
  `;
  teleporterAtriumSlot.querySelector('#btn-tp-atrium').addEventListener('click', () => {
    teleportToRoom('atrium', { lockAfter: true });
  });

  // Grille des 5 Blocs Thématiques
  teleporterGrid.innerHTML = '';
  for (const domain of DOMAINS) {
    const discoveredInDomain = domain.exhibits.filter((e) => discoveredIds.has(e.id)).length;
    const isComplete = discoveredInDomain === domain.exhibits.length;

    const card = document.createElement('div');
    card.className = `tp-domain-card ${activeId === domain.id ? 'current' : ''}`;
    card.style.setProperty('--card-accent', domain.accent);

    const yearButtonsHtml = domain.exhibits
      .map(
        (ex) => `
          <button
            type="button"
            class="tp-year-btn ${discoveredIds.has(ex.id) ? 'discovered' : ''}"
            data-exhibit-id="${ex.id}"
            title="${ex.year} — ${ex.title}"
          >${ex.year}</button>
        `
      )
      .join('');

    card.innerHTML = `
      <div class="tp-domain-head">
        <span class="tp-domain-badge">${domain.icon} Bloc 0${domain.index} • Touche ${domain.index}</span>
        <span class="tp-domain-count ${isComplete ? 'complete' : ''}">
          ${discoveredInDomain}/${domain.exhibits.length} ${isComplete ? '✓' : ''}
        </span>
      </div>
      <h3>${domain.name}</h3>
      <p>${domain.tagline}</p>
      <div class="tp-year-strip" aria-label="Saut direct vers une année">
        ${yearButtonsHtml}
      </div>
      <button type="button" class="tp-go-btn">
        ${activeId === domain.id ? 'Revenir à l’entrée du bloc' : 'Se téléporter dans ce bloc →'}
      </button>
    `;

    card.querySelector('.tp-go-btn').addEventListener('click', () => {
      teleportToRoom(domain.id, { lockAfter: true });
    });

    card.querySelectorAll('.tp-year-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        teleportToExhibit(btn.dataset.exhibitId, false);
      });
    });

    teleporterGrid.appendChild(card);
  }
}

function openTeleporterModal() {
  if (controls.isLocked) controls.unlock();
  guidedMode = false;
  closeAllModals();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  renderTeleporterConsole();
  teleporterModal.classList.remove('hidden');
}

// --- Catalogue accessible (M) ---
function renderDirectoryFilters() {
  directoryFilters.innerHTML = '';

  const allTab = document.createElement('button');
  allTab.type = 'button';
  allTab.className = `filter-tab ${directoryFilter === 'all' ? 'active' : ''}`;
  allTab.textContent = `Tous les domaines (${ALL_EXHIBITS.length})`;
  allTab.addEventListener('click', () => {
    directoryFilter = 'all';
    renderDirectory();
  });
  directoryFilters.appendChild(allTab);

  for (const domain of DOMAINS) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = `filter-tab ${directoryFilter === domain.id ? 'active' : ''}`;
    tab.textContent = `${domain.icon} ${domain.shortName}`;
    tab.addEventListener('click', () => {
      directoryFilter = domain.id;
      renderDirectory();
    });
    directoryFilters.appendChild(tab);
  }
}

function renderDirectory() {
  renderDirectoryFilters();
  directoryContent.innerHTML = '';

  const domainsToShow =
    directoryFilter === 'all' ? DOMAINS : DOMAINS.filter((d) => d.id === directoryFilter);

  for (const domain of domainsToShow) {
    const section = document.createElement('section');
    section.className = 'dir-domain-section';

    const header = document.createElement('h3');
    header.innerHTML = `<span style="color:${domain.accent}">${domain.icon}</span> Bloc 0${domain.index} — ${domain.name} <span style="font-weight:600;color:#64748b;font-size:0.82rem">(${domain.exhibits[0].year} → ${domain.exhibits[domain.exhibits.length - 1].year})</span>`;
    section.appendChild(header);

    const row = document.createElement('div');
    row.className = 'dir-timeline-row';

    for (const ex of domain.exhibits) {
      const fullEx = ALL_EXHIBITS.find((e) => e.id === ex.id);
      const isDone = discoveredIds.has(ex.id);
      const card = document.createElement('article');
      card.className = 'dir-exhibit-card';
      card.innerHTML = `
        <img src="${getExhibitArtworkUrl(fullEx)}" alt="${ex.title}" loading="lazy" />
        <div class="dir-card-body">
          <div class="dir-card-meta">
            <span style="color:${domain.accent}">${ex.year} • ${ex.era === 'future' ? '✦ Futur' : ex.era === 'present' ? 'Présent' : 'Passé'}</span>
            <span style="color:${isDone ? '#059669' : '#94a3b8'}">${isDone ? '✓ Préservé' : ex.origin}</span>
          </div>
          <h4>${ex.title}</h4>
          <p class="dir-card-inno"><strong>Innovation :</strong> ${ex.innovationAdded}</p>
          <div class="dir-card-actions">
            <button type="button" class="btn-ghost btn-read">Lire</button>
            <button type="button" class="btn-primary btn-tp">Téléporter</button>
          </div>
        </div>
      `;

      card.querySelector('.btn-read').addEventListener('click', () => {
        guidedMode = false;
        openExhibitModal(fullEx);
      });
      card.querySelector('.btn-tp').addEventListener('click', () => {
        guidedMode = false;
        teleportToExhibit(fullEx.id, false);
      });

      row.appendChild(card);
    }

    section.appendChild(row);
    directoryContent.appendChild(section);
  }
}

function openDirectoryModal() {
  if (controls.isLocked) controls.unlock();
  guidedMode = false;
  closeAllModals();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  renderDirectory();
  directoryModal.classList.remove('hidden');
}

function startGuidedTour() {
  guidedMode = true;
  // Reprendre au premier souvenir non encore préservé, ou au tout début (2006)
  const nextUndiscovered = ALL_EXHIBITS.find((e) => !discoveredIds.has(e.id)) || ALL_EXHIBITS[0];
  openExhibitModal(nextUndiscovered);
}

// --- Événements UI ---
document.getElementById('btn-enter').addEventListener('click', () => {
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  controls.lock();
});

document.getElementById('btn-start-guided').addEventListener('click', startGuidedTour);
document.getElementById('btn-accessible').addEventListener('click', openDirectoryModal);

document.getElementById('btn-teleporter').addEventListener('click', openTeleporterModal);
document.getElementById('btn-directory').addEventListener('click', openDirectoryModal);
document.getElementById('btn-guided').addEventListener('click', startGuidedTour);

const btnSound = document.getElementById('btn-sound');
btnSound.addEventListener('click', () => {
  const muted = museumAudio.toggleMute();
  btnSound.textContent = muted ? '🔇' : '🔊';
});

document.getElementById('btn-close-modal').addEventListener('click', () => {
  exhibitModal.classList.add('hidden');
  guidedMode = false;
});
document.getElementById('btn-continue').addEventListener('click', () => {
  exhibitModal.classList.add('hidden');
  guidedMode = false;
  controls.lock();
});
document.getElementById('btn-close-tp').addEventListener('click', () => {
  teleporterModal.classList.add('hidden');
});
document.getElementById('btn-close-dir').addEventListener('click', () => {
  directoryModal.classList.add('hidden');
});

btnPrevExhibit.addEventListener('click', () => {
  const id = btnPrevExhibit.dataset.targetId;
  const ex = ALL_EXHIBITS.find((e) => e.id === id);
  if (ex) openExhibitModal(ex);
});

btnNextExhibit.addEventListener('click', () => {
  const id = btnNextExhibit.dataset.targetId;
  const ex = ALL_EXHIBITS.find((e) => e.id === id);
  if (ex) openExhibitModal(ex);
});

controls.addEventListener('lock', () => {
  overlay.classList.add('hidden');
  closeAllModals();
  hud.classList.remove('hidden');
});

controls.addEventListener('unlock', () => {
  if (!anyModalOpen() && !isTeleporting) {
    overlay.classList.remove('hidden');
  }
});

// --- Déclenchement d'une interaction 3D (œuvre ou téléporteur) ---
function triggerActiveTarget() {
  if (!activeTarget) return;
  if (activeTarget.type === 'exhibit') {
    guidedMode = false;
    openExhibitModal(activeTarget.exhibit);
  } else if (activeTarget.type === 'teleporter') {
    if (activeTarget.action === 'open-teleporter') {
      openTeleporterModal();
    } else if (activeTarget.targetRoomId) {
      teleportToRoom(activeTarget.targetRoomId, { lockAfter: true });
    }
  }
}

// --- Contrôles Clavier & Raccourcis ---
const keys = {};

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;

  // Navigation rapide dans une fiche ouverte avec Flèches Gauche/Droite
  if (!exhibitModal.classList.contains('hidden')) {
    if (e.code === 'ArrowLeft' && !btnPrevExhibit.disabled) {
      btnPrevExhibit.click();
      return;
    }
    if (e.code === 'ArrowRight' && !btnNextExhibit.disabled) {
      btnNextExhibit.click();
      return;
    }
    if (e.code === 'Escape') {
      exhibitModal.classList.add('hidden');
      guidedMode = false;
      return;
    }
  }

  if (e.code === 'Escape' && anyModalOpen()) {
    closeAllModals();
    return;
  }

  // Interaction [E]
  if (e.code === 'KeyE' && controls.isLocked && activeTarget) {
    triggerActiveTarget();
    return;
  }

  // Téléporteur [T]
  if (e.code === 'KeyT' && overlay.classList.contains('hidden')) {
    if (teleporterModal.classList.contains('hidden')) {
      openTeleporterModal();
    } else {
      teleporterModal.classList.add('hidden');
    }
    return;
  }

  // Catalogue [M]
  if (e.code === 'KeyM' && overlay.classList.contains('hidden')) {
    if (directoryModal.classList.contains('hidden')) {
      openDirectoryModal();
    } else {
      directoryModal.classList.add('hidden');
    }
    return;
  }

  // Visite guidée [G]
  if (e.code === 'KeyG' && overlay.classList.contains('hidden') && !anyModalOpen()) {
    startGuidedTour();
    return;
  }

  // Raccourcis directs de téléportation 0 (Atrium) et 1–5 (Blocs)
  if (!anyModalOpen() && overlay.classList.contains('hidden')) {
    if (e.code === 'Digit0' || e.code === 'Numpad0') {
      teleportToRoom('atrium', { lockAfter: controls.isLocked });
    } else if (/^(Digit|Numpad)[1-5]$/.test(e.code)) {
      const idx = Number(e.code.slice(-1)) - 1;
      if (DOMAINS[idx]) {
        teleportToRoom(DOMAINS[idx].id, { lockAfter: controls.isLocked });
      }
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

window.addEventListener('click', (e) => {
  if (controls.isLocked && activeTarget) {
    triggerActiveTarget();
    return;
  }

  // Si on clique directement sur le canvas 3D hors modale (souris libérée)
  if (
    e.target === renderer.domElement &&
    !anyModalOpen() &&
    overlay.classList.contains('hidden') &&
    !isTeleporting
  ) {
    const pointer = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    const room = museum.getActiveRoom();
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(room.interactiveMeshes, false);
    if (hits.length > 0 && hits[0].distance < 11) {
      activeTarget = hits[0].object.userData;
      triggerActiveTarget();
    } else {
      controls.lock();
    }
  }
});

// --- Raycaster & Détection des dalles de téléportation ---
const raycaster = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);

function updateInteractions() {
  if (!controls.isLocked || isTeleporting) {
    activeTarget = null;
    crosshair.classList.remove('active');
    interactPrompt.classList.add('hidden');
    return;
  }

  const room = museum.getActiveRoom();
  raycaster.setFromCamera(screenCenter, camera);
  const hits = raycaster.intersectObjects(room.interactiveMeshes, false);

  let found = null;
  if (hits.length > 0 && hits[0].distance < 7.8) {
    found = hits[0].object.userData;
  } else {
    // Vérifier si le visiteur se tient directement sur une dalle de téléportation
    for (const pad of room.teleporterPads) {
      const dx = camera.position.x - pad.x;
      const dz = camera.position.z - pad.z;
      if (dx * dx + dz * dz <= pad.radius * pad.radius) {
        found = pad.userData;
        break;
      }
    }
  }

  activeTarget = found;

  if (found) {
    const accent = found.type === 'exhibit' ? found.exhibit.accent : found.accent;
    document.documentElement.style.setProperty('--active-accent', accent);
    crosshair.classList.add('active');

    if (found.type === 'exhibit') {
      promptBadge.textContent = String(found.exhibit.year);
      promptText.textContent = found.exhibit.title;
    } else {
      promptBadge.textContent = 'Téléporteur';
      promptText.textContent =
        found.action === 'open-teleporter'
          ? 'Ouvrir la Console de Téléportation'
          : `Aller vers : ${found.label}`;
    }
    interactPrompt.classList.remove('hidden');
  } else {
    crosshair.classList.remove('active');
    interactPrompt.classList.add('hidden');
  }
}

// --- Boucle d'animation principale ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);
  const elapsed = clock.elapsedTime;

  museum.updateAnimations(elapsed);

  if (controls.isLocked && !isTeleporting) {
    const speed = (keys['ShiftLeft'] || keys['ShiftRight'] ? 7.2 : 4.5) * delta;
    if (keys['KeyW'] || keys['ArrowUp']) controls.moveForward(speed);
    if (keys['KeyS'] || keys['ArrowDown']) controls.moveForward(-speed);
    if (keys['KeyA'] || keys['ArrowLeft']) controls.moveRight(-speed);
    if (keys['KeyD'] || keys['ArrowRight']) controls.moveRight(speed);

    // Maintien dans les limites architecturales de la salle active
    const room = museum.getActiveRoom();
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, room.bounds.minX, room.bounds.maxX);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, room.bounds.minZ, room.bounds.maxZ);

    // Évitement doux des obstacles circulaires (ex: socle central de l'Atrium)
    for (const obs of room.obstacles) {
      const dx = camera.position.x - obs.x;
      const dz = camera.position.z - obs.z;
      const dist = Math.hypot(dx, dz);
      if (dist < obs.r && dist > 0.001) {
        camera.position.x = obs.x + (dx / dist) * obs.r;
        camera.position.z = obs.z + (dz / dist) * obs.r;
      }
    }

    updateNearestTimelineHighlight();
  }

  updateInteractions();
  renderer.render(scene, camera);
}

// Initialisation des composants UI
renderOverlayDomains();
updateProgressUI();
updateRoomHud();
renderTeleporterConsole();
renderDirectory();
animate();

// Redimensionnement
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
