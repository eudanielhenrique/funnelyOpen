// Print colado ou arrastado no canvas vira nota com imagem: o arquivo é
// reduzido aqui no navegador (WebP, até 1600 px de largura) e enviado pro
// servidor do site (/api/images). Ver api/_lib/images.ts.

/** Largura máxima: ainda nítido com zoom, sem pesar o canvas. */
const MAX_WIDTH = 1600;
const WEBP_QUALITY = 0.85;

export function isImageFile(file: File): boolean {
  return /^image\/(png|jpe?g|webp|gif)$/i.test(file.type);
}

/** Reduz e converte pra WebP. GIF vai como está (perderia a animação). */
export async function prepareImage(file: File): Promise<Blob> {
  if (/gif$/i.test(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_WIDTH / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const webp = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", WEBP_QUALITY),
  );
  // Navegador sem WebP no toBlob devolve PNG ou nada: aí vai o original.
  return webp && webp.type === "image/webp" && webp.size < file.size ? webp : file;
}

/** Envia e devolve o caminho que vai na primeira linha da nota. */
export async function uploadImage(blob: Blob): Promise<string> {
  let res: Response;
  try {
    res = await fetch("/api/images", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": blob.type || "application/octet-stream" },
      body: blob,
    });
  } catch {
    throw new Error("Sem conexão com o servidor do Funnely.");
  }
  const isJson = (res.headers.get("content-type") ?? "").includes("application/json");
  if (!isJson) {
    throw new Error("Imagem só funciona no site publicado (com servidor configurado), que tem onde guardar.");
  }
  const body = (await res.json()) as { path?: string; error?: string };
  if (!res.ok || !body.path) throw new Error(body.error ?? `Falha ao enviar a imagem (${res.status}).`);
  return body.path;
}
