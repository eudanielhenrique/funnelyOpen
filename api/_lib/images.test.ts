import { describe, expect, it } from "vitest";
import { createUploadToken, sniffImage, verifyUploadToken } from "./images.js";
import { isPublicRequest } from "./auth.js";

const bytes = (...b: number[]) => new Uint8Array([...b, ...new Array(16).fill(0)]);

describe("sniffImage", () => {
  it("reconhece pelo começo do arquivo", () => {
    expect(sniffImage(bytes(0x89, 0x50, 0x4e, 0x47))).toBe("png");
    expect(sniffImage(bytes(0xff, 0xd8, 0xff))).toBe("jpg");
    expect(sniffImage(bytes(0x47, 0x49, 0x46, 0x38))).toBe("gif");
    const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
    expect(sniffImage(webp)).toBe("webp");
  });
  it("recusa SVG e o resto", () => {
    expect(sniffImage(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg">'))).toBeNull();
    expect(sniffImage(new TextEncoder().encode("%PDF-1.7"))).toBeNull();
  });
});

describe("link de envio assinado", () => {
  const secret = "segredo-de-teste";
  it("vale com a mesma chave e dentro do prazo", () => {
    const { token, id } = createUploadToken(secret, 1_000);
    expect(verifyUploadToken(token, secret, 2_000)).toBe(id);
  });
  it("não vale vencido, com outra chave ou adulterado", () => {
    const { token } = createUploadToken(secret, 1_000);
    expect(verifyUploadToken(token, secret, 1_000 + 16 * 60 * 1000)).toBeNull();
    expect(verifyUploadToken(token, "outra-chave", 2_000)).toBeNull();
    const [id, exp, sig] = token.split(".");
    expect(verifyUploadToken(`${id}.${Number(exp) + 999999}.${sig}`, secret, 2_000)).toBeNull();
  });
});

describe("caminhos sem senha", () => {
  it("abre só a imagem (GET) e o envio assinado", () => {
    expect(isPublicRequest("GET", "/api/images/0f3c2a1b-aaaa.webp")).toBe(true);
    expect(isPublicRequest("PUT", "/api/images/upload/abc.123.sig")).toBe(true);
    expect(isPublicRequest("POST", "/api/images")).toBe(false);
    expect(isPublicRequest("GET", "/api/images/../boards")).toBe(false);
    expect(isPublicRequest("GET", "/api/boards")).toBe(false);
    expect(isPublicRequest("DELETE", "/api/images/0f3c2a1b-aaaa.webp")).toBe(false);
    expect(isPublicRequest("GET", "/api/images/0f3c2a1b-aaaa.svg")).toBe(false);
  });
});
