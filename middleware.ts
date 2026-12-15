// Senha no site inteiro (Basic Auth), igual ao studio.kolden.app.br. Agentes e
// LLMs passam com a chave (Bearer FUNNELY_API_KEY). Sem BASIC_AUTH_PASSWORD
// definida, o site fica aberto como antes e só a API exige credencial.
import { next } from "@vercel/functions/middleware";
import { BASIC_REALM, checkAuth, isPublicRequest } from "./api/_lib/auth.js";

export const config = { matcher: "/:path*" };

export default function middleware(request: Request): Response {
  if (!process.env.BASIC_AUTH_PASSWORD) return next();
  // Imagem das notas é link público; o envio assinado confere a própria assinatura.
  if (isPublicRequest(request.method, new URL(request.url).pathname)) return next();
  const result = checkAuth(request.headers.get("authorization"), process.env);
  if (result === "ok") return next();
  return new Response("Funnely: precisa de usuário e senha.", {
    status: 401,
    headers: { "www-authenticate": `Basic realm="${BASIC_REALM}", charset="UTF-8"` },
  });
}
