import { describe, expect, it } from "vitest";
import { isLiveUrl, isStepImageSrc } from "../../shared/stepMedia";

describe("imagem da etapa", () => {
  it("aceita caminho do site e https", () => {
    expect(isStepImageSrc("/imagens/exemplo-email.webp")).toBe(true);
    expect(isStepImageSrc("/api/images/abc.webp")).toBe(true);
    expect(isStepImageSrc("https://exemplo.com/print.jpg")).toBe(true);
  });
  it("recusa o resto", () => {
    expect(isStepImageSrc("")).toBe(false);
    expect(isStepImageSrc(undefined)).toBe(false);
    expect(isStepImageSrc("//outro.com/x.png")).toBe(false);
    expect(isStepImageSrc("javascript:alert(1)")).toBe(false);
    expect(isStepImageSrc("http://exemplo.com/x.png")).toBe(false);
  });
  it("página ao vivo só com https", () => {
    expect(isLiveUrl("https://exemplo.com")).toBe(true);
    expect(isLiveUrl("http://exemplo.com")).toBe(false);
    expect(isLiveUrl("")).toBe(false);
  });
});
