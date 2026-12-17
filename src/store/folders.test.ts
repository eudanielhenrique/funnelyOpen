import { beforeEach, describe, expect, it } from "vitest";
import { useFunnelStore } from "./funnelStore";

const store = () => useFunnelStore.getState();

beforeEach(() => {
  const initial = store().boards[0]!;
  useFunnelStore.setState({ boards: [initial], currentBoardId: initial.id, folders: [] });
});

describe("pastas na store", () => {
  it("cria funil dentro da pasta e move entre pastas", () => {
    const a = store().createFolder("Cliente A", null);
    store().createBoard("Funil 1", a);
    const board = store().boards.find((b) => b.name === "Funil 1")!;
    expect(board.folderId).toBe(a);
    store().moveBoard(board.id, null);
    expect(store().boards.find((b) => b.id === board.id)!.folderId).toBeNull();
  });

  it("não deixa a pasta entrar numa subpasta dela", () => {
    const a = store().createFolder("A", null);
    const b = store().createFolder("B", a);
    store().moveFolder(a, b);
    expect(store().folders.find((f) => f.id === a)!.parentId).toBeNull();
  });

  it("excluir a pasta apaga subpastas e os funis de dentro, e deixa lápide", () => {
    const a = store().createFolder("A", null);
    const b = store().createFolder("B", a);
    const other = store().createFolder("Outra", null);
    store().createBoard("Em A", a);
    store().createBoard("Em B", b);
    store().createBoard("Na outra", other);
    store().createBoard("Solto", null);
    store().deleteFolder(a);
    expect(store().boards.map((x) => x.name).sort()).toEqual(
      expect.arrayContaining(["Na outra", "Solto"]),
    );
    expect(store().boards.some((x) => x.name === "Em A" || x.name === "Em B")).toBe(false);
    const dead = store().folders.filter((f) => f.deletedAt).map((f) => f.id);
    expect(dead.sort()).toEqual([a, b].sort());
  });

  it("nunca fica sem nenhum funil", () => {
    const a = store().createFolder("A", null);
    const only = store().boards[0]!;
    store().moveBoard(only.id, a);
    store().deleteFolder(a);
    expect(store().boards).toHaveLength(1);
    expect(store().boards[0]!.id).not.toBe(only.id);
  });
});
