import type { NodeProps } from "@xyflow/react";
import { noteImage } from "../../lib/noteImage";
import type { NoteNode as NoteNodeType } from "../../types/funnel";

/**
 * Nota: texto solto no canvas. Edita pelo painel da direita. Se a primeira
 * linha for o endereço de uma imagem, mostra a imagem e o resto vira legenda.
 */
export function NoteNode({ data, selected }: NodeProps<NoteNodeType>) {
  const empty = !data.text.trim();
  const image = noteImage(data.text);
  if (image) {
    return (
      <div className={`note-node note-node--image${selected ? " selected" : ""}`}>
        {image.caption && <div className="note-node__caption">{image.caption}</div>}
        <img src={image.src} alt={image.caption || "Imagem da nota"} draggable={false} />
      </div>
    );
  }
  return (
    <div className={`note-node${selected ? " selected" : ""}${empty ? " note-node--empty" : ""}`}>
      {empty ? "Nota vazia" : data.text}
    </div>
  );
}
