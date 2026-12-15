// PUT /api/images/upload/<token>: envio por link assinado, criado pela
// ferramenta create_image_upload do MCP. Serve pra agente que tem o arquivo
// em disco e não tem a chave da API: vale 15 minutos e não pede senha.
// curl -X PUT --data-binary @print.png "https://funnel.kolden.app.br/api/images/upload/<token>"
import { ImageError, imagePath, readBody, saveImage, verifyUploadToken } from "../../_lib/images.js";
import { errorJson, json } from "../../_lib/http.js";

export async function PUT(request: Request): Promise<Response> {
  const secret = process.env.FUNNELY_API_KEY;
  if (!secret) return errorJson("Envio de imagem não configurado no servidor.", 503);
  const token = decodeURIComponent(new URL(request.url).pathname.split("/").pop() ?? "");
  const id = verifyUploadToken(token, secret);
  if (!id) return errorJson("Link de envio inválido ou vencido. Peça outro com create_image_upload.", 403);
  try {
    const file = await saveImage(await readBody(request), id);
    const path = imagePath(file);
    return json({ path, url: `${new URL(request.url).origin}${path}` }, 201);
  } catch (err) {
    if (err instanceof ImageError) return errorJson(err.message, err.status);
    throw err;
  }
}

export const POST = PUT;
