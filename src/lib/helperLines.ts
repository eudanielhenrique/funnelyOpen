/**
 * Guias de alinhamento ao arrastar uma etapa (estilo Figma/Miro): quando o
 * centro da etapa arrastada chega perto do centro de outra, ela gruda ali e
 * aparece uma linha tracejada ligando as duas.
 *
 * O centro vertical é a altura das alças (onde a seta entra e sai), não o
 * meio do bloco: assim duas etapas alinhadas ficam com a seta reta mesmo
 * quando uma tem rótulo embaixo e a outra não.
 */

/** Uma etapa como a guia enxerga: posição, tamanho e altura da alça. */
export interface GuideBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Distância do topo da etapa até o centro da alça. */
  anchorY: number;
}

/** Linha a desenhar, em coordenadas do funil. */
export interface GuideLine {
  orientation: "horizontal" | "vertical";
  /** y da linha horizontal ou x da linha vertical. */
  at: number;
  from: number;
  to: number;
}

export interface SnapResult {
  position: { x: number; y: number };
  lines: GuideLine[];
}

const centerX = (b: GuideBox) => b.x + b.width / 2;
const anchor = (b: GuideBox) => b.y + b.anchorY;

/**
 * Posição final da etapa `dragged` (já na posição proposta pelo arraste) e as
 * linhas a mostrar. `threshold` é a distância, em unidades do funil, a partir
 * da qual ela gruda.
 */
export function snapToGuides(
  dragged: GuideBox,
  others: readonly GuideBox[],
  threshold: number,
): SnapResult {
  let bestX: { delta: number; matches: GuideBox[] } | null = null;
  let bestY: { delta: number; matches: GuideBox[] } | null = null;

  for (const o of others) {
    if (o.id === dragged.id) continue;
    const dx = centerX(o) - centerX(dragged);
    if (Math.abs(dx) <= threshold) {
      if (!bestX || Math.abs(dx) < Math.abs(bestX.delta) - 0.5) bestX = { delta: dx, matches: [o] };
      else if (Math.abs(dx - bestX.delta) <= 0.5) bestX.matches.push(o);
    }
    const dy = anchor(o) - anchor(dragged);
    if (Math.abs(dy) <= threshold) {
      if (!bestY || Math.abs(dy) < Math.abs(bestY.delta) - 0.5) bestY = { delta: dy, matches: [o] };
      else if (Math.abs(dy - bestY.delta) <= 0.5) bestY.matches.push(o);
    }
  }

  const position = {
    x: dragged.x + (bestX?.delta ?? 0),
    y: dragged.y + (bestY?.delta ?? 0),
  };
  const snapped: GuideBox = { ...dragged, ...position };
  const lines: GuideLine[] = [];

  if (bestY) {
    const group = [snapped, ...bestY.matches];
    lines.push({
      orientation: "horizontal",
      at: anchor(snapped),
      from: Math.min(...group.map((b) => b.x)),
      to: Math.max(...group.map((b) => b.x + b.width)),
    });
  }
  if (bestX) {
    const group = [snapped, ...bestX.matches];
    lines.push({
      orientation: "vertical",
      at: centerX(snapped),
      from: Math.min(...group.map((b) => b.y)),
      to: Math.max(...group.map((b) => b.y + b.height)),
    });
  }

  return { position, lines };
}
