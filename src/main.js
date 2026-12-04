import './style.css';
import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import { ATRIUM_INFO, DOMAINS, ALL_EXHIBITS } from './data/domains.js';
import { ANOMALIES, ARCHIVE_ZERO_EPILOGUE } from './data/anomalies.js';
import { getExhibitArtworkUrl } from './art/illustrations.js';
import { buildModularMuseum } from './scene/museumBuilder.js';
import { FRESCO_DEFINITIONS, getFrescoAssets } from './scene/frescoes.js';
import { museumAudio } from './audio/sound.js';

// --- Stockage persistant (Mémoires, Exposition Éphémère, Accessibilité, Enquête) ---
const STORAGE_DISCOVERED = 'musee_humanite_2046_discovered';
const STORAGE_EPHEMERAL = 'musee_humanite_2046_ephemeral';
const STORAGE_A11Y = 'musee_humanite_2046_a11y';
const STORAGE_CELEBRATED = 'musee_humanite_2046_celebrated';
const STORAGE_ANOMALIES = 'musee_humanite_2046_anomalies';

const ANOMALY_EPHEMERAL_SEED = {
  id: 'seed-anomaly-2047',
  title: 'Protocole d’Oubli Sélectif — Note Hors Registre',
  year: 2047,
  domainId: 'informatique',
  domainShort: 'Bloc 06 [?]',
  accent: '#475569',
  author: 'Archiviste N. — Bloc 06',
  innovation:
    'Archive résiduelle hors fenêtre 2006–2046 : comparez le Plan des Pavillons de l’Atrium avant la prochaine purge MNÉMOS.',
  userCreated: false,
};

const DEFAULT_EPHEMERAL = [
  {
    id: 'seed-1',
    title: 'Les Lampadaires Bioluminescents',
    year: 2036,
    domainId: 'energie',
    domainShort: 'Énergie & Climat',
    accent: '#059669',
    author: 'Collectif Lumière Douce',
    innovation: 'Des micro-algues marines éclairent les pistes cyclables la nuit sans consommer un watt et en captant du CO₂.',
    userCreated: false,
  },
  {
    id: 'seed-2',
    title: 'La Bibliothèque de Graines Open Source',
    year: 2041,
    domainId: 'quotidien',
    domainShort: 'Quotidien & Insolite',
    accent: '#d97706',
    author: 'Étudiants Nuit de l’Info',
    innovation: 'Des serres de quartier connectées partagent gratuitement des variétés résistantes à la sécheresse et leurs savoirs de culture.',
    userCreated: false,
  },
  ANOMALY_EPHEMERAL_SEED,
];

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

// Index O(1) pour éviter les recherches .find() linéaires répétées (GS-CPU-01)
const EXHIBIT_BY_ID = new Map(ALL_EXHIBITS.map((e) => [e.id, e]));

// Lecture unique par clé localStorage (GS-IO-02)
const rawDiscovered = safeReadJson(STORAGE_DISCOVERED, []);
const discoveredIds = new Set(Array.isArray(rawDiscovered) ? rawDiscovered : []);
const rawSolvedAnomalies = safeReadJson(STORAGE_ANOMALIES, []);
const solvedAnomalies = new Set(Array.isArray(rawSolvedAnomalies) ? rawSolvedAnomalies : []);
let ephemeralEntries = safeReadJson(STORAGE_EPHEMERAL, DEFAULT_EPHEMERAL);
if (!Array.isArray(ephemeralEntries) || ephemeralEntries.length === 0) {
  ephemeralEntries = [...DEFAULT_EPHEMERAL];
} else if (!ephemeralEntries.some((e) => e.id === ANOMALY_EPHEMERAL_SEED.id)) {
  ephemeralEntries = [...ephemeralEntries, ANOMALY_EPHEMERAL_SEED];
}

const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
const a11ySettings = {
  largeText: false,
  highContrast: false,
  reducedMotion: prefersReducedMotion,
  touchControls: isTouchDevice,
  ...safeReadJson(STORAGE_A11Y, {}),
};
let alreadyCelebrated = Boolean(safeReadJson(STORAGE_CELEBRATED, false));

// --- Initialisation Three.js (GS-3D-04 : DPR plafonné à 1.5) ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 100);
camera.rotation.order = 'YXZ';

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
document.body.appendChild(renderer.domElement);

const museum = buildModularMuseum(scene, discoveredIds, ephemeralEntries);
const controls = new PointerLockControls(camera, document.body);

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

const touchControlsEl = document.getElementById('touch-controls');
const joystickZone = document.getElementById('joystick-zone');
const joystickKnob = document.getElementById('joystick-knob');

const teleportVeil = document.getElementById('teleport-veil');
const veilEyebrow = document.getElementById('veil-eyebrow');
const veilTitle = document.getElementById('veil-title');
const veilSubtitle = document.getElementById('veil-subtitle');
const mcpToast = document.getElementById('mcp-toast');
const mcpToastText = document.getElementById('mcp-toast-text');

const helpModal = document.getElementById('help-modal');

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
const btnAudioGuide = document.getElementById('btn-audio-guide');
const audioTranscriptBox = document.getElementById('audio-transcript-box');
const audioTranscriptText = document.getElementById('audio-transcript-text');

const teleporterModal = document.getElementById('teleporter-modal');
const teleporterAtriumSlot = document.getElementById('teleporter-atrium-slot');
const teleporterGrid = document.getElementById('teleporter-grid');

const directoryModal = document.getElementById('directory-modal');
const directoryFilters = document.getElementById('directory-filters');
const directoryContent = document.getElementById('directory-content');

const ephemeralModal = document.getElementById('ephemeral-modal');
const ephemeralForm = document.getElementById('ephemeral-form');
const ephInputTitle = document.getElementById('eph-input-title');
const ephInputYear = document.getElementById('eph-input-year');
const ephInputDomain = document.getElementById('eph-input-domain');
const ephInputAuthor = document.getElementById('eph-input-author');
const ephInputInnovation = document.getElementById('eph-input-innovation');
const ephCount = document.getElementById('eph-count');
const ephemeralList = document.getElementById('ephemeral-list');

const a11yModal = document.getElementById('a11y-modal');
const optLargeText = document.getElementById('opt-large-text');
const optHighContrast = document.getElementById('opt-high-contrast');
const optReducedMotion = document.getElementById('opt-reduced-motion');
const optTouchControls = document.getElementById('opt-touch-controls');

const frescoModal = document.getElementById('fresco-modal');
const frescoModalEyebrow = document.getElementById('fresco-modal-eyebrow');
const frescoModalTitle = document.getElementById('fresco-modal-title');
const frescoModalSubtitle = document.getElementById('fresco-modal-subtitle');
const frescoModalImage = document.getElementById('fresco-modal-image');

