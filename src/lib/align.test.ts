import { describe, expect, it } from "vitest";
import type { StepNode } from "../types/funnel";
import { arrangeNodes, MIN_GAP } from "./align";

function node(id: string, x: number, y: number, width = 200, height = 50): StepNode {
  return {
    id,
    type: "step",
    position: { x, y },
    measured: { width, height },
    data: { category: "source", itemId: "google", label: id, notes: "", url: "" },
  };
}

const nodes = [node("a", 0, 0), node("b", 40, 100, 300), node("c", 10, 220), node("fora", 999, 999)];

describe("arrangeNodes", () => {
  it("alinha à esquerda só as selecionadas", () => {
    const out = arrangeNodes(nodes, ["a", "b", "c"], "left");
    expect([...out.values()].map((p) => p.x)).toEqual([0, 0, 0]);
    expect(out.has("fora")).toBe(false);
  });

  it("alinha à direita pela borda direita", () => {
    const out = arrangeNodes(nodes, ["a", "b"], "right");
    expect(out.get("a")!.x + 200).toBe(340);
    expect(out.get("b")!.x + 300).toBe(340);
  });

  it("centraliza na horizontal", () => {
    const out = arrangeNodes(nodes, ["a", "b"], "center-x");
    expect(out.get("a")!.x + 100).toBe(170);
    expect(out.get("b")!.x + 150).toBe(170);
  });

  it("distribui em coluna com folga igual e separa etapas encavaladas", () => {
    const packed = [node("a", 0, 0), node("b", 0, 30), node("c", 0, 40)];
    const out = arrangeNodes(packed, ["a", "b", "c"], "distribute-y");
    expect(out.get("a")!.y).toBe(0);
    expect(out.get("b")!.y).toBe(50 + MIN_GAP);
    expect(out.get("c")!.y).toBe(2 * (50 + MIN_GAP));
  });

  it("não mexe com menos de duas etapas", () => {
    expect(arrangeNodes(nodes, ["a"], "left").size).toBe(0);
  });
});
