import * as THREE from 'three';
import { DOMAINS } from '../data/domains.js';
import {
  createFloorTexture,
  createOakTexture,
  createExhibitCardTexture,
  createWallFriezeTexture,
  createPortalSignTexture,
  createInfoPanelTexture,
  createYearNodeTexture,
} from './textures.js';

/**
 * Construit le musée modulaire :
 * - 1 Atrium Central lumineux avec 5 portails de téléportation 3D vers les domaines
 * - 5 Blocs Thématiques compacts et épurés, chacun présentant une timeline de gauche (passé) à droite (futur 2046)
 *
 * Un seul bloc est visible à la fois pour garder des espaces intimes, fluides et jamais vides.
 */

export function buildModularMuseum(scene, discoveredSet = new Set()) {
  // Ambiance lumineuse contemporaine
  scene.background = new THREE.Color(0xeef3f8);
  scene.fog = new THREE.Fog(0xeef3f8, 22, 48);

  // Éclairage naturel équilibré (verrière + soleil doux)
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe8e2d8, 1.35);
  hemiLight.position.set(0, 12, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffaf0, 0.72);
  sunLight.position.set(6, 14, 8);
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.35);
  fillLight.position.set(-8, 8, -6);
  scene.add(fillLight);

  // Matériaux partagés
  const sharedOakTex = createOakTexture();
  const materials = {
    oak: new THREE.MeshStandardMaterial({ map: sharedOakTex, roughness: 0.55, metalness: 0.04 }),
    frameWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.08 }),
    metalBrushed: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.75 }),
    goldBrushed: new THREE.MeshStandardMaterial({ color: 0xd4a346, roughness: 0.22, metalness: 0.85 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.45,
      transparent: true,
      opacity: 0.48,
    }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xf8f6f2, roughness: 0.4, metalness: 0.02 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x3b7a57, roughness: 0.72 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x529b6e, roughness: 0.7 }),
    baseboard: new THREE.MeshStandardMaterial({ color: 0xdce2ea, roughness: 0.5 }),
    skylight: new THREE.MeshBasicMaterial({ color: 0xf8fbff }),
  };

  const rooms = new Map();
  const exhibitTextureControllers = new Map();
  const exhibitViewpoints = new Map();
  const animatedObjects = [];

  /** Crée un banc minimaliste de musée (chêne + acier blanc) */
  function createBench(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.09, 0.62), materials.oak);
    seat.position.y = 0.46;
    g.add(seat);

    const legGeo = new THREE.BoxGeometry(0.08, 0.44, 0.54);
    const legL = new THREE.Mesh(legGeo, materials.frameWhite);
    legL.position.set(-0.9, 0.22, 0);
    const legR = new THREE.Mesh(legGeo, materials.frameWhite);
    legR.position.set(0.9, 0.22, 0);
    g.add(legL, legR);

    return g;
  }

  /** Crée une jardinière architecturale épurée */
  function createPlanter(x, z, scale = 1) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.65, 24), materials.ceramic);
    pot.position.y = 0.325;
    g.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.04, 20),
      new THREE.MeshStandardMaterial({ color: 0x5c4d3c, roughness: 0.95 })
    );
    soil.position.y = 0.64;
    g.add(soil);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.065, 1.15, 10),
      new THREE.MeshStandardMaterial({ color: 0x8b6f55, roughness: 0.85 })
    );
    trunk.position.y = 1.15;
    g.add(trunk);

    const leaves = [
      { p: [0, 1.85, 0], r: 0.42, mat: materials.foliage },
      { p: [0.26, 1.62, 0.14], r: 0.28, mat: materials.foliageLight },
      { p: [-0.24, 1.68, -0.15], r: 0.3, mat: materials.foliageLight },
      { p: [0.06, 2.15, -0.06], r: 0.26, mat: materials.foliage },
    ];
    for (const lf of leaves) {
      const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(lf.r, 1), lf.mat);
      mesh.position.set(...lf.p);
      g.add(mesh);
    }

    return g;
  }

  /** Construit l'enveloppe architecturale lumineuse d'une salle (sol, murs, verrière à lames de chêne) */
  function buildArchitecturalShell(group, width, depth, height, wallHex, floorRepeatX, floorRepeatY) {
    // Sol terrazzo clair
    const floorTex = createFloorTexture(floorRepeatX, floorRepeatY);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.42, metalness: 0.04 })
    );
    floor.rotation.x = -Math.PI / 2;
    group.add(floor);

    // Murs épurés
    const wallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(wallHex),
      roughness: 0.86,
      metalness: 0.01,
    });

    const walls = [
      { w: width, pos: [0, height / 2, -depth / 2], rotY: 0 },
      { w: width, pos: [0, height / 2, depth / 2], rotY: Math.PI },
      { w: depth, pos: [-width / 2, height / 2, 0], rotY: Math.PI / 2 },
      { w: depth, pos: [width / 2, height / 2, 0], rotY: -Math.PI / 2 },
    ];

    for (const w of walls) {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w.w, height), wallMat);
      mesh.position.set(...w.pos);
      mesh.rotation.y = w.rotY;
      group.add(mesh);

      // Plinthe architecturale
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(w.w, 0.14, 0.06), materials.baseboard);
      plinth.position.set(w.pos[0], 0.07, w.pos[2]);
      plinth.rotation.y = w.rotY;
      group.add(plinth);
    }

    // Plafond périphérique + grande verrière centrale lumineuse
    const skyW = width - 3.2;
    const skyD = depth - 3.2;

    const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = height;
    group.add(ceiling);

    // Verrière lumineuse encastrée
    const skylightMesh = new THREE.Mesh(new THREE.PlaneGeometry(skyW, skyD), materials.skylight);
    skylightMesh.rotation.x = Math.PI / 2;
    skylightMesh.position.y = height - 0.02;
    group.add(skylightMesh);

    // Cadre de verrière + lames architecturales en chêne clair
    const slatCount = Math.max(5, Math.floor(skyW / 2.2));
    for (let i = 0; i <= slatCount; i++) {
      const sx = -skyW / 2 + (skyW / slatCount) * i;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, skyD), materials.oak);
      slat.position.set(sx, height - 0.11, 0);
      group.add(slat);
    }
  }

  /**
   * Construit un portail de téléportation 3D interactif (arche lumineuse + dalle circulaire + panneau)
   */
  function createTeleporterPortal({
    x,
    z,
    rotY = 0,
    accent,
    badge,
    title,
    subtitle,
    targetRoomId,
    action = 'teleport',
    interactiveList,
    padList,
    roomId,
  }) {
    const portalGroup = new THREE.Group();
    portalGroup.position.set(x, 0, z);
    portalGroup.rotation.y = rotY;

    const accentColor = new THREE.Color(accent);
    const glowMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.85,
      roughness: 0.25,
    });

    // Dalle de téléportation au sol (légèrement avancée vers le visiteur)
    const padBase = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.06, 36), materials.frameWhite);
    padBase.position.set(0, 0.03, 0.35);
    portalGroup.add(padBase);

    const padRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.035, 12, 48), glowMat);
    padRing.rotation.x = Math.PI / 2;
    padRing.position.set(0, 0.075, 0.35);
    portalGroup.add(padRing);

    const innerDisk = new THREE.Mesh(
      new THREE.CircleGeometry(0.84, 32),
      new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.16 })
    );
    innerDisk.rotation.x = -Math.PI / 2;
    innerDisk.position.set(0, 0.068, 0.35);
    portalGroup.add(innerDisk);

    // Piliers de l'arche blanche minimaliste
    const pillarGeo = new THREE.BoxGeometry(0.18, 2.95, 0.22);
    const leftPillar = new THREE.Mesh(pillarGeo, materials.frameWhite);
    leftPillar.position.set(-0.98, 1.475, 0);
    const rightPillar = new THREE.Mesh(pillarGeo, materials.frameWhite);
    rightPillar.position.set(0.98, 1.475, 0);
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.18, 0.24), materials.frameWhite);
    topBeam.position.set(0, 2.96, 0);
    portalGroup.add(leftPillar, rightPillar, topBeam);

    // Bandeau lumineux intérieur de l'arche
    const lightL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.82, 0.06), glowMat);
    lightL.position.set(-0.87, 1.45, 0.05);
    const lightR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.82, 0.06), glowMat);
    lightR.position.set(0.87, 1.45, 0.05);
    const lightTop = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.04, 0.06), glowMat);
    lightTop.position.set(0, 2.85, 0.05);
    portalGroup.add(lightL, lightR, lightTop);

    // Voile holographique translucide à l'intérieur du portail
    const veilMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
    });
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 2.8), veilMat);
    veil.position.set(0, 1.44, 0);
    portalGroup.add(veil);

    // Enseigne suspendue au-dessus du portail
    const signTex = createPortalSignTexture({ badge, title, subtitle, accent });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 0.8),
      new THREE.MeshBasicMaterial({ map: signTex, transparent: true })
    );
    sign.position.set(0, 3.5, 0.08);
    portalGroup.add(sign);

    // Hitbox généreuse pour le raycaster (Clic ou E)
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 3.6, 1.3),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.position.set(0, 1.8, 0.25);
    hitbox.userData = {
      type: 'teleporter',
      action,
      targetRoomId,
      label: title,
      badge,
      accent,
    };
    portalGroup.add(hitbox);
    interactiveList.push(hitbox);

    // Position mondiale de la dalle pour la détection de proximité au sol
    const padOffset = new THREE.Vector3(0, 0, 0.35).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    padList.push({
      x: x + padOffset.x,
      z: z + padOffset.z,
      radius: 1.15,
      userData: hitbox.userData,
    });

    // Animation douce du halo
    animatedObjects.push({
      roomId,
      update: (t) => {
        veilMat.opacity = 0.09 + Math.sin(t * 2.4 + x) * 0.045;
        padRing.scale.setScalar(1 + Math.sin(t * 2.2 + z) * 0.025);
      },
    });

    return portalGroup;
  }

  // =========================================================================
  // SALLE 0 : ATRIUM CENTRAL DES TÉLÉPORTEURS (18m x 17m)
  // =========================================================================
  {
    const atriumGroup = new THREE.Group();
    const interactiveMeshes = [];
    const teleporterPads = [];
    const W = 18;
    const D = 17;
    const H = 5.4;

    buildArchitecturalShell(atriumGroup, W, D, H, '#f7f8fa', 9, 9);

    // Grand titre mural au nord
    const atriumFrieze = new THREE.Mesh(
      new THREE.PlaneGeometry(11.6, 1.74),
      new THREE.MeshBasicMaterial({
        map: createWallFriezeTexture({
          eyebrow: 'La Nuit de l’Info 2026 — 20ᵉ édition',
          title: 'Musée des Réussites de l’Humanité',
          subtitle: 'Choisissez un portail lumineux pour explorer une timeline du passé vers 2046',
          accent: '#0f172a',
          rightPill: '5 DOMAINES • 25 INNOVATIONS',
        }),
      })
    );
    atriumFrieze.position.set(0, 4.25, -D / 2 + 0.06);
    atriumGroup.add(atriumFrieze);

    // Sculpture centrale : "Le Prisme des Mémoires 2006–2046"
    const centerPlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.32, 0.85, 40),
      materials.frameWhite
    );
    centerPlinth.position.set(0, 0.425, 1.0);
    atriumGroup.add(centerPlinth);

    const plinthGoldRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.025, 12, 48), materials.goldBrushed);
    plinthGoldRing.rotation.x = Math.PI / 2;
    plinthGoldRing.position.set(0, 0.85, 1.0);
    atriumGroup.add(plinthGoldRing);

    const sculpturePivot = new THREE.Group();
    sculpturePivot.position.set(0, 1.85, 1.0);

    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.024, 16, 64), materials.goldBrushed);
    const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.02, 16, 48), materials.metalBrushed);
    ringInner.rotation.x = Math.PI / 3;

    const corePrism = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.34, 0),
      new THREE.MeshPhysicalMaterial({
        color: 0x3b82f6,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.25,
        roughness: 0.1,
        metalness: 0.2,
        clearcoat: 1,
      })
    );
    sculpturePivot.add(ringOuter, ringInner, corePrism);
    atriumGroup.add(sculpturePivot);

    animatedObjects.push({
      roomId: 'atrium',
      update: (t) => {
        ringOuter.rotation.y = t * 0.42;
        ringOuter.rotation.x = Math.sin(t * 0.5) * 0.35;
        ringInner.rotation.z = -t * 0.65;
        ringInner.rotation.y = t * 0.3;
        corePrism.rotation.y = -t * 0.8;
        sculpturePivot.position.y = 1.85 + Math.sin(t * 1.4) * 0.08;
      },
    });

    // 5 Portails de téléportation 3D disposés en arc accueillant face à l'entrée
    const portalLayouts = [
      { x: -6.4, z: -3.2, rotY: 0.52 },
      { x: -3.4, z: -5.3, rotY: 0.24 },
      { x: 0.0, z: -6.0, rotY: 0 },
      { x: 3.4, z: -5.3, rotY: -0.24 },
      { x: 6.4, z: -3.2, rotY: -0.52 },
    ];

    DOMAINS.forEach((domain, idx) => {
      const pos = portalLayouts[idx];
      const portal = createTeleporterPortal({
        x: pos.x,
        z: pos.z,
        rotY: pos.rotY,
        accent: domain.accent,
        badge: `Bloc 0${domain.index} • Touche ${domain.index}`,
        title: domain.shortName,
        subtitle: `${domain.exhibits[0].year} ───▶ ${domain.exhibits[domain.exhibits.length - 1].year}`,
        targetRoomId: domain.id,
        interactiveList: interactiveMeshes,
        padList: teleporterPads,
        roomId: 'atrium',
      });
      atriumGroup.add(portal);
    });

    // Panneaux latéraux d'accueil & narration
    const leftInfo = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 2.8),
      new THREE.MeshBasicMaterial({
        map: createInfoPanelTexture({
          eyebrow: 'Votre mission',
          title: 'Préserver les mémoires de 2046',
          body: 'Vos souvenirs du futur commencent à s’effacer. Visitez les 5 blocs thématiques de gauche (passé) à droite (futur) et inspectez chaque innovation pour l’ancrer durablement.',
          accent: '#2563eb',
          accentLight: '#eff6ff',
        }),
      })
    );
    leftInfo.position.set(-W / 2 + 0.06, 2.35, 2.2);
    leftInfo.rotation.y = Math.PI / 2;
    atriumGroup.add(leftInfo);

    const rightInfo = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 2.8),
      new THREE.MeshBasicMaterial({
        map: createInfoPanelTexture({
          eyebrow: 'Navigation rapide',
          title: 'Téléportation instantanée',
          body: 'Cliquez ou appuyez sur [E] face à un portail lumineux pour vous téléporter. À tout moment, ouvrez la carte du téléporteur avec [T] ou le catalogue accessible avec [M].',
          accent: '#059669',
          accentLight: '#ecfdf5',
        }),
      })
    );
    rightInfo.position.set(W / 2 - 0.06, 2.35, 2.2);
    rightInfo.rotation.y = -Math.PI / 2;
    atriumGroup.add(rightInfo);

    // Bancs et plantes pour un espace chaleureux et vivant
    atriumGroup.add(createBench(-4.4, 4.4, Math.PI / 6));
    atriumGroup.add(createBench(4.4, 4.4, -Math.PI / 6));
    atriumGroup.add(createPlanter(-7.7, -7.2, 1.1));
    atriumGroup.add(createPlanter(7.7, -7.2, 1.1));
    atriumGroup.add(createPlanter(-7.7, 7.1, 1.0));
    atriumGroup.add(createPlanter(7.7, 7.1, 1.0));

    scene.add(atriumGroup);
    rooms.set('atrium', {
      id: 'atrium',
      group: atriumGroup,
      interactiveMeshes,
      teleporterPads,
      bounds: { minX: -W / 2 + 0.85, maxX: W / 2 - 0.85, minZ: -D / 2 + 0.85, maxZ: D / 2 - 0.85 },
      obstacles: [{ x: 0, z: 1.0, r: 1.55 }],
      spawn: { pos: [0, 1.7, 6.2], lookAt: [0, 2.0, -3.5] },
    });
  }

  // =========================================================================
  // SALLES 1 à 5 : BLOCS THÉMATIQUES AVEC TIMELINE GAUCHE → DROITE
  // =========================================================================
  DOMAINS.forEach((domain, domainIdx) => {
    const roomGroup = new THREE.Group();
    roomGroup.visible = false;

    const interactiveMeshes = [];
    const teleporterPads = [];

    const W = 24.4;
    const D = 10.8;
    const H = 5.4;

    buildArchitecturalShell(roomGroup, W, D, H, domain.wallTint, 12, 6);

    const accentColor = new THREE.Color(domain.accent);
    const futureGlowColor = new THREE.Color(domain.accentGlow || domain.accent);

    // 1. Grande frise murale du domaine au-dessus de la timeline (Mur Nord)
    const headerFrieze = new THREE.Mesh(
      new THREE.PlaneGeometry(14.8, 2.22 * 0.56),
      new THREE.MeshBasicMaterial({
        map: createWallFriezeTexture({
          eyebrow: `Bloc 0${domain.index} • Timeline Chronologique`,
          title: domain.name,
          subtitle: domain.tagline,
          accent: domain.accent,
          rightPill: `${domain.exhibits[0].year} ───▶ ${domain.exhibits[domain.exhibits.length - 1].year}`,
        }),
      })
    );
    headerFrieze.position.set(0, 4.55, -D / 2 + 0.06);
    roomGroup.add(headerFrieze);

    // 2. Rail horizontal de timeline sur le mur Nord (de gauche = passé vers droite = futur)
    const railY = 0.86;
    const railZ = -D / 2 + 0.08;

    // Segment gauche (Passé / Présent)
    const pastRail = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.065, 0.05),
      new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.35 })
    );
    pastRail.position.set(-5.25, railY, railZ);
    roomGroup.add(pastRail);

    // Segment droit (Futur imaginé — lumineux)
    const futureRail = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.075, 0.06),
      new THREE.MeshStandardMaterial({
        color: futureGlowColor,
        emissive: accentColor,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      })
    );
    futureRail.position.set(5.25, railY, railZ);
    roomGroup.add(futureRail);

    // Pointe de flèche vers le futur (à droite)
    const arrowCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.42, 4),
      new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.5,
      })
    );
    arrowCone.rotation.z = -Math.PI / 2;
    arrowCone.position.set(10.65, railY, railZ);
    roomGroup.add(arrowCone);

    // Ruban lumineux incrusté dans le sol parallèle à la timeline
    const floorStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(20.8, 0.14),
      new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.28 })
    );
    floorStrip.rotation.x = -Math.PI / 2;
    floorStrip.position.set(0, 0.015, -3.25);
    roomGroup.add(floorStrip);

    // 3. Les 5 œuvres alignées strictement de GAUCHE (passé) à DROITE (futur)
    const xPositions = [-8.6, -4.3, 0.0, 4.3, 8.6];

    domain.exhibits.forEach((exhibit, stepIdx) => {
      const exX = xPositions[stepIdx];
      const isFuture = exhibit.era === 'future';
      const exhibitGroup = new THREE.Group();
      exhibitGroup.position.set(exX, 2.48, -D / 2 + 0.09);

      // Cadre blanc minimaliste en relief
      const frameW = 2.46;
      const frameH = 2.9;
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(frameW, frameH, 0.11),
        materials.frameWhite
      );
      exhibitGroup.add(frame);

      // Liséré lumineux subtil pour les souvenirs du futur
      const trimMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: isFuture ? 0.6 : 0.18,
        roughness: 0.3,
      });
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.04, 0.045, 0.12), trimMat);
      topTrim.position.y = frameH / 2 + 0.015;
      exhibitGroup.add(topTrim);

      // Toile haute définition interactive (image + date + titre + innovation ajoutée)
      const fullExhibit = {
        ...exhibit,
        stepIndex: stepIdx,
        domainName: domain.name,
        domainShortName: domain.shortName,
        accent: domain.accent,
        accentLight: domain.accentLight,
      };
      const texCtrl = createExhibitCardTexture(fullExhibit, discoveredSet.has(exhibit.id));
      exhibitTextureControllers.set(exhibit.id, texCtrl);

      const canvasMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(frameW - 0.14, frameH - 0.14),
        new THREE.MeshStandardMaterial({
          map: texCtrl.texture,
          roughness: 0.38,
          metalness: 0.02,
        })
      );
      canvasMesh.position.z = 0.062;
      canvasMesh.userData = {
        type: 'exhibit',
        exhibit: fullExhibit,
      };
      exhibitGroup.add(canvasMesh);
      interactiveMeshes.push(canvasMesh);

      // Enregistrer le point de vue idéal devant cette œuvre (pour téléportation directe)
      exhibitViewpoints.set(exhibit.id, {
        roomId: domain.id,
        pos: [exX, 1.7, -1.65],
        lookAt: [exX, 2.38, -D / 2 + 0.1],
      });

      // Applique lumineuse architecturale au-dessus du cadre
      const lampBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.045, 0.06), materials.metalBrushed);
      lampBar.position.set(0, frameH / 2 + 0.24, 0.42);
      exhibitGroup.add(lampBar);

      const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.42), materials.metalBrushed);
      lampArm.position.set(0, frameH / 2 + 0.24, 0.21);
      exhibitGroup.add(lampArm);

      // Nœud chronologique sur le rail de timeline + pastille d'année
      const nodeMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 20, 20),
        new THREE.MeshStandardMaterial({
          color: accentColor,
          emissive: accentColor,
          emissiveIntensity: isFuture ? 0.75 : 0.25,
        })
      );
      nodeMesh.position.set(exX, railY, railZ + 0.03);
      roomGroup.add(nodeMesh);

      // Pastille d'année sur le sol devant chaque tableau
      const yearPlaque = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.475),
        new THREE.MeshBasicMaterial({
          map: createYearNodeTexture(exhibit.year, domain.accent, isFuture),
          transparent: true,
        })
      );
      yearPlaque.rotation.x = -Math.PI / 2;
      yearPlaque.position.set(exX, 0.022, -3.25);
      roomGroup.add(yearPlaque);

      // Légère pulsation lumineuse pour les innovations du futur (2027–2046)
      if (isFuture) {
        animatedObjects.push({
          roomId: domain.id,
          update: (t) => {
            trimMat.emissiveIntensity = 0.4 + Math.sin(t * 2.3 + stepIdx) * 0.28;
          },
        });
      }

      roomGroup.add(exhibitGroup);
    });

    // 4. Mur Ouest (Gauche) : Repère PASSÉ + Téléporteur vers Bloc précédent
    const prevDomain = DOMAINS[(domainIdx - 1 + DOMAINS.length) % DOMAINS.length];
    const pastPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 2.25),
      new THREE.MeshBasicMaterial({
        map: createInfoPanelTexture({
          eyebrow: '◀ Origine de la timeline',
          title: `Passé (${domain.exhibits[0].year})`,
          body: `${domain.description}`,
          accent: domain.accent,
          accentLight: domain.accentLight,
        }),
      })
    );
    pastPlaque.position.set(-W / 2 + 0.06, 2.55, -2.0);
    pastPlaque.rotation.y = Math.PI / 2;
    roomGroup.add(pastPlaque);

    roomGroup.add(
      createTeleporterPortal({
        x: -W / 2 + 0.55,
        z: 2.35,
        rotY: Math.PI / 2,
        accent: prevDomain.accent,
        badge: '◀ Domaine précédent',
        title: prevDomain.shortName,
        subtitle: `Bloc 0${prevDomain.index}`,
        targetRoomId: prevDomain.id,
        interactiveList: interactiveMeshes,
        padList: teleporterPads,
        roomId: domain.id,
      })
    );

    // 5. Mur Est (Droite) : Repère FUTUR 2046 + Téléporteur vers Bloc suivant
    const nextDomain = DOMAINS[(domainIdx + 1) % DOMAINS.length];
    const futurePlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 2.25),
      new THREE.MeshBasicMaterial({
        map: createInfoPanelTexture({
          eyebrow: 'Horizon imaginé ▶',
          title: `Futur (${domain.exhibits[domain.exhibits.length - 1].year})`,
          body: 'Ces dernières stations matérialisent les souvenirs entrevus en 2046 : des solutions sobres, inclusives et inspirantes à construire dès aujourd’hui.',
          accent: domain.accent,
          accentLight: domain.accentLight,
        }),
      })
    );
    futurePlaque.position.set(W / 2 - 0.06, 2.55, -2.0);
    futurePlaque.rotation.y = -Math.PI / 2;
    roomGroup.add(futurePlaque);

    roomGroup.add(
      createTeleporterPortal({
        x: W / 2 - 0.55,
        z: 2.35,
        rotY: -Math.PI / 2,
        accent: nextDomain.accent,
        badge: 'Domaine suivant ▶',
        title: nextDomain.shortName,
        subtitle: `Bloc 0${nextDomain.index}`,
        targetRoomId: nextDomain.id,
        interactiveList: interactiveMeshes,
        padList: teleporterPads,
        roomId: domain.id,
      })
    );

    // 6. Mur Sud (Derrière le visiteur) : Portail Retour Atrium + Portail Console Téléporteur
    roomGroup.add(
      createTeleporterPortal({
        x: -2.8,
        z: D / 2 - 0.55,
        rotY: Math.PI,
        accent: '#0f172a',
        badge: 'Hall principal • Touche 0',
        title: 'Atrium Central',
        subtitle: 'Retour aux 5 portails',
        targetRoomId: 'atrium',
        interactiveList: interactiveMeshes,
        padList: teleporterPads,
        roomId: domain.id,
      })
    );

    roomGroup.add(
      createTeleporterPortal({
        x: 2.8,
        z: D / 2 - 0.55,
        rotY: Math.PI,
        accent: domain.accent,
        badge: 'Carte instantanée • Touche T',
        title: 'Console Téléporteur',
        subtitle: 'Choisir n’importe quel bloc',
        targetRoomId: null,
        action: 'open-teleporter',
        interactiveList: interactiveMeshes,
        padList: teleporterPads,
        roomId: domain.id,
      })
    );

    // 7. Mobilier architectural (bancs face à la timeline + plantes dans les angles)
    roomGroup.add(createBench(-4.3, 1.35, 0));
    roomGroup.add(createBench(4.3, 1.35, 0));
    roomGroup.add(createPlanter(-W / 2 + 1.1, -D / 2 + 1.1, 0.95));
    roomGroup.add(createPlanter(W / 2 - 1.1, -D / 2 + 1.1, 0.95));
    roomGroup.add(createPlanter(-W / 2 + 1.3, D / 2 - 1.0, 0.9));
    roomGroup.add(createPlanter(W / 2 - 1.3, D / 2 - 1.0, 0.9));

    scene.add(roomGroup);
    rooms.set(domain.id, {
      id: domain.id,
      domain,
      group: roomGroup,
      interactiveMeshes,
      teleporterPads,
      bounds: { minX: -W / 2 + 0.95, maxX: W / 2 - 0.95, minZ: -D / 2 + 1.15, maxZ: D / 2 - 0.95 },
      obstacles: [],
      spawn: { pos: [0, 1.7, 2.75], lookAt: [0, 2.25, -5.0] },
    });
  });

  let activeRoomId = 'atrium';

  function setActiveRoom(roomId) {
    if (!rooms.has(roomId)) return null;
    for (const [id, room] of rooms.entries()) {
      room.group.visible = id === roomId;
    }
    activeRoomId = roomId;
    return rooms.get(roomId);
  }

  function updateAnimations(elapsedTime) {
    for (const item of animatedObjects) {
      if (item.roomId === activeRoomId) {
        item.update(elapsedTime);
      }
    }
  }

  function markExhibitDiscovered(exhibitId) {
    const ctrl = exhibitTextureControllers.get(exhibitId);
    if (ctrl) ctrl.setDiscovered(true);
  }

  return {
    rooms,
    getActiveRoom: () => rooms.get(activeRoomId),
    getActiveRoomId: () => activeRoomId,
    setActiveRoom,
    exhibitViewpoints,
    updateAnimations,
    markExhibitDiscovered,
  };
}
