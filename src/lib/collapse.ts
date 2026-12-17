import type { Edge } from "@xyflow/react";
import type { StepNode } from "../types/funnel";

/** Filhos diretos de cada etapa (sem repetir e sem laço numa etapa só). */
export function childrenMap(nodes: StepNode[], edges: Edge[]): Map<string, string[]> {
  const children = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    if (e.source === e.target) continue;
    const list = children.get(e.source);
    if (!list || !children.has(e.target) || list.includes(e.target)) continue;
    list.push(e.target);
  }
  return children;
}

/**
 * Etapas escondidas por ramos recolhidos (`data.collapsed`), como no
 * MindMeister. Uma etapa some quando todo caminho até ela passa por uma etapa
 * recolhida; se outro caminho aberto chega nela, ela continua visível.
 */
export function hiddenNodeIds(nodes: StepNode[], edges: Edge[]): Set<string> {
  const collapsed = new Set(nodes.filter((n) => n.data.collapsed).map((n) => n.id));
  if (collapsed.size === 0) return new Set();

  const children = childrenMap(nodes, edges);
  const hasParent = new Set([...children.values()].flat());

  // Alcançáveis a partir das raízes sem atravessar ramo recolhido.
  const reached = new Set<string>();
  const stack = nodes.filter((n) => !hasParent.has(n.id)).map((n) => n.id);
  while (stack.length > 0) {
    const id = stack.pop()!;
    if (reached.has(id)) continue;
    reached.add(id);
    if (!collapsed.has(id)) stack.push(...(children.get(id) ?? []));
  }

  // Tudo que descende de um ramo recolhido e nenhum caminho aberto alcança.
  const hidden = new Set<string>();
  const pending = [...collapsed].flatMap((id) => children.get(id) ?? []);
  while (pending.length > 0) {
    const id = pending.pop()!;
    if (hidden.has(id) || reached.has(id)) continue;
    hidden.add(id);
    pending.push(...(children.get(id) ?? []));
  }
  return hidden;
}

/** Quantas etapas escondidas ficam atrás de cada etapa recolhida. */
export function hiddenCounts(
  nodes: StepNode[],
  edges: Edge[],
  hidden: Set<string>,
): Map<string, number> {
  const children = childrenMap(nodes, edges);
  const counts = new Map<string, number>();
  for (const n of nodes) {
    if (!n.data.collapsed) continue;
    const seen = new Set<string>();
    const pending = [...(children.get(n.id) ?? [])];
    while (pending.length > 0) {
      const id = pending.pop()!;
      if (seen.has(id) || !hidden.has(id)) continue;
      seen.add(id);
      pending.push(...(children.get(id) ?? []));
    }
    counts.set(n.id, seen.size);
  }
  return counts;
}
