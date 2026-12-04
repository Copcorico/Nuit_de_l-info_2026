import * as THREE from 'three';

/**
 * Générateur de 12 grandes fresques murales illustrées (2 dans l'Atrium + 2 par bloc thématique).
 * Chaque fresque produit une texture CanvasTexture haute définition pour le mur 3D
 * ET une data URL PNG pour l'inspection en haute résolution dans la Visionneuse de Fresques
 * et dans le Catalogue accessible.
 *
 * Certaines fresques sont purement documentaires/artistiques ; d'autres dissimulent
 * des indices visuels, techniques, astronomiques ou chronologiques pour l'enquête critique.
 */

function roundedRect(ctx, x, y, w, h, r) {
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

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + ' ';
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      count++;
      if (count >= maxLines) {
        ctx.fillText(line.trim() + '…', x, cy);
        return cy + lineHeight;
      }
      ctx.fillText(line.trim(), x, cy);
      line = words[i] + ' ';
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), x, cy);
  return cy + lineHeight;
}

function drawShell(ctx, w, h, accent, bgTint, eyebrow, title, footer) {
  ctx.fillStyle = bgTint;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.04)';
  ctx.lineWidth = 1;
  for (let gx = 40; gx < w; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 40; gy < h; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Border & top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, w, 12);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.1)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  // Header
  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(eyebrow.toUpperCase(), 44, 58);

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(title, 44, 102);

  // Thin divider
  ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.fillRect(44, 122, w - 88, 2);

  // Footer
  ctx.fillStyle = '#64748b';
  ctx.font = '600 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(footer, 44, h - 26);

  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Clic ou [E] pour examiner en grand', w - 44, h - 26);
  ctx.textAlign = 'left';
}

