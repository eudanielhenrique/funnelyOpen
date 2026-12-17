// /api/folders: pastas da tela inicial (projetos), com subpastas.
// GET → { folders } (inclui as lápides, `deletedAt`, das pastas apagadas)
// PUT → { folders } recebido é juntado com o salvo (vence a edição mais nova
//       de cada pasta); devolve a lista juntada, que o app adota.
import { readFolders, saveFolders } from "./_lib/blobStore.js";
import { errorJson, guard, json } from "./_lib/http.js";
import { asFolders } from "../shared/boardFolders.js";

export async function GET(request: Request): Promise<Response> {
  const denied = guard(request);
  if (denied) return denied;
  return json({ folders: await readFolders() });
}

export async function PUT(request: Request): Promise<Response> {
  const denied = guard(request);
  if (denied) return denied;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorJson("Corpo não é JSON.", 400);
  }
  const folders = asFolders(body);
  if (!folders) return errorJson("Lista de pastas inválida: cada uma precisa de id, name e updatedAt.", 400);
  return json({ folders: await saveFolders(folders) });
}