const investigationModal = document.getElementById('investigation-modal');
const invProgressText = document.getElementById('inv-progress-text');
const invProgressBar = document.getElementById('inv-progress-bar');
const invEpilogueSlot = document.getElementById('inv-epilogue-slot');
const invList = document.getElementById('inv-list');
const btnInvestigationHud = document.getElementById('btn-investigation');
const hudAnomalyCount = document.getElementById('hud-anomaly-count');

const celebrationModal = document.getElementById('celebration-modal');

const ALL_MODALS = [
  helpModal,
  exhibitModal,
  teleporterModal,
  directoryModal,
  ephemeralModal,
  a11yModal,
  frescoModal,
  investigationModal,
  celebrationModal,
];

let currentExhibit = null;
let currentFrescoId = null;
let focusedAnomalyId = null;
const revealedExtraClues = new Set();
const expandedAnomalies = new Set();
let activeTarget = null;
let directoryFilter = 'all';
let isTeleporting = false;
let guidedMode = false;
let pendingCelebration = false;

// --- Application des réglages d'accessibilité ---
function applyA11ySettings() {
  document.documentElement.classList.toggle('a11y-large-text', a11ySettings.largeText);
  document.body.classList.toggle('a11y-high-contrast', a11ySettings.highContrast);
  document.body.classList.toggle('a11y-reduced-motion', a11ySettings.reducedMotion);

  optLargeText.checked = a11ySettings.largeText;
  optHighContrast.checked = a11ySettings.highContrast;
  optReducedMotion.checked = a11ySettings.reducedMotion;
  optTouchControls.checked = a11ySettings.touchControls;

  updateTouchControlsVisibility();
  safeWriteJson(STORAGE_A11Y, a11ySettings);
}

function updateTouchControlsVisibility() {
  const show =
    a11ySettings.touchControls &&
    overlay.classList.contains('hidden') &&
    !anyModalOpen();
  touchControlsEl.classList.toggle('hidden', !show);
}

// --- Gestion des modales ---
function closeAllModals() {
  museumAudio.stopSpeech(updateAudioGuideButton);
  audioTranscriptBox.classList.add('hidden');
  audioTranscriptBox.classList.remove('glitch');
  for (const m of ALL_MODALS) m.classList.add('hidden');
  updateTouchControlsVisibility();
  requestRender();
}

function anyModalOpen() {
  return ALL_MODALS.some((m) => !m.classList.contains('hidden'));
}

function updateAudioGuideButton(isSpeaking) {
  btnAudioGuide.classList.toggle('speaking', isSpeaking);
  btnAudioGuide.textContent = isSpeaking ? '⏹ Arrêter la lecture' : '🔊 Écouter la fiche';
}

// --- Mise à jour HUD & Progression ---
function updateProgressUI() {
  const count = discoveredIds.size;
  const total = ALL_EXHIBITS.length;
  const isComplete = count >= total;

  hudProgressLabel.textContent = isComplete ? `★ ${count} / ${total} complet !` : `${count} / ${total} mémoires`;
  hudProgressBar.style.width = `${Math.round((count / total) * 100)}%`;
  hudProgressBar.classList.toggle('complete', isComplete);
  museum.setAllDiscovered(isComplete);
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

const TIMELINE_X_POSITIONS = [-8.6, -4.3, 0.0, 4.3, 8.6];
let hudTimelineChips = [];
let lastNearestIdx = -1;
let directoryDirty = true;
let teleporterDirty = true;

function renderHudTimeline(domain) {
  hudTimelineNodes.innerHTML = '';
  hudTimelineChips = [];
  lastNearestIdx = -1;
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
    hudTimelineChips.push(btn);
  });
}

function updateNearestTimelineHighlight() {
  const room = museum.getActiveRoom();
  if (!room || room.id === 'atrium' || hudTimelineChips.length === 0) return;
  let nearestIdx = 0;
  let minDist = Infinity;
  for (let idx = 0; idx < TIMELINE_X_POSITIONS.length; idx++) {
    const dist = Math.abs(camera.position.x - TIMELINE_X_POSITIONS[idx]);
    if (dist < minDist) {
      minDist = dist;
      nearestIdx = idx;
    }
  }
  // Garde de changement d'état (GS-DOM-01) : aucune écriture DOM si l'étape la plus proche est inchangée
  if (nearestIdx === lastNearestIdx) return;
  if (lastNearestIdx >= 0 && hudTimelineChips[lastNearestIdx]) {
    hudTimelineChips[lastNearestIdx].classList.remove('nearest');
  }
  if (hudTimelineChips[nearestIdx]) {
    hudTimelineChips[nearestIdx].classList.add('nearest');
  }
  lastNearestIdx = nearestIdx;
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
      teleportToRoom(domain.id, { lockAfter: !a11ySettings.touchControls });
    });
    overlayDomains.appendChild(btn);
  }
}

// --- Téléportation avec transition lumineuse (construction paresseuse GS-3D-03) ---
function teleportToRoom(roomId, { customPos = null, customLookAt = null, lockAfter = true, subtitleOverride = null } = {}) {
  if (isTeleporting) return;
  const targetRoom = museum.ensureRoomBuilt(roomId);
  if (!targetRoom) return;

  isTeleporting = true;
  closeAllModals();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');

  const shouldLock = lockAfter && !a11ySettings.touchControls;
  if (shouldLock && !controls.isLocked) {
    try {
      controls.lock();
    } catch {
      // Ignore if pointer lock is blocked
    }
  }

  museumAudio.playTeleport();

  const applySwap = () => {
    museum.setActiveRoom(roomId);
    const spawnPos = customPos || targetRoom.spawn.pos;
    const spawnLook = customLookAt || targetRoom.spawn.lookAt;
    camera.position.set(...spawnPos);
    camera.lookAt(...spawnLook);

    updateRoomHud();
    teleporterDirty = true;
    if (!teleporterModal.classList.contains('hidden')) renderTeleporterConsole();
    updateTouchControlsVisibility();
    requestRender();
  };

  if (a11ySettings.reducedMotion) {
    applySwap();
    isTeleporting = false;
    return;
  }

  const isAtrium = roomId === 'atrium';
  const accent = isAtrium ? ATRIUM_INFO.accent : targetRoom.domain.accent;
  const eyebrow = isAtrium ? 'Hall principal du musée' : `Téléportation • Bloc 0${targetRoom.domain.index}`;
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

  setTimeout(() => {
    applySwap();
    setTimeout(() => {
      teleportVeil.classList.remove('visible');
      isTeleporting = false;
    }, 220);
  }, 210);
}

