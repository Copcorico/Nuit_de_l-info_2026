#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createMuseumMcpServer } from './mcpCore.js';

/**
 * Point d'entrée MCP en transport stdio (pour branchement local direct
 * depuis Claude Desktop, Claude Code ou Cursor sans démarrer de serveur HTTP).
 */
const server = createMuseumMcpServer({
  clientIp: 'stdio-local',
  writeAuth: { ok: true, mode: 'stdio-local' },
});

const transport = new StdioServerTransport();
await server.connect(transport);
