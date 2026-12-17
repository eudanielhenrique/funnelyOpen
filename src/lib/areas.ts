import type { Edge } from "@xyflow/react";
import { autoLayout } from "./autoLayout";
import { hiddenNodeIds } from "./collapse";
import { isArea, isNote, isStep, type AreaColor, type FunnelNode } from "../types/funnel";

export const AREA_COLORS: { id: AreaColor; label: string; hex: string }[] = [
  { id: "blue", label: "Azul", hex: "#3B82F6" },
  { id: "green", label: "Verde", hex: "#22C55E" },
  { id: "amber", label: "Âmbar", hex: "#F59E0B" },
  { id: "rose", label: "Rosa", hex: "#EC4899" },
  { id: "violet", label: "Violeta", hex: "#8B5CF6" },
  { id: "slate", label: "Cinza", hex: "#94A3B8" },
];

export function areaHex(color: AreaColor | undefined): string {
  return AREA_COLORS.find((c) => c.id === color)?.hex ?? AREA_COLORS[0]!.hex;
}

export const AREA_DEFAULT_SIZE = { width: 520, height: 340 };

// Mesmo tamanho padrão do autoLayout/align, pra nó que o React Flow ainda não mediu.
const DEFAULT_W = 220;
const DEFAULT_H = 100;

function size(n: FunnelNode) {
  return {
    w: n.measured?.width ?? n.width ?? DEFAULT_W,
    h: n.measured?.height ?? n.height ?? DEFAULT_H,
  };
}

/**
 * Etapas e notas que estão dentro da área (o centro delas cai no retângulo).
 * São as que andam junto quando a área é arrastada. Outras áreas não entram.
 */
export function nodesInsideArea(areaId: string, nodes: FunnelNode[]): string[] {
  const area = nodes.find((n) => n.id === areaId);
  if (!area || !isArea(area)) return [];
  const { w, h } = size(area);
  const { x, y } = area.position;
  return nodes
    .filter((n) => !isArea(n))
    .filter((n) => {
      const s = size(n);
      const cx = n.position.x + s.w / 2;
      const cy = n.position.y + s.h / 2;
      return cx >= x && cx <= x + w && cy >= y && cy <= y + h;
    })
    .map((n) => n.id);
}

/** Organizador em árvore só nas etapas; áreas e notas ficam onde estão. */
export function layoutSteps(nodes: FunnelNode[], edges: Edge[]): FunnelNode[] {
  const laid = new Map(autoLayout(nodes.filter(isStep), edges).map((n) => [n.id, n]));
  return nodes.map((n) => laid.get(n.id) ?? n);
}

/** Folga interna da área ao organizar: dos lados/embaixo e no topo (onde fica o título). */
export const AREA_PADDING = 32;
export const AREA_TITLE_SPACE = 64;

/**
 * Organiza em árvore só as etapas que estão dentro da área e ajusta o
 * tamanho dela pra caber o resultado com folga. Setas para fora da área não
 * contam (quem recebe de fora vira começo de ramo). Notas que estavam dentro
 * descem pra baixo das etapas, como legenda da área; o resto do funil fica
 * onde está.
 */
export function organizeArea(areaId: string, nodes: FunnelNode[], edges: Edge[]): FunnelNode[] {
  const area = nodes.find((n) => n.id === areaId);
  if (!area || !isArea(area)) return nodes;
  const inside = new Set(nodesInsideArea(areaId, nodes));
  const steps = nodes.filter(isStep).filter((n) => inside.has(n.id));
  if (steps.length === 0) return nodes;
  const subEdges = edges.filter((e) => inside.has(e.source) && inside.has(e.target));
  const laid = autoLayout(steps, subEdges);
  const hidden = hiddenNodeIds(laid, subEdges);
  const visible = laid.filter((n) => !hidden.has(n.id));
  const box = (n: FunnelNode) => {
    const s = size(n);
    return { x1: n.position.x, y1: n.position.y, x2: n.position.x + s.w, y2: n.position.y + s.h };
  };
  const boxes = (visible.length > 0 ? visible : laid).map(box);
  const minX = Math.min(...boxes.map((b) => b.x1));
  const minY = Math.min(...boxes.map((b) => b.y1));
  const maxX = Math.max(...boxes.map((b) => b.x2));
  const maxY = Math.max(...boxes.map((b) => b.y2));
  const dx = area.position.x + AREA_PADDING - minX;
  const dy = area.position.y + AREA_TITLE_SPACE - minY;
  const moved = new Map(
    laid.map((n) => [n.id, { x: n.position.x + dx, y: n.position.y + dy }]),
  );
  // Notas de dentro: uma embaixo da outra, logo abaixo das etapas.
  const NOTE_GAP = 16;
  let bottom = maxY + dy;
  let widest = maxX - minX;
  const notes = nodes
    .filter((n) => isNote(n) && inside.has(n.id))
    .sort((a, b) => a.position.y - b.position.y);
  for (const n of notes) {
    const s = size(n);
    bottom += NOTE_GAP;
    moved.set(n.id, { x: area.position.x + AREA_PADDING, y: bottom });
    bottom += s.h;
    widest = Math.max(widest, s.w);
  }
  const width = Math.max(200, widest + AREA_PADDING * 2);
  const height = Math.max(120, bottom - area.position.y + AREA_PADDING);
  return nodes.map((n) => {
    if (n.id === areaId) {
      // Sem a medição antiga: o React Flow mede de novo no tamanho novo.
      const resized = { ...n, width, height };
      delete resized.measured;
      return resized;
    }
    const position = moved.get(n.id);
    return position ? { ...n, position } : n;
  });
}

/** Numera as áreas na ordem de leitura: da esquerda pra direita, depois de cima pra baixo. */
export function numberAreasByPosition(nodes: FunnelNode[]): FunnelNode[] {
  const areas = nodes
    .filter(isArea)
    .sort((a, b) => a.position.x - b.position.x || a.position.y - b.position.y);
  const order = new Map(areas.map((a, i) => [a.id, i + 1]));
  return nodes.map((n) =>
    isArea(n) ? ({ ...n, data: { ...n.data, number: order.get(n.id) } } as FunnelNode) : n,
  );
}
