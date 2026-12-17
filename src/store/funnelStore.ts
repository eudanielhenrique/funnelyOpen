import {
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type NodeChange,
  type Viewport,
} from "@xyflow/react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { temporal } from "zundo";
import { makeId } from "../lib/id";
import {
  effectiveFolderId,
  folderWithDescendants,
  type BoardFolder,
} from "../../shared/boardFolders";
import { arrangeNodes, type ArrangeKind } from "../lib/align";
import { hiddenNodeIds } from "../lib/collapse";
import {
  AREA_DEFAULT_SIZE,
  layoutSteps,
  nodesInsideArea,
  numberAreasByPosition,
  organizeArea,
} from "../lib/areas";
import { findCatalogItem, type NodeCategory } from "../components/nodes/catalog";
import {
  FUNNEL_FILE_VERSION,
  isArea,
  isStep,
  type AreaData,
  type AreaNode,
  type FunnelBoard,
  type FunnelFile,
  type FunnelNode,
  type NoteData,
  type NoteNode,
  type StepData,
  type StepNode,
} from "../types/funnel";

function emptyBoard(name: string, folderId: string | null = null): FunnelBoard {
  const now = new Date().toISOString();
  return {
    id: makeId(),
    name,
    createdAt: now,
    updatedAt: now,
    nodes: [],
    edges: [],
    viewport: null,
    ...(folderId ? { folderId } : {}),
  };
}

/** Estado de seleção a partir da lista de etapas selecionadas. */
function selection(ids: string[]) {
  return {
    selectedNodeIds: ids,
    selectedNodeId: ids.length === 1 ? ids[0]! : null,
  };
}

function makeNode(
  category: NodeCategory,
  itemId: string,
  position: { x: number; y: number },
): StepNode {
  const item = findCatalogItem(category, itemId);
  return {
    id: makeId(),
    type: "step",
    position,
    data: { category, itemId, label: item?.label ?? "Etapa", notes: "", url: "" },
  };
}

/**
 * Etapas e notas que cada área está carregando no arraste atual. Fica fora da
 * store (não é estado de conteúdo): é capturado no primeiro frame do arraste,
 * pra área não "pescar" etapas por onde passa, e solto quando ela é largada.
 */
const carriedByArea = new Map<string, string[]>();

/**
 * Mudanças de posição extras: quem está dentro de uma área arrastada anda o
 * mesmo tanto que ela. Etapas que já se movem nesta leva (seleção junto) ficam
 * de fora, pra não andarem em dobro.
 */
function carryAreaContents(
  changes: NodeChange<FunnelNode>[],
  nodes: FunnelNode[],
): NodeChange<FunnelNode>[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const moving = new Set(changes.filter((c) => c.type === "position").map((c) => c.id));
  const extra: NodeChange<FunnelNode>[] = [];
  for (const c of changes) {
    if (c.type !== "position") continue;
    const area = byId.get(c.id);
    if (!area || !isArea(area)) continue;
    if (c.dragging && !carriedByArea.has(c.id)) {
      carriedByArea.set(c.id, nodesInsideArea(c.id, nodes));
    }
    const carried = carriedByArea.get(c.id) ?? [];
    if (c.position) {
      const dx = c.position.x - area.position.x;
      const dy = c.position.y - area.position.y;
      if (dx !== 0 || dy !== 0) {
        for (const id of carried) {
          const n = byId.get(id);
          if (!n || moving.has(id)) continue;
          moving.add(id);
          extra.push({
            type: "position",
            id,
            position: { x: n.position.x + dx, y: n.position.y + dy },
          });
        }
      }
    }
    if (c.dragging === false) carriedByArea.delete(c.id);
  }
  return extra;
}

interface FunnelStore {
  boards: FunnelBoard[];
  currentBoardId: string;
  /** Etapa aberta no Inspector: só quando há exatamente uma selecionada. */
  selectedNodeId: string | null;
  /** Todas as etapas selecionadas (clique, Shift+clique ou Shift+arrastar). */
  selectedNodeIds: string[];
  selectedEdgeId: string | null;

