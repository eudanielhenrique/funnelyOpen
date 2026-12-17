import { describe, expect, it } from "vitest";
import { AI_ITEMS, SOCIAL_ITEMS, findCatalogItem, getCatalog, type NodeCategory } from "./catalog";

const CATEGORIES: NodeCategory[] = ["source", "page", "action", "ai", "social"];

describe("catálogo", () => {
  it("não repete id dentro de uma categoria", () => {
    for (const category of CATEGORIES) {
      const ids = getCatalog(category).map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("aba IA tem LLMs, automação, bancos de dados, pesquisa e produção", () => {
    const groups = new Set(AI_ITEMS.map((i) => i.group));
    expect(groups).toEqual(
      new Set([
        "LLMs",
        "Blocos de IA",
        "Time de agentes",
        "Automação",
        "Bancos de dados",
        "Pesquisa e dados",
        "Produção e gestão",
        "Rastreio do lead",
      ]),
    );
    expect(findCatalogItem("ai", "firecrawl")?.label).toBe("Firecrawl");
    expect(findCatalogItem("source", "threads-organic")?.group).toBe("Social");
    expect(findCatalogItem("ai", "n8n")?.label).toBe("n8n");
    expect(findCatalogItem("ai", "supabase")?.category).toBe("ai");
    expect(findCatalogItem("ai", "agent")?.label).toBe("Agente");
    expect(findCatalogItem("ai", "skill")?.group).toBe("Time de agentes");
  });

  it("tem os ícones de CRM, e-mail, Meta e rastreio do lead", () => {
    const label = (id: string) => findCatalogItem("ai", id)?.label;
    expect(label("twenty")).toBe("Twenty (CRM)");
    expect(label("resend")).toBe("Resend (e-mail)");
    expect(label("meta-pixel")).toBe("Meta (pixel e conversões)");
    for (const id of ["cookie-consent", "exit-intent", "lead-score", "lead-ideal", "lead-incomplete"]) {
      expect(findCatalogItem("ai", id)?.group).toBe("Rastreio do lead");
    }
  });

  it("aba Social tem as redes com formatos e fecha com Blog", () => {
    const groups = [...new Set(SOCIAL_ITEMS.map((i) => i.group))];
    expect(groups[0]).toBe("Instagram");
    expect(groups.at(-1)).toBe("Blog");
    const stories = findCatalogItem("social", "instagram-stories");
    expect(stories?.label).toBe("Instagram Stories");
    expect(stories?.category === "social" && stories.tileLabel).toBe("Stories");
    expect(findCatalogItem("social", "blog")?.group).toBe("Blog");
  });
});
