import type { CSSProperties } from "react";
import { NodeResizer, type NodeProps } from "@xyflow/react";
import { areaHex } from "../../lib/areas";
import type { AreaNode as AreaNodeType } from "../../types/funnel";

/**
 * Área (frame): retângulo de fundo com título. O miolo deixa o clique passar
 * pro canvas (dá pra arrastar o fundo e selecionar etapas lá dentro); quem
 * pega a área é o título. Selecionada, mostra as alças de redimensionar.
 * Com número, o título vira "① Gestão": a ordem de leitura do fluxo.
 */
export function AreaNode({ data, selected }: NodeProps<AreaNodeType>) {
  const color = areaHex(data.color);
  return (
    <>
      <NodeResizer
        isVisible={Boolean(selected)}
        minWidth={200}
        minHeight={120}
        color={color}
        handleClassName="area-node__handle"
        lineClassName="area-node__line"
      />
      <div
        className={`area-node${selected ? " selected" : ""}`}
        style={{ "--area-color": color } as CSSProperties}
      >
        <div className="area-node__title" title="Arraste pelo título pra mover a área com o que está dentro">
          {data.number != null && <span className="area-node__number">{data.number}</span>}
          <span className="area-node__label">{data.title || "Área sem título"}</span>
        </div>
      </div>
    </>
  );
}
