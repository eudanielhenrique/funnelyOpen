import { describe, expect, it } from "vitest";
import type { Edge } from "@xyflow/react";
import type { StepNode } from "../types/funnel";
import { hiddenCounts, hiddenNodeIds } from "./collapse";

function node(id: string, collapsed = false): StepNode {
  return {
    id,
    type: "step",
    position: { x: 0, y: 0 },
    data: { category: "source", itemId: "google", label: id, notes: "", url: "", collapsed },
  };
}
const edge = (source: string, target: string): Edge => ({ id: `${source}-${target}`, source, target });

describe("hiddenNodeIds", () => {
  it("esconde todo o ramo abaixo de uma etapa recolhida", () => {
    const nodes = [node("root"), node("li", true), node("post"), node("artigo"), node("fb")];
    const edges = [edge("root", "li"), edge("root", "fb"), edge("li", "post"), edge("post", "artigo")];
    const hidden = hiddenNodeIds(nodes, edges);
    expect([...hidden].sort()).toEqual(["artigo", "post"]);
    expect(hiddenCounts(nodes, edges, hidden).get("li")).toBe(2);
  });

  it("etapa com outro caminho aberto continua visível", () => {
    const nodes = [node("root"), node("li", true), node("fb"), node("checkout")];
    const edges = [edge("root", "li"), edge("root", "fb"), edge("li", "checkout"), edge("fb", "checkout")];
    expect(hiddenNodeIds(nodes, edges).size).toBe(0);
  });

  it("sem nada recolhido, nada some", () => {
    expect(hiddenNodeIds([node("a"), node("b")], [edge("a", "b")]).size).toBe(0);
  });
});
