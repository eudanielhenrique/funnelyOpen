import { describe, expect, it } from "vitest";
import type { Edge } from "@xyflow/react";
import { autoLayout } from "./autoLayout";
import type { StepNode } from "../types/funnel";

function node(id: string, y = 0, collapsed = false): StepNode {
  return {
    id,
    type: "step",
    position: { x: 0, y },
    measured: { width: 200, height: 50 },
    data: { category: "action", itemId: "purchase", label: id, notes: "", url: "", collapsed },
  };
}

const edge = (source: string, target: string): Edge => ({ id: `${source}-${target}`, source, target });

describe("autoLayout", () => {
  it("places a chain left to right, one column per layer", () => {
    const nodes = [node("a"), node("b"), node("c")];
    const edges: Edge[] = [
      { id: "e1", source: "a", target: "b" },
      { id: "e2", source: "b", target: "c" },
    ];

    const result = autoLayout(nodes, edges);
    const at = (id: string) => result.find((n) => n.id === id)!.position;

    expect(at("a").x).toBeLessThan(at("b").x);
    expect(at("b").x).toBeLessThan(at("c").x);
  });

  it("stacks fan-in nodes in the same column, downstream node in the next", () => {
    const nodes = [node("a"), node("b"), node("child")];
    const edges: Edge[] = [
      { id: "e1", source: "a", target: "child" },
      { id: "e2", source: "b", target: "child" },
    ];

    const result = autoLayout(nodes, edges);
    const at = (id: string) => result.find((n) => n.id === id)!.position;

    expect(at("a").x).toBe(at("b").x);
    expect(at("child").x).toBeGreaterThan(at("a").x);
    expect(at("a").y).not.toBe(at("b").y);
  });

  it("does not crash on a node with no connections", () => {
    const result = autoLayout([node("solo")], []);
    expect(result[0]!.position).toEqual({ x: 0, y: 0 });
  });

  it("mantém os filhos de cada pai juntos e centraliza o pai no ramo", () => {
    // Antes: filhos de A e de B intercalados em altura.
    const nodes = [node("root"), node("A", 0), node("B", 100), node("a1", 0), node("b1", 10), node("a2", 20), node("b2", 30)];
    const edges = [edge("root", "A"), edge("root", "B"), edge("A", "a1"), edge("A", "a2"), edge("B", "b1"), edge("B", "b2")];
    const result = autoLayout(nodes, edges);
    const at = (id: string) => result.find((n) => n.id === id)!.position;

    expect(Math.max(at("a1").y, at("a2").y)).toBeLessThan(Math.min(at("b1").y, at("b2").y));
    expect(at("A").y).toBe((at("a1").y + at("a2").y) / 2);
    expect(at("root").y).toBe((at("A").y + at("B").y) / 2);
    expect(at("a1").x).toBe(at("b1").x);
  });

  it("ramo recolhido vira folha e as escondidas andam junto", () => {
    const nodes = [node("root"), node("A", 0, true), node("B", 50), node("a1", 500), node("a2", 600)];
    const edges = [edge("root", "A"), edge("root", "B"), edge("A", "a1"), edge("A", "a2")];
    const result = autoLayout(nodes, edges);
    const at = (id: string) => result.find((n) => n.id === id)!.position;
    const before = (id: string) => nodes.find((n) => n.id === id)!.position;

    // B logo abaixo de A: os filhos escondidos não ocupam espaço.
    expect(at("B").y - at("A").y).toBe(50 + 24);
    // a1 mantém a mesma distância de A que tinha antes.
    expect(at("a1").y - at("A").y).toBe(before("a1").y - before("A").y);
    expect(at("a1").x - at("A").x).toBe(before("a1").x - before("A").x);
  });
});
