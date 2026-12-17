// GET /api/images/<id>.<ext>: a imagem, aberta sem senha (o middleware deixa
// passar). Quem tem o link vê; o id aleatório não dá pra adivinhar.
import { contentTypeOf, readImage } from "../_lib/images.js";
import { errorJson } from "../_lib/http.js";

export async function GET(request: Request): Promise<Response> {
  const file = decodeURIComponent(new URL(request.url).pathname.split("/").pop() ?? "");
  // readImage confere o formato (id.ext) antes de ir ao Blob.
  const stream = await readImage(file);
  if (!stream) return errorJson("Imagem não encontrada.", 404);
  return new Response(stream, {
    headers: {
      "content-type": contentTypeOf(file),
      // O conteúdo de um id nunca muda: pode guardar pra sempre.
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
