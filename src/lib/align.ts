import type { StepNode } from "../types/funnel";

export type ArrangeKind =
  | "left"
  | "center-x"
  | "right"
  | "top"
  | "center-y"
  | "bottom"
  | "distribute-x"
  | "distribute-y";

// Mesmo tamanho padrão do autoLayout, pra nó que o React Flow ainda não mediu.
const DEFAULT_W = 220;
const DEFAULT_H = 100;
/** Folga mínima ao distribuir: etapas encavaladas se separam em vez de continuarem sobrepostas. */
export const MIN_GAP = 24;

interface Box {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

function box(n: StepNode): Box {
  return {
    id: n.id,
    x: n.position.x,
    y: n.position.y,
    w: n.measured?.width ?? n.width ?? DEFAULT_W,
    h: n.measured?.height ?? n.height ?? DEFAULT_H,
  };
}

/**
 * Novas posições pras etapas `ids` (as outras ficam como estão). Alinhar usa
 * a caixa que envolve a seleção; distribuir mantém a primeira etapa no lugar e
 * espaça as demais com folga igual (no mínimo MIN_GAP).
 */
export function arrangeNodes(
  nodes: StepNode[],
  ids: readonly string[],
  kind: ArrangeKind,
): Map<string, { x: number; y: number }> {
  const idSet = new Set(ids);
  const boxes = nodes.filter((n) => idSet.has(n.id)).map(box);
  const out = new Map<string, { x: number; y: number }>();
  if (boxes.length < 2) return out;

  const minX = Math.min(...boxes.map((b) => b.x));
  const maxX = Math.max(...boxes.map((b) => b.x + b.w));
  const minY = Math.min(...boxes.map((b) => b.y));
  const maxY = Math.max(...boxes.map((b) => b.y + b.h));

  if (kind === "distribute-x" || kind === "distribute-y") {
    const horizontal = kind === "distribute-x";
    const pos = (b: Box) => (horizontal ? b.x : b.y);
    const size = (b: Box) => (horizontal ? b.w : b.h);
    const sorted = [...boxes].sort((a, b) => pos(a) - pos(b));
    const first = sorted[0]!;
    const last = sorted[sorted.length - 1]!;
    const span = pos(last) + size(last) - pos(first);
    const total = sorted.reduce((sum, b) => sum + size(b), 0);
    const gap = Math.max(MIN_GAP, (span - total) / (sorted.length - 1));
    let cursor = pos(first);
    for (const b of sorted) {
      out.set(b.id, horizontal ? { x: cursor, y: b.y } : { x: b.x, y: cursor });
      cursor += size(b) + gap;
    }
    return out;
  }

  for (const b of boxes) {
    let { x, y } = b;
    if (kind === "left") x = minX;
    if (kind === "center-x") x = (minX + maxX) / 2 - b.w / 2;
    if (kind === "right") x = maxX - b.w;
    if (kind === "top") y = minY;
    if (kind === "center-y") y = (minY + maxY) / 2 - b.h / 2;
    if (kind === "bottom") y = maxY - b.h;
    out.set(b.id, { x, y });
  }
  return out;
}
