import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type RefObject } from "react";
import {
  Background,
  BackgroundVariant,
  ControlButton,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  useStore,
  MarkerType,
  SelectionMode,
  ViewportPortal,
  type NodeChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Frame, LayoutGrid, Maximize, StickyNote } from "lucide-react";
import type { Viewport } from "@xyflow/react";
import { useFunnelStore } from "../store/funnelStore";
import { nodeTypes } from "./nodes/nodeTypes";
import { DRAG_MIME, type DragPayload } from "./Palette";
import { childrenMap, hiddenCounts, hiddenNodeIds } from "../lib/collapse";
import { AREA_DEFAULT_SIZE } from "../lib/areas";
import { Legend } from "./Legend";
import { isArea, isStep, type FunnelNode } from "../types/funnel";
import { snapToGuides, type GuideBox, type GuideLine } from "../lib/helperLines";
import { isImageFile, prepareImage, uploadImage } from "../lib/imageUpload";

/**
 * Áreas ficam atrás de tudo, inclusive das setas. Mesmo selecionada (o React
 * Flow soma 1000 ao z-index) continua abaixo das etapas.
 */
const AREA_Z = -2000;

/** Distância, em pixels de tela, a partir da qual a etapa gruda na guia. */
const SNAP_PX = 6;

const defaultEdgeOptions = {
  type: "smoothstep" as const,
  markerEnd: { type: MarkerType.ArrowClosed, color: "var(--accent)" },
  style: { stroke: "var(--border-strong)", strokeWidth: 1.75 },
};

interface CanvasProps {
  wrapperRef: RefObject<HTMLDivElement | null>;
  /** Tela cheia: some tudo em volta e o funil fica centralizado. */
  presenting: boolean;
  onTogglePresentation: () => void;
}