function teleportToExhibit(exhibitId, openCardAfter = false, allowLock = true) {
  const vp = museum.exhibitViewpoints.get(exhibitId);
  const exhibit = EXHIBIT_BY_ID.get(exhibitId);
  if (!vp || !exhibit) return;

  teleportToRoom(vp.roomId, {
    customPos: vp.pos,
    customLookAt: vp.lookAt,
    lockAfter: allowLock && !openCardAfter,
    subtitleOverride: `${exhibit.year} — ${exhibit.title}`,
  });

  if (openCardAfter) {
    setTimeout(() => openExhibitModal(exhibit), a11ySettings.reducedMotion ? 20 : 440);
  }
}

// --- Fiche détaillée d'une œuvre ---
function openExhibitModal(exhibit) {
  if (controls.isLocked) controls.unlock();
  currentExhibit = exhibit;

  const wasNew = !discoveredIds.has(exhibit.id);
  if (wasNew) {
    discoveredIds.add(exhibit.id);
    safeWriteJson(STORAGE_DISCOVERED, [...discoveredIds]);
    museum.markExhibitDiscovered(exhibit.id);

    if (discoveredIds.size >= ALL_EXHIBITS.length && !alreadyCelebrated) {
      alreadyCelebrated = true;
      safeWriteJson(STORAGE_CELEBRATED, true);
      pendingCelebration = true;
      museumAudio.playCompleteFanfare();
    } else {
      museumAudio.playDiscover();
    }

    updateProgressUI();
    updateRoomHud();
    // Rendu paresseux des modales fermées (GS-DOM-03)
    teleporterDirty = true;
    directoryDirty = true;
    if (!teleporterModal.classList.contains('hidden')) renderTeleporterConsole();
    if (!directoryModal.classList.contains('hidden')) renderDirectory();
  }

  const vp = museum.exhibitViewpoints.get(exhibit.id);
  if (vp) {
    if (museum.getActiveRoomId() !== vp.roomId) {
      museum.setActiveRoom(vp.roomId);
      updateRoomHud();
    }
    camera.position.set(...vp.pos);
    camera.lookAt(...vp.lookAt);
    requestRender();
  }

  const eraLabel =
    exhibit.era === 'future'
      ? '✦ Futur préservé'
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

  // Toujours accessible (synthèse vocale ou transcription cadencée en direct)
  btnAudioGuide.classList.remove('hidden');
  audioTranscriptBox.classList.add('hidden');
  audioTranscriptBox.classList.remove('glitch');
  audioTranscriptText.textContent = '';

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
  updateTouchControlsVisibility();
}

function closeExhibitAndMaybeCelebrate(lockAfter = false) {
  closeAllModals();
  guidedMode = false;
  if (pendingCelebration) {
    pendingCelebration = false;
    celebrationModal.classList.remove('hidden');
    updateTouchControlsVisibility();
    return;
  }
  if (lockAfter && !a11ySettings.touchControls) {
    controls.lock();
  }
}

// --- Visionneuse HD des Fresques Murales ---
function teleportToFresco(frescoId, openViewerAfter = false, allowLock = true) {
  const vp = museum.frescoViewpoints.get(frescoId);
  const asset = getFrescoAssets(frescoId);
  if (!vp || !asset) return;

  teleportToRoom(vp.roomId, {
    customPos: vp.pos,
    customLookAt: vp.lookAt,
    lockAfter: allowLock && !openViewerAfter,
    subtitleOverride: `Fresque • ${asset.def.title}`,
  });

  if (openViewerAfter) {
    setTimeout(() => openFrescoModal(frescoId), a11ySettings.reducedMotion ? 20 : 440);
  }
}

function openFrescoModal(frescoId) {
  const asset = getFrescoAssets(frescoId);
  if (!asset) return;
  if (controls.isLocked) controls.unlock();
  currentFrescoId = frescoId;

  frescoModalEyebrow.textContent = `${asset.def.roomLabel} • ${asset.def.eyebrow}`;
  frescoModalTitle.textContent = asset.def.title;
  frescoModalSubtitle.textContent = asset.def.subtitle;
  frescoModalImage.src = asset.getDataUrl();
  frescoModalImage.alt = `${asset.def.title} — ${asset.def.subtitle}`;

  closeAllModals();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  frescoModal.classList.remove('hidden');
  updateTouchControlsVisibility();
}

// --- Carnet d'Enquête & Veille Critique (N) ---
function updateInvestigationUI() {
  const solvedCount = solvedAnomalies.size;
  const total = ANOMALIES.length;
  const isComplete = solvedCount >= total;

  hudAnomalyCount.textContent = isComplete ? `★ ${solvedCount}/${total}` : `${solvedCount}/${total}`;
  btnInvestigationHud.classList.toggle('complete', isComplete);
}