  /** Pastas da tela inicial, com as lápides das apagadas (ver shared/boardFolders.ts). */
  folders: BoardFolder[];

  currentBoard: () => FunnelBoard;

  createBoard: (name: string, folderId?: string | null) => void;
  renameBoard: (id: string, name: string) => void;
  deleteBoard: (id: string) => void;
  duplicateBoard: (id: string) => void;
  selectBoard: (id: string) => void;

  /** Cria a pasta e devolve o id dela. */
  createFolder: (name: string, parentId: string | null) => string;
  renameFolder: (id: string, name: string) => void;
  /** Não deixa uma pasta entrar nela mesma nem numa subpasta dela. */
  moveFolder: (id: string, parentId: string | null) => void;
  moveBoard: (boardId: string, folderId: string | null) => void;
  /** Apaga a pasta, as subpastas e todos os funis dentro delas. */
  deleteFolder: (id: string) => void;

  addNode: (
    category: NodeCategory,
    itemId: string,
    position: { x: number; y: number },
  ) => void;
  /** Área nova com o canto de cima à esquerda em `position`. */
  addArea: (position: { x: number; y: number }) => void;
  /** Nota nova; `text` começando com o endereço de uma imagem vira nota com imagem. */
  addNote: (position: { x: number; y: number }, text?: string) => void;
  duplicateNode: (id: string) => void;
  updateNodeData: (
    id: string,
    patch: Partial<StepData> | Partial<AreaData> | Partial<NoteData>,
  ) => void;
  selectNode: (id: string | null) => void;
  arrangeSelected: (kind: ArrangeKind) => void;
  toggleCollapse: (id: string) => void;
  selectEdge: (id: string | null) => void;
  organizeBoard: () => void;
  /** Organiza em árvore só as etapas de dentro da área e ajusta o tamanho dela. */
  organizeArea: (areaId: string) => void;
  /** Numera todas as áreas da esquerda pra direita (ordem de leitura). */
  numberAreas: () => void;

