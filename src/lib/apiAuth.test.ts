// Testa a porta de entrada da API (api/_lib/auth.ts), que roda na Vercel.
import { describe, expect, it } from "vitest";
import { checkAuth } from "../../api/_lib/auth";

const env = { BASIC_AUTH_PASSWORD: "senha-site", FUNNELY_API_KEY: "chave-llm" };
const basic = (user: string, password: string) => `Basic ${btoa(`${user}:${password}`)}`;

describe("checkAuth", () => {
  it("sem senha nem chave configuradas, a API fica desligada", () => {
    expect(checkAuth(basic("admin", "x"), {})).toBe("not-configured");
  });

  it("aceita a senha do site com o usuário padrão admin", () => {
    expect(checkAuth(basic("admin", "senha-site"), env)).toBe("ok");
  });

  it("respeita o usuário configurado", () => {
    const custom = { ...env, BASIC_AUTH_USER: "editor" };
    expect(checkAuth(basic("editor", "senha-site"), custom)).toBe("ok");
    expect(checkAuth(basic("admin", "senha-site"), custom)).toBe("unauthorized");
  });

  it("aceita a chave de LLM como Bearer", () => {
    expect(checkAuth("Bearer chave-llm", env)).toBe("ok");
  });

  it("recusa senha errada, chave errada, troca de porta e cabeçalho ausente", () => {
    expect(checkAuth(basic("admin", "errada"), env)).toBe("unauthorized");
    expect(checkAuth("Bearer errada", env)).toBe("unauthorized");
    expect(checkAuth("Bearer senha-site", env)).toBe("unauthorized");
    expect(checkAuth(basic("admin", "chave-llm"), env)).toBe("unauthorized");
    expect(checkAuth(null, env)).toBe("unauthorized");
    expect(checkAuth("Basic não-é-base64", env)).toBe("unauthorized");
  });

  it("chave vazia não vira porta aberta", () => {
    const onlyPassword = { BASIC_AUTH_PASSWORD: "senha-site", FUNNELY_API_KEY: "" };
    expect(checkAuth("Bearer ", onlyPassword)).toBe("unauthorized");
  });
});
