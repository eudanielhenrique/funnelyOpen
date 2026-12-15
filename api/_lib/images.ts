// Imagens das notas (prints, mockups). Ficam no mesmo Vercel Blob privado dos
// funis, em funnely/images/<id>.<ext>, e o site serve cada uma num link
// público sem senha (/api/images/<id>.<ext>): quem tem o link vê, mas o id é
// aleatório, então ninguém adivinha nem lista. Só imagem rasterizada entra
// (png, jpg, webp, gif), conferida pelos primeiros bytes do arquivo: SVG fica
// de fora porque pode carregar script.
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { get, put } from "@vercel/blob";

const PREFIX = "funnely/images/";
/** O limite de corpo das funções da Vercel é 4,5 MB. */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
/** Quanto tempo o link de envio vale. */
export const UPLOAD_TTL_MS = 15 * 60 * 1000;

const TYPES = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
} as const;
export type ImageExt = keyof typeof TYPES;

const FILE = /^([A-Za-z0-9_-]{8,100})\.(png|jpg|webp|gif)$/;
const ID = /^[A-Za-z0-9_-]{8,100}$/;

export const isImageFile = (file: string) => FILE.test(file);
export const imagePath = (file: string) => `/api/images/${file}`;
export const contentTypeOf = (file: string) => TYPES[file.split(".").pop() as ImageExt];

/** Tipo pelos primeiros bytes, não pelo nome nem pelo cabeçalho de quem mandou. */
export function sniffImage(bytes: Uint8Array): ImageExt | null {
  const b = bytes;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "gif";
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

export class ImageError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

/** Confere tamanho e tipo e grava. Devolve o nome do arquivo (id.ext). */
export async function saveImage(bytes: Uint8Array, id: string = randomUUID()): Promise<string> {
  if (!ID.test(id)) throw new ImageError("Id de imagem inválido.");
  if (bytes.byteLength === 0) throw new ImageError("Arquivo vazio.");
  if (bytes.byteLength > MAX_IMAGE_BYTES) {
    throw new ImageError("Imagem maior que 4 MB. Reduza ou salve em JPG/WebP.", 413);
  }
  const ext = sniffImage(bytes);
  if (!ext) throw new ImageError("Só aceito PNG, JPG, WebP ou GIF.", 415);
  const file = `${id}.${ext}`;
  await put(`${PREFIX}${file}`, Buffer.from(bytes), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: TYPES[ext],
  });
  return file;
}

export async function readImage(file: string): Promise<ReadableStream | null> {
  if (!isImageFile(file)) return null;
  const result = await get(`${PREFIX}${file}`, { access: "private" });
  if (!result || result.statusCode !== 200) return null;
  return result.stream;
}

/** Lê o corpo de um envio com limite de tamanho. */
export async function readBody(request: Request): Promise<Uint8Array> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_IMAGE_BYTES) throw new ImageError("Imagem maior que 4 MB.", 413);
  return new Uint8Array(await request.arrayBuffer());
}

// ---------- Link de envio assinado (pra agente sem a chave da API) ----------

function sign(id: string, exp: number, secret: string): string {
  return createHmac("sha256", secret).update(`${id}.${exp}`).digest("base64url");
}

/** Token do link de envio: id da imagem, validade e assinatura com a chave do site. */
export function createUploadToken(secret: string, now = Date.now()): { token: string; id: string; expiresAt: string } {
  const id = randomUUID();
  const exp = now + UPLOAD_TTL_MS;
  return { token: `${id}.${exp}.${sign(id, exp, secret)}`, id, expiresAt: new Date(exp).toISOString() };
}

/** Id da imagem se o token é deste site e ainda vale; null se não. */
export function verifyUploadToken(token: string, secret: string, now = Date.now()): string | null {
  const [id = "", expRaw = "", sig = ""] = token.split(".");
  const exp = Number(expRaw);
  if (!ID.test(id) || !Number.isFinite(exp) || exp < now) return null;
  const expected = Buffer.from(sign(id, exp, secret));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given) ? id : null;
}

// ---------- Trazer imagem de outro lugar (MCP) ----------

const PRIVATE_HOST =
  /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[?::1\]?$|\[?f[cd])/i;

/**
 * Aceita: o endereço de uma imagem já enviada (/api/images/...), um link
 * https público (é copiado pra cá, pra não quebrar se o original sumir) ou
 * um data: base64. Devolve o nome do arquivo guardado.
 */
export async function importImage(source: string): Promise<string> {
  const s = source.trim();

  const own = s.match(/(?:^|\/api\/images\/)([A-Za-z0-9_-]{8,100}\.(?:png|jpg|webp|gif))$/);
  if (own && (s.startsWith("/api/images/") || /^https:\/\/[^/]+\/api\/images\//.test(s))) {
    const file = own[1]!;
    if (!(await readImage(file))) throw new ImageError(`Imagem ${file} não encontrada.`, 404);
    return file;
  }

  const data = s.match(/^data:image\/[a-z+.-]+;base64,(.+)$/i);
  if (data) return saveImage(new Uint8Array(Buffer.from(data[1]!, "base64")));

  if (/^https:\/\//i.test(s)) {
    const url = new URL(s);
    if (PRIVATE_HOST.test(url.hostname)) throw new ImageError("Endereço não permitido.");
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new ImageError(`Não consegui baixar a imagem (${res.status}).`);
    if (Number(res.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES) {
      throw new ImageError("Imagem maior que 4 MB.", 413);
    }
    return saveImage(new Uint8Array(await res.arrayBuffer()));
  }

  throw new ImageError(
    "Imagem precisa ser o endereço devolvido pelo envio (/api/images/...), um link https ou data:image/...;base64.",
  );
}
