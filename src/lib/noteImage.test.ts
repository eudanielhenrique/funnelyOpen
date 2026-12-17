import { describe, expect, it } from "vitest";
import { noteImage } from "./noteImage";

describe("noteImage", () => {
  it("lê a imagem da primeira linha e a legenda do resto", () => {
    expect(noteImage("/imagens/email.webp\n\n1. Deixou o contato")).toEqual({
      src: "/imagens/email.webp",
      caption: "1. Deixou o contato",
    });
    expect(noteImage("https://site.com/a.PNG")).toEqual({ src: "https://site.com/a.PNG", caption: "" });
  });

  it("deixa nota de texto como está", () => {
    expect(noteImage("")).toBeNull();
    expect(noteImage("Veja https://site.com/a.png")).toBeNull();
    expect(noteImage("https://site.com/pagina")).toBeNull();
  });

  it("não aceita outros endereços", () => {
    expect(noteImage("javascript:alert(1).png")).toBeNull();
    expect(noteImage("http://site.com/a.png")).toBeNull();
    expect(noteImage("//site.com/a.png")).toBeNull();
  });
});
