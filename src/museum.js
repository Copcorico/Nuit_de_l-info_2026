import * as THREE from 'three';

export const ROOM_HALF_SIZE = 9.2;

/**
 * Génère une texture de tableau haute lisibilité sur un canvas HTML5
 * pour afficher directement chaque œuvre sans dépendre d'images externes.
 */
function createExhibitTexture(exhibit) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Fond dégradé sombre
  const grad = ctx.createLinearGradient(0, 0, 768, 512);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 512);

  // Bordure colorée
  ctx.strokeStyle = exhibit.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 728, 472);

  // Badge année
  ctx.fillStyle = exhibit.accent;
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillText(exhibit.year, 54, 105);

  // Catégorie
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText(exhibit.category.toUpperCase(), 54, 150);

  // Titre (retour à la ligne automatique)
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 40px system-ui, sans-serif';
  wrapText(ctx, exhibit.title, 54, 230, 660, 50);

  // Ligne de séparation + invite
  ctx.fillStyle = exhibit.accent;
  ctx.fillRect(54, 390, 120, 4);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Cliquer ou appuyer sur [E] pour lire l’histoire', 54, 445);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (const word of words) {
    const testLine = line + word + ' ';
    if (ctx.measureText(testLine).width > maxWidth && line !== '') {
      ctx.fillText(line.trim(), x, currentY);
      line = word + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currentY);
}

/**
 * Construit la salle du musée, les lumières, le socle central et toutes les œuvres.
 * Retourne les meshes interactifs ainsi que la sculpture centrale à animer.
 */
export function buildMuseum(scene, exhibits) {
  scene.background = new THREE.Color(0x090f1f);
  scene.fog = new THREE.Fog(0x090f1f, 12, 32);

  // Éclairage général doux
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.55));
  const hemi = new THREE.HemisphereLight(0xfef3c7, 0x1e293b, 0.45);
  scene.add(hemi);

  // Sol avec grille discrète
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0x131c31, roughness: 0.4, metalness: 0.15 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const grid = new THREE.GridHelper(20, 20, 0x334155, 0x1e293b);
  grid.position.y = 0.01;
  scene.add(grid);

  // Plafond
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0x0b1224, roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 5;
  scene.add(ceiling);

  // 4 murs de la galerie (20m x 5m)
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1a2540, roughness: 0.85 });
  const wallDefs = [
    { pos: [0, 2.5, -10], rotY: 0 },
    { pos: [0, 2.5, 10], rotY: Math.PI },
    { pos: [-10, 2.5, 0], rotY: Math.PI / 2 },
    { pos: [10, 2.5, 0], rotY: -Math.PI / 2 },
  ];

  for (const w of wallDefs) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(20, 5), wallMat);
    wall.position.set(...w.pos);
    wall.rotation.y = w.rotY;
    scene.add(wall);
  }

  // Socle central + sculpture temporelle 2006–2046
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 1.05, 1.1, 32),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.4 })
  );
  pedestal.position.set(0, 0.55, 0);
  scene.add(pedestal);

  const centerpiece = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({
      color: 0xf5c84b,
      emissive: 0x78350f,
      roughness: 0.2,
      metalness: 0.8,
      wireframe: false,
    })
  );
  centerpiece.position.set(0, 1.85, 0);
  scene.add(centerpiece);

  const centerLight = new THREE.PointLight(0xf5c84b, 2.5, 8);
  centerLight.position.set(0, 2.6, 0);
  scene.add(centerLight);

  // Création des tableaux interactifs
  const interactiveMeshes = [];

  for (const exhibit of exhibits) {
    const group = new THREE.Group();
    group.position.set(...exhibit.position);
    group.rotation.y = exhibit.rotationY;

    // Cadre
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 2.15, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.5 })
    );
    group.add(frame);

    // Toile interactive
    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 1.98),
      new THREE.MeshStandardMaterial({
        map: createExhibitTexture(exhibit),
        roughness: 0.4,
      })
    );
    canvasMesh.position.z = 0.05;
    canvasMesh.userData = { exhibit };
    group.add(canvasMesh);

    // Spot dédié au-dessus du tableau
    const spot = new THREE.SpotLight(0xffffff, 4, 8, Math.PI / 4, 0.5);
    spot.position.set(0, 2.1, 1.8);
    spot.target = canvasMesh;
    group.add(spot);

    scene.add(group);
    interactiveMeshes.push(canvasMesh);
  }

  return { interactiveMeshes, centerpiece };
}
