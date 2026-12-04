import * as THREE from 'three';
import { DOMAINS } from '../data/domains.js';
import {
  createFloorTexture,
  createOakTexture,
  createExhibitCardTexture,
  createEphemeralWallTexture,
  createWallFriezeTexture,
  createPortalSignTexture,
  createInfoPanelTexture,
  createYearNodeTexture,
} from './textures.js';
import { getFrescoAssets, getFrescoesByRoom } from './frescoes.js';

/**
 * Construit le musée modulaire lumineux :
 * - 1 Atrium Central avec Prisme des Mémoires (qui s'illumine en or à 25/25),
 *   5 portails de téléportation 3D, Mur participatif Éphémère et Borne d'Aide
 * - 5 Blocs Thématiques compacts avec timeline de gauche (passé) à droite (futur 2046),
 *   balises de progression, tableaux du futur qui se révèlent en couleurs et maquette 3D animée.
 */

export function buildModularMuseum(scene, discoveredSet = new Set(), ephemeralEntries = []) {
  scene.background = new THREE.Color(0xeef3f8);
  scene.fog = new THREE.Fog(0xeef3f8, 22, 48);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe8e2d8, 1.35);
  hemiLight.position.set(0, 12, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffaf0, 0.72);
  sunLight.position.set(6, 14, 8);
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.35);
  fillLight.position.set(-8, 8, -6);
  scene.add(fillLight);

  const sharedOakTex = createOakTexture();
  const materials = {
    oak: new THREE.MeshStandardMaterial({ map: sharedOakTex, roughness: 0.55, metalness: 0.04 }),
    frameWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.08 }),
    metalBrushed: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.75 }),
    goldBrushed: new THREE.MeshStandardMaterial({ color: 0xd4a346, roughness: 0.22, metalness: 0.85 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xf8f6f2, roughness: 0.4, metalness: 0.02 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x5c4d3c, roughness: 0.95 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x8b6f55, roughness: 0.85 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x3b7a57, roughness: 0.72 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x529b6e, roughness: 0.7 }),
    ceilingWhite: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }),
    baseboard: new THREE.MeshStandardMaterial({ color: 0xdce2ea, roughness: 0.5 }),
    skylight: new THREE.MeshBasicMaterial({ color: 0xf8fbff }),
    hitboxInvisible: new THREE.MeshBasicMaterial({ visible: false }),
    glassVitrine: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.22,
    }),
  };

  // Registre de géométries mutualisées (GS-3D-02 : ~36 buffers GPU au lieu de 739)
  const sharedGeometries = {
    unitPlane: new THREE.PlaneGeometry(1, 1),
    unitBox: new THREE.BoxGeometry(1, 1, 1),
    benchSeat: new THREE.BoxGeometry(2.3, 0.09, 0.62),
    benchLeg: new THREE.BoxGeometry(0.08, 0.44, 0.54),
    planterPot: new THREE.CylinderGeometry(0.42, 0.34, 0.65, 24),
    planterSoil: new THREE.CylinderGeometry(0.38, 0.38, 0.04, 20),
    planterTrunk: new THREE.CylinderGeometry(0.045, 0.065, 1.15, 10),
    planterLeafUnit: new THREE.IcosahedronGeometry(1, 1),
    portalPadBase: new THREE.CylinderGeometry(1.05, 1.15, 0.06, 36),
    portalPadRing: new THREE.TorusGeometry(0.92, 0.035, 12, 48),
    portalInnerDisk: new THREE.CircleGeometry(0.84, 32),
    portalPillar: new THREE.BoxGeometry(0.18, 2.95, 0.22),
    portalTopBeam: new THREE.BoxGeometry(2.14, 0.18, 0.24),
    portalLightV: new THREE.BoxGeometry(0.04, 2.82, 0.06),
    portalLightH: new THREE.BoxGeometry(1.78, 0.04, 0.06),
    portalVeil: new THREE.PlaneGeometry(1.72, 2.8),
    portalSign: new THREE.PlaneGeometry(2.15, 0.8),
    portalHitbox: new THREE.BoxGeometry(2.2, 3.6, 1.3),
    frescoLampArm: new THREE.BoxGeometry(0.035, 0.035, 0.38),
    domainHeaderFrieze: new THREE.PlaneGeometry(14.8, 1.24),
    domainPastRail: new THREE.BoxGeometry(10.5, 0.065, 0.05),
    domainFutureRail: new THREE.BoxGeometry(10.5, 0.075, 0.06),
    domainArrowCone: new THREE.ConeGeometry(0.16, 0.42, 4),
    domainFloorStrip: new THREE.PlaneGeometry(20.8, 0.14),
    domainSidePlaque: new THREE.PlaneGeometry(3.4, 2.25),
    exhibitFrame: new THREE.BoxGeometry(2.46, 2.9, 0.11),
    exhibitTopTrim: new THREE.BoxGeometry(2.5, 0.045, 0.12),
    exhibitBeacon: new THREE.OctahedronGeometry(0.09, 0),
    exhibitCanvas: new THREE.PlaneGeometry(2.32, 2.76),
    exhibitLampBar: new THREE.BoxGeometry(1.1, 0.045, 0.06),
    exhibitLampArm: new THREE.BoxGeometry(0.04, 0.04, 0.42),
    exhibitRailNode: new THREE.SphereGeometry(0.11, 16, 16),
    exhibitYearPlaque: new THREE.PlaneGeometry(0.95, 0.475),
  };

  const rooms = new Map();
  const roomBuilders = new Map();
  const exhibitTextureControllers = new Map();
  const exhibitBeacons = new Map();
  const exhibitViewpoints = new Map();
  const frescoViewpoints = new Map();
  const animatedObjects = [];

  let atriumCelebrationRefs = null;
  let ephemeralWallCtrl = null;

  /** Crée un banc minimaliste de musée (géométries mutualisées) */
  function createBench(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const seat = new THREE.Mesh(sharedGeometries.benchSeat, materials.oak);
    seat.position.y = 0.46;
    g.add(seat);

    const legL = new THREE.Mesh(sharedGeometries.benchLeg, materials.frameWhite);
    legL.position.set(-0.9, 0.22, 0);
    const legR = new THREE.Mesh(sharedGeometries.benchLeg, materials.frameWhite);
    legR.position.set(0.9, 0.22, 0);
    g.add(legL, legR);

    return g;
  }

  /** Crée une jardinière architecturale épurée (géométries & matériaux mutualisés) */
  function createPlanter(x, z, scale = 1) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);

    const pot = new THREE.Mesh(sharedGeometries.planterPot, materials.ceramic);
    pot.position.y = 0.325;
    g.add(pot);

    const soil = new THREE.Mesh(sharedGeometries.planterSoil, materials.soil);
    soil.position.y = 0.64;
    g.add(soil);

    const trunk = new THREE.Mesh(sharedGeometries.planterTrunk, materials.trunk);
    trunk.position.y = 1.15;
    g.add(trunk);

    const leaves = [
      { p: [0, 1.85, 0], r: 0.42, mat: materials.foliage },
      { p: [0.26, 1.62, 0.14], r: 0.28, mat: materials.foliageLight },
      { p: [-0.24, 1.68, -0.15], r: 0.3, mat: materials.foliageLight },
      { p: [0.06, 2.15, -0.06], r: 0.26, mat: materials.foliage },
    ];
    for (const lf of leaves) {
      const mesh = new THREE.Mesh(sharedGeometries.planterLeafUnit, lf.mat);
      mesh.position.set(...lf.p);
      mesh.scale.setScalar(lf.r);
      g.add(mesh);
    }

    return g;
  }

  /** Crée la maquette 3D animée emblématique sur socle pour un domaine donné */
  function createDomainMaquette(domain) {
    const group = new THREE.Group();
    group.position.set(0, 0, 1.35);

    const accentColor = new THREE.Color(domain.accent);
    const accentMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.22,
      roughness: 0.25,
      metalness: 0.35,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.5 });

    // Socle cylindrique blanc épuré + liseré coloré
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.92, 32), materials.frameWhite);
    plinth.position.y = 0.46;
    group.add(plinth);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.02, 12, 48), accentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.92;
    group.add(collar);

    const pivot = new THREE.Group();
    pivot.position.y = 1.48;
    group.add(pivot);

    if (domain.id === 'informatique') {
      // Cristal Bio-Photonique : cube optique + anneaux lumineux
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), accentMat);
      const outerCube = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), materials.glassVitrine);
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.016, 12, 48), accentMat);
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.014, 12, 48), materials.metalBrushed);
      ringB.rotation.x = Math.PI / 2;
      pivot.add(core, outerCube, ringA, ringB);

      animatedObjects.push({
        roomId: domain.id,
        update: (t) => {
          core.rotation.y = t * 0.9;
          outerCube.rotation.y = -t * 0.35;
          outerCube.rotation.x = Math.sin(t * 0.6) * 0.25;
          ringA.rotation.x = t * 0.7;
          ringB.rotation.y = t * 0.55;
          pivot.position.y = 1.48 + Math.sin(t * 1.5) * 0.05;
        },
      });
    } else if (domain.id === 'energie') {
      // Mini Cité-Éponge + Soleil orbital
      const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 24), materials.frameWhite);
      basePlate.position.y = -0.32;
      const tower1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.22), materials.frameWhite);
      tower1.position.set(-0.14, -0.06, 0.05);
      const tower2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.66, 0.24), materials.frameWhite);
      tower2.position.set(0.12, 0.03, -0.06);
      const canopy1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), accentMat);
      canopy1.position.set(-0.14, 0.24, 0.05);
      const canopy2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.19, 1), materials.foliageLight);
      canopy2.position.set(0.12, 0.42, -0.06);

      const sunOrbit = new THREE.Group();
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.65 })
      );
      sun.position.set(0.46, 0.38, 0);
      sunOrbit.add(sun);

      pivot.add(basePlate, tower1, tower2, canopy1, canopy2, sunOrbit);

      animatedObjects.push({
        roomId: domain.id,
        update: (t) => {
          pivot.rotation.y = t * 0.28;
          sunOrbit.rotation.y = t * 0.9;
        },
      });
    } else if (domain.id === 'sante') {
      // Double Hélice ADN CRISPR en 3D (Anomalie #4 : un barreau détaché flotte légèrement hors de l'hélice)
      const helixGroup = new THREE.Group();
      const strandMatA = accentMat;
      const strandMatB = darkMat;
      const glitchMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.75,
        roughness: 0.2,
      });
      const sphereGeo = new THREE.SphereGeometry(0.055, 12, 12);
      const barGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8);
      let glitchRung = null;

      for (let i = 0; i < 10; i++) {
        const y = -0.45 + i * 0.1;
        const angle = i * 0.62;
        const rx = Math.cos(angle) * 0.21;
        const rz = Math.sin(angle) * 0.21;

        if (i === 6) {
          // Barreau anormal légèrement décroché
          glitchRung = new THREE.Group();
          const a = new THREE.Mesh(sphereGeo, glitchMat);
          a.position.set(rx, 0, rz);
          const b = new THREE.Mesh(sphereGeo, glitchMat);
          b.position.set(-rx, 0, -rz);
          const bar = new THREE.Mesh(barGeo, glitchMat);
          bar.rotation.z = Math.PI / 2;
          bar.rotation.y = -angle;
          glitchRung.position.set(0.14, y, 0.08);
          glitchRung.rotation.z = 0.22;
          glitchRung.add(a, b, bar);
          helixGroup.add(glitchRung);
        } else {
          const a = new THREE.Mesh(sphereGeo, strandMatA);
          a.position.set(rx, y, rz);
          const b = new THREE.Mesh(sphereGeo, strandMatB);
          b.position.set(-rx, y, -rz);

          const bar = new THREE.Mesh(barGeo, materials.metalBrushed);
          bar.position.set(0, y, 0);
          bar.rotation.z = Math.PI / 2;
          bar.rotation.y = -angle;

          helixGroup.add(a, b, bar);
        }
      }
      pivot.add(helixGroup);

      animatedObjects.push({
        roomId: domain.id,
        update: (t) => {
          helixGroup.rotation.y = t * 0.75;
          pivot.position.y = 1.48 + Math.sin(t * 1.4) * 0.04;
          if (glitchRung) {
            glitchRung.position.x = 0.14 + Math.sin(t * 2.6) * 0.025;
            glitchMat.emissiveIntensity = 0.55 + Math.sin(t * 3.2) * 0.35;
          }
        },
      });
    } else if (domain.id === 'mobilite') {
      // Planète bleue + Voilier Solaire Orbital + Anomalie #5 : DEUX lunes grises en orbite !
      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.35, metalness: 0.15 })
      );
      const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.012, 10, 48), accentMat);
      orbitRing.rotation.x = Math.PI / 2.4;

      const sailPivot = new THREE.Group();
      sailPivot.rotation.x = Math.PI / 2.4;
      const sail = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), materials.goldBrushed);
      sail.scale.set(1.2, 1.2, 0.12);
      sail.position.set(0.48, 0, 0);
      sailPivot.add(sail);

      // Deux lunes naturelles discrètes autour de la Terre
      const moonMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.85, metalness: 0.05 });
      const moon1Pivot = new THREE.Group();
      moon1Pivot.rotation.x = 0.32;
      const moon1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), moonMat);
      moon1.position.set(0.36, 0.06, 0);
      moon1Pivot.add(moon1);

      const moon2Pivot = new THREE.Group();
      moon2Pivot.rotation.x = -0.44;
      moon2Pivot.rotation.z = 0.28;
      const moon2 = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 16), moonMat);
      moon2.position.set(-0.39, -0.05, 0);
      moon2Pivot.add(moon2);

      pivot.add(planet, orbitRing, sailPivot, moon1Pivot, moon2Pivot);

      animatedObjects.push({
        roomId: domain.id,
        update: (t) => {
          planet.rotation.y = t * 0.35;
          sailPivot.rotation.z = t * 0.9;
          moon1Pivot.rotation.y = t * 0.65;
          moon2Pivot.rotation.y = -t * 0.52;
        },
      });
    } else {
      // Résonateur Thermo-Acoustique : anneaux harmoniques ambre & bleu glacier
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45 })
      );
      const rings = [0.26, 0.36, 0.46].map((r, idx) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.018, 12, 48),
          idx % 2 === 0 ? accentMat : materials.metalBrushed
        );
        ring.rotation.x = (idx + 1) * 0.55;
        pivot.add(ring);
        return ring;
      });
      pivot.add(core);

      animatedObjects.push({
        roomId: domain.id,
        update: (t) => {
          rings.forEach((ring, idx) => {
            ring.rotation.y = t * (0.55 + idx * 0.25) * (idx % 2 === 0 ? 1 : -1);
            ring.rotation.x = Math.sin(t * 0.8 + idx) * 0.65;
          });
          core.scale.setScalar(1 + Math.sin(t * 3.0) * 0.08);
        },
      });
    }

    return group;
  }

  /** Enveloppe architecturale lumineuse d'une salle (géométries mutualisées) */
  function buildArchitecturalShell(group, width, depth, height, wallHex, floorRepeatX, floorRepeatY) {
    const floorTex = createFloorTexture(floorRepeatX, floorRepeatY);
    const floor = new THREE.Mesh(
      sharedGeometries.unitPlane,
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.42, metalness: 0.04 })
    );
    floor.scale.set(width, depth, 1);
    floor.rotation.x = -Math.PI / 2;
    group.add(floor);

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
      const mesh = new THREE.Mesh(sharedGeometries.unitPlane, wallMat);
      mesh.scale.set(w.w, height, 1);
      mesh.position.set(...w.pos);
      mesh.rotation.y = w.rotY;
      group.add(mesh);

      const plinth = new THREE.Mesh(sharedGeometries.unitBox, materials.baseboard);
      plinth.scale.set(w.w, 0.14, 0.06);
      plinth.position.set(w.pos[0], 0.07, w.pos[2]);
      plinth.rotation.y = w.rotY;
      group.add(plinth);
    }

    const skyW = width - 3.2;
    const skyD = depth - 3.2;

    const ceiling = new THREE.Mesh(sharedGeometries.unitPlane, materials.ceilingWhite);
    ceiling.scale.set(width, depth, 1);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = height;
    group.add(ceiling);

    const skylightMesh = new THREE.Mesh(sharedGeometries.unitPlane, materials.skylight);
    skylightMesh.scale.set(skyW, skyD, 1);
    skylightMesh.rotation.x = Math.PI / 2;
    skylightMesh.position.y = height - 0.02;
    group.add(skylightMesh);

    const slatCount = Math.max(5, Math.floor(skyW / 2.2));
    for (let i = 0; i <= slatCount; i++) {
      const sx = -skyW / 2 + (skyW / slatCount) * i;
      const slat = new THREE.Mesh(sharedGeometries.unitBox, materials.oak);
      slat.scale.set(0.11, 0.22, skyD);
      slat.position.set(sx, height - 0.11, 0);
      group.add(slat);
    }
  }

  /** Portail de téléportation 3D interactif (géométries mutualisées) */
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

    const padBase = new THREE.Mesh(sharedGeometries.portalPadBase, materials.frameWhite);
    padBase.position.set(0, 0.03, 0.35);
    portalGroup.add(padBase);

    const padRing = new THREE.Mesh(sharedGeometries.portalPadRing, glowMat);
    padRing.rotation.x = Math.PI / 2;
    padRing.position.set(0, 0.075, 0.35);
    portalGroup.add(padRing);

    const innerDisk = new THREE.Mesh(
      sharedGeometries.portalInnerDisk,
      new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.16 })
    );
    innerDisk.rotation.x = -Math.PI / 2;
    innerDisk.position.set(0, 0.068, 0.35);
    portalGroup.add(innerDisk);

    const leftPillar = new THREE.Mesh(sharedGeometries.portalPillar, materials.frameWhite);
    leftPillar.position.set(-0.98, 1.475, 0);
    const rightPillar = new THREE.Mesh(sharedGeometries.portalPillar, materials.frameWhite);
    rightPillar.position.set(0.98, 1.475, 0);
    const topBeam = new THREE.Mesh(sharedGeometries.portalTopBeam, materials.frameWhite);
    topBeam.position.set(0, 2.96, 0);
    portalGroup.add(leftPillar, rightPillar, topBeam);

    const lightL = new THREE.Mesh(sharedGeometries.portalLightV, glowMat);
    lightL.position.set(-0.87, 1.45, 0.05);
    const lightR = new THREE.Mesh(sharedGeometries.portalLightV, glowMat);
    lightR.position.set(0.87, 1.45, 0.05);
    const lightTop = new THREE.Mesh(sharedGeometries.portalLightH, glowMat);
    lightTop.position.set(0, 2.85, 0.05);
    portalGroup.add(lightL, lightR, lightTop);

    const veilMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
    });
    const veil = new THREE.Mesh(sharedGeometries.portalVeil, veilMat);
    veil.position.set(0, 1.44, 0);
    portalGroup.add(veil);

    const signTex = createPortalSignTexture({ badge, title, subtitle, accent });
    const sign = new THREE.Mesh(
      sharedGeometries.portalSign,
      new THREE.MeshBasicMaterial({ map: signTex, transparent: true })
    );
    sign.position.set(0, 3.5, 0.08);
    portalGroup.add(sign);

    const hitbox = new THREE.Mesh(sharedGeometries.portalHitbox, materials.hitboxInvisible);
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

    const padOffset = new THREE.Vector3(0, 0, 0.35).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    padList.push({
      x: x + padOffset.x,
      z: z + padOffset.z,
      radius: 1.15,
      userData: hitbox.userData,
    });

    animatedObjects.push({
      roomId,
      update: (t) => {
        veilMat.opacity = 0.09 + Math.sin(t * 2.4 + x) * 0.045;
        padRing.scale.setScalar(1 + Math.sin(t * 2.2 + z) * 0.025);
      },
    });

    return portalGroup;
  }

  /** Fresque murale illustrée encadrée, cliquable en 3D pour inspection HD (géométries mutualisées) */
  function createWallFresco({ frescoId, x, y, z, rotY = 0, width, height, interactiveList, roomId }) {
    const asset = getFrescoAssets(frescoId);
    if (!asset) return new THREE.Group();

    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const frame = new THREE.Mesh(sharedGeometries.unitBox, materials.frameWhite);
    frame.scale.set(width + 0.18, height + 0.18, 0.1);
    g.add(frame);

    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(asset.def.accent),
      roughness: 0.35,
    });
    const topTrim = new THREE.Mesh(sharedGeometries.unitBox, accentMat);
    topTrim.scale.set(width + 0.2, 0.045, 0.11);
    topTrim.position.y = height / 2 + 0.1;
    g.add(topTrim);

    const artPlane = new THREE.Mesh(
      sharedGeometries.unitPlane,
      new THREE.MeshBasicMaterial({ map: asset.texture })
    );
    artPlane.scale.set(width, height, 1);
    artPlane.position.z = 0.056;
    artPlane.userData = {
      type: 'fresco',
      frescoId,
      label: asset.def.title,
      accent: asset.def.accent,
    };
    g.add(artPlane);
    interactiveList.push(artPlane);

    // Applique de galerie au-dessus de la fresque
    const lampBar = new THREE.Mesh(sharedGeometries.unitBox, materials.metalBrushed);
    lampBar.scale.set(width * 0.45, 0.04, 0.055);
    lampBar.position.set(0, height / 2 + 0.24, 0.38);
    const lampArmL = new THREE.Mesh(sharedGeometries.frescoLampArm, materials.metalBrushed);
    lampArmL.position.set(-width * 0.15, height / 2 + 0.24, 0.19);
    const lampArmR = new THREE.Mesh(sharedGeometries.frescoLampArm, materials.metalBrushed);
    lampArmR.position.set(width * 0.15, height / 2 + 0.24, 0.19);
    g.add(lampBar, lampArmL, lampArmR);

    // Point de vue pour la téléportation directe face à la fresque
    const normal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    frescoViewpoints.set(frescoId, {
      roomId,
      pos: [x + normal.x * 3.1, 1.7, z + normal.z * 3.1],
      lookAt: [x, y, z],
    });

    return g;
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

    const atriumFrieze = new THREE.Mesh(
      new THREE.PlaneGeometry(11.6, 1.74),
      new THREE.MeshBasicMaterial({
        map: createWallFriezeTexture({
          eyebrow: 'La Nuit de l’Info 2026 — 20ᵉ édition',
          title: 'Musée des Réussites de l’Humanité',
          subtitle: 'Choisissez un portail lumineux pour explorer chaque domaine du passé vers 2046',
          accent: '#0f172a',
          rightPill: '5 DOMAINES • 25 INNOVATIONS',
        }),
      })
    );
    atriumFrieze.position.set(0, 4.25, -D / 2 + 0.06);
    atriumGroup.add(atriumFrieze);

    // Sculpture centrale : "Le Prisme des Mémoires 2006–2046" (évolue à 25/25)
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

    // Anneau bonus révélé uniquement quand les 25/25 mémoires sont préservées
    const celebrationHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.028, 16, 64),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.9,
        roughness: 0.18,
        metalness: 0.85,
      })
    );
    celebrationHalo.visible = discoveredSet.size >= 25;

    const corePrismMat = new THREE.MeshPhysicalMaterial({
      color: discoveredSet.size >= 25 ? 0xfbbf24 : 0x3b82f6,
      emissive: discoveredSet.size >= 25 ? 0xd97706 : 0x1d4ed8,
      emissiveIntensity: discoveredSet.size >= 25 ? 0.55 : 0.25,
      roughness: 0.1,
      metalness: 0.25,
      clearcoat: 1,
    });
    const corePrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), corePrismMat);

    sculpturePivot.add(ringOuter, ringInner, celebrationHalo, corePrism);
    atriumGroup.add(sculpturePivot);

    atriumCelebrationRefs = { corePrismMat, celebrationHalo };

    animatedObjects.push({
      roomId: 'atrium',
      update: (t) => {
        ringOuter.rotation.y = t * 0.42;
        ringOuter.rotation.x = Math.sin(t * 0.5) * 0.35;
        ringInner.rotation.z = -t * 0.65;
        ringInner.rotation.y = t * 0.3;
        celebrationHalo.rotation.y = -t * 0.5;
        celebrationHalo.rotation.z = Math.cos(t * 0.7) * 0.45;
        corePrism.rotation.y = -t * 0.8;
        sculpturePivot.position.y = 1.85 + Math.sin(t * 1.4) * 0.08;
      },
    });

    // 5 Portails de téléportation 3D en arc
    const portalLayouts = [
      { x: -6.4, z: -3.2, rotY: 0.52 },
      { x: -3.4, z: -5.3, rotY: 0.24 },
      { x: 0.0, z: -6.0, rotY: 0 },
      { x: 3.4, z: -5.3, rotY: -0.24 },
      { x: 6.4, z: -3.2, rotY: -0.52 },
    ];

    DOMAINS.forEach((domain, idx) => {
      const pos = portalLayouts[idx];
      atriumGroup.add(
        createTeleporterPortal({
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
        })
      );
    });

    // Mur Ouest : Mission & Souvenirs qui s'effacent
    const leftInfo = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.9),
      new THREE.MeshBasicMaterial({
        map: createInfoPanelTexture({
          eyebrow: 'Votre mission',
          title: 'Révéler les mémoires de 2046',
          body: 'Les souvenirs du futur apparaissent voilés dans les salles. Inspectez chaque innovation pour lui rendre ses couleurs, écoutez l’audio-guide et complétez les 25 mémoires.',
          accent: '#2563eb',
          accentLight: '#eff6ff',
          footer: 'Astuce : [H] Aide • [T] Téléporteur • [M] Catalogue',
        }),
      })
    );
    leftInfo.position.set(-W / 2 + 0.06, 2.35, 2.2);
    leftInfo.rotation.y = Math.PI / 2;
    atriumGroup.add(leftInfo);

    // Mur Est : Exposition Éphémère Participative interactive (mise à jour en direct !)
    ephemeralWallCtrl = createEphemeralWallTexture(ephemeralEntries);
    const ephemeralFrame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.48, 0.1), materials.frameWhite);
    ephemeralFrame.position.set(W / 2 - 0.08, 2.35, 2.0);
    ephemeralFrame.rotation.y = -Math.PI / 2;
    atriumGroup.add(ephemeralFrame);

    const ephemeralBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(5.0, 3.32),
      new THREE.MeshBasicMaterial({ map: ephemeralWallCtrl.texture })
    );
    ephemeralBoard.position.set(W / 2 - 0.14, 2.35, 2.0);
    ephemeralBoard.rotation.y = -Math.PI / 2;
    ephemeralBoard.userData = {
      type: 'ephemeral',
      label: 'Exposition Éphémère : Vos Innovations de 2046',
      accent: '#7c3aed',
    };
    atriumGroup.add(ephemeralBoard);
    interactiveMeshes.push(ephemeralBoard);

    // Mur Sud : Borne d'aide cliquable
    const helpBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.8),
      new THREE.MeshBasicMaterial({
        map: createInfoPanelTexture({
          eyebrow: 'Guide de visite',
          title: 'Comment fonctionne le musée ?',
          body: 'Téléportation instantanée, audio-guide vocal, visite guidée, contrôles clavier ou tactiles : ouvrez la fiche d’aide complète à tout moment.',
          accent: '#059669',
          accentLight: '#ecfdf5',
          footer: 'Clic ou [E] ici (ou touche [H]) pour ouvrir l’aide',
        }),
      })
    );
    helpBoard.position.set(0, 2.35, D / 2 - 0.08);
    helpBoard.rotation.y = Math.PI;
    helpBoard.userData = {
      type: 'help',
      label: 'Fiche d’aide & Guide de visite',
      accent: '#059669',
    };
    atriumGroup.add(helpBoard);
    interactiveMeshes.push(helpBoard);

    // Mur Sud (flancs Ouest & Est) : 2 nouvelles grandes fresques architecturales & d'archives
    atriumGroup.add(
      createWallFresco({
        frescoId: 'atrium-plan',
        x: -4.85,
        y: 2.35,
        z: D / 2 - 0.08,
        rotY: Math.PI,
        width: 3.85,
        height: 2.1,
        interactiveList: interactiveMeshes,
        roomId: 'atrium',
      })
    );
    atriumGroup.add(
      createWallFresco({
        frescoId: 'atrium-archive',
        x: 4.85,
        y: 2.35,
        z: D / 2 - 0.08,
        rotY: Math.PI,
        width: 3.85,
        height: 2.1,
        interactiveList: interactiveMeshes,
        roomId: 'atrium',
      })
    );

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
  // SALLES 1 à 5 : CONSTRUCTION PARESSEUSE (LAZY GS-3D-03) + GÉOMÉTRIES PARTAGÉES
  // =========================================================================
  const DOMAIN_W = 24.4;
  const DOMAIN_D = 10.8;
  const DOMAIN_H = 5.4;
  const EXHIBIT_X_POSITIONS = [-8.6, -4.3, 0.0, 4.3, 8.6];

  function buildDomainRoom(domain, domainIdx) {
    const roomGroup = new THREE.Group();
    roomGroup.visible = false;

    const interactiveMeshes = [];
    const teleporterPads = [];

    const W = DOMAIN_W;
    const D = DOMAIN_D;
    const H = DOMAIN_H;

    buildArchitecturalShell(roomGroup, W, D, H, domain.wallTint, 12, 6);

    const accentColor = new THREE.Color(domain.accent);
    const futureGlowColor = new THREE.Color(domain.accentGlow || domain.accent);

    // 1. Grande frise murale
    const headerFrieze = new THREE.Mesh(
      sharedGeometries.domainHeaderFrieze,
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

    // 2. Rail horizontal de timeline (Gauche = Passé → Droite = Futur)
    const railY = 0.86;
    const railZ = -D / 2 + 0.08;

    const pastRail = new THREE.Mesh(
      sharedGeometries.domainPastRail,
      new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.35 })
    );
    pastRail.position.set(-5.25, railY, railZ);
    roomGroup.add(pastRail);

    const futureRail = new THREE.Mesh(
      sharedGeometries.domainFutureRail,
      new THREE.MeshStandardMaterial({
        color: futureGlowColor,
        emissive: accentColor,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      })
    );
    futureRail.position.set(5.25, railY, railZ);
    roomGroup.add(futureRail);

    const arrowCone = new THREE.Mesh(
      sharedGeometries.domainArrowCone,
      new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.5 })
    );
    arrowCone.rotation.z = -Math.PI / 2;
    arrowCone.position.set(10.65, railY, railZ);
    roomGroup.add(arrowCone);

    const floorStrip = new THREE.Mesh(
      sharedGeometries.domainFloorStrip,
      new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.28 })
    );
    floorStrip.rotation.x = -Math.PI / 2;
    floorStrip.position.set(0, 0.015, -3.25);
    roomGroup.add(floorStrip);

    // Matériaux partagés pour les nœuds de rail passé/futur de cette salle
    const nodeMatPast = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.25,
    });
    const nodeMatFuture = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.75,
    });

    // 3. Les 5 œuvres de gauche à droite + balises de progression
    domain.exhibits.forEach((exhibit, stepIdx) => {
      const exX = EXHIBIT_X_POSITIONS[stepIdx];
      const isFuture = exhibit.era === 'future';
      const alreadyFound = discoveredSet.has(exhibit.id);

      const exhibitGroup = new THREE.Group();
      exhibitGroup.position.set(exX, 2.48, -D / 2 + 0.09);

      const frameH = 2.9;
      const frame = new THREE.Mesh(sharedGeometries.exhibitFrame, materials.frameWhite);
      exhibitGroup.add(frame);

      const trimMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: isFuture ? 0.6 : 0.18,
        roughness: 0.3,
      });
      const topTrim = new THREE.Mesh(sharedGeometries.exhibitTopTrim, trimMat);
      topTrim.position.y = frameH / 2 + 0.015;
      exhibitGroup.add(topTrim);

      // Balise lumineuse de progression au-dessus des tableaux non encore visités
      const beaconMat = new THREE.MeshStandardMaterial({
        color: alreadyFound ? 0x10b981 : 0xf59e0b,
        emissive: alreadyFound ? 0x059669 : 0xf59e0b,
        emissiveIntensity: alreadyFound ? 0.25 : 0.85,
        roughness: 0.2,
      });
      const beacon = new THREE.Mesh(sharedGeometries.exhibitBeacon, beaconMat);
      beacon.position.set(0, frameH / 2 + 0.36, 0.22);
      if (alreadyFound) beacon.scale.setScalar(0.55);
      exhibitGroup.add(beacon);

      exhibitBeacons.set(exhibit.id, { beacon, beaconMat, discovered: alreadyFound });

      animatedObjects.push({
        roomId: domain.id,
        update: (t) => {
          const st = exhibitBeacons.get(exhibit.id);
          if (st && !st.discovered) {
            beacon.rotation.y = t * 1.8 + stepIdx;
            beacon.position.y = frameH / 2 + 0.36 + Math.sin(t * 2.8 + stepIdx) * 0.045;
          }
          if (isFuture) {
            trimMat.emissiveIntensity = 0.4 + Math.sin(t * 2.3 + stepIdx) * 0.28;
          }
        },
      });

      const fullExhibit = {
        ...exhibit,
        stepIndex: stepIdx,
        domainName: domain.name,
        domainShortName: domain.shortName,
        accent: domain.accent,
        accentLight: domain.accentLight,
      };
      const texCtrl = createExhibitCardTexture(fullExhibit, alreadyFound);
      exhibitTextureControllers.set(exhibit.id, texCtrl);

      const canvasMesh = new THREE.Mesh(
        sharedGeometries.exhibitCanvas,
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

      // Applique lumineuse (géométries mutualisées)
      const lampBar = new THREE.Mesh(sharedGeometries.exhibitLampBar, materials.metalBrushed);
      lampBar.position.set(0, frameH / 2 + 0.22, 0.42);
      exhibitGroup.add(lampBar);

      const lampArm = new THREE.Mesh(sharedGeometries.exhibitLampArm, materials.metalBrushed);
      lampArm.position.set(0, frameH / 2 + 0.22, 0.21);
      exhibitGroup.add(lampArm);

      // Nœud sur le rail
      const nodeMesh = new THREE.Mesh(sharedGeometries.exhibitRailNode, isFuture ? nodeMatFuture : nodeMatPast);
      nodeMesh.position.set(exX, railY, railZ + 0.03);
      roomGroup.add(nodeMesh);

      // Pastille d'année sur le sol
      const yearPlaque = new THREE.Mesh(
        sharedGeometries.exhibitYearPlaque,
        new THREE.MeshBasicMaterial({
          map: createYearNodeTexture(exhibit.year, domain.accent, isFuture),
          transparent: true,
        })
      );
      yearPlaque.rotation.x = -Math.PI / 2;
      yearPlaque.position.set(exX, 0.022, -3.25);
      roomGroup.add(yearPlaque);

      roomGroup.add(exhibitGroup);
    });

    // 4. Maquette 3D animée emblématique du domaine au centre de la salle
    roomGroup.add(createDomainMaquette(domain));

    // 5. Mur Ouest (Passé + Portail précédent)
    const prevDomain = DOMAINS[(domainIdx - 1 + DOMAINS.length) % DOMAINS.length];
    const pastPlaque = new THREE.Mesh(
      sharedGeometries.domainSidePlaque,
      new THREE.MeshBasicMaterial({
        map: createInfoPanelTexture({
          eyebrow: '◀ Origine de la timeline',
          title: `Passé (${domain.exhibits[0].year})`,
          body: domain.description,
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

    // 6. Mur Est (Futur 2046 + Portail suivant)
    const nextDomain = DOMAINS[(domainIdx + 1) % DOMAINS.length];
    const futurePlaque = new THREE.Mesh(
      sharedGeometries.domainSidePlaque,
      new THREE.MeshBasicMaterial({
        map: createInfoPanelTexture({
          eyebrow: 'Horizon imaginé ▶',
          title: `Futur (${domain.exhibits[domain.exhibits.length - 1].year})`,
          body: 'Les œuvres voilées représentent vos souvenirs qui s’effacent : inspectez-les pour les ancrer en couleurs pour les générations futures.',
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

    // 7. Mur Sud (Portail Atrium + Portail Console Téléporteur)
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

    // 7b. Mur Sud (flancs Ouest & Est) : 2 grandes fresques murales illustrées propres à ce domaine
    const roomFrescoes = getFrescoesByRoom(domain.id);
    if (roomFrescoes[0]) {
      roomGroup.add(
        createWallFresco({
          frescoId: roomFrescoes[0].id,
          x: -7.25,
          y: 2.48,
          z: D / 2 - 0.08,
          rotY: Math.PI,
          width: 4.65,
          height: 2.48,
          interactiveList: interactiveMeshes,
          roomId: domain.id,
        })
      );
    }
    if (roomFrescoes[1]) {
      roomGroup.add(
        createWallFresco({
          frescoId: roomFrescoes[1].id,
          x: 7.25,
          y: 2.48,
          z: D / 2 - 0.08,
          rotY: Math.PI,
          width: 4.65,
          height: 2.48,
          interactiveList: interactiveMeshes,
          roomId: domain.id,
        })
      );
    }

    // 8. Mobilier (bancs encadrant la maquette centrale + plantes)
    roomGroup.add(createBench(-4.3, 1.35, 0));
    roomGroup.add(createBench(4.3, 1.35, 0));
    roomGroup.add(createPlanter(-W / 2 + 1.1, -D / 2 + 1.1, 0.95));
    roomGroup.add(createPlanter(W / 2 - 1.1, -D / 2 + 1.1, 0.95));
    roomGroup.add(createPlanter(-W / 2 + 1.3, D / 2 - 1.0, 0.9));
    roomGroup.add(createPlanter(W / 2 - 1.3, D / 2 - 1.0, 0.9));

    scene.add(roomGroup);
    const roomObj = {
      id: domain.id,
      domain,
      group: roomGroup,
      interactiveMeshes,
      teleporterPads,
      bounds: { minX: -W / 2 + 0.95, maxX: W / 2 - 0.95, minZ: -D / 2 + 1.15, maxZ: D / 2 - 0.95 },
      obstacles: [{ x: 0, z: 1.35, r: 0.95 }],
      spawn: { pos: [0, 1.7, 3.05], lookAt: [0, 2.25, -5.0] },
    };
    rooms.set(domain.id, roomObj);
    return roomObj;
  }

  // Pré-enregistre les points de vue légers (0 octet VRAM) et diffère la construction 3D à la première visite
  DOMAINS.forEach((domain, domainIdx) => {
    domain.exhibits.forEach((exhibit, stepIdx) => {
      const exX = EXHIBIT_X_POSITIONS[stepIdx];
      exhibitViewpoints.set(exhibit.id, {
        roomId: domain.id,
        pos: [exX, 1.7, -1.65],
        lookAt: [exX, 2.38, -DOMAIN_D / 2 + 0.1],
      });
    });

    const roomFrescoes = getFrescoesByRoom(domain.id);
    if (roomFrescoes[0]) {
      frescoViewpoints.set(roomFrescoes[0].id, {
        roomId: domain.id,
        pos: [-7.25, 1.7, DOMAIN_D / 2 - 3.18],
        lookAt: [-7.25, 2.48, DOMAIN_D / 2 - 0.08],
      });
    }
    if (roomFrescoes[1]) {
      frescoViewpoints.set(roomFrescoes[1].id, {
        roomId: domain.id,
        pos: [7.25, 1.7, DOMAIN_D / 2 - 3.18],
        lookAt: [7.25, 2.48, DOMAIN_D / 2 - 0.08],
      });
    }

    roomBuilders.set(domain.id, () => buildDomainRoom(domain, domainIdx));
  });

  function ensureRoomBuilt(roomId) {
    if (rooms.has(roomId)) return rooms.get(roomId);
    const builder = roomBuilders.get(roomId);
    if (!builder) return null;
    roomBuilders.delete(roomId);
    return builder();
  }

  let activeRoomId = 'atrium';

  function setActiveRoom(roomId) {
    const target = ensureRoomBuilt(roomId);
    if (!target) return null;
    for (const [id, room] of rooms.entries()) {
      room.group.visible = id === roomId;
    }
    activeRoomId = roomId;
    return target;
  }

  function updateAnimations(elapsedTime, reducedMotion = false) {
    if (reducedMotion) return;
    for (const item of animatedObjects) {
      if (item.roomId === activeRoomId) {
        item.update(elapsedTime);
      }
    }
  }

  function markExhibitDiscovered(exhibitId) {
    discoveredSet.add(exhibitId);
    const ctrl = exhibitTextureControllers.get(exhibitId);
    if (ctrl) ctrl.setDiscovered(true);

    const b = exhibitBeacons.get(exhibitId);
    if (b && !b.discovered) {
      b.discovered = true;
      b.beaconMat.color.setHex(0x10b981);
      b.beaconMat.emissive.setHex(0x059669);
      b.beaconMat.emissiveIntensity = 0.25;
      b.beacon.scale.setScalar(0.55);
    }
  }

  function setAllDiscovered(isComplete) {
    if (!atriumCelebrationRefs) return;
    atriumCelebrationRefs.celebrationHalo.visible = isComplete;
    atriumCelebrationRefs.corePrismMat.color.setHex(isComplete ? 0xfbbf24 : 0x3b82f6);
    atriumCelebrationRefs.corePrismMat.emissive.setHex(isComplete ? 0xd97706 : 0x1d4ed8);
    atriumCelebrationRefs.corePrismMat.emissiveIntensity = isComplete ? 0.55 : 0.25;
  }

  function updateEphemeralWall(entries) {
    if (ephemeralWallCtrl) {
      ephemeralWallCtrl.update(entries);
    }
  }

  return {
    rooms,
    ensureRoomBuilt,
    getActiveRoom: () => rooms.get(activeRoomId),
    getActiveRoomId: () => activeRoomId,
    setActiveRoom,
    exhibitViewpoints,
    frescoViewpoints,
    updateAnimations,
    markExhibitDiscovered,
    setAllDiscovered,
    updateEphemeralWall,
  };
}
