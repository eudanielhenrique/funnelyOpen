import { describe, expect, it } from "vitest";
import { snapToGuides, type GuideBox } from "./helperLines";

const box = (id: string, x: number, y: number, width = 200, height = 80, anchorY = height / 2): GuideBox => ({
  id,
  x,
  y,
  width,
  height,
  anchorY,
});

describe("snapToGuides", () => {
  it("gruda na altura da alça do vizinho e desenha a linha entre os dois", () => {
    const left = box("a", 0, 100); // alça em y=140
    const dragged = box("b", 300, 104); // alça em y=144, 4 de distância
    const r = snapToGuides(dragged, [left], 8);
    expect(r.position).toEqual({ x: 300, y: 100 });
    expect(r.lines).toEqual([{ orientation: "horizontal", at: 140, from: 0, to: 500 }]);
  });

  it("usa a alça, não o meio do bloco, quando a etapa tem rótulo embaixo", () => {
    const source = box("a", 0, 100); // alça em y=140
    // Página: bloco de 150 de altura, alça a 50 do topo (centro da miniatura).
    const page = box("p", 300, 95, 180, 150, 50); // alça em y=145
    const r = snapToGuides(page, [source], 8);
    expect(r.position.y).toBe(90);
    expect(r.lines[0]).toMatchObject({ orientation: "horizontal", at: 140 });
  });

  it("gruda pelo centro horizontal e mostra a linha vertical", () => {
    const top = box("a", 100, 0); // centro x=200
    const dragged = box("b", 95, 300, 210); // centro x=200
    const r = snapToGuides(dragged, [top], 8);
    expect(r.position.x).toBe(95);
    expect(r.lines).toEqual([{ orientation: "vertical", at: 200, from: 0, to: 380 }]);
  });

  it("não mexe quando está longe demais", () => {
    const r = snapToGuides(box("b", 300, 130), [box("a", 0, 100)], 8);
    expect(r.position).toEqual({ x: 300, y: 130 });
    expect(r.lines).toEqual([]);
  });

  it("escolhe o vizinho mais próximo e junta na linha os que ficam na mesma altura", () => {
    const a = box("a", 0, 100); // alça 140
    const c = box("c", 600, 100); // alça 140
    const far = box("far", 900, 106); // alça 146
    const dragged = box("b", 300, 103); // alça 143
    const r = snapToGuides(dragged, [a, far, c], 8);
    expect(r.position.y).toBe(100);
    expect(r.lines).toEqual([{ orientation: "horizontal", at: 140, from: 0, to: 800 }]);
  });

  it("ignora a própria etapa", () => {
    const dragged = box("b", 0, 0);
    expect(snapToGuides(dragged, [dragged], 8).lines).toEqual([]);
  });
});