export const FRESCO_DEFINITIONS = [
  // =========================================================================
  // ATRIUM CENTRAL (2 fresques murales Sud)
  // =========================================================================
  {
    id: 'atrium-plan',
    roomId: 'atrium',
    roomLabel: 'Atrium Central',
    eyebrow: 'Fresque Architecturale • Plan des Pavillons',
    title: 'Plan Général du Musée — Édition 2046',
    subtitle: 'Vue en plan des pavillons reliés à l’Atrium Central des Téléporteurs.',
    accent: '#0f172a',
    bgTint: '#f8fafc',
    footer: 'Plan directeur v2.0 • Conservation architecturale • Total : 26 mémoires archivées',
    drawContent(ctx, w, h) {
      const cx = w * 0.45;
      const cy = h * 0.59;

      // Subtle blueprint circles
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.14)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      [105, 175, 228].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // 6 radial wings! 5 official colored wings + 1 discreetly faded "06 — [EXPURGÉ]" wing!
      const wings = [
        { angle: -Math.PI * 0.84, label: '01', name: 'Informatique & IA', color: '#2563eb', active: true },
        { angle: -Math.PI * 0.55, label: '02', name: 'Énergie & Climat', color: '#059669', active: true },
        { angle: -Math.PI * 0.25, label: '03', name: 'Santé & Vivant', color: '#e11d48', active: true },
        { angle: 0.08, label: '04', name: 'Mobilité & Espace', color: '#7c3aed', active: true },
        { angle: 0.42, label: '05', name: 'Quotidien & Insolite', color: '#d97706', active: true },
        // ANOMALIE #1 : 6e pavillon effacé / grisé en bas à gauche
        { angle: Math.PI * 0.78, label: '06', name: '[EXPURGÉ]', color: '#94a3b8', active: false },
      ];

      wings.forEach((wing) => {
        const x1 = cx + Math.cos(wing.angle) * 70;
        const y1 = cy + Math.sin(wing.angle) * 70;
        const x2 = cx + Math.cos(wing.angle) * 165;
        const y2 = cy + Math.sin(wing.angle) * 150;

        ctx.save();
        ctx.strokeStyle = wing.color;
        ctx.lineWidth = wing.active ? 5 : 3;
        if (!wing.active) ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();

        // Pavilion box
        const bx = cx + Math.cos(wing.angle) * 208;
        const by = cy + Math.sin(wing.angle) * 168;
        const boxW = 196;
        const boxH = 56;
        roundedRect(ctx, bx - boxW / 2, by - boxH / 2, boxW, boxH, 12);
        ctx.fillStyle = wing.active ? '#ffffff' : 'rgba(226, 232, 240, 0.72)';
        ctx.fill();
        ctx.save();
        ctx.strokeStyle = wing.color;
        ctx.lineWidth = wing.active ? 3 : 2;
        if (!wing.active) ctx.setLineDash([6, 5]);
        ctx.stroke();
        ctx.restore();

        // Badge number
        roundedRect(ctx, bx - boxW / 2 + 10, by - 16, 36, 32, 8);
        ctx.fillStyle = wing.color;
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 16px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(wing.label, bx - boxW / 2 + 28, by + 6);

        ctx.textAlign = 'left';
        ctx.fillStyle = wing.active ? '#0f172a' : '#64748b';
        ctx.font = wing.active ? '700 15px "Plus Jakarta Sans", system-ui, sans-serif' : '700 14px monospace';
        ctx.fillText(wing.name, bx - boxW / 2 + 54, by + 5);
      });

      // Central Atrium hub
      ctx.beginPath();
      ctx.arc(cx, cy, 74, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#cbd5e1';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('ATRIUM', cx, cy - 4);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('PRISME CENTRAL', cx, cy + 18);

      // Legend panel on far right
      const lx = w - 256;
      const ly = 152;
      roundedRect(ctx, lx, ly, 214, 152, 14);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.1)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('LÉGENDE DU PLAN', lx + 16, ly + 30);

      ctx.fillStyle = '#475569';
      ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('● Accès par téléporteur', lx + 16, ly + 60);
      ctx.fillText('● Frise : 2006 ──▶ 2046', lx + 16, ly + 86);
      ctx.fillText('● 5 œuvres par aile', lx + 16, ly + 112);
      ctx.fillStyle = '#64748b';
      ctx.font = '600 12px monospace';
      ctx.fillText('REF_AILES: 01..06 [Δ1]', lx + 16, ly + 138);
    },
  },
  {
    id: 'atrium-archive',
    roomId: 'atrium',
    roomLabel: 'Atrium Central',
    eyebrow: 'Conservation & Veille Critique • Note MNÉMOS-46',
    title: 'Registre de Reconstitution des Mémoires',
    subtitle: 'Protocole de sauvegarde des souvenirs ramenés du voyage de 2046.',
    accent: '#1d4ed8',
    bgTint: '#f8fbff',
    footer: 'Archivé le 04/12/2046 à 08h01 • Session PROMPT_ID #2026-NI20',
    drawContent(ctx, w, h) {
      // Main archival statement card
      roundedRect(ctx, 48, 150, w - 96, 185, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.16)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#1e293b';
      ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
      wrapText(
        ctx,
        'Ce musée a été reconstitué d’urgence à l’aide de l’IA archivistique MNÉMOS-46 avant que vos souvenirs de 2046 ne s’effacent. Toutefois, toute reconstitution automatique comporte un risque de dérive mnésique.',
        78,
        196,
        w - 156,
        34,
        4
      );

      // 3 protocol steps
      const boxes = [
        {
          k: '01 · OBSERVER',
          t: 'Comparez fresques, illustrations, maquettes 3D et textes.',
          c: '#2563eb',
        },
        {
          k: '02 · VÉRIFIER',
          t: 'Repérez dates impossibles, paradoxes et détails insolites.',
          c: '#059669',
        },
        {
          k: '03 · CONSIGNER',
          t: 'Ouvrez le Carnet d’Enquête [N] pour documenter les 7 failles.',
          c: '#7c3aed',
        },
      ];

      const bw = (w - 96 - 32) / 3;
      boxes.forEach((b, idx) => {
        const bx = 48 + idx * (bw + 16);
        const by = 362;
        roundedRect(ctx, bx, by, bw, 166, 14);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = b.c;
        ctx.fillRect(bx, by, bw, 6);
        ctx.font = '800 17px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(b.k, bx + 20, by + 42);

        ctx.fillStyle = '#334155';
        ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
        wrapText(ctx, b.t, bx + 20, by + 76, bw - 40, 27, 3);
      });

      // Official archival stamp (ANOMALIE #7: dated 04/12/2046 instead of 2026!)
      ctx.save();
      ctx.translate(w - 190, 272);
      ctx.rotate(-0.14);
      roundedRect(ctx, -120, -38, 240, 76, 10);
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.65)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = 'rgba(225, 29, 72, 0.06)';
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(190, 18, 60, 0.85)';
      ctx.font = '800 15px monospace';
      ctx.fillText('CERTIFIÉ MNÉMOS-46', 0, -8);
      ctx.font = '700 14px monospace';
      ctx.fillText('04 / 12 / 2046 • 08:01', 0, 18);
      ctx.restore();
    },
  },

  // =========================================================================
  // BLOC 01 : INFORMATIQUE, IA & COMMUNS
  // =========================================================================
  {
    id: 'fresco-info-left',
    roomId: 'informatique',
    roomLabel: 'Bloc 01 — Informatique & IA',
    eyebrow: 'Fresque Historique • 2006–2026',
    title: 'Généalogie du Code Ouvert & des Nuits Blanches',
    subtitle: 'Du premier commit partagé aux modèles communautaires exécutés localement.',
    accent: '#2563eb',
    bgTint: '#f4f7fc',
    footer: 'Collection permanente • Informatique & Communs Numériques',
    drawContent(ctx, w, h) {
      // Git branch graph across the fresco
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(80, 340);
      ctx.lineTo(w - 80, 340);
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(220, 340);
      ctx.bezierCurveTo(280, 220, 420, 220, 520, 220);
      ctx.lineTo(780, 220);
      ctx.bezierCurveTo(860, 220, 890, 340, 940, 340);
      ctx.stroke();

      ctx.strokeStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(420, 340);
      ctx.bezierCurveTo(470, 455, 620, 455, 760, 455);
      ctx.lineTo(960, 455);
      ctx.stroke();

      const milestones = [
        { x: 130, y: 340, year: '2006', label: 'Nuit de l’Info\n& Git distribué', c: '#2563eb' },
        { x: 380, y: 220, year: '2012', label: 'Réseaux profonds\nsur GPU', c: '#0284c7' },
        { x: 640, y: 340, year: '2020', label: 'Science ouverte\n& Forges libres', c: '#2563eb' },
        { x: 820, y: 455, year: '2024', label: 'IA locale\nopen-weight', c: '#059669' },
        { x: 1020, y: 340, year: '2026', label: '20ᵉ édition\nCommuns vivants', c: '#1d4ed8' },
      ];

      milestones.forEach((m) => {
        ctx.beginPath();
        ctx.arc(m.x, m.y, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = m.c;
        ctx.stroke();

        ctx.fillStyle = m.c;
        ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(m.year, m.x, m.y - 32);

        ctx.fillStyle = '#1e293b';
        ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
        m.label.split('\n').forEach((ln, i) => {
          ctx.fillText(ln, m.x, m.y + 42 + i * 21);
        });
      });
    },
  },
  {
    id: 'fresco-info-right',
    roomId: 'informatique',
    roomLabel: 'Bloc 01 — Informatique & IA',
    eyebrow: 'Fresque Technique • Dossier d’Ingénierie 2034–2046',
    title: 'Coupe Thermique : Photons & Architecture OS-Terre',
    subtitle: 'Schéma d’implantation des centres bio-photoniques et spécifications matérielles.',
    accent: '#2563eb',
    bgTint: '#f4f7fc',
    // ANOMALIE #2 : expiration matérielle 24 mois contredisant "zéro obsolescence" d'OS-Terre 2046 !
    footer: 'Spec. OS-Terre v4.6 • Licence matérielle à expiration obligatoire : 24 mois',
    drawContent(ctx, w, h) {
      // Left: Bio-photonic chip + HIDDEN WATER COOLING TOWER (ANOMALIE #2!)
      roundedRect(ctx, 48, 152, 620, 370, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.18)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#2563eb';
      ctx.font = '800 17px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('SCHÉMA A — MODULE BIO-PHOTONIQUE (2034)', 72, 186);

      // Photonic chip box
      roundedRect(ctx, 90, 268, 150, 150, 18);
      ctx.fillStyle = '#eff6ff';
      ctx.fill();
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Glowing hot orange core inside the "cold light" chip
      const heatGrad = ctx.createRadialGradient(165, 343, 8, 165, 343, 62);
      heatGrad.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
      heatGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.45)');
      heatGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = heatGrad;
      ctx.beginPath();
      ctx.arc(165, 343, 62, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CŒUR OPTIQUE', 165, 340);
      ctx.fillStyle = '#b91c1c';
      ctx.fillText('118 °C', 165, 364);

      // Water cooling pipes to tower
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(240, 315);
      ctx.lineTo(390, 315);
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(240, 375);
      ctx.lineTo(390, 375);
      ctx.stroke();

      ctx.fillStyle = '#0369a1';
      ctx.font = '700 13px monospace';
      ctx.fillText('EAU FROIDE →', 315, 302);
      ctx.fillStyle = '#b91c1c';
      ctx.fillText('← REJET CHAUD', 315, 400);

      // Hyperbolic cooling tower + steam clouds
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(410, 445);
      ctx.quadraticCurveTo(435, 355, 425, 275);
      ctx.lineTo(525, 275);
      ctx.quadraticCurveTo(515, 355, 540, 445);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Steam puffs
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      [
        [455, 245, 24],
        [485, 232, 28],
        [515, 215, 22],
        [545, 200, 18],
      ].forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = '#334155';
      ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Tour de refroidissement', 475, 472);
      ctx.fillStyle = '#0369a1';
      ctx.font = '700 14px monospace';
      ctx.fillText('Débit : 4 200 L/h', 475, 496);

      // Right: OS-Terre modular spec card with hidden planned obsolescence clause
      roundedRect(ctx, 692, 152, w - 740, 370, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.1)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#2563eb';
      ctx.font = '800 17px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('FICHE B — STANDARD OS-TERRE', 716, 186);

      const specs = [
        ['Architecture', 'Modulaire 6 blocs'],
        ['Traduction', '140 langues + LSF'],
        ['Clé matérielle', 'Vérification DRM-46'],
        ['Durée de validité', '24 mois (verrouillage)'],
        ['Remplacement', 'Module scellé usine'],
      ];
      specs.forEach(([k, v], i) => {
        const sy = 238 + i * 54;
        ctx.fillStyle = '#64748b';
        ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(k, 716, sy);
        ctx.fillStyle = i >= 3 ? '#b91c1c' : '#0f172a';
        ctx.font = '800 17px monospace';
        ctx.fillText(v, 716, sy + 22);
      });
    },
  },

  // =========================================================================
  // BLOC 02 : ÉNERGIE, CLIMAT & VILLES VIVANTES
  // =========================================================================
  {
    id: 'fresco-energie-left',
    roomId: 'energie',
    roomLabel: 'Bloc 02 — Énergie & Climat',
    eyebrow: 'Fresque d’Archives • Concours Lépine 2029',
    title: 'Diplôme & Carnet d’Atelier du Dessalinisateur',
    subtitle: 'Pièce d’archive accompagnant le prototype de distillation solaire passive.',
    accent: '#059669',
    bgTint: '#f3faf7',
    footer: 'Fonds Concours Lépine • Pièce n°2029-41B',
    drawContent(ctx, w, h) {
      // Left: Official Diploma with IMPOSSIBLE DATE "31 AVRIL 2029" (ANOMALIE #3)
      roundedRect(ctx, 52, 152, 540, 368, 12);
      ctx.fillStyle = '#fffdf7';
      ctx.fill();
      ctx.strokeStyle = '#d4a346';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(212, 163, 70, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(68, 168, 508, 336);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#b45309';
      ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('MÉDAILLE D’OR • CONCOURS LÉPINE INTERNATIONAL', 322, 212);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 30px Georgia, serif';
      ctx.fillText('Diplôme d’Invention', 322, 260);

      ctx.fillStyle = '#334155';
      ctx.font = '500 19px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Décerné pour le module autonome :', 322, 304);
      ctx.fillStyle = '#059669';
      ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('« Dessalinisateur Solaire de Poche »', 322, 338);

      // Seal
      ctx.beginPath();
      ctx.arc(138, 435, 38, 0, Math.PI * 2);
      ctx.fillStyle = '#fef3c7';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#d97706';
      ctx.stroke();
      ctx.fillStyle = '#b45309';
      ctx.font = '800 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('OR', 138, 432);
      ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('2029', 138, 450);

      // Date line: "Fait à Paris, le 31 avril 2029"
      ctx.textAlign = 'right';
      ctx.fillStyle = '#1e293b';
      ctx.font = '700 19px Georgia, serif';
      ctx.fillText('Fait à Paris, le 31 avril 2029', 554, 428);
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 16px Georgia, serif';
      ctx.fillText('Le Jury de la Conservation', 554, 458);

      // Right: Workshop notebook excerpt referencing 2037 bio-concrete!
      roundedRect(ctx, 622, 152, w - 670, 368, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(5, 150, 105, 0.2)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#059669';
      ctx.font = '800 17px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('NOTE D’ATELIER — CÉRAMIQUE POREUSE', 650, 192);

      // Notebook lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.5;
      for (let ly = 228; ly < 495; ly += 34) {
        ctx.beginPath();
        ctx.moveTo(648, ly);
        ctx.lineTo(w - 72, ly);
        ctx.stroke();
      }

      ctx.fillStyle = '#1e293b';
      ctx.font = '500 20px Georgia, serif';
      wrapText(
        ctx,
        '« Pour éviter l’encrassement par le sel marin sans membrane coûteuse, j’ai repris la porosité minérale du bio-béton cicatrisant découvert par hasard en octobre 2037. »',
        652,
        256,
        w - 730,
        34,
        5
      );

      ctx.fillStyle = '#059669';
      ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Rendement mesuré : 15 L / jour • 0 W', 652, 466);
      ctx.fillStyle = '#64748b';
      ctx.font = '600 15px monospace';
      ctx.fillText('Carnet de l’inventrice — Printemps 2029', 652, 496);
    },
  },
  {
    id: 'fresco-energie-right',
    roomId: 'energie',
    roomLabel: 'Bloc 02 — Énergie & Climat',
    eyebrow: 'Fresque Urbaine • Horizon 2045',
    title: 'Coupe d’une Cité-Éponge Symbiotique',
    subtitle: 'Gestion circulaire des eaux pluviales, fraîcheur passive et corridors vivants.',
    accent: '#059669',
    bgTint: '#f3faf7',
    footer: 'Étude architecturale • Énergie, Climat & Villes Vivantes',
    drawContent(ctx, w, h) {
      // Sky
      const sky = ctx.createLinearGradient(0, 145, 0, 410);
      sky.addColorStop(0, '#e0f2fe');
      sky.addColorStop(1, '#f0fdf4');
      roundedRect(ctx, 48, 148, w - 96, 374, 16);
      ctx.fillStyle = sky;
      ctx.fill();

      // Underground water reservoir
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(48, 435, w - 96, 87);
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(48, 435);
      ctx.lineTo(w - 48, 435);
      ctx.stroke();

      // Buildings with green rooftops
      const bldgs = [
        { x: 155, y: 265, bw: 150, bh: 170 },
        { x: 355, y: 215, bw: 185, bh: 220 },
        { x: 590, y: 250, bw: 165, bh: 185 },
        { x: 805, y: 230, bw: 190, bh: 205 },
      ];
      bldgs.forEach((b) => {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.fillRect(b.x, b.y, b.bw, b.bh);
        ctx.strokeRect(b.x, b.y, b.bw, b.bh);

        // Rooftop trees
        ctx.fillStyle = '#10b981';
        for (let tx = b.x + 28; tx < b.x + b.bw - 15; tx += 36) {
          ctx.beginPath();
          ctx.arc(tx, b.y - 12, 22, 0, Math.PI * 2);
          ctx.fill();
        }
        // Windows
        ctx.fillStyle = '#dbeafe';
        for (let wy = b.y + 22; wy < b.y + b.bh - 28; wy += 34) {
          for (let wx = b.x + 18; wx < b.x + b.bw - 24; wx += 36) {
            ctx.fillRect(wx, wy, 20, 18);
          }
        }
      });

      // Rain drops & labels
      ctx.fillStyle = '#0369a1';
      ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BASSIN PERMÉABLE DE RÉTENTION • −6 °C EN ÉTÉ • +340 % DE BIODIVERSITÉ URBAINE', w / 2, 486);
    },
  },

  // =========================================================================
  // BLOC 03 : SANTÉ, MÉDECINE & VIVANT
  // =========================================================================
  {
    id: 'fresco-sante-left',
    roomId: 'sante',
    roomLabel: 'Bloc 03 — Santé & Vivant',
    eyebrow: 'Fresque Scientifique • 2012–2035',
    title: 'Du Code Génétique à la Régénération Douce',
    subtitle: 'Trois décennies de percées biologiques au service du soin universel.',
    accent: '#e11d48',
    bgTint: '#fdf5f7',
    footer: 'Collection permanente • Santé, Médecine & Vivant',
    drawContent(ctx, w, h) {
      // Smooth DNA wave
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#e11d48';
      ctx.beginPath();
      for (let x = 70; x <= w - 70; x += 6) {
        const y = 310 + Math.sin((x - 70) * 0.015) * 78;
        if (x === 70) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = '#0f172a';
      ctx.beginPath();
      for (let x = 70; x <= w - 70; x += 6) {
        const y = 310 - Math.sin((x - 70) * 0.015) * 78;
        if (x === 70) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Base pairs
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
      ctx.lineWidth = 3;
      for (let x = 95; x <= w - 95; x += 42) {
        const y1 = 310 + Math.sin((x - 70) * 0.015) * 78;
        const y2 = 310 - Math.sin((x - 70) * 0.015) * 78;
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();
      }

      const cards = [
        { x: 110, y: 430, t: '2012 · CRISPR-Cas9', s: 'Réparation ciblée de l’ADN' },
        { x: 420, y: 430, t: '2020 · ARN Messager', s: 'Immunothérapie rapide' },
        { x: 730, y: 430, t: '2035 · Bio-Impression', s: 'Tissus sans rejet immunitaire' },
      ];
      cards.forEach((c) => {
        roundedRect(ctx, c.x, c.y, 280, 82, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = 'rgba(225, 29, 72, 0.2)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.font = '800 17px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(c.t, c.x + 18, c.y + 32);
        ctx.fillStyle = '#475569';
        ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(c.s, c.x + 18, c.y + 58);
      });
    },
  },
  {
    id: 'fresco-sante-right',
    roomId: 'sante',
    roomLabel: 'Bloc 03 — Santé & Vivant',
    eyebrow: 'Fresque Clinique • Télémétrie du Patch 2044',
    title: 'Relevé Préventif — Constantes du Vivant (2044)',
    subtitle: 'Exemple anonymisé de suivi bio-capteur compostable à chiffrement local.',
    accent: '#e11d48',
    bgTint: '#fdf5f7',
    // ANOMALIE #4 : patient né en 2051 âgé de 22 ans lors d'un examen en 2044 !
    footer: 'Relevé clinique 2044 • Dossier #44-B • Sujet né en 2051 (22 ans) • Chiffrement local',
    drawContent(ctx, w, h) {
      // Dark clean medical monitor display
      roundedRect(ctx, 48, 152, w - 96, 366, 18);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Grid inside monitor
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
      ctx.lineWidth = 1;
      for (let gx = 80; gx < w - 60; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 170);
        ctx.lineTo(gx, 460);
        ctx.stroke();
      }
      for (let gy = 180; gy < 460; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(64, gy);
        ctx.lineTo(w - 64, gy);
        ctx.stroke();
      }

      // Vital boxes on right
      const vitals = [
        { label: 'RYTHME', val: '68 bpm', color: '#fb7185' },
        { label: 'TEMPÉRATURE', val: '36,8 °C', color: '#34d399' },
        { label: 'SpO₂', val: '99 %', color: '#38bdf8' },
      ];
      vitals.forEach((v, i) => {
        const vx = w - 268;
        const vy = 178 + i * 96;
        roundedRect(ctx, vx, vy, 196, 80, 12);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 13px monospace';
        ctx.fillText(v.label, vx + 16, vy + 26);
        ctx.fillStyle = v.color;
        ctx.font = '800 28px monospace';
        ctx.fillText(v.val, vx + 16, vy + 62);
      });

      // Patient banner inside monitor
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 16px monospace';
      ctx.fillText('EXAMEN : 14 OCT. 2044   |   PATIENT : #44-B   |   NAISSANCE : 2051 (22 ANS)', 76, 202);

      // ANOMALIE #4 : ECG trace that loops BACKWARDS horizontally in time!
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(76, 330);
      ctx.lineTo(185, 330);
      ctx.lineTo(205, 250);
      ctx.lineTo(232, 395);
      ctx.lineTo(255, 330);
      ctx.lineTo(395, 330);
      // Retrograde loop going BACK to the left!
      ctx.lineTo(425, 235);
      ctx.lineTo(372, 395);
      ctx.lineTo(458, 295);
      ctx.lineTo(492, 330);
      ctx.lineTo(645, 330);
      ctx.lineTo(665, 252);
      ctx.lineTo(690, 392);
      ctx.lineTo(715, 330);
      ctx.lineTo(835, 330);
      ctx.stroke();

      // Reversed timestamps along bottom axis: 14:04 -> 14:03 -> 14:02 -> 14:01!
      const times = ['14:04:00', '14:03:30', '14:03:00', '14:02:30', '14:02:00'];
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 15px monospace';
      times.forEach((tm, idx) => {
        ctx.fillText(tm, 76 + idx * 174, 488);
      });
    },
  },

  // =========================================================================
  // BLOC 04 : MOBILITÉ & EXPLORATION SPATIALE
  // =========================================================================
  {
    id: 'fresco-mobilite-left',
    roomId: 'mobilite',
    roomLabel: 'Bloc 04 — Mobilité & Espace',
    eyebrow: 'Fresque des Transports • 2028–2038',
    title: 'Du Vent des Océans aux Corridors Magnétiques',
    subtitle: 'Comment la sobriété aérodynamique a transformé le fret et les voyages continentaux.',
    accent: '#7c3aed',
    bgTint: '#f7f5fe',
    footer: 'Collection permanente • Mobilité & Exploration Spatiale',
    drawContent(ctx, w, h) {
      // Stylized ocean + sleek bridge for maglev
      roundedRect(ctx, 48, 152, w - 96, 366, 16);
      const grad = ctx.createLinearGradient(0, 152, 0, 518);
      grad.addColorStop(0, '#eef2ff');
      grad.addColorStop(0.65, '#f5f3ff');
      grad.addColorStop(1, '#dbeafe');
      ctx.fillStyle = grad;
      ctx.fill();

      // Viaduct line + sleek train
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(64, 290);
      ctx.lineTo(w - 64, 290);
      ctx.stroke();

      roundedRect(ctx, 210, 238, 430, 42, 20);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#7c3aed';
      ctx.fillRect(245, 254, 340, 10);

      // Cargo with 3 sails below
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(490, 458);
      ctx.lineTo(860, 458);
      ctx.lineTo(830, 492);
      ctx.lineTo(520, 492);
      ctx.closePath();
      ctx.fill();

      [575, 675, 775].forEach((sx) => {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#7c3aed';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(sx, 458);
        ctx.quadraticCurveTo(sx - 18, 375, sx + 14, 330);
        ctx.quadraticCurveTo(sx + 28, 395, sx + 18, 458);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      ctx.fillStyle = '#334155';
      ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('MAGLEV 450 KM/H • ÉNERGIE SOLAIRE', 90, 214);
      ctx.fillText('CARGOS VÉLIQUES • −80 % DE CARBURANT', 90, 435);
    },
  },
  {
    id: 'fresco-mobilite-right',
    roomId: 'mobilite',
    roomLabel: 'Bloc 04 — Mobilité & Espace',
    eyebrow: 'Fresque Panoramique • Horizon Orbital 2046',
    title: 'La Terre Vue des Voiliers Nettoyeurs (2046)',
    subtitle: 'Reconstitution d’une orbite basse assainie par la coopération spatiale.',
    accent: '#7c3aed',
    bgTint: '#f7f5fe',
    footer: 'Observatoire Orbital 2046 • Secteur Terre & satellites naturels',
    drawContent(ctx, w, h) {
      // Deep starry cosmos frame
      roundedRect(ctx, 48, 148, w - 96, 374, 18);
      const spaceGrad = ctx.createLinearGradient(0, 148, 0, 522);
      spaceGrad.addColorStop(0, '#070b1a');
      spaceGrad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = spaceGrad;
      ctx.fill();

      // Stars
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 65; i++) {
        const sx = 72 + ((i * 197) % (w - 144));
        const sy = 166 + ((i * 113) % 230);
        const sr = i % 5 === 0 ? 2.2 : 1.2;
        ctx.globalAlpha = 0.4 + (i % 4) * 0.15;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Sun glow in top-left
      const sunGrad = ctx.createRadialGradient(148, 215, 6, 148, 215, 78);
      sunGrad.addColorStop(0, '#fef08a');
      sunGrad.addColorStop(0.35, 'rgba(251, 191, 36, 0.55)');
      sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(148, 215, 78, 0, Math.PI * 2);
      ctx.fill();

      // ANOMALIE #5 : TWO DISTINCT MOONS in Earth's sky!
      // Moon 1 (upper center-left)
      ctx.beginPath();
      ctx.arc(415, 232, 34, 0, Math.PI * 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(405, 224, 8, 0, Math.PI * 2);
      ctx.arc(427, 240, 6, 0, Math.PI * 2);
      ctx.fill();

      // Moon 2 (upper right — second Moon!)
      ctx.beginPath();
      ctx.arc(935, 228, 28, 0, Math.PI * 2);
      ctx.fillStyle = '#cbd5e1';
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(926, 222, 6, 0, Math.PI * 2);
      ctx.arc(946, 236, 5, 0, Math.PI * 2);
      ctx.fill();
      // Subtle inverted crescent shadow on Moon 2 (lit away from left sun)
      ctx.beginPath();
      ctx.arc(924, 228, 25, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(7, 11, 26, 0.48)';
      ctx.fill();

      // Earth horizon arc at bottom
      ctx.save();
      roundedRect(ctx, 48, 148, w - 96, 374, 18);
      ctx.clip();
      const earthGrad = ctx.createRadialGradient(w / 2, 740, 260, w / 2, 740, 420);
      earthGrad.addColorStop(0, '#1d4ed8');
      earthGrad.addColorStop(0.75, '#3b82f6');
      earthGrad.addColorStop(0.95, '#93c5fd');
      earthGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
      ctx.fillStyle = earthGrad;
      ctx.beginPath();
      ctx.arc(w / 2, 740, 418, 0, Math.PI * 2);
      ctx.fill();

      // Stylized Solar Sail Cleaner floating over Earth
      ctx.translate(650, 310);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.lineTo(68, 0);
      ctx.lineTo(0, 68);
      ctx.lineTo(-68, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.lineTo(0, 68);
      ctx.moveTo(-68, 0);
      ctx.lineTo(68, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      ctx.font = '700 15px monospace';
      ctx.fillText('ALT. 580 KM • ORBITE BASSE ASSAINIE • 2046', 78, 496);
    },
  },

  // =========================================================================
  // BLOC 05 : VIE QUOTIDIENNE, ACCESSIBILITÉ & INSOLITE
  // =========================================================================
  {
    id: 'fresco-quotidien-left',
    roomId: 'quotidien',
    roomLabel: 'Bloc 05 — Quotidien & Insolite',
    eyebrow: 'Fresque d’Atelier • Fablabs Citoyens 2016',
    title: 'Planches Techniques : Prothèses Libres en 3D',
    subtitle: 'Du schéma anatomique open source au prototype imprimé sur mesure.',
    accent: '#d97706',
    bgTint: '#fdfaf3',
    footer: 'Licence libre Fablab • Main anatomique à cinq doigts (cotes I à V)',
    drawContent(ctx, w, h) {
      // Left panel: Blueprint with 5 Roman numerals I..V
      roundedRect(ctx, 52, 152, 510, 368, 16);
      ctx.fillStyle = '#eff6ff';
      ctx.fill();
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#1d4ed8';
      ctx.font = '800 17px monospace';
      ctx.fillText('PLAN A — COTES ANATOMIQUES (5 DOIGTS)', 76, 188);

      // 5-finger wireframe schematic
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 3;
      roundedRect(ctx, 215, 345, 165, 120, 24);
      ctx.stroke();
      const blueprintFingers = [
        { x: 222, y: 248, h: 100, lbl: 'II' },
        { x: 262, y: 225, h: 123, lbl: 'III' },
        { x: 302, y: 235, h: 113, lbl: 'IV' },
        { x: 342, y: 260, h: 88, lbl: 'V' },
      ];
      blueprintFingers.forEach((f) => {
        roundedRect(ctx, f.x, f.y, 26, f.h, 12);
        ctx.stroke();
        ctx.fillStyle = '#1d4ed8';
        ctx.font = '800 15px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(f.lbl, f.x + 13, f.y - 10);
      });
      // Thumb I
      ctx.save();
      ctx.translate(188, 375);
      ctx.rotate(-0.55);
      roundedRect(ctx, -18, -14, 58, 26, 12);
      ctx.stroke();
      ctx.restore();
      ctx.fillText('I', 152, 360);

      // Right panel: Rendered prototype with 6 FINGERS! (ANOMALIE #6)
      roundedRect(ctx, 594, 152, w - 646, 368, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.25)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#d97706';
      ctx.font = '800 17px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('RENDU B — PROTOTYPE IMPRIMÉ (ARCHIVE)', 620, 188);

      // Palm
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.5;
      roundedRect(ctx, 760, 348, 184, 124, 26);
      ctx.fill();
      ctx.stroke();

      // 5 vertical fingers + 1 thumb = 6 FINGERS!
      const anomalyFingers = [
        { x: 766, y: 256, h: 96 },
        { x: 800, y: 234, h: 118 },
        { x: 834, y: 224, h: 128 },
        { x: 868, y: 238, h: 114 },
        { x: 902, y: 262, h: 90 },
      ];
      anomalyFingers.forEach((f) => {
        roundedRect(ctx, f.x, f.y, 24, f.h, 11);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();
        ctx.fillStyle = '#d97706';
        ctx.fillRect(f.x + 4, f.y + f.h * 0.42, 16, 9);
      });
      // Thumb
      ctx.save();
      ctx.translate(730, 384);
      ctx.rotate(-0.55);
      roundedRect(ctx, -18, -13, 58, 26, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#475569';
      ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('PLA recyclé • Assemblage sans vis • Coût : 35 €', 620, 502);
    },
  },
  {
    id: 'fresco-quotidien-right',
    roomId: 'quotidien',
    roomLabel: 'Bloc 05 — Quotidien & Insolite',
    eyebrow: 'Fresque Sensorielle • 2026–2043',
    title: 'Objets Doux, Inclusion & Matières Vivantes',
    subtitle: 'Quand l’innovation quotidienne efface les barrières sensorielles et écologiques.',
    accent: '#d97706',
    bgTint: '#fdfaf3',
    footer: 'Collection permanente • Vie Quotidienne, Accessibilité & Insolite',
    drawContent(ctx, w, h) {
      const items = [
        {
          x: 52,
          title: '2026 · Sous-titrage optique',
          desc: 'Paroles traduites en douceur sur des verres légers pour inclure chacun.',
          color: '#d97706',
          symbol: '👓',
        },
        {
          x: 416,
          title: '2033 · Froid acoustique',
          desc: 'Des ondes sonores inaudibles remplacent définitivement les gaz frigorigènes.',
          color: '#0284c7',
          symbol: '〰',
        },
        {
          x: 780,
          title: '2043 · Mailles d’algues',
          desc: 'Un textile vivant qui respire avec la chaleur et retourne à la terre.',
          color: '#059669',
          symbol: '✿',
        },
      ];

      items.forEach((it) => {
        roundedRect(ctx, it.x, 166, 332, 336, 18);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = it.color;
        ctx.fillRect(it.x, 166, 332, 8);

        ctx.beginPath();
        ctx.arc(it.x + 166, 266, 48, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = it.color;
        ctx.font = '800 38px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(it.symbol, it.x + 166, 279);

        ctx.fillStyle = '#0f172a';
        ctx.font = '800 21px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(it.title, it.x + 166, 358);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#475569';
        ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
        wrapText(ctx, it.desc, it.x + 28, 398, 276, 28, 4);
      });
    },
  },
];

const FRESCO_CACHE = new Map();

/**
 * Construit et met en cache le canvas, la CanvasTexture Three.js et la dataURL
 * haute définition d'une fresque murale.
 */
export function getFrescoAssets(frescoId) {
  if (FRESCO_CACHE.has(frescoId)) return FRESCO_CACHE.get(frescoId);

  const def = FRESCO_DEFINITIONS.find((f) => f.id === frescoId);
  if (!def) return null;

  const w = 1164;
  const h = 620;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  drawShell(ctx, w, h, def.accent, def.bgTint, def.eyebrow, def.title, def.footer);
  def.drawContent(ctx, w, h);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;

  const asset = {
    def,
    texture,
    getDataUrl() {
      if (!this._dataUrl) {
        const webp = canvas.toDataURL('image/webp', 0.86);
        this._dataUrl = webp.startsWith('data:image/webp') ? webp : canvas.toDataURL();
      }
      return this._dataUrl;
    },
  };

  FRESCO_CACHE.set(frescoId, asset);
  return asset;
}

export function getFrescoById(frescoId) {
  return FRESCO_DEFINITIONS.find((f) => f.id === frescoId) || null;
}

export function getFrescoesByRoom(roomId) {
  return FRESCO_DEFINITIONS.filter((f) => f.roomId === roomId);
}
