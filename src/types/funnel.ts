import type { Edge, Node, Viewport } from "@xyflow/react";
import type { NodeCategory } from "../components/nodes/catalog";

/** Papel da etapa no fluxo; "none" = sem etiqueta (canais, formatos, conceitos). */
export type StepRole = "agent" | "tool" | "database" | "human" | "none";

export interface StepData extends Record<string, unknown> {
  category: NodeCategory;
  /** Chave do item no catálogo (catalog.ts) — junto com `category` resolve ícone/cor/etc. */
  itemId: string;
  label: string;
  notes: string;
  url: string;
  /** Imagem da etapa (print da tela, criativo, e-mail): aparece no lugar do ícone. */
  image?: string | undefined;
  /** Só em página: mostra o site do `url` ao vivo dentro do mockup, no lugar da imagem. */
  live?: boolean | undefined;
  /** Papel escolhido no painel. Sem valor, vale o que o catálogo sugere (lib/roles.ts). */
  role?: StepRole | undefined;
  /** Ramo recolhido: as etapas que só se alcançam por aqui ficam escondidas. */
  collapsed?: boolean | undefined;
  /** Só na renderização (o Canvas injeta, nunca vai pro board salvo): quantos filhos diretos. */
  branchCount?: number | undefined;
  /** Só na renderização: quantas etapas este ramo recolhido esconde. */
  hiddenCount?: number | undefined;
}

export type StepNode = Node<StepData, "step">;

/** Cores das áreas (frames). A cor de cada uma fica em lib/areas.ts. */
export type AreaColor = "blue" | "green" | "amber" | "rose" | "violet" | "slate";

/** Área: retângulo de fundo com título, pra agrupar etapas (ex: "Pesquisa"). */
export interface AreaData extends Record<string, unknown> {
  title: string;
  color: AreaColor;
  /** Posição na ordem de leitura do fluxo (1, 2, 3...). Aparece num círculo antes do título. */
  number?: number | undefined;
}

export type AreaNode = Node<AreaData, "area">;

/** Nota: texto solto no canvas, pra explicar um trecho do fluxo. */
export interface NoteData extends Record<string, unknown> {
  text: string;
}

export type NoteNode = Node<NoteData, "note">;

/** Tudo que fica no canvas. Só as etapas têm conexão, organizador e recolher. */
export type FunnelNode = StepNode | AreaNode | NoteNode;

export function isStep(n: FunnelNode): n is StepNode {
  return n.type !== "area" && n.type !== "note";
}

export function isArea(n: FunnelNode): n is AreaNode {
  return n.type === "area";
}

export function isNote(n: FunnelNode): n is NoteNode {
  return n.type === "note";
}

export interface FunnelBoard {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  nodes: FunnelNode[];
  edges: Edge[];
  viewport: Viewport | null;
  /** Pasta da tela inicial (ver shared/boardFolders.ts); sem pasta = na raiz. */
  folderId?: string | null;
}

/** Versão do arquivo exportado. A 2 trouxe áreas e notas; a 1 (só etapas) continua sendo lida. */
export const FUNNEL_FILE_VERSION = 2;

export interface FunnelFile {
  format: "funnely-board";
  version: 1 | 2;
  board: FunnelBoard;
}