  onNodesChange: (changes: NodeChange<FunnelNode>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  setViewport: (viewport: Viewport) => void;

  exportBoard: (id: string) => FunnelFile;
  importBoard: (file: FunnelFile, folderId?: string | null) => void;
}

const INITIAL_BOARD = emptyBoard("Funil sem título");

export const useFunnelStore = create<FunnelStore>()(
  persist(
    temporal(
      (set, get) => ({
      boards: [INITIAL_BOARD],
      currentBoardId: INITIAL_BOARD.id,
      folders: [],
      selectedNodeId: null,
      selectedNodeIds: [],
      selectedEdgeId: null,

      currentBoard: () => {
        const { boards, currentBoardId } = get();
        const board = boards.find((b) => b.id === currentBoardId);
        // Nunca deve faltar: se sumiu (board deletado), cai no primeiro disponível.
        return board ?? boards[0]!;
      },

      createBoard: (name, folderId = null) => {
        const board = emptyBoard(name || "Funil sem título", folderId);
        set((s) => ({ boards: [...s.boards, board], currentBoardId: board.id }));
      },

      renameBoard: (id, name) => {
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === id
              ? { ...b, name, updatedAt: new Date().toISOString() }
              : b,
          ),
        }));
      },

      deleteBoard: (id) => {
        set((s) => {
          const boards = s.boards.filter((b) => b.id !== id);
          const survivors = boards.length > 0 ? boards : [emptyBoard("Funil sem título")];
          const currentBoardId =
            s.currentBoardId === id ? survivors[0]!.id : s.currentBoardId;
          return { boards: survivors, currentBoardId };
        });
      },

      duplicateBoard: (id) => {
        set((s) => {
          const source = s.boards.find((b) => b.id === id);
          if (!source) return s;
          const now = new Date().toISOString();
          const idMap = new Map(source.nodes.map((n) => [n.id, makeId()]));
          const copy: FunnelBoard = {
            ...source,
            id: makeId(),
            name: `${source.name} (cópia)`,
            createdAt: now,
            updatedAt: now,
            nodes: source.nodes.map((n) => ({ ...n, id: idMap.get(n.id)! })),
            edges: source.edges.map((e) => ({
              ...e,
              id: makeId(),
              source: idMap.get(e.source) ?? e.source,
              target: idMap.get(e.target) ?? e.target,
            })),
          };
          return { boards: [...s.boards, copy], currentBoardId: copy.id };
        });
      },

      selectBoard: (id) => set({ currentBoardId: id, ...selection([]) }),

      createFolder: (name, parentId) => {
        const now = new Date().toISOString();
        const folder: BoardFolder = {
          id: makeId(),
          name: name.trim() || "Nova pasta",
          parentId,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ folders: [...s.folders, folder] }));
        return folder.id;
      },

      renameFolder: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const now = new Date().toISOString();
        set((s) => ({
          folders: s.folders.map((f) =>
            f.id === id && f.name !== trimmed ? { ...f, name: trimmed, updatedAt: now } : f,
          ),
        }));
      },

      moveFolder: (id, parentId) => {
        set((s) => {
          if (parentId && folderWithDescendants(id, s.folders).has(parentId)) return s;
          const now = new Date().toISOString();
          return {
            folders: s.folders.map((f) =>
              f.id === id && f.parentId !== parentId ? { ...f, parentId, updatedAt: now } : f,
            ),
          };
        });
      },

      moveBoard: (boardId, folderId) => {
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === boardId && (b.folderId ?? null) !== folderId
              ? { ...b, folderId, updatedAt: new Date().toISOString() }
              : b,
          ),
        }));
      },

      deleteFolder: (id) => {
        set((s) => {
          const ids = folderWithDescendants(id, s.folders);
          const now = new Date().toISOString();
          const folders = s.folders.map((f) =>
            ids.has(f.id) && !f.deletedAt ? { ...f, deletedAt: now, updatedAt: now } : f,
          );
          // Funil que só aparecia nessa pasta por já estar "solto" (pasta mãe
          // sumida) não é desta pasta: conta onde ele aparece de fato.
          const boards = s.boards.filter((b) => {
            const where = effectiveFolderId(b.folderId, s.folders);
            return !(where && ids.has(where));
          });
          const survivors = boards.length > 0 ? boards : [emptyBoard("Funil sem título")];
          const currentBoardId = survivors.some((b) => b.id === s.currentBoardId)
            ? s.currentBoardId
            : survivors[0]!.id;
          return { folders, boards: survivors, currentBoardId };
        });
      },

      addNode: (category, itemId, position) => {
        const node = makeNode(category, itemId, position);
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? { ...b, nodes: [...b.nodes, node], updatedAt: new Date().toISOString() }
              : b,
          ),
          ...selection([node.id]),
        }));
      },

      addArea: (position) => {
        const area: AreaNode = {
          id: makeId(),
          type: "area",
          position,
          width: AREA_DEFAULT_SIZE.width,
          height: AREA_DEFAULT_SIZE.height,
          data: { title: "Nova área", color: "blue" },
        };
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? { ...b, nodes: [...b.nodes, area], updatedAt: new Date().toISOString() }
              : b,
          ),
          ...selection([area.id]),
        }));
      },

      addNote: (position, text = "Nova nota") => {
        const note: NoteNode = {
          id: makeId(),
          type: "note",
          position,
          data: { text },
        };
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? { ...b, nodes: [...b.nodes, note], updatedAt: new Date().toISOString() }
              : b,
          ),
          ...selection([note.id]),
        }));
      },

      duplicateNode: (id) => {
        set((s) => {
          const board = s.boards.find((b) => b.id === s.currentBoardId);
          const source = board?.nodes.find((n) => n.id === id);
          if (!board || !source) return s;
          const copy = {
            ...source,
            id: makeId(),
            position: { x: source.position.x + 32, y: source.position.y + 32 },
            data: { ...source.data },
          } as FunnelNode;
          return {
            ...selection([copy.id]),
            boards: s.boards.map((b) =>
              b.id === board.id
                ? { ...b, nodes: [...b.nodes, copy], updatedAt: new Date().toISOString() }
                : b,
            ),
          };
        });
      },

      updateNodeData: (id, patch) => {
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? {
                  ...b,
                  updatedAt: new Date().toISOString(),
                  nodes: b.nodes.map((n) =>
                    n.id === id ? ({ ...n, data: { ...n.data, ...patch } } as FunnelNode) : n,
                  ),
                }
              : b,
          ),
        }));
      },

      selectNode: (id) => set(selection(id ? [id] : [])),
      selectEdge: (id) => set({ ...selection([]), selectedEdgeId: id }),

      toggleCollapse: (id) => {
        set((s) => {
          const board = s.boards.find((b) => b.id === s.currentBoardId);
          if (!board) return s;
          // Como no MindMeister, abrir/fechar um ramo já reorganiza o funil:
          // sem isso, recolher deixa um buraco e expandir encavala as etapas.
          // A ordem entre irmãos é mantida e Ctrl+Z desfaz.
          // Com áreas no funil não reorganiza: o organizador tiraria as etapas
          // de dentro das áreas. Sem mexer em posição, recolher só esconde e
          // expandir devolve cada etapa onde estava (não encavala).
          const toggled = board.nodes.map((n) =>
            n.id === id && isStep(n)
              ? { ...n, data: { ...n.data, collapsed: !n.data.collapsed } }
              : n,
          );
          const nodes = board.nodes.some(isArea) ? toggled : layoutSteps(toggled, board.edges);
          // Etapa que sumiu não pode continuar selecionada.
          const hidden = hiddenNodeIds(nodes.filter(isStep), board.edges);
          return {
            ...selection(s.selectedNodeIds.filter((sid) => !hidden.has(sid))),
            boards: s.boards.map((b) =>
              b.id === board.id ? { ...b, nodes, updatedAt: new Date().toISOString() } : b,
            ),
          };
        });
      },

      arrangeSelected: (kind) => {
        set((s) => {
          const board = s.boards.find((b) => b.id === s.currentBoardId);
          if (!board) return s;
          // Alinhar e distribuir valem só pras etapas; áreas e notas ficam paradas.
          const moved = arrangeNodes(board.nodes.filter(isStep), s.selectedNodeIds, kind);
          if (moved.size === 0) return s;
          return {
            boards: s.boards.map((b) =>
              b.id === board.id
                ? {
                    ...b,
                    updatedAt: new Date().toISOString(),
                    nodes: b.nodes.map((n) => {
                      const position = moved.get(n.id);
                      return position ? { ...n, position } : n;
                    }),
                  }
                : b,
            ),
          };
        });
      },

      organizeBoard: () => {
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? { ...b, nodes: layoutSteps(b.nodes, b.edges), updatedAt: new Date().toISOString() }
              : b,
          ),
        }));
      },

      organizeArea: (areaId) => {
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? {
                  ...b,
                  nodes: organizeArea(areaId, b.nodes, b.edges),
                  updatedAt: new Date().toISOString(),
                }
              : b,
          ),
        }));
      },

      numberAreas: () => {
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? { ...b, nodes: numberAreasByPosition(b.nodes), updatedAt: new Date().toISOString() }
              : b,
          ),
        }));
      },

      onNodesChange: (changes) => {
        set((s) => {
          const removedIds = new Set(
            changes.filter((c) => c.type === "remove").map((c) => c.id),
          );
          // "dimensions"/"select" são medição/seleção interna do React Flow,
          // não edição — só abrir um board não pode virar "atualizado agora".
          const isContentChange = changes.some(
            (c) => c.type !== "dimensions" && c.type !== "select",
          );
          // Seleção mora só na store (ver CLAUDE.md): as mudanças "select" do
          // React Flow (clique, Shift+clique, Shift+arrastar) viram a lista de
          // selecionadas e não são gravadas no nó.
          const board = s.boards.find((b) => b.id === s.currentBoardId);
          const areaIds = new Set(board?.nodes.filter(isArea).map((n) => n.id) ?? []);
          // Área só entra na seleção por clique no título: a caixa de seleção
          // (Shift+arrastar) sobre etapas dentro de uma área não leva a área junto.
          const selecting = changes.filter((c) => c.type === "select" && c.selected);
          const isBoxSelection = selecting.length > 1;
          const selectChanges = changes.filter(
            (c) =>
              c.type === "select" && !(isBoxSelection && c.selected && areaIds.has(c.id)),
          );
          const ids = new Set(s.selectedNodeIds);
          for (const c of selectChanges) {
            if (c.type !== "select") continue;
            if (c.selected) ids.add(c.id);
            else ids.delete(c.id);
          }
          for (const id of removedIds) ids.delete(id);
          const nextIds = [...ids];
          const selectionChanged =
            nextIds.length !== s.selectedNodeIds.length ||
            nextIds.some((id, i) => id !== s.selectedNodeIds[i]);
          const baseChanges = changes.filter((c) => c.type !== "select");
          const otherChanges = board
            ? [...baseChanges, ...carryAreaContents(baseChanges, board.nodes)]
            : baseChanges;
          return {
            ...(selectionChanged
              ? {
                  ...selection(nextIds),
                  selectedEdgeId: nextIds.length > 0 ? null : s.selectedEdgeId,
                }
              : {}),
            boards: s.boards.map((b) =>
              b.id === s.currentBoardId
                ? {
                    ...b,
                    updatedAt: isContentChange ? new Date().toISOString() : b.updatedAt,
                    nodes:
                      otherChanges.length > 0
                        ? applyNodeChanges(otherChanges, b.nodes)
                        : b.nodes,
                    edges:
                      removedIds.size > 0
                        ? b.edges.filter(
                            (e) => !removedIds.has(e.source) && !removedIds.has(e.target),
                          )
                        : b.edges,
                  }
                : b,
            ),
          };
        });
      },

      onEdgesChange: (changes) => {
        set((s) => {
          const removedIds = new Set(
            changes.filter((c) => c.type === "remove").map((c) => c.id),
          );
          return {
            selectedEdgeId: removedIds.has(s.selectedEdgeId ?? "") ? null : s.selectedEdgeId,
            boards: s.boards.map((b) =>
              b.id === s.currentBoardId
                ? { ...b, edges: applyEdgeChanges(changes, b.edges) }
                : b,
            ),
          };
        });
      },

      onConnect: (connection) => {
        if (!connection.source || !connection.target) return;
        const edge: Edge = {
          id: makeId(),
          source: connection.source,
          target: connection.target,
          sourceHandle: connection.sourceHandle,
          targetHandle: connection.targetHandle,
        };
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? { ...b, edges: [...b.edges, edge], updatedAt: new Date().toISOString() }
              : b,
          ),
        }));
      },

      setViewport: (viewport) => {
        // Pan/zoom não é edição de conteúdo — não deve virar passo de undo.
        useFunnelStore.temporal.getState().pause();
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId ? { ...b, viewport } : b,
          ),
        }));
        useFunnelStore.temporal.getState().resume();
      },

      exportBoard: (id) => {
        const board = get().boards.find((b) => b.id === id) ?? get().currentBoard();
        return { format: "funnely-board", version: FUNNEL_FILE_VERSION, board };
      },

      importBoard: (file, folderId = null) => {
        const now = new Date().toISOString();
        const board: FunnelBoard = {
          ...file.board,
          id: makeId(),
          createdAt: now,
          updatedAt: now,
          folderId,
        };
        set((s) => ({ boards: [...s.boards, board], currentBoardId: board.id }));
      },
      }),
      {
        // Undo/redo só sobre o conteúdo dos boards — trocar de board ou
        // selecionar nó não deveria ser algo que Cmd+Z desfaz.
        partialize: (s) => ({ boards: s.boards }),
        limit: 50,
        // Junta chamadas próximas (digitação, arrastar nó) num passo de undo
        // só — sem isso, cada tecla ou frame de drag vira um passo separado.
        handleSet: (handleSet) => {
          let timer: ReturnType<typeof setTimeout> | undefined;
          return (...args: Parameters<typeof handleSet>) => {
            clearTimeout(timer);
            timer = setTimeout(() => handleSet(...args), 400);
          };
        },
      },
    ),
    {
      name: "funnely.boards.v1",
      partialize: (s) => ({
        boards: s.boards,
        currentBoardId: s.currentBoardId,
        folders: s.folders,
      }),
    },
  ),
);
