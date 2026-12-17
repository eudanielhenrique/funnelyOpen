// POST /api/images: envia uma imagem (corpo = o arquivo). Precisa da senha do
// site ou da chave da API. Devolve { path, url }: `path` vai na primeira linha
// de uma nota pra ela mostrar a imagem; `url` é o link público completo.
import { ImageError, imagePath, readBody, saveImage } from "../_lib/images.js";
import { errorJson, guard, json } from "../_lib/http.js";

export async function POST(request: Request): Promise<Response> {
  const denied = guard(request);
  if (denied) return denied;
  try {
    const file = await saveImage(await readBody(request));
    const path = imagePath(file);
    return json({ path, url: `${new URL(request.url).origin}${path}` }, 201);
  } catch (err) {
    if (err instanceof ImageError) return errorJson(err.message, err.status);
    throw err;
  }
}
