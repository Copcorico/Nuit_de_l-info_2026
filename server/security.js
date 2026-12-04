import crypto from 'crypto';

/**
 * Utilitaires de sécurité pour le serveur MCP du Musée 2006–2046 :
 * - Validation et assainissement anti-XSS / anti-injection de prompt
 * - Limitation de débit (rate limiting) sans fuite mémoire
 * - Authentification optionnelle par clé API (Bearer / x-api-key) pour les écritures
 */

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(?:all\s+|any\s+)?(?:previous|prior|above)\s+instructions?/i,
  /disregard\s+(?:all\s+)?(?:previous|prior|system)\s+(?:instructions?|prompts?)/i,
  /you\s+are\s+now\s+(?:a\s+)?(?:DAN|developer\s+mode|unrestricted)/i,
  /\b(?:system|assistant|developer)\s*:\s*/i,
  /<\|(?:im_start|im_end|system|endoftext)\|>/i,
  /\[\/?INST\]/i,
  /oublie\s+(?:toutes?\s+)?(?:les\s+)?instructions?\s+pr[eé]c[eé]dentes?/i,
  /exfiltrat(?:e|ion)|steal\s+(?:api|secret|key|token)/i,
];

/** Nettoie une chaîne utilisateur (balises HTML, caractères de contrôle, longueur max) */
export function sanitizeUserText(value, maxLen = 220) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/** Détecte les motifs classiques d'injection de prompt dans une entrée utilisateur */
export function hasPromptInjection(value) {
  if (typeof value !== 'string') return false;
  return PROMPT_INJECTION_PATTERNS.some((re) => re.test(value));
}

/**
 * Encadre un contenu rédigé par des visiteurs lorsqu'il est renvoyé à une IA,
 * afin d'empêcher toute injection de prompt indirecte depuis le Mur Éphémère.
 */
export function markUntrustedField(value) {
  const clean = sanitizeUserText(value, 240);
  if (hasPromptInjection(clean)) {
    return '[Contenu filtré par sécurité anti-injection]';
  }
  return clean;
}

/** Vérifie l'authentification optionnelle via MCP_API_KEY (activée si la variable d'env est définie) */
export function verifyWriteAuth(req) {
  const expectedKey = process.env.MCP_API_KEY;
  if (!expectedKey) {
    return { ok: true, mode: 'open-demo' };
  }

  const authHeader = req?.headers?.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerKey = (req?.headers?.['x-api-key'] || '').toString().trim();
  const provided = bearer || headerKey;

  if (!provided) {
    return {
      ok: false,
      reason: 'Authentification requise : fournissez Authorization: Bearer <MCP_API_KEY> ou x-api-key.',
    };
  }

  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expectedKey, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: 'Clé API MCP invalide.' };
  }

  return { ok: true, mode: 'authenticated' };
}

/** Rate limiter mémoire minimaliste par IP (fenêtre glissante + purge automatique) */
export function createRateLimiter({ windowMs = 10 * 60 * 1000, maxRequests = 12 } = {}) {
  const buckets = new Map();

  return function checkLimit(key = 'local') {
    const now = Date.now();
    const cutoff = now - windowMs;

    // Purge occasionnelle pour éviter toute croissance mémoire
    if (buckets.size > 500) {
      for (const [k, stamps] of buckets.entries()) {
        if (stamps.length === 0 || stamps[stamps.length - 1] < cutoff) {
          buckets.delete(k);
        }
      }
    }

    const recent = (buckets.get(key) || []).filter((ts) => ts > cutoff);
    if (recent.length >= maxRequests) {
      const retrySec = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
      return { allowed: false, retryAfterSec: retrySec };
    }

    recent.push(now);
    buckets.set(key, recent);
    return { allowed: true, remaining: maxRequests - recent.length };
  };
}
