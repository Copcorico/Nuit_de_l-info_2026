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

let BASE_FLOOR_CANVAS = null;

function getSharedFloorCanvas() {
  if (BASE_FLOOR_CANVAS) return BASE_FLOOR_CANVAS;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f3f1ec';
  ctx.fillRect(0, 0, 512, 512);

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

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeRect(257, 1, 254, 254);
  ctx.strokeRect(1, 257, 254, 254);
  ctx.strokeRect(257, 257, 254, 254);

  BASE_FLOOR_CANVAS = canvas;
  return canvas;
}

/**
 * Texture de sol en pierre claire / terrazzo minimaliste lumineux.
 * Réutilise un canvas source unique (BASE_FLOOR_CANVAS) pour éviter les recalculs CPU répétés.
 */
export function createFloorTexture(repeatX = 12, repeatY = 8) {
  const texture = new THREE.CanvasTexture(getSharedFloorCanvas());
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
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
 * Crée un tableau de galerie haute définition (image + date + titre + innovation ajoutée).
 * Les œuvres du futur non encore inspectées apparaissent délicatement voilées / désaturées
 * ("souvenirs en effacement") et se révèlent en couleurs vives dès qu'elles sont ancrées.
 */
export function createExhibitCardTexture(exhibit, discovered = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 860;
  canvas.height = 1020;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;

  let loadedImg = null;
  let isDiscovered = discovered;

  function render() {
    const isFadingFuture = exhibit.era === 'future' && !isDiscovered;

    // Fond galerie
    ctx.fillStyle = isFadingFuture ? '#f8fafc' : '#ffffff';
    ctx.fillRect(0, 0, 860, 1020);

    // Filet de bordure
    ctx.strokeStyle = isDiscovered ? exhibit.accent : isFadingFuture ? '#cbd5e1' : '#e2e8f0';
    ctx.lineWidth = isDiscovered ? 8 : 4;
    ctx.strokeRect(18, 18, 824, 984);

    // Bandeau supérieur d'accent
    ctx.fillStyle = isFadingFuture ? '#94a3b8' : exhibit.accent;
    ctx.fillRect(18, 18, 824, 10);

    // Zone illustration (passe-partout)
    const imgX = 48;
    const imgY = 56;
    const imgW = 764;
    const imgH = 490;

    drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 16);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = isFadingFuture ? '#f1f5f9' : exhibit.accentLight || '#f1f5f9';
    ctx.fillRect(imgX, imgY, imgW, imgH);

    if (loadedImg) {
      if (isFadingFuture) {
        // Effet "souvenir du futur qui s'efface" : désaturé + voile brumeux
        ctx.filter = 'saturate(0.22) contrast(0.86) brightness(1.07)';
      } else {
        ctx.filter = 'none';
      }
      ctx.drawImage(loadedImg, imgX, imgY, imgW, imgH);
      ctx.filter = 'none';
    }

    if (isFadingFuture) {
      const mist = ctx.createLinearGradient(imgX, imgY, imgX + imgW, imgY + imgH);
      mist.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
      mist.addColorStop(0.5, 'rgba(241, 245, 249, 0.28)');
      mist.addColorStop(1, 'rgba(255, 255, 255, 0.56)');
      ctx.fillStyle = mist;
      ctx.fillRect(imgX, imgY, imgW, imgH);

      // Ruban translucide discret indiquant le souvenir à révéler
      drawRoundedRect(ctx, imgX + 162, imgY + 216, 440, 62, 31);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fill();
      ctx.strokeStyle = exhibit.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('◌ Souvenir flou — Inspectez pour révéler', imgX + imgW / 2, imgY + 255);
    }
    ctx.restore();

    ctx.strokeStyle = isFadingFuture ? 'rgba(148, 163, 184, 0.3)' : 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 16);
    ctx.stroke();

    // Pastille année
    drawRoundedRect(ctx, imgX + 20, imgY + 20, 146, 54, 27);
    ctx.fillStyle = isFadingFuture ? '#64748b' : exhibit.accent;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(exhibit.year), imgX + 93, imgY + 57);

    // Badge Ère
    const eraText =
      exhibit.era === 'future'
        ? isDiscovered
          ? '✦ FUTUR PRÉSERVÉ'
          : '◌ EN EFFACEMENT'
        : exhibit.era === 'present'
          ? '● PRÉSENT 2026'
          : '● HISTOIRE';
    ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    const eraW = ctx.measureText(eraText).width + 36;
    drawRoundedRect(ctx, imgX + imgW - eraW - 20, imgY + 22, eraW, 44, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.fill();
    ctx.strokeStyle = isFadingFuture ? '#94a3b8' : exhibit.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = isFadingFuture ? '#475569' : exhibit.era === 'future' ? exhibit.accent : '#334155';
    ctx.fillText(eraText, imgX + imgW - eraW / 2 - 20, imgY + 50);

    // Alignement à gauche pour le cartel
    ctx.textAlign = 'left';

    // Origine + Date de sortie
    ctx.fillStyle = isFadingFuture ? '#64748b' : exhibit.accent;
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${exhibit.origin.toUpperCase()}  •  ${exhibit.releaseDate}`, 52, 594);

    // Titre de l'œuvre
    ctx.fillStyle = isFadingFuture ? '#334155' : '#0f172a';
    ctx.font = '800 36px "Plus Jakarta Sans", system-ui, sans-serif';
    const afterTitleY = wrapText(ctx, exhibit.title, 52, 646, 756, 44, 2);

    // Bloc "Innovation ajoutée"
    const boxY = Math.max(afterTitleY + 14, 738);
    drawRoundedRect(ctx, 50, boxY, 760, 152, 14);
    ctx.fillStyle = isFadingFuture ? '#f1f5f9' : exhibit.accentLight || '#f8fafc';
    ctx.fill();

    drawRoundedRect(ctx, 50, boxY, 8, 152, 4);
    ctx.fillStyle = isFadingFuture ? '#94a3b8' : exhibit.accent;
    ctx.fill();

    ctx.fillStyle = isFadingFuture ? '#64748b' : exhibit.accent;
    ctx.font = '800 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('INNOVATION AJOUTÉE', 76, boxY + 34);

    ctx.fillStyle = isFadingFuture ? '#475569' : '#1e293b';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    wrapText(ctx, exhibit.innovationAdded, 76, boxY + 68, 712, 30, 3);

    // Pied de cartel
    ctx.fillStyle = isDiscovered ? '#059669' : isFadingFuture ? exhibit.accent : '#64748b';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    const footerLabel = isDiscovered
      ? '✓ Souvenir préservé — Clic ou [E] pour rouvrir la fiche'
      : isFadingFuture
        ? '✦ Clic ou [E] pour révéler et ancrer ce souvenir du futur'
        : 'Clic ou [E] pour inspecter et préserver ce souvenir';
    ctx.fillText(footerLabel, 52, 968);

    texture.needsUpdate = true;
  }

  render();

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
 * Texture dynamique du mur participatif "Exposition Éphémère des Visiteurs" dans l'Atrium.
 */
export function createEphemeralWallTexture(initialEntries = []) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;

  function render(entries) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 960, 640);

    // En-tête lumineux
    const grad = ctx.createLinearGradient(0, 0, 960, 0);
    grad.addColorStop(0, '#eff6ff');
    grad.addColorStop(0.5, '#f5f3ff');
    grad.addColorStop(1, '#ecfdf5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 148);

    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(0, 0, 960, 10);

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 956, 636);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#7c3aed';
    ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`EXPOSITION ÉPHÉMÈRE PARTICIPATIVE  •  ${entries.length} IDÉE(S) EXPOSÉE(S)`, 44, 58);

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 40px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Vos Innovations pour 2046', 44, 114);

    // Afficher jusqu'à 3 dernières contributions
    const visible = entries.slice(0, 3);
    const cardW = 280;
    const cardH = 355;
    const startX = 42;
    const gap = 18;
    const cardY = 176;

    visible.forEach((item, idx) => {
      const cx = startX + idx * (cardW + gap);
      drawRoundedRect(ctx, cx, cardY, cardW, cardH, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.09)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pastille année + domaine
      drawRoundedRect(ctx, cx + 16, cardY + 18, 86, 36, 18);
      ctx.fillStyle = item.accent || '#7c3aed';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(item.year), cx + 59, cardY + 43);

      ctx.textAlign = 'left';
      ctx.fillStyle = item.accent || '#7c3aed';
      ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText((item.domainShort || 'Futur').slice(0, 18), cx + 112, cardY + 42);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 23px "Plus Jakarta Sans", system-ui, sans-serif';
      const afterT = wrapText(ctx, item.title, cx + 18, cardY + 92, cardW - 36, 30, 3);

      ctx.fillStyle = '#475569';
      ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
      wrapText(ctx, item.innovation, cx + 18, Math.max(afterT + 10, cardY + 188), cardW - 36, 25, 4);

      ctx.fillStyle = '#64748b';
      ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`Par ${item.author}`, cx + 18, cardY + cardH - 22);
    });

    // Pied CTA
    drawRoundedRect(ctx, 42, 558, 876, 54, 27);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ Clic ou [E] pour parcourir le mur et exposer votre propre invention de 2046', 480, 593);

    texture.needsUpdate = true;
  }

  render(initialEntries);

  return {
    texture,
    update(entries) {
      render(entries);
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

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 18, 240);

  ctx.fillStyle = accent;
  ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(eyebrow.toUpperCase(), 64, 66);

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 56px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(title, 64, 138);

  ctx.fillStyle = '#475569';
  ctx.font = '500 27px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subtitle, 64, 194);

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
  texture.anisotropy = 2;
  return texture;
}

/**
 * Panneau signalétique de portail de téléportation.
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

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(badge.toUpperCase(), 320, 62);

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 40px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(title, 320, 128);

  ctx.fillStyle = '#475569';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subtitle, 320, 184);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

/**
 * Plaque murale informative ou repère temporel.
 */
export function createInfoPanelTexture({ eyebrow, title, body, accent, accentLight = '#f1f5f9', footer = '' }) {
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
  ctx.font = '800 40px "Plus Jakarta Sans", system-ui, sans-serif';
  const yAfterTitle = wrapText(ctx, title, 48, 186, 672, 50, 2);

  ctx.fillStyle = '#334155';
  ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
  wrapText(ctx, body, 48, yAfterTitle + 16, 672, 36, 5);

  if (footer) {
    ctx.fillStyle = accent;
    ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(footer, 48, 468);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

/**
 * Pastille d'année sur le sol le long de la timeline.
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