function renderInvestigationModal() {
  const solvedCount = solvedAnomalies.size;
  const total = ANOMALIES.length;
  const isComplete = solvedCount >= total;

  invProgressText.textContent = isComplete
    ? `★ ${solvedCount} / ${total} anomalies démasquées — Archive #00 débloquée !`
    : `${solvedCount} / ${total} anomalies démasquées`;
  invProgressBar.style.width = `${Math.round((solvedCount / total) * 100)}%`;

  if (isComplete) {
    invEpilogueSlot.innerHTML = `
      <section class="inv-epilogue" aria-live="polite">
        <div class="inv-epilogue-code">${ARCHIVE_ZERO_EPILOGUE.code}</div>
        <h3>${ARCHIVE_ZERO_EPILOGUE.title}</h3>
        ${ARCHIVE_ZERO_EPILOGUE.paragraphs.map((p) => `<p>${p}</p>`).join('')}
      </section>
    `;
  } else {
    invEpilogueSlot.innerHTML = '';
  }

  invList.innerHTML = '';
  for (const anomaly of ANOMALIES) {
    const isSolved = solvedAnomalies.has(anomaly.id);
    const isFocused = focusedAnomalyId === anomaly.id;
    const isExpanded = expandedAnomalies.has(anomaly.id);
    const showClue2 = revealedExtraClues.has(anomaly.id);

    const card = document.createElement('article');
    card.className = `inv-item ${isSolved ? 'solved' : ''} ${isFocused && !isSolved ? 'focused' : ''}`;
    card.dataset.anomalyId = anomaly.id;

    if (isSolved) {
      card.innerHTML = `
        <div class="inv-item-head">
          <div class="inv-item-badges">
            <span class="inv-num">✓ Signal #0${anomaly.number} résolu</span>
            <span class="inv-room-tag">${anomaly.roomLabel} • ${anomaly.category}</span>
          </div>
          <button type="button" class="btn-ghost btn-sm btn-inv-go">Aller dans la salle</button>
        </div>
        <h3>${anomaly.solvedTitle}</h3>
        <div class="inv-explanation">${anomaly.explanation}</div>
      `;
      card.querySelector('.btn-inv-go').addEventListener('click', () => {
        teleportToRoom(anomaly.roomId, { lockAfter: true });
      });
    } else {
      card.innerHTML = `
        <div class="inv-item-head">
          <div class="inv-item-badges">
            <span class="inv-num">Signal #0${anomaly.number}</span>
            <span class="inv-room-tag">${anomaly.roomLabel}</span>
          </div>
          <div class="inv-item-actions">
            <button type="button" class="btn-ghost btn-sm btn-inv-go">Aller dans la salle</button>
            <button type="button" class="btn-ghost btn-sm btn-inv-hint">
              ${showClue2 ? 'Indice affiché' : 'Indice supplémentaire'}
            </button>
            <button type="button" class="btn-outline btn-sm btn-inv-toggle">
              ${isExpanded ? 'Masquer l’hypothèse' : 'Consigner mon observation'}
            </button>
          </div>
        </div>
        <h3>${anomaly.mysteryTitle}</h3>
        <p class="inv-clue"><strong>Piste d’observation :</strong> ${anomaly.clue1}</p>
        ${showClue2 ? `<div class="inv-clue-extra"><strong>Indice supplémentaire :</strong> ${anomaly.clue2}</div>` : ''}
        <div class="inv-quiz ${isExpanded ? '' : 'hidden'}">
          <p class="inv-question">${anomaly.question}</p>
          <div class="inv-choices">
            ${anomaly.choices
              .map(
                (ch) => `
              <button type="button" class="inv-choice-btn" data-choice-id="${ch.id}">
                ${ch.text}
              </button>
            `
              )
              .join('')}
          </div>
          <p class="inv-feedback hidden" role="status"></p>
        </div>
      `;

      card.querySelector('.btn-inv-go').addEventListener('click', () => {
        teleportToRoom(anomaly.roomId, { lockAfter: true });
      });

      const hintBtn = card.querySelector('.btn-inv-hint');
      hintBtn.disabled = showClue2;
      hintBtn.addEventListener('click', () => {
        revealedExtraClues.add(anomaly.id);
        renderInvestigationModal();
      });

      card.querySelector('.btn-inv-toggle').addEventListener('click', () => {
        if (expandedAnomalies.has(anomaly.id)) {
          expandedAnomalies.delete(anomaly.id);
          if (focusedAnomalyId === anomaly.id) focusedAnomalyId = null;
        } else {
          expandedAnomalies.add(anomaly.id);
        }
        renderInvestigationModal();
      });

      const feedbackEl = card.querySelector('.inv-feedback');
      const choiceById = new Map(anomaly.choices.map((c) => [c.id, c]));
      card.querySelectorAll('.inv-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosen = choiceById.get(btn.dataset.choiceId);
          if (!chosen) return;
          if (chosen.correct) {
            solvedAnomalies.add(anomaly.id);
            safeWriteJson(STORAGE_ANOMALIES, [...solvedAnomalies]);
            updateInvestigationUI();
            if (solvedAnomalies.size >= ANOMALIES.length) {
              museumAudio.playCompleteFanfare();
            } else {
              museumAudio.playAnomalyFound();
            }
            renderInvestigationModal();
          } else {
            btn.classList.add('wrong');
            feedbackEl.textContent =
              'Ce n’est pas cette incohérence — retournez inspecter les fresques, les textes ou les maquettes 3D de plus près !';
            feedbackEl.classList.remove('hidden');
          }
        });
      });
    }

    invList.appendChild(card);
  }
}

function openInvestigationModal(focusId = null, autoExpand = true) {
  if (controls.isLocked) controls.unlock();
  focusedAnomalyId = focusId;
  if (focusId && autoExpand) expandedAnomalies.add(focusId);

  closeAllModals();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  renderInvestigationModal();
  investigationModal.classList.remove('hidden');
  updateTouchControlsVisibility();

  if (focusId) {
    setTimeout(() => {
      const targetEl = invList.querySelector(`[data-anomaly-id="${focusId}"]`);
      targetEl?.scrollIntoView({ behavior: a11ySettings.reducedMotion ? 'auto' : 'smooth', block: 'center' });
    }, 60);
  }
}

// --- Fiche d'Aide (H) ---
function openHelpModal() {
  if (controls.isLocked) controls.unlock();
  closeAllModals();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  helpModal.classList.remove('hidden');
  updateTouchControlsVisibility();
}

// --- Menu d'Accessibilité ---
function openA11yModal() {
  if (controls.isLocked) controls.unlock();
  closeAllModals();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  a11yModal.classList.remove('hidden');
  updateTouchControlsVisibility();
}

// --- Exposition Éphémère Participative ---
function initEphemeralDomainSelect() {
  ephInputDomain.innerHTML = '';
  for (const d of DOMAINS) {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.textContent = `Bloc 0${d.index} — ${d.shortName}`;
    ephInputDomain.appendChild(opt);
  }
}

function renderEphemeralList() {
  ephCount.textContent = String(ephemeralEntries.length);
  ephemeralList.innerHTML = '';

  for (const entry of ephemeralEntries) {
    const item = document.createElement('article');
    item.className = 'eph-item';
    item.style.setProperty('--eph-accent', entry.accent || '#7c3aed');
    item.innerHTML = `
      <div class="eph-item-top">
        <span class="eph-item-meta">${entry.year} • ${entry.domainShort}</span>
        ${entry.userCreated ? `<button type="button" class="eph-delete" data-id="${entry.id}">Supprimer</button>` : ''}
      </div>
      <h4>${escapeHtml(entry.title)}</h4>
      <p>${escapeHtml(entry.innovation)}</p>
      <div class="eph-author">Proposé par ${escapeHtml(entry.author)}</div>
    `;
    ephemeralList.appendChild(item);
  }
}

