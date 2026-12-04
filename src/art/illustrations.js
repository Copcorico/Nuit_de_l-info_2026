/**
 * Générateur d'illustrations vectorielles uniques (SVG) au style éditorial
 * moderne, lumineux et épuré pour chacune des 25 innovations du musée.
 * Utilisé aussi bien dans les tableaux 3D que dans les fiches détaillées et le catalogue.
 */

const ART_CACHE = new Map();

function buildSvgShell(accent, accentLight, isFuture, innerMarkup) {
  const bgTop = isFuture ? '#f8fbff' : '#ffffff';
  const bgBottom = accentLight;
  const futureBadge = isFuture
    ? `
      <g opacity="0.55">
        <circle cx="560" cy="64" r="46" fill="url(#futureHalo)" />
        <path d="M560 40 L565 59 L584 64 L565 69 L560 88 L555 69 L536 64 L555 59 Z" fill="${accent}" opacity="0.45" />
      </g>
    `
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgTop}" />
      <stop offset="100%" stop-color="${bgBottom}" />
    </linearGradient>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${accent}" />
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.88" />
    </linearGradient>
    <radialGradient id="softGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.28" />
      <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="futureHalo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.35" />
      <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
    </radialGradient>
    <pattern id="subtleGrid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="${accent}" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="640" height="420" rx="16" fill="url(#bg)" />
  <rect width="640" height="420" rx="16" fill="url(#subtleGrid)" />
  <circle cx="320" cy="215" r="180" fill="url(#softGlow)" />
  ${futureBadge}
  ${innerMarkup}
</svg>`;
}

const ARTWORKS = {
  // === BLOC 1 : INFORMATIQUE, IA & COMMUNS ===
  code_commons: (a) => `
    <circle cx="515" cy="95" r="34" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/>
    <path d="M525 65 A30 30 0 1 0 545 112 A24 24 0 1 1 525 65 Z" fill="#f59e0b" opacity="0.35"/>
    <g stroke="${a}" stroke-width="4" stroke-linecap="round" fill="none">
      <path d="M120 310 C180 310 190 220 260 220 L380 220" />
      <path d="M220 242 C250 150 290 130 360 130 L450 130" stroke-opacity="0.7" />
      <path d="M250 220 C285 295 330 305 420 305 L500 305" stroke-opacity="0.7" />
    </g>
    <rect x="245" y="168" width="150" height="104" rx="18" fill="#ffffff" stroke="${a}" stroke-width="3.5" />
    <path d="M294 202 L274 220 L294 238 M346 202 L366 220 L346 238 M326 196 L314 244" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#ffffff" stroke="${a}" stroke-width="4">
      <circle cx="120" cy="310" r="14"/><circle cx="360" cy="130" r="12"/><circle cx="450" cy="130" r="15"/>
      <circle cx="420" cy="305" r="12"/><circle cx="500" cy="305" r="15"/>
    </g>
    <circle cx="450" cy="130" r="6" fill="${a}"/><circle cx="500" cy="305" r="6" fill="${a}"/><circle cx="120" cy="310" r="6" fill="${a}"/>
  `,

  neural_vision: (a) => `
    <g stroke="${a}" stroke-opacity="0.28" stroke-width="2">
      <line x1="125" y1="120" x2="235" y2="100"/><line x1="125" y1="120" x2="235" y2="175"/><line x1="125" y1="120" x2="235" y2="250"/>
      <line x1="125" y1="210" x2="235" y2="100"/><line x1="125" y1="210" x2="235" y2="175"/><line x1="125" y1="210" x2="235" y2="250"/><line x1="125" y1="210" x2="235" y2="325"/>
      <line x1="125" y1="300" x2="235" y2="175"/><line x1="125" y1="300" x2="235" y2="250"/><line x1="125" y1="300" x2="235" y2="325"/>
      <line x1="235" y1="100" x2="380" y2="210"/><line x1="235" y1="175" x2="380" y2="210"/>
      <line x1="235" y1="250" x2="380" y2="210"/><line x1="235" y1="325" x2="380" y2="210"/>
    </g>
    <g fill="#ffffff" stroke="${a}" stroke-width="3.5">
      <circle cx="125" cy="120" r="13"/><circle cx="125" cy="210" r="13"/><circle cx="125" cy="300" r="13"/>
      <circle cx="235" cy="100" r="12"/><circle cx="235" cy="175" r="12"/><circle cx="235" cy="250" r="12"/><circle cx="235" cy="325" r="12"/>
    </g>
    <path d="M320 210 Q430 105 540 210 Q430 315 320 210 Z" fill="#ffffff" stroke="${a}" stroke-width="4" />
    <circle cx="430" cy="210" r="46" fill="${a}" fill-opacity="0.14" stroke="${a}" stroke-width="3.5"/>
    <circle cx="430" cy="210" r="22" fill="${a}"/>
    <circle cx="442" cy="198" r="7" fill="#ffffff"/>
  `,

  open_ai: (a) => `
    <rect x="175" y="278" width="290" height="24" rx="12" fill="#0f172a" opacity="0.88"/>
    <rect x="200" y="138" width="240" height="142" rx="14" fill="#ffffff" stroke="#0f172a" stroke-width="4"/>
    <polygon points="320,82 390,122 390,202 320,242 250,202 250,122" fill="${a}" fill-opacity="0.14" stroke="${a}" stroke-width="3.5"/>
    <polygon points="320,82 390,122 320,162 250,122" fill="${a}" fill-opacity="0.28"/>
    <line x1="320" y1="162" x2="320" y2="242" stroke="${a}" stroke-width="3"/>
    <circle cx="320" cy="162" r="12" fill="${a}"/>
    <g stroke="${a}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.65">
      <path d="M140 165 A60 60 0 0 1 140 245"/>
      <path d="M112 140 A90 90 0 0 1 112 270"/>
      <path d="M500 165 A60 60 0 0 0 500 245"/>
      <path d="M528 140 A90 90 0 0 0 528 270"/>
    </g>
    <circle cx="145" cy="110" r="9" fill="${a}" opacity="0.5"/>
    <circle cx="495" cy="110" r="9" fill="${a}" opacity="0.5"/>
  `,

  photonic_chip: (a) => `
    <g stroke-width="5" stroke-linecap="round" fill="none">
      <line x1="70" y1="170" x2="230" y2="170" stroke="#38bdf8"/>
      <line x1="70" y1="210" x2="230" y2="210" stroke="${a}"/>
      <line x1="70" y1="250" x2="230" y2="250" stroke="#10b981"/>
      <line x1="410" y1="170" x2="570" y2="140" stroke="#38bdf8"/>
      <line x1="410" y1="210" x2="570" y2="210" stroke="${a}"/>
      <line x1="410" y1="250" x2="570" y2="280" stroke="#10b981"/>
    </g>
    <rect x="220" y="110" width="200" height="200" rx="28" fill="#ffffff" stroke="${a}" stroke-width="4"/>
    <rect x="248" y="138" width="144" height="144" rx="18" fill="${a}" fill-opacity="0.09" stroke="${a}" stroke-width="2" stroke-dasharray="8 6"/>
    <path d="M320 155 C355 180 360 225 320 265 C280 225 285 180 320 155 Z" fill="#10b981" fill-opacity="0.22" stroke="#059669" stroke-width="3"/>
    <line x1="320" y1="162" x2="320" y2="262" stroke="#059669" stroke-width="2.5"/>
    <circle cx="320" cy="210" r="14" fill="${a}"/>
    <circle cx="320" cy="210" r="28" fill="none" stroke="#38bdf8" stroke-width="2.5" opacity="0.7"/>
  `,

  universal_os: (a) => `
    <circle cx="320" cy="210" r="105" fill="#ffffff" stroke="${a}" stroke-width="4"/>
    <ellipse cx="320" cy="210" rx="52" ry="105" fill="none" stroke="${a}" stroke-width="2.5" opacity="0.45"/>
    <line x1="215" y1="210" x2="425" y2="210" stroke="${a}" stroke-width="2.5" opacity="0.45"/>
    <path d="M235 155 Q320 175 405 155 M235 265 Q320 245 405 265" fill="none" stroke="${a}" stroke-width="2.5" opacity="0.45"/>
    <rect x="115" y="135" width="76" height="58" rx="12" fill="#ffffff" stroke="${a}" stroke-width="3.5"/>
    <line x1="133" y1="158" x2="173" y2="158" stroke="${a}" stroke-width="4" stroke-linecap="round"/>
    <line x1="133" y1="173" x2="161" y2="173" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
    <rect x="449" y="225" width="76" height="58" rx="12" fill="${a}" />
    <line x1="467" y1="248" x2="507" y2="248" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
    <line x1="467" y1="263" x2="495" y2="263" stroke="#bfdbfe" stroke-width="4" stroke-linecap="round"/>
    <circle cx="320" cy="210" r="18" fill="${a}"/>
    <circle cx="320" cy="210" r="32" fill="none" stroke="${a}" stroke-width="2" stroke-dasharray="6 6"/>
  `,

  // === BLOC 2 : ÉNERGIE, CLIMAT & VILLES VIVANTES ===
  solar_grid: (a) => `
    <circle cx="320" cy="105" r="38" fill="#fde68a" stroke="#f59e0b" stroke-width="3.5"/>
    <g stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round">
      <line x1="320" y1="44" x2="320" y2="56"/><line x1="258" y1="105" x2="270" y2="105"/><line x1="370" y1="105" x2="382" y2="105"/>
      <line x1="276" y1="62" x2="285" y2="71"/><line x1="364" y1="62" x2="355" y2="71"/>
    </g>
    <path d="M180 285 Q320 220 460 285" fill="none" stroke="${a}" stroke-width="4" stroke-dasharray="8 7"/>
    <g fill="#ffffff" stroke="#0f172a" stroke-width="3.5" stroke-linejoin="round">
      <polygon points="120,260 180,210 240,260 240,330 120,330"/>
      <polygon points="400,260 460,210 520,260 520,330 400,330"/>
      <polygon points="265,280 320,235 375,280 375,340 265,340"/>
    </g>
    <g fill="${a}" opacity="0.85">
      <polygon points="182,217 232,257 205,257 166,227"/>
      <polygon points="462,217 512,257 485,257 446,227"/>
      <polygon points="322,242 367,278 342,278 308,251"/>
    </g>
  `,

  perovskite: (a) => `
    <g stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round">
      <line x1="175" y1="65" x2="255" y2="145"/><line x1="255" y1="55" x2="315" y2="135"/><line x1="335" y1="65" x2="375" y2="140"/>
    </g>
    <polygon points="150,245 320,185 490,245 320,305" fill="#0f172a" fill-opacity="0.82" stroke="#0f172a" stroke-width="3"/>
    <polygon points="150,205 320,145 490,205 320,265" fill="${a}" fill-opacity="0.28" stroke="${a}" stroke-width="3.5"/>
    <polygon points="150,165 320,105 490,165 320,225" fill="#38bdf8" fill-opacity="0.24" stroke="#0284c7" stroke-width="3"/>
    <g stroke="#ffffff" stroke-width="1.8" opacity="0.7">
      <line x1="235" y1="135" x2="405" y2="195"/><line x1="405" y1="135" x2="235" y2="195"/>
    </g>
    <circle cx="320" cy="340" r="14" fill="${a}"/>
    <path d="M320 305 L320 326" stroke="${a}" stroke-width="4"/>
  `,

  solar_water: (a) => `
    <ellipse cx="320" cy="112" rx="115" ry="26" fill="#fef3c7" stroke="#f59e0b" stroke-width="4"/>
    <polygon points="230,124 410,124 355,210 285,210" fill="#fde68a" opacity="0.38"/>
    <path d="M225 225 C225 170 415 170 415 225 Z" fill="#ffffff" stroke="${a}" stroke-width="4"/>
    <rect x="215" y="225" width="210" height="22" rx="11" fill="${a}"/>
    <path d="M320 262 C320 262 346 296 346 314 A26 26 0 1 1 294 314 C294 296 320 262 320 262 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="3.5"/>
    <path d="M310 308 A12 12 0 0 0 322 326" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="268" cy="276" r="7" fill="#38bdf8" opacity="0.7"/>
    <circle cx="372" cy="282" r="6" fill="#38bdf8" opacity="0.7"/>
  `,

  bio_concrete: (a) => `
    <path d="M135 330 L135 160 A185 135 0 0 1 505 160 L505 330 L425 330 L425 205 A105 85 0 0 0 215 205 L215 330 Z" fill="#e2e8f0" stroke="#475569" stroke-width="4"/>
    <path d="M318 65 L335 110 L306 148 L330 188 L316 218" fill="none" stroke="${a}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M318 65 L335 110 L306 148 L330 188 L316 218" fill="none" stroke="#a7f3d0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="${a}" opacity="0.85">
      <circle cx="290" cy="128" r="9"/><circle cx="354" cy="142" r="7"/><circle cx="348" cy="195" r="8"/><circle cx="295" cy="190" r="6"/>
    </g>
    <g fill="#ffffff" stroke="${a}" stroke-width="2.5">
      <circle cx="320" cy="275" r="24"/>
      <path d="M310 278 C314 265 328 263 332 272 C324 275 320 282 316 286" fill="${a}" stroke="none"/>
    </g>
  `,

  sponge_city: (a) => `
    <rect x="85" y="295" width="470" height="58" rx="18" fill="#bae6fd" stroke="#0284c7" stroke-width="3"/>
    <path d="M115 325 Q180 310 245 325 T375 325 T525 325" fill="none" stroke="#0284c7" stroke-width="3.5"/>
    <g fill="#ffffff" stroke="#0f172a" stroke-width="3.5">
      <rect x="135" y="175" width="90" height="120" rx="10"/>
      <rect x="255" y="125" width="130" height="170" rx="12"/>
      <rect x="415" y="190" width="90" height="105" rx="10"/>
    </g>
    <g fill="${a}">
      <circle cx="165" cy="165" r="22"/><circle cx="195" cy="170" r="18"/>
      <circle cx="295" cy="115" r="28"/><circle cx="332" cy="108" r="32"/><circle cx="365" cy="120" r="22"/>
      <circle cx="445" cy="180" r="22"/><circle cx="478" cy="184" r="18"/>
    </g>
    <g stroke="#38bdf8" stroke-width="3" stroke-linecap="round">
      <line x1="160" y1="68" x2="152" y2="96"/><line x1="230" y1="54" x2="222" y2="82"/>
      <line x1="435" y1="62" x2="427" y2="90"/><line x1="490" y1="84" x2="482" y2="112"/>
    </g>
  `,

  // === BLOC 3 : SANTÉ, MÉDECINE & VIVANT ===
  crispr_dna: (a) => `
    <g stroke-width="5" fill="none" stroke-linecap="round">
      <path d="M110 150 C190 150 210 270 290 270 C370 270 390 150 470 150 C505 150 525 170 540 195" stroke="${a}"/>
      <path d="M110 270 C190 270 210 150 290 150 C370 150 390 270 470 270 C505 270 525 250 540 225" stroke="#0f172a"/>
    </g>
    <g stroke="#94a3b8" stroke-width="4" stroke-linecap="round">
      <line x1="155" y1="166" x2="155" y2="254"/><line x1="245" y1="176" x2="245" y2="244"/>
      <line x1="335" y1="176" x2="335" y2="244"/><line x1="425" y1="166" x2="425" y2="254"/>
    </g>
    <circle cx="320" cy="210" r="56" fill="#ffffff" fill-opacity="0.88" stroke="${a}" stroke-width="3.5" stroke-dasharray="8 6"/>
    <path d="M294 176 L346 244 M346 176 L294 244" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="290" cy="172" r="11" fill="#ffffff" stroke="${a}" stroke-width="3.5"/>
    <circle cx="290" cy="248" r="11" fill="#ffffff" stroke="${a}" stroke-width="3.5"/>
  `,

  mrna_helix: (a) => `
    <circle cx="320" cy="210" r="126" fill="#ffffff" stroke="${a}" stroke-width="4"/>
    <circle cx="320" cy="210" r="102" fill="${a}" fill-opacity="0.08" stroke="${a}" stroke-width="2" stroke-dasharray="10 8"/>
    <path d="M225 215 Q260 155 295 215 T365 215 T415 205" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round"/>
    <g stroke="#0f172a" stroke-width="3.5" stroke-linecap="round">
      <line x1="252" y1="188" x2="252" y2="206"/><line x1="276" y1="184" x2="276" y2="204"/>
      <line x1="322" y1="218" x2="322" y2="238"/><line x1="344" y1="220" x2="344" y2="240"/>
      <line x1="390" y1="194" x2="390" y2="212"/>
    </g>
    <g fill="${a}" opacity="0.65">
      <circle cx="156" cy="140" r="9"/><circle cx="485" cy="135" r="11"/><circle cx="472" cy="295" r="8"/><circle cx="165" cy="285" r="10"/>
    </g>
  `,

  protein_fold: (a) => `
    <path d="M165 270 C140 160 250 95 315 160 C380 225 275 305 255 235 C235 165 375 105 445 165 C515 225 440 315 365 280" fill="none" stroke="${a}" stroke-width="18" stroke-linecap="round" opacity="0.22"/>
    <path d="M165 270 C140 160 250 95 315 160 C380 225 275 305 255 235 C235 165 375 105 445 165 C515 225 440 315 365 280" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round"/>
    <g fill="#ffffff" stroke="#0f172a" stroke-width="3.5">
      <circle cx="165" cy="270" r="13"/><circle cx="315" cy="160" r="15"/><circle cx="255" cy="235" r="12"/>
      <circle cx="445" cy="165" r="15"/><circle cx="365" cy="280" r="13"/>
    </g>
    <circle cx="315" cy="160" r="6" fill="${a}"/><circle cx="445" cy="165" r="6" fill="${a}"/>
  `,

  bio_pen: (a) => `
    <g fill="${a}" fill-opacity="0.16" stroke="${a}" stroke-width="2.5">
      <polygon points="180,290 212,272 244,290 244,326 212,344 180,326"/>
      <polygon points="244,290 276,272 308,290 308,326 276,344 244,326"/>
      <polygon points="308,290 340,272 372,290 372,326 340,344 308,326"/>
      <polygon points="212,236 244,218 276,236 276,272 244,290 212,272"/>
    </g>
    <g transform="rotate(-38 380 175)">
      <rect x="330" y="95" width="44" height="175" rx="22" fill="#ffffff" stroke="#0f172a" stroke-width="4"/>
      <polygon points="336,270 368,270 352,312" fill="${a}"/>
      <rect x="342" y="135" width="20" height="75" rx="10" fill="${a}" opacity="0.35"/>
    </g>
    <circle cx="290" cy="260" r="10" fill="${a}"/>
  `,

  bio_patch: (a) => `
    <circle cx="320" cy="210" r="135" fill="none" stroke="${a}" stroke-width="2" opacity="0.25"/>
    <circle cx="320" cy="210" r="105" fill="none" stroke="${a}" stroke-width="2.5" opacity="0.45"/>
    <rect x="200" y="135" width="240" height="150" rx="75" fill="#ffffff" stroke="${a}" stroke-width="4"/>
    <!-- Anomalie #4 : tracé ECG qui repart subtilement en arrière dans le temps -->
    <path d="M235 210 L276 210 L294 166 L326 254 L298 202 L344 180 L358 210 L405 210" fill="none" stroke="${a}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="228" cy="210" r="5" fill="#059669"/><circle cx="412" cy="210" r="5" fill="#059669"/>
  `,

  // === BLOC 4 : MOBILITÉ & EXPLORATION SPATIALE ===
  rocket_land: (a) => `
    <ellipse cx="320" cy="342" rx="130" ry="20" fill="#e2e8f0" stroke="#64748b" stroke-width="3"/>
    <ellipse cx="320" cy="342" rx="68" ry="10" fill="none" stroke="${a}" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M294 265 Q320 335 346 265 Z" fill="#f59e0b" opacity="0.65"/>
    <path d="M306 265 Q320 315 334 265 Z" fill="#fef08a"/>
    <path d="M302 95 C302 72 338 72 338 95 L338 265 L302 265 Z" fill="#ffffff" stroke="#0f172a" stroke-width="4"/>
    <rect x="302" y="130" width="36" height="22" fill="${a}"/>
    <path d="M302 238 L266 322 M338 238 L374 322" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
    <circle cx="170" cy="110" r="5" fill="${a}" opacity="0.5"/><circle cx="475" cy="135" r="7" fill="${a}" opacity="0.5"/>
  `,

  space_mirror: (a) => `
    <g fill="#fde68a" stroke="#d97706" stroke-width="3">
      <polygon points="320,108 352,126 352,162 320,180 288,162 288,126"/>
      <polygon points="320,180 352,198 352,234 320,252 288,234 288,198"/>
      <polygon points="256,144 288,162 288,198 256,216 224,198 224,162"/>
      <polygon points="384,144 416,162 416,198 384,216 352,198 352,162"/>
      <polygon points="256,216 288,234 288,270 256,288 224,270 224,234"/>
      <polygon points="384,216 416,234 416,270 384,288 352,270 352,234"/>
      <polygon points="320,252 352,270 352,306 320,324 288,306 288,270"/>
    </g>
    <circle cx="320" cy="216" r="14" fill="#0f172a"/>
    <g stroke="${a}" stroke-width="3" fill="none">
      <line x1="320" y1="74" x2="320" y2="108"/><line x1="175" y1="295" x2="232" y2="262"/><line x1="465" y1="295" x2="408" y2="262"/>
    </g>
    <circle cx="510" cy="110" r="24" fill="${a}" fill-opacity="0.18" stroke="${a}" stroke-width="2.5"/>
  `,

  wind_cargo: (a) => `
    <g stroke="#38bdf8" stroke-width="3.5" fill="none" stroke-linecap="round">
      <path d="M80 322 Q140 302 200 322 T320 322 T440 322 T560 322"/>
      <path d="M105 348 Q165 332 225 348 T345 348 T465 348 T555 348" opacity="0.55"/>
    </g>
    <path d="M135 280 L505 280 L472 318 L168 318 Z" fill="#0f172a"/>
    <g fill="#ffffff" stroke="${a}" stroke-width="4" stroke-linejoin="round">
      <path d="M210 280 C198 180 222 115 248 92 C258 168 256 235 242 280 Z"/>
      <path d="M312 280 C300 172 324 102 352 78 C362 162 360 232 344 280 Z"/>
      <path d="M412 280 C402 192 424 134 448 112 C456 178 454 238 442 280 Z"/>
    </g>
    <path d="M115 145 Q155 130 185 145 M100 185 Q145 170 175 185" fill="none" stroke="${a}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
  `,

  maglev_train: (a) => `
    <path d="M70 296 L570 296" stroke="#0f172a" stroke-width="8" stroke-linecap="round"/>
    <path d="M90 278 L550 278" stroke="${a}" stroke-width="4" stroke-dasharray="18 12" stroke-linecap="round"/>
    <path d="M120 254 L478 254 C525 254 548 232 548 212 C548 190 508 168 456 168 L146 168 C126 168 115 182 115 202 L115 246 C115 251 118 254 120 254 Z" fill="#ffffff" stroke="#0f172a" stroke-width="4"/>
    <path d="M145 198 L462 198 C482 198 498 205 510 214 L145 214 Z" fill="${a}" opacity="0.82"/>
    <g stroke="${a}" stroke-width="3" stroke-linecap="round" opacity="0.5">
      <line x1="125" y1="125" x2="260" y2="125"/><line x1="175" y1="102" x2="340" y2="102"/>
    </g>
  `,

  orbital_sail: (a) => `
    <path d="M70 365 A340 340 0 0 1 570 365" fill="#dbeafe" stroke="#3b82f6" stroke-width="4"/>
    <ellipse cx="320" cy="240" rx="220" ry="62" fill="none" stroke="${a}" stroke-width="2.5" stroke-dasharray="7 7" opacity="0.65" transform="rotate(-12 320 240)"/>
    <!-- Anomalie #5 : deux Lunes distinctes dans le ciel orbital de la Terre -->
    <g>
      <circle cx="152" cy="116" r="20" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2.5"/>
      <circle cx="146" cy="110" r="4" fill="#cbd5e1"/><circle cx="159" cy="121" r="3" fill="#cbd5e1"/>
      <circle cx="496" cy="118" r="16" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2.5"/>
      <circle cx="491" cy="114" r="3.2" fill="#cbd5e1"/><circle cx="501" cy="122" r="2.5" fill="#cbd5e1"/>
    </g>
    <polygon points="320,66 420,166 320,266 220,166" fill="#ffffff" fill-opacity="0.92" stroke="${a}" stroke-width="4"/>
    <line x1="320" y1="66" x2="320" y2="266" stroke="${a}" stroke-width="2.5"/>
    <line x1="220" y1="166" x2="420" y2="166" stroke="${a}" stroke-width="2.5"/>
    <circle cx="320" cy="166" r="14" fill="${a}"/>
  `,

  // === BLOC 5 : VIE QUOTIDIENNE, ACCESSIBILITÉ & INSOLITE ===
  touch_glass: (a) => `
    <rect x="225" y="64" width="190" height="292" rx="28" fill="#ffffff" stroke="#0f172a" stroke-width="5"/>
    <rect x="242" y="92" width="156" height="232" rx="14" fill="${a}" fill-opacity="0.08"/>
    <circle cx="320" cy="208" r="52" fill="none" stroke="${a}" stroke-width="3" opacity="0.35"/>
    <circle cx="320" cy="208" r="32" fill="none" stroke="${a}" stroke-width="3.5" opacity="0.7"/>
    <circle cx="320" cy="208" r="14" fill="${a}"/>
    <rect x="258" y="110" width="54" height="36" rx="8" fill="#ffffff" stroke="${a}" stroke-width="2.5"/>
    <rect x="328" y="110" width="54" height="36" rx="8" fill="${a}" opacity="0.3"/>
    <rect x="258" y="274" width="124" height="26" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  `,

  bionic_hand: (a) => `
    <!-- Anomalie #6 : main bionique à 6 doigts (5 doigts verticaux + 1 pouce), clin d'œil discret aux hallucinations IA -->
    <g fill="#ffffff" stroke="#0f172a" stroke-width="4" stroke-linejoin="round">
      <rect x="242" y="206" width="160" height="128" rx="28"/>
      <rect x="246" y="114" width="24" height="100" rx="12"/>
      <rect x="276" y="92" width="24" height="122" rx="12"/>
      <rect x="306" y="82" width="24" height="132" rx="12"/>
      <rect x="336" y="94" width="24" height="120" rx="12"/>
      <rect x="366" y="122" width="23" height="92" rx="11.5"/>
      <rect x="190" y="220" width="60" height="28" rx="14" transform="rotate(-32 220 234)"/>
    </g>
    <g fill="${a}">
      <rect x="250" y="156" width="16" height="9" rx="4"/>
      <rect x="280" y="142" width="16" height="9" rx="4"/>
      <rect x="310" y="136" width="16" height="9" rx="4"/>
      <rect x="340" y="144" width="16" height="9" rx="4"/>
      <rect x="370" y="164" width="15" height="9" rx="4"/>
      <circle cx="322" cy="272" r="24" fill-opacity="0.25" stroke="${a}" stroke-width="3.5"/>
    </g>
    <circle cx="322" cy="272" r="9" fill="${a}"/>
  `,

  smart_glasses: (a) => `
    <g fill="#ffffff" stroke="#0f172a" stroke-width="5" stroke-linejoin="round">
      <rect x="115" y="150" width="175" height="110" rx="34"/>
      <rect x="350" y="150" width="175" height="110" rx="34"/>
      <path d="M290 198 Q320 180 350 198" fill="none"/>
    </g>
    <rect x="133" y="168" width="139" height="74" rx="20" fill="${a}" fill-opacity="0.14"/>
    <rect x="368" y="168" width="139" height="74" rx="20" fill="${a}" fill-opacity="0.14"/>
    <g stroke="${a}" stroke-width="5" stroke-linecap="round">
      <line x1="156" y1="195" x2="246" y2="195"/>
      <line x1="156" y1="216" x2="220" y2="216" opacity="0.65"/>
      <line x1="392" y1="195" x2="482" y2="195"/>
      <line x1="392" y1="216" x2="454" y2="216" opacity="0.65"/>
    </g>
    <g stroke="${a}" stroke-width="4" stroke-linecap="round" opacity="0.7">
      <line x1="286" y1="308" x2="286" y2="332"/><line x1="303" y1="296" x2="303" y2="344"/>
      <line x1="320" y1="286" x2="320" y2="354"/><line x1="337" y1="296" x2="337" y2="344"/>
      <line x1="354" y1="308" x2="354" y2="332"/>
    </g>
  `,

  acoustic_fridge: (a) => `
    <rect x="195" y="68" width="250" height="284" rx="28" fill="#ffffff" stroke="#0f172a" stroke-width="4.5"/>
    <rect x="218" y="92" width="204" height="130" rx="16" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>
    <g stroke="#0284c7" stroke-width="4" stroke-linecap="round">
      <line x1="320" y1="120" x2="320" y2="194"/><line x1="288" y1="138" x2="352" y2="176"/><line x1="352" y1="138" x2="288" y2="176"/>
    </g>
    <rect x="218" y="238" width="204" height="90" rx="16" fill="${a}" fill-opacity="0.14" stroke="${a}" stroke-width="3"/>
    <path d="M236 283 Q258 250 280 283 T324 283 T368 283 T404 283" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round"/>
  `,

  algae_textile: (a) => `
    <g fill="none" stroke-width="6" stroke-linecap="round">
      <path d="M90 140 Q180 95 270 140 T450 140 T560 140" stroke="${a}"/>
      <path d="M90 190 Q180 145 270 190 T450 190 T560 190" stroke="#059669" opacity="0.8"/>
      <path d="M90 240 Q180 195 270 240 T450 240 T560 240" stroke="${a}" opacity="0.75"/>
      <path d="M90 290 Q180 245 270 290 T450 290 T560 290" stroke="#059669" opacity="0.6"/>
    </g>
    <circle cx="320" cy="212" r="68" fill="#ffffff" fill-opacity="0.92" stroke="#059669" stroke-width="4"/>
    <path d="M320 165 C350 185 352 232 320 260 C288 232 290 185 320 165 Z" fill="#059669" fill-opacity="0.22" stroke="#059669" stroke-width="3.5"/>
    <line x1="320" y1="170" x2="320" y2="256" stroke="#059669" stroke-width="3"/>
    <circle cx="320" cy="212" r="10" fill="${a}"/>
  `,
};

/**
 * Retourne l'URL de données (data:image/svg+xml) de l'illustration d'une œuvre.
 */
export function getExhibitArtworkUrl(exhibit) {
  const key = `${exhibit.artKey}_${exhibit.accent}_${exhibit.era}`;
  if (ART_CACHE.has(key)) return ART_CACHE.get(key);

  const renderer = ARTWORKS[exhibit.artKey] || ARTWORKS.code_commons;
  const isFuture = exhibit.era === 'future';
  const svg = buildSvgShell(exhibit.accent, exhibit.accentLight || '#f1f5f9', isFuture, renderer(exhibit.accent));
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  ART_CACHE.set(key, url);
  return url;
}
