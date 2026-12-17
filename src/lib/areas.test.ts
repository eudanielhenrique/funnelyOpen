import { describe, expect, it } from "vitest";
import {
  AREA_PADDING,
  AREA_TITLE_SPACE,
  layoutSteps,
  nodesInsideArea,
  numberAreasByPosition,
  organizeArea,
} from "./areas";
import type { AreaNode, FunnelNode, NoteNode, StepNode } from "../types/funnel";

function step(id: string, x: number, y: number): StepNode {
  return {
    id,
    type: "step",
    position: { x, y },
    measured: { width: 100, height: 40 },
    data: { category: "source", itemId: "facebook-ad", label: id, notes: "", url: "" },
  };
}

const area: AreaNode = {
  id: "area",
  type: "area",
  position: { x: 0, y: 0 },
  width: 400,
  height: 300,
  data: { title: "Pesquisa", color: "blue" },
};

const note: NoteNode = { id: "note", type: "note", position: { x: 20, y: 20 }, data: { text: "oi" } };

describe("nodesInsideArea", () => {
  it("pega etapas e notas com o centro dentro da área", () => {
    const nodes: FunnelNode[] = [area, step("dentro", 50, 50), step("fora", 600, 50), note];
    expect(nodesInsideArea("area", nodes).sort()).toEqual(["dentro", "note"]);
  });

  it("etapa só com a beirada dentro fica de fora", () => {
    // centro em x = 380 + 50 = 430, além dos 400 da área
    expect(nodesInsideArea("area", [area, step("beirada", 380, 50)])).toEqual([]);
  });

  it("não carrega outras áreas", () => {
    const inner: AreaNode = { ...area, id: "inner", position: { x: 10, y: 10 }, width: 200, height: 120 };
    expect(nodesInsideArea("area", [area, inner])).toEqual([]);
  });
});

describe("layoutSteps", () => {
  it("organiza as etapas e deixa áreas e notas onde estavam", () => {
    const nodes: FunnelNode[] = [area, step("a", 900, 900), step("b", 900, 1200), note];
    const out = layoutSteps(nodes, [{ id: "e", source: "a", target: "b" }]);
    expect(out.find((n) => n.id === "area")).toBe(area);
    expect(out.find((n) => n.id === "note")).toBe(note);
    expect(out.find((n) => n.id === "a")!.position).not.toEqual({ x: 900, y: 900 });
    expect(out.map((n) => n.id)).toEqual(["area", "a", "b", "note"]);
  });
});

describe("organizeArea", () => {
  it("arruma só as etapas de dentro, encaixa no canto da área e ajusta o tamanho", () => {
    const fora = step("fora", 900, 900);
    const nodes: FunnelNode[] = [area, step("a", 200, 200), step("b", 40, 60), fora, note];
    const edges = [
      { id: "e1", source: "a", target: "b" },
      { id: "e2", source: "b", target: "fora" },
    ];
    const out = organizeArea("area", nodes, edges);
    const a = out.find((n) => n.id === "a")!;
    const b = out.find((n) => n.id === "b")!;
    // "a" é a raiz (a seta pra fora da área não conta): fica no canto, "b" à direita
    expect(a.position).toEqual({ x: AREA_PADDING, y: AREA_TITLE_SPACE });
    expect(b.position.x).toBeGreaterThan(a.position.x);
    expect(out.find((n) => n.id === "fora")).toBe(fora);
    // a nota de dentro desce pra baixo das etapas (sem medição: 100 de altura padrão)
    const n = out.find((x) => x.id === "note")!;
    expect(n.position).toEqual({ x: AREA_PADDING, y: AREA_TITLE_SPACE + 40 + 16 });
    const resized = out.find((x) => x.id === "area")!;
    expect(resized.width).toBe(b.position.x + 100 + AREA_PADDING);
    expect(resized.height).toBe(AREA_TITLE_SPACE + 40 + 16 + 100 + AREA_PADDING);
  });

  it("área vazia não muda nada", () => {
    const nodes: FunnelNode[] = [area, step("fora", 900, 900)];
    expect(organizeArea("area", nodes, [])).toBe(nodes);
  });
});

describe("numberAreasByPosition", () => {
  it("numera da esquerda pra direita", () => {
    const right: AreaNode = { ...area, id: "right", position: { x: 800, y: 0 } };
    const left: AreaNode = { ...area, id: "left", position: { x: -500, y: 300 } };
    const out = numberAreasByPosition([right, step("s", 0, 0), left, area]);
    const num = (id: string) => (out.find((n) => n.id === id) as AreaNode).data.number;
    expect([num("left"), num("area"), num("right")]).toEqual([1, 2, 3]);
  });
});