// Délégation d'événement unique (évite N closures et N listeners en boucle)
ephemeralList.addEventListener('click', (ev) => {
  const btn = ev.target.closest('.eph-delete');
  if (!btn) return;
  const targetId = btn.dataset.id;
  if (!targetId) return;
  ephemeralEntries = ephemeralEntries.filter((e) => e.id !== targetId);
  safeWriteJson(STORAGE_EPHEMERAL, ephemeralEntries);
  museum.updateEphemeralWall(ephemeralEntries);
  renderEphemeralList();
  requestRender();
  fetch(`/api/ephemeral/${encodeURIComponent(targetId)}`, { method: 'DELETE' }).catch(() => {});
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openEphemeralModal() {
  if (controls.isLocked) controls.unlock();
  closeAllModals();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  renderEphemeralList();
  ephemeralModal.classList.remove('hidden');
  updateTouchControlsVisibility();
}

ephemeralForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = ephInputTitle.value.trim();
  const year = Math.min(2046, Math.max(2027, Number(ephInputYear.value) || 2036));
  const domain = DOMAINS.find((d) => d.id === ephInputDomain.value) || DOMAINS[0];
  const author = ephInputAuthor.value.trim() || 'Visiteur';
  const innovation = ephInputInnovation.value.trim();
  if (!title || !innovation) return;

  // Tente la synchronisation directe avec le serveur MCP/API (repli gracieux localStorage si hors-ligne)
  let synced = false;
  try {
    const resp = await fetch('/api/ephemeral', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, year, domainId: domain.id, author, innovation }),
    });
    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data.entries)) {
        ephemeralEntries = data.entries;
        synced = true;
      }
    }
  } catch {
    // Mode statique local sans serveur Node
  }

  if (!synced) {
    const newEntry = {
      id: `user-${Date.now()}`,
      title,
      year,
      domainId: domain.id,
      domainShort: domain.shortName,
      accent: domain.accent,
      author,
      innovation,
      userCreated: true,
    };
    ephemeralEntries = [newEntry, ...ephemeralEntries];
  }

  safeWriteJson(STORAGE_EPHEMERAL, ephemeralEntries);
  museum.updateEphemeralWall(ephemeralEntries);
  museumAudio.playDiscover();
  ephemeralForm.reset();
  ephInputYear.value = '2038';
  renderEphemeralList();
  requestRender();
});

// --- Pont temps réel MCP (SSE) : reçoit en direct les actions de l'assistant IA ---
let mcpToastTimer = null;
function showMcpToast(message) {
  if (!mcpToast || !mcpToastText) return;
  mcpToastText.textContent = message;
  mcpToast.classList.remove('hidden');
  if (mcpToastTimer) clearTimeout(mcpToastTimer);
  mcpToastTimer = setTimeout(() => {
    mcpToast.classList.add('hidden');
  }, 6000);
}

async function syncEphemeralFromServer() {
  try {
    const resp = await fetch('/api/ephemeral');
    if (!resp.ok) return;
    const data = await resp.json();
    if (Array.isArray(data.entries) && data.entries.length > 0) {
      ephemeralEntries = data.entries;
      safeWriteJson(STORAGE_EPHEMERAL, ephemeralEntries);
      museum.updateEphemeralWall(ephemeralEntries);
      renderEphemeralList();
      requestRender();
    }
  } catch {
    // Repli silencieux sur localStorage si lancé sans serveur Node
  }
}

function connectMcpLiveBridge() {
  if (typeof EventSource === 'undefined') return;
  try {
    const source = new EventSource('/api/events');

    source.addEventListener('ephemeral_update', (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (Array.isArray(data.entries)) {
          ephemeralEntries = data.entries;
          safeWriteJson(STORAGE_EPHEMERAL, ephemeralEntries);
          museum.updateEphemeralWall(ephemeralEntries);
          renderEphemeralList();
          requestRender();
        }
        if (data.source === 'mcp' && data.entry) {
          museumAudio.playDiscover();
          showMcpToast(`Idée accrochée par l’IA : « ${data.entry.title} » (${data.entry.year})`);
        }
      } catch {
        // Ignore payload malformé
      }
    });

    source.addEventListener('teleport_command', (ev) => {
      try {
        const cmd = JSON.parse(ev.data);
        if (cmd.guideMessage) showMcpToast(cmd.guideMessage);

        if (cmd.destinationType === 'salle' && cmd.targetId) {
          teleportToRoom(cmd.targetId, { lockAfter: false, subtitleOverride: cmd.guideMessage });
        } else if (cmd.destinationType === 'oeuvre' && cmd.targetId) {
          teleportToExhibit(cmd.targetId, Boolean(cmd.openCard), false);
        } else if (cmd.destinationType === 'fresque' && cmd.targetId) {
          teleportToFresco(cmd.targetId, Boolean(cmd.openCard), false);
        } else if (cmd.destinationType === 'mur_ephemere') {
          teleportToRoom('atrium', {
            customPos: [4.2, 1.7, 2.0],
            customLookAt: [8.8, 2.35, 2.0],
            lockAfter: false,
            subtitleOverride: cmd.guideMessage || 'Mur Éphémère Participatif • 2046',
          });
        }
      } catch {
        // Ignore commande malformée
      }
    });
  } catch {
    // Ignore si SSE indisponible
  }
}

// --- Console de Téléportation (T) ---
function renderTeleporterConsole() {
  teleporterDirty = false;
  const activeId = museum.getActiveRoomId();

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
  if (teleporterDirty) renderTeleporterConsole();
  teleporterModal.classList.remove('hidden');
  updateTouchControlsVisibility();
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

  const frescoTab = document.createElement('button');
  frescoTab.type = 'button';
  frescoTab.className = `filter-tab ${directoryFilter === 'frescoes' ? 'active' : ''}`;
  frescoTab.textContent = `🖼 Fresques murales (${FRESCO_DEFINITIONS.length})`;
  frescoTab.addEventListener('click', () => {
    directoryFilter = 'frescoes';
    renderDirectory();
  });
  directoryFilters.appendChild(frescoTab);
}

function renderDirectory() {
  directoryDirty = false;
  renderDirectoryFilters();
  directoryContent.innerHTML = '';

  if (directoryFilter === 'frescoes') {
    const section = document.createElement('section');
    section.className = 'dir-domain-section';
    const header = document.createElement('h3');
    header.textContent = 'Toutes les fresques murales du musée (Inspection HD & Téléportation)';
    section.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'dir-fresco-grid';

    for (const def of FRESCO_DEFINITIONS) {
      const asset = getFrescoAssets(def.id);
      const card = document.createElement('article');
      card.className = 'dir-fresco-card';
      card.innerHTML = `
        <img src="${asset.getDataUrl()}" alt="${def.title}" loading="lazy" />
        <div class="dir-card-body">
          <div class="dir-card-meta">
            <span style="color:${def.accent}">${def.roomLabel}</span>
            <span style="color:#64748b">Fresque murale</span>
          </div>
          <h4>${def.title}</h4>
          <p class="dir-card-inno">${def.subtitle}</p>
          <div class="dir-card-actions">
            <button type="button" class="btn-ghost btn-read">Examiner</button>
            <button type="button" class="btn-primary btn-tp">Téléporter</button>
          </div>
        </div>
      `;
      card.querySelector('.btn-read').addEventListener('click', () => openFrescoModal(def.id));
      card.querySelector('.btn-tp').addEventListener('click', () => teleportToFresco(def.id, false));
      grid.appendChild(card);
    }

    section.appendChild(grid);
    directoryContent.appendChild(section);
    return;
  }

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
      const fullEx = EXHIBIT_BY_ID.get(ex.id);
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
  if (directoryDirty) renderDirectory();
  directoryModal.classList.remove('hidden');
  updateTouchControlsVisibility();
}

