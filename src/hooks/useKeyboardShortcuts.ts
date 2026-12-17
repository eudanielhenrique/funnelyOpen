import { useEffect } from "react";
import { useFunnelStore } from "../store/funnelStore";
import { useUndoRedo } from "./useUndoRedo";

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
}

/** Delete/Backspace remove as etapas selecionadas (ou a conexão), Cmd/Ctrl+D duplica nó, Cmd/Ctrl+Z desfaz/refaz. */
export function useKeyboardShortcuts() {
  const { undo, redo } = useUndoRedo();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      const typing = isTypingTarget(e.target);

      if (mod && !typing && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }

      if (typing) return;

      const {
        selectedNodeId,
        selectedNodeIds,
        selectedEdgeId,
        onNodesChange,
        onEdgesChange,
        duplicateNode,
      } = useFunnelStore.getState();

      if (mod && e.key.toLowerCase() === "d" && selectedNodeId) {
        e.preventDefault();
        duplicateNode(selectedNodeId);
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedNodeIds.length > 0) {
          e.preventDefault();
          onNodesChange(selectedNodeIds.map((id) => ({ type: "remove" as const, id })));
        } else if (selectedEdgeId) {
          e.preventDefault();
          onEdgesChange([{ type: "remove", id: selectedEdgeId }]);
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);
}
