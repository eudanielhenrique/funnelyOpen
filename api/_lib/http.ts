import { checkAuth, BASIC_REALM } from "./auth.js";

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export function errorJson(message: string, status: number): Response {
  return json({ error: message }, status);
}

/** Barra quem não tem senha nem chave. Devolve a resposta de erro, ou null se pode seguir. */
export function guard(request: Request): Response | null {
  const result = checkAuth(request.headers.get("authorization"), process.env);
  if (result === "ok") return null;
  if (result === "not-configured") {
    return errorJson(
      "Armazenamento no servidor ainda não configurado: defina BASIC_AUTH_PASSWORD e FUNNELY_API_KEY na Vercel.",
      503,
    );
  }
  return new Response(JSON.stringify({ error: "Senha ou chave inválida." }), {
    status: 401,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "www-authenticate": `Basic realm="${BASIC_REALM}", charset="UTF-8"`,
    },
  });
}

const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;

/** Último pedaço do caminho (/api/boards/<id>), validado. */
export function idFromUrl(request: Request): string | null {
  const last = new URL(request.url).pathname.split("/").filter(Boolean).pop() ?? "";
  const id = decodeURIComponent(last).replace(/\.(json|md)$/, "");
  return ID_PATTERN.test(id) ? id : null;
}
