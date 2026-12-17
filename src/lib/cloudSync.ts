// Regras puras da sincronização com o servidor (/api/boards).
// O hook useCloudSync faz a rede; aqui só se decide o que puxar, mandar ou tirar.
//
// Regra de ouro: funil só sai do navegador quando o servidor tem uma lápide
// dele, com data igual ou depois da última edição local. Funil que só não
// aparece na lista do servidor é mandado pra lá, nunca apagado daqui.
import type { FunnelBoard, FunnelNode } from "../types/funnel";

export interface RemoteSummary {
  id: string;
  updatedAt: string;
}

export interface Tombstone {
  id: string;
  deletedAt: string;
}

export interface SyncPlan {
  /** No servidor e mais novo (ou só lá): baixar. */
  pull: string[];
  /** Mais novo aqui (ou só aqui): mandar. */
  push: string[];
  /** Apagado no servidor depois da última edição local: tirar do navegador. */
  removeLocal: string[];
  /** Igual nos dois lados. */
  inSync: RemoteSummary[];
}

export function planSync(
  local: { id: string; updatedAt: string }[],
  remote: RemoteSummary[],
  deleted: Tombstone[],
): SyncPlan {
  const plan: SyncPlan = { pull: [], push: [], removeLocal: [], inSync: [] };
  const localById = new Map(local.map((b) => [b.id, b]));
  const remoteIds = new Set(remote.map((r) => r.id));
  const tombstoneById = new Map(deleted.map((t) => [t.id, t]));

  for (const r of remote) {
    const l = localById.get(r.id);
    if (!l || r.updatedAt > l.updatedAt) plan.pull.push(r.id);
    else if (r.updatedAt === l.updatedAt) plan.inSync.push(r);
    else plan.push.push(r.id);
  }

  for (const l of local) {
    if (remoteIds.has(l.id)) continue;
    const t = tombstoneById.get(l.id);
    if (t && t.deletedAt >= l.updatedAt) plan.removeLocal.push(l.id);
    else plan.push.push(l.id);
  }

  return plan;
}

/**
 * Tira do board o que é só da tela (seleção, arrasto, ramo escondido, contagens
 * que o Canvas injeta) antes de mandar pro servidor.
 */
export function stripTransient(board: FunnelBoard): FunnelBoard {
  return {
    ...board,
    nodes: board.nodes.map((n) => {
      const node = { ...n } as FunnelNode & Record<string, unknown>;
      delete node.selected;
      delete node.dragging;
      delete node.hidden;
      if (node.type !== "area" && node.type !== "note") {
        const data = { ...node.data } as Record<string, unknown>;
        delete data.branchCount;
        delete data.hiddenCount;
        node.data = data as typeof node.data;
      }
      return node as FunnelNode;
    }),
    edges: board.edges.map((e) => {
      const edge = { ...e };
      delete edge.selected;
      delete edge.hidden;
      return edge;
    }),
  };
}
