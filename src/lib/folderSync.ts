// Ponte entre o board da store e a pasta em disco (~/.funnely/boards) que o
// server MCP também lê/escreve. Dois backends:
//
// - Navegador: File System Access API (Chrome/Edge only), usuário escolhe a
//   pasta uma vez via picker nativo, permissão guardada no IndexedDB.
// - Desktop (Tauri): acesso nativo direto a ~/.funnely/boards, sem picker —
//   já nasce conectado, é a mesma convenção que o server MCP usa.
//
// `FolderHandle` é opaco pro resto do app: um FileSystemDirectoryHandle no
// navegador, uma string (caminho absoluto) no desktop.
import { isTauri } from "@tauri-apps/api/core";
import { homeDir, join } from "@tauri-apps/api/path";
import * as fs from "@tauri-apps/plugin-fs";
import { FUNNEL_FILE_VERSION, type FunnelBoard, type FunnelFile } from "../types/funnel";
import { clearFolderHandle, loadFolderHandle, saveFolderHandle } from "./handleDb";

export type FolderHandle = FileSystemDirectoryHandle | string;

const TAURI = isTauri();

export function isFolderSyncSupported(): boolean {
  return TAURI || (typeof window !== "undefined" && "showDirectoryPicker" in window);
}

async function tauriBoardsDir(): Promise<string> {
  const dir = await join(await homeDir(), ".funnely", "boards");
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

export async function pickFolder(): Promise<FolderHandle> {
  if (TAURI) return tauriBoardsDir();
  const handle = await window.showDirectoryPicker({ id: "funnely-boards", mode: "readwrite" });
  await saveFolderHandle(handle);
  return handle;
}

export async function restoreFolder(): Promise<FolderHandle | null> {
  if (TAURI) return tauriBoardsDir();
  return loadFolderHandle();
}

export async function forgetFolder(): Promise<void> {
  if (TAURI) return; // não tem o que esquecer — é sempre a mesma pasta
  await clearFolderHandle();
}

/** Nome pra mostrar na UI — no desktop é o caminho, no navegador o nome da pasta. */
export function folderLabel(handle: FolderHandle): string {
  return typeof handle === "string" ? handle : handle.name;
}

export async function hasReadWritePermission(handle: FolderHandle): Promise<boolean> {
  if (typeof handle === "string") return true; // Tauri: acesso nativo, sem prompt
  return (await handle.queryPermission({ mode: "readwrite" })) === "granted";
}

/** No navegador só funciona chamado a partir de um gesto do usuário (clique). */
export async function requestReadWritePermission(handle: FolderHandle): Promise<boolean> {
  if (typeof handle === "string") return true;
  return (await handle.requestPermission({ mode: "readwrite" })) === "granted";
}

function parseBoardFile(raw: string): FunnelBoard | null {
  try {
    const parsed = JSON.parse(raw) as FunnelFile;
    return parsed?.format === "funnely-board" && parsed.board ? parsed.board : null;
  } catch {
    return null; // arquivo corrompido ou não é um board nosso
  }
}

export async function readBoardsFromFolder(handle: FolderHandle): Promise<FunnelBoard[]> {
  if (typeof handle === "string") {
    const entries = await fs.readDir(handle);
    const boards: FunnelBoard[] = [];
    for (const entry of entries) {
      if (!entry.isFile || !entry.name.endsWith(".json")) continue;
      const raw = await fs.readTextFile(await join(handle, entry.name));
      const board = parseBoardFile(raw);
      if (board) boards.push(board);
    }
    return boards;
  }

  const boards: FunnelBoard[] = [];
  for await (const [name, entry] of handle.entries()) {
    if (entry.kind !== "file" || !name.endsWith(".json")) continue;
    const file = await (entry as FileSystemFileHandle).getFile();
    const board = parseBoardFile(await file.text());
    if (board) boards.push(board);
  }
  return boards;
}

export async function writeBoardToFolder(handle: FolderHandle, board: FunnelBoard): Promise<void> {
  const file: FunnelFile = { format: "funnely-board", version: FUNNEL_FILE_VERSION, board };
  const json = JSON.stringify(file, null, 2);

  if (typeof handle === "string") {
    await fs.writeTextFile(await join(handle, `${board.id}.json`), json);
    return;
  }

  const fileHandle = await handle.getFileHandle(`${board.id}.json`, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(json);
  await writable.close();
}

export async function removeBoardFromFolder(handle: FolderHandle, boardId: string): Promise<void> {
  try {
    if (typeof handle === "string") {
      await fs.remove(await join(handle, `${boardId}.json`));
    } else {
      await handle.removeEntry(`${boardId}.json`);
    }
  } catch {
    // já não existia — tudo bem
  }
}
