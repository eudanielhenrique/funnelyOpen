// Acesso ao Funnely no servidor. Duas portas, nenhuma com valor no código:
// - Basic Auth (BASIC_AUTH_USER / BASIC_AUTH_PASSWORD): você no navegador.
//   O navegador reaproveita a senha nas chamadas da API do próprio app.
// - Bearer (FUNNELY_API_KEY): LLMs e agentes (MCP remoto, link de leitura).
//   Dá pra trocar a chave sem mexer na sua senha.
// Sem nenhuma das duas configurada, a API fica fechada (503) e o site segue
// funcionando só com o navegador, como antes.
//
// Sem import de propósito: lido pelo middleware (Edge) e pelas funções (Node).

export interface AuthEnv {
  BASIC_AUTH_USER?: string | undefined;
  BASIC_AUTH_PASSWORD?: string | undefined;
  FUNNELY_API_KEY?: string | undefined;
}

export type AuthResult = "ok" | "unauthorized" | "not-configured";

export const BASIC_REALM = "Funnely";

/** Compara sem sair cedo, pra não vazar pelo tempo de resposta quantos caracteres batem. */
function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function decodeBasic(value: string): { user: string; password: string } | null {
  try {
    const decoded = atob(value);
    const i = decoded.indexOf(":");
    if (i < 0) return null;
    return { user: decoded.slice(0, i), password: decoded.slice(i + 1) };
  } catch {
    return null;
  }
}

export function isAuthConfigured(env: AuthEnv): boolean {
  return Boolean(env.BASIC_AUTH_PASSWORD || env.FUNNELY_API_KEY);
}

export function checkAuth(authorization: string | null | undefined, env: AuthEnv): AuthResult {
  if (!isAuthConfigured(env)) return "not-configured";
  if (!authorization) return "unauthorized";
  const [scheme, value = ""] = authorization.split(" ", 2) as [string, string?];

  if (scheme.toLowerCase() === "bearer" && env.FUNNELY_API_KEY) {
    return safeEqual(value.trim(), env.FUNNELY_API_KEY) ? "ok" : "unauthorized";
  }
  if (scheme.toLowerCase() === "basic" && env.BASIC_AUTH_PASSWORD) {
    const creds = decodeBasic(value.trim());
    if (!creds) return "unauthorized";
    const user = env.BASIC_AUTH_USER || "kolden";
    const okUser = safeEqual(creds.user, user);
    const okPassword = safeEqual(creds.password, env.BASIC_AUTH_PASSWORD);
    return okUser && okPassword ? "ok" : "unauthorized";
  }
  return "unauthorized";
}

/** Imagem das notas: link público, sem senha (o id aleatório é o segredo). */
const PUBLIC_IMAGE = /^\/api\/images\/[A-Za-z0-9_-]{8,100}\.(?:png|jpg|webp|gif)$/;
/** Envio por link assinado: a própria função confere a assinatura. */
const SIGNED_UPLOAD = /^\/api\/images\/upload\/[^/]+$/;

/** Caminhos que o middleware deixa passar sem senha nem chave. */
export function isPublicRequest(method: string, pathname: string): boolean {
  const m = method.toUpperCase();
  if ((m === "GET" || m === "HEAD") && PUBLIC_IMAGE.test(pathname)) return true;
  return (m === "PUT" || m === "POST") && SIGNED_UPLOAD.test(pathname);
}
