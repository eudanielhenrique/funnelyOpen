// Camada de persistência do server MCP: cada board é um arquivo JSON em
// ~/.funnely/boards/<id>.json, no MESMO formato que Toolbar.tsx exporta/importa
// (FunnelFile). O app web lê essa mesma pasta via File System Access API
// (ver src/lib/folderSync.ts) — os dois lados falam o formato de arquivo, não uma
// API em rede, então não tem servidor HTTP nem porta nova pra abrir.
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";

export interface StepNodeData {
  category: "source" | "page" | "action" | "ai" | "social";
  itemId: string;
  label: string;
  notes: string;
  url: string;
}

export interface StepNodeRecord {
  id: string;
  type: "step";
  position: { x: number; y: number };
  data: StepNodeData;
}

export type AreaColor = "blue" | "green" | "amber" | "rose" | "violet" | "slate";

/** Área (frame) com título e cor, atrás das etapas. Tamanho em width/height. */
export interface AreaNodeRecord {
  id: string;
  type: "area";
  position: { x: number; y: number };
  width: number;
  height: number;
  data: { title: string; color: AreaColor };
}

/** Texto solto no canvas. */
export interface NoteNodeRecord {
  id: string;
  type: "note";
  position: { x: number; y: number };
  data: { text: string };
}

export type NodeRecord = StepNodeRecord | AreaNodeRecord | NoteNodeRecord;

export function isStepRecord(n: NodeRecord): n is StepNodeRecord {
  return n.type !== "area" && n.type !== "note";
}

export interface EdgeRecord {
  id: string;
  source: string;
  target: string;
}

export interface FunnelBoard {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  nodes: NodeRecord[];
  edges: EdgeRecord[];
  viewport: { x: number; y: number; zoom: number } | null;
}

// Versão 2 trouxe áreas e notas; a 1 (só etapas) continua sendo lida igual.
const FILE_VERSION = 2;

interface FunnelFile {
  format: "funnely-board";
  version: 1 | 2;
  board: FunnelBoard;
}

export function boardsDir(): string {
  return join(homedir(), ".funnely", "boards");
}

async function ensureDir(): Promise<void> {
  await mkdir(boardsDir(), { recursive: true });
}

function filePath(id: string): string {
  return join(boardsDir(), `${id}.json`);
}

export async function listBoards(): Promise<FunnelBoard[]> {
  await ensureDir();
  const files = (await readdir(boardsDir())).filter((f) => f.endsWith(".json"));
  const boards: FunnelBoard[] = [];
  for (const file of files) {
    try {
      const raw = await readFile(join(boardsDir(), file), "utf8");
      const parsed = JSON.parse(raw) as FunnelFile;
      if (parsed?.format === "funnely-board" && parsed.board) boards.push(parsed.board);
    } catch {
      // arquivo corrompido/não é um board — ignora em vez de derrubar o server
    }
  }
  return boards.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function readBoard(id: string): Promise<FunnelBoard | null> {
  try {
    const raw = await readFile(filePath(id), "utf8");
    const parsed = JSON.parse(raw) as FunnelFile;
    return parsed.board;
  } catch {
    return null;
  }
}

export async function writeBoard(board: FunnelBoard): Promise<void> {
  await ensureDir();
  const file: FunnelFile = { format: "funnely-board", version: FILE_VERSION, board };
  await writeFile(filePath(board.id), JSON.stringify(file, null, 2), "utf8");
}

export async function deleteBoard(id: string): Promise<boolean> {
  try {
    await rm(filePath(id));
    return true;
  } catch {
    return false;
  }
}

export function makeId(): string {
  return randomUUID();
}

export function emptyBoard(name: string): FunnelBoard {
  const now = new Date().toISOString();
  return {
    id: makeId(),
    name,
    createdAt: now,
    updatedAt: now,
    nodes: [],
    edges: [],
    viewport: null,
  };
}
