import { describe, expect, it } from "vitest";
import { catalogRole, stepRole } from "./roles";

describe("papel da etapa", () => {
  it("sugere pelo catálogo", () => {
    expect(catalogRole({ category: "ai", itemId: "ai-agent" })).toBe("agent");
    expect(catalogRole({ category: "ai", itemId: "human-review" })).toBe("human");
    expect(catalogRole({ category: "ai", itemId: "supabase" })).toBe("database");
    expect(catalogRole({ category: "ai", itemId: "firecrawl" })).toBe("tool");
    expect(catalogRole({ category: "source", itemId: "facebook-ad" })).toBe("none");
  });

  it("a escolha no painel vence a sugestão", () => {
    expect(stepRole({ category: "ai", itemId: "ai-agent", role: "human" })).toBe("human");
    expect(stepRole({ category: "ai", itemId: "ai-agent", role: "none" })).toBe("none");
    expect(stepRole({ category: "ai", itemId: "ai-agent", role: undefined })).toBe("agent");
  });
});
