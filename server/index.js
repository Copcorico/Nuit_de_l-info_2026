import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createMuseumMcpServer } from './mcpCore.js';
import {
  getEphemeralEntries,
  addEphemeralEntry,
  deleteEphemeralEntry,
  registerSseClient,
  getConnectedClientCount,
} from './ephemeralStore.js';
import {
  sanitizeUserText,
  hasPromptInjection,
  verifyWriteAuth,
  createRateLimiter,
} from './security.js';
import { DOMAINS } from '../src/data/domains.js';

/**
 * Serveur unifié du Musée des Réussites de l'Humanité (2006–2046) :
 * - Sert le site Vite compilé (dist/) sur /
 * - Expose l'API temps réel du Mur Éphémère (/api/ephemeral) + flux SSE (/api/events)
 * - Expose le serveur MCP officiel en transport Streamable HTTP sur /mcp
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT) || 3000;
const VALID_DOMAIN_IDS = new Set(DOMAINS.map((d) => d.id));
const checkWebPostLimit = createRateLimiter({ windowMs: 10 * 60 * 1000, maxRequests: 15 });

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));

// CORS propre pour permettre à tout client MCP HTTP (Claude, Cursor, MCP Inspector) de se connecter
app.use('/mcp', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key, Mcp-Session-Id, MCP-Protocol-Version');
  res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

// =========================================================================
// 1. Santé & diagnostic (Render health check)
// =========================================================================
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'musee-humanite-2046-mcp',
    mcpEndpoint: '/mcp',
    transport: 'streamable-http-stateless',
    authMode: process.env.MCP_API_KEY ? 'bearer-required-for-writes' : 'open-demo',
    connectedBrowsers: getConnectedClientCount(),
    ephemeralCount: getEphemeralEntries().length,
  });
});

// =========================================================================
// 2. Pont temps réel SSE & API du Mur Éphémère (Site 3D ⇄ Serveur MCP)
// =========================================================================
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, ephemeralCount: getEphemeralEntries().length })}\n\n`);

  const unsubscribe = registerSseClient(res);
  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch {
      clearInterval(heartbeat);
      unsubscribe();
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    unsubscribe();
  });
});

app.get('/api/ephemeral', (_req, res) => {
  res.json({ entries: getEphemeralEntries() });
});

app.post('/api/ephemeral', (req, res) => {
  const ip = req.ip || 'unknown';
  const limit = checkWebPostLimit(ip);
  if (!limit.allowed) {
    res.status(429).json({ error: `Trop de soumissions. Réessayez dans ${limit.retryAfterSec}s.` });
    return;
  }

  const title = sanitizeUserText(req.body?.title, 70);
  const author = sanitizeUserText(req.body?.author || 'Visiteur', 40);
  const innovation = sanitizeUserText(req.body?.innovation, 220);
  const year = Math.min(2046, Math.max(2027, Math.round(Number(req.body?.year) || 2036)));
  const domainId = VALID_DOMAIN_IDS.has(req.body?.domainId) ? req.body.domainId : 'informatique';

  if (title.length < 3 || innovation.length < 5) {
    res.status(400).json({ error: 'Titre (≥3 car.) et description (≥5 car.) requis.' });
    return;
  }
  if (hasPromptInjection(title) || hasPromptInjection(author) || hasPromptInjection(innovation)) {
    res.status(400).json({ error: 'Contenu bloqué par le filtre de sécurité.' });
    return;
  }

  const created = addEphemeralEntry({ title, year, domainId, author, innovation, source: 'web' });
  res.status(201).json({ entry: created, entries: getEphemeralEntries() });
});

app.delete('/api/ephemeral/:id', (req, res) => {
  const deleted = deleteEphemeralEntry(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Entrée introuvable ou protégée.' });
    return;
  }
  res.json({ ok: true, entries: getEphemeralEntries() });
});

// =========================================================================
// 3. Endpoint MCP officiel — Transport Streamable HTTP (stateless)
// =========================================================================
app.post('/mcp', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  const writeAuth = verifyWriteAuth(req);
  const server = createMuseumMcpServer({ clientIp, writeAuth });

  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);

    res.on('close', () => {
      transport.close().catch(() => {});
      server.close().catch(() => {});
    });
  } catch (err) {
    console.error('[MCP HTTP Error]', err);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        error: { code: -32603, message: 'Erreur interne du serveur MCP.' },
        id: null,
      });
    }
  }
});

// Réponses conformes MCP Streamable HTTP stateless sur GET/DELETE /mcp
app.get('/mcp', (_req, res) => {
  res.status(405).json({
    jsonrpc: '2.0',
    error: { code: -32000, message: 'Ce serveur MCP fonctionne en mode Streamable HTTP stateless : utilisez POST /mcp.' },
    id: null,
  });
});

app.delete('/mcp', (_req, res) => {
  res.status(405).json({
    jsonrpc: '2.0',
    error: { code: -32000, message: 'Mode stateless : aucune session persistante à fermer.' },
    id: null,
  });
});

// =========================================================================
// 4. Service du site Vite compilé (dist/)
// =========================================================================
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, { maxAge: '1h' }));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.status(200).send(
      'Serveur MCP prêt sur POST /mcp. Lancez "npm run build" pour servir le musée 3D depuis dist/.'
    );
  });
}

app.listen(PORT, () => {
  console.log(`🏛️  Musée 2006–2046 + Serveur MCP actif sur http://localhost:${PORT}`);
  console.log(`🔌 Endpoint MCP (Streamable HTTP) : http://localhost:${PORT}/mcp`);
  console.log(`🩺 Health check : http://localhost:${PORT}/health`);
});