function startGuidedTour() {
  guidedMode = true;
  const nextUndiscovered = ALL_EXHIBITS.find((e) => !discoveredIds.has(e.id)) || ALL_EXHIBITS[0];
  openExhibitModal(nextUndiscovered);
}

// --- Événements UI ---
document.getElementById('btn-enter').addEventListener('click', () => {
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  updateTouchControlsVisibility();
  if (!a11ySettings.touchControls) {
    controls.lock();
  }
});

document.getElementById('btn-start-guided').addEventListener('click', startGuidedTour);
document.getElementById('btn-accessible').addEventListener('click', openDirectoryModal);
document.getElementById('btn-overlay-help').addEventListener('click', openHelpModal);
document.getElementById('btn-overlay-a11y').addEventListener('click', openA11yModal);

document.getElementById('hud-room-btn').addEventListener('click', openTeleporterModal);
document.getElementById('hud-progress-btn').addEventListener('click', () => {
  if (discoveredIds.size >= ALL_EXHIBITS.length) {
    closeAllModals();
    celebrationModal.classList.remove('hidden');
    updateTouchControlsVisibility();
  } else {
    openDirectoryModal();
  }
});

document.getElementById('btn-teleporter').addEventListener('click', openTeleporterModal);
document.getElementById('btn-directory').addEventListener('click', openDirectoryModal);
document.getElementById('btn-guided').addEventListener('click', startGuidedTour);
document.getElementById('btn-ephemeral').addEventListener('click', openEphemeralModal);
btnInvestigationHud.addEventListener('click', () => openInvestigationModal(null));
document.getElementById('btn-help').addEventListener('click', openHelpModal);
document.getElementById('btn-a11y').addEventListener('click', openA11yModal);

const btnSound = document.getElementById('btn-sound');
btnSound.addEventListener('click', () => {
  const muted = museumAudio.toggleMute();
  btnSound.textContent = muted ? '🔇' : '🔊';
  updateAudioGuideButton(false);
});

// Audio-guide bouton dans la fiche (avec transcription en direct accessible)
btnAudioGuide.addEventListener('click', () => {
  if (!currentExhibit) return;
  if (museumAudio.speaking) {
    museumAudio.stopSpeech(updateAudioGuideButton);
    audioTranscriptBox.classList.add('hidden');
  } else {
    audioTranscriptBox.classList.remove('hidden', 'glitch');
    museumAudio.speakExhibit(currentExhibit, updateAudioGuideButton, (caption, isGlitch) => {
      audioTranscriptText.textContent = caption;
      audioTranscriptBox.classList.toggle('glitch', Boolean(isGlitch));
    });
  }
});

// Boutons de fermeture modales & enquête
document.getElementById('btn-close-modal').addEventListener('click', () => closeExhibitAndMaybeCelebrate(false));
document.getElementById('btn-continue').addEventListener('click', () => closeExhibitAndMaybeCelebrate(true));
document.getElementById('btn-exhibit-report').addEventListener('click', () => {
  const roomId = currentExhibit ? currentExhibit.domainId : museum.getActiveRoomId();
  const roomAnomaly = ANOMALIES.find((a) => a.roomId === roomId && !solvedAnomalies.has(a.id));
  openInvestigationModal(roomAnomaly ? roomAnomaly.id : null, false);
});
document.getElementById('btn-close-fresco').addEventListener('click', closeAllModals);
document.getElementById('btn-fresco-resume').addEventListener('click', () => {
  closeAllModals();
  if (!a11ySettings.touchControls) controls.lock();
});
document.getElementById('btn-fresco-report').addEventListener('click', () => {
  const asset = currentFrescoId ? getFrescoAssets(currentFrescoId) : null;
  const roomId = asset ? asset.def.roomId : museum.getActiveRoomId();
  const roomAnomaly = ANOMALIES.find((a) => a.roomId === roomId && !solvedAnomalies.has(a.id));
  openInvestigationModal(roomAnomaly ? roomAnomaly.id : null, false);
});
document.getElementById('btn-close-inv').addEventListener('click', closeAllModals);
document.getElementById('btn-close-tp').addEventListener('click', closeAllModals);
document.getElementById('btn-close-dir').addEventListener('click', closeAllModals);
document.getElementById('btn-close-eph').addEventListener('click', closeAllModals);
document.getElementById('btn-close-help').addEventListener('click', closeAllModals);
document.getElementById('btn-close-a11y').addEventListener('click', closeAllModals);

// Actions rapides dans la fiche d'aide
document.getElementById('btn-help-tp').addEventListener('click', openTeleporterModal);
document.getElementById('btn-help-guided').addEventListener('click', startGuidedTour);
document.getElementById('btn-help-a11y').addEventListener('click', openA11yModal);
document.getElementById('btn-help-resume').addEventListener('click', () => {
  closeAllModals();
  if (!a11ySettings.touchControls) controls.lock();
});

// Actions dans l'Exposition Éphémère
document.getElementById('btn-eph-go-atrium').addEventListener('click', () => {
  teleportToRoom('atrium', {
    customPos: [4.2, 1.7, 2.0],
    customLookAt: [8.8, 2.35, 2.0],
    lockAfter: true,
    subtitleOverride: 'Exposition Éphémère • Vos Innovations de 2046',
  });
});

// Actions dans Accessibilité
optLargeText.addEventListener('change', () => {
  a11ySettings.largeText = optLargeText.checked;
  applyA11ySettings();
});
optHighContrast.addEventListener('change', () => {
  a11ySettings.highContrast = optHighContrast.checked;
  applyA11ySettings();
});
optReducedMotion.addEventListener('change', () => {
  a11ySettings.reducedMotion = optReducedMotion.checked;
  applyA11ySettings();
});
optTouchControls.addEventListener('change', () => {
  a11ySettings.touchControls = optTouchControls.checked;
  applyA11ySettings();
});
document.getElementById('btn-a11y-catalog').addEventListener('click', openDirectoryModal);
document.getElementById('btn-a11y-done').addEventListener('click', closeAllModals);

// Actions dans la Célébration 25/25
interactPrompt.addEventListener('click', (e) => {
  e.stopPropagation();
  if (activeTarget) triggerTarget(activeTarget);
});

