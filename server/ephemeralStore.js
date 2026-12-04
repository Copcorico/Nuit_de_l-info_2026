import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DOMAINS } from '../src/data/domains.js';

/**
 * Magasin partagé du Mur Éphémère Participatif + hub temps réel Server-Sent Events (SSE)
 * reliant le serveur MCP au musée 3D ouvert dans les navigateurs.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'data', 'ephemeral.json');
const MAX_ENTRIES = 30;
const DOMAIN_MAP = new Map(DOMAINS.map((d) => [d.id, d]));

export const DEFAULT_EPHEMERAL_ENTRIES = [
  {
    id: 'seed-1',
    title: 'Les Lampadaires Bioluminescents',
    year: 2036,
    domainId: 'energie',
    domainShort: 'Énergie & Climat',
    accent: '#059669',
    author: 'Collectif Lumière Douce',
    innovation:
      'Des micro-algues marines éclairent les pistes cyclables la nuit sans consommer un watt et en captant du CO₂.',
    userCreated: false,
    source: 'seed',
  },
  {
    id: 'seed-2',
    title: 'La Bibliothèque de Graines Open Source',
    year: 2041,
    domainId: 'quotidien',
    domainShort: 'Quotidien & Insolite',
    accent: '#d97706',
    author: 'Étudiants Nuit de l’Info',
    innovation:
      'Des serres de quartier connectées partagent gratuitement des variétés résistantes à la sécheresse et leurs savoirs de culture.',
    userCreated: false,
    source: 'seed',
  },
  {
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
    source: 'seed',
  },
];

let entries = loadInitialEntries();
const sseClients = new Set();

function loadInitialEntries() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      if (Array.isArray(parsed) && parsed.length > 0) {
        // S'assurer que l'archive seed d'anomalie #1 reste toujours présente
        const ids = new Set(parsed.map((e) => e.id));
        const missingSeeds = DEFAULT_EPHEMERAL_ENTRIES.filter((s) => !ids.has(s.id));
        return [...parsed, ...missingSeeds].slice(0, MAX_ENTRIES);
      }
    }
  } catch {
    // Repli gracieux en mémoire si le système de fichiers est restreint
  }
  return [...DEFAULT_EPHEMERAL_ENTRIES];
}

function persistEntries() {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(entries, null, 2), 'utf8');
  } catch {
    // Ignore sur système de fichiers éphémère/lecture seule
  }
}

export function getEphemeralEntries() {
  return entries;
}

export function addEphemeralEntry({ title, year, domainId, author, innovation, source = 'web' }) {
  const domain = DOMAIN_MAP.get(domainId) || DOMAINS[0];
  const entry = {
    id: `${source}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    year,
    domainId: domain.id,
    domainShort: domain.shortName,
    accent: domain.accent,
    author,
    innovation,
    userCreated: true,
    source,
    createdAt: new Date().toISOString(),
  };

  // Garde les entrées seeds intactes tout en plafonnant le total à MAX_ENTRIES
  const userEntries = [entry, ...entries.filter((e) => e.userCreated)].slice(
    0,
    MAX_ENTRIES - DEFAULT_EPHEMERAL_ENTRIES.length
  );
  const seedEntries = entries.filter((e) => !e.userCreated);
  entries = [...userEntries, ...seedEntries];
  persistEntries();

  broadcastLiveEvent('ephemeral_update', {
    entry,
    entries,
    source,
  });

  return entry;
}

export function deleteEphemeralEntry(id) {
  const existing = entries.find((e) => e.id === id);
  if (!existing || !existing.userCreated) return false;
  entries = entries.filter((e) => e.id !== id);
  persistEntries();
  broadcastLiveEvent('ephemeral_update', { deletedId: id, entries, source: 'delete' });
  return true;
}

export function registerSseClient(res) {
  sseClients.add(res);
  return () => sseClients.delete(res);
}

export function getConnectedClientCount() {
  return sseClients.size;
}

export function broadcastLiveEvent(eventName, payload) {
  if (sseClients.size === 0) return 0;
  const serialized = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  let delivered = 0;
  for (const res of sseClients) {
    try {
      res.write(serialized);
      delivered++;
    } catch {
      sseClients.delete(res);
    }
  }
  return delivered;
}
