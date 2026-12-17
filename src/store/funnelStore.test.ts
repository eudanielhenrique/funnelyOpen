import { beforeEach, describe, expect, it } from "vitest";
import { useFunnelStore } from "./funnelStore";

function resetStore() {
  localStorage.clear();
  useFunnelStore.setState((s) => {
    const fresh = s.boards[0]!;
    return {
      boards: [{ ...fresh, nodes: [], edges: [] }],
      currentBoardId: fresh.id,
      selectedNodeId: null,
      selectedNodeIds: [],
      selectedEdgeId: null,
    };
  });
}

beforeEach(resetStore);

describe("funnelStore", () => {
  it("adds a catalog item to the current board", () => {
    useFunnelStore.getState().addNode("source", "google-ads", { x: 10, y: 20 });
    const board = useFunnelStore.getState().currentBoard();
    expect(board.nodes).toHaveLength(1);
    expect(board.nodes[0]!.data.category).toBe("source");
    expect(board.nodes[0]!.data.itemId).toBe("google-ads");
    expect(board.nodes[0]!.data.label).toBe("Google Ads");
    expect(board.nodes[0]!.position).toEqual({ x: 10, y: 20 });
  });

  it("connects two nodes into an edge", () => {
    const { addNode, onConnect } = useFunnelStore.getState();
    addNode("source", "facebook-ad", { x: 0, y: 0 });
    addNode("page", "sales-page", { x: 200, y: 0 });
    const [a, b] = useFunnelStore.getState().currentBoard().nodes;
    onConnect({ source: a!.id, target: b!.id, sourceHandle: null, targetHandle: null });
    const board = useFunnelStore.getState().currentBoard();
    expect(board.edges).toHaveLength(1);
    expect(board.edges[0]).toMatchObject({ source: a!.id, target: b!.id });
  });

  it("cascades node deletion to its edges", () => {
    const { addNode, onConnect, onNodesChange } = useFunnelStore.getState();
    addNode("source", "facebook-ad", { x: 0, y: 0 });
    addNode("page", "sales-page", { x: 200, y: 0 });
    const [a, b] = useFunnelStore.getState().currentBoard().nodes;
    onConnect({ source: a!.id, target: b!.id, sourceHandle: null, targetHandle: null });

    onNodesChange([{ type: "remove", id: a!.id }]);

    const board = useFunnelStore.getState().currentBoard();
    expect(board.nodes).toHaveLength(1);
    expect(board.edges).toHaveLength(0);
  });

  it("round-trips a board through export/import", () => {
    const { addNode, onConnect, exportBoard, importBoard } = useFunnelStore.getState();
    addNode("page", "opt-in", { x: 0, y: 0 });
    addNode("action", "purchase", { x: 150, y: 0 });
    const [a, b] = useFunnelStore.getState().currentBoard().nodes;
    onConnect({ source: a!.id, target: b!.id, sourceHandle: null, targetHandle: null });

    const file = exportBoard(useFunnelStore.getState().currentBoardId);
    importBoard(file);

    const boards = useFunnelStore.getState().boards;
    const imported = boards[boards.length - 1]!;
    expect(imported.nodes).toHaveLength(2);
    expect(imported.edges).toHaveLength(1);
    // ids are re-minted on import, so it must not collide with the source board
    expect(imported.id).not.toBe(file.board.id);
  });

  it("falls back to a generic label for an unknown catalog item", () => {
    useFunnelStore.getState().addNode("source", "does-not-exist", { x: 0, y: 0 });
    const board = useFunnelStore.getState().currentBoard();
    expect(board.nodes[0]!.data.label).toBe("Etapa");
  });

  it("duplicates a node with a fresh id and an offset position", () => {
    const { addNode, duplicateNode } = useFunnelStore.getState();
    addNode("action", "purchase", { x: 50, y: 60 });
    const original = useFunnelStore.getState().currentBoard().nodes[0]!;

    duplicateNode(original.id);

    const board = useFunnelStore.getState().currentBoard();
    expect(board.nodes).toHaveLength(2);
    const copy = board.nodes.find((n) => n.id !== original.id)!;
    expect(copy.data).toEqual(original.data);
    expect(copy.position).toEqual({ x: 82, y: 92 });
    expect(useFunnelStore.getState().selectedNodeId).toBe(copy.id);
  });

  it("seleciona várias etapas pelas mudanças do React Flow e alinha", () => {
    const st = () => useFunnelStore.getState();
    st().addNode("source", "google-ads", { x: 0, y: 0 });
    st().addNode("source", "facebook-ad", { x: 50, y: 200 });
    const [a, b] = st().currentBoard().nodes;
    st().onNodesChange([
      { type: "select", id: a!.id, selected: true },
      { type: "select", id: b!.id, selected: true },
    ]);
    expect(st().selectedNodeIds).toEqual([b!.id, a!.id]);
    expect(st().selectedNodeId).toBeNull();
    // seleção não é gravada no nó
    expect(st().currentBoard().nodes.some((n) => n.selected)).toBe(false);

    st().arrangeSelected("left");
    expect(st().currentBoard().nodes.map((n) => n.position.x)).toEqual([0, 0]);

    st().onNodesChange([{ type: "remove", id: a!.id }]);
    expect(st().selectedNodeIds).toEqual([b!.id]);
    expect(st().selectedNodeId).toBe(b!.id);
  });

  it("recolher um ramo tira da seleção as etapas que somem", () => {
    const st = () => useFunnelStore.getState();
    st().addNode("source", "google-ads", { x: 0, y: 0 });
    st().addNode("source", "facebook-ad", { x: 300, y: 0 });
    const [a, b] = st().currentBoard().nodes;
    st().onConnect({ source: a!.id, target: b!.id, sourceHandle: null, targetHandle: null });
    st().selectNode(b!.id);

    st().toggleCollapse(a!.id);
    expect(st().currentBoard().nodes[0]!.data.collapsed).toBe(true);
    expect(st().selectedNodeIds).toEqual([]);

    st().toggleCollapse(a!.id);
    expect(st().currentBoard().nodes[0]!.data.collapsed).toBe(false);
  });
});
