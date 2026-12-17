// GET /api/boards: lista os funis salvos no servidor (resumo) e as lápides
// ({ id, deletedAt }) dos apagados, que o app usa pra tirar o funil do navegador.
// Cada funil traz a pasta (projeto) onde está, em `folder` ("Cliente / Campanha").
import { folderLabels, listBoards, tombstones } from "../_lib/blobStore.js";
import { guard, json } from "../_lib/http.js";

export async function GET(request: Request): Promise<Response> {
  const denied = guard(request);
  if (denied) return denied;
  const origin = new URL(request.url).origin;
  const [boards, deleted, labels] = await Promise.all([listBoards(), tombstones(), folderLabels()]);
  return json({
    boards: boards.map((b) => ({
      id: b.id,
      name: b.name,
      updatedAt: b.updatedAt,
      folderId: b.folderId ?? null,
      folder: (b.folderId && labels[b.folderId]) || null,
      steps: b.nodes.filter((n) => n.type !== "area" && n.type !== "note").length,
      edges: b.edges.length,
      markdown: `${origin}/api/boards/${b.id}?format=md`,
      json: `${origin}/api/boards/${b.id}`,
    })),
    deleted,
  });
}
