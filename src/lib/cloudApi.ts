// Cliente da API de funis do próprio site (/api/boards). O navegador já manda
// a senha do site (Basic Auth) sozinho em toda chamada pro mesmo endereço.
import type { FunnelBoard } from "../types/funnel";
import { asFolders, type BoardFolder } from "../../shared/boardFolders";
import type { RemoteSummary, Tombstone } from "./cloudSync";

export type CloudProbe =
  | { kind: "ok"; boards: RemoteSummary[]; deleted: Tombstone[] }
  /** not-configured: o site está sem senha/chave (API desligada). unavailable: sem API (ex: `npm run dev`). */
  | { kind: "off"; reason: "not-configured" | "unauthorized" | "unavailable" };

const BASE = "/api/boards";

function isJson(res: Response) {
  return (res.headers.get("content-type") ?? "").includes("application/json");
}

export async function listCloud(): Promise<CloudProbe> {
  let res: Response;
  try {
    res = await fetch(BASE, { cache: "no-store", credentials: "same-origin" });
  } catch {
    return { kind: "off", reason: "unavailable" };
  }
  if (res.status === 503) return { kind: "off", reason: "not-configured" };
  if (res.status === 401) return { kind: "off", reason: "unauthorized" };
  if (!res.ok || !isJson(res)) return { kind: "off", reason: "unavailable" };
  const body = (await res.json()) as { boards?: RemoteSummary[]; deleted?: Tombstone[] };
  return { kind: "ok", boards: body.boards ?? [], deleted: body.deleted ?? [] };
}

export async function getCloudBoard(id: string): Promise<FunnelBoard | null> {
  const res = await fetch(`${BASE}/${encodeURIComponent(id)}`, {
    cache: "no-store",
    credentials: "same-origin",
  });
  if (!res.ok || !isJson(res)) return null;
  const body = (await res.json()) as { board?: FunnelBoard };
  return body.board ?? null;
}

export async function putCloudBoard(board: FunnelBoard, keepalive = false): Promise<void> {
  const res = await fetch(`${BASE}/${encodeURIComponent(board.id)}`, {
    method: "PUT",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ format: "funnely-board", version: 2, board }),
    keepalive,
  });
  if (!res.ok) throw new Error(`Falha ao salvar "${board.name}" no servidor (${res.status}).`);
}

export async function deleteCloudBoard(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (!res.ok) throw new Error(`Falha ao apagar o funil no servidor (${res.status}).`);
}

const FOLDERS = "/api/folders";

/** Pastas salvas no servidor (com lápides). null = não deu pra ler. */
export async function getCloudFolders(): Promise<BoardFolder[] | null> {
  const res = await fetch(FOLDERS, { cache: "no-store", credentials: "same-origin" });
  if (!res.ok || !isJson(res)) return null;
  return asFolders(await res.json());
}

/** Manda as pastas daqui; o servidor junta com as dele e devolve o resultado. */
export async function putCloudFolders(
  folders: readonly BoardFolder[],
  keepalive = false,
): Promise<BoardFolder[]> {
  const res = await fetch(FOLDERS, {
    method: "PUT",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ folders }),
    keepalive,
  });
  if (!res.ok || !isJson(res)) throw new Error(`Falha ao salvar as pastas no servidor (${res.status}).`);
  return asFolders(await res.json()) ?? [...folders];
}

/** Link do funil em Markdown, pra colar numa LLM que tenha a chave da API. */
export function cloudMarkdownUrl(id: string): string {
  return `${window.location.origin}${BASE}/${encodeURIComponent(id)}?format=md`;
}
