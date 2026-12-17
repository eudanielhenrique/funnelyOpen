import { describe, expect, it } from "vitest";
import { planSync, stripTransient } from "./cloudSync";
import type { FunnelBoard } from "../types/funnel";

const T1 = "2026-12-01T10:00:00.000Z";
const T2 = "2026-12-02T10:00:00.000Z";
const T3 = "2026-12-03T10:00:00.000Z";

describe("planSync", () => {
  it("baixa o que só existe no servidor ou está mais novo lá", () => {
    const plan = planSync(
      [{ id: "a", updatedAt: T1 }],
      [
        { id: "a", updatedAt: T2 },
        { id: "b", updatedAt: T1 },
      ],
      [],
    );
    expect(plan.pull).toEqual(["a", "b"]);
    expect(plan.push).toEqual([]);
  });

  it("manda o que está mais novo aqui", () => {
    const plan = planSync([{ id: "a", updatedAt: T2 }], [{ id: "a", updatedAt: T1 }], []);
    expect(plan.push).toEqual(["a"]);
    expect(plan.pull).toEqual([]);
  });

  it("marca como igual quando a data bate", () => {
    const plan = planSync([{ id: "a", updatedAt: T1 }], [{ id: "a", updatedAt: T1 }], []);
    expect(plan.inSync).toEqual([{ id: "a", updatedAt: T1 }]);
    expect(plan.pull.length + plan.push.length).toBe(0);
  });

  it("funil que só sumiu da lista do servidor é mandado, nunca apagado daqui", () => {
    const plan = planSync([{ id: "a", updatedAt: T1 }], [], []);
    expect(plan.push).toEqual(["a"]);
    expect(plan.removeLocal).toEqual([]);
  });

  it("lápide mais nova que a última edição tira o funil do navegador", () => {
    const plan = planSync([{ id: "a", updatedAt: T1 }], [], [{ id: "a", deletedAt: T2 }]);
    expect(plan.removeLocal).toEqual(["a"]);
    expect(plan.push).toEqual([]);
  });

  it("funil editado aqui depois de apagado lá volta pro servidor", () => {
    const plan = planSync([{ id: "a", updatedAt: T3 }], [], [{ id: "a", deletedAt: T2 }]);
    expect(plan.push).toEqual(["a"]);
    expect(plan.removeLocal).toEqual([]);
  });
});

describe("stripTransient", () => {
  it("tira seleção, arrasto, ramo escondido e contagens, e mantém o resto", () => {
    const board = {
      id: "b",
      name: "Funil",
      createdAt: T1,
      updatedAt: T1,
      viewport: null,
      nodes: [
        {
          id: "s",
          type: "step",
          position: { x: 0, y: 0 },
          selected: true,
          dragging: true,
          hidden: true,
          data: {
            category: "source",
            itemId: "facebook-ad",
            label: "FB",
            notes: "",
            url: "",
            collapsed: true,
            branchCount: 3,
            hiddenCount: 2,
          },
        },
        {
          id: "n",
          type: "note",
          position: { x: 1, y: 1 },
          selected: true,
          data: { text: "oi" },
        },
      ],
      edges: [{ id: "e", source: "s", target: "n", selected: true }],
    } as unknown as FunnelBoard;

    const clean = stripTransient(board);
    const step = clean.nodes[0]!;
    expect(step).not.toHaveProperty("selected");
    expect(step).not.toHaveProperty("dragging");
    expect(step).not.toHaveProperty("hidden");
    expect(step.data).not.toHaveProperty("branchCount");
    expect(step.data).not.toHaveProperty("hiddenCount");
    expect(step.data).toMatchObject({ label: "FB", collapsed: true });
    expect(clean.nodes[1]).not.toHaveProperty("selected");
    expect(clean.nodes[1]!.data).toEqual({ text: "oi" });
    expect(clean.edges[0]).not.toHaveProperty("selected");
    // O original fica intacto (é o estado da store).
    expect(board.nodes[0]!.selected).toBe(true);
  });
});
