#!/usr/bin/env node
// Server MCP local do Funnely: deixa um agente listar o catálogo de etapas,
// criar funis, adicionar nós e conectá-los — escrevendo nos mesmos arquivos
// JSON (~/.funnely/boards/*.json) que o app web lê via File System Access API.
// Rodar: `npm run mcp` (Node executa .ts nativo, sem build step).
//
// As ferramentas são as mesmas do MCP remoto (/api/mcp),
// em shared/boardTools.ts; aqui só muda onde os funis ficam.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { boardToMarkdown } from "../shared/boardMarkdown.ts";
import { registerBoardTools, type ToolBoard } from "../shared/boardTools.ts";
import { CATALOG_IDS } from "./catalogIds.ts";
import { boardsDir, deleteBoard, listBoards, makeId, readBoard, writeBoard, type FunnelBoard } from "./store.ts";

const server = new McpServer({ name: "funnely", version: "0.2.0" });

const describe = (category: string, itemId: string) =>
  CATALOG_IDS.find((i) => i.category === category && i.id === itemId);

registerBoardTools(server, {
  store: {
    listBoards: async () => (await listBoards()) as ToolBoard[],
    readBoard: async (id) => (await readBoard(id)) as ToolBoard | null,
    writeBoard: (board) => writeBoard(board as FunnelBoard),
    deleteBoard,
  },
  catalog: CATALOG_IDS,
  makeId,
  where: boardsDir(),
  toMarkdown: (board) => boardToMarkdown(board, describe),
});

const transport = new StdioServerTransport();
await server.connect(transport);
process.stderr.write(`Funnely MCP server rodando (boards em ${boardsDir()})\n`);