document.getElementById('btn-cel-ephemeral').addEventListener('click', openEphemeralModal);
document.getElementById('btn-cel-atrium').addEventListener('click', () => {
  teleportToRoom('atrium', {
    customPos: [0, 1.7, 4.4],
    customLookAt: [0, 1.9, 1.0],
    lockAfter: true,
    subtitleOverride: 'Le Prisme des Mémoires brille d’un halo doré !',
  });
});
document.getElementById('btn-cel-close').addEventListener('click', closeAllModals);

// Navigation chronologique dans la fiche (accès O(1) via EXHIBIT_BY_ID)
btnPrevExhibit.addEventListener('click', () => {
  const id = btnPrevExhibit.dataset.targetId;
  const ex = EXHIBIT_BY_ID.get(id);
  if (ex) openExhibitModal(ex);
});

btnNextExhibit.addEventListener('click', () => {
  const id = btnNextExhibit.dataset.targetId;
  const ex = EXHIBIT_BY_ID.get(id);
  if (ex) openExhibitModal(ex);
});

controls.addEventListener('lock', () => {
  overlay.classList.add('hidden');
  closeAllModals();
  hud.classList.remove('hidden');
});

controls.addEventListener('unlock', () => {
  if (!anyModalOpen() && !isTeleporting && !a11ySettings.touchControls) {
    overlay.classList.remove('hidden');
  }
  updateTouchControlsVisibility();
});

// --- Déclenchement d'une interaction 3D (œuvre, téléporteur, mur éphémère, aide) ---
function triggerTarget(target) {
  if (!target) return;
  if (target.type === 'exhibit') {
    guidedMode = false;
    openExhibitModal(target.exhibit);
  } else if (target.type === 'teleporter') {
    if (target.action === 'open-teleporter') {
      openTeleporterModal();
    } else if (target.targetRoomId) {
      teleportToRoom(target.targetRoomId, { lockAfter: !a11ySettings.touchControls });
    }
  } else if (target.type === 'ephemeral') {
    openEphemeralModal();
  } else if (target.type === 'help') {
    openHelpModal();
  } else if (target.type === 'fresco') {
    openFrescoModal(target.frescoId);
  }
}

// --- Contrôles Tactiles : Joystick virtuel & Glisser pour regarder ---
const joystickVec = { x: 0, y: 0 };
let joyPointerId = null;

function updateJoystickFromClient(clientX, clientY) {
  const rect = joystickZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = rect.width * 0.36;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  joystickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  joystickVec.x = dx / maxR;
  joystickVec.y = -dy / maxR; // Haut du joystick = avancer
}

function resetJoystick() {
  joyPointerId = null;
  joystickVec.x = 0;
  joystickVec.y = 0;
  joystickKnob.style.transform = 'translate(-50%, -50%)';
}

joystickZone.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  joyPointerId = e.pointerId;
  joystickZone.setPointerCapture(e.pointerId);
  updateJoystickFromClient(e.clientX, e.clientY);
});

joystickZone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  e.stopPropagation();
  updateJoystickFromClient(e.clientX, e.clientY);
});

joystickZone.addEventListener('pointerup', (e) => {
  if (e.pointerId === joyPointerId) resetJoystick();
});
joystickZone.addEventListener('pointercancel', resetJoystick);

// Glisser sur le canvas pour tourner la caméra en mode tactile / souris libérée
let lookPointerId = null;
let lookStartX = 0;
let lookStartY = 0;
let lookLastX = 0;
let lookLastY = 0;
let lookMoved = false;
// Instance Euler pré-allouée réutilisable hors pointermove (GS-CPU-02)
const _lookEuler = new THREE.Euler(0, 0, 0, 'YXZ');

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (controls.isLocked || anyModalOpen() || !overlay.classList.contains('hidden') || isTeleporting) return;
  if (e.pointerType === 'mouse' && !a11ySettings.touchControls) return;

  lookPointerId = e.pointerId;
  lookStartX = lookLastX = e.clientX;
  lookStartY = lookLastY = e.clientY;
  lookMoved = false;
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.pointerId !== lookPointerId) return;
  const dx = e.clientX - lookLastX;
  const dy = e.clientY - lookLastY;
  lookLastX = e.clientX;
  lookLastY = e.clientY;

  if (Math.hypot(e.clientX - lookStartX, e.clientY - lookStartY) > 6) {
    lookMoved = true;
  }

  const sensitivity = 0.0042;
  _lookEuler.setFromQuaternion(camera.quaternion);
  _lookEuler.y -= dx * sensitivity;
  _lookEuler.x = THREE.MathUtils.clamp(_lookEuler.x - dy * sensitivity, -Math.PI / 2.4, Math.PI / 2.4);
  camera.quaternion.setFromEuler(_lookEuler);
  requestRender();
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (e.pointerId !== lookPointerId) return;
  lookPointerId = null;
  if (!lookMoved) {
    handleDirectCanvasClick(e.clientX, e.clientY, false);
  }
});

renderer.domElement.addEventListener('pointercancel', () => {
  lookPointerId = null;
});

function handleDirectCanvasClick(clientX, clientY, lockIfMiss = true) {
  const pointer = new THREE.Vector2(
    (clientX / window.innerWidth) * 2 - 1,
    -(clientY / window.innerHeight) * 2 + 1
  );
  const room = museum.getActiveRoom();
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(room.interactiveMeshes, false);
  if (hits.length > 0 && hits[0].distance < 12) {
    triggerTarget(hits[0].object.userData);
  } else if (lockIfMiss && !a11ySettings.touchControls) {
    controls.lock();
  }
}

// --- Contrôles Clavier & Raccourcis ---
const keys = {};

function isTypingInField(target) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

window.addEventListener('keydown', (e) => {
  if (isTypingInField(e.target)) {
    if (e.code === 'Escape') closeAllModals();
    return;
  }

  keys[e.code] = true;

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
      closeExhibitAndMaybeCelebrate(false);
      return;
    }
  }

  if (e.code === 'Escape' && anyModalOpen()) {
    closeAllModals();
    return;
  }

  // Aide rapide [H]
  if (e.code === 'KeyH') {
    if (helpModal.classList.contains('hidden')) {
      openHelpModal();
    } else {
      closeAllModals();
    }
    return;
  }

  // Interaction [E]
  if (e.code === 'KeyE' && controls.isLocked && activeTarget) {
    triggerTarget(activeTarget);
    return;
  }

  // Téléporteur [T]
  if (e.code === 'KeyT' && overlay.classList.contains('hidden')) {
    if (teleporterModal.classList.contains('hidden')) {
      openTeleporterModal();
    } else {
      closeAllModals();
    }
    return;
  }

  // Catalogue [M]
  if (e.code === 'KeyM' && overlay.classList.contains('hidden')) {
    if (directoryModal.classList.contains('hidden')) {
      openDirectoryModal();
    } else {
      closeAllModals();
    }
    return;
  }

  // Exposition éphémère [I]
  if (e.code === 'KeyI' && overlay.classList.contains('hidden')) {
    if (ephemeralModal.classList.contains('hidden')) {
      openEphemeralModal();
    } else {
      closeAllModals();
    }
    return;
  }

  // Carnet d'Enquête [N]
  if (e.code === 'KeyN' && overlay.classList.contains('hidden')) {
    if (investigationModal.classList.contains('hidden')) {
      openInvestigationModal(null);
    } else {
      closeAllModals();
    }
    return;
  }

  // Visite guidée [G]
  if (e.code === 'KeyG' && overlay.classList.contains('hidden') && !anyModalOpen()) {
    startGuidedTour();
    return;
  }

  // Raccourcis directs 0 (Atrium) et 1–5 (Blocs)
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
    triggerTarget(activeTarget);
    return;
  }

  if (
    e.target === renderer.domElement &&
    !anyModalOpen() &&
    overlay.classList.contains('hidden') &&
    !isTeleporting &&
    !a11ySettings.touchControls
  ) {
    handleDirectCanvasClick(e.clientX, e.clientY, true);
  }
});