function CanvasInner({ wrapperRef, presenting, onTogglePresentation }: CanvasProps) {
  const board = useFunnelStore((s) => s.currentBoard());
  const selectedEdgeId = useFunnelStore((s) => s.selectedEdgeId);
  const selectedNodeIds = useFunnelStore((s) => s.selectedNodeIds);
  const onNodesChange = useFunnelStore((s) => s.onNodesChange);
  const onEdgesChange = useFunnelStore((s) => s.onEdgesChange);
  const onConnect = useFunnelStore((s) => s.onConnect);
  const addNode = useFunnelStore((s) => s.addNode);
  const selectEdge = useFunnelStore((s) => s.selectEdge);
  const organizeBoard = useFunnelStore((s) => s.organizeBoard);
  const addArea = useFunnelStore((s) => s.addArea);
  const addNote = useFunnelStore((s) => s.addNote);
  const setViewport = useFunnelStore((s) => s.setViewport);
  const {
    screenToFlowPosition,
    fitView,
    getViewport,
    getInternalNode,
    setViewport: moveViewport,
  } = useReactFlow();

  // Entrando na tela cheia: guarda onde a pessoa estava. Saindo: volta pra lá.
  const viewportBeforeRef = useRef<Viewport | null>(null);
  useEffect(() => {
    if (presenting) {
      viewportBeforeRef.current = getViewport();
      return;
    }
    const before = viewportBeforeRef.current;
    if (!before) return;
    viewportBeforeRef.current = null;
    const timer = window.setTimeout(() => void moveViewport(before, { duration: 250 }), 50);
    return () => window.clearTimeout(timer);
  }, [presenting, getViewport, moveViewport]);

  // Na tela cheia, enquadra o funil no centro sempre que o tamanho do canvas
  // muda (o navegador entra na tela cheia em etapas). Lê o tamanho que o React
  // Flow já conhece: enquadrar antes disso deixava o funil fora do centro.
  const flowWidth = useStore((s) => s.width);
  const flowHeight = useStore((s) => s.height);
  useEffect(() => {
    if (!presenting) return;
    const frame = window.requestAnimationFrame(
      () => void fitView({ padding: 0.08, duration: 300 }),
    );
    return () => window.cancelAnimationFrame(frame);
  }, [presenting, flowWidth, flowHeight, fitView]);

  // A seleção vem da store; o React Flow só recebe o reflexo dela, assim
  // arrastar uma etapa selecionada leva todas as outras selecionadas junto.
  // Ramos recolhidos: as etapas escondidas e as setas que chegam/saem delas
  // somem; cada etapa recebe (só aqui, não no board salvo) quantos filhos tem
  // e quantas etapas o seu ramo recolhido esconde, pro botão de +/−.
  // Recolher e contar filhos só olha as etapas (áreas e notas não têm seta).
  const steps = useMemo(() => board.nodes.filter(isStep), [board.nodes]);
  const hidden = useMemo(() => hiddenNodeIds(steps, board.edges), [steps, board.edges]);
  const branchInfo = useMemo(() => {
    const children = childrenMap(steps, board.edges);
    const counts = hiddenCounts(steps, board.edges, hidden);
    return { children, counts };
  }, [steps, board.edges, hidden]);

  const nodes = useMemo(() => {
    const ids = new Set(selectedNodeIds);
    return board.nodes.map((n) => {
      if (!isStep(n)) {
        const selected = ids.has(n.id);
        if (isArea(n)) return { ...n, selected, zIndex: AREA_Z };
        return selected === Boolean(n.selected) ? n : { ...n, selected };
      }
      const branchCount = branchInfo.children.get(n.id)?.length ?? 0;
      const hiddenCount = branchInfo.counts.get(n.id) ?? 0;
      const isHidden = hidden.has(n.id);
      const selected = ids.has(n.id);
      if (
        !isHidden &&
        !n.hidden &&
        selected === Boolean(n.selected) &&
        branchCount === 0 &&
        hiddenCount === 0
      ) {
        return n;
      }
      return {
        ...n,
        hidden: isHidden,
        selected,
        data: {
          ...n.data,
          branchCount: branchCount || undefined,
          hiddenCount: hiddenCount || undefined,
        },
      };
    });
  }, [board.nodes, selectedNodeIds, hidden, branchInfo]);

  const edges = useMemo(
    () =>
      board.edges.map((e) => {
        if (hidden.has(e.source) || hidden.has(e.target)) return { ...e, hidden: true };
        return e.id === selectedEdgeId
          ? { ...e, style: { stroke: "var(--accent)", strokeWidth: 2.5 }, zIndex: 1 }
          : e;
      }),
    [board.edges, selectedEdgeId, hidden],
  );

  // Guias de alinhamento: arrastando uma etapa sozinha, ela gruda no centro
  // de outra etapa visível e aparece a linha. Segurar Alt solta.
  const [guides, setGuides] = useState<GuideLine[]>([]);
  const draggingRef = useRef(false);
  const altRef = useRef(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      altRef.current = e.altKey;
      // Sem isso o Chrome no Windows joga o foco pro menu ao soltar o Alt.
      if (e.key === "Alt" && draggingRef.current) e.preventDefault();
    };
    const onPointer = (e: PointerEvent) => {
      altRef.current = e.altKey;
    };
    const onBlur = () => {
      altRef.current = false;
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    window.addEventListener("pointermove", onPointer, true);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("pointermove", onPointer, true);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  /** Etapa como a guia enxerga, com a altura da alça medida pelo React Flow. */
  const guideBox = useCallback(
    (id: string, position?: { x: number; y: number }): GuideBox | null => {
      const n = getInternalNode(id);
      if (!n) return null;
      const width = n.measured.width ?? 0;
      const height = n.measured.height ?? 0;
      const handle = n.internals.handleBounds?.source?.[0] ?? n.internals.handleBounds?.target?.[0];
      return {
        id,
        x: position?.x ?? n.position.x,
        y: position?.y ?? n.position.y,
        width,
        height,
        anchorY: handle ? handle.y + handle.height / 2 : height / 2,
      };
    },
    [getInternalNode],
  );

  const handleNodesChange = useCallback(
    (changes: NodeChange<FunnelNode>[]) => {
      const moves = changes.filter((c) => c.type === "position" && c.position);
      const move = moves.length === 1 ? moves[0] : undefined;
      if (!draggingRef.current || !move || move.type !== "position" || !move.position) {
        if (moves.length > 0) setGuides([]);
        onNodesChange(changes);
        return;
      }
      const dragged = steps.find((n) => n.id === move.id);
      const box = dragged && !altRef.current ? guideBox(move.id, move.position) : null;
      if (!box) {
        setGuides([]);
        onNodesChange(changes);
        return;
      }
      // Só etapas que estão na tela entram: grudar em algo fora de vista confunde.
      const { x: vx, y: vy, zoom } = getViewport();
      const left = -vx / zoom;
      const top = -vy / zoom;
      const right = left + flowWidth / zoom;
      const bottom = top + flowHeight / zoom;
      const others: GuideBox[] = [];
      for (const n of steps) {
        if (n.id === move.id || hidden.has(n.id)) continue;
        const b = guideBox(n.id);
        if (!b || b.x > right || b.x + b.width < left || b.y > bottom || b.y + b.height < top) continue;
        others.push(b);
      }
      const snap = snapToGuides(box, others, SNAP_PX / zoom);
      setGuides(move.dragging ? snap.lines : []);
      onNodesChange(changes.map((c) => (c === move ? { ...move, position: snap.position } : c)));
    },
    [onNodesChange, steps, hidden, guideBox, getViewport, flowWidth, flowHeight],
  );

  // Print colado (Ctrl+V) ou arrastado do computador vira nota com a imagem.
  const [uploading, setUploading] = useState(0);
  const addImages = useCallback(
    async (files: File[], at: { x: number; y: number }) => {
      const images = files.filter(isImageFile).slice(0, 10);
      if (images.length === 0) return false;
      setUploading((n) => n + images.length);
      for (const [i, file] of images.entries()) {
        try {
          const path = await uploadImage(await prepareImage(file));
          addNote({ x: at.x + i * 40, y: at.y + i * 40 }, path);
        } catch (err) {
          setUploading((n) => Math.max(0, n - (images.length - i - 1)));
          alert(err instanceof Error ? err.message : "Falha ao enviar a imagem.");
          break;
        } finally {
          setUploading((n) => Math.max(0, n - 1));
        }
      }
      return true;
    },
    [addNote],
  );

  const setStepImage = useCallback(async (id: string, file: File) => {
    setUploading((n) => n + 1);
    try {
      const path = await uploadImage(await prepareImage(file));
      useFunnelStore.getState().updateNodeData(id, { image: path });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Falha ao enviar a imagem.");
    } finally {
      setUploading((n) => Math.max(0, n - 1));
    }
  }, []);

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      const raw = e.dataTransfer.getData(DRAG_MIME);
      if (!raw) {
        const files = [...e.dataTransfer.files];
        if (files.some(isImageFile)) {
          void addImages(files, screenToFlowPosition({ x: e.clientX, y: e.clientY }));
        }
        return;
      }
      let payload: DragPayload;
      try {
        payload = JSON.parse(raw) as DragPayload;
      } catch {
        return;
      }
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      addNode(payload.category, payload.itemId, position);
    },
    [addNode, addImages, screenToFlowPosition],
  );

  /** Ponto do funil que está no meio da tela agora. */
  const viewCenter = useCallback(() => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return screenToFlowPosition({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  }, [screenToFlowPosition, wrapperRef]);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      // Colar dentro de um campo de texto continua sendo texto.
      const target = e.target;
      if (target instanceof Element && target.closest("input, textarea, [contenteditable='true']")) return;
      const files = [...(e.clipboardData?.files ?? [])];
      if (!files.some(isImageFile)) return;
      e.preventDefault();
      // Uma etapa selecionada: o print vira a imagem dela, no lugar do ícone.
      const st = useFunnelStore.getState();
      const only = st.selectedNodeIds.length === 1 ? st.currentBoard().nodes.find((n) => n.id === st.selectedNodeIds[0]) : undefined;
      if (only?.type === "step") {
        void setStepImage(only.id, files.find(isImageFile)!);
        return;
      }
      const c = viewCenter();
      void addImages(files, { x: c.x - 160, y: c.y - 100 });
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [addImages, setStepImage, viewCenter]);

  return (
    <div className="canvas" ref={wrapperRef} onDrop={onDrop} onDragOver={(e) => e.preventDefault()}>
      <ReactFlow
        key={board.id}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        {...(board.viewport ? { defaultViewport: board.viewport } : {})}
        onNodesChange={handleNodesChange}
        onNodeDragStart={() => {
          draggingRef.current = true;
        }}
        onNodeDragStop={() => {
          draggingRef.current = false;
          setGuides([]);
        }}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onMoveEnd={(_, viewport) => setViewport(viewport)}
        onEdgeClick={(_, edge) => selectEdge(edge.id)}
        onPaneClick={() => selectEdge(null)}
        // Shift+clique soma/tira uma etapa da seleção; Shift+arrastar no fundo
        // desenha a caixa de seleção (basta encostar na etapa).
        multiSelectionKeyCode="Shift"
        selectionKeyCode="Shift"
        selectionMode={SelectionMode.Partial}
        // Delete/Backspace ficam com useKeyboardShortcuts, que já apaga a seleção toda.
        deleteKeyCode={null}
        fitView={!board.viewport}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1.4} color="var(--border)" />
        {uploading > 0 && (
          <Panel position="bottom-center" className="canvas__upload">
            Enviando {uploading === 1 ? "imagem" : `${uploading} imagens`}…
          </Panel>
        )}
        {guides.length > 0 && (
          <ViewportPortal>
            <svg className="canvas__guides" width={1} height={1} aria-hidden>
              {guides.map((g) =>
                g.orientation === "horizontal" ? (
                  <line key={`h${g.at}`} x1={g.from} x2={g.to} y1={g.at} y2={g.at} />
                ) : (
                  <line key={`v${g.at}`} x1={g.at} x2={g.at} y1={g.from} y2={g.to} />
                ),
              )}
            </svg>
          </ViewportPortal>
        )}
        {presenting ? (
          // Some sozinho depois de 2,5s (animação no CSS).
          <Panel position="top-center" className="canvas__fullscreen-hint">
            Tela cheia. Esc ou F para sair.
          </Panel>
        ) : (
          <>
            <Controls showInteractive={false}>
              <ControlButton title="Tela cheia: só o funil, centralizado (F)" onClick={onTogglePresentation}>
                <Maximize size={12} />
              </ControlButton>
            </Controls>
            <Panel position="top-left" className="canvas__tools">
              <button
                type="button"
                className="canvas__organize-btn"
                title="Reorganizar etapas automaticamente"
                onClick={() => {
                  organizeBoard();
                  window.requestAnimationFrame(() => fitView({ duration: 300 }));
                }}
              >
                <LayoutGrid size={14} />
                Organizar
              </button>
              <button
                type="button"
                className="canvas__organize-btn"
                title="Área com título e cor pra agrupar etapas. Arrastar pelo título leva junto o que está dentro."
                onClick={() => {
                  const c = viewCenter();
                  addArea({
                    x: c.x - AREA_DEFAULT_SIZE.width / 2,
                    y: c.y - AREA_DEFAULT_SIZE.height / 2,
                  });
                }}
              >
                <Frame size={14} />
                Área
              </button>
              <button
                type="button"
                className="canvas__organize-btn"
                title="Texto solto pra explicar um trecho do fluxo"
                onClick={() => {
                  const c = viewCenter();
                  addNote({ x: c.x - 60, y: c.y - 16 });
                }}
              >
                <StickyNote size={14} />
                Nota
              </button>
            </Panel>
            <Legend />
            <MiniMap
              pannable
              zoomable
              maskColor="color-mix(in srgb, var(--bg) 75%, transparent)"
              style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)" }}
            />
          </>
        )}
      </ReactFlow>
    </div>
  );
}

export function Canvas(props: CanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}
