import { describe, expect, it } from "vitest";
import { boardToMarkdown, type MdBoard } from "../../shared/boardMarkdown";

const CATALOG: Record<string, { label: string; group: string }> = {
  "source/facebook-ad": { label: "Facebook Ad", group: "Paid" },
  "page/optin": { label: "Opt-in", group: "Páginas" },
  "action/purchase": { label: "Compra", group: "Conversão" },
};
const describeItem = (category: string, itemId: string) => CATALOG[`${category}/${itemId}`];

function step(id: string, itemId: string, category: string, x: number, y: number, extra = {}) {
  return {
    id,
    type: "step",
    position: { x, y },
    data: { category, itemId, label: "", notes: "", url: "", ...extra },
  };
}

const board: MdBoard = {
  id: "b1",
  name: "Funil de teste",
  updatedAt: "2026-12-04T12:00:00.000Z",
  nodes: [
    { id: "area", type: "area", position: { x: 0, y: 0 }, width: 600, height: 300, data: { title: "Aquisição", color: "blue" } },
    step("fb", "facebook-ad", "source", 20, 20, { label: "Anúncio frio" }),
    step("lp", "optin", "page", 300, 20, { url: "https://exemplo.com", notes: "headline A\nheadline B" }),
    step("buy", "purchase", "action", 300, 400),
    step("solto", "purchase", "action", 900, 900, { label: "Upsell" }),
    { id: "nota", type: "note", position: { x: 0, y: 800 }, data: { text: "Testar\ncriativos" } },
  ],
  edges: [
    { source: "fb", target: "lp" },
    { source: "lp", target: "buy" },
    { source: "buy", target: "fb" },
  ],
};

describe("boardToMarkdown", () => {
  const md = boardToMarkdown(board, describeItem);

  it("abre com o nome e o resumo", () => {
    expect(md.startsWith("# Funil de teste\n")).toBe(true);
    expect(md).toContain("4 etapas, 3 conexões, 1 áreas, 1 notas");
  });

  it("lista as áreas com as etapas que caem dentro", () => {
    expect(md).toContain("- **Aquisição** (azul): Anúncio frio, Opt-in");
  });

  it("desenha o fluxo indentado, com tipo, área, link e notas", () => {
    expect(md).toContain(
      "- **Anúncio frio** (origem de tráfego · Paid) — tipo: Facebook Ad — área: Aquisição",
    );
    expect(md).toContain(
      "  - **Opt-in** (página · Páginas) — área: Aquisição — link: https://exemplo.com — notas: headline A / headline B",
    );
    expect(md).toContain("    - **Compra** (ação/conversão · Conversão)");
  });

  it("ciclo não entra em loop: a etapa repetida aparece como referência", () => {
    expect(md).toContain("      - ↪ Anúncio frio (ver acima)");
  });

  it("separa etapas sem conexão e notas soltas", () => {
    expect(md).toContain("## Etapas sem conexão\n- **Upsell** (ação/conversão · Conversão) — tipo: Compra");
    expect(md).toContain("## Notas no canvas\n- Testar / criativos");
  });
});
