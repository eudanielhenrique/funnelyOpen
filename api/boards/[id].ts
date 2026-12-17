// /api/boards/<id>
// GET    → o funil em JSON (formato do "Exportar JSON"); ?format=md → Markdown pra LLM
// PUT    → salva o funil (corpo: o board ou o arquivo exportado)
// DELETE → apaga e deixa lápide
import { asBoard, deleteBoard, readBoard, writeBoard } from "../_lib/blobStore.js";
import { toMarkdown } from "../_lib/catalog.js";
import { errorJson, guard, idFromUrl, json } from "../_lib/http.js";

export async function GET(request: Request): Promise<Response> {
  const denied = guard(request);
  if (denied) return denied;
  const id = idFromUrl(request);
  if (!id) return errorJson("Id de funil inválido.", 400);
  const board = await readBoard(id);
  if (!board) return errorJson("Funil não encontrado.", 404);

  const url = new URL(request.url);
  const wantsMd =
    url.searchParams.get("format") === "md" ||
    url.pathname.endsWith(".md") ||
    (request.headers.get("accept") ?? "").includes("text/markdown");
  if (wantsMd) {
    return new Response(toMarkdown(board), {
      headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return json({ format: "funnely-board", version: 2, board });
}

export async function PUT(request: Request): Promise<Response> {
  const denied = guard(request);
  if (denied) return denied;
  const id = idFromUrl(request);
  if (!id) return errorJson("Id de funil inválido.", 400);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorJson("Corpo não é JSON.", 400);
  }
  const board = asBoard(body, id);
  if (!board) return errorJson("Funil inválido: precisa de id igual ao da URL, name, updatedAt, nodes e edges.", 400);
  await writeBoard(board);
  return json({ ok: true, id, updatedAt: board.updatedAt });
}

export async function DELETE(request: Request): Promise<Response> {
  const denied = guard(request);
  if (denied) return denied;
  const id = idFromUrl(request);
  if (!id) return errorJson("Id de funil inválido.", 400);
  const existed = await deleteBoard(id);
  return json({ ok: true, existed });
}
