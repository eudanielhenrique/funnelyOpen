import type { Edge } from "@xyflow/react";
import type { StepNode } from "../types/funnel";
import { childrenMap, hiddenNodeIds } from "./collapse";

const COL_GAP = 120;
const ROW_GAP = 24;
/** Folga extra entre dois funis independentes (árvores sem ligação). */
const TREE_GAP = 56;
const DEFAULT_W = 220;
const DEFAULT_H = 100;

/**
 * Organizador em árvore, da esquerda pra direita: cada etapa fica centrada na
 * altura dos próprios filhos, e os filhos de uma etapa ficam juntos (o ramo do
 * LinkedIn não se mistura com o do Facebook). A ordem entre irmãos segue a
 * altura em que estavam, então o que você arrumou à mão não embaralha.
 *
 * Etapa com dois pais fica no ramo do primeiro que chega nela. Ramos
 * recolhidos contam como folha; as etapas escondidas andam junto com a etapa
 * recolhida, pra reaparecerem perto dela ao expandir.
 */
export function autoLayout(nodes: StepNode[], edges: Edge[]): StepNode[] {
  if (nodes.length === 0) return nodes;

  const hidden = hiddenNodeIds(nodes, edges);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const visible = nodes.filter((n) => !hidden.has(n.id));
  const allChildren = childrenMap(nodes, edges);

  const dims = (id: string) => {
    const n = byId.get(id)!;
    return { w: n.measured?.width ?? DEFAULT_W, h: n.measured?.height ?? DEFAULT_H };
  };
  const byCurrentPosition = (a: string, b: string) => {
    const pa = byId.get(a)!.position;
    const pb = byId.get(b)!.position;
    return pa.y - pb.y || pa.x - pb.x;
  };

  // Filhos visíveis, na ordem em que aparecem hoje de cima pra baixo.
  const children = new Map<string, string[]>();
  const hasParent = new Set<string>();
  for (const n of visible) {
    const kids = n.data.collapsed
      ? []
      : (allChildren.get(n.id) ?? []).filter((id) => !hidden.has(id));
    kids.sort(byCurrentPosition);
    children.set(n.id, kids);
    for (const k of kids) hasParent.add(k);
  }

  // Árvore geradora: cada etapa pertence a um pai só.
  const treeChildren = new Map<string, string[]>();
  const depth = new Map<string, number>();
  const claimed = new Set<string>();
  const roots: string[] = [];
  const claim = (id: string, d: number) => {
    depth.set(id, d);
    const kids: string[] = [];
    for (const k of children.get(id) ?? []) {
      if (claimed.has(k)) continue;
      claimed.add(k);
      kids.push(k);
    }
    treeChildren.set(id, kids);
    for (const k of kids) claim(k, d + 1);
  };
  const startTree = (id: string) => {
    claimed.add(id);
    roots.push(id);
    claim(id, 0);
  };
  for (const id of visible.map((n) => n.id).filter((id) => !hasParent.has(id)).sort(byCurrentPosition)) {
    startTree(id);
  }
  // Ciclo sem raiz: começa pela etapa mais alta que sobrou.
  for (const id of visible.map((n) => n.id).sort(byCurrentPosition)) {
    if (!claimed.has(id)) startTree(id);
  }

  // Uma coluna por profundidade, larga o bastante pra etapa mais larga dela.
  const colWidth: number[] = [];
  for (const [id, d] of depth) colWidth[d] = Math.max(colWidth[d] ?? 0, dims(id).w);
  const colX: number[] = [];
  let x = 0;
  for (let d = 0; d < colWidth.length; d++) {
    colX[d] = x;
    x += (colWidth[d] ?? DEFAULT_W) + COL_GAP;
  }

  const y = new Map<string, number>();
  const colBottom: number[] = [];
  let cursor = 0;

  const subtree = (id: string): string[] => [id, ...(treeChildren.get(id) ?? []).flatMap(subtree)];
  const center = (id: string) => y.get(id)! + dims(id).h / 2;

  const place = (id: string) => {
    const d = depth.get(id)!;
    const { h } = dims(id);
    const kids = treeChildren.get(id) ?? [];
    if (kids.length === 0) {
      const top = Math.max(cursor, (colBottom[d] ?? -Infinity) + ROW_GAP);
      y.set(id, top);
    } else {
      for (const k of kids) place(k);
      y.set(id, (center(kids[0]!) + center(kids[kids.length - 1]!)) / 2 - h / 2);
      // Pai mais alto que o próprio ramo pode encostar no vizinho de cima:
      // desce o ramo inteiro o quanto faltar.
      const overlap = (colBottom[d] ?? -Infinity) + ROW_GAP - y.get(id)!;
      if (overlap > 0) for (const s of subtree(id)) y.set(s, y.get(s)! + overlap);
    }
    for (const s of kids.length === 0 ? [id] : subtree(id)) {
      const sd = depth.get(s)!;
      const bottom = y.get(s)! + dims(s).h;
      colBottom[sd] = Math.max(colBottom[sd] ?? -Infinity, bottom);
      cursor = Math.max(cursor, bottom + ROW_GAP);
    }
  };

  roots.forEach((id, i) => {
    if (i > 0) cursor += TREE_GAP;
    place(id);
  });

  const positioned = new Map<string, { x: number; y: number }>();
  for (const [id, d] of depth) positioned.set(id, { x: colX[d]!, y: y.get(id)! });

  // Escondidas acompanham a etapa recolhida que as esconde.
  for (const n of visible) {
    if (!n.data.collapsed) continue;
    const to = positioned.get(n.id)!;
    const dx = to.x - n.position.x;
    const dy = to.y - n.position.y;
    const pending = [...(allChildren.get(n.id) ?? [])];
    while (pending.length > 0) {
      const id = pending.pop()!;
      if (!hidden.has(id) || positioned.has(id)) continue;
      const p = byId.get(id)!.position;
      positioned.set(id, { x: p.x + dx, y: p.y + dy });
      pending.push(...(allChildren.get(id) ?? []));
    }
  }

  return nodes.map((n) => ({ ...n, position: positioned.get(n.id) ?? n.position }));
}
