import * as THREE from 'three';
import { getExhibitArtworkUrl } from '../art/illustrations.js';

/**
 * Utilitaire de retour à la ligne propre sur canvas HTML5.
 */
function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && line !== '') {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(line.trim().replace(/[.,;:!?]?$/, '') + '…', x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line.trim(), x, currentY);
      line = words[i] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currentY);
  }
  return currentY + lineHeight;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Texture de sol en pierre claire / terrazzo minimaliste lumineux.
 */
export function createFloorTexture(repeatX = 12, repeatY = 8) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base travertin / terrazzo clair chaleureux
  ctx.fillStyle = '#f3f1ec';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle terrazzo speckles
  const speckColors = ['#e6e2da', '#dcd7cd', '#ffffff', '#ebe7df', '#d4d0c8'];
  for (let i = 0; i < 420; i++) {
    const x = (Math.sin(i * 127.1) * 0.5 + 0.5) * 512;
    const y = (Math.cos(i * 311.7) * 0.5 + 0.5) * 512;
    const r = 1 + (i % 4) * 0.7;
    ctx.fillStyle = speckColors[i % speckColors.length];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Joints fins de dalles architecturales (2x2 dalles par tuile)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeRect(257, 1, 254, 254);
  ctx.strokeRect(1, 257, 254, 254);
  ctx.strokeRect(257, 257, 254, 254);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Texture chêne clair scandinave pour les bancs et lames de plafond.
 */
export function createOakTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#dfd0bc';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    const shade = 205 + Math.sin(y * 0.14) * 10 + Math.cos(y * 0.05) * 6;
    ctx.fillStyle = `rgba(${Math.round(shade)}, ${Math.round(shade - 18)}, ${Math.round(shade - 40)}, 0.35)`;
    ctx.fillRect(0, y, 256, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Crée un tableau de galerie haute définition (image + date + titre + innovation ajoutée)
 * et retourne { texture, redraw(discovered) } afin de pouvoir mettre à jour le badge en direct.
 */
export function createExhibitCardTexture(exhibit, discovered = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 860;
  canvas.height = 1020;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  let loadedImg = null;
  let isDiscovered = discovered;

  function render() {
    // Fond galerie blanc pur
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 860, 1020);

    // Filet de bordure minimaliste
    ctx.strokeStyle = isDiscovered ? exhibit.accent : '#e2e8f0';
    ctx.lineWidth = isDiscovered ? 8 : 4;
    ctx.strokeRect(18, 18, 824, 984);

    // Bandeau supérieur d'accent
    ctx.fillStyle = exhibit.accent;
    ctx.fillRect(18, 18, 824, 10);

    // Zone illustration (passe-partout)
    const imgX = 48;
    const imgY = 56;
    const imgW = 764;
    const imgH = 490;

    drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 16);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = exhibit.accentLight || '#f1f5f9';
    ctx.fillRect(imgX, imgY, imgW, imgH);
    if (loadedImg) {
      ctx.drawImage(loadedImg, imgX, imgY, imgW, imgH);
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 16);
    ctx.stroke();

    // Pastille année (en haut à gauche de l'image)
    drawRoundedRect(ctx, imgX + 20, imgY + 20, 146, 54, 27);
    ctx.fillStyle = exhibit.accent;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(exhibit.year), imgX + 93, imgY + 57);

    // Badge Ère (en haut à droite de l'image)
    const eraText =
      exhibit.era === 'future'
        ? '✦ FUTUR IMAGINÉ'
        : exhibit.era === 'present'
          ? '● PRÉSENT 2026'
          : '● HISTOIRE';
    ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    const eraW = ctx.measureText(eraText).width + 36;
    drawRoundedRect(ctx, imgX + imgW - eraW - 20, imgY + 22, eraW, 44, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fill();
    ctx.strokeStyle = exhibit.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = exhibit.era === 'future' ? exhibit.accent : '#334155';
    ctx.fillText(eraText, imgX + imgW - eraW / 2 - 20, imgY + 50);

    // Alignement à gauche pour le cartel
    ctx.textAlign = 'left';

    // Origine + Date de sortie
    ctx.fillStyle = exhibit.accent;
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${exhibit.origin.toUpperCase()}  •  ${exhibit.releaseDate}`, 52, 594);

    // Titre de l'œuvre
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 36px "Plus Jakarta Sans", system-ui, sans-serif';
    const afterTitleY = wrapText(ctx, exhibit.title, 52, 646, 756, 44, 2);

    // Bloc "Innovation ajoutée"
    const boxY = Math.max(afterTitleY + 14, 738);
    drawRoundedRect(ctx, 50, boxY, 760, 152, 14);
    ctx.fillStyle = exhibit.accentLight || '#f8fafc';
    ctx.fill();

    // Barre latérale colorée
    drawRoundedRect(ctx, 50, boxY, 8, 152, 4);
    ctx.fillStyle = exhibit.accent;
    ctx.fill();

    ctx.fillStyle = exhibit.accent;
    ctx.font = '800 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('INNOVATION AJOUTÉE', 76, boxY + 34);

    ctx.fillStyle = '#1e293b';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    wrapText(ctx, exhibit.innovationAdded, 76, boxY + 68, 712, 30, 3);

    // Pied de cartel
    ctx.fillStyle = isDiscovered ? '#059669' : '#64748b';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    const footerLabel = isDiscovered
      ? '✓ Souvenir préservé — Clic ou [E] pour rouvrir la fiche'
      : 'Clic ou [E] pour inspecter et préserver ce souvenir';
    ctx.fillText(footerLabel, 52, 968);

    texture.needsUpdate = true;
  }

  // Rendu immédiat (avant chargement SVG)
  render();

  // Chargement de l'illustration vectorielle sur-mesure
  const img = new Image();
  img.onload = () => {
    loadedImg = img;
    render();
  };
  img.src = getExhibitArtworkUrl(exhibit);

  return {
    texture,
    setDiscovered(val) {
      if (isDiscovered !== val) {
        isDiscovered = val;
        render();
      }
    },
  };
}

/**
 * Frise architecturale murale haute (titre de domaine + frise 2006 -> 2046).
 */
export function createWallFriezeTexture({ eyebrow, title, subtitle, accent, rightPill = '2006 ────▶ 2046' }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1600, 240);

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 1592, 232);

  // Barre d'accent gauche
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 18, 240);

  // Eyebrow
  ctx.fillStyle = accent;
  ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(eyebrow.toUpperCase(), 64, 66);

  // Titre
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 56px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(title, 64, 138);

  // Sous-titre
  ctx.fillStyle = '#475569';
  ctx.font = '500 27px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subtitle, 64, 194);

  // Pilule chronologique à droite
  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  const pillW = ctx.measureText(rightPill).width + 64;
  drawRoundedRect(ctx, 1540 - pillW, 82, pillW, 76, 38);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(rightPill, 1540 - pillW / 2, 130);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Panneau signalétique de portail de téléportation (au-dessus de chaque arche).
 */
export function createPortalSignTexture({ badge, title, subtitle, accent }) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');

  drawRoundedRect(ctx, 8, 8, 624, 224, 28);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.stroke();

  // Badge centré
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(badge.toUpperCase(), 320, 62);

  // Titre
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 40px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(title, 320, 128);

  // Sous-titre
  ctx.fillStyle = '#475569';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subtitle, 320, 184);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Plaque murale informative ou repère temporel (PASSÉ / FUTUR / Manifeste).
 */
export function createInfoPanelTexture({ eyebrow, title, body, accent, accentLight = '#f1f5f9' }) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 768, 512);

  ctx.fillStyle = accentLight;
  ctx.fillRect(0, 0, 768, 120);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 768, 12);

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 764, 508);

  ctx.fillStyle = accent;
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(eyebrow.toUpperCase(), 48, 76);

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 42px "Plus Jakarta Sans", system-ui, sans-serif';
  const yAfterTitle = wrapText(ctx, title, 48, 190, 672, 52, 2);

  ctx.fillStyle = '#334155';
  ctx.font = '500 27px "Plus Jakarta Sans", system-ui, sans-serif';
  wrapText(ctx, body, 48, yAfterTitle + 18, 672, 38, 5);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Pastille d'année sur le sol / mur le long de la timeline.
 */
export function createYearNodeTexture(year, accent, isFuture) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  drawRoundedRect(ctx, 8, 14, 240, 100, 50);
  ctx.fillStyle = isFuture ? accent : '#ffffff';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = isFuture ? '#ffffff' : '#0f172a';
  ctx.font = '800 48px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(year), 128, 82);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
