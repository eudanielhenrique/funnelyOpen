import { describe, expect, it } from "vitest";
import {
  asFolders,
  effectiveFolderId,
  folderLabel,
  folderPath,
  folderWithDescendants,
  mergeFolders,
  type BoardFolder,
} from "../../shared/boardFolders";

const f = (id: string, parentId: string | null, updatedAt = "2026-12-01T00:00:00.000Z", extra: Partial<BoardFolder> = {}): BoardFolder => ({
  id,
  name: id.toUpperCase(),
  parentId,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt,
  ...extra,
});

describe("mergeFolders", () => {
  it("fica com a versão mais nova de cada pasta e não perde nenhuma", () => {
    const local = [f("a", null, "2026-12-02T00:00:00.000Z", { name: "Novo nome" }), f("b", null)];
    const remote = [f("a", null, "2026-12-01T00:00:00.000Z"), f("c", null)];
    const merged = mergeFolders(local, remote);
    expect(merged.map((x) => x.id).sort()).toEqual(["a", "b", "c"]);
    expect(merged.find((x) => x.id === "a")?.name).toBe("Novo nome");
  });

  it("lápide mais nova vence a pasta antiga do outro lado", () => {
    const deleted = f("a", null, "2026-12-03T00:00:00.000Z", { deletedAt: "2026-12-03T00:00:00.000Z" });
    expect(mergeFolders([f("a", null)], [deleted])[0]?.deletedAt).toBeDefined();
  });
});

describe("effectiveFolderId", () => {
  const folders = [f("a", null), f("b", "a"), f("x", null, "2026-12-02T00:00:00.000Z", { deletedAt: "2026-12-02T00:00:00.000Z" }), f("y", "x")];
  it("mantém a pasta quando ela e as de cima existem", () => {
    expect(effectiveFolderId("b", folders)).toBe("b");
  });
  it("manda pra tela inicial quando a pasta, ou uma acima, foi apagada ou não existe", () => {
    expect(effectiveFolderId("x", folders)).toBeNull();
    expect(effectiveFolderId("y", folders)).toBeNull();
    expect(effectiveFolderId("sumiu", folders)).toBeNull();
    expect(effectiveFolderId(undefined, folders)).toBeNull();
  });
  it("não trava num ciclo", () => {
    expect(effectiveFolderId("p", [f("p", "q"), f("q", "p")])).toBeNull();
  });
});

describe("caminho e descendentes", () => {
  const folders = [f("a", null), f("b", "a"), f("c", "b"), f("d", null)];
  it("lista a pasta e tudo dentro dela", () => {
    expect([...folderWithDescendants("a", folders)].sort()).toEqual(["a", "b", "c"]);
  });
  it("monta o caminho da raiz até a pasta", () => {
    expect(folderPath("c", folders).map((x) => x.id)).toEqual(["a", "b", "c"]);
    expect(folderLabel("c", folders)).toBe("A / B / C");
    expect(folderLabel(null, folders)).toBeNull();
  });
});

describe("asFolders", () => {
  it("aceita a lista e recusa lixo", () => {
    expect(asFolders({ folders: [f("a", null)] })).toHaveLength(1);
    expect(asFolders({ folders: [{ id: "a" }] })).toBeNull();
    expect(asFolders("x")).toBeNull();
  });
});
