// Arrastar funis e pastas na tela inicial: o item arrastado e o alvo de
// soltar (cartão de pasta ou pedaço do caminho).
import { useState, type DragEvent } from "react";

/** O que está sendo arrastado na tela inicial. */
export type HomeDragItem = { kind: "board" | "folder"; id: string };

export const HOME_DRAG_MIME = "application/funnely-home-item";

/** Props pra um alvo de soltar (pasta ou pedaço do caminho). */
export function useDropTarget(
  folderId: string | null,
  canDrop: (folderId: string | null) => boolean,
  onDrop: (folderId: string | null) => void,
) {
  const [over, setOver] = useState(false);
  return {
    over,
    props: {
      onDragOver: (e: DragEvent) => {
        if (!e.dataTransfer.types.includes(HOME_DRAG_MIME) || !canDrop(folderId)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (!over) setOver(true);
      },
      onDragLeave: (e: DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
      },
      onDrop: (e: DragEvent) => {
        setOver(false);
        if (!e.dataTransfer.types.includes(HOME_DRAG_MIME) || !canDrop(folderId)) return;
        e.preventDefault();
        onDrop(folderId);
      },
    },
  };
}