// --- Raycaster & Détection des dalles (GS-3D-05 : 15 Hz + GS-DOM-02 : garde diff DOM) ---
const raycaster = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);
const RAYCAST_INTERVAL_MS = 65;
let lastRaycastTime = 0;
let lastTargetKey = '';

function getTargetKey(found) {
  if (!found) return '';
  if (found.type === 'exhibit') return `exhibit:${found.exhibit.id}`;
  if (found.type === 'teleporter') return `tp:${found.action}:${found.targetRoomId || ''}:${found.label}`;
  if (found.type === 'fresco') return `fresco:${found.frescoId}`;
  return `${found.type}:${found.label || ''}`;
}

function updateInteractions(nowMs, force = false) {
  const canInteractCenter =
    (controls.isLocked || a11ySettings.touchControls) &&
    !anyModalOpen() &&
    overlay.classList.contains('hidden');

  if (!canInteractCenter || isTeleporting) {
    activeTarget = null;
    if (lastTargetKey !== '') {
      lastTargetKey = '';
      crosshair.classList.remove('active');
      interactPrompt.classList.add('hidden');
    }
    return;
  }

  if (!force && nowMs - lastRaycastTime < RAYCAST_INTERVAL_MS) {
    return;
  }
  lastRaycastTime = nowMs;

  const room = museum.getActiveRoom();
  raycaster.setFromCamera(screenCenter, camera);
  const hits = raycaster.intersectObjects(room.interactiveMeshes, false);

  let found = null;
  if (hits.length > 0 && hits[0].distance < 8.0) {
    found = hits[0].object.userData;
  } else {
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
  const nextKey = getTargetKey(found);
  // Ne jamais modifier le DOM/CSS si la cible survolée est inchangée (GS-DOM-02)
  if (nextKey === lastTargetKey) return;
  lastTargetKey = nextKey;

  if (found) {
    const accent = found.type === 'exhibit' ? found.exhibit.accent : found.accent;
    document.documentElement.style.setProperty('--active-accent', accent);
    crosshair.classList.add('active');

    if (found.type === 'exhibit') {
      promptBadge.textContent = String(found.exhibit.year);
      promptText.textContent = found.exhibit.title;
    } else if (found.type === 'teleporter') {
      promptBadge.textContent = 'Téléporteur';
      promptText.textContent =
        found.action === 'open-teleporter'
          ? 'Ouvrir la Console de Téléportation'
          : `Aller vers : ${found.label}`;
    } else if (found.type === 'ephemeral') {
      promptBadge.textContent = 'Éphémère';
      promptText.textContent = found.label;
    } else if (found.type === 'help') {
      promptBadge.textContent = 'Aide';
      promptText.textContent = found.label;
    } else if (found.type === 'fresco') {
      promptBadge.textContent = 'Fresque';
      promptText.textContent = `Examiner : ${found.label}`;
    }
    interactPrompt.classList.remove('hidden');
  } else {
    crosshair.classList.remove('active');
    interactPrompt.classList.add('hidden');
  }
}

// --- Boucle d'animation éco-conçue (GS-3D-01 : mise en veille onglet masqué & modales) ---
const clock = new THREE.Clock();
let rafId = null;
let needsRender = true;

function isSceneCovered() {
  return !overlay.classList.contains('hidden') || anyModalOpen();
}

function requestRender() {
  needsRender = true;
  if (rafId === null && !document.hidden) {
    clock.getDelta();
    rafId = requestAnimationFrame(animate);
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  } else {
    requestRender();
  }
});

function animate(nowMs = performance.now()) {
  if (document.hidden) {
    rafId = null;
    return;
  }
  rafId = requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.1);
  const elapsed = clock.elapsedTime;
  const covered = isSceneCovered();

  // Lorsque l'écran d'accueil ou une modale opaque couvre la 3D, éviter le rendu 60 FPS à vide
  if (covered && !isTeleporting) {
    if (needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
    }
    updateInteractions(nowMs);
    return;
  }

  museum.updateAnimations(elapsed, a11ySettings.reducedMotion);

  const canMove = (controls.isLocked || a11ySettings.touchControls) && !covered;
  if (canMove && !isTeleporting) {
    const speed = (keys['ShiftLeft'] || keys['ShiftRight'] ? 7.2 : 4.5) * delta;

    // Clavier
    if (keys['KeyW'] || keys['ArrowUp']) controls.moveForward(speed);
    if (keys['KeyS'] || keys['ArrowDown']) controls.moveForward(-speed);
    if (keys['KeyA'] || keys['ArrowLeft']) controls.moveRight(-speed);
    if (keys['KeyD'] || keys['ArrowRight']) controls.moveRight(speed);

    // Joystick tactile
    if (Math.abs(joystickVec.y) > 0.06) controls.moveForward(joystickVec.y * speed);
    if (Math.abs(joystickVec.x) > 0.06) controls.moveRight(joystickVec.x * speed);

    // Limites de la salle
    const room = museum.getActiveRoom();
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, room.bounds.minX, room.bounds.maxX);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, room.bounds.minZ, room.bounds.maxZ);

    // Évitement doux des obstacles circulaires (socles centraux)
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

  updateInteractions(nowMs);
  renderer.render(scene, camera);
  needsRender = false;
}

// Initialisation (rendu lazy des modales Catalogue & Téléporteur : GS-DOM-03)
initEphemeralDomainSelect();
renderOverlayDomains();
applyA11ySettings();
updateProgressUI();
updateInvestigationUI();
updateRoomHud();
renderEphemeralList();
syncEphemeralFromServer();
connectMcpLiveBridge();
requestRender();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  requestRender();
});
