import { useRef, useState } from "react";
import { Toolbar } from "./components/Toolbar";
import { Palette } from "./components/Palette";
import { Canvas } from "./components/Canvas";
import { NodeInspector } from "./components/NodeInspector";
import { HomeScreen } from "./components/HomeScreen";
import { useFunnelStore } from "./store/funnelStore";
import { useFolderSync } from "./hooks/useFolderSync";
import { useCloudSync } from "./hooks/useCloudSync";
import { useTheme } from "./hooks/useTheme";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useUndoRedo } from "./hooks/useUndoRedo";
import { useFocusMode } from "./hooks/useFocusMode";

export function App() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const addNode = useFunnelStore((s) => s.addNode);
  const selectBoard = useFunnelStore((s) => s.selectBoard);
  const nodeCount = useFunnelStore((s) => s.currentBoard().nodes.length);
  const folderSync = useFolderSync();
  const cloud = useCloudSync();
  const theme = useTheme();
  const undoRedo = useUndoRedo();
  const [view, setView] = useState<"home" | "canvas">("home");
  /** Pasta aberta na tela inicial; continua aberta ao voltar do canvas. */
  const [homeFolderId, setHomeFolderId] = useState<string | null>(null);
  const focus = useFocusMode(view === "canvas");
  useKeyboardShortcuts();

  if (view === "home") {
    return (
      <HomeScreen
        folderSync={folderSync}
        cloud={cloud}
        theme={theme}
        folderId={homeFolderId}
        onFolderChange={setHomeFolderId}
        onOpen={(boardId) => {
          selectBoard(boardId);
          setView("canvas");
        }}
      />
    );
  }

  return (
    <div
      className={[
        "app",
        focus.presenting && "app--presenting",
        !focus.panels.palette && "app--no-palette",
        !focus.panels.inspector && "app--no-inspector",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Toolbar
        wrapperRef={wrapperRef}
        theme={theme}
        undoRedo={undoRedo}
        cloud={cloud}
        focus={focus}
        onGoHome={() => {
          focus.exitPresentation();
          setView("home");
        }}
      />
      <Palette
        onAdd={(category, itemId) => {
          const offset = (nodeCount % 6) * 32;
          addNode(category, itemId, { x: 120 + offset, y: 120 + offset });
        }}
      />
      <Canvas
        wrapperRef={wrapperRef}
        presenting={focus.presenting}
        onTogglePresentation={
          focus.presenting ? focus.exitPresentation : focus.enterPresentation
        }
      />
      <NodeInspector />
    </div>
  );
}
